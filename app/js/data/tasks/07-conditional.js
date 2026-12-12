/* Задания модуля 7 «Условная агрегация» (этап 6). id не переименовывать. */
App.tasks.addAll([
  {
    id: 'm7-t01', title: 'Сумма по региону', kind: 'formula', level: 1, module: 7, lesson: 'l07-sumif',
    prompt: 'В `A2:B9` — регион и сумма заказа. В `E1` посчитайте общую сумму заказов региона `North` (регистр букв не важен, `Northwest` — другой регион).',
    sheet: { cells: { A1: 'Регион', B1: 'Сумма', D1: 'Итого North', A2: 'North', B2: 120, A3: 'West', B3: 80, A4: 'North', B4: 45.5, A5: 'South', B5: 200, A6: 'north', B6: 10, A7: 'West', B7: 60, A8: 'North', A9: 'Northwest', B9: 500 }, cols: 5, rows: 10 },
    target: 'E1', solution: '=SUMIF(A2:A9,"North",B2:B9)',
    autoVariant: false,
    variants: [{ B2: 1, B3: 2, B4: 3, B5: 4, B6: 5, B8: 7, B9: 9 }, { A2: 'West', A4: 'East', A6: 'South', A8: 'West' }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Нужна сумма не всех строк, а только тех, где в соседнем столбце стоит North.',
      '`SUMIF(range, criteria, sum_range)`: что проверяем, условие, что складываем.',
      'Заготовка: `=SUMIF(A2:A9, "North", ___)`.'
    ],
    explain: '`=SUMIF(A2:A9,"North",B2:B9)`. Критерий — точное равенство без учёта регистра: `north` входит в сумму, `Northwest` нет. Пустая сумма в `B8` складывается как ничто. Если подходящих строк нет, результат `0`.'
  },
  {
    id: 'm7-t02', title: 'Крупные продажи выше порога', kind: 'formula', level: 1, module: 7, lesson: 'l07-sumif',
    prompt: 'В `B2:B8` — продажи (есть пустая ячейка и текст). В `F1` лежит порог. В `F2` посчитайте сумму **только** тех продаж, которые строго больше порога. Порог берите из `F1`, а не вписывайте числом.',
    sheet: { cells: { A1: 'Продавец', B1: 'Продажи', E1: 'Порог', F1: 100, E2: 'Сумма выше порога', A2: 'Аня', B2: 150, A3: 'Борис', B3: 100, A4: 'Вера', B4: 99, A5: 'Глеб', B5: 250, A6: 'Дина', B6: 101, A7: 'Егор', B7: 'н/д', A8: 'Женя', B8: 40 }, cols: 6, rows: 9 },
    target: 'F2', solution: '=SUMIF(B2:B8,">"&F1)',
    autoVariant: false,
    variants: [{ F1: 150 }, { F1: 0, B3: -20, B6: 30, B8: null }, { F1: 1000 }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Условие — «больше значения из ячейки»; оператор и ячейку нужно склеить.',
      'Критерий `">"&F1`; третий аргумент можно не писать, если складываем тот же диапазон.',
      'Заготовка: `=SUMIF(B2:B8, ">"&___)`.'
    ],
    explain: '`=SUMIF(B2:B8,">"&F1)`. Строго больше: ровно 100 не попадает. Оператор в кавычках, значение подставляется через `&`, поэтому смена порога в `F1` пересчитывает ответ. Текст и пустая ячейка пропускаются.'
  },
  {
    id: 'm7-t03', title: 'Регион и количество: два условия', kind: 'formula', level: 2, module: 7, lesson: 'l07-sumifs',
    prompt: 'В `A2:C9` — регион, сумма, количество. В `F1` посчитайте общую сумму заказов региона `West`, где количество **5 штук и больше**.',
    sheet: { cells: { A1: 'Регион', B1: 'Сумма', C1: 'Кол-во', E1: 'Итого', A2: 'West', B2: 100, C2: 5, A3: 'West', B3: 40, C3: 4, A4: 'North', B4: 70, C4: 10, A5: 'West', B5: 25, C5: 5, A6: 'South', B6: 60, C6: 6, A7: 'West', B7: 300, A8: 'west', B8: 15, C8: 8, A9: 'East', B9: 90, C9: 5 }, cols: 6, rows: 10 },
    target: 'F1', solution: '=SUMIFS(B2:B9,A2:A9,"West",C2:C9,">=5")',
    autoVariant: false,
    variants: [{ C2: 4, C3: 5, C6: 5, C8: 7, B3: 11, C7: 5 }, { C2: 4.5, C3: 4, C5: 4.5, C6: 4, C8: 4, C7: 4.9 }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Строка должна подходить под оба условия сразу, а складываем сумму.',
      '`SUMIFS` начинается с диапазона суммы, дальше пары «диапазон — критерий».',
      'Заготовка: `=SUMIFS(B2:B9, A2:A9, "West", C2:C9, ___)`.'
    ],
    explain: '`=SUMIFS(B2:B9,A2:A9,"West",C2:C9,">=5")`. Все условия соединены логическим «И». Граница включена (`>=`), пустое количество не проходит условие `>=5`.'
  },
  {
    id: 'm7-t04', title: 'North или South', kind: 'formula', level: 2, module: 7, lesson: 'l07-sumifs',
    prompt: 'В `A2:B9` — регион и сумма. В `E1` посчитайте общую сумму по регионам `North` **и** `South` вместе (`Northeast` — другой регион).',
    sheet: { cells: { A1: 'Регион', B1: 'Сумма', D1: 'North+South', A2: 'North', B2: 100, A3: 'South', B3: 50, A4: 'West', B4: 70, A5: 'North', B5: 25, A6: 'East', B6: 10, A7: 'South', B7: 5.5, A8: 'Northeast', B8: 999, A9: 'North' }, cols: 5, rows: 10 },
    target: 'E1', solution: '=SUMIF(A2:A9,"North",B2:B9)+SUMIF(A2:A9,"South",B2:B9)',
    autoVariant: false,
    variants: [{ A3: 'West', A4: 'South', A6: 'North', B8: 7, B9: 3 }, { A2: 'East', A5: 'East', A9: 'North', B9: 8, A3: 'West', A7: 'West' }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Строка не может одновременно быть North и South, поэтому два условия «ИЛИ» не склеить в один `SUMIFS`.',
      'Посчитайте суммы по каждому региону отдельно и сложите.',
      'Заготовка: `=SUMIF(A2:A9, "North", B2:B9) + ___`.'
    ],
    explain: '`SUMIFS` соединяет условия через «И», поэтому «ИЛИ» собирается сложением двух `SUMIF`. Это безопасно, пока условия не пересекаются; иначе строки посчитались бы дважды.'
  },
  {
    id: 'm7-t05', title: 'Порядок аргументов SUMIFS', kind: 'choice', level: 2, module: 7, lesson: 'l07-sumifs',
    prompt: 'В `A2:A9` — регион, в `C2:C9` — сумма. Какая формула считает общую сумму региона `West`?',
    options: ['`=SUMIFS(A2:A9, "West", C2:C9)`', '`=SUMIFS(C2:C9, "West", A2:A9)`', '`=SUMIFS(C2:C9, A2:A9, "West")`', '`=SUMIFS(A2:A9, C2:C9, "West")`'],
    answer: 2,
    hints: ['У `SUMIFS` первым идёт то, что суммируем.', 'Дальше — пары «диапазон проверки, критерий».', 'Критерий всегда стоит сразу после своего диапазона.'],
    explain: 'Верно: `=SUMIFS(C2:C9, A2:A9, "West")` — сначала `sum_range`, затем `criteria_range1`, `criteria1`. У `SUMIF` порядок другой: `SUMIF(A2:A9, "West", C2:C9)`.'
  },
  {
    id: 'm7-t06', title: 'Всё, кроме отменённых', kind: 'formula', level: 2, module: 7, lesson: 'l07-countif',
    prompt: 'В `B2:B9` — статус заказа (бывает пустой). В `E1` посчитайте, у скольких строк статус **не** `Cancelled`. Строки с пустым статусом тоже считаем.',
    sheet: { cells: { A1: 'Заказ', B1: 'Статус', D1: 'Не отменены', A2: 1001, B2: 'Paid', A3: 1002, B3: 'Cancelled', A4: 1003, B4: 'Paid', A5: 1004, A6: 1005, B6: 'cancelled', A7: 1006, B7: 'New', A8: 1007, B8: 'Cancelled', A9: 1008, B9: 'Paid' }, cols: 5, rows: 10 },
    target: 'E1', solution: '=COUNTIF(B2:B9,"<>Cancelled")',
    autoVariant: false,
    variants: [{ B2: 'Cancelled', B3: 'Paid', B4: 'Cancelled', B5: 'New', B6: 'New', B7: null, B8: 'x', B9: null }, { B2: 'Cancelled', B3: 'CANCELLED', B4: 'Cancelled', B5: 'Cancelled', B6: 'cancelled', B7: 'Cancelled', B8: 'Cancelled', B9: 'Cancelled' }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Считать нужно по условию «не равно».',
      '`"<>Cancelled"` — «не `Cancelled`»; пустые ячейки под него тоже подходят.',
      'Заготовка: `=COUNTIF(B2:B9, "<>___")`.'
    ],
    explain: '`=COUNTIF(B2:B9,"<>Cancelled")`. Регистр не важен (`cancelled` отменён), а пустые статусы считаются, потому что пустое «не равно» `Cancelled`. Помните об этом: пустые ячейки попадают в «не равно».'
  },
  {
    id: 'm7-t07', title: 'Чай по шаблону', kind: 'formula', level: 2, module: 7, lesson: 'l07-countif',
    prompt: 'В `A2:A9` — названия товаров. В `D1` посчитайте, сколько названий **начинаются** с `Tea` (регистр не важен; `Steam` и `Iced Tea` не подходят). Пустые строки есть.',
    sheet: { cells: { A1: 'Товар', C1: 'Чай', A2: 'Tea Black', A3: 'tea green', A4: 'Steam', A5: 'Teapot', A6: 'Coffee', A7: 'Tea', A9: 'Iced Tea' }, cols: 4, rows: 10 },
    target: 'D1', solution: '=COUNTIF(A2:A9,"Tea*")',
    autoVariant: false,
    variants: [{ A2: 'Coffee', A3: 'TEA', A4: 'Tea bag', A5: null, A6: 'Tea', A7: 'Honey', A8: 'Tea2', A9: 'Teaspoon' }, { A2: 'Coffee', A3: 'Steam', A5: 'Honey', A7: 'Sugar', A9: 'Eat Tea' }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Нужен шаблон «начинается с».',
      'Звёздочка `*` заменяет любое число любых символов.',
      'Заготовка: `=COUNTIF(A2:A9, "Tea___")`.'
    ],
    explain: '`=COUNTIF(A2:A9,"Tea*")`. `*` после `Tea` — «что угодно дальше», `Tea` целиком тоже подходит. `"*Tea*"` нашло бы и `Steam`, и `Iced Tea` — это «содержит», а не «начинается с».'
  },
  {
    id: 'm7-t08', title: 'Буквальная звёздочка', kind: 'predict', level: 3, module: 7, lesson: 'l07-countif',
    prompt: 'В `A1:A5` лежит текст: `abc`, `a*c`, `axxc`, `ac`, `a?c`. Что вернёт формула ниже? Введите число.',
    sheet: { cells: { A1: 'abc', A2: 'a*c', A3: 'axxc', A4: 'ac', A5: 'a?c' }, cols: 3, rows: 6 },
    formula: '=COUNTIF(A1:A5,"a~*c")',
    hints: ['Тильда `~` перед символом отключает его особый смысл.', '`a~*c` — это буквально `a`, `*`, `c`.', 'Найдётся ровно та строка, где посередине настоящая звёздочка.'],
    explain: '`~*` означает «обычная звёздочка», а не шаблон, поэтому подходит только `a*c`. Ответ `1`. Без тильды `"a*c"` совпало бы со всеми пятью строками.'
  },
  {
    id: 'm7-t09', title: 'Сумма в коридоре: COUNTIFS', kind: 'formula', level: 3, module: 7, lesson: 'l07-countif',
    prompt: 'В `B2:B9` — суммы заказов (одна пуста), в `F1` и `F2` — границы «от» и «до» (обе включительно). В `F3` посчитайте, сколько заказов попадает в этот коридор. Границы берите из ячеек.',
    sheet: { cells: { A1: 'Заказ', B1: 'Сумма', E1: 'От', F1: 100, E2: 'До', F2: 200, E3: 'Заказов', A2: 1, B2: 99, A3: 2, B3: 100, A4: 3, B4: 150, A5: 4, B5: 200, A6: 5, B6: 201, A7: 6, A8: 7, B8: 100.5, A9: 8, B9: 50 }, cols: 6, rows: 10 },
    target: 'F3', solution: '=COUNTIFS(B2:B9,">="&F1,B2:B9,"<="&F2)',
    autoVariant: false,
    variants: [{ F1: 100, F2: 100, B5: 100, B8: 100 }, { F1: 150, F2: 200, B4: 150, B6: 200 }, { F1: 50, F2: 1000 }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Два условия на один и тот же столбец: нижняя и верхняя граница.',
      '`COUNTIFS` с парами `B2:B9, ">="&F1` и `B2:B9, "<="&F2`.',
      'Заготовка: `=COUNTIFS(B2:B9, ">="&F1, B2:B9, ___)`.'
    ],
    explain: '`=COUNTIFS(B2:B9,">="&F1,B2:B9,"<="&F2)`. Один диапазон можно использовать в нескольких парах. Обе границы включены; если «от» больше «до», условий не выполнит никто — `0`. Пустая ячейка не проходит числовое сравнение.'
  },
  {
    id: 'm7-t10', title: 'Средний чек региона', kind: 'formula', level: 3, module: 7, lesson: 'l07-averageif',
    prompt: 'В `A2:B9` — регион и сумма (бывают пустая сумма и текст). В `F1` — нужный регион. В `F2` выведите **среднюю** сумму заказов этого региона; если подходящих чисел нет, выведите текст `н/д`.',
    sheet: { cells: { A1: 'Регион', B1: 'Сумма', E1: 'Регион', F1: 'West', E2: 'Средний чек', A2: 'West', B2: 100, A3: 'North', B3: 50, A4: 'West', B4: 200, A5: 'East', B5: 30, A6: 'west', B6: 60, A7: 'West', A8: 'West', B8: 'нет', A9: 'South', B9: 10 }, cols: 6, rows: 10 },
    target: 'F2', solution: '=IFERROR(AVERAGEIF(A2:A9,F1,B2:B9),"н/д")',
    autoVariant: false,
    variants: [{ F1: 'South' }, { F1: 'Mars' }, { B2: null, B4: null, B6: null }, { F1: 'East', B5: 31 }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Среднее по условию, а на случай «ничего не нашли» нужна защита от ошибки.',
      '`AVERAGEIF(range, criteria, average_range)` вернёт `#DIV/0!`, когда подходящих чисел нет. Оберните в `IFERROR`.',
      'Заготовка: `=IFERROR(AVERAGEIF(A2:A9, F1, ___), "н/д")`.'
    ],
    explain: '`=IFERROR(AVERAGEIF(A2:A9,F1,B2:B9),"н/д")`. Пустая сумма и текст из среднего исключаются (а не считаются нулями). Если подходящих чисел нет вовсе, `AVERAGEIF` даёт `#DIV/0!`, который `IFERROR` заменяет на `н/д`.'
  },
  {
    id: 'm7-t11', title: 'Максимум с заданной даты', kind: 'formula', level: 3, module: 7, lesson: 'l07-dates',
    prompt: 'В `A2:A8` — даты заказов, в `B2:B8` — суммы. В `F1` — дата начала периода. В `F2` найдите **наибольшую** сумму среди заказов, сделанных в этот день или позже. Дату берите из `F1`.',
    sheet: { cells: { A1: 'Дата', B1: 'Сумма', E1: 'С даты', F1: 45665, E2: 'Максимум', A2: 45658, B2: 120, A3: 45660, B3: 340, A4: 45662, B4: 90, A5: 45665, B5: 340, A6: 45670, B6: 75, A7: 45672, B7: 200, A8: 45680, B8: 50 }, cols: 6, rows: 9 },
    target: 'F2', solution: '=MAXIFS(B2:B8,A2:A8,">="&F1)',
    autoVariant: false,
    variants: [{ F1: 45681 }, { F1: 45660, B3: 10, B5: 10, B7: 10 }, { F1: 45670, B6: -5, B7: -3, B8: -9 }, { F1: 45672, B7: 200, B8: 200 }],
    requireFormula: true, allow: null, forbid: [],
    hints: [
      'Нужен максимум, но только по строкам с подходящей датой.',
      '`MAXIFS(max_range, criteria_range, criteria)`; критерий — `">="&F1`.',
      'Заготовка: `=MAXIFS(B2:B8, A2:A8, ">="&___)`.'
    ],
    explain: '`=MAXIFS(B2:B8,A2:A8,">="&F1)`. Дата — число, поэтому оператор склеивается со ссылкой. Если подходящих строк нет, `MAXIFS` возвращает `0`; если все значения отрицательны, вернётся наибольшее из них, а не `0`.'
  },
  {
    id: 'm7-t12', title: 'Север за первый квартал (книга shop)', kind: 'excel', level: 3, module: 7, lesson: 'l07-dates',
    prompt: 'Откройте `datasets/shop.xlsx`, лист `Sales`. Посчитайте общую выручку (`Amount`, столбец `H`) региона `North` за **первый квартал 2025 года** (с 1 января по 31 марта включительно). Введите число с точностью до сотых.',
    workbook: 'shop',
    refFormula: '=SUMIFS(Sales!H2:H201,Sales!C2:C201,"North",Sales!B2:B201,">="&DATE(2025,1,1),Sales!B2:B201,"<"&DATE(2025,4,1))',
    tolerance: 0.01,
    hints: [
      'Три условия: регион и две границы по дате.',
      '`SUMIFS(H…, C…, "North", B…, ">="&DATE(2025,1,1), B…, "<"&DATE(2025,4,1))`.',
      'Верхнюю границу удобно брать как «строго меньше 1 апреля».'
    ],
    explain: 'Две границы по одному столбцу `Date` и условие по `Region` соединяются через «И» в одном `SUMIFS`. Верхняя граница «строго меньше 1 апреля» не зависит от длины месяца и времени в датах.'
  }
]);
