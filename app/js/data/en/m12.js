/* EN: module 12 "LET, LAMBDA and advanced formulas" - lessons and tasks. Stage 21 translation. */
App.i18n.content('en', {
  modules: {
    'm12-lambda': {
      title: 'LET, LAMBDA and advanced formulas',
      summary: 'Names inside a formula (LET), your own functions (LAMBDA), the helpers MAP, REDUCE, SCAN, BYROW, BYCOL, MAKEARRAY, grouping by formula with GROUPBY and PIVOTBY, and debugging complex formulas.'
    }
  },
  lessons: {
    'l12-let': {
      title: 'LET: names inside a formula',
      goal: 'Give intermediate results names with `LET`, so the formula is easier to read and does not recalculate the same thing twice.',
      body: [
        '## Why\nIn a long formula the same expression often repeats: `=IF(SUM(A2:A9)>1000, SUM(A2:A9)*0.9, SUM(A2:A9))`. It is hard to read, and when you edit it you can easily fix one place and forget the other. `LET` lets you **calculate a value once**, give it a name and use the name from then on. An analogy: you write "total = 2505" on a sticky note and put it on your monitor instead of recalculating it in your head every time.',
        '## How it works\n```excel\n=LET(name1, value1, [name2, value2, …], calculation)\n```\nThe arguments come in **"name, value" pairs**, and the **last** argument is the final calculation in which the names are available. So the total number of arguments is odd.\n```excel\n=LET(total, SUM(A2:A9), IF(total>1000, total*0.9, total))\n```\n`total` is the name, and `SUM(A2:A9)` is calculated once. The name lives only inside this formula: it does not exist in another cell (this differs from names from {{Name Manager}}, which are visible across the whole workbook).\n```sheet\n# Orders in A2:A9; the total in B2 - the sum 2505 is over 1000, so a 10% discount applies\nAmount | Total\n120 | [2254.5]\n80 | \n640 | \n310 | \n90 | \n520 | \n45 | \n700 | \n```\nAt work this is how discounts, taxes and bonuses are calculated: the threshold and the rate are visible right away instead of hidden among references.',
        '## The formula step by step\n```excel\n=LET(total, SUM(A2:A9), IF(total>1000, total*0.9, total))\n```\n1. Excel calculates `SUM(A2:A9)`: 120+80+640+310+90+520+45+700 = `2505` and remembers it under the name `total`.\n2. Next comes the last argument: `total>1000` is `2505>1000`, that is `TRUE`.\n3. The `total*0.9` branch is chosen: 2505·0.9 = `2254.5` - the result of the cell.\nIf the data changes, `SUM` is recalculated once, not three times.\n\n## Several names\nLater values can use earlier names:\n```excel\n=LET(\n  total, SUM(A2:A9),\n  rate, IF(total>1000, 0.9, 1),\n  total*rate)\n```\nLine breaks and indents in the {{Formula Bar}} are allowed: Alt+Enter (Windows) or Ctrl+Option+Return (Mac, check the shortcut) inserts a line break. This is how long formulas with `LET` are made readable.',
        '## A name can hold a range or an array\nThe value of a name does not have to be a number. A range keeps its "reference" nature:\n```excel\n=LET(r, A2:A9, ROWS(r))\n=LET(big, FILTER(A2:A9, A2:A9>500), IF(ROWS(big)>3, "many", "few"))\n```\nA speed bonus: `FILTER` in the second example runs once, even though `big` is mentioned in several places.',
        '## Scope and shadowing\nAn inner name **overrides** an outer one with the same name: `=LET(x, 1, LET(x, 2, x) + x)` gives `3` - in the inner `LET` `x` is 2, outside it is 1. This is called a [[closure|scope]]. A name must not look like a cell address (`A1`, `R1C1`) and must not start with a digit; letters, underscores and periods are fine.',
        '## Common mistakes\n- An even number of arguments (you forgot the final calculation): Excel will not accept the formula.\n- You used a name before declaring it: `=LET(rate, IF(total>1000, 0.9, 1), total, SUM(A2:A9), total*rate)` - in `rate` the name `total` does not exist yet, so instead of a number you get an error (`#NAME?`). Swap the pairs: `total` first, then `rate`.\n- The name looks like a cell address (`AB1`, `tax1`?): `tax1` is a valid reference to column TAX, so the name is rejected. Use `tax_1` or `rate`.\n- You expect a name from `LET` to be visible in another cell: no, it is local.'
      ].join('\n\n'),
      steps: [
        'Enter numbers in `A2:A9`: `120, 80, 640, 310, 90, 520, 45, 700`.',
        'First without `LET`: `=IF(SUM(A2:A9)>1000, SUM(A2:A9)*0.9, SUM(A2:A9))`.',
        'Rewrite it with `LET` and the name `total` and compare the result - it must match.',
        'Add a second name `rate` and see how the formula reads from top to bottom.',
        'Check shadowing: `=LET(x, 1, LET(x, 2, x) + x)` - expect `3`.'
      ]
    },
    'l12-lambda': {
      title: 'LAMBDA: your own function',
      goal: 'Create an anonymous function with `LAMBDA`, call it in place, understand `#CALC!` without a call, and use optional parameters with `ISOMITTED`.',
      body: [
        '## Why\nYou have a piece of logic that you want to apply many times with different inputs: "price with VAT", "sum without outliers". Copying a formula and editing references is a source of mistakes. `LAMBDA` turns a formula into a **function with parameters**. The other lessons of this module (`MAP`, `BYROW`, etc.) take exactly such a function as input. An analogy: a recipe on a card. It is not the dish, but the instructions - give it the ingredients (parameters) and you get the meal.\nAt work: you describe "price with VAT" once and apply it to any prices without copying the formula.',
        '## How it works\n```excel\n=LAMBDA([parameter1, parameter2, …], calculation)\n```\nEverything except the last argument is [[lambda-parameter|parameters]] (names of inputs). The last one is the calculation in which the parameters are available. `LAMBDA` by itself calculates nothing - it is a "recipe" value.',
        '## Calling in place\nRight after the closing parenthesis of `LAMBDA` you put a second pair of parentheses with arguments:\n```excel\n=LAMBDA(x, x*2)(5)\n=LAMBDA(price, rate, price*(1+rate))(100, 0.2)\n```\nThe first formula gives `10`, the second `120`. This is mostly needed for testing.\n```sheet\n# Calling in place: every B cell has the same function, the input is the price from A\nPrice | With VAT 20%\n100 | [=LAMBDA(p, p*1.2)(A2)]\n50 | [=LAMBDA(p, p*1.2)(A3)]\n```\nThe results are `120` and `60`. This is mostly needed for testing: in working formulas `LAMBDA` is almost always passed to a helper or stored in a name (next lesson).',
        '## The formula step by step\n```excel\n=LAMBDA(price, rate, price*(1+rate))(100, 0.2)\n```\n1. `LAMBDA(price, rate, …)` is a "recipe" with two inputs.\n2. The second pair of parentheses `(100, 0.2)` substitutes the arguments in order: `price` = 100, `rate` = 0.2.\n3. `price*(1+rate)` is calculated: 100·(1+0.2) = `120`.\n\n## #CALC! without a call\nIf you enter `=LAMBDA(x, x*2)` and **do not call it**, the cell shows `#CALC!`: the result is a function, not a value, and there is nothing to display. This is not a breakage but a signal: "add a call `(…)` or pass the function to a helper". The number of arguments in the call must match the number of parameters, otherwise `#VALUE!`.',
        '## Optional parameters and ISOMITTED\nA parameter in square brackets is optional: `[y]`. `ISOMITTED` helps you check whether it was passed:\n```excel\n=LAMBDA(x, [y], IF(ISOMITTED(y), x, x + y))(5)\n=LAMBDA(x, [y], IF(ISOMITTED(y), x, x + y))(5, 1)\n```\nThe first gives `5` (`y` is omitted), the second `6`. An omitted parameter equals an empty value (`LAMBDA(x, [y], x + y)(5)` gives `5`), so it is more reliable to check it explicitly with `ISOMITTED`.',
        '## LAMBDA and LET together\nA local name can also hold a function, and then you call it by name:\n```excel\n=LET(vat, LAMBDA(p, p*1.2), vat(100) + vat(50))\n```\nThe result is `180`. The function `vat` exists only inside this formula.',
        '## Common mistakes\n- You entered `LAMBDA` and forgot the call - `#CALC!`.\n- The number of arguments in the call is not equal to the number of parameters - `#VALUE!` (except omitted `[optional]` ones). For example, `=LAMBDA(price, rate, price*(1+rate))(100)` is missing `rate`, so instead of 100 or 120 you get an error.\n- You used an optional parameter without checking it with `ISOMITTED`.\n- You gave a parameter a name that looks like a reference (`A1`): not allowed.'
      ].join('\n\n'),
      steps: [
        'Enter `=LAMBDA(x, x*2)` - you will see `#CALC!`.',
        'Add the call: `=LAMBDA(x, x*2)(5)` - you get `10`.',
        'Make two parameters: `=LAMBDA(price, rate, price*(1+rate))(100, 0.2)`.',
        'Add an optional `[y]` and call it with one and with two arguments.',
        'Repeat with a local name: `=LET(vat, LAMBDA(p, p*1.2), vat(100) + vat(50))`.'
      ]
    },
    'l12-named-lambda': {
      title: 'Named LAMBDA and recursion',
      goal: 'Save a `LAMBDA` under a name in {{Name Manager}}, call it like an ordinary function and understand how recursion works.',
      body: [
        '## Why\nCalling in place is fine for testing. To use your function across the whole workbook (`=GROSS(100)`, `=Margin(B2, C2)`), you need to save it under a **name**. Then the formula in the cell becomes short, and the logic lives in one place. An analogy: a contact in your phone - you dial the name, not the whole number.',
        '## Steps in Excel\n1. Open {{Formulas > Name Manager}} (on Windows also Ctrl+F3) and click {{New…}}.\n2. In the {{Name}} field enter a name without spaces, for example `GROSS`. The name must not look like a cell address.\n3. In {{Scope}} leave {{Workbook}}, so the name is visible on all sheets.\n4. In {{Refers to}} enter the definition: `=LAMBDA(price, rate, price*(1+rate))`.\n5. In {{Comment}} briefly describe the parameters - the hint appears when you type.\n6. Click {{OK}} and in a cell enter `=GROSS(100, 0.2)` - you get `120`.\nOn Mac the window has the same name, but the path to it may differ ({{Formulas > Define Name}} opens the creation form, the list is via {{Name Manager}}); check on your version.',
        '## How it works\nA name is a "formula without a cell". Excel substitutes it when it sees `GROSS(…)`. The body of `LAMBDA` reads the cells you passed in the arguments **and** the cells the definition itself refers to - recalculation takes both cases into account. Hard-coded constants are better passed as a parameter: then the function can be reused.',
        '## The result in cells\n```sheet\n# The name GROSS is created in Name Manager; B2 and B3 have the same formula with different prices\nPrice | With VAT\n100 | [=GROSS(A2, 0.2)]\n50 | [=GROSS(A3, 0.2)]\n```\nYou get `120` and `60`. If you change the formula in {{Name Manager}} (for example, the default VAT rate), both cells update at once. At work this is how calculations used by the whole team are stored.\n\n## Recursion\n[[recursion|Recursion]] is when a function calls itself. A named `LAMBDA` can refer to its own name. The classic example is the factorial:\n```excel\nMyFact = LAMBDA(n, IF(n<=1, 1, n*MyFact(n-1)))\n```\nThe call `=MyFact(5)` gives `120`. How Excel calculates `MyFact(3)`:\n```excel\nMyFact(3) = 3 * MyFact(2)\nMyFact(2) = 2 * MyFact(1)\nMyFact(1) = 1          ← stop condition\n```\nOnce it reaches `1`, Excel "unwinds" the chain back: `MyFact(2)` = 2·1 = 2, `MyFact(3)` = 3·2 = `6`. Two rules: recursion must have a **stop condition** (`n<=1`), and each step must get closer to it. Without a condition Excel hits the limit on call depth and returns an error (it will not hang). The limit is finite - do not try to process thousands of items with recursion; for that there are `REDUCE`, `SCAN` and `MAP` (next lessons).',
        '## An editor for long functions\nLong definitions are inconvenient to write in the {{Refers to}} field. For this Microsoft released the add-in **Advanced Formula Environment** (it is now part of Excel Labs): a multi-line editor with highlighting, where `LAMBDA` names can be written like code and imported. You do not need it for this course; just know it exists.',
        '## Common mistakes\n- A name with a space or one that looks like a reference: Excel will not create it.\n- You forgot `=` before `LAMBDA` in {{Refers to}}: the definition becomes text, and `=GROSS(100, 0.2)` returns an error instead of 120.\n- A reference in the definition without `$` "shifts" like a relative one when called from another cell. For fixed cells use absolute references or pass them as parameters.\n- You forgot the stop condition in recursion - a depth error.\n- {{Scope}} is one sheet: on another sheet the name is not available.'
      ].join('\n\n'),
      steps: [
        'Open {{Formulas > Name Manager}} and create the name `GROSS` with the definition `=LAMBDA(price, rate, price*(1+rate))`.',
        'In a cell enter `=GROSS(100, 0.2)` - expect `120`; then try it with a range: `=GROSS(A2:A4, 0.2)`.',
        'Create `MyFact` with the definition `=LAMBDA(n, IF(n<=1, 1, n*MyFact(n-1)))` and call `=MyFact(5)`.',
        'Break the stop condition (for example, `n<=0` with negative numbers) and look at the error.'
      ]
    },
    'l12-map-reduce': {
      title: 'MAP, REDUCE, SCAN: walking through an array',
      goal: 'Apply your own function to every element (`MAP`), fold an array into one value (`REDUCE`) and get a running result (`SCAN`).',
      body: [
        '## Why\n`SUM`, `AVERAGE` and `MAX` have ready-made logic, but your own ("sum of squares", "running total", "join with commas") does not. The helpers take a [[lambda|LAMBDA]] and apply it to an array. This is how Excel replaces a `for` loop. An analogy for all three: a conveyor at the checkout - you take the items one by one and do something with each.',
        '## MAP: every element\n```excel\n=MAP(array1, [array2, …], lambda)\n```\n`lambda` receives one element from each array and returns a value; the result is an array of **the same shape**.\n```excel\n=MAP(A2:A9, LAMBDA(v, v*v))\n=MAP(A2:A9, B2:B9, LAMBDA(qty, price, qty*price))\n```\nThe first formula gives squares, the second "revenue by row". The number of `lambda` parameters must equal the number of arrays, otherwise `#VALUE!`. The result spills ([[spill]]).\n```sheet\n# MAP: one formula =MAP(A2:A5, LAMBDA(v, v*v)) in B2 spilled into four cells\nNumber | Square\n1 | [1]\n2 | [4]\n3 | [9]\n4 | [16]\n```\nAt work: recalculate every price by its own rule with one formula.',
        '## REDUCE: fold into one value\n```excel\n=REDUCE([initial_value], array, lambda)\n```\n`lambda(acc, v)` receives the [[accumulator|accumulator]] `acc` (what has been accumulated) and the next element `v` and **returns the new value of the accumulator**. The result of the last step is the answer.\n```excel\n=REDUCE(0, A2:A9, LAMBDA(acc, v, acc + v))\n=REDUCE(1, A2:A9, LAMBDA(acc, v, acc * v))\n=REDUCE("", A2:A9, LAMBDA(acc, v, acc & v & ";"))\n```\nA sum, a product and a join. The initial value is where `acc` starts (`0` for sums, `1` for products, `""` for text). If you do not set it, `acc` starts empty (more below).\n\n**How REDUCE goes step by step.** An analogy: a piggy bank. `acc` is what is already in the bank, `v` is the next coin. For `1, 2, 3, 4` and the formula `=REDUCE(0, A2:A5, LAMBDA(acc, v, acc + v))`:\n```sheet\n# REDUCE steps: each row is one call of lambda\nStep | acc (before) | v | acc + v (after)\n1 | 0 | 1 | 1\n2 | 1 | 2 | 3\n3 | 3 | 3 | 6\n4 | 6 | 4 | [10]\n```\nThe new value of `acc` is what `lambda` returned; it goes to the next step. The result `10` is the value after the last step.\nFor the product with the initial `1` the series of `acc` values is: `1, 2, 6, 24` (result `24`). For the join `REDUCE("", A2:A5, LAMBDA(acc, v, acc & v & ";"))`: `"1;"`, `"1;2;"`, `"1;2;3;"`, result `"1;2;3;4;"`. If you skip the initial value (`=REDUCE(, A2:A5, …)`), `acc` starts empty: `""` in a join, 0 in arithmetic. The first element is not "eaten" - it goes into `v` on the first step.',
        '## SCAN: a running result\n`SCAN` works like `REDUCE`, but returns **all** intermediate values of the accumulator - an array of the same shape.\n```excel\n=SCAN(0, A2:A9, LAMBDA(acc, v, acc + v))\n```\nA running total. For `1, 2, 3, 4` it gives `1, 3, 6, 10`: the series of `acc` from the table above, written out in full.\n```sheet\n# SCAN: one formula =SCAN(0, A2:A5, LAMBDA(acc, v, acc + v)) in B2\nNumber | Running total\n1 | [1]\n2 | [3]\n3 | [6]\n4 | [10]\n```\nAt work: sales accumulated since the start of the month, the account balance after every operation. Without `LAMBDA` the same is done with a formula with `$` and dragging, but `SCAN` does not need dragging and does not "break" when a row is inserted.',
        '## Choosing a helper\n- You need an array **of the same size**, the value in each position is independent - `MAP`.\n- You need **one** final value accumulated step by step - `REDUCE`.\n- You need a **series of accumulated** values - `SCAN`.\nA fold can be finished in `REDUCE`, and `SCAN` shows all the steps: if you are not sure, start with `SCAN` and look at the intermediate values.',
        '## Common mistakes\n- In `REDUCE` you forgot the initial value for text: without it `acc` starts empty (`""` in a join, 0 in arithmetic), not with the first element - the result differs from what you expected.\n- The number of `lambda` parameters is not equal to the number of arrays (`MAP`) or to two (`REDUCE`/`SCAN`): `#VALUE!`.\n- `lambda` in `REDUCE` returned an element instead of a new accumulated value: `=REDUCE(0, A2:A5, LAMBDA(acc, v, v))` gives `4` (the last element), not the sum `10`.\n- An error in one element of the array gets into the result: wrap with `IFERROR` inside `lambda`.\n- You expect `MAP` to return fewer rows than the input: the size is always the same (for selecting there is `FILTER`).'
      ].join('\n\n'),
      steps: [
        'In `A2:A5` enter `1, 2, 3, 4`.',
        'In `C2` enter `=MAP(A2:A5, LAMBDA(v, v*v))` - the squares spill down.',
        'In `E2` enter `=REDUCE(0, A2:A5, LAMBDA(acc, v, acc + v))` - you get `10`.',
        'In `G2` enter `=SCAN(0, A2:A5, LAMBDA(acc, v, acc + v))` and compare with `E2`: the last row of `SCAN` matches the result of `REDUCE`.',
        'Replace `+` with `*` in `REDUCE` and `SCAN` with an initial `1` - you get factorials.'
      ]
    },
    'l12-byrow': {
      title: 'BYROW, BYCOL, MAKEARRAY and the eta form',
      goal: 'Calculate a total for each row or column with your own function, build a table by formula and pass a ready-made function (`SUM`) instead of `LAMBDA`.',
      body: [
        '## Why\n`SUM(A2:C9)` adds up everything. But you need a total **for each row** - a column of eight numbers. Before, you got it by dragging a formula down. `BYROW` does the same with one formula, and `BYCOL` does it by columns. An analogy: a teacher calculates the sum of scores for each student (row) or for each subject (column).',
        '## BYROW and BYCOL\n```excel\n=BYROW(array, lambda(row))\n=BYCOL(array, lambda(column))\n```\n`lambda` receives a **whole row (column)** as an array and must return **one value**:\n```excel\n=BYROW(B2:D9, LAMBDA(r, SUM(r)))\n=BYCOL(B2:D9, LAMBDA(c, MAX(c)))\n```\nThe first formula is a column of sums by rows, the second is a row of maximums by columns. If `lambda` returned an **array** instead of one value, you get `#CALC!`: for a "table" result you need a different tool.\n```sheet\n# BYROW in E2 spilled to E2:E4; BYCOL in B5 spilled to B5:D5\nItem | Jan | Feb | Mar | Total\nTea | 1 | 2 | 3 | [6]\nCoffee | 4 | 5 | 6 | [15]\nSugar | 7 | 8 | 9 | [24]\nMaximum | [7] | [8] | [9] | \n```\nHow `BYROW` goes: `lambda` receives the row `{1, 2, 3}` and returns `SUM` = 6, then `{4, 5, 6}` → 15, then `{7, 8, 9}` → 24. At work: a total for each item or month without dragging a formula.',
        '## The eta form: a function instead of LAMBDA\nIf `lambda` simply calls one ready-made function, you can **skip wrapping** it. The [[eta-form|eta form]] is the name of the function without parentheses:\n```excel\n=BYROW(B2:D9, SUM)\n=BYCOL(B2:D9, MAX)\n```\nThis is the same as `LAMBDA(r, SUM(r))`, but shorter. It works with functions that need just one array argument (`SUM`, `MAX`, `MIN`, `AVERAGE`, `COUNT`, `COUNTA`). On its own, outside a helper, `=SUM` without parentheses is not a formula but `#NAME?`.',
        '## MAKEARRAY: an array by formula\n```excel\n=MAKEARRAY(rows, columns, lambda(r, c))\n```\nBuilds an array of the given size: for each position it calls `lambda` with the row number `r` and column number `c` (starting from 1).\n```excel\n=MAKEARRAY(9, 9, LAMBDA(r, c, r*c))\n```\nA 9×9 multiplication table with one formula. For 3×3 (`=MAKEARRAY(3, 3, LAMBDA(r, c, r*c))`) at the position "row 2, column 3" `lambda` receives `r` = 2, `c` = 3 and returns 6:\n```sheet\n# MAKEARRAY(3, 3, LAMBDA(r, c, r*c))\n1 | 2 | 3\n2 | 4 | [6]\n3 | 6 | 9\n``` Sizes below 1 give `#VALUE!`.',
        '## What to choose\n- A total for each row/column - `BYROW`/`BYCOL`.\n- Transforming each cell separately - `MAP` (previous lesson).\n- An array whose values depend on the **position** (row and column number) - `MAKEARRAY`.',
        '## Common mistakes\n- `lambda` in `BYROW` returned several values: `=BYROW(B2:D4, LAMBDA(r, r*2))` - for each row an array of three numbers would result, so the result is `#CALC!`. You need one number per row, for example `SUM(r*2)`.\n- You wrote `=BYROW(B2:D9, SUM())` or `SUM(r)` without `LAMBDA`: you need either `SUM` or `LAMBDA(r, SUM(r))`.\n- You confuse row numbers inside `MAKEARRAY` (from 1) with sheet rows.\n- You need a total only for cells that meet a condition, not for the whole row: filter inside `lambda`, for example `LAMBDA(r, SUM(FILTER(r, r>0, 0)))`.'
      ].join('\n\n'),
      steps: [
        'Enter numbers in `B2:D4`: `1, 2, 3 / 4, 5, 6 / 7, 8, 9`.',
        'In `F2` enter `=BYROW(B2:D4, LAMBDA(r, SUM(r)))` - three sums spill down: `6, 15, 24`.',
        'In `H2` enter the same in the eta form: `=BYROW(B2:D4, SUM)` - the result must match.',
        'In `B7` enter `=BYCOL(B2:D4, MAX)` - maximums by columns: `7, 8, 9`.',
        'In `B9` enter `=MAKEARRAY(5, 5, LAMBDA(r, c, r*c))` and compare with the multiplication table.'
      ]
    },
    'l12-groupby': {
      title: 'GROUPBY and PIVOTBY: grouping by formula',
      goal: 'Build a summary by one or two fields with the formula `GROUPBY` / `PIVOTBY`, set up totals and sorting, and understand how this differs from a PivotTable.',
      body: [
        '## Why\nThe PivotTable from module 11 is built with the mouse and needs {{Refresh}}. `GROUPBY` and `PIVOTBY` give the same result **by formula**: it recalculates by itself, and the summary can be nested in other formulas (`TAKE`, `SORTBY`). Both functions are new and exist only in Microsoft 365 (check availability in your version). An analogy: sort receipts into piles (by city) and add up the amounts in each pile.',
        '## GROUPBY\n```excel\n=GROUPBY(row_fields, values, function, [field_headers], [total_depth], [sort_order], [filter_array], [field_relationship])\n```\n- `row_fields` - a column (or several) to group by;\n- `values` - a column of numbers to aggregate;\n- `function` - how to aggregate: `SUM`, `AVERAGE`, `COUNT`, `MAX`, `MIN` (eta form) or your own `LAMBDA`;\n- `field_headers` - whether the data has a header row (`0` no, `1` yes without output, `3` yes with output; by default Excel guesses on its own);\n- `total_depth` - totals: `0` none, `1` grand total, `2` grand total and subtotals (by default Excel adds a grand total and, if there are several fields, subtotals);\n- `sort_order` - the number of the result column to sort by; negative means descending;\n- `filter_array` - `TRUE`/`FALSE` by rows for selecting before grouping.\nAn example for the data `A2:C9` (`City`, `Product`, `Amount`) without headers:\n```excel\n=GROUPBY(A2:A9, C2:C9, SUM, 0, 0)\n```\nThe sum of `Amount` by city, without a total row. By default the groups are sorted by the grouping values.\n```sheet\n# Data A2:C9 and the result of GROUPBY in E2 (formula =GROUPBY(A2:A9, C2:C9, SUM, 0, 0))\nCity | Product | Amount | | City | Sum\nMoscow | Tea | 100 | | Kazan | [500]\nMoscow | Coffee | 200 | | Moscow | [570]\nKazan | Tea | 50 | | | \nMoscow | Tea | 150 | | | \nKazan | Coffee | 300 | | | \nKazan | Tea | 70 | | | \nMoscow | Coffee | 120 | | | \nKazan | Coffee | 80 | | | \n```\nThe "Kazan" pile: 50+300+70+80 = 500; "Moscow": 100+200+150+120 = 570. The headers `City` and `Sum` on the right are shown for clarity - the formula with the second zero does not output them. At work: sales by city, expenses by category - and it recalculates by itself whenever the data changes.',
        '## Two fields and totals\n```excel\n=GROUPBY(A2:B9, C2:C9, SUM, 0, 2)\n```\nThe columns `City` and `Product` form a hierarchy; with `total_depth` `2` subtotals by city and a grand total are added. To sort by sum in descending order: `sort_order` equals `-3` (the third column of the result holds the values).',
        '## PIVOTBY\n```excel\n=PIVOTBY(row_fields, col_fields, values, function, [field_headers], [row_total_depth], [row_sort_order], [col_total_depth], [col_sort_order], [filter_array], [relative_to])\n```\nAdds a field for **columns** - you get a [[cross-tab|cross-tab]], like a field in {{Columns}} of a PivotTable:\n```excel\n=PIVOTBY(A2:A9, B2:B9, C2:C9, SUM, 0)\n```\nCities in rows, products in columns, the sum at the intersection (same data):\n```sheet\n# PIVOTBY: cities in rows, products in columns\n | Coffee | Tea\nKazan | [380] | [120]\nMoscow | [320] | [250]\n```\nKazan, Coffee: 300+80 = 380; Moscow, Tea: 100+150 = 250. A "Total" row and column with grand totals are added by Excel on its own by default. Totals for rows and columns are controlled by `row_total_depth` and `col_total_depth`.',
        '## Common mistakes\n- You included the header row in `values` or `row_fields` and did not set `field_headers`: Excel may take the first row for data or for a header - set it explicitly.\n- The heights of `row_fields` and `values` do not match: `=GROUPBY(A2:A9, C2:C8, SUM)` - eight cities and seven amounts, the result is `#VALUE!`.\n- `function` with parentheses (`SUM()`): you need the function as a value, `SUM` without parentheses, or a `LAMBDA`.\n- You expect `Refresh`: not needed, recalculation is automatic.\n- The result runs into non-empty cells: `#SPILL!`.'
      ].join('\n\n'),
      steps: [
        'Take the data `City`, `Product`, `Amount` in `A2:C9` (without headers inside the ranges).',
        'In `E2` enter `=GROUPBY(A2:A9, C2:C9, SUM, 0, 0)` - the sum by city.',
        'Replace the function with `AVERAGE` and `COUNT` and compare.',
        'Add a total: `total_depth` equals `1`; then sort in descending order, `sort_order` equals `-2`.',
        'Build a cross-tab: `=PIVOTBY(A2:A9, B2:B9, C2:C9, SUM, 0)` and compare with the PivotTable from module 11.'
      ]
    },
    'l12-debug': {
      title: 'Debugging complex formulas',
      goal: 'Find an error in a long formula: check the steps in {{Evaluate Formula}}, select a part and press F9, split the formula into `LET` names, look at the links via {{Trace Precedents}}.',
      body: [
        '## Why\nA formula with `LET`, `LAMBDA` and nested `IF` breaks silently: instead of an answer you get `#VALUE!` and it is unclear where. You look for the cause **step by step**, not by rereading. An analogy: the lights went out in your apartment - you check the fuse box, then the room, then the bulb, rather than replacing all the wiring. This lesson has four tools, from the fastest to the most visual.',
        '## F9: evaluate part of a formula\n1. Click the cell and in the {{Formula Bar}} select a **whole** subexpression (for example, `FILTER(A2:A9, A2:A9>300)`).\n2. Press F9 - the selection is replaced by its value. On Mac function keys may need Fn (F9 → Fn+F9).\n3. Look at the value and press Esc to **restore the formula**. If you press Enter, the substituted values stay in the formula forever!\nYou need to select a syntactically complete expression with its closing parenthesis.\nExample: in `=SUM(FILTER(A2:A9, A2:A9>300))` with the data `120, 80, 640, 310, 90, 520, 45, 700` we select `FILTER(A2:A9, A2:A9>300)` and press F9:\n```excel\n=SUM(FILTER(A2:A9, A2:A9>300))      before F9\n=SUM({640;310;520;700})             after F9\n```\nYou can see that four numbers were selected, and `SUM` will give 640+310+520+700 = `2170`. If you press Enter instead of Esc, `{640;310;520;700}` stays in the formula forever: it stops following the cells `A2:A9`.',
        '## Evaluate Formula: step by step\n{{Formulas > Evaluate Formula}} opens a window where the underlined part of the formula is evaluated with the {{Evaluate}} button step by step, and {{Step In}} goes into nested references. On Windows the tool has existed for a long time; on Mac it is not in every build - check. For functions with arrays and `LAMBDA` it is less useful: an intermediate array is shown in a compressed form.',
        '## Debugging with LET\nThe most reliable technique is to **move parts into names** and return them one by one instead of the result:\n```excel\n=LET(\n  big, FILTER(A2:A9, A2:A9>300),\n  total, SUM(big),\n  big)\n```\nIn the last line we put `big` instead of the total - we see the array itself. If you found the error at this step - fix it; if not - put back the name you need. A name in `LET` replaces an intermediate cell, only without clutter on the sheet. For the data above: `big` shows `640, 310, 520, 700`, and with `total` on the last line - `2170`.',
        '## Trace Precedents and Dependents\n{{Formulas > Trace Precedents}} draws arrows to the cells the formula **depends on**; {{Formulas > Trace Dependents}} draws them to the cells that **depend on** the selected one. {{Remove Arrows}} removes the arrows. On Windows there are Ctrl+[ (select precedents) and Ctrl+] (select dependents); on Mac check for similar shortcuts in your version.\nLimitations: the arrows do not see cells read by `INDIRECT`/`OFFSET` (the address is text), and for formulas with names and `LAMBDA` an arrow may lead to the name rather than to the cells.',
        '## Common mistakes\n- You pressed Enter instead of Esc after F9 - the formula is ruined: instead of `=SUM(FILTER(A2:A9, A2:A9>300))` the cell has `=SUM({640;310;520;700})`, and when the data changes the total `2170` no longer updates. Undo with Ctrl+Z / `⌘Z`, as long as you have not saved something else.\n- You selected part of a formula without the closing parenthesis: F9 gives an error.\n- You looked for the error "in the whole formula" instead of halving.\n- You trust trace arrows with `INDIRECT`: they will not show the real sources.'
      ].join('\n\n'),
      steps: [
        'Enter `=SUM(FILTER(A2:A9, A2:A9>300))` on the data from the first lesson.',
        'Select `FILTER(A2:A9, A2:A9>300)` in the formula bar, press F9 (on Mac - Fn+F9) and look at the array, then Esc.',
        'Open {{Formulas > Evaluate Formula}} and go through the formula step by step (if the command is in your version).',
        'Rewrite the formula with `LET` and put an intermediate name in the last position.',
        'Click {{Formulas > Trace Precedents}} and look at the arrows; remove them with {{Remove Arrows}}.'
      ]
    }
  },
  tasks: {
    'm12-t01': {
      title: 'LET: order total with a discount',
      prompt: 'In `A1:C5` are `Item`, `Qty`, `Price`. In `F2` calculate the total cost of the order (the sum of `Qty × Price` over all rows). If it is **at least `500`**, a 10% discount applies, otherwise there is no discount. The total must be calculated in the formula **once** - use {{LET}} (without `LET` the answer is not accepted).',
      hints: [
        'The same number (the total) is needed both in the check and in the result itself.',
        'Give the total a name: `LET(name, value, calculation)`; `SUMPRODUCT` multiplies the ranges and adds up.',
        '`=LET(s, SUMPRODUCT(B2:B5, C2:C5), IF(s>=___, s*___, s))`'
      ],
      explain: '`=LET(s, SUMPRODUCT(B2:B5, C2:C5), IF(s>=500, s*0.9, s))` calculates the total once and uses the name `s` twice - the formula is shorter and reads like "let `s` be the sum…". Exactly `500` already gets the discount (`>=`).'
    },
    'm12-t02': {
      title: 'LAMBDA in place: price with VAT',
      prompt: 'In `A1:C2` are `Item`, `Price`, `Rate` (the tax rate as a fraction, `0.2` = 20%). In `E2` calculate the price with tax `Price × (1 + Rate)`, **rounded to 2 decimals**, using a {{LAMBDA}} with two parameters called in place: `=LAMBDA(…)(arguments)`.',
      hints: [
        'You need a "mini function" with two inputs that is called right away.',
        'Right after `LAMBDA(p, r, body)` put another pair of parentheses with the arguments: `(B2, C2)`. Without them you get `#CALC!`.',
        '`=LAMBDA(p, r, ROUND(p*(1+r), ___))(___, ___)`'
      ],
      explain: 'The last argument of `LAMBDA` is the body, the earlier ones are parameters. The parentheses with arguments after it call the function in place. If you forget them, the cell shows `#CALC!`: the function is created but not called.'
    },
    'm12-t03': {
      title: 'Named LAMBDA: permutations',
      prompt: 'The workbook already has the name `MyFact` - a recursive {{LAMBDA}} that returns the factorial of a number (`MyFact(5)` = `120`). `A2` holds `n`, `B2` holds `k`. In `D2` calculate the number of permutations `n! / (n−k)!`, calling `MyFact` twice. You do not need to use other functions.',
      hints: [
        'A name from the workbook is called like an ordinary function.',
        'Permutations: the factorial of `n` divided by the factorial of the difference `n−k`.',
        '`=MyFact(A2) / MyFact(___ - ___)`'
      ],
      explain: '`MyFact` calls itself with `n−1` until `n` becomes `1` - this is recursion. `=MyFact(A2)/MyFact(A2-B2)`: for `7` and `3` you get `5040/24 = 210`. When `k = n` the denominator is `MyFact(0)`, and thanks to the condition `n<=1` it equals `1`.'
    },
    'm12-t04': {
      title: 'MAP: conversion by row',
      prompt: 'In `A1:C7` are `Item`, `Sold`, `Visits`. In `E2` with one formula output the conversion `Sold / Visits`, **rounded to 2 decimals**, for each row. If visits are `0` (or the cell is empty), that row must show the text `n/a`. Use {{MAP}}.',
      hints: [
        'You need to apply one rule to each pair of values from two columns.',
        '`MAP(array1, array2, LAMBDA(a, b, …))` calls `LAMBDA` for each pair; check for division by zero inside.',
        '`=MAP(B2:B7, C2:C7, LAMBDA(s, v, IF(v=___, "n/a", ROUND(s/v, 2))))`'
      ],
      explain: '`MAP` goes through the two columns in parallel, runs `LAMBDA` on each pair and collects the results into an array of the same shape. An empty cell in the comparison `v=0` behaves like `0`, so the row gets `n/a`.',
      strings: { 'н/д': 'n/a' }
    },
    'm12-t05': {
      forbidMessage: 'This one needs the `REDUCE` accumulator, not `SUM`.',
      title: 'REDUCE: sum of positives only',
      prompt: 'In `A1:A9` is `Delta`, below it are changes (plus and minus; cells may be empty). In `C2` calculate the sum of **positive values only** using {{REDUCE}} and an accumulator. You must not use `SUM`, `SUMIF`, `SUMIFS` and `SUMPRODUCT`.',
      hints: [
        'The result is built step by step: for each value we decide whether to add it.',
        '`REDUCE(initial, array, LAMBDA(acc, v, …))`: `acc` is what has been accumulated, `v` is the current value.',
        '`=REDUCE(0, A2:A9, LAMBDA(acc, v, IF(v>___, acc+v, ___)))`'
      ],
      explain: '`REDUCE` runs `LAMBDA(acc, v, …)` for each value: if `v>0`, it returns `acc+v`, otherwise it leaves `acc` unchanged. The starting `0` gives the answer `0` when there are no positives. This is the sum of only those values that are greater than zero.'
    },
    'm12-t06': {
      forbidMessage: 'Here the running total is built with `SCAN`.',
      title: 'SCAN: running total',
      prompt: 'In `A1:B8` are `Day`, `Sales`. In `D2` with one formula output the **running total** of sales: one number for each day (the first is the first day itself, the second is the sum of two days, etc.). Use {{SCAN}}; `SUM` and `SUMIF` will not do.',
      hints: [
        'You need not one result but an intermediate total at each step.',
        '`SCAN` is like `REDUCE`, only it returns all intermediate values of the accumulator.',
        '`=SCAN(___, B2:B8, LAMBDA(a, v, a + ___))`'
      ],
      explain: '`SCAN(0, B2:B8, LAMBDA(a, v, a+v))` returns an array of the same height: at each step `a` is the total of the previous step, `v` is the current sale. In a PivotTable the same is done by Running Total In.'
    },
    'm12-t07': {
      title: 'BYROW: range of a row',
      prompt: 'In `A1:D5` are `Shop` and three measurements `T1`, `T2`, `T3`. In `F2` with one formula output for each row the **range** - the difference between the largest and the smallest measurement. Use {{BYROW}}.',
      hints: [
        'The same action must be done on each row of the range.',
        '`BYROW(range, LAMBDA(r, …))` passes the whole row to `LAMBDA`; inside, calculate `MAX` and `MIN`.',
        '`=BYROW(B2:D5, LAMBDA(r, MAX(r) - ___(r)))`'
      ],
      explain: '`BYROW` calls `LAMBDA` for each row of `B2:D5` and collects one number per row - you get a column four rows tall. A row of identical measurements gives a range of `0`.'
    },
    'm12-t08': {
      title: 'BYCOL and the eta form: maximum by columns',
      prompt: 'In `A1:D5` are `Shop` and three measurements. In `F2` with one formula output the **maximum of each of the columns** `B:D` (one row of three numbers). Solve it with {{BYCOL}}, passing `MAX` **without parentheses** (the eta form); you do not need `LAMBDA`.',
      hints: [
        'Here the action repeats for each column.',
        '`BYCOL(range, function)`: if the function is ready-made and takes one argument, you can pass its name without `LAMBDA` and without parentheses.',
        '`=BYCOL(B2:D5, ___)`'
      ],
      explain: '`=BYCOL(B2:D5, MAX)` ≡ `=BYCOL(B2:D5, LAMBDA(c, MAX(c)))`: the function name without parentheses is passed as a value. The result is a row of three maximums, not a column, because `BYCOL` returns one value per column.'
    },
    'm12-t09': {
      forbidMessage: 'You need `MAKEARRAY` here.',
      title: 'MAKEARRAY: multiplication table',
      prompt: '`B1` holds the number of rows, `B2` the number of columns, `B3` a multiplier. In `D1` with one formula output a table of that size: the cell at the intersection of row `r` and column `c` holds `r × c × multiplier` (with a multiplier of `1` it is an ordinary multiplication table). Use {{MAKEARRAY}}; you do not need `SEQUENCE`.',
      hints: [
        'The size of the table is set by cells, and the values are calculated from the row and column number.',
        '`MAKEARRAY(rows, columns, LAMBDA(r, c, …))` calls `LAMBDA` with the row and column numbers.',
        '`=MAKEARRAY(B1, B2, LAMBDA(r, c, r * c * ___))`'
      ],
      explain: '`MAKEARRAY` does not read data - it builds an array of the given size, and each cell comes from `LAMBDA(r, c, …)`. The size is taken from `B1` and `B2`, the multiplier from `B3`, so the table changes along with them.',
      sheetText: { A1: 'Rows', A2: 'Columns', A3: 'Multiplier' }
    },
    'm12-t10': {
      title: 'GROUPBY: sum by region',
      prompt: 'In `A1:B9` are `Region`, `Amount`. In `D2` with one formula output a "region - sum of `Amount`" table, regions in alphabetical order (A to Z), **without a header row and without a total row**. Use {{GROUPBY}} with the function `SUM` without parentheses.',
      hints: [
        'This is a PivotTable in one formula.',
        '`GROUPBY(what_to_group, what_to_calculate, function, headers, totals)`: `0` in the fifth and sixth arguments turns off both the header and the totals.',
        '`=GROUPBY(A2:A9, B2:B9, ___, 0, 0)`'
      ],
      explain: '`GROUPBY(A2:A9, B2:B9, SUM, 0, 0)` is the sum of `Amount` for each region, sorted by region. By default `GROUPBY` adds a grand total, so `total_depth` is set to zero. The source data is taken without a header - `field_headers = 0`.'
    },
    'm12-t11': {
      title: 'PIVOTBY: region × product',
      prompt: 'In `A1:C9` are `Region`, `Product`, `Amount`. In `E2` with one formula build a summary table: regions are rows, products are columns, and inside is the sum of `Amount`; sorted alphabetically, **without field headers and without totals** (neither by rows nor by columns). Use {{PIVOTBY}}.',
      hints: [
        'You need a PivotTable, but by formula: rows, columns and values are three separate ranges.',
        '`PIVOTBY(rows, columns, values, function, headers, row_totals, row_sort, col_totals)`; zeros turn off the header and the totals.',
        '`=PIVOTBY(A2:A9, B2:B9, C2:C9, SUM, 0, 0, , 0)`'
      ],
      explain: '`PIVOTBY` is the formula analogue of a PivotTable: regions go into rows, products into columns, `SUM` adds up `Amount` at the intersections. By default totals are added, so `row_total_depth` and `col_total_depth` equal `0`. It updates immediately when the data changes - without {{Refresh}}.'
    },
    'm12-t12': {
      title: 'LAMBDA without a call',
      prompt: 'The formula `=LAMBDA(x, x*2)` is entered in a cell (without parentheses with an argument after it). What will the cell show?',
      options: [
        '`#CALC!` - the function is created but not called',
        '`0`',
        '`#NAME?` - there is no such function',
        'The text `x*2`'
      ],
      hints: [
        '`LAMBDA` describes a function but calculates nothing by itself.',
        'To get a number, the function must be called: `=LAMBDA(x, x*2)(5)`.',
        'The error is named like the situation itself: a function cannot be displayed as a value.'
      ],
      explain: 'Without a call the cell cannot show a "function" as a value, and Excel gives `#CALC!`. Add arguments in parentheses - `=LAMBDA(x, x*2)(5)` returns `10`.'
    },
    'm12-t13': {
      title: 'LET and LAMBDA: what is true',
      prompt: 'Select **all** true statements.',
      options: [
        'In `LET` the last argument is the calculation, and the earlier ones come in "name, value" pairs',
        'A name in `LET` is valid only inside this formula',
        'A name in `LET` can be called `A1`',
        'The value of a name in `LET` is recalculated every time the name is mentioned',
        'A named `LAMBDA` is called like an ordinary function: `=MyFunc(5)`'
      ],
      hints: [
        'Recall the syntax: `LET(name, value, …, calculation)`.',
        'A name like `A1` is a cell reference, so it cannot be used.',
        'The main benefit of `LET` is to calculate once and reuse.'
      ],
      explain: '`LET` names are local and calculated **once** - that is the gain in speed and readability. The name `A1` is forbidden: it looks like a reference. A named `LAMBDA` is called the same way as a built-in function.'
    },
    'm12-t14': {
      title: 'REDUCE: product of numbers',
      prompt: 'What will the formula below return? Enter a number.',
      hints: [
        'The accumulator starts at `1`.',
        'At each step the accumulator is multiplied by the next number.',
        '`1×2`, then `×3`, then `×4`.'
      ],
      explain: '`REDUCE` folds an array into one value: `1×2 = 2`, `2×3 = 6`, `6×4 = 24`. The starting value `1` is the neutral element of multiplication (for a sum you take `0`).'
    },
    'm12-t15': {
      title: 'Name Manager: a named LAMBDA with VAT',
      prompt: 'Open `datasets/shop.xlsx`. Via {{Formulas > Name Manager}} → {{New…}} create the name `WITHVAT` with the definition `=LAMBDA(x, x*1.2)`. On the `Sales` sheet in a free cell enter `=SUM(WITHVAT(H2:H201))`. What number do you get? Round to two decimal places.',
      hints: [
        'The name is created not in a cell but in the name manager.',
        'In the Refers to field you write the whole formula `=LAMBDA(x, x*1.2)`; then the name is called like a function, passing a range.',
        'A check without the name: `=SUM(Sales!H2:H201)*1.2`.'
      ],
      explain: '`WITHVAT(H2:H201)` applies the body `x*1.2` to the whole range at once and returns an array, and `SUM` adds it up: the result is `6344.2 × 1.2 = 7613.04`. The logic described once is now available across the whole workbook.'
    },
    'm12-t16': {
      title: 'Evaluate Formula: numerator of an average',
      prompt: 'In `datasets/shop.xlsx`, on the `Sales` sheet, enter in a free cell `=SUMIFS(H2:H201,C2:C201,"East")/COUNTIFS(C2:C201,"East")` and run {{Formulas > Evaluate Formula}}. Click {{Evaluate}} once: what number was substituted in place of `SUMIFS(…)` (the numerator)? Round to one decimal place.',
      hints: [
        'Evaluate Formula evaluates the underlined part of the formula step by step.',
        'The underlined part on the left is evaluated first - the sum of `Amount` for the East region.',
        'A check: `=SUMIFS(Sales!H2:H201, Sales!C2:C201, "East")`.'
      ],
      explain: 'The dialog underlines a fragment and substitutes its value: first `SUMIFS` turns into a number (the sum for East), then `COUNTIFS`, then the division. The same technique without the dialog is to select a fragment and press `F9` in the formula bar (then `Esc` to cancel the substitution).'
    }
  }
});
