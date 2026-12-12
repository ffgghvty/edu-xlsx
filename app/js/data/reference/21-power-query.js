/* Справочник «Power Query» (этап 13): 8 статей-возможностей. id статей не менять.
   Подписи интерфейса и расположение на Mac — uiCheck (проверит автор). */
App.reference.category({
  id: 'power-query',
  title: 'Power Query',
  order: 31,
  description: 'Get Data и редактор запросов, очистка, Merge и Append, Unpivot и Group By, сбор файлов из папки, язык M.',
  entries: [
    {
      id: 'pq-get-data', kind: 'feature', name: 'Get Data / Power Query Editor', title: 'Загрузка данных и редактор запросов',
      summary: 'Читает источник, записывает шаги преобразования в запрос и загружает результат на лист; обновляется кнопкой Refresh.',
      description: '{{Data > Get & Transform Data > From Table/Range}} открывает {{Power Query Editor}}. Справа панель {{Applied Steps}} — список шагов запроса. {{Home > Close & Load}} кладёт результат на новый лист, {{Home > Close & Load > Close & Load To}} позволяет выбрать таблицу, {{PivotTable Report}} или {{Only Create Connection}} и отметить {{Add this data to the Data Model}}. Другие источники — {{Data > Get Data}} ({{From File}}: {{From Text/CSV}}, {{From Workbook}}, папка). Обновление: {{Data > Refresh All}}; список запросов: {{Data > Queries & Connections}}.',
      notes: ['Источник запрос не изменяет: строится новая таблица.', 'Правки руками в таблице-результате при {{Refresh}} пропадают.', 'Excel for Mac: редактор и обновление есть, набор источников уже, чем на Windows.'],
      related: ['pq-clean', 'pq-merge', 'pq-m-language'],
      keywords: ['power query', 'get data', 'from table/range', 'редактор запросов', 'close & load', 'refresh', 'applied steps', 'загрузка данных'],
      mac: 'Data > Get Data (Power Query) и Launch Power Query Editor; набор источников ограничен (проверить)', win: 'Data > Get & Transform Data > Get Data / From Table/Range',
      since: 'Excel 2016+; Microsoft 365', platform: null, engine: false, uiCheck: true
    },
    {
      id: 'pq-clean', kind: 'feature', name: 'Clean data in Power Query', title: 'Очистка: типы, текст, дубли, пустые',
      summary: 'Типы данных, Trim / Clean / регистр, Replace Values, Fill Down, Split Column, Remove Duplicates — шаги очистки в запросе.',
      description: '{{Home > Data Type}} — тип столбца ({{Whole Number}}, {{Decimal Number}}, {{Date}}, {{Text}}). {{Transform > Format}}: {{Trim}} (пробелы по краям), {{Clean}} (непечатаемые символы), {{Capitalize Each Word}}, {{lowercase}}, {{UPPERCASE}}. {{Transform > Replace Values}}, {{Transform > Fill > Down}}, {{Transform > Split Column > By Delimiter}}, {{Home > Remove Columns > Remove Columns}}, {{Home > Remove Rows > Remove Duplicates}}. Пустые ячейки — `null`.',
      notes: ['{{Trim}} в Power Query не схлопывает внутренние двойные пробелы (функция `TRIM` на листе — схлопывает).', 'Remove Duplicates различает регистр: сначала приведите регистр.', 'Порядок шагов важен: чистка текста до удаления дублей и группировки.'],
      related: ['pq-get-data', 'pq-merge', 'trim', 'proper'],
      keywords: ['очистка данных', 'trim', 'remove duplicates', 'удалить дубли', 'fill down', 'split column', 'тип данных', 'replace values'],
      mac: 'Те же команды в Power Query Editor (проверить подписи)', win: 'Power Query Editor: вкладки Home и Transform',
      since: 'Excel 2016+; Microsoft 365', platform: null, engine: false, uiCheck: true
    },
    {
      id: 'pq-merge', kind: 'feature', name: 'Merge Queries', title: 'Объединение таблиц по ключу (Merge Queries)',
      summary: 'Соединяет две таблицы по столбцу-ключу; вид соединения — Join Kind.',
      description: '{{Home > Merge Queries}}: выберите таблицы и ключи, затем {{Join Kind}}: {{Left Outer (all from first, matching from second)}}, {{Right Outer (all from second, matching from first)}}, {{Full Outer (all from both)}}, {{Inner (only matching rows)}}, {{Left Anti (rows only in first)}} и {{Right Anti (rows only in second)}}. Результат — столбец-таблица, который раскрывают кнопкой со стрелками. {{Merge Queries as New}} создаёт новый запрос.',
      notes: ['Неуникальный ключ во второй таблице размножает строки; `XLOOKUP` возвращает только первое совпадение.', 'Ключи сравниваются точно: пробелы и регистр важны — сначала {{Trim}}.', 'Формулой близко: `XLOOKUP` по ключу с одним совпадением.'],
      related: ['pq-append', 'pq-clean', 'xlookup'],
      keywords: ['merge', 'объединить запросы', 'join kind', 'left outer', 'inner', 'anti', 'слияние таблиц'],
      mac: 'Home > Merge Queries в Power Query Editor (проверить)', win: 'Power Query Editor > Home > Merge Queries',
      since: 'Excel 2016+; Microsoft 365', platform: null, engine: false, uiCheck: true
    },
    {
      id: 'pq-append', kind: 'feature', name: 'Append Queries', title: 'Добавление строк (Append Queries)',
      summary: 'Ставит строки одной таблицы под строками другой; столбцы сопоставляются по именам.',
      description: '{{Home > Append Queries}} добавляет строки второй таблицы (или нескольких) под первую; {{Append Queries as New}} создаёт новый запрос. Столбцы сопоставляются по именам, отсутствующее значение — `null`. Дубли не удаляются: чтобы их убрать, добавьте {{Home > Remove Rows > Remove Duplicates}}.',
      notes: ['Разные названия столбцов (`Qty` и `Quantity`) дают два отдельных столбца с пустыми значениями.', 'Формулой то же делает `VSTACK`, но он стыкует столбцы по позиции.'],
      related: ['pq-merge', 'pq-combine-files', 'vstack'],
      keywords: ['append', 'добавить запросы', 'union all', 'склеить таблицы'],
      mac: 'Home > Append Queries в Power Query Editor (проверить)', win: 'Power Query Editor > Home > Append Queries',
      since: 'Excel 2016+; Microsoft 365', platform: null, engine: false, uiCheck: true
    },
    {
      id: 'pq-unpivot', kind: 'feature', name: 'Unpivot / Pivot Column', title: 'Unpivot и Pivot Column: широкая и длинная таблица',
      summary: 'Unpivot превращает столбцы в пары «имя — значение»; Pivot Column делает обратное.',
      description: '{{Transform > Unpivot Columns}} имеет варианты {{Unpivot Columns}}, {{Unpivot Other Columns}} (всё, кроме выбранных — надёжнее) и {{Unpivot Only Selected Columns}}. Столбцы получают имена `Attribute` и `Value` (переименуйте). Пустые значения при Unpivot пропадают. {{Transform > Pivot Column}} превращает значения столбца в заголовки и агрегирует значения ({{Sum}}, {{Count (All)}}, {{Count (Not Blank)}}; {{Don\'t Aggregate}} — в Advanced options).',
      notes: ['{{Unpivot Other Columns}} подхватывает новые месяцы в источнике.', 'Pivot Column — шаг запроса, не сводная таблица Excel.', 'Формулой: `TOCOL(диапазон, 1)` — значения в один столбец без пустых.'],
      related: ['pq-group-by', 'pq-clean', 'tocol'],
      keywords: ['unpivot', 'pivot column', 'развернуть столбцы', 'широкая таблица', 'длинная таблица'],
      mac: 'Transform > Unpivot Columns в Power Query Editor (проверить)', win: 'Power Query Editor > Transform > Unpivot Columns',
      since: 'Excel 2016+; Microsoft 365', platform: null, engine: false, uiCheck: true
    },
    {
      id: 'pq-group-by', kind: 'feature', name: 'Group By (Power Query)', title: 'Группировка в Power Query (Group By)',
      summary: 'Сворачивает строки в одну на группу и считает агрегаты: сумму, число строк, минимум и т. д.',
      description: '{{Transform > Group By}}: столбец (или несколько в режиме {{Advanced}}), новое имя и операция: {{Sum}}, {{Average}}, {{Count Rows}}, {{Count Distinct Rows}}, {{Min}}, {{Max}}. Результат — таблица с ключами и агрегатами, остальные столбцы не сохраняются.',
      notes: ['Перед группировкой выполните {{Trim}} и приведите регистр, иначе `"Pen"` и `"Pen "` будут разными группами.', 'Результат — данные, а не отчёт: сводная таблица Excel остаётся удобнее для интерактивного анализа.'],
      related: ['pq-unpivot', 'pq-clean', 'groupby'],
      keywords: ['group by', 'группировка', 'count rows', 'агрегат', 'сводка'],
      mac: 'Transform > Group By в Power Query Editor (проверить)', win: 'Power Query Editor > Transform > Group By',
      since: 'Excel 2016+; Microsoft 365', platform: null, engine: false, uiCheck: true
    },
    {
      id: 'pq-combine-files', kind: 'feature', name: 'From Folder / Combine Files', title: 'Сбор файлов из папки (Combine Files)',
      summary: 'Читает все файлы папки и сводит их в одну таблицу по образцу; новые файлы подхватываются при Refresh.',
      description: '{{Data > Get Data > From File > From Folder}}, затем {{Combine > Combine & Transform Data}}: выберите образец файла и лист или таблицу. Excel создаёт вспомогательные запросы и итоговый — со столбцом `Source.Name` (имя файла). Файлы должны иметь одинаковую структуру. Лишние файлы отфильтруйте по `Extension`.',
      notes: ['Если папку переместили, поправьте путь в {{Data > Get Data > Data Source Settings}}.', 'Excel for Mac: {{From Folder}} может быть недоступен — проверить.', 'Смена названия листа или заголовков в одном файле ломает запрос.'],
      related: ['pq-append', 'pq-get-data', 'pq-m-language'],
      keywords: ['from folder', 'combine files', 'папка файлов', 'собрать файлы', 'combine & transform data'],
      mac: 'From Folder на Mac может быть недоступен (проверить)', win: 'Data > Get Data > From File > From Folder',
      since: 'Excel 2016+ (Windows); Microsoft 365', platform: null, engine: false, uiCheck: true
    },
    {
      id: 'pq-m-language', kind: 'concept', name: 'M language / Advanced Editor', title: 'Язык M и Advanced Editor',
      summary: 'Язык запросов Power Query: каждый шаг — строка `Имя = выражение` внутри `let … in`.',
      description: '{{Home > Advanced Editor}} показывает весь запрос. Каркас: `let` (список шагов через запятую) и `in` (имя итогового шага). Шаг ссылается на предыдущий по имени; имена с пробелами — `#"Changed Type"`. Регистр важен: `Text.Trim`, `Table.Distinct`. Правки применяются кнопкой {{Done}}. Тот же язык используется в Power BI.',
      notes: ['Лишняя или недостающая запятая между шагами — ошибка синтаксиса.', 'Сравнение — `=`, «не равно» — `<>`.', 'Шаг, на который никто не ссылается, не вычисляется.'],
      related: ['pq-get-data', 'pq-clean', 'pq-combine-files'],
      keywords: ['m', 'язык m', 'advanced editor', 'let in', 'power query m', 'power bi'],
      mac: 'Home > Advanced Editor в Power Query Editor (проверить)', win: 'Power Query Editor > Home > Advanced Editor',
      since: 'Excel 2016+; Microsoft 365', platform: null, engine: false, uiCheck: true
    }
  ]
});
