/* Задания модуля 9 «Таблицы и данные» (этап 8). id не переименовывать. Таблицы листа Sheet1 — через sheet.tables. */
App.tasks.addAll([
  {
    id: 'm9-t01', title: 'Сумма по столбцу таблицы', kind: 'formula', level: 1, module: 9, lesson: 'l09-structured-refs',
    prompt: 'В `A1:B9` — умная таблица `Sales` (`Region`, `Amount`). В `E2` посчитайте общую сумму продаж, обращаясь к столбцу таблицы по имени, а не по адресам.',
    sheet: { cells: { A1: 'Region', B1: 'Amount', A2: 'North', B2: 120, A3: 'South', B3: 80, A4: 'North', B4: 50, A5: 'East', B5: 200, A6: 'South', B6: 95, A7: 'North', B7: 70, A8: 'East', B8: 30, A9: 'South', B9: 60, E1: 'Итого' }, tables: [{ name: 'Sales', ref: 'A1:B9' }], rows: 10, cols: 6 },
    target: 'E2',
    solution: '=SUM(Sales[Amount])',
    variants: [{ B3: '', B5: 0 }, { B4: 'n/a', B9: 1000 }],
    autoVariant: false, requireFormula: true, allow: null, forbid: [],
    hints: ['Нужна сумма всего столбца `Amount` таблицы.', 'Функция `SUM`, а столбец таблицы записывается как `Имя[Столбец]`.', '`=SUM(___[___])`'],
    explain: '`=SUM(Sales[Amount])` суммирует столбец `Amount` без заголовка. Пустые ячейки и текст `SUM` пропускает. Формула сама учтёт строки, добавленные в таблицу позже.'
  },
  {
    id: 'm9-t02', title: 'Сумма по региону: SUMIFS по таблице', kind: 'formula', level: 2, module: 9, lesson: 'l09-structured-refs',
    prompt: 'В `A1:B9` — таблица `Sales` (`Region`, `Amount`). В `E2` указан регион. В `F2` посчитайте сумму продаж этого региона через структурированные ссылки.',
    sheet: { cells: { A1: 'Region', B1: 'Amount', A2: 'North', B2: 120, A3: 'South', B3: 80, A4: 'North', B4: 50, A5: 'East', B5: 200, A6: 'South', B6: 95, A7: 'North', B7: 70, A8: 'East', B8: 30, A9: 'South', B9: 60, E1: 'Регион', F1: 'Сумма', E2: 'North' }, tables: [{ name: 'Sales', ref: 'A1:B9' }], rows: 10, cols: 6 },
    target: 'F2',
    solution: '=SUMIFS(Sales[Amount],Sales[Region],E2)',
    variants: [{ E2: 'South' }, { E2: 'West' }, { E2: 'East', B5: '', B8: 'x' }],
    autoVariant: false, requireFormula: true, allow: null, forbid: [],
    hints: ['Сумма с условием по другому столбцу таблицы.', '`SUMIFS(что_суммировать, где_искать, что_искать)`; диапазоны — столбцы таблицы.', '`=SUMIFS(Sales[___], Sales[___], E2)`'],
    explain: '`=SUMIFS(Sales[Amount], Sales[Region], E2)` — сумма `Amount` для региона из `E2`. Для региона, которого нет, получится `0`.'
  },
  {
    id: 'm9-t03', title: 'Вычисляемый столбец: количество × цена', kind: 'formula', level: 2, module: 9, lesson: 'l09-format-table',
    prompt: 'В `A1:D7` — таблица `Items` (`Item`, `Qty`, `Price`, `Total`). В `D2` введите формулу вычисляемого столбца (количество × цена **текущей строки**, через `@`) и заполните ею `D2:D7`.',
    sheet: { cells: { A1: 'Item', B1: 'Qty', C1: 'Price', D1: 'Total', A2: 'Pen', B2: 10, C2: 15, A3: 'Folder', B3: 4, C3: 45, A4: 'Tape', B4: 6, C4: 25, A5: 'Marker', B5: 3, C5: 35, A6: 'Stapler', B6: 1, C6: 210, A7: 'Notebook', B7: 8, C7: 120 }, tables: [{ name: 'Items', ref: 'A1:D7' }], rows: 8, cols: 5 },
    target: 'D2:D7',
    solution: '=[@Qty]*[@Price]',
    variants: [{ B2: 0, C3: '', B5: 7 }, { B4: 12, C4: 2.5, B7: '', C6: 200 }],
    autoVariant: false, requireFormula: true, allow: null, forbid: [],
    hints: ['Нужны значения из столбцов `Qty` и `Price` той же строки.', 'Значение текущей строки записывается как `[@Столбец]`.', '`=[@___]*[@___]`'],
    explain: '`=[@Qty]*[@Price]` одинакова для всех строк: Excel заполнит ею весь столбец и подставит в новые строки. Пустая цена или количество дают `0`.'
  },
  {
    id: 'm9-t04', title: 'Сколько крупных оплаченных заказов', kind: 'formula', level: 2, module: 9, lesson: 'l09-structured-refs',
    prompt: 'В `A1:C9` — таблица `Orders` (`Customer`, `Status`, `Amount`). В `E2` посчитайте количество заказов со статусом `paid`, у которых `Amount` **больше 100**.',
    sheet: { cells: { A1: 'Customer', B1: 'Status', C1: 'Amount', A2: 'Ann', B2: 'paid', C2: 120, A3: 'Bob', B3: 'paid', C3: 100, A4: 'Eve', B4: 'new', C4: 250, A5: 'Dan', B5: 'paid', C5: 180, A6: 'Kim', B6: 'paid', C6: 90, A7: 'Lee', B7: 'closed', C7: 300, A8: 'Ann', B8: 'paid', C8: 101, A9: 'Bob', B9: 'new', C9: 40, E1: 'Крупных' }, tables: [{ name: 'Orders', ref: 'A1:C9' }], rows: 10, cols: 6 },
    target: 'E2',
    solution: '=COUNTIFS(Orders[Status],"paid",Orders[Amount],">100")',
    variants: [{ C3: 101 }, { B4: 'paid', B7: 'paid', C6: 'n/a' }],
    autoVariant: false, requireFormula: true, allow: null, forbid: [],
    hints: ['Два условия сразу: по статусу и по сумме.', '`COUNTIFS(диапазон1, условие1, диапазон2, условие2)`; граница «строго больше» — `">100"`.', '`=COUNTIFS(Orders[Status], "paid", Orders[___], ">___")`'],
    explain: '`=COUNTIFS(Orders[Status], "paid", Orders[Amount], ">100")`. Ровно `100` не считается: условие «строго больше». Пустые и текстовые суммы в сравнение не попадают.'
  },
  {
    id: 'm9-t05', title: 'Сумма заказа: цена из другой таблицы', kind: 'formula', level: 3, module: 9, lesson: 'l09-structured-refs',
    prompt: 'В `A1:C4` — таблица `Orders` (`Code`, `Qty`, `Total`), в `E1:F6` — таблица `Prices` (`Code`, `Price`). В `C2` введите формулу вычисляемого столбца: количество × цена по коду из `Prices`; если кода в прайсе нет — сумма `0`. Заполните `C2:C4`. Используйте `XLOOKUP`.',
    sheet: { cells: { A1: 'Code', B1: 'Qty', C1: 'Total', A2: 'K210', B2: 4, A3: 'K033', B3: 10, A4: 'K105', B4: 1, E1: 'Code', F1: 'Price', E2: 'K105', F2: 120, E3: 'K210', F3: 15, E4: 'K033', F4: 45, E5: 'K450', F5: 210, E6: 'K001', F6: 35 }, tables: [{ name: 'Orders', ref: 'A1:C4' }, { name: 'Prices', ref: 'E1:F6' }], rows: 8, cols: 7 },
    target: 'C2:C4',
    solution: '=[@Qty]*XLOOKUP([@Code],Prices[Code],Prices[Price],0)',
    variants: [{ A2: 'K999', A3: 'K001', B3: 5 }, { F3: 20, F4: 50, B4: 0, A4: 'K450' }],
    autoVariant: false, requireFormula: true, allow: null, forbid: ['VLOOKUP'], forbidMessage: 'Здесь нужен `XLOOKUP`.',
    hints: ['Цену нужно найти в таблице `Prices` по коду из текущей строки.', '`XLOOKUP(что, где_искать, откуда_вернуть, если_нет)`; четвёртый аргумент — `0`.', '`=[@Qty]*XLOOKUP([@Code], Prices[___], Prices[___], 0)`'],
    explain: '`XLOOKUP` берёт код из своей строки (`[@Code]`), ищет в `Prices[Code]` и возвращает цену; для неизвестного кода — `0`, и сумма тоже `0`. Порядок строк в прайсе не важен.'
  },
  {
    id: 'm9-t06', title: 'Итог в строке итогов: SUBTOTAL', kind: 'formula', level: 2, module: 9, lesson: 'l09-sort-filter',
    prompt: 'В `A1:C9` — таблица `Sales` (`Item`, `Qty`, `Amount`) со **строкой итогов** (строка `9`). В ячейке `C9` (итог столбца `Amount`) введите формулу, которая суммирует столбец, но игнорирует строки, скрытые фильтром. Используйте `SUBTOTAL`.',
    sheet: { cells: { A1: 'Item', B1: 'Qty', C1: 'Amount', A2: 'Pen', B2: 10, C2: 150, A3: 'Folder', B3: 4, C3: 180, A4: 'Tape', B4: 6, C4: 150, A5: 'Marker', B5: 3, C5: 105, A6: 'Stapler', B6: 1, C6: 210, A7: 'Notebook', B7: 8, C7: 960, A8: 'Glue', B8: 2, C8: 40, A9: 'Total' }, tables: [{ name: 'Sales', ref: 'A1:C9', totals: true }], rows: 10, cols: 5 },
    target: 'C9',
    solution: '=SUBTOTAL(109,Sales[Amount])',
    variants: [{ C3: '', C6: 0 }, { C2: 15, C8: 'n/a' }],
    autoVariant: false, requireFormula: true, allow: ['SUBTOTAL'], forbid: [],
    hints: ['Нужна сумма, которая не считает скрытые фильтром строки.', 'Функция `SUBTOTAL`, первый аргумент — код действия; для суммы без скрытых строк — `109`.', '`=SUBTOTAL(___, Sales[Amount])`'],
    explain: '`=SUBTOTAL(109, Sales[Amount])` — именно такую формулу Excel ставит в строку итогов при выборе `Sum`. При фильтре итог пересчитывается по видимым строкам, а `SUM` скрытые тоже учёл бы.'
  },
  {
    id: 'm9-t07', title: 'Сколько сумм не заполнено', kind: 'formula', level: 3, module: 9, lesson: 'l09-structured-refs',
    prompt: 'В `A1:B9` — таблица `Sales` (`Item`, `Amount`). Часть сумм пропущена или записана текстом. В `E2` посчитайте, сколько строк данных таблицы **не содержат числа** в `Amount`.',
    sheet: { cells: { A1: 'Item', B1: 'Amount', A2: 'Pen', B2: 150, A3: 'Folder', B3: 180, A4: 'Tape', A5: 'Marker', B5: 105, A6: 'Stapler', B6: 'n/a', A7: 'Notebook', B7: 960, A8: 'Glue', B8: 40, A9: 'Clip', B9: 12, E1: 'Без числа' }, tables: [{ name: 'Sales', ref: 'A1:B9' }], rows: 10, cols: 6 },
    target: 'E2',
    solution: '=ROWS(Sales[Amount])-COUNT(Sales[Amount])',
    variants: [{ B2: '', B3: 'x' }, { B4: 5, B6: 6 }],
    autoVariant: false, requireFormula: true, allow: null, forbid: [],
    hints: ['Всего строк минус строки с числами.', '`ROWS` считает строки диапазона, `COUNT` — числа.', '`=ROWS(Sales[Amount]) - ___(Sales[Amount])`'],
    explain: '`ROWS(Sales[Amount])` — число строк данных (без заголовка), `COUNT` считает только числа; разница — пустые и текстовые ячейки. Добавление строк в таблицу ничего не ломает.'
  },
  {
    id: 'm9-t08', title: 'Что значит @ в формуле', kind: 'choice', level: 1, module: 9, lesson: 'l09-format-table',
    prompt: 'В таблице `Sales` в столбце `Total` стоит формула `=[@Qty]*[@Price]`. Что означает `@`?',
    options: [
      'Умножение значений всех строк столбца `Qty` и `Price`',
      'Значение столбца из той же строки, где стоит формула',
      'Ссылка на первую строку таблицы',
      'Ссылка на строку итогов'
    ],
    answer: 1,
    hints: ['Формула одинакова во всех строках, а результаты разные.', 'Знак `@` читается «в этой же строке».', 'Целый столбец записывается без `@`, как `Sales[Qty]`.'],
    explain: '`[@Qty]` — значение `Qty` из текущей строки. Поэтому одна и та же формула в каждой строке считает свою сумму. Целый столбец записывается без `@`: `Sales[Qty]`.'
  },
  {
    id: 'm9-t09', title: 'Последнее значение столбца', kind: 'predict', level: 2, module: 9, lesson: 'l09-structured-refs',
    prompt: 'В `A1:B5` — таблица `Sales` (`Item`, `Amount`). Что вернёт формула ниже? Введите число.',
    sheet: { cells: { A1: 'Item', B1: 'Amount', A2: 'Pen', B2: 150, A3: 'Folder', B3: 180, A4: 'Tape', B4: 90, A5: 'Glue', B5: 40 }, tables: [{ name: 'Sales', ref: 'A1:B5' }], rows: 6, cols: 4 },
    formula: '=INDEX(Sales[Amount],ROWS(Sales[Amount]))',
    hints: ['`ROWS` считает строки данных столбца, без заголовка.', '`INDEX(столбец, n)` берёт n-е значение — здесь n равно числу строк.', 'Нужно значение из самой нижней строки данных.'],
    explain: '`ROWS(Sales[Amount])` = 4 (заголовок не входит), `INDEX(…, 4)` — четвёртое значение, `40`. Добавьте строку в таблицу — формула вернёт её сумму.'
  },
  {
    id: 'm9-t10', title: 'Remove Duplicates: сколько строк останется', kind: 'excel', level: 3, module: 9, lesson: 'l09-clean',
    prompt: 'Откройте `datasets/messy.xlsx`, лист `Orders` (`A1:H121`). Скопируйте лист и примените {{Data > Remove Duplicates}} по **всем** столбцам (заголовки есть). Сколько строк данных (без заголовка) осталось? Ответ — целое число.',
    workbook: 'messy',
    refFormula: '=SUMPRODUCT(1/COUNTIF(Orders!A2:A121,Orders!A2:A121))',
    tolerance: 0.5,
    hints: ['Excel удалит только строки, совпадающие по всем столбцам, и оставит первую из каждой группы.', 'Диалог покажет, сколько повторов найдено и сколько значений осталось.', 'После OK Excel покажет сообщение с итогом: сколько повторов удалено и сколько уникальных значений осталось («… unique values remain»).'],
    explain: 'Повторы в этой книге — полные копии строк (одинаковый `OrderID` и остальные поля), поэтому уникальных строк столько же, сколько уникальных `OrderID`. Регистр `Remove Duplicates` не различает, а лишние пробелы различает.'
  },
  {
    id: 'm9-t11', title: 'Text to Columns: сумма номеров в кодах', kind: 'excel', level: 3, module: 9, lesson: 'l09-clean',
    prompt: 'Откройте `datasets/messy.xlsx`, лист `Contacts` (`A1:D41`). Столбец `Code` имеет вид `RU-MSK-0012`. Разделите его через {{Data > Text to Columns}} по разделителю `-` и сложите числа из последней части (`0012` → `12`). Ответ — целое число.',
    workbook: 'messy',
    refFormula: '=SUMPRODUCT(VALUE(RIGHT(Contacts!D2:D41,4)))',
    tolerance: 0.5,
    hints: ['Разделитель — дефис, получится три столбца.', 'Третий столбец станет числом, ведущие нули пропадут; сложите его через `SUM`.', 'Выделите весь третий столбец (`F2:F41`: `Code` в столбце `D` разобьётся на `D`, `E`, `F`) и посмотрите сумму в строке состояния.'],
    explain: 'Мастер разбивает код на `RU`, город и номер. Номер превращается в число, ведущие нули не нужны. Всё сложить можно и формулой: `RIGHT(…, 4)` берёт последние четыре цифры, `VALUE` делает из них числа.'
  },
  {
    id: 'm9-t12', title: 'Правило подсветки: сколько ячеек Price больше 4', kind: 'excel', level: 2, module: 9, lesson: 'l09-conditional-format',
    prompt: 'Откройте `datasets/messy.xlsx`, лист `Orders`. Выделите `G2:G121` (`Price`) и примените {{Home > Conditional Formatting > Highlight Cells Rules > Greater Than}} со значением `4`. Сколько ячеек подсветилось (повторяющиеся цены не убраны — считается каждая ячейка)? Ответ — целое число.',
    workbook: 'messy',
    refFormula: '=COUNTIF(Orders!G2:G121,">4")',
    tolerance: 0.5,
    hints: ['Считаются только цены строго больше `4`; пустая цена не подсвечивается.', 'Подсчёт подсвеченных ячеек делает формула с тем же условием.', '`=COUNTIF(G2:G121, ">4")`'],
    explain: 'Правило красит ячейки с `Price > 4`; `Price = 4` и пустая ячейка не краснеют. Цвет — не данные: сосчитать подсвеченные можно только повторив условие формулой, как `COUNTIF(G2:G121, ">4")`.'
  },
  {
    id: 'm9-t13', title: 'Фильтр по городу: сколько записей видно', kind: 'excel', level: 2, module: 9, lesson: 'l09-sort-filter',
    prompt: 'Откройте `datasets/messy.xlsx`, лист `Orders`. Включите {{Data > Filter}} и в столбце `City` оставьте только `Kazan`. Сколько строк данных (без заголовка) видно? Ответ — целое число.',
    workbook: 'messy',
    refFormula: '=COUNTIF(Orders!D2:D121,"Kazan")',
    tolerance: 0.5,
    hints: ['В списке значений фильтра регистр не различается: `Kazan` и `kazan` — один пункт.', 'Число видимых записей показано в строке состояния слева: «… of 120 records found».', 'Проверьте формулой `=SUBTOTAL(103, A2:A121)` под таблицей или `COUNTIF`.'],
    explain: 'Автофильтр не различает регистр, поэтому в `Kazan` попадают и `kazan`, и `KAZAN`. `COUNTIF` тоже не различает регистр и даёт тот же результат. А вот `Kazan ` с пробелом был бы отдельным пунктом.'
  },
  {
    id: 'm9-t14', title: 'Circle Invalid Data: клиенты с лишними пробелами', kind: 'excel', level: 3, module: 9, lesson: 'l09-validation',
    prompt: 'Откройте `datasets/messy.xlsx`, лист `Orders`. Выделите `C2:C121` (`Customer`), задайте {{Data > Data Validation}} → {{Custom}} с формулой `=LEN(C2)=LEN(TRIM(C2))` и нажмите {{Circle Invalid Data}}. Сколько ячеек обведено? Ответ — целое число.',
    workbook: 'messy',
    refFormula: '=SUMPRODUCT(--(LEN(Orders!C2:C121)<>LEN(TRIM(Orders!C2:C121))))',
    tolerance: 0.5,
    hints: ['`TRIM` убирает пробелы по краям и лишние внутри — длина текста меняется.', 'Правило нарушают ячейки, где `LEN` до и после `TRIM` различается.', 'Пустые ячейки проверка по умолчанию не обводит ({{Ignore blank}}), да и их `LEN` равна `0`.'],
    explain: 'Ячейка нарушает правило, когда есть пробел в начале, в конце или двойной пробел внутри — `TRIM` укорачивает такое значение. Формула `SUMPRODUCT(--(LEN(…)<>LEN(TRIM(…))))` считает эти ячейки так же.'
  }
]);
