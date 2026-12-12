/* Справочник: интерфейс Excel (этап 4). Microsoft 365, английский интерфейс. id статей не менять. */
App.reference.category({
  id: 'interface',
  title: 'Интерфейс',
  order: 80,
  description: 'Окно Excel: лента, строка формул, листы, строка состояния.',
  entries: [
    {
      id: 'ui-ribbon', kind: 'ui', name: 'Ribbon', title: 'Лента (Ribbon)',
      summary: 'Полоса вкладок и команд вверху окна.',
      description: 'Команды собраны во вкладки ({{Home}}, {{Insert}}, {{Page Layout}}, {{Formulas}}, {{Data}}, {{Review}}, {{View}}) и группы. Часть вкладок появляется только в контексте: например, Table Design у выделенной таблицы.',
      notes: ['Свернуть/развернуть ленту: ⌘⌥R (Mac), Ctrl+F1 (Windows).', 'На Mac в строке меню сверху есть ещё меню Excel и File — часть команд дублируется там.'],
      related: ['ui-tabs', 'ui-qat', 'sc-fill-down'], keywords: ['лента', 'вкладки', 'ribbon'], engine: false, uiCheck: true,
      mac: 'Вверху окна, под строкой меню macOS', win: 'Вверху окна, под заголовком'
    },
    {
      id: 'ui-tabs', kind: 'ui', name: 'Ribbon tabs', title: 'Вкладки ленты',
      summary: 'Главные вкладки и за что они отвечают.',
      description: '{{Home}} — шрифт, выравнивание, форматы чисел; {{Insert}} — таблицы, диаграммы, сводные; {{Formulas}} — библиотека функций, имена, проверка формул; {{Data}} — сортировка, фильтр, Power Query, проверка данных; {{Review}} — комментарии, защита; {{View}} — закрепление областей, режимы просмотра.',
      notes: ['Вкладка {{Developer}} по умолчанию скрыта и включается в настройках ленты.'],
      related: ['ui-ribbon'], keywords: ['вкладки', 'home', 'insert', 'data', 'formulas'], engine: false, uiCheck: true
    },
    {
      id: 'ui-name-box', kind: 'ui', name: 'Name Box', title: 'Поле имени (Name Box)',
      summary: 'Показывает адрес выделенной ячейки или имя диапазона и позволяет перейти к адресу.',
      description: 'Расположено слева над листом, рядом со строкой формул. Введите адрес (`D20`, `A1:B5`) или имя и нажмите Enter — Excel перейдёт туда или выделит диапазон. Здесь же задают имя выделенного диапазона.',
      notes: ['Перейти к любой ячейке: ⌃G (Mac) или F5 / Ctrl+G (Windows) — диалог {{Go To}}.'],
      related: ['ui-formula-bar'], keywords: ['адрес', 'имя ячейки', 'перейти', 'поле имени'], engine: false,
      mac: 'Слева над сеткой листа', win: 'Слева над сеткой листа'
    },
    {
      id: 'ui-formula-bar', kind: 'ui', name: 'Formula Bar', title: 'Строка формул (Formula Bar)',
      summary: 'Показывает и позволяет править содержимое выделенной ячейки.',
      description: 'В ячейке виден результат, а в строке формул — сама формула или введённое значение. Справа кнопка разворачивания для длинных формул. Редактировать можно и в ячейке (F2).',
      notes: ['Развернуть/свернуть строку формул: ⌃⇧U (Mac), Ctrl+Shift+U (Windows).', 'Если строки не видно — включите её на вкладке {{View}} (флажок Formula Bar).'],
      related: ['ui-name-box'], keywords: ['формула', 'содержимое ячейки', 'fx'], engine: false, uiCheck: true
    },
    {
      id: 'ui-status-bar', kind: 'ui', name: 'Status Bar', title: 'Строка состояния (Status Bar)',
      summary: 'Нижняя полоса: режим, быстрая статистика по выделению, масштаб.',
      description: 'При выделении чисел показывает Average, Count и Sum без единой формулы. Правый щелчок по строке открывает список отображаемых показателей. Слева — режим: Ready, Enter, Edit.',
      notes: ['Быстрая проверка суммы выделенного диапазона — взгляд на Status Bar.'],
      related: ['ui-formula-bar'], keywords: ['сумма выделенного', 'среднее', 'режим', 'ready'], engine: false
    },
    {
      id: 'ui-qat', kind: 'ui', name: 'Quick Access Toolbar', title: 'Панель быстрого доступа (Quick Access Toolbar)',
      summary: 'Маленькая панель с любимыми командами: сохранить, отменить, повторить.',
      description: 'На Windows она над или под лентой; на Mac по умолчанию скрыта и включается через {{Excel › Settings › Ribbon & Toolbar}}. Туда можно добавить любую команду.',
      notes: ['На Windows: Alt + номер позиции запускает кнопку панели.'],
      related: ['ui-ribbon'], keywords: ['быстрый доступ', 'отмена', 'qat'], engine: false, uiCheck: true,
      mac: 'Excel › Settings › Ribbon & Toolbar', win: 'Над лентой, справа кнопка-стрелка для настройки'
    },
    {
      id: 'ui-backstage', kind: 'ui', name: 'File menu', title: 'Меню File (Backstage)',
      summary: 'Работа с файлом целиком: открыть, сохранить, экспорт, печать, параметры.',
      description: 'На Windows вкладка {{File}} открывает полноэкранное Backstage с Info, Save As, Export, Options. На Mac те же команды в строке меню macOS: меню File и меню Excel (Settings, в старых версиях Preferences).',
      notes: ['Параметры Excel: Windows — File › Options; Mac — Excel › Settings (⌘,; в старых версиях Preferences).'],
      related: ['ui-qat'], keywords: ['файл', 'сохранить как', 'параметры', 'backstage', 'options'], engine: false, uiCheck: true,
      mac: 'Меню File и Excel в строке меню', win: 'Вкладка File'
    },
    {
      id: 'ui-sheet-tabs', kind: 'ui', name: 'Sheet tabs', title: 'Ярлыки листов (Sheet tabs)',
      summary: 'Полоса внизу окна с названиями листов книги.',
      description: 'Щелчок переключает лист, двойной щелчок переименовывает, кнопка + добавляет новый, правый щелчок открывает меню: {{Insert}}, {{Delete}}, {{Rename}}, {{Move or Copy}}, цвет ярлыка.',
      notes: ['Ссылка на другой лист: `Sheet2!A1`; если в имени листа пробел — в апострофах: `\'My Sheet\'!A1`.', 'Следующий/предыдущий лист: Ctrl+PgDn / Ctrl+PgUp (на Mac — Fn+Ctrl+↓ / ↑ или ⌥→ / ⌥←).'],
      related: ['ui-status-bar'], keywords: ['лист', 'вкладки внизу', 'переименовать лист'], engine: false, uiCheck: true
    },
    {
      id: 'ui-grid', kind: 'ui', name: 'Worksheet grid', title: 'Сетка листа: ячейки, заголовки, выделение',
      summary: 'Рабочая область: столбцы A, B, C…, строки 1, 2, 3…, ячейки на пересечении.',
      description: 'Активная ячейка обведена рамкой, у неё в правом нижнем углу маркер заполнения (Fill Handle). Щелчок по заголовку столбца или строки выделяет её целиком, угол слева вверху — весь лист. Лист содержит 1 048 576 строк и 16 384 столбца (до XFD).',
      notes: ['Выделить столбец: Ctrl+Space (Mac и Windows); строку: Shift+Space.'],
      related: ['ui-name-box', 'sc-fill-down'], keywords: ['ячейка', 'столбец', 'строка', 'маркер заполнения', 'fill handle'], engine: false, uiCheck: true
    },
    {
      id: 'ui-format-cells', kind: 'ui', name: 'Format Cells', title: 'Диалог Format Cells',
      summary: 'Окно со всеми настройками оформления ячеек.',
      description: 'Вкладки: Number (числовые форматы), Alignment, Font, Border, Fill, Protection. Открывается правым щелчком по ячейке › {{Format Cells…}} или сочетанием ⌘1 (Mac) / Ctrl+1 (Windows).',
      notes: ['Формат меняет только внешний вид; значение в ячейке остаётся прежним.'],
      related: ['ui-tabs'], keywords: ['формат ячеек', 'числовой формат', 'выравнивание'], engine: false, uiCheck: true,
      mac: '⌘1', win: 'Ctrl+1'
    },
    {
      id: 'ui-insert-function', kind: 'ui', name: 'Insert Function', title: 'Диалог Insert Function (fx)',
      summary: 'Мастер выбора функции и заполнения аргументов.',
      description: 'Кнопка fx слева от строки формул или {{Formulas › Insert Function}}. Дайте описание, выберите категорию, затем в окне Function Arguments заполните аргументы — видно промежуточные значения.',
      notes: ['Быстрее вводить функцию с клавиатуры: Excel подсказывает имя и аргументы. Shift+F3 вызывает диалог на Windows (на Mac — ⇧F3).'],
      related: ['ui-formula-bar'], keywords: ['fx', 'мастер функций', 'function arguments'], engine: false, uiCheck: true
    },
    {
      id: 'ui-autosum', kind: 'ui', name: 'AutoSum', title: 'Кнопка AutoSum',
      summary: 'Вставляет SUM для соседних чисел одним нажатием.',
      description: 'Кнопка Σ на вкладках {{Home}} и {{Formulas}}. Выделите ячейку под столбцом или справа от строки чисел — Excel подставит `=SUM(…)` с предполагаемым диапазоном; проверьте рамку и нажмите Enter. В выпадающем списке рядом — Average, Count Numbers, Max, Min.',
      notes: ['Сочетание: ⌘⇧T (Mac), Alt+= (Windows).'],
      related: ['sum', 'sc-autosum'], keywords: ['автосумма', 'сумма', 'sigma', 'σ'], engine: false, uiCheck: true
    },
    {
      id: 'ui-fill-handle', kind: 'ui', name: 'Fill Handle', title: 'Маркер заполнения (Fill Handle)',
      summary: 'Квадратик в правом нижнем углу активной ячейки для протяжки и автозаполнения.',
      description: 'Потяните маркер, чтобы скопировать значение или формулу, продолжить ряд (1, 2, 3; даты; дни недели). Двойной щелчок по маркеру протягивает вниз до конца соседних данных. Кнопка Auto Fill Options рядом выбирает: копировать, продолжить ряд, только формат.',
      notes: ['Формулы при протяжке сдвигают относительные ссылки; `$` закрепляет их.'],
      related: ['sc-fill-down', 'ui-grid'], keywords: ['протяжка', 'автозаполнение', 'autofill'], engine: false, uiCheck: true
    },
    {
      id: 'ui-paste-special', kind: 'ui', name: 'Paste Special', title: 'Специальная вставка (Paste Special)',
      summary: 'Вставка только значений, формул, форматов, с операцией или транспонированием.',
      description: 'Диалог: правый щелчок › {{Paste Special…}} или ⌃⌘V (Mac) / Ctrl+Alt+V (Windows). Типичные варианты: Values (формулы превращаются в числа), Formats, Transpose, Operation (добавить число ко всем ячейкам).',
      notes: ['Values — способ «заморозить» результат формулы.'],
      related: ['ui-fill-handle'], keywords: ['вставить значения', 'транспонировать', 'paste values'], engine: false, uiCheck: true,
      mac: '⌃⌘V', win: 'Ctrl+Alt+V'
    }
  ]
});
