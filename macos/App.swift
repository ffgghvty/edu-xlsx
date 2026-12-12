import Cocoa
import WebKit
import UniformTypeIdentifiers

// Нативная оболочка edu.xlsx: одно окно с системным WebKit (WKWebView), в котором
// работает интерфейс из папки web/ (копия app/). Формулы считает собственный JS-движок
// приложения, поэтому ни SQLite, ни сети не нужно. Electron и Chromium тоже не нужны —
// приложение весит ~1 МБ и стартует мгновенно. Оболочка перенесена из SQL Library (этап 15).

@main
@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate {
    static func main() {
        let app = NSApplication.shared
        let delegate = AppDelegate()
        app.delegate = delegate
        app.setActivationPolicy(.regular)
        app.run()
    }

    private var window: NSWindow!
    private var webView: WKWebView!
    private let appHandler = AppMessageHandler()
    private let filesHandler = FilesMessageHandler()
    private let zoomKey = "pageZoom"
    /// Папка web/ внутри бандла — единственное место, куда разрешена навигация.
    private var webRoot: URL? {
        Bundle.main.resourceURL?.appendingPathComponent("web", isDirectory: true)
    }
    /// Скрипт, который просит страницу немедленно отправить прогресс в state.json.
    /// Возвращает текущее состояние строкой JSON (или null) — Swift сам записывает его в файл.
    private let snapshotScript = "(window.App && App.util && App.util.store && App.util.store.snapshot) ? App.util.store.snapshot() : null"
    private var isTerminating = false
    /// Ответ на applicationShouldTerminate уже отправлен (защита от двойного reply).
    private var terminateReplied = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        buildMenu()

        let config = WKWebViewConfiguration()
        let controller = config.userContentController
        controller.add(appHandler, name: "app")
        controller.addScriptMessageHandler(filesHandler, contentWorld: .page, name: "files")
        // Сообщаем странице, что она внутри нативного окна (для отступа под кнопки окна).
        controller.addUserScript(WKUserScript(
            source: "document.documentElement.classList.add('native-mac');",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true))
        // Сохранённые прогресс и настройки — до загрузки скриптов страницы.
        // JSON передаём base64-строкой и разбираем через JSON.parse — никакой вставки
        // произвольного текста в код (и JSON.parse безопасен к ключу __proto__).
        controller.addUserScript(WKUserScript(
            source: StateFile.injectionScript(),
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true))

        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.uiDelegate = self // confirm()/alert() страницы (например, «начать экзамен заново?»)
        // Панели сохранения/открытия — только по запросу самой страницы приложения
        // (главный фрейм, файл внутри web/), и как лист у нашего окна.
        filesHandler.windowProvider = { [weak self] in self?.window }
        filesHandler.webViewProvider = { [weak self] in self?.webView }
        filesHandler.isTrustedFrame = { [weak self] frame in
            guard let self = self, frame.isMainFrame, let url = frame.request.url else { return false }
            return self.isInsideWebRoot(url)
        }
        appHandler.isTrustedFrame = filesHandler.isTrustedFrame
        webView.setValue(false, forKey: "drawsBackground") // без белой вспышки при запуске
        webView.allowsMagnification = false
        // Свайп двумя пальцами по трекпаду «назад/вперёд», как в Safari (macOS 10.10+).
        // Жест ходит по backForwardList, а в нём только записи нашей страницы: маршруты —
        // hash-переходы внутри web/index.html (same-document), всё прочее отменяет
        // decidePolicyFor ниже, поэтому в истории нет чужих адресов и уйти наружу свайпом нельзя.
        webView.allowsBackForwardNavigationGestures = true
        // Safari → Разработка. Через KVC: свойство isInspectable есть только в SDK 13.3+,
        // а прямое обращение не соберётся на более старом SDK даже под #available.
        if #available(macOS 13.3, *) { webView.setValue(true, forKey: "inspectable") }
        let savedZoom = UserDefaults.standard.double(forKey: zoomKey)
        if savedZoom > 0 { webView.pageZoom = savedZoom }

        window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1320, height: 840),
            styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
            backing: .buffered,
            defer: false)
        window.title = "edu.xlsx"
        window.titleVisibility = .hidden
        window.titlebarAppearsTransparent = true
        window.minSize = NSSize(width: 880, height: 560)
        window.isReleasedWhenClosed = false
        window.delegate = self
        window.backgroundColor = NSColor(name: nil) { appearance in
            appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
                ? NSColor(srgbRed: 0.122, green: 0.141, blue: 0.129, alpha: 1) // --bg тёмной темы #1f2421
                : NSColor(srgbRed: 0.969, green: 0.976, blue: 0.965, alpha: 1) // --bg светлой темы #f7f9f6
        }

        let container = NSView(frame: window.contentRect(forFrameRect: window.frame))
        webView.frame = container.bounds
        webView.autoresizingMask = [.width, .height]
        container.addSubview(webView)

        // Полоса сверху, за которую можно перетаскивать окно.
        let strip = DragStrip(frame: NSRect(x: 0, y: container.bounds.height - 30, width: container.bounds.width, height: 30))
        strip.autoresizingMask = [.width, .minYMargin]
        container.addSubview(strip)

        window.contentView = container
        window.center()
        window.setFrameAutosaveName("MainWindow")
        window.makeKeyAndOrderFront(nil)

        // Сначала запрет сети (WKContentRuleList), затем загрузка страницы.
        installNetworkBlockThenLoad(config.userContentController)

        NSApp.activate(ignoringOtherApps: true)
    }

    // MARK: - Запрет сети

    /// Правила WebKit-блокировщика: любые запросы http(s)/ws(s)/ftp(s) блокируются —
    /// и подресурсы, и переходы. file: не затрагивается. Внешние ссылки, по которым щёлкнул
    /// пользователь, открываются в браузере по умолчанию (см. decidePolicyFor).
    private static let networkBlockRules = """
    [
      {"trigger": {"url-filter": "^https?:"}, "action": {"type": "block"}},
      {"trigger": {"url-filter": "^wss?:"}, "action": {"type": "block"}},
      {"trigger": {"url-filter": "^ftps?:"}, "action": {"type": "block"}}
    ]
    """
    private var pageLoadStarted = false

    /// Компилирует правила и только потом грузит страницу. При ошибке компиляции страница
    /// всё равно загружается (с записью в лог); если ответа нет дольше 3 с — тоже.
    private func installNetworkBlockThenLoad(_ controller: WKUserContentController) {
        // Тип указан явно: в разных SDK default() возвращает то IUO, то не-опционал.
        let store: WKContentRuleListStore? = WKContentRuleListStore.default()
        guard let ruleStore = store else {
            NSLog("edu.xlsx: WKContentRuleListStore недоступен — сеть не заблокирована")
            loadMainPage()
            return
        }
        perform(#selector(networkBlockTimeout), with: nil, afterDelay: 3.0)
        ruleStore.compileContentRuleList(forIdentifier: "edu-xlsx-block-network",
                                         encodedContentRuleList: AppDelegate.networkBlockRules) { [weak self] list, error in
            if let list = list {
                controller.add(list)
            } else {
                NSLog("edu.xlsx: не удалось скомпилировать запрет сети: %@",
                      String(describing: error))
            }
            self?.loadMainPage()
        }
    }

    @objc private func networkBlockTimeout() {
        if !pageLoadStarted { NSLog("edu.xlsx: запрет сети не успел скомпилироваться за 3 с — загружаем страницу") }
        loadMainPage()
    }

    /// Загружает интерфейс ровно один раз.
    private func loadMainPage() {
        if pageLoadStarted { return }
        pageLoadStarted = true
        NSObject.cancelPreviousPerformRequests(withTarget: self, selector: #selector(networkBlockTimeout), object: nil)
        guard let webView = webView else { return }
        if let index = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "web") {
            webView.loadFileURL(index, allowingReadAccessTo: index.deletingLastPathComponent())
        } else {
            webView.loadHTMLString("<h2 style='font-family:-apple-system'>Не найдена папка web/ внутри приложения. Пересоберите его через build.sh.</h2>", baseURL: nil)
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    /// Перед выходом забираем у страницы снимок состояния (JSON-строку) прямо из результата
    /// evaluateJavaScript и синхронно пишем его в файл; ждём не дольше ~1 с.
    /// Отвечаем системе ровно один раз: флаг — свойство класса (а не захваченная `var`
    /// в @Sendable-замыкании), таймер — perform(afterDelay:) на главном потоке.
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard let webView = webView, !isTerminating else { return .terminateNow }
        isTerminating = true
        terminateReplied = false
        webView.evaluateJavaScript(snapshotScript) { [weak self] result, _ in
            if let json = result as? String { StateFile.save(json) }
            self?.replyTerminate()
        }
        // После .terminateLater цикл событий крутится в режиме modalPanel, поэтому таймер
        // ставим и в него — иначе запасной ответ через 1 с не сработает.
        perform(#selector(terminateTimeout), with: nil, afterDelay: 1.0,
                inModes: [RunLoop.Mode.default, RunLoop.Mode.modalPanel])
        return .terminateLater
    }

    @objc private func terminateTimeout() { replyTerminate() }

    private func replyTerminate() {
        if terminateReplied { return }
        terminateReplied = true
        NSObject.cancelPreviousPerformRequests(withTarget: self, selector: #selector(terminateTimeout), object: nil)
        NSApp.reply(toApplicationShouldTerminate: true)
    }

    /// При закрытии окна тоже сохраняем (выход затем всё равно пройдёт через applicationShouldTerminate).
    func windowWillClose(_ notification: Notification) {
        webView?.evaluateJavaScript(snapshotScript) { result, _ in
            if let json = result as? String { StateFile.save(json) }
        }
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag { window.makeKeyAndOrderFront(nil) }
        return true
    }

    // Никаких переходов наружу: приложение полностью офлайн. Разрешены только файлы
    // внутри web/ бандла (и about:blank для страницы-заглушки). Перетащенный в окно файл
    // тоже приходит сюда как навигация — и отменяется. Щелчок по внешней ссылке
    // (http/https/mailto) открывает её в браузере по умолчанию, а окно остаётся на месте.
    // Замыкание без @MainActor/@Sendable: импортированные из ObjC аннотации в режиме Swift 5
    // считаются @preconcurrency, поэтому такая сигнатура совпадает с требованием и в старых,
    // и в новых SDK.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }
        if url.scheme == "about" && url.absoluteString.hasPrefix("about:blank") {
            decisionHandler(.allow)
        } else if isInsideWebRoot(url) {
            decisionHandler(.allow)
        } else {
            if navigationAction.navigationType == .linkActivated { AppDelegate.openExternal(url) }
            decisionHandler(.cancel)
        }
    }

    /// Только безопасные схемы и только по действию пользователя.
    private static func openExternal(_ url: URL) {
        guard let scheme = url.scheme?.lowercased(), ["http", "https", "mailto"].contains(scheme) else { return }
        NSWorkspace.shared.open(url)
    }

    // MARK: - WKUIDelegate

    /// Ссылки target="_blank" / window.open: новое окно не создаём, внешний адрес — в браузер.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        // Только по щелчку пользователя: window.open из скрипта не уводит в браузер.
        if navigationAction.navigationType == .linkActivated,
           let url = navigationAction.request.url, !isInsideWebRoot(url) { AppDelegate.openExternal(url) }
        return nil
    }

    /// Без этих методов WKWebView молча отвечает на confirm() «нет», а alert() не показывает.
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: "OK")
        presentAlert(alert) { _ in completionHandler() }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: "OK")
        alert.addButton(withTitle: "Отмена")
        presentAlert(alert) { response in completionHandler(response == .alertFirstButtonReturn) }
    }

    private func presentAlert(_ alert: NSAlert, completion: @escaping (NSApplication.ModalResponse) -> Void) {
        if let window = window, window.isVisible, window.attachedSheet == nil {
            alert.beginSheetModal(for: window, completionHandler: completion)
        } else {
            completion(alert.runModal())
        }
    }

    private func isInsideWebRoot(_ url: URL) -> Bool {
        guard url.isFileURL, let root = webRoot else { return false }
        let rootPath = root.standardizedFileURL.resolvingSymlinksInPath().path
        let path = url.standardizedFileURL.resolvingSymlinksInPath().path
        return path == rootPath || path.hasPrefix(rootPath + "/")
    }

    // Если процесс WebKit завершился (например, из-за нехватки памяти) — перезагружаем страницу.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.reload()
    }

    // MARK: - Меню

    @objc private func reload(_ sender: Any?) { webView.reload() }
    /// File → Печать… (⌘P) — то же, что App.files.print() со страницы.
    @objc private func printPage(_ sender: Any?) { filesHandler.printPage(reply: nil) }
    @objc private func historyBack(_ sender: Any?) { if webView.canGoBack { _ = webView.goBack() } }
    @objc private func historyForward(_ sender: Any?) { if webView.canGoForward { _ = webView.goForward() } }
    @objc private func zoomIn(_ sender: Any?) { setZoom(webView.pageZoom + 0.1) }
    @objc private func zoomOut(_ sender: Any?) { setZoom(webView.pageZoom - 0.1) }
    @objc private func zoomReset(_ sender: Any?) { setZoom(1.0) }

    private func setZoom(_ value: CGFloat) {
        let z = min(max(value, 0.6), 2.0)
        webView.pageZoom = z
        UserDefaults.standard.set(Double(z), forKey: zoomKey)
    }

    private func buildMenu() {
        let main = NSMenu()

        let appMenu = NSMenu()
        appMenu.addItem(withTitle: "О программе edu.xlsx", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "Скрыть edu.xlsx", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        let hideOthers = appMenu.addItem(withTitle: "Скрыть остальные", action: #selector(NSApplication.hideOtherApplications(_:)), keyEquivalent: "h")
        hideOthers.keyEquivalentModifierMask = [.command, .option]
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "Завершить edu.xlsx", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        addSubmenu(appMenu, title: "edu.xlsx", to: main)

        let file = NSMenu(title: "Файл")
        file.addItem(withTitle: "Печать…", action: #selector(printPage(_:)), keyEquivalent: "p").target = self
        addSubmenu(file, title: "Файл", to: main)

        // Без меню «Правка» в WebView не работают ⌘C / ⌘V / ⌘Z (в том числе в мини-листе).
        let edit = NSMenu(title: "Правка")
        edit.addItem(withTitle: "Отменить", action: Selector(("undo:")), keyEquivalent: "z")
        let redo = edit.addItem(withTitle: "Повторить", action: Selector(("redo:")), keyEquivalent: "z")
        redo.keyEquivalentModifierMask = [.command, .shift]
        edit.addItem(.separator())
        edit.addItem(withTitle: "Вырезать", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        edit.addItem(withTitle: "Копировать", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        edit.addItem(withTitle: "Вставить", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        edit.addItem(withTitle: "Выбрать все", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        addSubmenu(edit, title: "Правка", to: main)

        let view = NSMenu(title: "Вид")
        view.addItem(withTitle: "Обновить", action: #selector(reload(_:)), keyEquivalent: "r").target = self
        view.addItem(.separator())
        // То же, что свайп двумя пальцами: шаг по истории маршрутов приложения.
        view.addItem(withTitle: "Назад", action: #selector(historyBack(_:)), keyEquivalent: "[").target = self
        view.addItem(withTitle: "Вперёд", action: #selector(historyForward(_:)), keyEquivalent: "]").target = self
        view.addItem(.separator())
        view.addItem(withTitle: "Фактический размер", action: #selector(zoomReset(_:)), keyEquivalent: "0").target = self
        view.addItem(withTitle: "Увеличить", action: #selector(zoomIn(_:)), keyEquivalent: "=").target = self
        view.addItem(withTitle: "Уменьшить", action: #selector(zoomOut(_:)), keyEquivalent: "-").target = self
        view.addItem(.separator())
        let fullScreen = view.addItem(withTitle: "Полноэкранный режим", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        fullScreen.keyEquivalentModifierMask = [.command, .control]
        addSubmenu(view, title: "Вид", to: main)

        let windowMenu = NSMenu(title: "Окно")
        windowMenu.addItem(withTitle: "Свернуть", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        windowMenu.addItem(withTitle: "Масштаб", action: #selector(NSWindow.performZoom(_:)), keyEquivalent: "")
        windowMenu.addItem(withTitle: "Закрыть", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        addSubmenu(windowMenu, title: "Окно", to: main)
        NSApp.windowsMenu = windowMenu

        NSApp.mainMenu = main
    }

    private func addSubmenu(_ menu: NSMenu, title: String, to main: NSMenu) {
        let item = NSMenuItem(title: title, action: nil, keyEquivalent: "")
        item.submenu = menu
        main.addItem(item)
    }
}

/// Экспорт/импорт прогресса через системные панели (`window.webkit.messageHandlers.files`).
///   {op:'save', name, text} → NSSavePanel → {ok:true, path} | {ok:false, error}
///   {op:'open'}             → NSOpenPanel → {ok:true, text} | {ok:false, error}
///   {op:'print'}            → NSPrintOperation текущей страницы (лист у окна) → {ok:true} | {ok:false, error}
/// error === 'cancelled', если пользователь закрыл панель. Ответ — на главном потоке, ровно один раз.
@MainActor
final class FilesMessageHandler: NSObject, WKScriptMessageHandlerWithReply {
    /// Окно, к которому крепится панель-лист.
    var windowProvider: (@MainActor () -> NSWindow?)?
    /// Веб-вид, страницу которого печатаем.
    var webViewProvider: (@MainActor () -> WKWebView?)?
    /// Проверка, что сообщение пришло со страницы приложения (главный фрейм внутри web/).
    var isTrustedFrame: (@MainActor (WKFrameInfo) -> Bool)?
    /// Не более одной панели одновременно.
    private var busy = false
    /// Ответ странице после закрытия листа печати (nil — печать из меню).
    private var pendingPrintReply: OneShotReply?
    static let maxOpenBytes = 5 * 1024 * 1024

    /// Обёртка, гарантирующая единственный вызов replyHandler.
    final class OneShotReply {
        private var handler: ((Any?, String?) -> Void)?
        init(_ handler: @escaping (Any?, String?) -> Void) { self.handler = handler }
        func send(_ result: [String: Any]) {
            guard let h = handler else { return }
            handler = nil
            h(result, nil)
        }
        deinit {
            // Страховка: если ответ так и не отправлен, Promise в JS не должен висеть вечно.
            if let h = handler { h(["ok": false, "error": "Нет ответа"] as [String: Any], nil) }
        }
    }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        let reply = OneShotReply(replyHandler)
        guard let trusted = isTrustedFrame, trusted(message.frameInfo) else {
            reply.send(["ok": false, "error": "Запрос не со страницы приложения"] as [String: Any])
            return
        }
        guard let body = message.body as? [String: Any], let op = body["op"] as? String else {
            reply.send(["ok": false, "error": "Некорректное сообщение"] as [String: Any])
            return
        }
        if busy {
            reply.send(["ok": false, "error": "Окно выбора файла уже открыто"] as [String: Any])
            return
        }
        switch op {
        case "save":
            guard let text = body["text"] as? String else {
                reply.send(["ok": false, "error": "Нет текста для сохранения"] as [String: Any])
                return
            }
            save(name: body["name"] as? String, text: text, reply: reply)
        case "open":
            open(reply: reply)
        case "print":
            printPage(reply: reply)
        default:
            reply.send(["ok": false, "error": "Неизвестная операция"] as [String: Any])
        }
    }

    /// Имя по умолчанию: только последняя часть пути, без пустоты, с расширением .json.
    private static func defaultName(_ raw: String?) -> String {
        var name = (raw ?? "").replacingOccurrences(of: "/", with: "-")
            .replacingOccurrences(of: ":", with: "-")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        if name.isEmpty || name.hasPrefix(".") { name = "edu-xlsx-progress" + name }
        if !name.lowercased().hasSuffix(".json") { name += ".json" }
        return name
    }

    private func present(_ panel: NSSavePanel, completion: @escaping (NSApplication.ModalResponse) -> Void) {
        busy = true
        let done: (NSApplication.ModalResponse) -> Void = { [weak self] response in
            self?.busy = false
            completion(response)
        }
        if let window = windowProvider?(), window.isVisible, window.attachedSheet == nil {
            panel.beginSheetModal(for: window, completionHandler: done)
        } else {
            panel.begin(completionHandler: done)
        }
    }

    private func save(name: String?, text: String, reply: OneShotReply) {
        let panel = NSSavePanel()
        panel.title = "Экспорт прогресса"
        panel.nameFieldStringValue = FilesMessageHandler.defaultName(name)
        panel.allowedContentTypes = [UTType.json]   // macOS 11.0+
        panel.canCreateDirectories = true
        panel.isExtensionHidden = false
        present(panel) { response in
            guard response == .OK, let url = panel.url else {
                reply.send(["ok": false, "error": "cancelled"] as [String: Any])
                return
            }
            do {
                try Data(text.utf8).write(to: url, options: .atomic)
                reply.send(["ok": true, "path": url.path] as [String: Any])
            } catch {
                reply.send(["ok": false, "error": "Не удалось сохранить файл: \(error.localizedDescription)"] as [String: Any])
            }
        }
    }

    private func open(reply: OneShotReply) {
        let panel = NSOpenPanel()
        panel.title = "Импорт прогресса"
        panel.allowsMultipleSelection = false
        panel.canChooseDirectories = false
        panel.canChooseFiles = true
        panel.allowedContentTypes = [UTType.json]   // macOS 11.0+
        present(panel) { response in
            guard response == .OK, let url = panel.url else {
                reply.send(["ok": false, "error": "cancelled"] as [String: Any])
                return
            }
            reply.send(FilesMessageHandler.readText(url))
        }
    }

    /// Печать страницы через системный диалог (лист у окна). Стили @media print страницы применяются.
    func printPage(reply: OneShotReply?) {
        if busy {
            reply?.send(["ok": false, "error": "Окно выбора файла или печати уже открыто"] as [String: Any])
            return
        }
        guard let webView = webViewProvider?() else {
            reply?.send(["ok": false, "error": "Нечего печатать"] as [String: Any])
            return
        }
        let info = (NSPrintInfo.shared.copy() as? NSPrintInfo) ?? NSPrintInfo()
        info.horizontalPagination = .fit
        info.verticalPagination = .automatic
        info.isHorizontallyCentered = false
        info.isVerticallyCentered = false
        info.topMargin = 36; info.bottomMargin = 36; info.leftMargin = 36; info.rightMargin = 36
        let operation = webView.printOperation(with: info)
        operation.showsPrintPanel = true
        operation.showsProgressPanel = true
        operation.jobTitle = "edu.xlsx"
        // Без явного размера WebKit иногда печатает пустые страницы.
        operation.view?.frame = webView.bounds
        busy = true
        if let window = windowProvider?(), window.isVisible, window.attachedSheet == nil {
            pendingPrintReply = reply
            operation.runModal(for: window, delegate: self,
                               didRun: #selector(printOperationDidRun(_:success:contextInfo:)), contextInfo: nil)
        } else {
            let ok = operation.run()
            busy = false
            reply?.send(ok ? ["ok": true] as [String: Any] : ["ok": false, "error": "cancelled"] as [String: Any])
        }
    }

    @objc private func printOperationDidRun(_ operation: NSPrintOperation, success: Bool,
                                            contextInfo: UnsafeMutableRawPointer?) {
        busy = false
        let reply = pendingPrintReply
        pendingPrintReply = nil
        // success == false — пользователь нажал «Отменить» (или печать не удалась).
        reply?.send(success ? ["ok": true] as [String: Any] : ["ok": false, "error": "cancelled"] as [String: Any])
    }

    private static func readText(_ url: URL) -> [String: Any] {
        guard url.pathExtension.lowercased() == "json" else {
            return ["ok": false, "error": "Нужен файл .json"]
        }
        let size = (try? url.resourceValues(forKeys: [.fileSizeKey]))?.fileSize ?? -1
        if size > maxOpenBytes {
            return ["ok": false, "error": "Файл слишком большой (больше 5 МБ)"]
        }
        let data: Data
        do {
            data = try Data(contentsOf: url)
        } catch {
            return ["ok": false, "error": "Не удалось прочитать файл: \(error.localizedDescription)"]
        }
        if data.count > maxOpenBytes {
            return ["ok": false, "error": "Файл слишком большой (больше 5 МБ)"]
        }
        guard var text = String(data: data, encoding: .utf8) else {
            return ["ok": false, "error": "Файл не в кодировке UTF-8"]
        }
        if text.hasPrefix("\u{FEFF}") { text.removeFirst() } // BOM мешает JSON.parse
        return ["ok": true, "text": text]
    }
}

/// Мелкие команды от интерфейса окну (например, смена темы).
@MainActor
final class AppMessageHandler: NSObject, WKScriptMessageHandler {
    /// Команды принимаются только от главного фрейма страницы приложения (файл внутри web/).
    var isTrustedFrame: (@MainActor (WKFrameInfo) -> Bool)?

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let trusted = isTrustedFrame, trusted(message.frameInfo) else { return }
        guard let body = message.body as? [String: Any] else { return }
        switch body["op"] as? String {
        case "appearance":
            switch body["mode"] as? String {
            case "light": NSApp.appearance = NSAppearance(named: .aqua)
            case "dark": NSApp.appearance = NSAppearance(named: .darkAqua)
            default: NSApp.appearance = nil // как в системе
            }
        case "saveState":
            if let json = body["json"] as? String { StateFile.save(json) }
        default:
            break
        }
    }
}

/// Файл с прогрессом и настройками:
/// ~/Library/Application Support/edu-xlsx Trainer/state.json
/// До этапа 28 папка называлась «Excel Library»: при первом запуске её state.json копируется в новую папку
/// (старый файл остаётся как резервная копия), поэтому прогресс не теряется.
enum StateFile {
    static let folder = "edu-xlsx Trainer"
    static let legacyFolder = "Excel Library"
    static var url: URL? {
        guard let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else { return nil }
        let url = base.appendingPathComponent(folder, isDirectory: true).appendingPathComponent("state.json")
        migrateLegacy(base: base, to: url)
        return url
    }

    /// Однократный перенос: только если нового файла нет, а старый — целый JSON-объект.
    /// Пишем во временный файл и переименовываем (атомарно); старый файл остаётся как резервная копия.
    private static var migrationChecked = false
    private static func migrateLegacy(base: URL, to url: URL) {
        if migrationChecked { return }
        migrationChecked = true
        let fm = FileManager.default
        if fm.fileExists(atPath: url.path) { return }
        let legacy = base.appendingPathComponent(legacyFolder, isDirectory: true).appendingPathComponent("state.json")
        guard let data = try? Data(contentsOf: legacy),
              (try? JSONSerialization.jsonObject(with: data)) is [String: Any] else { return }
        do {
            try fm.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
            let tmp = url.deletingLastPathComponent().appendingPathComponent("state.json.migrating")
            try? fm.removeItem(at: tmp)
            try data.write(to: tmp, options: .atomic)
            try fm.moveItem(at: tmp, to: url)
        } catch {
            NSLog("edu.xlsx: не удалось перенести прогресс из «%@»: %@", legacyFolder, error.localizedDescription)
        }
    }

    /// Содержимое файла (или "{}", если файла нет / он повреждён).
    static func load() -> Data {
        guard let url = url,
              let data = try? Data(contentsOf: url),
              (try? JSONSerialization.jsonObject(with: data)) is [String: Any] else { return Data("{}".utf8) }
        return data
    }

    /// User script: base64 содержит только [A-Za-z0-9+/=], поэтому безопасно встраивается в JS.
    static func injectionScript() -> String {
        let b64 = load().base64EncodedString()
        return """
        (function () {
          try {
            var bin = atob('\(b64)');
            var bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            var obj = JSON.parse(new TextDecoder('utf-8').decode(bytes));
            window.__NATIVE_STATE__ = (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
          } catch (e) {
            window.__NATIVE_STATE__ = {};
          }
        })();
        """
    }

    static func save(_ json: String) {
        guard let url = url,
              let data = json.data(using: .utf8),
              (try? JSONSerialization.jsonObject(with: data)) is [String: Any] else { return }
        try? FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? data.write(to: url, options: .atomic)
    }
}

/// Прозрачная полоса под заголовком окна: перетаскивание и двойной щелчок.
final class DragStrip: NSView {
    override var mouseDownCanMoveWindow: Bool { true }
    override func mouseDown(with event: NSEvent) {
        if event.clickCount == 2 {
            window?.performZoom(nil)
        } else {
            window?.performDrag(with: event)
        }
    }
}
