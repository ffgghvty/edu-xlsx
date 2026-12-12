/* Модуль 14 «Power Query» (этап 13). id уроков не менять. Подписи интерфейса и пути на Mac — uiCheck (проверит автор). */
App.course.module({
  id: 'm14-power-query',
  number: 14,
  title: 'Power Query',
  level: 'advanced',
  summary: 'Загрузка и очистка данных запросом, который запоминает шаги: типы, чистка текста, дубли, объединение и добавление таблиц, Unpivot, Group By, папки файлов и основы языка M.',
  lessons: [
    {
      id: 'l14-get-data',
      title: 'Get Data и Power Query Editor: запрос вместо ручной чистки',
      minutes: 17,
      goal: 'Загрузить таблицу в {{Power Query Editor}}, понять, что такое запрос и шаги, и вернуть результат на лист кнопкой {{Close & Load}}.',
      since: 'Excel 2016+ (в 2010/2013 — надстройка); Microsoft 365',
      platform: null,
      body: [
        '## Зачем\nДанные приходят грязными: пробелы, дубли, числа-тексты. Вручную вы чистите их один раз, а в следующем месяце приходит такой же файл — и всё заново. [[power-query|Power Query]] записывает **шаги** очистки в запрос и повторяет их одной кнопкой {{Refresh}}. Это ETL внутри Excel: загрузил → преобразовал → выгрузил.',
        '## Как устроено\n**Запрос** (query) = источник + список шагов. Источник не изменяется: Power Query читает его и строит **новую** таблицу. Шаги видны справа в панели {{Applied Steps}} ([[applied-steps|список применённых шагов]]); любой шаг можно выбрать, исправить или удалить. Результат — таблица на листе или просто соединение.\n\n```sheet\n# Источник: лист Orders (запрос его не меняет)\nOrder | Product | Qty\n1001 | Pen | 2\n1002 | Cup | 3\n```\n\n```sheet\n# Результат запроса на новом листе — после Refresh, когда в источник добавили строку 1003\nOrder | Product | Qty\n1001 | Pen | 2\n1002 | Cup | 3\n[1003] | [Pen] | [5]\n```\n\nЗачем на работе: еженедельная выгрузка из учётной системы приходит в одном и том же виде — вы один раз настраиваете запрос, а потом обновляете отчёт за секунды.',
        '## Шаги в Excel\n1. Выделите любую ячейку данных.\n2. {{Data > Get & Transform Data > From Table/Range}} (если диапазон не таблица, Excel предложит сделать его таблицей).\n3. Откроется окно {{Power Query Editor}} с превью данных.\n4. Сделайте преобразования (следующие уроки).\n5. {{Home > Close & Load}} — результат ляжет на новый лист как таблица; {{Home > Close & Load > Close & Load To}} — выбрать, куда: таблица, {{PivotTable Report}} или {{Only Create Connection}}, а также отметить {{Add this data to the Data Model}}.\nИсточников много: {{Data > Get Data > From File > From Text/CSV}}, {{From Workbook}}, из папки, базы данных, веб. Все они ведут в тот же редактор.',
        '## Refresh\nДанные источника поменялись — нажмите {{Data > Refresh All}} (или правый клик по таблице результата > {{Refresh}}). Запрос заново прочитает источник и повторит шаги. Правки, сделанные **руками** в таблице-результате, при обновлении пропадут: меняйте запрос, а не результат. Список запросов — {{Data > Queries & Connections}}.',
        '## Windows и Mac\nНа Windows доступны все источники и функции. В Excel for Mac (Microsoft 365) Power Query появился позже: есть обновление запросов, {{From Table/Range}}, текст и книги Excel; часть источников и команд отсутствует. Если нужной кнопки нет — сделайте шаг на Windows или в Excel for the web, а на Mac используйте готовый запрос.',
        '## Частые ошибки\n- Исправили опечатку прямо в таблице-результате — после {{Refresh}} вместо вашей правки снова старое значение из источника. Исправлять нужно источник или шаг запроса.\n- Ждут, что результат обновится сам при смене источника: нужен {{Refresh}} (или автообновление в настройках соединения).\n- Загружают результат поверх существующих данных вместо нового листа.\n- Путают {{Close & Load}} (закрыть редактор и загрузить) с простым закрытием окна.'
      ].join('\n\n'),
      steps: [
        'Откройте `datasets/messy.xlsx`, лист `Orders`; выделите `A1`.',
        'Нажмите {{Data > Get & Transform Data > From Table/Range}} и согласитесь на создание таблицы.',
        'Посмотрите превью и панель {{Applied Steps}}: уже есть шаги {{Source}} и тип столбцов.',
        'Нажмите {{Home > Close & Load}} — на новом листе появится таблица результата.',
        'Измените значение в `Orders` и нажмите {{Data > Refresh All}}: результат обновился?'
      ],
      practice: ['m14-t01'],
      checkedIn: 'excel',
      uiCheck: true,
      notes: 'Платформа: Windows — полностью; Mac — частично (источники уже). Проверить в Excel (Mac): расположение кнопок From Table/Range и Get Data, подписи Close & Load To, Only Create Connection, Queries & Connections; какие источники доступны на Mac.'
    },
    {
      id: 'l14-clean',
      title: 'Очистка данных: типы, пробелы, дубли, пустые, разделение',
      minutes: 24,
      goal: 'Привести грязную таблицу `Orders` в порядок шагами Power Query и посчитать строки и сумму после очистки.',
      since: 'Excel 2016+; Microsoft 365',
      platform: null,
      body: [
        '## Зачем\nВ `messy.xlsx` — типичная грязь: пробелы в начале и конце (`" Folder"`), `kazan` / `SAMARA` вместо `Kazan` / `Samara`, число `"8"` как текст, пустые цены и копии одних и тех же заказов. Формулами это чинится по частям; в Power Query — шагами, которые повторятся на новых данных.\n\n```sheet\n# Было: выгрузка Orders (Qty второй строки — текст, цена третьей пуста, первые две строки — один заказ)\nCustomer | City | Qty | Price\nAnn | kazan | 8 | 10\nAnn | KAZAN | 8 | 10\nBob | SAMARA | 3 |\n```\n\n```sheet\n# Стало: после Capitalize Each Word, Whole Number и Remove Duplicates (пустая цена — null)\nCustomer | City | Qty | Price\nAnn | Kazan | 8 | 10\nBob | Samara | 3 | null\n```\n\nЗачем на работе: отчёт по городам и клиентам считается верно только тогда, когда `kazan` и `Kazan` — одно значение, а дубли заказов не удваивают сумму.',
        '## Тип данных\nПервое дело — правильный тип столбца: {{Home > Data Type}} (или значок слева от заголовка): {{Whole Number}}, {{Decimal Number}}, {{Date}}, {{Text}}. Текст `"8"` в столбце чисел станет числом `8`. Если значение не приводится к типу, в ячейке будет `Error`: тип данных — строгий, в отличие от «всё что угодно» в ячейке Excel. Excel часто сам добавляет шаг {{Changed Type}} — проверьте, что он угадал верно.',
        '## Текст: Trim, Clean, регистр\n{{Transform > Format > Trim}} убирает пробелы **в начале и в конце** (внутри слов — не трогает; в этом отличие от функции `TRIM`, которая ещё и схлопывает двойные пробелы внутри). {{Transform > Format > Clean}} удаляет непечатаемые символы. {{Transform > Format > Capitalize Each Word}} даёт `Kazan` из `kazan` и `KAZAN`; есть и {{Transform > Format > lowercase}} / {{Transform > Format > UPPERCASE}}. Выделите нужные столбцы и применяйте сразу к нескольким.',
        '## Столбцы, значения, пустые\n- {{Home > Remove Columns > Remove Columns}} — убрать лишнее; {{Remove Other Columns}} — оставить только выделенное (надёжнее при новых столбцах в источнике).\n- {{Transform > Replace Values}} — заменить одно значение другим (например, `N/A` на пусто).\n- {{Transform > Fill > Down}} — протянуть значение вниз по пустым ячейкам (шапки-группы в отчётах).\n- {{Transform > Split Column > By Delimiter}} — разделить столбец (например, `Фамилия Имя` по пробелу) на два.\nПустые ячейки Power Query хранит как `null`.',
        '## Дубли\n{{Home > Remove Rows > Remove Duplicates}}: выделите столбцы-ключи и нажмите команду — останется первая строка из повторяющихся. Если выделены **все** столбцы, дублем считается только полностью совпадающая строка. Сравнение **учитывает регистр**: `Kazan` и `kazan` — разные значения, поэтому сначала приводите регистр, потом удаляйте дубли.',
        '## Порядок шагов важен\nКаждый шаг видит результат предыдущих. Сначала тип и чистка текста, потом дубли и группировка — иначе `" Pen"` и `"Pen"` останутся разными. Любой шаг можно открыть щелчком в {{Applied Steps}}, переименовать (F2), перетащить, удалить крестиком; удаляя средний шаг, следите, чтобы последующие не сломались.',
        '## Частые ошибки\n- Удалили дубли до чистки пробелов и регистра: в примере выше `kazan` и `KAZAN` — разные значения, обе строки Ann остались, и сумма `Qty*Price` оказалась на 80 больше, чем нужно (8*10 посчитано дважды).\n- Дубли удалены по одному столбцу вместо ключа или всех столбцов.\n- Забыли, что {{Trim}} в Power Query не схлопывает внутренние двойные пробелы.\n- Изменили тип столбца с ошибками — в ячейках `Error`, а сумма недоступна.'
      ].join('\n\n'),
      steps: [
        'Загрузите `Orders` в {{Power Query Editor}} ({{Data > Get & Transform Data > From Table/Range}}).',
        'Выделите `Qty` и поставьте {{Home > Data Type > Whole Number}}; `Price` — {{Decimal Number}}.',
        'Выделите `Customer`, `City`, `Product` → {{Transform > Format > Trim}}; для `City` ещё {{Transform > Format > Capitalize Each Word}}.',
        'Выделите все столбцы → {{Home > Remove Rows > Remove Duplicates}}; посмотрите число строк внизу окна.',
        'Закройте {{Home > Close & Load}} и сверьте количество строк и сумму `Qty*Price` с формулами на листе.'
      ],
      practice: ['m14-t03', 'm14-t04', 'm14-t05'],
      checkedIn: 'excel',
      uiCheck: true,
      notes: 'Платформа: Windows и Mac (редактор). Проверить в Excel: подписи Format > Trim / Clean / Capitalize Each Word, Remove Rows > Remove Duplicates, Fill > Down, Split Column > By Delimiter. Remove Duplicates в Power Query различает регистр — проверить.'
    },
    {
      id: 'l14-merge-append',
      title: 'Merge и Append: объединение запросов в Power Query',
      minutes: 24,
      goal: 'Объединять таблицы по ключу ({{Merge Queries}}) и подклеивать строки ({{Append Queries}}), выбирая нужный {{Join Kind}}.',
      since: 'Excel 2016+; Microsoft 365',
      platform: null,
      body: [
        '## Зачем\nЗаказы лежат в одной таблице, клиенты — в другой; нужны вместе. Или у вас три таблицы одной формы — январь, февраль, март — которые надо сложить в одну. Раньше это делали `VLOOKUP` и копированием; в Power Query — двумя командами.\n\n```sheet\n# Orders\nOrder | Customer | Amount\n1001 | Ann | 100\n1002 | Bob | 50\n1003 | Eve | 70\n```\n\n```sheet\n# Contacts: у Bob две строки, Eve нет совсем\nFullName | Email\nAnn | ann@x.example\nBob | bob@x.example\nBob | bob2@x.example\n```\n\n```sheet\n# Merge, Left Outer, и после раскрытия Email: строк стало 4, а было 3 (Bob дважды, у Eve null)\nOrder | Customer | Amount | Email\n1001 | Ann | 100 | ann@x.example\n1002 | Bob | 50 | bob@x.example\n[1002] | [Bob] | [50] | [bob2@x.example]\n1003 | Eve | 70 | null\n```\n\nТе же таблицы с другим {{Join Kind}}: {{Inner (only matching rows)}} — 3 строки (без Eve), {{Left Anti (rows only in first)}} — одна строка, заказ Eve.',
        '## Merge Queries: объединение по ключу\n{{Home > Merge Queries}}: выберите первую таблицу и столбец-ключ, вторую таблицу и её ключ, затем {{Join Kind}}. Результат — новый столбец-таблица, который раскрывается кнопкой со стрелками (выберите, какие столбцы второй таблицы взять). [[join-kind|Виды соединения]]:\n- {{Left Outer (all from first, matching from second)}} — все строки первой таблицы и совпавшие из второй;\n- {{Right Outer (all from second, matching from first)}} — все строки второй таблицы и совпавшие из первой;\n- {{Full Outer (all from both)}} — все строки обеих таблиц;\n- {{Inner (only matching rows)}} — только совпавшие строки;\n- {{Left Anti (rows only in first)}} — строки первой таблицы без пары во второй;\n- {{Right Anti (rows only in second)}} — то же для второй.',
        '## Где аналогия с XLOOKUP ломается\n`XLOOKUP` возвращает **одно** (первое) совпадение. Merge возвращает **все**: если у одного заказа в таблице клиентов четыре подходящие строки, в результате будет четыре строки. Поэтому число строк после Merge может **вырасти**. Перед объединением проверьте, что ключ во второй таблице уникален (или удалите дубли). Ещё: ключи сравниваются точно, с учётом регистра и пробелов — сначала {{Trim}}.',
        '## Append Queries: строки друг под другом\n{{Home > Append Queries}} ставит строки второй таблицы под первой. Столбцы сопоставляются по **именам**: если имени нет в одной таблице, там будет `null`. Вариант {{Append Queries as New}} (и {{Merge Queries as New}}) создаёт новый запрос, не меняя исходные. Дубли не удаляются — чтобы их убрать, добавьте {{Remove Duplicates}}. Формулой то же — `VSTACK`.\n\n```sheet\n# Январь (Product, Qty)\nProduct | Qty\nPen | 2\nCup | 3\n```\n\n```sheet\n# Февраль (Product, Qty)\nProduct | Qty\nPen | 4\nTea | 1\n```\n\n```sheet\n# Append Queries: четыре строки в одной таблице, Pen встречается дважды — дубли не удалены\nProduct | Qty\nPen | 2\nCup | 3\n[Pen] | [4]\n[Tea] | [1]\n```\n\nЗачем на работе: ежемесячные листы одной формы собираются в общую таблицу для сводной.',
        '## Частые ошибки\n- Ключ во второй таблице не уникален — строк стало больше, чем было.\n- Пробел или регистр — совпадений нет, везде `null`.\n- Выбрали `Inner` вместо `Left Outer` — потеряли заказы без клиента.\n- Названия столбцов при Append различаются (`Qty` и `Quantity`) — получилось два столбца с дырами: в `Qty` значения января и `null` у февраля, в `Quantity` наоборот.'
      ].join('\n\n'),
      steps: [
        'Загрузите `Orders` и `Contacts` двумя запросами (в каждом {{Data > Get & Transform Data > From Table/Range}}).',
        'В запросе `Orders` примените {{Transform > Format > Trim}} к `Customer`.',
        '{{Home > Merge Queries}}: `Orders` (`Customer`) с `Contacts` (`FullName`), {{Join Kind}} — {{Left Outer (all from first, matching from second)}}.',
        'Раскройте столбец `Contacts` и возьмите `Email`; сравните число строк с исходным.',
        'Повторите с {{Inner (only matching rows)}} и {{Left Anti (rows only in first)}} и сравните результаты.'
      ],
      practice: ['m14-t06', 'm14-t07', 'm14-t08', 'm14-t09'],
      checkedIn: 'excel',
      uiCheck: true,
      notes: 'Платформа: Windows и Mac (редактор). Проверить в Excel: точные подписи Join Kind в диалоге Merge (Left Outer (all from first, matching from second) и т. д.), Merge Queries as New, Append Queries as New. Число строк после Left Outer на messy (Orders+Contacts по Customer=FullName после Trim) должно быть 174.'
    },
    {
      id: 'l14-unpivot',
      title: 'Unpivot, Pivot Column и Group By',
      minutes: 21,
      goal: 'Превращать «широкие» таблицы в длинные ({{Unpivot Columns}}), обратно ({{Pivot Column}}) и агрегировать ({{Group By}}).',
      since: 'Excel 2016+; Microsoft 365',
      platform: null,
      body: [
        '## Зачем\nОтчёт часто устроен «шире, чем нужно»: регионы по строкам, месяцы `Jan`, `Feb`, `Mar` — по столбцам. Для сводной таблицы, фильтров и формул удобнее **длинный** вид: три столбца `Region`, `Month`, `Amount`. Перевод из широкого в длинный — [[unpivot|Unpivot]].\n\n```sheet\n# Было: широкая таблица (у South в Feb пусто)\nRegion | Jan | Feb | Mar\nNorth | 10 | 12 | 14\nSouth | 8 |  | 9\n```\n\n```sheet\n# Стало: после Unpivot Other Columns по Region — 5 строк, пустая ячейка исчезла\nRegion | Month | Amount\nNorth | Jan | 10\nNorth | Feb | 12\nNorth | Mar | 14\nSouth | Jan | 8\nSouth | Mar | 9\n```\n\nЗачем на работе: каждый месяц в отчёте добавляется новый столбец — в длинном виде это просто новые строки, и сводная таблица подхватывает их сама.',
        '## Unpivot\nВыделите столбцы-идентификаторы (`Region`) и нажмите {{Transform > Unpivot Columns > Unpivot Other Columns}}: все остальные столбцы превратятся в пары «имя столбца — значение» (по умолчанию `Attribute` и `Value`, переименуйте в `Month` и `Amount`). Есть три варианта: {{Unpivot Columns}} (выбранные), {{Unpivot Other Columns}} (всё, кроме выбранных — **надёжнее**, когда в источнике появляются новые месяцы), {{Unpivot Only Selected Columns}}. Пустые ячейки (`null`) при развороте пропадают. Формулой то же даёт `TOCOL`.',
        '## Pivot Column\nОбратное действие: {{Transform > Pivot Column}}. Выберите столбец, значения которого станут заголовками (`Month`), столбец значений (`Amount`) и способ агрегации ({{Sum}}, {{Count (All)}}, {{Count (Not Blank)}}…; {{Don\'t Aggregate}} — в {{Advanced}} options). Не путайте со **сводной таблицей** Excel: Pivot Column — шаг запроса и работает в самих данных.',
        '## Group By\n{{Transform > Group By}} группирует строки: выберите столбец группировки и операцию: {{Sum}}, {{Average}}, {{Count Rows}}, {{Count Distinct Rows}}, {{Min}}, {{Max}}. В расширенном режиме ({{Advanced}}) можно сгруппировать по нескольким столбцам и посчитать несколько агрегатов сразу. Результат — новая таблица, по одной строке на группу.\n\n```sheet\n# Group By по Month, операция Sum по Amount (из длинной таблицы выше: Jan 10+8, Feb 12, Mar 14+9)\nMonth | Amount\nJan | 18\nFeb | 12\nMar | 23\n```',
        '## Частые ошибки\n- Unpivot выбранных столбцов: в следующем месяце новый столбец не развернётся — используйте {{Unpivot Other Columns}}.\n- Не выбрали столбцы-идентификаторы — «развернулись» и регионы: в `Attribute` попали `North`, `South` вперемешку с месяцами, а столбец `Region` исчез.\n- Group By по столбцу с лишними пробелами — разные группы `"Pen"` и `"Pen "`: сначала {{Trim}}.\n- Ожидают, что Group By оставит остальные столбцы: останутся только ключ и агрегаты.'
      ].join('\n\n'),
      steps: [
        'Создайте на листе таблицу: `Region`, `Jan`, `Feb`, `Mar` с тремя-четырьмя регионами; одну ячейку оставьте пустой.',
        '{{Data > Get & Transform Data > From Table/Range}}; выделите `Region`.',
        '{{Transform > Unpivot Columns > Unpivot Other Columns}}; переименуйте столбцы в `Month` и `Amount`.',
        'Проверьте: пустая ячейка исчезла, число строк = число непустых значений.',
        '{{Transform > Group By}}: по `Month`, операция {{Sum}} по `Amount`.'
      ],
      practice: ['m14-t10', 'm14-t11'],
      checkedIn: 'excel',
      uiCheck: true,
      notes: 'Платформа: Windows и Mac (редактор). Проверить в Excel: подписи Unpivot Columns / Unpivot Other Columns / Unpivot Only Selected Columns, Pivot Column, Group By (Count Rows, Count Distinct Rows, Advanced).'
    },
    {
      id: 'l14-combine-files',
      title: 'Папка файлов: From Folder и Combine Files',
      minutes: 17,
      goal: 'Собрать данные из многих файлов одной структуры в одну таблицу, чтобы новый файл подхватывался при {{Refresh}}.',
      since: 'Excel 2016+ (Windows); Microsoft 365',
      platform: null,
      body: [
        '## Зачем\nКаждый месяц — отдельный файл `sales-2025-01.csv`, `sales-2025-02.csv`… Копировать их в одну таблицу вручную — рутина. {{From Folder}} читает **всю папку**, а {{Combine Files}} сводит файлы в одну таблицу. Когда в папку попадёт новый файл — достаточно {{Refresh}}.\n\n```sheet\n# Файл sales-2025-01.csv\nDate | Product | Qty\n2025-01-10 | Pen | 2\n2025-01-22 | Cup | 3\n```\n\n```sheet\n# Файл sales-2025-02.csv\nDate | Product | Qty\n2025-02-05 | Pen | 4\n```\n\n```sheet\n# Итог Combine Files: все строки подряд, плюс столбец Source.Name с именем файла\nSource.Name | Date | Product | Qty\nsales-2025-01.csv | 2025-01-10 | Pen | 2\nsales-2025-01.csv | 2025-01-22 | Cup | 3\n[sales-2025-02.csv] | [2025-02-05] | [Pen] | [4]\n```\n\nЗачем на работе: филиалы присылают файлы одной формы; вы кладёте их в папку и обновляете одну таблицу.',
        '## Шаги в Excel (Windows)\n1. {{Data > Get Data > From File > From Folder}}, выберите папку → {{OK}}.\n2. В окне со списком файлов нажмите {{Combine > Combine & Transform Data}}.\n3. Выберите **образец файла** (первый) и лист или таблицу внутри него → {{OK}}.\n4. Откроется редактор: появятся вспомогательные запросы (образец файла, функция преобразования) и итоговый — с добавленным столбцом `Source.Name` (имя файла).\n5. Очистите данные и {{Home > Close & Load}}.',
        '## Условия\nФайлы должны иметь **одинаковую структуру**: одинаковые имена столбцов и один и тот же лист или таблицу. Лишние файлы в папке (`~$…`, другие форматы) тоже попадут в запрос: отфильтруйте по расширению в столбце `Extension`. Вся логика очистки пишется **один раз** на образце и применяется к каждому файлу.',
        '## Windows и Mac\nИсточник {{From Folder}} в Excel for Mac может отсутствовать или быть ограниченным — на Mac проверьте в {{Data > Get Data}}; запрос, собранный на Windows, на Mac обычно можно обновить, если путь к папке доступен. Папки SharePoint и OneDrive работают через отдельные источники.',
        '## Частые ошибки\n- В файле поменяли название листа или заголовки (например, `Qty` на `Quantity`) — запрос выдаёт `Error` или пустые значения вместо количества, итоговая сумма занижена.\n- Образец выбрали странный: на нём настроены неверные типы.\n- В папке лежат посторонние файлы — в данных появились чужие строки.\n- Переместили папку: путь в запросе указывает на старое место (меняется в {{Data > Get Data > Data Source Settings}}).'
      ].join('\n\n'),
      steps: [
        'Создайте папку и положите в неё два CSV одной структуры (`Date`, `Product`, `Qty`).',
        'Windows: {{Data > Get Data > From File > From Folder}}, выберите папку.',
        'Нажмите {{Combine > Combine & Transform Data}}, выберите образец → {{OK}}.',
        'Проверьте столбец `Source.Name`, смените тип `Qty` на {{Whole Number}} → {{Home > Close & Load}}.',
        'Добавьте третий файл в папку и нажмите {{Data > Refresh All}}: строки добавились?'
      ],
      practice: ['m14-t12'],
      checkedIn: 'excel',
      uiCheck: true,
      notes: 'Платформа: Windows (на Mac — ограниченно). Проверить в Excel: путь Data > Get Data > From File > From Folder и подписи Combine > Combine & Transform Data на Windows; доступность From Folder на Mac; Data Source Settings.'
    },
    {
      id: 'l14-m-basics',
      title: 'Язык M и Advanced Editor',
      minutes: 17,
      goal: 'Прочитать код запроса в {{Advanced Editor}}: структуру `let … in`, шаги и имена функций; понять связь с Power BI.',
      since: 'Excel 2016+; Microsoft 365',
      platform: null,
      body: [
        '## Зачем\nКаждый клик в Power Query на самом деле пишет код на языке **M** ([[m-language|язык M]]). Видеть этот код полезно: быстро поправить шаг, скопировать запрос коллеге, перенести его в Power BI. Запрос на M — и есть то, что вы настраивали мышью.',
        '## Где смотреть\n{{Home > Advanced Editor}} в окне {{Power Query Editor}}. Там весь запрос целиком; строка формул шага — {{View > Formula Bar}} (покажет код одного шага).',
        '## Структура: let … in\n```text\nlet\n    Source = Excel.CurrentWorkbook(){[Name="Orders"]}[Content],\n    #"Changed Type" = Table.TransformColumnTypes(Source, { {"Qty", Int64.Type} }),\n    #"Trimmed Text" = Table.TransformColumns(#"Changed Type", { {"City", Text.Trim, type text} }),\n    #"Removed Duplicates" = Table.Distinct(#"Trimmed Text")\nin\n    #"Removed Duplicates"\n```\n- `let` открывает список шагов, `in` возвращает **результат** — имя последнего шага;\n- шаг — `Имя = выражение`, шаги разделяются запятой; последний шаг — без запятой;\n- каждый шаг берёт результат предыдущего по **имени** (`Source` → `#"Changed Type"` → …);\n- имена с пробелами пишутся как `#"Changed Type"`.\n\nСопоставление кода с панелью {{Applied Steps}}:\n\n```sheet\n# Шаг в Applied Steps | что делает | строка кода\nSource | читает таблицу Orders из книги | Source = Excel.CurrentWorkbook(){[Name="Orders"]}[Content]\nChanged Type | Qty становится целым числом | Table.TransformColumnTypes\nTrimmed Text | убирает пробелы в City | Table.TransformColumns\nRemoved Duplicates | оставляет первую из одинаковых строк | Table.Distinct\n```\n\nЗачем на работе: когда нужно поменять имя столбца в десяти запросах, это быстрее сделать в тексте кода, чем в десяти диалогах.',
        '## Правила M\n- **Регистр важен**: `Text.Trim` работает, `text.trim` — нет.\n- Функции имеют «пространства имён»: `Text.`, `Table.`, `List.`, `Number.`, `Date.`.\n- Список — `{1, 2, 3}`, запись — `[Name = "Ann", Qty = 3]`, таблица — набор записей.\n- Строки — в двойных кавычках; условия — `if … then … else`; сравнение — `=` (не `==`), «не равно» — `<>`.\n- Порядок строк в коде задаёт только список в {{Applied Steps}}; вычисляются шаги по ссылкам друг на друга.',
        '## Что менять руками\nЧаще всего правят: путь к файлу, имя столбца, условие фильтра. После правки в {{Advanced Editor}} нажмите {{Done}}: шаги в {{Applied Steps}} перестроятся. Формат кода строгий: лишняя запятая — ошибка. Новичку хватает читать код и менять значения, писать с нуля — необязательно.',
        '## Power BI\nPower Query в Power BI Desktop — тот же редактор и тот же язык M. Запрос из Excel можно скопировать (код из {{Advanced Editor}}) и вставить в Power BI, и наоборот. Поэтому время, вложенное в Power Query, окупается в обоих продуктах.',
        '## Частые ошибки\n- `text.trim` вместо `Text.Trim` — M чувствителен к регистру: шаг помечается ошибкой вида «имя не распознано», и результат запроса не загружается.\n- Лишняя запятая после последнего шага (или её нет между шагами).\n- В {{Advanced Editor}} правят текст, а потом ломают шаг, который ссылался на старое имя.\n- Пишут формулы Excel (`TRIM(A2)`) внутрь запроса: M — другой язык.'
      ].join('\n\n'),
      steps: [
        'Откройте любой запрос из прошлых уроков: {{Data > Queries & Connections}} → двойной клик по запросу.',
        'В редакторе: {{Home > Advanced Editor}}.',
        'Найдите `let`, `in` и список шагов; сопоставьте каждую строку с шагом из {{Applied Steps}}.',
        'Найдите шаг {{Trimmed Text}} (если он есть) и вызовите `Text.Trim` — какие столбцы он обрабатывает?',
        'Измените имя в одном шаге и нажмите {{Done}}; затем откатите изменение.'
      ],
      practice: ['m14-t02'],
      checkedIn: 'excel',
      uiCheck: true,
      notes: 'Платформа: Windows и Mac (редактор). Проверить в Excel: подписи Advanced Editor, Done, View > Formula Bar; код примера (Excel.CurrentWorkbook, Table.TransformColumnTypes, Table.Distinct) вставить в Advanced Editor и проверить на запуск.'
    }
  ]
});
