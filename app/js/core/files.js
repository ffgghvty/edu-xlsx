/*
 * Сохранение и открытие текстовых файлов (экспорт/импорт прогресса; перенос из SQL Library, этап 7).
 *
 *   App.files.saveText(defaultName, text) → Promise<{ ok, path?, cancelled?, fallback?, error? }>
 *   App.files.openText()                  → Promise<{ ok, text?, name?, cancelled?, error? }>
 *   App.files.print()                     → Promise<{ ok, native?, cancelled?, error? }>  (этап 15)
 *
 * Мост выбирается так:
 *   1. window.webkit.messageHandlers.files — оболочка macOS (macos/App.swift, этап 15):
 *        { op: 'save', name, text } → NSSavePanel → { ok: true, path } | { ok: false, cancelled: true } | { ok: false, error }
 *        { op: 'open' }             → NSOpenPanel (.json, до 5 МБ) → { ok: true, text, name? } | { ok: false, cancelled?, error? }
 *        { op: 'print' }            → NSPrintOperation текущей страницы (лист у окна) → { ok: true } | { ok: false, error }
 *   2. window.__TAURI__ — оболочка Tauri для Windows и Linux (desktop/src-tauri, этап 25): save_file / open_file,
 *        печать — window.print();
 *   3. window.FilesBridge(msg) → Promise — для тестов (тот же протокол).
 *   4. Запасной путь браузера: save — скачивание через Blob + <a download> (если оно невозможно — копия в буфер
 *      обмена с message для показа),
 *      open — скрытый <input type="file" accept=".json">,
 *      print — window.print().
 * Ошибки не бросаются: всегда приходит объект с ok.
 */
(function () {
  const App = (window.App = window.App || {});
  const MAX_BYTES = 5 * 1024 * 1024;
  const TOO_BIG = () => App.t('core.files.tooBig');

  function bridge() {
    const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.files;
    if (h) return (msg) => h.postMessage(msg);
    const inv = App.util && App.util.tauriInvoke ? App.util.tauriInvoke() : null;
    if (inv) return tauriBridge(inv);
    if (typeof window.FilesBridge === 'function') return (msg) => window.FilesBridge(msg);
    return null;
  }

  /* Оболочка Tauri (Windows/Linux, desktop/src-tauri): тот же протокол поверх команд Rust. Печать — window.print():
     в WebView2 и WebKitGTK он открывает системный диалог. */
  function tauriBridge(inv) {
    return (msg) => {
      if (msg.op === 'save') return inv('save_file', { name: msg.name, text: msg.text });
      if (msg.op === 'open') return Promise.resolve(inv('open_file')).then((r) => (r && r.error === 'too big' ? { ok: false, error: TOO_BIG() } : r));
      if (msg.op === 'print') { window.print(); return Promise.resolve({ ok: true }); }
      return Promise.resolve({ ok: false });
    };
  }

  /* Привести ответ моста к { ok, ... } — Swift может вернуть что угодно. */
  function normalize(r, kind) {
    if (!r || typeof r !== 'object') return { ok: false, error: App.t('core.files.noAnswer') };
    // Swift отвечает на отмену { ok:false, error:'cancelled' }; поддерживаем и { cancelled:true }.
    if (r.cancelled || r.error === 'cancelled') return { ok: false, cancelled: true };
    if (r.error) return { ok: false, error: String(r.error) };
    if (kind === 'open') {
      if (typeof r.text !== 'string') return { ok: false, error: App.t('core.files.notRead') };
      if (r.text.length > MAX_BYTES) return { ok: false, error: TOO_BIG() };
      return { ok: true, text: r.text, name: typeof r.name === 'string' ? r.name : undefined };
    }
    return r.ok === false ? { ok: false, error: App.t('core.files.notSaved') } : { ok: true, path: typeof r.path === 'string' ? r.path : undefined };
  }

  function safeName(name) {
    const n = String(name || 'edu-xlsx.json').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').trim();
    return n || 'edu-xlsx.json';
  }

  /* Браузер: скачать файл. Буфер обмена не трогаем молча: копия — только если скачать не удалось,
     и тогда ответ несёт message для показа пользователю. */
  async function browserSave(name, text) {
    try {
      const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = name; a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 1000);
      return { ok: true, fallback: true, downloaded: true, copied: false };
    } catch (e) { /* скачивание невозможно — запасной путь ниже */ }
    let copied = false;
    try { copied = App.util && App.util.copy ? await App.util.copy(text) : false; } catch (e) { /* ignore */ }
    if (!copied) return { ok: false, error: App.t('core.files.saveFailed') };
    return { ok: true, fallback: true, downloaded: false, copied: true,
      message: App.t('core.files.copiedInstead') };
  }

  /* Браузер: выбрать файл через <input type=file>. Отмену диалога браузер не сообщает надёжно —
     ловим возврат фокуса в окно. */
  function browserOpen() {
    return new Promise((resolve) => {
      let done = false;
      const finish = (r) => {
        if (done) return;
        done = true;
        resolve(r);
        try { window.removeEventListener('focus', onFocus); input.remove(); } catch (e) { /* ignore */ }
      };
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.style.display = 'none';
      input.addEventListener('change', () => {
        const f = input.files && input.files[0];
        if (!f) { finish({ ok: false, cancelled: true }); return; }
        if (f.size > MAX_BYTES) { finish({ ok: false, error: TOO_BIG() }); return; }
        const reader = new FileReader();
        reader.onload = () => finish({ ok: true, text: String(reader.result || ''), name: f.name });
        reader.onerror = () => finish({ ok: false, error: App.t('core.files.readFailed') });
        reader.readAsText(f);
      });
      function onFocus() { setTimeout(() => { if (!input.files || !input.files.length) finish({ ok: false, cancelled: true }); }, 1000); }
      document.body.appendChild(input);
      window.addEventListener('focus', onFocus);
      try { input.click(); } catch (e) { finish({ ok: false, error: App.t('core.files.pickerFailed') }); }
    });
  }

  App.files = {
    MAX_BYTES,
    get native() { return !!bridge(); },
    async saveText(defaultName, text) {
      const name = safeName(defaultName);
      const send = bridge();
      if (send) {
        try { return normalize(await send({ op: 'save', name, text: String(text) }), 'save'); }
        catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
      }
      return browserSave(name, String(text));
    },
    async openText() {
      const send = bridge();
      if (send) {
        try { return normalize(await send({ op: 'open' }), 'open'); }
        catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
      }
      return browserOpen();
    },
    /* Печать текущей страницы (шпаргалки #/print/<id>). В оболочке WKWebView window.print() не работает —
       печатает Swift (NSPrintOperation); в браузере — системный диалог window.print(). */
    async print() {
      const send = bridge();
      if (send) {
        try {
          const r = await send({ op: 'print' });
          if (r && typeof r === 'object' && (r.cancelled || r.error === 'cancelled')) return { ok: false, native: true, cancelled: true };
          if (r && typeof r === 'object' && (r.error || r.ok === false)) return { ok: false, native: true, error: String(r.error || App.t('core.files.printFailed')) };
          return { ok: true, native: true };
        } catch (e) { return { ok: false, native: true, error: String((e && e.message) || e) }; }
      }
      try {
        if (typeof window.print !== 'function') return { ok: false, error: App.t('core.files.printUnavailable') };
        window.print();
        return { ok: true, native: false };
      } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
    }
  };
})();
