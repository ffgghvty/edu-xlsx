/* Справочник «Модель данных и Power Pivot 🪟» (этап 13): понятия, возможности и основы DAX. id статей не менять.
   engine: false — DAX и модель данных мини-лист не считает; формулы здесь — только текст. Подписи интерфейса сверить в Excel (uiCheck). */
App.reference.category({
  id: 'data-model',
  title: 'Модель данных и Power Pivot 🪟',
  order: 32,
  description: 'Модель данных, связи, звезда «факты и измерения», Power Pivot (Windows), меры и вычисляемые столбцы DAX, сводная из модели; что доступно на Mac.',
  entries: [
    {
      id: 'dm-data-model', kind: 'concept', name: 'Data Model', title: 'Модель данных (Data Model)',
      summary: 'Набор связанных таблиц внутри книги: источник для сводных таблиц, не занимающий ячеек листа.',
      description: 'Таблицы попадают в модель через флажок {{Add this data to the Data Model}} в окне {{Create PivotTable}}, командой {{Power Pivot > Add to Data Model}} (Windows) или из Power Query. Данные хранятся сжато, лимит листа в 1 048 576 строк на них не распространяется. Между таблицами задают связи; по модели строят сводные таблицы и считают меры DAX.',
      notes: ['Таблицам лучше дать имена в {{Table Name}} до добавления в модель.', 'Создание и правка модели в полном объёме — Excel для Windows; на Mac возможности ограничены (uiCheck).', 'Модель — часть книги: файл `.xlsx` растёт вместе с ней.'],
      related: ['dm-relationships', 'dm-star-schema', 'dm-pivot-from-model', 'dm-mac'],
      keywords: ['модель данных', 'data model', 'power pivot', 'add this data to the data model', 'таблицы', 'связанные таблицы'],
      platform: 'windows', engine: false, uiCheck: true
    },
    {
      id: 'dm-relationships', kind: 'feature', name: 'Relationships', title: 'Связи между таблицами (Relationships)',
      summary: 'Соответствие столбцов двух таблиц модели: «один-ко-многим», по ключу.',
      description: 'Откройте {{Data > Data Tools > Relationships}} → {{New…}} или создайте связь из предупреждения в {{PivotTable Fields}}. В окне {{Create Relationship}}: {{Table}} и {{Column (Foreign)}} — сторона «многие» (`Sales[ProductID]`), {{Related Table}} и {{Related Column (Primary)}} — сторона «один» (`Products[ProductID]`). Управление: {{Manage Relationships}}, флажок {{Active}}. Фильтр по умолчанию идёт от «одного» к «многим».',
      notes: ['Столбец стороны «один» должен быть уникальным и без пустых значений.', 'Типы столбцов должны совпадать (текст с текстом).', 'Между двумя таблицами активна только одна связь.', 'Ключ без пары в измерении даёт строку `(blank)` в сводной.'],
      related: ['dm-data-model', 'dm-star-schema', 'xlookup'],
      keywords: ['связь', 'relationship', 'один-ко-многим', 'ключ', 'foreign', 'primary', 'create relationship', 'manage relationships', 'diagram view'],
      platform: 'windows', engine: false, uiCheck: true
    },
    {
      id: 'dm-star-schema', kind: 'concept', name: 'Star schema', title: 'Звезда: таблицы фактов и измерений',
      summary: 'Форма модели: в центре таблица фактов (события с числами), вокруг — измерения (справочники).',
      description: 'Факты — заказы, платежи, визиты: много строк, числа для суммирования, внешние ключи. Измерения — товары, клиенты, даты: по одной строке на объект, текстовые признаки для группировки. Связи идут от каждого измерения к таблице фактов («один-ко-многим»). Признаки хранят один раз в измерении, а не копируют в факты.',
      notes: ['В учебной книге: `Sales` — факты, `Products` и `Customers` — измерения.', 'Разрезы берут из измерений, числа — из фактов.', 'Если измерений слишком много «цепочкой» (снежинка) — модель сложнее читать.'],
      related: ['dm-data-model', 'dm-relationships', 'dm-pivot-from-model'],
      keywords: ['звезда', 'star schema', 'факты', 'измерения', 'fact table', 'dimension table', 'справочник'],
      engine: false
    },
    {
      id: 'dm-power-pivot', kind: 'feature', name: 'Power Pivot', title: 'Power Pivot 🪟: окно модели',
      summary: 'Надстройка Excel для Windows: окно модели, связи в Diagram View, вычисляемые столбцы и меры DAX.',
      description: 'Включение: {{File > Options > Add-ins}} → {{Manage}}: {{COM Add-ins}} → {{Go}} → {{Microsoft Power Pivot for Excel}}. Появится вкладка {{Power Pivot}}; {{Power Pivot > Data Model > Manage}} открывает окно с режимами {{Data View}} и {{Diagram View}}. Здесь же создаются меры ({{Power Pivot > Calculations > Measures}} → {{New Measure}}) и вычисляемые столбцы.',
      notes: ['Windows: доступность зависит от лицензии и сборки Microsoft 365.', 'На Mac окна и надстройки Power Pivot нет.', 'Формулы Power Pivot — DAX, ссылки на столбцы по именам `Таблица[Столбец]`.'],
      related: ['dm-data-model', 'dm-measure-vs-column', 'dm-dax-basics', 'dm-mac'],
      keywords: ['power pivot', 'надстройка', 'com add-ins', 'manage', 'data view', 'diagram view', 'windows'],
      platform: 'windows', engine: false, uiCheck: true
    },
    {
      id: 'dm-measure-vs-column', kind: 'concept', name: 'Measure vs calculated column', title: 'Мера и вычисляемый столбец',
      summary: 'Столбец считается для каждой строки и хранится; мера — для группы сводной, в момент построения.',
      description: 'Вычисляемый столбец: `=Sales[Qty] * Sales[Price]` — значение в каждой строке, виден в таблице, подходит для {{Rows}} и фильтров; занимает место в модели. Мера: `=SUM(Sales[Amount])` — формула, результат зависит от контекста фильтра (строка отчёта, срез); ставится в {{Values}}. Итоги, доли, количества различных — меры; признаки строки — столбцы.',
      notes: ['Мера не хранит значений — файл не растёт.', 'Столбец можно использовать как фильтр или группировку, меру — нет.', '`RELATED(Products[Category])` — функция вычисляемого столбца: подтягивает значение с стороны «один».'],
      related: ['dm-dax-basics', 'dm-calculate', 'dm-power-pivot'],
      keywords: ['мера', 'measure', 'вычисляемый столбец', 'calculated column', 'related', 'контекст'],
      platform: 'windows', engine: false
    },
    {
      id: 'dm-dax-basics', kind: 'concept', name: 'DAX basics', title: 'Основы DAX: SUM, COUNTROWS, DISTINCTCOUNT, DIVIDE',
      summary: 'Язык формул моделей данных: меры считают агрегаты в контексте фильтра.',
      description: 'Ссылки — по именам: `Sales[Amount]`, на другую меру — `[Total Sales]`. Основные функции: `SUM(Sales[Amount])` — сумма; `COUNTROWS(Sales)` — число строк; `DISTINCTCOUNT(Sales[CustomerID])` — число различных значений; `DIVIDE(числитель, знаменатель, [если_ноль])` — деление без `#DIV/0!` (при нуле или пустом знаменателе вернёт пустое значение или третий аргумент). Мера задаётся в диалоге {{Power Pivot > Calculations > Measures}} → {{New Measure}}.',
      notes: ['Разделитель аргументов зависит от региональных настроек (запятая или точка с запятой).', 'Мера `Total Sales := SUM(Sales[Amount])` в области вычислений Power Pivot записывается с `:=`.', 'DAX в мини-листе этого приложения не вычисляется: аналоги — `SUMIFS`, `COUNTA`, `ROWS(UNIQUE(…))`.'],
      related: ['dm-calculate', 'dm-measure-vs-column', 'sumifs', 'unique'],
      keywords: ['dax', 'sum', 'countrows', 'distinctcount', 'divide', 'мера', 'агрегат'],
      platform: 'windows', engine: false, uiCheck: true
    },
    {
      id: 'dm-calculate', kind: 'concept', name: 'CALCULATE', title: 'DAX: CALCULATE и контекст фильтра',
      summary: 'Считает выражение при изменённом фильтре: `CALCULATE([Total Sales], Products[Category] = "Coffee")`.',
      description: '`CALCULATE(выражение, фильтр1, …)` вычисляет выражение в изменённом [[filter-context|контексте фильтра]]. Фильтр по столбцу заменяет фильтр сводной по этому же столбцу. Простой фильтр — `Таблица[Столбец] = значение`. Контекст создают строки и столбцы сводной, срезы и связи: фильтр идёт от измерений к фактам.',
      notes: ['В строке «Grand Total» фильтры сняты — мера считает по всем данным.', 'Для условных сумм без модели — `SUMIFS`.', 'Расширенные фильтры (`FILTER`, `ALL`) здесь не разбираем.'],
      related: ['dm-dax-basics', 'dm-measure-vs-column', 'sumifs'],
      keywords: ['calculate', 'контекст фильтра', 'filter context', 'dax', 'условная мера'],
      platform: 'windows', engine: false, uiCheck: true
    },
    {
      id: 'dm-pivot-from-model', kind: 'feature', name: 'PivotTable from Data Model', title: 'Сводная таблица по модели данных',
      summary: 'Сводная с полями из нескольких связанных таблиц и мерами DAX.',
      description: '{{Insert > PivotTable}} → {{From Data Model}} (в окне {{Create PivotTable}} — {{Use this workbook\'s Data Model}}). В {{PivotTable Fields}} вкладка {{All}} показывает все таблицы: поля измерений — в {{Rows}} и {{Columns}}, меры и числа фактов — в {{Values}}. Если связи не заданы, Excel предложит их создать.',
      notes: ['Срезы ({{Slicer}}) по полям измерений фильтруют все меры.', 'Поле измерения в {{Values}} считает число строк, а не сумму.', 'После правок в исходных таблицах нужен {{Refresh}}.'],
      related: ['dm-data-model', 'dm-relationships', 'dm-star-schema', 'dm-mac'],
      keywords: ['сводная таблица', 'from data model', 'модель данных', 'pivottable', 'поля нескольких таблиц'],
      platform: 'windows', engine: false, uiCheck: true
    },
    {
      id: 'dm-mac', kind: 'concept', name: 'Data Model on Mac', title: 'Модель данных на Mac: ограничения и обходные пути',
      summary: 'Нет окна и надстройки Power Pivot; тот же результат — столбцы `XLOOKUP`, `SUMIFS`, Power Query Merge.',
      description: 'Excel for Mac не содержит Power Pivot (нет окна, редактора мер и столбцов DAX); возможности создания и правки модели ограничены и зависят от версии (uiCheck). Обходные пути: вспомогательные столбцы `XLOOKUP(ключ, таблица[ключ], таблица[признак], "Unknown")` на листе фактов и обычная сводная; условные суммы `SUMIFS`; различные — `ROWS(UNIQUE(FILTER(…)))`; объединение таблиц — Merge Queries в Power Query; настоящая модель — Excel для Windows или Power BI Desktop (Windows).',
      notes: ['Модель, созданная на Windows, на Mac открывается и работает в сводных (проверить на своей версии).', 'Обходные пути хранят дубли данных и не заменяют контекст фильтра.'],
      related: ['xlookup', 'dm-data-model', 'dm-power-pivot'],
      keywords: ['mac', 'обходной путь', 'xlookup', 'без модели', 'power bi', 'power pivot'],
      platform: null, engine: false, uiCheck: true
    }
  ]
});
