/* EN: module 7 "Conditional aggregation" - lessons and tasks. Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm07-conditional': {
      title: 'Conditional aggregation',
      summary: 'SUMIF(S), COUNTIF(S), AVERAGEIF(S), MAXIFS/MINIFS: sums and counts by conditions; criteria with operators, wildcards, cell references and dates.'
    }
  },
  lessons: {
    'l07-sumif': {
      title: 'SUMIF: sum by one condition',
      goal: 'Add up only the rows that match a condition, and write a criterion with an operator and a cell reference.',
      body: [
        '## Why\n"How much did we sell in the North region?", "the total of all orders over 100". `SUM` adds everything, but we need only some of the rows. That is what `SUMIF` is for: it adds only the cells whose neighbors meet the condition.',
        '```sheet\n# Before: the sum of all sales, SUM(B2:B6) = 315\nRegion | Amount\nNorth | 100\nWest | 50\nNorth | 25\nSouth | 80\nWest | 60\n```',
        '```sheet\n# After: D2 contains =SUMIF(A2:A6, "North", B2:B6), the cell shows the result\nRegion | Amount | | North\nNorth | 100 | | [125]\nWest | 50 | |\nNorth | 25 | |\nSouth | 80 | |\nWest | 60 | |\n```',
        'This is how people answer "how much for this region, client, manager" at work: the data is the same, but there are many slices.',
        '## The formula step by step\n```excel\n=SUMIF(A2:A6, "North", B2:B6)\n```\nThree [[argument|arguments]]:\n1. `range` - the [[range|range]] we test (regions);\n2. `criteria` - the condition (`"North"`);\n3. `sum_range` - what we add up (amounts).\nExcel goes down `A2:A6`: `North` is in rows 2 and 4, so it takes `B2` and `B4` and adds them: `100+25` = 125. It is best to use ranges of the same size, "parallel" to each other: row to row (if `sum_range` is shorter or longer, `SUMIF` takes its top-left cell and the size from `range` - an easy mistake to miss).',
        'If you omit the third argument, the tested range itself is added: `=SUMIF(B2:B9, ">100")` is the sum of the values in column `B` that are greater than 100.',
        '## Criteria: how to write them\nA criterion is usually **text** that may contain an operator:\n- `"North"` or `"=North"` - equals (case does not matter: `north` matches too);\n- `">100"`, `">=100"`, `"<100"`, `"<=100"` - comparison;\n- `"<>North"` - "not equal".\nA plain number `100` without quotes means "equals 100". The operator always goes inside the quotes: `>100` without quotes is a syntax error.',
        '## A criterion from a cell\nA hard-coded `">100"` is awkward to change. If the threshold is in cell `F1`, join the operator and the value with `&`:\n```excel\n=SUMIF(B2:B9, ">"&F1)\n```\n`">"&F1` is the text `>100`, which Excel then parses as a criterion. If `F1` holds just a region name, no operator is needed: `=SUMIF(A2:A9, F1, B2:B9)` ("equals the cell value").',
        '## Common mistakes\n- `=SUMIF(A2:A9, North, B2:B9)` without quotes: Excel looks for a name `North` and returns `#NAME?`.\n- Ranges are not anchored (`A2:A9` instead of `$A$2:$A$9`) and "drift" when you fill down.\n- The criterion `"North"` will not find `Northwest` - equality is exact. For "starts with" you need wildcards (next lesson).\n- Numbers stored as text and extra spaces in the data: if a cell contains `North ` (with a trailing space), the criterion `"North"` will not find it - you get `0` instead of the expected 125, and there is no error.\n- Text and empty cells in `sum_range` are simply skipped - no error, but the total may be smaller than expected.'
      ].join('\n\n'),
      steps: [
        'In `A1:B6` enter the regions (North, West, North, South, West) and their amounts (100, 50, 25, and so on).',
        'In `D1` enter `=SUMIF(A2:A6, "North", B2:B6)` - you get the sum for North.',
        'In `D2` enter `=SUMIF(B2:B6, ">"&D3)`, and in `D3` the threshold `40`. Change the threshold and watch the result.',
        'Replace `"North"` with a reference to a cell holding the region name and check that the result is the same.'
      ]
    },
    'l07-sumifs': {
      title: 'SUMIFS: several conditions at once',
      goal: 'Add up by several conditions at once (AND), remember the order of arguments, and get "OR" by adding.',
      body: [
        '## Why\n"West sales with a quantity of 5 or more", "the total for a region in a month". One condition is no longer enough. `SUMIFS` accepts as many "range - criterion" pairs as you like.',
        '```sheet\n# Before: the data; E1 is what we want to know (West and Qty from 5)\nRegion | Amount | Qty\nWest | 50 | 5\nNorth | 100 | 3\nWest | 60 | 2\nWest | 40 | 8\nNorth | 25 | 6\n```',
        '```sheet\n# After: E2 contains =SUMIFS(B2:B6, A2:A6, "West", C2:C6, ">=5")\nRegion | Amount | Qty | | West and Qty>=5\nWest | 50 | 5 | | [90]\nNorth | 100 | 3 | |\nWest | 60 | 2 | |\nWest | 40 | 8 | |\nNorth | 25 | 6 | |\n```',
        'This is how people calculate "region sales for a month" or "revenue by product and channel" at work: the more conditions, the more precise the slice.',
        '## The formula step by step\n```excel\n=SUMIFS(B2:B6, A2:A6, "West", C2:C6, ">=5")\n```\nOrder of arguments: **first `sum_range`** (what we add up), then the pairs `criteria_range1, criteria1`, `criteria_range2, criteria2` and so on. A row goes into the sum only if **all** the conditions are met (logical AND). Here: row 2 is West and 5 >= 5, so we take 50; row 4 is West, but 2 < 5, so we skip it; row 5 is West and 8 >= 5, so we take 40; the total is `50+40` = 90.',
        '**Do not confuse it with `SUMIF`.** In `SUMIF` the sum range comes **last** (and is optional); in `SUMIFS` it comes **first** (and is required). That is why moving a formula from one function to the other is a common source of mistakes.',
        'All ranges in `SUMIFS` must be **the same size**, otherwise you get `#VALUE!`. You can set two conditions on the same column - that gives you "between": `=SUMIFS(B2:B9, B2:B9, ">=100", B2:B9, "<=200")`.',
        '## OR instead of AND\n`SUMIFS` can only do "AND". For "North **or** South" you add two results:\n```excel\n=SUMIF(A2:A9, "North", B2:B9) + SUMIF(A2:A9, "South", B2:B9)\n```\nAdding works when the conditions exclude each other (a region cannot be both North and South). If the conditions can be true at the same time, rows will be counted twice.',
        '## Common mistakes\n- The order is mixed up (a habit from `SUMIF`): `=SUMIFS(A2:A6, "West", B2:B6)` - the first argument is the text column, and `"West"` lands where a criteria range should be. Excel will not accept such a formula: a window with a message about a problem in the formula appears. The first argument of `SUMIFS` is always the sum range.\n- Ranges of different lengths (`A2:A9` and `C2:C10`): `#VALUE!`.\n- For "OR" you put two conditions on one column in `SUMIFS`: `"North"` and `"South"` cannot both be true - you get `0`.\n- An empty cell used as a criterion is usually treated as `0`, not as "any value": check it on your own data.'
      ].join('\n\n'),
      steps: [
        'Add a column `C` with quantities to the data from the previous lesson.',
        'In `E1` enter `=SUMIFS(B2:B6, A2:A6, "West", C2:C6, ">=5")`.',
        'Try entering `=SUMIFS(A2:A6, "West", B2:B6)` (the order as in `SUMIF`) and write down the exact text of the window: Excel will not accept the formula.',
        'In `E2` calculate "North or South" with two `SUMIF` functions added with `+`.'
      ],
    },
    'l07-countif': {
      title: 'COUNTIF(S) and the wildcards * ? ~',
      goal: 'Count rows by a condition, tell empty from non-empty cells, search text by a pattern, and find values "from - to".',
      body: [
        '## Why\n"How many orders are cancelled?", "how many products start with `Tea`", "how many amounts fall between 100 and 200". `COUNTIF` returns the **number** of cells that match a condition.',
        '```sheet\n# Data A1:A6 (the sixth cell is empty) and the results of the four formulas from the steps below\nTea Black | | [3]\ntea green | | [4]\nSteam | | [5]\nTeapot | | [4]\nCoffee | |\n| |\n```',
        'The results in order, in `C1:C4`: `=COUNTIF(A1:A6, "Tea*")` -> 3; `=COUNTIF(A1:A6, "*tea*")` -> 4; `=COUNTIF(A1:A6, "<>Coffee")` -> 5 (the empty `A6` is counted too); `=COUNTIFS(A1:A6, "<>Coffee", A1:A6, "<>")` -> 4. This is how people count orders by status, products by name, and records in a period at work.',
        '## The formula step by step\n```excel\n=COUNTIF(B2:B9, "Cancelled")\n=COUNTIFS(B2:B9, ">=100", B2:B9, "<=200")\n```\n`COUNTIF(range, criteria)` takes two arguments. `COUNTIFS` takes any number of "range - criterion" pairs; a row is counted only if all the conditions are met. The criteria are the same as in `SUMIF`: `"x"`, `">5"`, `"<>x"`, `">="&F1`. The second formula: first the amounts of at least 100 are selected, and from those the ones not above 200; it counts how many cells passed both conditions.',
        '## Empty and non-empty\n- `"="` - only truly empty cells;\n- `""` - empty cells **and** cells with a formula that returned empty text `""`;\n- `"<>"` - **non-empty** cells;\n- `"<>Cancelled"` - "not `Cancelled`", and **empty cells are included** too. If you need to exclude empty cells, add a second condition: `=COUNTIFS(B2:B9, "<>Cancelled", B2:B9, "<>")`.',
        '## Wildcards\nThree special characters work in text criteria:\n- `*` - any number of any characters (including none): `"Tea*"` - everything that starts with `Tea`; `"*tea*"` - contains `tea`;\n- `?` - exactly one any character: `"A-??"` - `A-` and two more characters;\n- `~` - cancels the special meaning of the next character: `"a~*c"` searches for the literal text `a*c`, and `"~?"` for a question mark.\nWildcards match **text**: `"*"` will not count numbers or empty cells. Case does not matter.',
        '## Numbers and text-numbers\n`COUNTIF` with the criterion `"5"` or `5` counts both the number `5` and the text `"5"`. But a comparison with an operator (`">=10"`) looks only at real numbers: the text-number `"15"` will not pass. This is the case where imported data is better converted to numbers first (module 1).',
        '## Common mistakes\n- You expected "contains" but wrote `"Tea"`: on the data above `=COUNTIF(A1:A6, "Tea")` gives `0` (there is no cell with exactly that text), and you need `"*Tea*"`.\n- You search for a literal asterisk or question mark and forgot `~`.\n- `COUNTIF` with long text (more than 255 characters) may return a wrong result or `#VALUE!` - a limitation of the function.\n- A criterion taken from a cell that contains `*` or `?` also works as a pattern.'
      ].join('\n\n'),
      steps: [
        'In `A1:A6` enter: `Tea Black`, `tea green`, `Steam`, `Teapot`, `Coffee`, and leave `A6` empty.',
        'In `C1` enter `=COUNTIF(A1:A6, "Tea*")` - you get `3`: case does not matter.',
        'In `C2` enter `=COUNTIF(A1:A6, "*tea*")` - `Steam` gets added.',
        'In `C3` enter `=COUNTIF(A1:A6, "<>Coffee")` - the empty cell is counted too. Add the condition `"<>"` to exclude it (`COUNTIFS`).'
      ]
    },
    'l07-averageif': {
      title: 'AVERAGEIF(S), MAXIFS and MINIFS',
      goal: 'Calculate the average, maximum and minimum by a condition, and understand what you get when no rows match.',
      body: [
        '## Why\n"The average check in the West region", "a client\'s largest order", "the minimum price in a category". The same ideas as `SUMIFS`, but a different aggregate.',
        '```sheet\n# The same data; D:E hold the results (region West, and in the last two rows East, which is not in the data)\nRegion | Amount | | Formula | Result\nNorth | 100 | | AVERAGEIF West | [55]\nWest | 50 | | MAXIFS West | [60]\nNorth | 25 | | MINIFS West | [50]\nSouth | 80 | | AVERAGEIF East | [#DIV/0!]\nWest | 60 | | MAXIFS East | [0]\n```',
        'At work: the average check by region, a manager\'s biggest deal, the minimum price in a category.',
        '## The formula step by step\n```excel\n=AVERAGEIF(A2:A9, "West", B2:B9)\n=AVERAGEIFS(B2:B9, A2:A9, "West", C2:C9, ">=5")\n=MAXIFS(B2:B9, A2:A9, "West")\n=MINIFS(B2:B9, A2:A9, "West")\n```\n`AVERAGEIF` works like `SUMIF` (range, criterion, average range - the last one, optional). `AVERAGEIFS`, `MAXIFS`, `MINIFS` work like `SUMIFS`: **the value range first**, then the "range - criterion" pairs. In the data above `West` is in the rows with amounts 50 and 60: the average is `(50+60)/2` = 55, the maximum is 60, the minimum is 50.',
        '`MAXIFS` and `MINIFS` appeared in Excel 2019 and are in Microsoft 365; older versions do not have them. Before that, "maximum by condition" was written as an array formula like `MAX(IF(…))`.',
        '## What if no rows match\n- `AVERAGEIF(S)` returns `#DIV/0!` - there is no average of zero numbers. It is usually wrapped: `=IFERROR(AVERAGEIF(…), "n/a")`.\n- `MAXIFS` and `MINIFS` return `0`. That is not an error, so `0` may be a "real" maximum or a sign of "found nothing"; you can tell them apart with `COUNTIFS` using the same conditions.\n- Empty cells and text in the value range are **skipped** when averaging: an empty amount is not treated as zero and does not pull the average down.',
        '## What about SUMPRODUCT?\nWhen a condition is too tricky for `SUMIFS`, you can write it with arrays:\n```excel\n=SUMPRODUCT((A2:A9="North")*(B2:B9>=100)*C2:C9)\n```\nThe comparison gives an array of `TRUE`/`FALSE`, multiplication turns it into `1`/`0`, and `SUMPRODUCT` adds up the products. Take the data from the `SUMIFS` lesson (region `A2:A6`, amount `B2:B6`, quantity `C2:C6`): `A2:A6="North"` gives `{0,1,0,0,1}`, `B2:B6>=100` gives `{0,1,0,0,0}`, the quantity is `{5,3,2,8,6}`. Multiplying position by position gives `{0,3,0,0,0}`, and the sum is 3. This is a universal but heavier way: it does not understand the wildcards `*` and `?`, and text in a multiplied range gives `#VALUE!`. For now use the `…IFS` functions, and we will come back to `SUMPRODUCT` when we reach arrays.',
        '## Common mistakes\n- A bare `AVERAGEIF` without `IFERROR` on an "empty" group - a column full of `#DIV/0!`.\n- Taking the `0` from `MAXIFS` as a result when in fact no rows were found.\n- Mixing up the argument order between `AVERAGEIF` and `AVERAGEIFS`.\n- Averaging zeros: if `B` holds `0` instead of empty cells, they **take part** in the average.'
      ].join('\n\n'),
      steps: [
        'Take the data from the previous lessons (region in `A`, amount in `B`).',
        'In `D1` enter `=AVERAGEIF(A2:A6, "West", B2:B6)`, in `D2` `=MAXIFS(B2:B6, A2:A6, "West")`, in `D3` `=MINIFS(B2:B6, A2:A6, "West")`.',
        'Replace `"West"` with a region that is not in the data and look at the results: `#DIV/0!` and two zeros.',
        'Wrap the average in `IFERROR(…, "n/a")`.'
      ]
    },
    'l07-dates': {
      title: 'Criteria with dates and references',
      goal: 'Build criteria on dates (`">="&DATE(…)`, `">="&F1`), set a "from - to" period, and apply it all to a table from the shop workbook.',
      body: [
        '## Why\n"Sales for the first quarter", "orders after March 1", "the maximum amount since the start of the month". A date in Excel is a number (module 6), and conditions on dates are the same numeric comparisons.',
        '## The formula step by step\nA date from cell `F1`:\n```excel\n=SUMIFS(B2:B9, A2:A9, ">="&F1)\n```\nA date built inside the formula:\n```excel\n=SUMIFS(B2:B9, A2:A9, ">="&DATE(2025, 1, 1))\n```\nThe `&` joins `">="` and the **serial number** of the date: the criterion is actually text like `>=45658`.\n```sheet\n# E1 holds the threshold date, E2 contains =SUMIFS(B2:B6, A2:A6, ">="&E1); the criterion becomes ">=45717"\nDate | Amount | | | 2025-03-01\n2025-01-10 | 100 | | | [190]\n2025-02-14 | 70 | | |\n2025-03-05 | 40 | | |\n2025-03-15 | 90 | | |\n2025-04-02 | 60 | | |\n```\nThree rows from March match: `40+90+60` = 190. That is why `DATE(…)` or a reference to a cell with a date is a reliable way; writing `">=01.01.2025"` depends on regional settings and may not work.',
        '## A "from - to" period\nTwo conditions on one date column; it is convenient to take the upper bound as "strictly less than the first day of the next month" - then you do not have to think about how many days the month has or whether the dates contain a time:\n```excel\n=SUMIFS(H2:H201, B2:B201, ">="&DATE(2025,1,1), B2:B201, "<"&DATE(2025,4,1))\n```\nThis is the whole first quarter of 2025: on the data above, a formula with the bounds 2025-01-01 and 2025-04-01 gives `100+70+40+90` = 300 (the April 2 entry is not included). Put the bounds in cells - then the same report recalculates for any period.',
        '## A criterion from a reference: summary\n- a cell with a name -> `F1` without quotes: `=SUMIF(A:A, F1, B:B)`;\n- comparison with a number or date from a cell -> `">"&F1`, `">="&F1`, `"<"&F1`;\n- a condition in two parts (operator and value in different cells) -> `E1&F1`;\n- a date from a function -> `">="&DATE(2025,1,1)` or `">"&TODAY()` (but we do not use `TODAY()` in auto-checked tasks).',
        '## Working in the shop workbook\nOpen `datasets/shop.xlsx`, the `Sales` sheet: columns `Date`, `Region`, `Qty`, `Price`, `Amount`. Typical questions: how much revenue for a region in a quarter, how many orders are above a threshold, the maximum order in a period. All of them are solved with `SUMIFS`/`COUNTIFS`/`MAXIFS`.',
        '## Common mistakes\n- A date in the table is stored as text - the comparison operator will not see it: instead of 190 the formula above returns `0`. Check the alignment and the format ({{Short Date}} or {{General}} in {{Home > Number}}).\n- You forgot `&` or the quotes: `">="F1` is a syntax error.\n- The upper bound `"<="&DATE(2025,3,31)` loses March 31 records that have a time (`45747.5`).\n- Date and amount ranges of different sizes (`B2:B201` and `H2:H200`) - `#VALUE!`.'
      ].join('\n\n'),
      steps: [
        'In `A1:B6` enter dates (as numbers or dates) and amounts; in `E1` the threshold date.',
        'In `E2` enter `=SUMIFS(B2:B6, A2:A6, ">="&E1)` and change the date in `E1`.',
        'Replace `E1` in the formula with `DATE(2025, 1, 15)` and check that the result is the same.',
        'If the date cells show numbers, select them and choose {{Short Date}} in {{Home > Number}}.'
      ]
    }
  },
  tasks: {
    'm7-t01': {
      title: 'Sum by region',
      prompt: 'In `A2:B9` there is a region and an order amount. In `E1` calculate the total of the orders for the region `North` (letter case does not matter, `Northwest` is a different region).',
      hints: [
        'You need the sum not of all rows, but only of those where the neighboring column says North.',
        '`SUMIF(range, criteria, sum_range)`: what we test, the condition, what we add up.',
        'Template: `=SUMIF(A2:A9, "North", ___)`.'
      ],
      explain: '`=SUMIF(A2:A9,"North",B2:B9)`. The criterion is exact equality, ignoring case: `north` is included in the sum, `Northwest` is not. The empty amount in `B8` is added as nothing. If no rows match, the result is `0`.',
      sheetText: { A1: 'Region', B1: 'Amount', D1: 'North total' }
    },
    'm7-t02': {
      title: 'Large sales above a threshold',
      prompt: 'In `B2:B8` there are sales (with an empty cell and some text). `F1` holds a threshold. In `F2` calculate the sum of **only** those sales that are strictly greater than the threshold. Take the threshold from `F1`, do not type it as a number.',
      hints: [
        'The condition is "greater than the value in a cell"; the operator and the cell have to be joined.',
        'The criterion is `">"&F1`; the third argument can be omitted if we add up the same range.',
        'Template: `=SUMIF(B2:B8, ">"&___)`.'
      ],
      explain: '`=SUMIF(B2:B8,">"&F1)`. Strictly greater: exactly 100 does not count. The operator is in quotes and the value is inserted with `&`, so changing the threshold in `F1` recalculates the answer. Text and the empty cell are skipped.',
      sheetText: { A1: 'Seller', B1: 'Sales', E1: 'Threshold', E2: 'Sum above threshold', A2: 'Amy', A3: 'Boris', A4: 'Vera', A5: 'Glen', A6: 'Dina', A7: 'Egor', A8: 'Jane' },
      strings: { 'н/д': 'n/a' }
    },
    'm7-t03': {
      title: 'Region and quantity: two conditions',
      prompt: 'In `A2:C9` there are the region, amount and quantity. In `F1` calculate the total of the orders for the region `West` where the quantity is **5 or more**.',
      hints: [
        'A row must match both conditions at once, and we add up the amount.',
        '`SUMIFS` starts with the sum range, then come the "range - criterion" pairs.',
        'Template: `=SUMIFS(B2:B9, A2:A9, "West", C2:C9, ___)`.'
      ],
      explain: '`=SUMIFS(B2:B9,A2:A9,"West",C2:C9,">=5")`. All the conditions are joined by logical AND. The bound is included (`>=`), and an empty quantity does not pass the condition `>=5`.',
      sheetText: { A1: 'Region', B1: 'Amount', C1: 'Qty', E1: 'Total' }
    },
    'm7-t04': {
      title: 'North or South',
      prompt: 'In `A2:B9` there are the region and amount. In `E1` calculate the total for the regions `North` **and** `South` together (`Northeast` is a different region).',
      hints: [
        'A row cannot be North and South at the same time, so the two "OR" conditions cannot be glued into one `SUMIFS`.',
        'Calculate the sums for each region separately and add them.',
        'Template: `=SUMIF(A2:A9, "North", B2:B9) + ___`.'
      ],
      explain: '`SUMIFS` joins conditions with "AND", so "OR" is built by adding two `SUMIF` functions. This is safe as long as the conditions do not overlap; otherwise rows would be counted twice.',
      sheetText: { A1: 'Region', B1: 'Amount', D1: 'North+South' }
    },
    'm7-t05': {
      title: 'Argument order in SUMIFS',
      prompt: 'In `A2:A9` there is the region, in `C2:C9` the amount. Which formula calculates the total for the region `West`?',
      options: ['`=SUMIFS(A2:A9, "West", C2:C9)`', '`=SUMIFS(C2:C9, "West", A2:A9)`', '`=SUMIFS(C2:C9, A2:A9, "West")`', '`=SUMIFS(A2:A9, C2:C9, "West")`'],
      hints: ['In `SUMIFS` the first argument is what we add up.', 'Then come the pairs "test range, criterion".', 'A criterion always goes right after its range.'],
      explain: 'Correct: `=SUMIFS(C2:C9, A2:A9, "West")` - first `sum_range`, then `criteria_range1`, `criteria1`. `SUMIF` has a different order: `SUMIF(A2:A9, "West", C2:C9)`.'
    },
    'm7-t06': {
      title: 'Everything except cancelled',
      prompt: 'In `B2:B9` there is the order status (sometimes empty). In `E1` count how many rows have a status that is **not** `Cancelled`. Rows with an empty status count too.',
      hints: [
        'You need to count by a "not equal" condition.',
        '`"<>Cancelled"` means "not `Cancelled`"; empty cells match it too.',
        'Template: `=COUNTIF(B2:B9, "<>___")`.'
      ],
      explain: '`=COUNTIF(B2:B9,"<>Cancelled")`. Case does not matter (`cancelled` is cancelled), and empty statuses are counted because empty is "not equal" to `Cancelled`. Remember this: empty cells fall into "not equal".',
      sheetText: { A1: 'Order', B1: 'Status', D1: 'Not cancelled' }
    },
    'm7-t07': {
      title: 'Tea by pattern',
      prompt: 'In `A2:A9` there are product names. In `D1` count how many names **start with** `Tea` (case does not matter; `Steam` and `Iced Tea` do not match). There are empty rows.',
      hints: [
        'You need a "starts with" pattern.',
        'The asterisk `*` stands for any number of any characters.',
        'Template: `=COUNTIF(A2:A9, "Tea___")`.'
      ],
      explain: '`=COUNTIF(A2:A9,"Tea*")`. The `*` after `Tea` means "anything after it", and `Tea` on its own matches too. `"*Tea*"` would find both `Steam` and `Iced Tea` - that is "contains", not "starts with".',
      sheetText: { A1: 'Product', C1: 'Tea' }
    },
    'm7-t08': {
      title: 'A literal asterisk',
      prompt: 'In `A1:A5` there is the text: `abc`, `a*c`, `axxc`, `ac`, `a?c`. What will the formula below return? Enter a number.',
      hints: ['A tilde `~` before a character turns off its special meaning.', '`a~*c` is literally `a`, `*`, `c`.', 'Exactly the one row with a real asterisk in the middle will be found.'],
      explain: '`~*` means "an ordinary asterisk", not a pattern, so only `a*c` matches. The answer is `1`. Without the tilde, `"a*c"` would match all five rows.'
    },
    'm7-t09': {
      title: 'Amount in a corridor: COUNTIFS',
      prompt: 'In `B2:B9` there are order amounts (one is empty), in `F1` and `F2` the "from" and "to" bounds (both inclusive). In `F3` count how many orders fall into this corridor. Take the bounds from the cells.',
      hints: [
        'Two conditions on the same column: a lower and an upper bound.',
        '`COUNTIFS` with the pairs `B2:B9, ">="&F1` and `B2:B9, "<="&F2`.',
        'Template: `=COUNTIFS(B2:B9, ">="&F1, B2:B9, ___)`.'
      ],
      explain: '`=COUNTIFS(B2:B9,">="&F1,B2:B9,"<="&F2)`. One range can be used in several pairs. Both bounds are included; if "from" is greater than "to", nobody meets the conditions - `0`. An empty cell does not pass a numeric comparison.',
      sheetText: { A1: 'Order', B1: 'Amount', E1: 'From', E2: 'To', E3: 'Orders' }
    },
    'm7-t10': {
      title: 'Average check of a region',
      prompt: 'In `A2:B9` there are the region and amount (an amount may be empty or text). `F1` holds the region you need. In `F2` output the **average** amount of the orders of this region; if there are no matching numbers, output the text `N/A`.',
      hints: [
        'An average by condition, and for the "found nothing" case you need protection from the error.',
        '`AVERAGEIF(range, criteria, average_range)` returns `#DIV/0!` when there are no matching numbers. Wrap it in `IFERROR`.',
        'Template: `=IFERROR(AVERAGEIF(A2:A9, F1, ___), "n/a")`.'
      ],
      explain: '`=IFERROR(AVERAGEIF(A2:A9,F1,B2:B9),"n/a")`. An empty amount and text are excluded from the average (not treated as zeros). If there are no matching numbers at all, `AVERAGEIF` gives `#DIV/0!`, which `IFERROR` replaces with `N/A`.',
      sheetText: { A1: 'Region', B1: 'Amount', E1: 'Region', E2: 'Average check' },
      strings: { 'н/д': 'n/a', 'нет': 'none' }
    },
    'm7-t11': {
      title: 'Maximum from a given date',
      prompt: 'In `A2:A8` there are order dates, in `B2:B8` the amounts. `F1` holds the start date of the period. In `F2` find the **largest** amount among the orders made on that day or later. Take the date from `F1`.',
      hints: [
        'You need a maximum, but only over the rows with a suitable date.',
        '`MAXIFS(max_range, criteria_range, criteria)`; the criterion is `">="&F1`.',
        'Template: `=MAXIFS(B2:B8, A2:A8, ">="&___)`.'
      ],
      explain: '`=MAXIFS(B2:B8,A2:A8,">="&F1)`. A date is a number, so the operator is joined with a reference. If no rows match, `MAXIFS` returns `0`; if all the values are negative, the largest of them is returned, not `0`.',
      sheetText: { A1: 'Date', B1: 'Amount', E1: 'From date', E2: 'Maximum' }
    },
    'm7-t12': {
      title: 'North for the first quarter (shop workbook)',
      prompt: 'Open `datasets/shop.xlsx`, the `Sales` sheet. Calculate the total revenue (`Amount`, column `H`) of the region `North` for the **first quarter of 2025** (from January 1 to March 31 inclusive). Enter the number rounded to 2 decimal places.',
      hints: [
        'Three conditions: the region and two date bounds.',
        '`SUMIFS(H…, C…, "North", B…, ">="&DATE(2025,1,1), B…, "<"&DATE(2025,4,1))`.',
        'It is convenient to take the upper bound as "strictly less than April 1".'
      ],
      explain: 'Two bounds on the `Date` column and a condition on `Region` are joined by "AND" in one `SUMIFS`. The upper bound "strictly less than April 1" does not depend on the month length or on a time in the dates.'
    }
  }
});
