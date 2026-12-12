/* Справочник «Автоматизация» (этап 13): макросы, VBA, Office Scripts, безопасность. 7 статей (feature/concept),
   engine: false — VBA и TypeScript в движке не исполняются. id статей не менять. */
App.reference.category({
  id: 'automation',
  title: 'Автоматизация: макросы, VBA, Office Scripts',
  order: 33,
  description: 'Запись макросов, редактор VBA, объекты Range и Cells, циклы, Office Scripts и безопасность макросов.',
  entries: [
    {
      id: 'au-macro-recorder', kind: 'feature', name: 'Record Macro', title: 'Запись макроса (Record Macro)',
      summary: 'Записывает ваши действия в код VBA, чтобы повторять их одной командой.',
      description: 'Включите вкладку {{Developer}} и нажмите {{Developer > Code > Record Macro}}. Задайте {{Macro name}}, при желании {{Shortcut key}} и место в {{Store macro in}}. Выполните действия и остановите запись: {{Developer > Code > Stop Recording}}. {{Developer > Code > Use Relative References}} записывает смещения от активной ячейки вместо абсолютных адресов. Книгу с макросом сохраняют как {{Excel Macro-Enabled Workbook (.xlsm)}}.',
      notes: ['Рекордер не создаёт циклов и условий — их добавляют в код вручную.', 'Выполнение макроса нельзя отменить `Ctrl+Z`.', 'Имя без пробелов, начинается с буквы.', 'Mac: вкладка Developer включается в {{Excel > Settings > Ribbon & Toolbar}}.'],
      related: ['au-personal-macro-workbook', 'au-vba-editor', 'au-macro-security'],
      keywords: ['record macro', 'запись макроса', 'macro', 'макрос', 'developer', 'xlsm', 'relative references'],
      mac: 'Developer > Record Macro (путь проверить)', win: 'Developer > Code > Record Macro', engine: false, uiCheck: true
    },
    {
      id: 'au-personal-macro-workbook', kind: 'concept', name: 'Personal Macro Workbook', title: 'Личная книга макросов (PERSONAL.XLSB)',
      summary: 'Скрытая книга, которая открывается вместе с Excel и хранит макросы, доступные во всех ваших книгах.',
      description: 'Выберите {{Personal Macro Workbook}} в поле {{Store macro in}} при записи макроса. Excel создаст скрытый файл `PERSONAL.XLSB`; при закрытии предложит его сохранить. Макросы оттуда можно запускать в любой открытой книге.',
      notes: ['При пересылке книги коллеге макроса из PERSONAL.XLSB в ней нет.', 'Показать книгу: {{View}} → Unhide.', 'Хорош для общих утилит: очистка, форматирование.'],
      related: ['au-macro-recorder', 'au-vba-editor'],
      keywords: ['personal macro workbook', 'personal.xlsb', 'личная книга макросов', 'макросы для всех книг'],
      mac: 'Работает так же; путь файла на Mac — в скрытой папке автозагрузки Excel (проверить)', win: 'Файл PERSONAL.XLSB в папке XLSTART', engine: false, uiCheck: true
    },
    {
      id: 'au-vba-editor', kind: 'feature', name: 'Visual Basic Editor', title: 'Редактор VBA (Visual Basic Editor)',
      summary: 'Окно для чтения, написания и отладки кода VBA: модули, процедуры Sub, запуск, шаги F8.',
      description: 'Откройте {{Developer > Code > Visual Basic}} (Windows — `Alt+F11`; Mac — `⌥F11`). Слева {{Project Explorer}}, справа код. Новый модуль — Insert → {{Module}}. Запуск: {{Run > Run Sub/UserForm}} (Windows `F5`). Отладка: {{Debug > Step Into}} (Windows `F8`), {{Debug > Toggle Breakpoint}}, вывод `Debug.Print` — в {{Immediate Window}}. `Option Explicit` вверху модуля требует объявлять переменные.',
      notes: ['`Sub … End Sub` — процедура; `Function` — возвращает значение.', 'Комментарий начинается с апострофа.', 'Код надо сохранять в `.xlsm`.', 'Клавиши запуска и шагов на Mac проверьте в меню VBE.'],
      related: ['au-vba-range-cells', 'au-vba-loops-if', 'au-macro-recorder'],
      keywords: ['vba', 'vbe', 'visual basic editor', 'alt+f11', 'module', 'sub', 'msgbox', 'debug', 'f8'],
      mac: 'Developer > Visual Basic; ⌥F11 (проверить)', win: 'Developer > Code > Visual Basic; Alt+F11', engine: false, uiCheck: true
    },
    {
      id: 'au-vba-range-cells', kind: 'concept', name: 'Range, Cells, Offset', title: 'VBA: Range, Cells, Offset, Value',
      summary: 'Как из кода обратиться к ячейке: по адресу, по номерам строки и столбца, со сдвигом.',
      description: '`Range("C2")` — по адресу; `Cells(2, 3)` — строка, столбец (удобно в цикле); `Range("B2").Offset(1, 2)` — сдвиг на 1 вниз и 2 вправо (`D3`). `.Value` — значение, `.Formula` — формула, `.Clear` — очистка. Адрес в цикле: `Range("C" & i)`. Точнее с указанием листа: `Worksheets("Sales").Range("A1")`. Часть [[object-model|объектной модели]].',
      notes: ['Объекты присваивают через `Set`: `Set ws = Worksheets(1)`.', 'Пустая ячейка равна `0` и `""` при сравнении: проверяйте `IsEmpty`.', 'Последняя строка: `Cells(Rows.Count, "A").End(xlUp).Row`.'],
      related: ['au-vba-loops-if', 'au-vba-editor'],
      keywords: ['range', 'cells', 'offset', 'value', 'vba', 'адрес ячейки', 'обращение к ячейке'],
      mac: 'Одинаково', win: 'Одинаково', engine: false, uiCheck: false
    },
    {
      id: 'au-vba-loops-if', kind: 'concept', name: 'For, For Each, If', title: 'VBA: циклы и условия',
      summary: 'Блоки управления кодом: повторить для каждой строки и принять решение по условию.',
      description: '`For i = 2 To lastRow … Next i` повторяет тело для каждой строки. `For Each c In Range("A2:A20") … Next c` обходит ячейки. `If … Then … ElseIf … Else … End If` ветвит выбор; `And`, `Or`, `Not` — логика; `Mod` — остаток. Удаляя строки в цикле, идите снизу вверх: `For i = lastRow To 2 Step -1`. Для скорости: `Application.ScreenUpdating = False` (не забудьте вернуть `True`).',
      notes: ['Цикл с накоплением суммы чаще заменяется `SUMIFS`.', 'Текст в VBA по умолчанию сравнивается с учётом регистра, в формулах — без него.', 'Для номера строки берите `Long`, не `Integer`.'],
      related: ['au-vba-range-cells', 'au-vba-editor', 'sumifs'],
      keywords: ['for', 'for each', 'if', 'цикл', 'условие', 'vba', 'lastrow', 'курсор'],
      mac: 'Одинаково', win: 'Одинаково', engine: false, uiCheck: false
    },
    {
      id: 'au-office-scripts', kind: 'feature', name: 'Office Scripts', title: 'Office Scripts (сценарии Excel на TypeScript)',
      summary: 'Облачная автоматизация Excel на TypeScript: запись на вкладке Automate, запуск по требованию или из Power Automate.',
      description: 'Вкладка {{Automate}}: {{Record Actions}} записывает действия, {{New Script}} открывает {{Code Editor}}, {{All Scripts}} — список сценариев; кнопка {{Run}} запускает. Скрипт: `function main(workbook: ExcelScript.Workbook) { … }`. Сценарии хранятся в OneDrive. Через Power Automate запускаются по расписанию или событию. Требуют подходящей лицензии Microsoft 365.',
      notes: ['Основная среда — Excel для веба; на настольных версиях зависит от версии и лицензии.', 'Нет доступа к файловой системе — безопаснее VBA.', 'Код VBA напрямую не переносится.'],
      related: ['au-vba-editor', 'au-macro-recorder', 'au-macro-security'],
      keywords: ['office scripts', 'typescript', 'automate', 'power automate', 'скрипт', 'сценарий'],
      mac: 'Зависит от версии и лицензии: проверить вкладку Automate', win: 'Automate (Microsoft 365 с лицензией для работы/учёбы)', engine: false, uiCheck: true
    },
    {
      id: 'au-macro-security', kind: 'concept', name: 'Macro Settings', title: 'Безопасность макросов (Macro Settings, Protected View)',
      summary: 'Как Excel защищает от вредоносных макросов и какие настройки выбрать.',
      description: 'Открывайте {{File > Options > Trust Center > Trust Center Settings > Macro Settings}} (Windows; Mac — раздел Security в {{Excel > Settings}}). Режимы: {{Disable VBA macros without notification}}, {{Disable VBA macros with notification}} (по умолчанию), {{Disable VBA macros except digitally signed macros}}, {{Enable VBA macros (not recommended; potentially dangerous code can run)}} (не рекомендуется). Книги из интернета и почты открываются в {{Protected View}}: сначала {{Enable Editing}}, затем отдельное решение {{Enable Content}}. {{Trusted Locations}} — папки без предупреждений. Подпись: VBE → Tools → {{Digital Signature}}.',
      notes: ['Никогда не включайте макросы в письме от незнакомца.', 'Подозрительные имена: `Auto_Open`, `Workbook_Open`; опасные вызовы: `Shell`, `CreateObject`.', 'Формат `.xlsx` макросов не содержит, `.xlsm` — содержит.', 'Для файлов из интернета на Windows макросы могут быть заблокированы по умолчанию.'],
      related: ['au-macro-recorder', 'au-office-scripts'],
      keywords: ['macro security', 'trust center', 'protected view', 'enable content', 'безопасность макросов', 'xlsm', 'фишинг'],
      mac: 'Excel > Settings > Security (путь проверить)', win: 'File > Options > Trust Center > Trust Center Settings > Macro Settings', engine: false, uiCheck: true
    }
  ]
});
