/* Задания модуля 14 «Power Query» (этап 13). id не переименовывать.
   excel — Power Query в настоящем Excel по datasets/messy.xlsx (эталон считает движок по тем же данным);
   formula — «то же формулами»: мост Power Query → функции мини-листа. */
(function () {
  const base = { kind: 'formula', autoVariant: false, requireFormula: true, allow: null, forbid: [], module: 14 };
  const ex = { kind: 'excel', workbook: 'messy', module: 14, uiCheck: true };

  App.tasks.addAll([
    {
      id: 'm14-t01', title: 'Refresh: источник изменился', kind: 'choice', level: 1, module: 14, lesson: 'l14-get-data',
      prompt: 'Вы загрузили таблицу `Orders` в Power Query и вернули результат на новый лист ({{Close & Load}}). Потом в исходном листе `Orders` исправили цену. Что нужно сделать, чтобы таблица-результат показала новую цену?',
      options: [
        'Ничего: результат всегда пересчитывается сам, как формула',
        'Нажать {{Data > Refresh All}} (или {{Refresh}} в таблице результата)',
        'Исправить цену ещё и в таблице-результате руками',
        'Заново создать запрос с нуля'
      ],
      answer: 1,
      hints: ['Запрос читает источник в момент запуска, а не непрерывно.', 'На вкладке Data есть команда, которая повторяет запрос.', 'Правки руками в таблице результата при обновлении пропадут.'],
      explain: 'Power Query не следит за источником: он выполняет шаги, когда вы нажимаете {{Refresh}} (или включено автообновление при открытии). Правка руками в результате не меняет запрос и исчезнет при следующем обновлении. Заново создавать запрос не нужно: шаги сохранены.'
    },
    {
      id: 'm14-t02', title: 'Язык M: что верно', kind: 'multi', level: 2, module: 14, lesson: 'l14-m-basics',
      prompt: 'Отметьте **все** верные утверждения о языке M и окне Advanced Editor.',
      options: [
        'Запрос начинается с `let`, а после `in` стоит имя шага, который вернётся как результат',
        'Имена функций M не зависят от регистра: `text.trim` работает так же, как `Text.Trim`',
        'Каждое действие в Applied Steps записывается как шаг в коде M',
        'Правки в Advanced Editor не отражаются в Applied Steps',
        'Тот же язык M используется в Power Query в Power BI'
      ],
      answer: [0, 2, 4],
      hints: ['Подумайте, откуда берётся список шагов справа: он строится из кода.', 'M — язык со строгим регистром имён.', 'Запрос из Excel можно перенести в Power BI Desktop.'],
      explain: '`let … in` — каркас запроса; Applied Steps и код — два представления одного и того же, поэтому правка кода меняет шаги. M чувствителен к регистру (`Text.Trim`). Power BI Desktop использует тот же Power Query и язык M.'
    },
    Object.assign({}, base, {
      id: 'm14-t03', title: 'Trim, Clean, Capitalize: имя клиента формулой', level: 1, lesson: 'l14-clean',
      prompt: 'В `A2` — имя клиента с лишними пробелами и произвольным регистром (`  sokolov   PETR `). В `C2` одной формулой получите чистое имя: без лишних пробелов, каждое слово с **заглавной** буквы, остальное строчными (как после шагов Trim и Capitalize Each Word).',
      sheet: { cells: { A1: 'Raw', A2: '  sokolov   PETR ' }, rows: 5, cols: 4 },
      target: 'C2', solution: '=PROPER(TRIM(CLEAN(A2)))',
      allow: ['PROPER', 'TRIM', 'CLEAN', 'UPPER', 'LOWER', 'LEFT', 'MID', 'LEN'], require: ['PROPER', 'TRIM'],
      variants: [{ A2: ' ivanov' }, { A2: 'KOZLOV OLGA  ' }, { A2: 'petrov' }, { A2: '' }],
      hints: ['Нужно убрать лишние пробелы и привести регистр: два действия подряд.', 'Функции `TRIM` (пробелы) и `PROPER` (регистр) вкладываются друг в друга.', '`=PROPER(TRIM(___))`'],
      explain: '`=PROPER(TRIM(CLEAN(A2)))`. `TRIM` в Excel убирает пробелы по краям **и** схлопывает двойные внутри (в Power Query {{Trim}} внутренние пробелы не трогает). `PROPER` — аналог {{Capitalize Each Word}}. Для пустой ячейки результат — пустой текст.'
    }),
    /* ВНИМАНИЕ: эталон совпадает с Power Query только на текущих данных messy: UNIQUE/COUNTIF не различают регистр, а Remove Duplicates в PQ различает. При смене генератора книг перепроверьте. */
    Object.assign({}, ex, {
      id: 'm14-t04', title: 'Remove Duplicates: сколько заказов осталось', level: 2, lesson: 'l14-clean',
      prompt: 'Откройте `datasets/messy.xlsx`, лист `Orders` (`A1:H121`). Загрузите в Power Query ({{Data > Get & Transform Data > From Table/Range}}), выделите **все** столбцы и выполните {{Home > Remove Rows > Remove Duplicates}}. Сколько строк данных (без заголовка) осталось? Ответ — целое число.',
      refFormula: '=ROWS(UNIQUE(Orders!A2:H121))', tolerance: 0.5,
      hints: ['Дублируются целые строки заказов (одинаковый `OrderID` и всё остальное).', 'Remove Duplicates с выделенными всеми столбцами оставляет первую из полностью совпадающих строк.', 'Сверка формулой: `=ROWS(UNIQUE(Orders!A2:H121))`.'],
      explain: 'В `Orders` 120 строк, из них 12 — точные копии заказов (`2003`, `2007`, `2028`…), после {{Remove Duplicates}} остаётся 108. Тот же результат даёт `UNIQUE` по всей таблице. Если выделить только `OrderID`, число было бы тем же, но надёжнее удалять по всем столбцам или по ключу.'
    }),
    Object.assign({}, ex, {
      id: 'm14-t05', title: 'Выручка после очистки', level: 3, lesson: 'l14-clean',
      prompt: 'В запросе по `Orders` (`messy.xlsx`): тип `Qty` — {{Whole Number}} (в трёх ячейках число записано текстом, например `"8"`), тип `Price` — {{Decimal Number}}; удалите дубли по всем столбцам; добавьте столбец {{Add Column > Custom Column}} `Revenue = [Qty] * [Price]`. Пустая цена даёт `null` и в сумму не входит. Чему равна сумма `Revenue` по всем строкам? Округлите до 1 знака (например, `1234.5`).',
      refFormula: '=ROUND(SUMPRODUCT(Orders!F2:F121*Orders!G2:G121/COUNTIF(Orders!A2:A121,Orders!A2:A121)),1)', tolerance: 0.05,
      hints: ['Сначала типы и дубли, потом столбец `Revenue`; суммировать можно через Group By или в Excel после загрузки.', 'Дубли — точные копии строк: каждый заказ нужно учесть один раз. Пустая цена даёт `null`.', 'Сверка формулой: сумма `Qty*Price`, делённая на число строк с тем же `OrderID` — `SUMPRODUCT(F*G/COUNTIF(A,A))`.'],
      explain: 'После {{Whole Number}} текстовые `"8"` и `"11"` становятся числами; после {{Remove Duplicates}} остаётся 108 заказов; один заказ без цены (`2039`) даёт `null` и в сумму не входят. Итог — `2395.7`. Формула-сверка делит каждую строку на число её копий: дубль учитывается ровно один раз.'
    }),
    {
      id: 'm14-t06', title: 'Какой Join Kind: все заказы, даже без клиента', kind: 'choice', level: 2, module: 14, lesson: 'l14-merge-append',
      prompt: 'Вы объединяете `Orders` (первая таблица) и `Contacts` (вторая) по имени клиента. Нужно сохранить **все** заказы, а Email подтянуть там, где клиент нашёлся (иначе `null`). Какой {{Join Kind}} выбрать?',
      options: [
        '{{Inner (only matching rows)}}',
        '{{Left Outer (all from first, matching from second)}}',
        '{{Left Anti (rows only in first)}}',
        '{{Full Outer (all from both)}}'
      ],
      answer: 1,
      hints: ['Какая таблица главная: все её строки должны остаться.', 'Это Left Outer: все строки главной таблицы остаются.', '`Inner` потеряет заказы без клиента, `Left Anti` оставит только их, `Full Outer` добавит ещё и клиентов без заказов.'],
      explain: '{{Left Outer (all from first, matching from second)}} — все строки `Orders`, а недостающие значения из `Contacts` — `null`. {{Inner (only matching rows)}} отбросит заказы без клиента, {{Left Anti (rows only in first)}} оставит именно их, {{Full Outer (all from both)}} добавит строки `Contacts`, у которых нет заказов.'
    },
    Object.assign({}, base, {
      id: 'm14-t07', title: 'Append Queries формулой: VSTACK', level: 2, lesson: 'l14-merge-append', spill: true,
      prompt: 'В `A1:B3` — таблица за январь (с заголовком `Item`, `Qty`), в `D2:E4` — строки за февраль (заголовка нет, те же столбцы). В `G1` **одной** формулой получите общую таблицу: заголовок, затем строки января, затем строки февраля (как {{Append Queries}}).',
      sheet: { cells: { A1: 'Item', B1: 'Qty', A2: 'Pen', B2: 10, A3: 'Tape', B3: 4, D2: 'Pen', E2: 6, D3: 'Folder', E3: 2, D4: 'Marker', E4: 8 }, rows: 8, cols: 8 },
      target: 'G1', solution: '=VSTACK(A1:B3,D2:E4)',
      allow: ['VSTACK', 'HSTACK', 'CHOOSEROWS', 'TAKE', 'DROP'], require: ['VSTACK'],
      variants: [{ B2: 0, E3: 99 }, { A3: 'Pen', D4: 'Pen', B3: 1 }],
      hints: ['Нужно поставить один диапазон под другим, не удаляя повторы.', '`VSTACK` ставит диапазоны друг под другом — аналог {{Append Queries}} в формулах.', '`=VSTACK(A1:B3, ___)`'],
      explain: '`=VSTACK(A1:B3, D2:E4)` — строки второго диапазона идут под строками первого; дубли (`Pen` в обеих таблицах) не удаляются — как и в {{Append Queries}}, повторы остаются. Столбцы стыкуются по **позиции**, а {{Append Queries}} сопоставляет их по **именам** — отличие, о котором стоит помнить.'
    }),
    Object.assign({}, base, {
      id: 'm14-t08', title: 'Merge формулой: XLOOKUP как Left Outer', level: 2, lesson: 'l14-merge-append', spill: true,
      prompt: 'В `A1:B5` — заказы (`OrderID`, `ProductID`), в `D1:E5` — справочник товаров (`ProductID`, `Name`; идентификаторы не повторяются). В `C2` **одной** формулой подтяните `Name` для каждого заказа (`B2:B5`). Если товара в справочнике нет — вернуть текст `null` (как после {{Left Outer (all from first, matching from second)}}).',
      sheet: { cells: { A1: 'OrderID', B1: 'ProductID', A2: 1, B2: 'P-02', A3: 2, B3: 'P-01', A4: 3, B4: 'P-09', A5: 4, B5: 'P-02', D1: 'ProductID', E1: 'Name', D2: 'P-01', E2: 'Pen', D3: 'P-02', E3: 'Tape', D4: 'P-03', E4: 'Folder', D5: 'P-04', E5: 'Marker' }, rows: 8, cols: 7 },
      target: 'C2', solution: '=XLOOKUP(B2:B5,D2:D5,E2:E5,"null")',
      allow: ['XLOOKUP', 'IFERROR', 'IFNA', 'INDEX', 'MATCH', 'VLOOKUP'], require: ['XLOOKUP'],
      variants: [{ B2: 'P-99' }, { B3: 'P-04', E4: 'Stapler' }, { B5: '' }],
      hints: ['Для каждого заказа ищем ключ в справочнике и берём соседнее значение.', '`XLOOKUP` умеет искать сразу по всему диапазону ключей и принимает значение «не найдено».', '`=XLOOKUP(B2:B5, D2:D5, E2:E5, "___")`'],
      explain: '`=XLOOKUP(B2:B5, D2:D5, E2:E5, "null")` — то же, что {{Merge Queries}} с {{Left Outer (all from first, matching from second)}} и раскрытием `Name`: все заказы остаются, для ненайденных — `null`. Но если в справочнике ключ повторяется, `XLOOKUP` вернёт только первое совпадение, а Merge — **все** (строк станет больше).'
    }),
    /* ВНИМАНИЕ: TRIM листа схлопывает внутренние пробелы, Trim в PQ — нет; COUNTIF не различает регистр, Merge — различает. Эталон верен на текущих данных (имена с двойными пробелами не имеют пары в Contacts). Перепроверьте при смене генератора книг. */
    Object.assign({}, ex, {
      id: 'm14-t09', title: 'Merge: сколько строк после Left Outer', level: 3, lesson: 'l14-merge-append',
      prompt: 'В `messy.xlsx` загрузите `Orders` и `Contacts` двумя запросами. В `Orders` примените {{Transform > Format > Trim}} к `Customer`. Затем {{Home > Merge Queries}}: `Orders` (`Customer`) и `Contacts` (`FullName`), {{Join Kind}} — {{Left Outer (all from first, matching from second)}}, и раскройте столбец `Contacts` (любое поле, например `Email`). Сколько строк (без заголовка) в результате? Ответ — целое число.',
      refFormula: '=SUMPRODUCT(IF(COUNTIF(Contacts!A2:A41,TRIM(Orders!C2:C121))=0,1,COUNTIF(Contacts!A2:A41,TRIM(Orders!C2:C121))))', tolerance: 0.5,
      hints: ['В `Contacts` одно и то же имя встречается несколько раз — подумайте, что делает Merge с такими совпадениями.', 'Заказ с `k` совпадениями даёт `k` строк, без совпадений — одну строку (с `null`).', 'Сверка: подсчитайте формулой `COUNTIF(Contacts!A:A, имя)` для каждого заказа; 0 считайте как 1.'],
      explain: 'У заказов, чьё имя нашлось (18 строк), в `Contacts` по 4 совпадения — они дают 72 строки; остальные 102 заказа остаются по одной строке с `null`: `102 + 72 = 174`. Строк больше, чем в `Orders` (120): Merge размножает строки при неуникальном ключе. `XLOOKUP` вернул бы только первое совпадение.'
    }),
    Object.assign({}, base, {
      id: 'm14-t10', title: 'Unpivot формулой: TOCOL', level: 2, lesson: 'l14-unpivot', spill: true,
      prompt: 'В `A1:D4` — регионы по строкам, месяцы (`Jan`, `Feb`, `Mar`) по столбцам, на пересечении — суммы; часть ячеек пустая. В `F1` **одной** формулой получите все суммы из `B2:D4` одним столбцом, строка за строкой (как {{Unpivot Other Columns}}); пустые ячейки должны исчезнуть, как `null` при Unpivot.',
      sheet: { cells: { A1: 'Region', B1: 'Jan', C1: 'Feb', D1: 'Mar', A2: 'North', B2: 100, C2: 120, D2: 90, A3: 'South', B3: 80, C3: '', D3: 70, A4: 'East', B4: 60, C4: 65, D4: 55 }, rows: 8, cols: 7 },
      target: 'F1', solution: '=TOCOL(B2:D4,1)',
      allow: ['TOCOL', 'TOROW', 'FILTER', 'VSTACK', 'HSTACK', 'WRAPCOLS', 'WRAPROWS'], require: ['TOCOL'],
      variants: [{ B2: '', D4: '' }, { C3: 5, B4: '' }, { B2: '', C2: '', D2: '' }],
      hints: ['Нужно «вытянуть» диапазон из 3×3 в один столбец.', '`TOCOL` разворачивает диапазон в столбец; у функции есть режим, который пропускает пустые ячейки.', '`=TOCOL(B2:D4, ___)`'],
      explain: '`=TOCOL(B2:D4, 1)` обходит ячейки по строкам и выбрасывает пустые (второй аргумент `1`). Так же и {{Unpivot Other Columns}}: пустые значения (`null`) в результате не появляются. Чтобы вместе со значением получить регион и месяц, понадобилась бы ещё пара формул — в Power Query это делает один шаг.'
    }),
    Object.assign({}, ex, {
      id: 'm14-t11', title: 'Group By: заказы по товару после очистки', level: 3, lesson: 'l14-unpivot',
      prompt: 'В запросе по `Orders` (`messy.xlsx`): {{Transform > Format > Trim}} для `Product`, затем {{Home > Remove Rows > Remove Duplicates}} по всем столбцам, затем {{Transform > Group By}}: по `Product`, операция {{Count Rows}}. Сколько заказов у товара `Folder`? Ответ — целое число.',
      refFormula: '=SUMPRODUCT((TRIM(Orders!E2:E121)="Folder")/COUNTIF(Orders!A2:A121,Orders!A2:A121))', tolerance: 0.5,
      hints: ['Порядок шагов важен: `" Folder"` с пробелом и `"Folder"` — разные значения, пока не сделан Trim.', 'После Trim и удаления дублей Group By считает строки каждого товара.', 'Сверка: `SUMPRODUCT((TRIM(E)="Folder")/COUNTIF(A,A))`.'],
      explain: 'Сначала {{Trim}} склеивает `" Folder"` и `"Folder"`, потом {{Remove Duplicates}} убирает копии заказов, потом {{Group By}} с {{Count Rows}} даёт 16 заказов для `Folder`. Если Group By сделать до чистки, `" Folder"` стал бы отдельной группой.'
    }),
    {
      id: 'm14-t12', title: 'Combine Files: условие сборки', kind: 'choice', level: 2, module: 14, lesson: 'l14-combine-files',
      prompt: 'Вы собираете в одну таблицу 12 файлов продаж из папки ({{From Folder}}, {{Combine & Transform Data}}). Что нужно, чтобы результат собрался правильно?',
      options: [
        'Все файлы должны быть одного размера и созданы в один день',
        'У файлов одинаковая структура: одни и те же имена столбцов и один и тот же лист или таблица',
        'Файлы должны быть открыты в Excel',
        'Файлы должны быть отсортированы по алфавиту, иначе строки перемешаются'
      ],
      answer: 1,
      hints: ['Запрос настраивается на одном образце файла.', 'Те же шаги применяются к остальным файлам.', 'Если в файле другие заголовки или лист, шаги не найдут нужные столбцы.'],
      explain: '{{Combine Files}} строит функцию по образцу и вызывает её для каждого файла, поэтому структура должна совпадать: имена столбцов, лист или таблица. Размер и дата создания не важны, открывать файлы не нужно, а порядок файлов задаёт порядок строк — на корректность не влияет.'
    }
  ]);
})();
