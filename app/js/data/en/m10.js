/* EN: module 10 "Dynamic arrays" - lessons and tasks. Stage 21 translation. */
App.i18n.content('en', {
  modules: {
    'm10-dynamic': {
      title: 'Dynamic arrays',
      summary: 'A formula in one cell returns a whole list: spill, FILTER, SORT, UNIQUE, SEQUENCE and the functions that reshape an array.'
    }
  },
  lessons: {
    'l10-spill': {
      title: 'Spill and #SPILL!',
      goal: 'Understand how a formula "spills" its result into neighboring cells, read `#SPILL!`, use the `#` operator, and know what `@` means in older formulas.',
      body: [
        '## Why\nIn the past one formula gave one value, so a list of five results needed five formulas and a drag. In modern Excel a formula can return an **array** ([[dynamic-array|dynamic array]]) and it fills the cells it needs by itself. This is the foundation of the whole module. The functions in this module work in Microsoft 365 and Excel 2021+; Excel 2019 and older do not have them.',
        '## How it works\nType the formula `=A2:A4*B2:B4` in `D2` and press Enter. Instead of one number you get three: in `D2`, `D3` and `D4`. This is a [[spill|spill]]. The cell with the formula is the **anchor**; the other cells are the spill area ([[spill-range|spill range]]).\n- The formula is stored **only in the anchor**. Select `D3`: in the {{Formula Bar}} it is shown in **gray**, and you cannot edit it there. Only the anchor can be edited.\n- When a cell of the area is selected, Excel outlines the whole area with a thin blue border.\n- The size of the area adjusts by itself: if the source data changes, the area grows or shrinks.\n- A 1x1 result is an ordinary value, with no spill.\n```sheet\n# Before: only the formula in D2. After: D2:D4 is filled once you press Enter\nQty | Price | | Total\n10 | 2 | | [=A2:A4*B2:B4]\n20 | 3 | |\n30 | 4 | |\n```',
        '```sheet\n# After: there is one formula (in D2), and the values sit in three cells\nQty | Price | | Total\n10 | 2 | | [20]\n20 | 3 | | [60]\n30 | 4 | | [120]\n```\nAt work this is how you calculate the total for every order line with one formula and no dragging.',
        '## The formulas step by step\n```excel\n=A2:A4*B2:B4\n=SUM(A2:A4*B2:B4)\n```\nThe top formula spills into three cells. The bottom one gives **one** number: `SUM` takes the array of products and adds it up. It works without Ctrl+Shift+Enter, which older versions required.\nThe order: Excel takes three pairs (10 and 2, 20 and 3, 30 and 4), gets the array `{20; 60; 120}`, and `SUM` adds it up: 20+60+120 = 200.',
        '## The # operator\n`=SUM(D2#)` means "the whole spill area that starts in `D2`". The [[spill-operator|# operator]] goes after the anchor address. The size of the area may change: a reference with `#` adjusts, while `D2:D4` stays the same. If there is no spill in `D2`, you get `#REF!`. For the example above `=SUM(D2#)` gives 200.',
        '## #SPILL!\nIf something non-empty is in the way of the array, Excel cannot output it and the anchor shows `#SPILL!`. Typical causes:\n- the spill area contains a value, a formula or a space (even an invisible one);\n- the area overlaps an [[excel-table|Excel table]]: spill does not work inside tables;\n- the area does not fit on the sheet or overlaps another spill;\n- in Excel, also merged cells (the mini-sheet has none).\nThe fix: clear the blocking cells or move the formula. In Excel the cell with the error has an icon with the "Select Obstructing Cells" item, which shows what is in the way. After clearing, the spill works by itself.\n```sheet\n# D3 holds the letter x, so the spill has no room and D2 shows an error\nQty | Price | | Total\n10 | 2 | | [#SPILL!]\n20 | 3 | | x\n30 | 4 | |\n```',
        '## @ and old workbooks\nIn workbooks created before dynamic arrays, a formula that could return several values used to be cut down to one. This was called **implicit intersection** ([[implicit-intersection]]). The new Excel shows such places with the `@` symbol: `=@A2:A4`. Do not delete `@` blindly: with it the formula calculates the old way. For formulas you write yourself, `@` is not needed.',
        '## Common mistakes\n- Typing a value by hand under the formula and getting `#SPILL!`: first check that the space is free.\n- Trying to edit the gray formula in a cell of the area: edit it in the anchor.\n- Writing `D2:D4` instead of `D2#`: when the array grows, the reference will not pick up the new rows.\n- Expecting a spill inside a table: an array formula cannot go into a table, so put it outside the table.'
      ].join('\n\n'),
      steps: [
        'In `A2:A4` enter the numbers `10`, `20`, `30`, and in `B2:B4` enter `2`, `3`, `4`.',
        'In `D2` enter `=A2:A4*B2:B4` and you get three values. Select `D3` and look at the formula bar.',
        'In `F1` enter `=SUM(D2#)`, the sum of the whole spill area. Then in `G1` enter `=SUM(D2:D4)` and compare: while the size has not changed, the numbers are equal.',
        'Type a number into `D3` and look at `D2`: it now shows `#SPILL!`. Clear `D3` and the result comes back.'
      ]
    },
    'l10-filter': {
      title: 'FILTER: pick rows by a condition',
      goal: 'Pick rows by one or several conditions with `FILTER` and set a fallback result for the "nothing found" case.',
      body: [
        '## Why\nYou need all Berlin sales over 500 as a separate list that updates itself. Before, there was the AutoFilter (it hides rows in the source data) or copying. `FILTER` builds a new list with a formula and leaves the source data alone.',
        '## How it works\n```excel\n=FILTER(array, include, [if_empty])\n```\n- `array` is where to take the rows from (it can have several columns);\n- `include` is a column of `TRUE` and `FALSE` **of the same height**: `TRUE` means the row goes into the result;\n- `if_empty` is what to return if no row matched.\nAn example for the data `A2:C9` (`City`, `Product`, `Amount`):\n```excel\n=FILTER(A2:C9, C2:C9>500)\n```\nThe condition `C2:C9>500` itself gives an array of `TRUE`/`FALSE`, one per row. `FILTER` keeps the rows with `TRUE` and returns **all the columns** of `A2:C9`. The header is not included in `array`.',
        'We will use this data in the following lessons too: the header in `A1:C1`, the sales in `A2:C9`. Enter the formula in `E1`.\n```sheet\n# Data on the left, the result of =FILTER(A2:C9, C2:C9>500) from E1 on the right\nCity | Product | Amount | | [Paris] | [Coffee] | [700]\nBerlin | Tea | 300 | | [Berlin] | [Coffee] | [650]\nParis | Coffee | 700 | | [Berlin] | [Sugar] | [520]\nBerlin | Coffee | 650 | | [Paris] | [Coffee] | [900]\nParis | Tea | 450 | |\nBerlin | Sugar | 520 | |\nParis | Sugar | 200 | |\nBerlin | Tea | 480 | |\nParis | Coffee | 900 | |\n```\nOf the eight rows, four remain where `Amount` is greater than 500. At work this is how you output "big orders" or "overdue items" as a separate list that you do not have to build by hand.',
        '## Several conditions: `*` and `+`\nThe "AND/OR" functions are not used for arrays here, because `AND` and `OR` collapse everything into a single `TRUE`/`FALSE`. Instead you use arithmetic with Boolean values:\n```excel\n=FILTER(A2:C9, (A2:A9="Berlin")*(C2:C9>500))\n=FILTER(A2:C9, (A2:A9="Berlin")+(A2:A9="Paris"))\n```\n- `*` is **AND**: the product is 1 only if both conditions are `TRUE`;\n- `+` is **OR**: the sum is greater than 0 if at least one is `TRUE` (`FILTER` treats any number except 0 as true).\nThe parentheses around each condition are required.\nHow `*` works on the lesson data (rows 2-9):\n```excel\nA2:A9="Berlin"  → TRUE FALSE TRUE FALSE TRUE FALSE TRUE FALSE\nC2:C9>500       → FALSE TRUE TRUE FALSE TRUE FALSE FALSE TRUE\nproduct         →  0     0      1     0     1     0     0     0\n```\nThe ones are in rows 4 and 6: `Berlin Coffee 650` and `Berlin Sugar 520`.',
        '## If nothing was found\nAn empty `FILTER` result without the third argument is an error, `#CALC!` (in Excel it is exactly this one). Set a fallback value:\n```excel\n=FILTER(A2:C9, C2:C9>5000, "no sales")\n```\nThen the cell holds this text (one cell instead of an area).',
        '## FILTER inside other functions\n```excel\n=SUM(FILTER(C2:C9, A2:A9="Berlin"))\n=ROWS(FILTER(A2:C9, C2:C9>500))\n```\nFor the lesson data: `SUM(...)` for Berlin = 300+650+520+480 = 1950, and `ROWS(...)` for the threshold 500 = 4. The sum and the count by a condition work like `SUMIFS` and `COUNTIFS`, but the condition can be as complex as you like. Without `if_empty`, an empty result breaks such a formula with `#CALC!`; for `SUM` you can get around it with the fallback value `0`: `=SUM(FILTER(C2:C9, A2:A9="X", 0))`.',
        '## Common mistakes\n- A condition of a different height than `array`: `#VALUE!`. The ranges must have the same number of rows.\n- Forgotten parentheses: `A2:A9="Berlin"*C2:C9>500` is calculated in a different order and breaks.\n- `AND(...)` / `OR(...)` instead of `*` / `+`: you get a single value for all rows.\n- No `if_empty` while the data may not match: `#CALC!` out of nowhere.\n- A number stored as text is not equal to a number in a condition: convert the types first.'
      ].join('\n\n'),
      steps: [
        'Enter the data: `A1:C1` are `City`, `Product`, `Amount`; rows 2-9 hold eight sales for the cities Berlin and Paris.',
        'In `E1` enter `=FILTER(A2:C9, C2:C9>500)` and look at the size of the spill.',
        'Add a city condition with `*`, then replace it with `+` for two cities and compare the number of rows.',
        'Set a threshold that is not in the data and you will see `#CALC!`; add the third argument `"none"`.'
      ]
    },
    'l10-sort': {
      title: 'SORT and SORTBY: sorting with a formula',
      goal: 'Sort data with a formula by one or several keys without changing the source range.',
      body: [
        '## Why\nThe {{Data > Sort}} command from the previous module rearranges the rows **in the data itself**. The `SORT` formula gives you a sorted **copy**: the source stays as it was, and the result updates when the data changes.',
        '## SORT\n```excel\n=SORT(array, [sort_index], [sort_order], [by_col])\n```\n- `array` is what to sort;\n- `sort_index` is the number of the column to sort by (default `1`);\n- `sort_order` is `1` for ascending (the default) or `-1` for descending;\n- `by_col` is `TRUE` to sort columns from left to right (rare; the default is `FALSE`).\n```excel\n=SORT(A2:C9, 3, -1)\n```\nThe rows of `A2:C9` by the third column, from largest to smallest. The number is **inside `array`**, not the sheet column number.',
        '```sheet\n# The source data on the left (unchanged), the result of =SORT(A2:C9, 3, -1) from E1 on the right\nCity | Product | Amount | | [Paris] | [Coffee] | [900]\nBerlin | Tea | 300 | | [Paris] | [Coffee] | [700]\nParis | Coffee | 700 | | [Berlin] | [Coffee] | [650]\nBerlin | Coffee | 650 | | [Berlin] | [Sugar] | [520]\nParis | Tea | 450 | | [Berlin] | [Tea] | [480]\nBerlin | Sugar | 520 | | [Paris] | [Tea] | [450]\nParis | Sugar | 200 | | [Berlin] | [Tea] | [300]\nBerlin | Tea | 480 | | [Paris] | [Sugar] | [200]\nParis | Coffee | 900 | |\n```\nThe order: Excel takes 8 rows, looks at the 3rd column inside `array` (`Amount`), arranges the amounts from 900 to 200 and moves the rows as a whole. At work this is how you get a sales ranking without touching the export.',
        '## Several keys\nPass [[array-constant|array constants]]: `{…}` in curly braces, with items of one row separated by commas.\n```excel\n=SORT(A2:C9, {1,3}, {1,-1})\n```\nFirst by column 1 (city) ascending, and within one city by column 3 (amount) descending. The order of the keys is the order in the list.\n```sheet\n# The result of =SORT(A2:C9, {1,3}, {1,-1}): cities alphabetically, amounts descending within a city\nCity | Product | Amount\n[Berlin] | [Coffee] | [650]\n[Berlin] | [Sugar] | [520]\n[Berlin] | [Tea] | [480]\n[Berlin] | [Tea] | [300]\n[Paris] | [Coffee] | [900]\n[Paris] | [Coffee] | [700]\n[Paris] | [Tea] | [450]\n[Paris] | [Sugar] | [200]\n```',
        '## SORTBY\n```excel\n=SORTBY(array, by_array1, [sort_order1], [by_array2], [sort_order2], …)\n```\nIt sorts `array` by **another** range of the same height. It is handy when the key is not among the returned columns:\n```excel\n=SORTBY(A2:B9, C2:C9, -1)\n```\nIt returns the columns `A:B` ordered by `C`. Several keys: `=SORTBY(A2:B9, A2:A9, 1, C2:C9, -1)`, with the "key, order" pairs one after another.',
        '## How Excel orders values\nNumbers come before text, and text before logical values (`FALSE`, `TRUE`); text is compared **case-insensitively**. Errors and empty cells go to the end. The sort is **stable**: rows with an equal key stay in their original order, so a tie gives a predictable result.',
        '## Top N\n`SORT` is often combined with `TAKE` from the last lesson of the module: `=TAKE(SORT(A2:C9, 3, -1), 3)` gives the three largest sales.',
        '## Common mistakes\n- `sort_index` larger than the number of columns in `array`: `#VALUE!`.\n- In `SORTBY` the key has a different height than the array: `#VALUE!`.\n- Numbers stored as text sort as text (after the real numbers): convert the types.\n- Sorting with a formula and then editing the data by hand inside the spill area: that is `#SPILL!`.\n- Expecting `SORT` to "rearrange" the source data: it does not change it.'
      ].join('\n\n'),
      steps: [
        'Take the `City`, `Product`, `Amount` data from the previous lesson.',
        'Enter `=SORT(A2:C9, 3, -1)` and compare with the source: the source rows are in place.',
        'Sort by two keys: `=SORT(A2:C9, {1,3}, {1,-1})`.',
        'Output only `A:B`, ordered by `C`: `=SORTBY(A2:B9, C2:C9, -1)`.'
      ]
    },
    'l10-unique': {
      title: 'UNIQUE: unique values',
      goal: 'Get a list of unique values, count them, and build `SORT(UNIQUE(FILTER(…)))` chains.',
      body: [
        '## Why\nYou have a list of customers with repeats, and you need to know **which** customers there were and **how many**. The {{Data > Remove Duplicates}} command deletes rows in the data itself; `UNIQUE` builds a separate list with a formula.',
        '## How it works\n```excel\n=UNIQUE(array, [by_col], [exactly_once])\n```\n- `array` is the range; **whole rows** are compared (if there are several columns);\n- `by_col` is `TRUE` to compare columns (default `FALSE`);\n- `exactly_once` as `TRUE` keeps only the values that occur **exactly once** (default `FALSE`: all distinct values, one each).\n```excel\n=UNIQUE(A2:A10)\n=UNIQUE(A2:B20)\n=UNIQUE(A2:A10, , TRUE)\n```\nThe second formula returns the unique **pairs** of values. In the third, `by_col` is skipped: the empty place between the commas. Case is ignored (`Berlin` and `BERLIN` are one value), the order is by first occurrence, and the spelling comes from the first one.',
        '```sheet\n# The list with repeats on the left, C2 holds =UNIQUE(A2:A10), D2 holds =UNIQUE(A2:A10, , TRUE)\nCity | | All distinct | Exactly once\nBerlin | | [Berlin] | [Madrid]\nParis | | [Paris] | [Oslo]\nBerlin | | [Rome] | \nRome | | [Madrid] | \nparis | | [Oslo] | \nBerlin | |  | \nMadrid | |  | \nRome | |  | \nOslo | |  | \n```\nBerlin occurs three times, Paris and Rome twice (`paris` counts as the same), Madrid and Oslo once each. That is why there are five values on the left and two on the right. At work this is how you get a list of customers or regions from an export without cleaning by hand.',
        '## How many unique\n```excel\n=COUNTA(UNIQUE(A2:A10))\n=ROWS(UNIQUE(A2:A10))\n```\nFor the list above both formulas give 5. `UNIQUE` may include empty cells in the result as a separate value (shown as `0`), so if the column has gaps, filter first: `UNIQUE(FILTER(A2:A10, A2:A10<>""))`.',
        '## Chains\nFunctions nest: the result of the inner one is the argument of the outer one.\n```excel\n=SORT(UNIQUE(FILTER(A2:A10, C2:C10>500)))\n```\nRead it from the inside out: select the rows by a condition, take the unique ones, sort them. Before, this needed helper columns and a PivotTable.',
        '## Common mistakes\n- Confusing `exactly_once` with "remove duplicates": it drops the values that repeat **entirely**, so only the single ones remain.\n- An extra space in a value: `Berlin` and `Berlin ` are different (use `TRIM` first).\n- Data with empty cells: a `0` may appear in the list, and `COUNTA` counts one more entry.\n- Trying to output unique values into a table: spill does not work in a table.'
      ].join('\n\n'),
      steps: [
        'In `A2:A10` enter cities with repeats: `Berlin`, `Paris`, `Berlin`, `Rome`, `paris`, `Berlin`, `Madrid`, `Rome`, `Oslo`.',
        'In `C2` enter `=UNIQUE(A2:A10)`; notice that `paris` and `Paris` are merged.',
        'In `D2` enter `=UNIQUE(A2:A10, , TRUE)`: only the cities that occurred once remain.',
        'In `E2` count the unique ones: `=COUNTA(UNIQUE(A2:A10))`; then build `=SORT(UNIQUE(A2:A10))`.'
      ]
    },
    'l10-sequence': {
      title: 'SEQUENCE: numbers, dates, numbering',
      goal: 'Generate sequences and grids of numbers, and make numbering and calendar series without dragging.',
      body: [
        '## Why\nRow numbers, the numbers from 1 to 100, a list of dates for a month ahead: normally you type two numbers and drag. `SEQUENCE` does it with a formula, and the length of the series can depend on the data.',
        '## How it works\n```excel\n=SEQUENCE(rows, [columns], [start], [step])\n```\n- `rows` is the number of rows; `columns` is the number of columns (default `1`);\n- `start` is the first number (default `1`); `step` is the step (default `1`).\nIt fills **by rows**: left to right, then down.\n```excel\n=SEQUENCE(5)\n=SEQUENCE(3, 4)\n=SEQUENCE(5, 1, 10, 5)\n```\nThe first gives the numbers 1...5 in a column. The second is a 3x4 grid with the numbers 1...12. The third gives 10, 15, 20, 25, 30. The step can be negative or fractional.',
        '```sheet\n# The result of =SEQUENCE(3, 4): the numbers go by rows\n[1] | [2] | [3] | [4]\n[5] | [6] | [7] | [8]\n[9] | [10] | [11] | [12]\n```',
        '```sheet\n# The result of =SEQUENCE(5, 1, 10, 5): start at 10, step 5\n[10]\n[15]\n[20]\n[25]\n[30]\n```\nAt work this is how you number the rows of a report and fill template tables without dragging numbers.',
        '## Numbering\n`=SEQUENCE(ROWS(A2:A20))` gives as many numbers as there are rows in the data. If the source has more or fewer rows, the series adjusts, provided the formula uses a reference with `#` or a structured one (`ROWS(Sales[Item])`).',
        '## Calendar\nDates are numbers, so a series of dates is built by addition:\n```excel\n=DATE(2026,1,1)+SEQUENCE(31,1,0)\n=DATE(2026,1,1)+SEQUENCE(1,7,0)\n```\nThe first is 31 days in a row in a column, the second is a week in a row. You set the date format yourself: through {{Format Cells}} (`⌘1` / `Ctrl+1`) choose {{Date}}. Without a format the cells show numbers: `46023`, `46024`, `46025` are January 1, 2 and 3, 2026. For the start of each month: `=DATE(2026, SEQUENCE(12), 1)`.',
        '## Common mistakes\n- Expecting it to fill by columns: `SEQUENCE(3, 4)` goes by rows.\n- `rows` or `columns` equal to 0 or less: `#CALC!`.\n- The result is numbers but you need dates: set the {{Date}} format on the cells through {{Format Cells}}.\n- Not enough room to the right or below: `#SPILL!`.'
      ].join('\n\n'),
      steps: [
        'In `A1` enter `=SEQUENCE(5)`, then replace it with `=SEQUENCE(3, 4)` and look at the order of the numbers.',
        'Enter `=SEQUENCE(5, 1, 100, -10)` and you get numbers going down from 100.',
        'Enter `=DATE(2026,1,1)+SEQUENCE(7,1,0)` and set a date format on the cells.',
        'Add numbering for the data: `=SEQUENCE(ROWS(A2:A9))` next to the table from the previous lessons.'
      ]
    },
    'l10-shape': {
      title: 'Array shape: TAKE, VSTACK, TOCOL and others',
      goal: 'Pick columns and rows, take the start and end of a list, join arrays, unroll them into a column and a row, wrap a series into a grid, and pad an array.',
      body: [
        '## Why\n`FILTER`, `SORT` and `UNIQUE` decide **which rows** to return. The functions in this lesson change the **shape** of the result: they keep the columns you need, take the first N rows, and join lists. All of them accept and return arrays, so you nest them inside each other.',
        '## CHOOSECOLS and CHOOSEROWS\n```excel\n=CHOOSECOLS(A2:C9, 1, 3)\n=CHOOSEROWS(A2:C9, 1, -1)\n```\nThe first keeps columns 1 and 3 (you can change the order). The second keeps the first and last rows: **negative indexes count from the end** (`-1` is the last). An index of `0` or one out of range gives `#VALUE!`.',
        '## TAKE and DROP\n```excel\n=TAKE(A2:C9, 3)\n=TAKE(A2:C9, -3)\n=TAKE(A2:C9, 3, 2)\n=DROP(A2:C9, 1)\n```\n`TAKE(array, rows, [columns])` takes the first `rows` rows (a negative number takes the last ones) and, if given, the first `columns` columns. `DROP` is the opposite: it **throws away** rows/columns. `=DROP(A1:C9, 1)` removes the header row. Top 3: `=TAKE(SORT(A2:C9, 3, -1), 3)`.',
        '```sheet\n# The result of =TAKE(A2:C9, 3) on the data of the previous lessons: the first three rows (not the largest!)\n[Berlin] | [Tea] | [300]\n[Paris] | [Coffee] | [700]\n[Berlin] | [Coffee] | [650]\n```\nThe first rows are exactly the start of the list. To get "the largest", sort first, as in the top-3 formula.',
        '## VSTACK and HSTACK\n```excel\n=VSTACK(A2:B5, D2:E4)\n=HSTACK(A2:A5, C2:C5)\n```\n`VSTACK` puts arrays **one under another**, `HSTACK` puts them **side by side**. If the width (height) differs, the missing part is filled with `#N/A`. You can add a header: `=VSTACK({"City","Amount"}, A2:B5)`.',
        '```sheet\n# =VSTACK(A2:B3, D2:D3): a wide two-column list on the left, a narrow one-column list on the right\nBerlin | 300 | | Rome\nParis | 700 | | Oslo\n```',
        '```sheet\n# The result: the missing width is filled with #N/A\n[Berlin] | [300]\n[Paris] | [700]\n[Rome] | [#N/A]\n[Oslo] | [#N/A]\n```\nAt work this is how you merge exports for different months or branches into one list.',
        '## TOCOL, TOROW, WRAPROWS, WRAPCOLS, EXPAND\n- `TOCOL(array, [ignore], [scan_by_column])` turns the array into **one column**; `ignore`: `0` keep everything (the default), `1` skip blanks, `2` skip errors, `3` both. By default it scans by rows.\n- `TOROW(...)` is the same into **one row**.\n- `WRAPROWS(vector, wrap_count, [pad_with])` cuts a row or column into rows of `wrap_count` values; a shortfall is filled with `#N/A` or with `pad_with`. `WRAPCOLS` is the same but into columns.\n- `EXPAND(array, rows, [columns], [pad_with])` expands an array to the needed size; smaller than the original gives `#VALUE!`.\n```excel\n=TOCOL(A2:C4, 1)\n=WRAPROWS(A2:A10, 3)\n=EXPAND(A2:B3, 4, 3, 0)\n```',
        '```sheet\n# A 2x3 grid on the left, the result of =TOCOL(A1:C2) on the right: the values go by rows\n1 | 2 | 3 | | [1]\n4 | 5 | 6 | | [2]\n | | | | [3]\n | | | | [4]\n | | | | [5]\n | | | | [6]\n```\n`=WRAPROWS(TOCOL(A1:C2), 3)` will return it to a grid with three values per row. At work `TOCOL` unrolls a "wide" export into one column so you can then filter it or count the unique values.',
        '## What next\nThe `GROUPBY` and `PIVOTBY` functions (grouping with a formula) and everything that accepts your own function (`BYROW`, `LAMBDA`) are the topic of module 12.',
        '## Common mistakes\n- Taking `TAKE(A2:C9, 3)` and deciding it is a "top 3": without `SORT` it is simply the first three rows of the list.\n- `TAKE(…, 0)` and a `DROP` of the whole array give `#CALC!`: an empty array is impossible.\n- `VSTACK` of different widths gives `#N/A` in the tail: add `IFNA(…, "")` or align the ranges.\n- An index in `CHOOSECOLS` by the sheet column number instead of the position inside the array.\n- `EXPAND` with a size smaller than the original: `#VALUE!`.'
      ].join('\n\n'),
      steps: [
        'On the data `A2:C9` try `=CHOOSECOLS(A2:C9, 3, 1)` and `=CHOOSEROWS(A2:C9, -1)`.',
        'Output the three biggest sales: `=TAKE(SORT(A2:C9, 3, -1), 3)`, then remove the header with the `DROP` function.',
        'Join two lists: `=VSTACK(A2:B5, A6:B9)`; next to it, `=HSTACK(A2:A5, C2:C5)`.',
        'Unroll `A2:C4` into a column with `TOCOL`, then cut it back with `=WRAPROWS(TOCOL(A2:C4), 3)`.'
      ]
    }
  },
  tasks: {
    'm10-t01': {
      title: 'Spill: a total for every row',
      prompt: 'In `A1:C5` you have `Item`, `Qty`, `Price`. In **one** cell, `E2`, enter a formula that returns the cost (`Qty × Price`) for **all four** rows at once. You do not need to drag or fill anything: the result spills by itself.',
      hints: ['You need to multiply whole columns at once, not a single pair of cells.', 'An operation on two ranges of the same height gives an array, one number per row.', '`=B2:B5 * ___`'],
      explain: '`=B2:B5*C2:C5` multiplies the ranges row by row and returns four numbers: the formula sits only in `E2`, and `E3:E5` is the spill area. You cannot change values in it: only the anchor can be edited.'
    },
    'm10-t02': {
      title: 'What blocks a spill',
      prompt: 'The formula `=A2:A4*B2:B4` is entered in `D2` and occupies `D2:D4`. Then the number `5` is typed by hand into `D3`. What will `D2` show?',
      options: [
        '`#SPILL!`: the spill area is occupied, so the formula cannot output its result',
        'Three values, and `D3` keeps the typed `5`',
        'Only the first value, the rest are cut off',
        '`#VALUE!`: you cannot multiply ranges'
      ],
      hints: ['The formula must occupy `D2:D4`, but one cell is already non-empty.', 'Excel does not overwrite other values.', 'The error is named the same as the phenomenon: spill.'],
      explain: 'A non-empty cell in the way of the array gives `#SPILL!`. Clear `D3` and the spill comes back by itself. The error icon next to the anchor will tell you which cell is in the way.'
    },
    'm10-t03': {
      title: 'FILTER: big sales',
      prompt: 'In `A1:C9` you have `City`, `Product`, `Amount`. In `E2` enter a formula that returns **all columns** of the rows with `Amount` strictly greater than `500`. If there are no such rows, the cell must show the text `none`.',
      hints: ['You need to pick rows by a condition, not sort them.', '`FILTER(array, condition, if_empty)`: the condition is a column of `TRUE`/`FALSE` of the same height.', '`=FILTER(A2:C9, C2:C9>___, "___")`'],
      explain: '`=FILTER(A2:C9, C2:C9>500, "none")` returns the rows where the amount is greater than 500. Exactly `500` does not pass. The third argument is needed so that an empty result does not turn into `#CALC!`.',
      strings: { 'нет': 'none' }
    },
    'm10-t04': {
      title: 'FILTER: city AND amount',
      prompt: 'In `E2` output all columns of the rows where `City` is `Berlin` **and** `Amount` is strictly greater than `500`. If there are no such rows, show the text `none`.',
      hints: ['Both conditions must hold at the same time.', '"AND" for arrays is the multiplication of two conditions in parentheses; `AND` does not work.', '`=FILTER(A2:C9, (A2:A9="___")*(C2:C9>___), "none")`'],
      explain: '`*` gives `1` only if both conditions are `TRUE`, and that is "AND". `AND` would collapse everything into one value. The `=` comparison ignores case: `berlin` fits too.',
      strings: { 'нет': 'none' }
    },
    'm10-t05': {
      title: 'FILTER: Berlin OR Paris',
      prompt: 'In `E2` output all columns of the rows where `City` is `Berlin` **or** `Paris`. If there are no such rows, show the text `none`.',
      hints: ['A row fits if at least one of the two conditions holds.', '"OR" for arrays is the addition of conditions in parentheses.', '`=FILTER(A2:C9, (A2:A9="Berlin") + (A2:A9="___"), "none")`'],
      explain: '`+` gives a number greater than zero if at least one condition is `TRUE`; `FILTER` treats any non-zero number as true. `OR(…)` would return a single value for all rows.',
      strings: { 'нет': 'none' }
    },
    'm10-t06': {
      title: 'SORT: by amount, descending',
      prompt: 'In `E2` output all rows of `A2:C9` sorted by `Amount` **from largest to smallest**. For equal amounts the rows keep their original order.',
      hints: ['The result is a sorted copy, the source data does not change.', '`SORT(array, column_number, order)`; the number is counted inside the array, and "descending" is `-1`.', '`=SORT(A2:C9, ___, -1)`'],
      explain: '`=SORT(A2:C9, 3, -1)` sorts by the third column in descending order. The sort is stable: on a tie the original order of the rows is kept.'
    },
    'm10-t07': {
      title: 'SORT by two keys',
      prompt: 'In `E2` output all rows of `A2:C9`: first by `City` from A to Z, and within one city by `Amount` from largest to smallest.',
      hints: ['There are two keys, and their orders differ.', 'The column numbers and the orders are passed as lists in curly braces.', '`=SORT(A2:C9, {1,___}, {1,___})`'],
      explain: '`{1,3}` are the keys (columns 1 and 3), `{1,-1}` are the orders (ascending, descending). The keys apply in turn: first by `City` ascending, within a city by `Amount` descending. Text comparison ignores case.'
    },
    'm10-t08': {
      title: 'SORTBY: a key outside the result',
      prompt: 'In `E2` output only the columns `City` and `Product` (`A2:B9`), ordered by `Amount` (`C`) from largest to smallest. `Amount` itself is not part of the result.',
      hints: ['The sort key is a column that is not in the result.', '`SORTBY` sorts an array by another range of the same height.', '`=SORTBY(A2:B9, ___, -1)`'],
      explain: '`SORTBY(array, key, order)` takes the order from `C2:C9` and returns `A2:B9`. The key has the same height as the array, otherwise `#VALUE!`. Ties keep the original order.'
    },
    'm10-t09': {
      title: 'UNIQUE in a chain: customers with big orders',
      prompt: 'In `A1:B11` you have `Client`, `Amount`. In `D2` output the **unique** clients with `Amount` strictly greater than `500`, sorted from A to Z. If there are none, show the text `none`. Case of names is ignored: `ann` and `Ann` are one client.',
      hints: ['Three actions in order: select, remove repeats, sort.', 'Functions nest: the result of the inner one is the argument of the outer one.', '`=SORT(UNIQUE(FILTER(A2:A11, B2:B11>___, "none")))`'],
      explain: 'Read from the inside out: `FILTER` selected the rows, `UNIQUE` kept one entry per client (case does not matter, the spelling comes from the first occurrence), `SORT` ordered them. The fallback text `none` belongs to `FILTER`.',
      strings: { 'нет': 'none' }
    },
    'm10-t10': {
      title: 'SEQUENCE: numbering by the number of rows',
      prompt: 'In `A1:B11` you have clients and amounts; some rows may be empty. In `D2` output order numbers starting from the number in `F2`, **one for each filled client** in `A2:A11` (empty cells do not count).',
      hints: ['The length of the series depends on the number of filled cells.', '`SEQUENCE(rows, columns, start, step)`; `COUNTA` counts the non-empty ones.', '`=SEQUENCE(COUNTA(A2:A11), 1, ___)`: the start is in `F2`'],
      explain: '`COUNTA` counts the non-empty cells and sets the number of rows, and the third argument is the first number (taken from `F2`). When clients are added, the series grows by itself; without `start` the numbering would begin at `1`.'
    },
    'm10-t11': {
      title: 'TAKE and SORT: the three biggest sales',
      prompt: 'In `E2` output **three** rows (all columns of `A2:C9`) with the largest `Amount`, from largest to smallest. For equal amounts the rows keep their original order.',
      hints: ['First order, then keep the start of the list.', '`TAKE(array, n)` takes the first `n` rows; `SORT` goes inside.', '`=TAKE(SORT(A2:C9, 3, -1), ___)`'],
      explain: '`TAKE(SORT(…), 3)` takes the three rows with the largest `Amount`. `TAKE(…, 3)` takes rows from the top; a negative number would take the last ones.'
    },
    'm10-t12': {
      title: 'TOCOL: a grid into one column without blanks',
      prompt: 'In `A2:C4` there is a grid of numbers, and some cells are empty. In `E2` output all the numbers **in one column**, row by row (left to right, then down), **without empty cells**.',
      hints: ['You need to "unroll" the grid into a column and throw away the empty cells.', '`TOCOL(array, ignore)`; the scan goes by rows by default, and skipping blanks is `1`.', '`=TOCOL(A2:C4, ___)`'],
      explain: '`TOCOL(A2:C4, 1)` reads the grid by rows and skips empty cells. Zero is not an empty cell, so it stays. Without the second argument the column would also hold the empty values (as `0`).'
    },
    'm10-t13': {
      title: 'UNIQUE: values that occurred once',
      prompt: 'In `A1:A8` there are cities. What will the formula below return? Enter the array row by row: values separated by `;`, text in quotes, in curly braces, for example `{"a";"b"}`.',
      hints: ['The third argument keeps only the values with no repeats at all.', 'Case is ignored: `Rome` and `rome` are one value that occurred twice.', 'If a value occurred twice, it is not in the result at all.'],
      explain: '`exactly_once = TRUE` keeps only the values that occur **exactly once**. `Rome`/`rome`, `Paris` and `Oslo` occur twice and disappear; `Kiev` and `Lima` remain.'
    },
    'm10-t14': {
      title: 'WRAPROWS: cutting a column into rows',
      prompt: 'In `A1:A7` there are the numbers `10`, `20`, ..., `70`. What will the formula below return? Enter the array row by row: numbers separated by `,`, rows by `;`, in curly braces, for example `{1,2;3,4}`.',
      hints: ['The values are laid into rows of three, left to right.', 'Seven values for three columns: the last row is short by two.', 'The missing ones are filled by the third argument.'],
      explain: '`WRAPROWS(vector, 3, 0)` cuts the series into rows of three values: `{10,20,30;40,50,60;70,0,0}`. Without `0` the tail would be filled with `#N/A`.'
    },
    'm10-t15': {
      title: 'FILTER in Excel: West orders with a large quantity',
      prompt: 'Open `datasets/shop.xlsx`, sheet `Sales`. In a free cell enter a `FILTER` over all columns `A2:H201`: region `West` **and** `Qty` at least `8`. How many rows did the filter return? The answer is a whole number. (Requires Microsoft 365 / Excel 2021+.)',
      hints: ['Two conditions at once: region and quantity.', 'Join the conditions by multiplication, each in parentheses; "at least" is `>=`.', 'You can get the number of result rows by wrapping it in `ROWS(…)`.'],
      explain: '`=ROWS(FILTER(A2:H201, (C2:C201="West")*(F2:F201>=8)))`: `FILTER` builds the list, `ROWS` counts its rows. `COUNTIFS(C2:C201,"West",F2:F201,">=8")` gives the same, but `FILTER` also shows the rows themselves.'
    },
    'm10-t16': {
      title: 'UNIQUE in Excel: how many customers bought in East',
      prompt: 'Open `datasets/shop.xlsx`, sheet `Sales`. How many **different** customers (`CustomerID`) made at least one order in the region `East`? Solve it with one formula using `UNIQUE` and `FILTER`. The answer is a whole number.',
      hints: ['First select the orders of the region, then remove the repeated customers.', 'Functions nest: `FILTER` inside `UNIQUE`; you can count the result with `ROWS`.', '`=ROWS(UNIQUE(FILTER(D2:D201, C2:C201="___")))`'],
      explain: '`FILTER` keeps the `CustomerID` values of the East orders, `UNIQUE` removes repeats, `ROWS` counts the rows. The result is the number of unique customers in the East region.'
    }
  }
});
