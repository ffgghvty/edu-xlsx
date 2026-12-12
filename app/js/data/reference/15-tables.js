/* Справочник «Таблицы и данные» (этап 8): SUBTOTAL и возможности Excel. id статей не менять. */
App.reference.category({
  id: 'tables',
  title: 'Таблицы и данные',
  order: 25,
  description: 'Умные таблицы, сортировка и фильтры, очистка данных, проверка ввода, условное форматирование.',
  entries: [
    {
      id: 'subtotal', kind: 'function', name: 'SUBTOTAL', names: { ru: 'ПРОМЕЖУТОЧНЫЕ.ИТОГИ' }, title: 'SUBTOTAL',
      summary: 'Считает сумму, среднее, количество и т. п. по диапазону, пропуская строки, скрытые фильтром.',
      syntax: 'SUBTOTAL(function_num, ref1, [ref2], …)',
      args: [
        { name: 'function_num', desc: 'Код действия: `1`–`11` (скрытые вручную строки учитываются) или `101`–`111` (не учитываются).' },
        { name: 'ref1, ref2…', desc: 'Диапазоны или ссылки, по которым считаем.' }
      ],
      returns: 'Число — результат выбранного действия по видимым строкам.',
      description: 'Коды: `1`/`101` — `AVERAGE`, `2`/`102` — `COUNT`, `3`/`103` — `COUNTA`, `4`/`104` — `MAX`, `5`/`105` — `MIN`, `6`/`106` — `PRODUCT`, `9`/`109` — `SUM`. Строки, скрытые **фильтром**, игнорируются при любом коде; разница кодов — только для строк, скрытых вручную (Hide). Эту функцию подставляет {{Total Row}} умной таблицы. Вложенные `SUBTOTAL` внутри диапазона не учитываются, поэтому общий итог не удваивает промежуточные.',
      examples: [
        { formula: '=SUBTOTAL(109,A1:A3)', sheet: [[10], [20], [30]], result: '60', explain: 'Код `109` — сумма видимых строк; без фильтра совпадает с `SUM`.' },
        { formula: '=SUM(Sales[Amount])', sheet: [['Amount'], [10], [20], [30]], tables: [{ name: 'Sales', ref: 'A1:A4' }], result: '60', explain: 'Структурированная ссылка: столбец `Amount` таблицы `Sales` без заголовка.' }
      ],
      notes: [
        'Для итога по видимому после фильтра берите `109` (сумма), `103` (количество непустых).',
        'Скрытые столбцы функция не учитывает ни при каком коде — только строки.',
        'Обычные `SUM`, `COUNT` считают и скрытые фильтром строки.'
      ],
      related: ['sum', 'counta', 'ft-format-table', 'ft-filter'],
      keywords: ['промежуточные итоги', 'subtotal', 'видимые строки', 'фильтр', 'итог'], engine: true
    },
    {
      id: 'ft-format-table', kind: 'feature', name: 'Format as Table', title: 'Умная таблица (Format as Table)',
      summary: 'Превращает диапазон в именованную таблицу, которая растёт вместе с данными.',
      description: 'Встаньте в данные и нажмите {{Home > Format as Table}} или `⌘T` / `Ctrl+T`; подтвердите диапазон и галочку {{My table has headers}}. Появляется вкладка {{Table Design}} (на Mac — возможно {{Table}}): поле {{Table Name}} (имя вместо `Table1`), {{Total Row}} (строка итогов на `SUBTOTAL`), {{Convert to Range}} (вернуть обычный диапазон). Формула в новом столбце заполняет весь столбец (вычисляемый столбец).',
      notes: ['Имя таблицы: без пробелов, начинается с буквы или `_`.', 'Строка, дописанная под таблицей, входит в неё сама.', 'Заголовки таблицы всегда текст; повторяющиеся имена Excel делает уникальными (`Name2`).'],
      related: ['ft-structured-refs', 'subtotal', 'ft-filter'],
      keywords: ['таблица', 'умная таблица', 'format as table', 'ctrl+t', 'table design', 'total row'],
      mac: '`⌘T`; вкладка Table (или Table Design)', win: '`Ctrl+T`; вкладка Table Design', engine: false, uiCheck: true
    },
    {
      id: 'ft-structured-refs', kind: 'feature', name: 'Structured references', title: 'Структурированные ссылки',
      summary: 'Ссылки на таблицы и их столбцы по именам: `Sales[Amount]`, `[@Qty]`.',
      description: '`Sales[Amount]` — столбец без заголовка и итогов; `[@Qty]` — значение текущей строки; `Sales[[#Headers],[Amount]]` — заголовок; `Sales[#Totals]` — строка итогов; `Sales[#All]` — вся таблица; `Sales[[Qty]:[Price]]` — несколько столбцов. Ссылка сама растёт с таблицей и не сдвигается при сортировке и вставках.',
      notes: ['Внутри таблицы можно писать `[@Qty]`, снаружи — `Sales[@Qty]`.', 'Спецсимволы в имени столбца экранируются апострофом.', 'При переименовании столбца или таблицы через интерфейс формулы обновляются сами.'],
      related: ['ft-format-table', 'sumifs', 'xlookup', 'rows'],
      keywords: ['структурированные ссылки', 'структурная ссылка', '@', 'столбец таблицы', 'sales[amount]', '#headers', '#totals'],
      engine: false
    },
    {
      id: 'ft-sort', kind: 'feature', name: 'Sort', title: 'Сортировка (Sort)',
      summary: 'Меняет порядок строк по одному или нескольким столбцам.',
      description: '{{Data > Sort A to Z}} / {{Data > Sort Z to A}} — по столбцу активной ячейки. {{Data > Sort}} открывает диалог {{Custom Sort}} с уровнями ({{Add Level}}): сначала один столбец, потом другой; порядок — по возрастанию, убыванию или по списку. Строки переезжают целиком.',
      notes: ['Сортировка меняет данные на месте; отмена — Undo.', 'Числа-как-текст сортируются как текст.', 'Не нужна правка исходных — используйте функцию `SORT` (динамические массивы).'],
      related: ['ft-filter', 'ft-format-table'], keywords: ['сортировка', 'sort', 'custom sort', 'порядок'], engine: false, uiCheck: true
    },
    {
      id: 'ft-filter', kind: 'feature', name: 'Filter', title: 'Фильтр (AutoFilter)',
      summary: 'Скрывает строки, не подходящие под условие.',
      description: '{{Data > Filter}} ставит стрелки в заголовки (в таблице они есть по умолчанию). Через стрелку выбирают значения или условия ({{Text Filters}}, {{Number Filters}}). Скрытые строки не удаляются, номера строк становятся синими. {{Data > Clear}} снимает фильтры. Сумма по видимому — через `SUBTOTAL`.',
      notes: ['`SUM` считает и скрытые строки, `SUBTOTAL(109, …)` — только видимые.', 'Скопировать видимое: выделить и вставить — Excel копирует только видимые строки.'],
      related: ['subtotal', 'ft-sort', 'ft-format-table'], keywords: ['фильтр', 'автофильтр', 'filter', 'скрыть строки'], engine: false, uiCheck: true
    },
    {
      id: 'ft-remove-duplicates', kind: 'feature', name: 'Remove Duplicates', title: 'Удалить дубликаты (Remove Duplicates)',
      summary: 'Удаляет повторяющиеся строки, оставляя первую.',
      description: '{{Data > Remove Duplicates}}: выберите столбцы, по которым ищем повтор, и отметьте {{My data has headers}}. Дубликат — совпадение по **всем** выбранным столбцам; регистр не важен, лишний пробел делает значение другим. Excel сообщит, сколько удалено и сколько осталось.',
      notes: ['Меняет данные на месте — сначала сделайте копию.', 'Перед этим уберите лишние пробелы (`TRIM`).', 'Не меняя исходных: функция `UNIQUE`.'],
      related: ['trim', 'ft-text-to-columns'], keywords: ['дубликаты', 'повторы', 'remove duplicates', 'уникальные'], engine: false, uiCheck: true
    },
    {
      id: 'ft-text-to-columns', kind: 'feature', name: 'Text to Columns', title: 'Текст по столбцам (Text to Columns)',
      summary: 'Разделяет содержимое ячеек на несколько столбцов по разделителю.',
      description: 'Выделите столбец → {{Data > Text to Columns}} → {{Delimited}} (по разделителю) или {{Fixed width}} (по ширине) → отметьте разделитель → при необходимости задайте формат столбцов → {{Finish}}. Результат пишется вправо и затирает занятые ячейки. Тем же мастером числа-как-текст превращают в числа.',
      notes: ['Освободите столбцы справа заранее.', 'Чтобы сохранить ведущие нули, задайте формат {{Text}} на последнем шаге.', 'Без изменения исходных — `TEXTBEFORE`, `TEXTAFTER`, `LEFT`, `MID` (модуль 5).'],
      related: ['textbefore', 'textafter', 'left', 'trim', 'value'], keywords: ['текст по столбцам', 'разделить', 'text to columns', 'разделитель'], engine: false, uiCheck: true
    },
    {
      id: 'ft-data-validation', kind: 'feature', name: 'Data Validation', title: 'Проверка данных (Data Validation)',
      summary: 'Ограничивает ввод в ячейку: списком, числом, датой, длиной текста или формулой.',
      description: '{{Data > Data Validation}} → вкладки {{Settings}} ({{Allow}}: {{List}}, {{Whole number}}, {{Decimal}}, {{Date}}, {{Text length}}, {{Custom}}), {{Input Message}} (подсказка) и {{Error Alert}} (стиль {{Stop}}, {{Warning}}, {{Information}}). {{Circle Invalid Data}} обводит уже введённые неверные значения.',
      notes: ['Проверяет только ручной ввод; вставка копированием может обойти правило.', 'В {{List}} значения через запятую без пробелов: `New,Paid,Closed`.', 'Правило {{Custom}} — формула `TRUE`/`FALSE`, например `=COUNTIF($A$2:$A$100, A2)=1`.'],
      related: ['countif', 'ft-conditional-formatting'], keywords: ['проверка данных', 'выпадающий список', 'data validation', 'ограничение ввода', 'circle invalid data'],
      engine: false, uiCheck: true
    },
    {
      id: 'ft-conditional-formatting', kind: 'feature', name: 'Conditional Formatting', title: 'Условное форматирование',
      summary: 'Раскрашивает ячейки по правилам и меняет вид вместе с данными.',
      description: '{{Home > Conditional Formatting}}: {{Highlight Cells Rules}} (больше, меньше, между, текст, дубликаты), {{Top/Bottom Rules}} (первые/последние N, выше среднего), {{Data Bars}}, {{Color Scales}}, {{Icon Sets}}, {{New Rule}} → правило с формулой (`=$D2>1000`, пишется для первой ячейки выделения). {{Manage Rules}} — список правил, порядок и диапазон {{Applies to}}; {{Clear Rules}} — удалить.',
      notes: ['В формуле правила нужны смешанные ссылки: `$D2` красит строку по столбцу D.', 'Цвет — не значение: посчитать подсвеченные ячейки формулой нельзя, считайте по условию.', 'Копирование и вставка плодят лишние правила — смотрите {{Manage Rules}}.'],
      related: ['ft-data-validation', 'countif', 'sumifs'], keywords: ['условное форматирование', 'подсветка', 'data bars', 'color scales', 'manage rules', 'правило с формулой'],
      engine: false, uiCheck: true
    }
  ]
});
