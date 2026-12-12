/* Задания модуля 11 «Сводные таблицы и диаграммы» (этап 10). id не переименовывать.
   excel — по datasets/shop (Sales A1:H201, даты 2025 — серийные числа); эталон считает движок (refFormula). */
(function () {
  const SALES8 = { A1: 'Region', B1: 'Amount', A2: 'North', B2: 120, A3: 'South', B3: 80, A4: 'North', B4: 50, A5: 'East', B5: 200, A6: 'South', B6: 95, A7: 'East', B7: 30, A8: 'West', B8: 60, A9: 'North', B9: 70 };
  const base = { kind: 'formula', autoVariant: false, requireFormula: true, allow: null, forbid: [], module: 11 };
  const ex = { kind: 'excel', workbook: 'shop', module: 11 };
  const D = 'Sales!B2:B201', R = 'Sales!C2:C201', A = 'Sales!H2:H201';

  App.tasks.addAll([
    Object.assign({}, ex, {
      id: 'm11-t01', title: 'Сводная: сумма по регионам', level: 1, lesson: 'l11-pivot-basics',
      prompt: 'Откройте `datasets/shop.xlsx`, лист `Sales`. Выделите любую ячейку данных и создайте {{Insert > PivotTable}} на новом листе: `Region` — в {{Rows}}, `Amount` — в {{Values}}. Какая сумма `Amount` у региона `North`? Округлите до одного знака после запятой.',
      refFormula: `=SUMIFS(${A},${R},"North")`, tolerance: 0.05,
      hints: ['Нужна сводная, где каждая строка — один регион.', 'Поле `Region` перетащите в Rows, `Amount` — в Values; по умолчанию для чисел это `Sum of Amount`.', 'Проверьте формулой: `=SUMIFS(Sales!H:H, Sales!C:C, "North")` — сводная считает то же самое.'],
      explain: 'Строка `North` в сводной равна `SUMIFS(Amount, Region, "North")`. Поле в Rows задаёт группы, поле в Values — агрегат. Общий итог по всем регионам — `6344.2`.'
    }),
    Object.assign({}, ex, {
      id: 'm11-t02', title: 'Количество заказов за март', level: 2, lesson: 'l11-pivot-group',
      prompt: 'В сводной по `Sales` поместите `Date` в {{Rows}} (при необходимости {{Group}} по {{Months}}), а `OrderID` — в {{Values}} с функцией {{Count}}. Сколько заказов оформлено в **марте 2025**? Ответ — целое число.',
      refFormula: `=COUNTIFS(${D},">="&DATE(2025,3,1),${D},"<"&DATE(2025,4,1))`, tolerance: 0.5,
      hints: ['Даты нужно сгруппировать по месяцам — иначе в сводной будет по строке на каждый день.', 'Правый клик по дате в сводной → Group → Months. Для `OrderID` выберите Summarize Values By → Count (числа по умолчанию суммируются!).', 'Проверка: `=COUNTIFS(Sales!B:B, ">="&DATE(2025,3,1), Sales!B:B, "<"&DATE(2025,4,1))`.'],
      explain: 'Количество считает функция `Count`, а не `Sum of OrderID` — сумма номеров заказов бессмысленна. Новые версии Excel группируют даты в сводной автоматически; если месяцев нет, группировку делают вручную. Месяц — полуоткрытый интервал: с 1 марта включительно до 1 апреля.'
    }),
    Object.assign({}, ex, {
      id: 'm11-t03', title: 'Средний заказ региона East', level: 2, lesson: 'l11-pivot-values',
      prompt: 'В сводной по `Sales` (`Region` в {{Rows}}) поместите `Amount` в {{Values}} и смените функцию на {{Average}} через {{Value Field Settings}}. Чему равен средний `Amount` заказа региона `East`? Округлите до двух знаков после запятой.',
      refFormula: `=AVERAGEIFS(${A},${R},"East")`, tolerance: 0.005,
      hints: ['По умолчанию сводная суммирует; нужно поменять агрегат.', 'Правый клик по полю в Values → Summarize Values By → Average (или Value Field Settings).', 'Проверка: `=AVERAGEIFS(Sales!H:H, Sales!C:C, "East")`.'],
      explain: '`Average of Amount` считает среднее по заказам региона, а не среднее от сумм по регионам. Это среднее внутри каждого региона. Пустые ячейки в расчёте не участвуют.'
    }),
    Object.assign({}, ex, {
      id: 'm11-t04', title: 'Максимальный заказ региона West', level: 2, lesson: 'l11-pivot-values',
      prompt: 'В сводной по `Sales` (`Region` в {{Rows}}) поместите `Amount` в {{Values}} с функцией {{Max}}. Какой самый крупный заказ у региона `West`? Округлите до одного знака после запятой.',
      refFormula: `=MAXIFS(${A},${R},"West")`, tolerance: 0.05,
      hints: ['Нужен не итог, а самое большое значение внутри группы.', 'Summarize Values By → Max.', 'Проверка: `=MAXIFS(Sales!H:H, Sales!C:C, "West")`.'],
      explain: '`Max of Amount` — максимум по каждому региону. Формульный аналог — `MAXIFS`. Сумма и максимум совпали бы только у региона с единственным заказом.'
    }),
    Object.assign({}, ex, {
      id: 'm11-t05', title: 'Доля региона East в общем итоге', level: 3, lesson: 'l11-pivot-values',
      prompt: 'В сводной по `Sales` (`Region` в {{Rows}}, `Amount` в {{Values}}) откройте {{Show Values As}} и выберите {{% of Grand Total}}. Какой процент у региона `East`? Ответ — число в процентах (не доля), округлите до двух знаков и введите без знака %, например `12.34`.',
      refFormula: `=SUMIFS(${A},${R},"East")/SUM(${A})*100`, tolerance: 0.05,
      hints: ['Доля региона = его сумма / общий итог.', 'Value Field Settings → Show Values As → % of Grand Total (на Mac — правый клик по значению → Show Values As).', 'Проверка: `=SUMIFS(Sales!H:H, Sales!C:C, "East") / SUM(Sales!H2:H201)`, умножьте на `100`.'],
      explain: 'Show Values As не меняет данные — только отображение: вместо суммы показывается её доля в общем итоге. У четырёх регионов проценты в сумме дают `100%`. Каждая доля — сумма региона, делённая на общий итог.'
    }),
    Object.assign({}, ex, {
      id: 'm11-t06', title: 'Running Total к концу марта', level: 3, lesson: 'l11-pivot-values',
      prompt: 'В сводной по `Sales` поместите `Date` в {{Rows}} (группировка {{Months}}), `Amount` — в {{Values}}. Откройте {{Show Values As}} → {{Running Total In}} (базовое поле — `Date` / `Months`). Какое значение стоит в строке за **март**? Округлите до одного знака после запятой.',
      refFormula: `=SUMIFS(${A},${D},"<"&DATE(2025,4,1))`, tolerance: 0.05,
      hints: ['Нарастающий итог — сумма всех месяцев с января по текущий включительно.', 'Show Values As → Running Total In; базовое поле — месяцы.', 'Проверка: `=SUMIFS(Sales!H:H, Sales!B:B, "<"&DATE(2025,4,1))`.'],
      explain: 'Running Total к марту = январь + февраль + март. Это накопительный итог. Значение зависит от порядка строк — не сортируйте месяцы по сумме, иначе накопление потеряет смысл.'
    }),
    Object.assign({}, ex, {
      id: 'm11-t07', title: 'Срез по West и Timeline на третий квартал', level: 3, lesson: 'l11-pivot-group', uiCheck: true,
      prompt: 'В сводной по `Sales` (`Amount` в {{Values}}) добавьте {{Slicer}} по `Region` — выберите `West` — и {{Timeline}} по `Date` на уровне {{Quarters}} — выберите **третий квартал 2025** (июль–сентябрь). Какая сумма `Amount` показана? Округлите до одного знака после запятой.',
      refFormula: `=SUMIFS(${A},${R},"West",${D},">="&DATE(2025,7,1),${D},"<"&DATE(2025,10,1))`, tolerance: 0.05,
      hints: ['Срез и временная шкала работают как два условия «И».', 'PivotTable Analyze → Insert Slicer (Region) и Insert Timeline (Date); у Timeline смените уровень на Quarters. На Mac вкладка и кнопки могут называться иначе.', 'Проверка: `=SUMIFS(Sales!H:H, Sales!C:C, "West", Sales!B:B, ">="&DATE(2025,7,1), Sales!B:B, "<"&DATE(2025,10,1))`.'],
      explain: 'Срез и Timeline — фильтры с кнопками: оба условия применяются сразу, поэтому в расчёт попадают только строки региона `West` за выбранный период. Из-за полуоткрытого интервала 1 октября в квартал не попадает.'
    }),
    Object.assign({}, ex, {
      id: 'm11-t08', title: 'Самый высокий столбец диаграммы по месяцам', level: 3, lesson: 'l11-charts',
      prompt: 'Постройте {{PivotChart}} (столбчатую {{Clustered Column}}): `Date` сгруппирован по {{Months}}, `Amount` — {{Values}}. Каково значение **самого высокого столбца** (месяц с наибольшей суммой)? Округлите до одного знака после запятой.',
      refFormula: `=MAX(SUMIFS(${A},${D},">="&DATE(2025,ROW(1:12),1),${D},"<"&DATE(2025,ROW(1:12)+1,1)))`, tolerance: 0.05,
      hints: ['Нужна сумма по каждому из двенадцати месяцев; ищем наибольшую.', 'Сводная по месяцам → Insert PivotChart → Clustered Column; значения видны в сводной (или включите Data Labels).', 'Проверка: `=MAX(SUMIFS(…))` по двенадцати месяцам; в сводной просто найдите максимум.'],
      explain: 'Столбцы диаграммы — те же числа, что в сводной по месяцам; PivotChart всегда привязана к сводной и меняется вместе с ней. Самый высокий столбец — месяц с наибольшей выручкой (май); февраль — самый низкий.'
    }),
    Object.assign({}, base, {
      id: 'm11-t09', title: 'Мини-сводная формулой: UNIQUE + SUMIFS', level: 2, lesson: 'l11-getpivotdata',
      prompt: 'В `A1:B9` — `Region`, `Amount`. В `F2` **одной формулой** выведите столбец сумм `Amount` для каждого региона — по одному числу на каждый уникальный регион, в порядке первого появления в данных. Протягивать ничего не нужно.',
      sheet: { cells: SALES8, rows: 12, cols: 8 }, spill: true, target: 'F2',
      solution: '=SUMIFS(B2:B9,A2:A9,UNIQUE(A2:A9))',
      variants: [{ A9: 'Oslo', B3: '' }, { A2: 'east', A5: 'EAST', B7: 'x' }, { A3: 'North', A6: 'North', A8: 'North' }],
      hints: ['Нужен список регионов без повторов и сумма для каждого.', '`UNIQUE` возвращает регионы; если передать его в `SUMIFS` как условие, суммы разольются на все группы.', '`=SUMIFS(B2:B9, A2:A9, ___(A2:A9))`'],
      explain: '`=SUMIFS(B2:B9, A2:A9, UNIQUE(A2:A9))` — сводная формулами: `UNIQUE` даёт группы, `SUMIFS` — агрегат по каждой. Результат — сумма по каждому региону. В отличие от сводной, она пересчитывается сама, без Refresh. `SUMIFS` пропускает текст в `Amount`, а умножение `(…)*B2:B9` на тексте даёт `#VALUE!` — поэтому для сумм по условию надёжнее `SUMIFS`.'
    }),
    Object.assign({}, base, {
      id: 'm11-t10', title: 'Заказы за месяц: диапазон дат', level: 2, lesson: 'l11-pivot-group',
      prompt: 'В `A1:B12` — `Date` и `Amount` (даты — серийные числа за 2024–2025 годы). В `E2` лежит дата **первого дня месяца**. В `F2` посчитайте количество заказов **за этот месяц того же года**. Функцию `MONTH` не используйте — решите через границы интервала (первое число этого и следующего месяца).',
      sheet: { cells: { A1: 'Date', B1: 'Amount', A2: 45660, B2: 100, A3: 45688, B3: 40, A4: 45689, B4: 75, A5: 45700, B5: 20, A6: 45716, B6: 60, A7: 45717, B7: 80, A8: 45730, B8: 35, A9: 45747, B9: 55, A10: 45748, B10: 90, A11: 45760, B11: 25, A12: 45330, B12: 15, E1: 'Месяц с', E2: 45689 }, rows: 14, cols: 6 },
      target: 'F2', solution: '=COUNTIFS(A2:A12,">="&E2,A2:A12,"<"&EDATE(E2,1))',
      variants: [{ E2: 45717 }, { E2: 45748 }, { E2: 45778 }, { E2: 45323 }, { A4: '', A5: 45689 }],
      forbid: ['MONTH'],
      hints: ['Нужен интервал: от первого дня месяца до первого дня следующего.', '`COUNTIFS` с двумя условиями на один диапазон дат; конец месяца — `EDATE(E2, 1)`.', '`=COUNTIFS(A2:A12, ">="&E2, A2:A12, "<"&___(E2, 1))`'],
      explain: 'Месяц как полуоткрытый интервал `>= начало` и `< начало следующего` работает для любого года и не зависит от времени суток. Группировка дат в сводной делает то же самое — по месяцам и годам вместе.'
    }),
    Object.assign({}, base, {
      id: 'm11-t11', title: '% от общего итога формулой', level: 2, lesson: 'l11-pivot-values',
      prompt: 'В `A1:B9` — `Region`, `Amount`. В `E2` указан регион. В `F2` посчитайте **долю** (число от `0` до `1`, не проценты) суммы этого региона в общей сумме `Amount`.',
      sheet: { cells: Object.assign({}, SALES8, { E1: 'Регион', E2: 'North' }), rows: 12, cols: 8 },
      target: 'F2', solution: '=SUMIFS(B2:B9,A2:A9,E2)/SUM(B2:B9)',
      variants: [{ E2: 'South' }, { E2: 'Oslo' }, { E2: 'East', B5: '', B7: 'x' }],
      hints: ['Доля = сумма региона / сумма всех.', '`SUMIFS` — для региона, `SUM` — для общего итога.', '`=SUMIFS(B2:B9, A2:A9, E2) / ___(B2:B9)`'],
      explain: 'Это то, что делает Show Values As → % of Grand Total: числитель — агрегат группы, знаменатель — общий итог. Для региона без данных получится `0`. Берите `SUMIFS`/`SUM`: они пропускают текст в `Amount`, а умножение массивов на тексте даёт `#VALUE!`.'
    }),
    Object.assign({}, base, {
      id: 'm11-t12', title: 'Кросс-таблица: регион × квартал', level: 3, lesson: 'l11-getpivotdata',
      prompt: 'В `A1:C13` — `Region`, `Quarter`, `Amount`. Регионы записаны в `E2:E3`, кварталы — в `F1:G1`. Одной формулой в `F2`, заполнив ею `F2:G3`, постройте кросс-таблицу сумм (Rows × Columns). Нужны смешанные ссылки: регион закрепите по столбцу, квартал — по строке.',
      sheet: { cells: { A1: 'Region', B1: 'Quarter', C1: 'Amount', A2: 'North', B2: 'Q1', C2: 120, A3: 'South', B3: 'Q1', C3: 80, A4: 'North', B4: 'Q2', C4: 50, A5: 'East', B5: 'Q1', C5: 200, A6: 'South', B6: 'Q2', C6: 95, A7: 'East', B7: 'Q2', C7: 30, A8: 'North', B8: 'Q1', C8: 60, A9: 'South', B9: 'Q2', C9: 70, A10: 'North', B10: 'Q2', C10: 45, A11: 'East', B11: 'Q1', C11: 15, A12: 'South', B12: 'Q1', C12: 25, A13: 'North', B13: 'Q3', C13: 500, E2: 'North', E3: 'South', F1: 'Q1', G1: 'Q2' }, rows: 14, cols: 8 },
      target: 'F2:G3', solution: '=SUMIFS($C$2:$C$13,$A$2:$A$13,$E2,$B$2:$B$13,F$1)',
      variants: [{ E3: 'East', G1: 'Q3' }, { E2: 'West', F1: 'Q4' }, { C3: '', C6: 'x' }],
      hints: ['В каждой клетке — сумма по двум условиям: регион из строки и квартал из столбца.', '`SUMIFS` с двумя парами условий; регион — `$E2`, квартал — `F$1`.', '`=SUMIFS($C$2:$C$13, $A$2:$A$13, $E2, $B$2:$B$13, ___)`'],
      explain: 'Rows × Columns сводной — это `SUMIFS` с двумя условиями, где заголовки берутся смешанными ссылками. Поэтому Excel умеет и обратное — GETPIVOTDATA достаёт такое число из готовой сводной.'
    }),
    {
      id: 'm11-t13', title: 'Какую диаграмму выбрать', kind: 'choice', level: 1, module: 11, lesson: 'l11-charts',
      prompt: 'Нужно показать, как менялась выручка по месяцам за год. Какой тип диаграммы подходит лучше всего?',
      options: ['Line (линия) или Column (столбцы) по месяцам', 'Pie (круговая) — по одному сектору на месяц', 'Scatter (точечная) с месяцами по обеим осям', 'Любой: тип диаграммы не влияет на восприятие'],
      answer: 0,
      hints: ['Время идёт по порядку, и важна динамика.', 'Круговая показывает доли целого, а не изменение во времени.', 'Линия и столбцы показывают порядок значений вдоль оси времени.'],
      explain: 'Динамику во времени показывают линия или столбцы. Круговая — только для долей целого и не для 12 секторов. Scatter — для связи двух числовых величин. Выбор типа — это выбор вопроса, на который отвечает график.'
    },
    {
      id: 'm11-t14', title: 'Какое поле куда положить', kind: 'choice', level: 2, module: 11, lesson: 'l11-pivot-basics',
      prompt: 'Нужна сводная: регионы — по строкам, годы — по столбцам, в ячейках — сумма `Amount`. Как разложить поля?',
      options: ['`Region` — Rows, `Year` — Columns, `Amount` — Values', '`Region` — Values, `Year` — Rows, `Amount` — Columns', '`Region` — Filters, `Year` — Values, `Amount` — Rows', '`Region` — Columns, `Year` — Rows, `Amount` — Filters'],
      answer: 0,
      hints: ['Rows — подписи слева, Columns — подписи сверху.', 'Values — то, что считаем; числовое поле почти всегда сюда.', 'Filters — условие отбора, оно не добавляет строк или столбцов.'],
      explain: 'Rows и Columns — группировки (кросс-таблица), Values — агрегат, Filters — отбор. Например, Region в Rows и Year в Columns дают сумму по каждой паре «регион — год», причём годы развёрнуты по горизонтали.'
    },
    {
      id: 'm11-t15', title: 'Что делает Show Values As', kind: 'multi', level: 2, module: 11, lesson: 'l11-pivot-values',
      prompt: 'Отметьте **все** верные утверждения про {{Show Values As}} в сводной.',
      options: ['Меняет только отображение: исходные данные не меняются', '{{% of Grand Total}} показывает долю значения в общем итоге', '{{Running Total In}} накапливает значения по базовому полю', 'Заменяет функцию `Sum` на `Average`', 'Значения на листе-источнике тоже превращаются в проценты'],
      answer: [0, 1, 2],
      hints: ['Смена агрегата делается в другом месте — Summarize Values By.', 'Show Values As — способ показа, а не способ подсчёта.', 'Источник данных сводная никогда не изменяет.'],
      explain: 'Show Values As пересчитывает уже посчитанное: доли, нарастающий итог, разницу с другим значением. Агрегат (`Sum`, `Average`) меняется в Summarize Values By, а источник остаётся как был.'
    },
    {
      id: 'm11-t16', title: 'Доля региона: что вернёт формула', kind: 'predict', level: 2, module: 11, lesson: 'l11-pivot-values',
      prompt: 'В `A1:B7` — `Region`, `Amount`. Что вернёт формула ниже? Введите число (доля, не проценты).',
      sheet: { cells: { A1: 'Region', B1: 'Amount', A2: 'North', B2: 100, A3: 'East', B3: 30, A4: 'South', B4: 120, A5: 'East', B5: 90, A6: 'North', B6: 60, A7: 'South', B7: 0 }, rows: 8, cols: 4 },
      formula: '=SUMIFS(B2:B7,A2:A7,"East")/SUM(B2:B7)',
      hints: ['Сначала сумма по `East`, затем сумма всех.', '`East`: `30 + 90`; всего: `100 + 30 + 120 + 90 + 60 + 0`.', 'Разделите числитель на знаменатель.'],
      explain: '`East` = `120`, итого `400`, `120 / 400 = 0.3` — в сводной это `30%` в режиме % of Grand Total.'
    }
  ]);
})();
