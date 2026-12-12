/* EN: module 3 "Basic functions" - lessons and tasks. Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm03-functions': {
      title: 'Basic functions',
      summary: 'SUM, AVERAGE, MIN/MAX, COUNT/COUNTA/COUNTBLANK, ROUND/ROUNDUP/ROUNDDOWN, AutoSum and Insert Function.'
    }
  },
  lessons: {
    'l03-sum': {
      title: 'SUM: adding numbers and ranges',
      goal: 'Add numbers with the `SUM` function and understand what it does with empty cells and text.',
      body: [
        '## Why\nHow many orders in total this week? What is the revenue for the quarter? Adding cells with `+` is slow and fragile: `=B2+B3+B4+B5+B6` has to be rewritten every time a new row appears. That is what the [[function|function]] `SUM` is for.',
        '## How it works\n```excel\n=SUM(B2:B6)\n=SUM(B2:B6, D2:D6)\n=SUM(B2:B6, 100)\n```\nInside the parentheses are the [[argument|arguments]], separated by commas. An argument can be a [[range|range]] (`B2:B6`), a single cell or a number. Everything you pass in is added up.',
        '```sheet\n# B7 contains =SUM(B2:B6): the empty cell and the text are skipped\nDay | Orders\nMon | 12\nTue | 8\nWed |\nThu | 20 (as text)\nFri | 5\nTotal | [25]\n```',
        'At work this is how you total a week, a warehouse or an estimate: add a row to the range and the total updates.',
        '## A formula step by step\n`=SUM(B2:B6, 100)`:\n- Excel takes the first argument and picks only the numbers from the range: `12`, `8`, `5` (the empty `B4` and the text in `B5` drop out).\n- It adds them: `12+8+5` = 25.\n- It adds the second argument: `25+100` = 125.',
        'An important rule: from a **range**, `SUM` takes only real numbers. Empty cells and text (including a "text number" like `\'20`, aligned to the left) are skipped silently, with no error. If you do need a number stored as text, first turn it into a real number (that is a topic from module 1).',
        '## Common mistakes\n- The range does not reach the last row: after you add data, the total "does not see" the new row.\n- The total cell ends up inside its own range (`=SUM(B2:B7)` in `B7`) - that is a circular reference.\n- Some numbers are stored as text: the total is smaller than you expected, and there is no error. In the example above Thursday is stored as text, so instead of the expected `45` you get `25`.'
      ].join('\n\n'),
      steps: [
        'Type five numbers into column `B`.',
        'In the cell below them type `=SUM(` and select the range with the mouse - Excel fills in the addresses for you.',
        'Close the parenthesis and press {{Enter}}.',
        'Change one of the numbers and check that the total recalculates by itself.'
      ]
    },
    'l03-autosum': {
      title: 'AutoSum and Insert Function: functions without typing',
      goal: 'Insert sums with the {{AutoSum}} button and find any function through {{Insert Function}}.',
      body: [
        '## Why\nThere is no need to type `=SUM(` every time: Excel inserts the total of a column or row with one click, and a wizard helps you find an unfamiliar function.',
        '## How it works\n{{AutoSum}} is on the {{Home}} tab (on the right, in the {{Editing}} group) and on the {{Formulas}} tab. It looks at the neighboring cells with numbers, puts the range into `SUM` for you and highlights it with a "marching ants" border. If it guessed the range wrong, select the right one with the mouse before pressing {{Enter}}.',
        '```sheet\n# AutoSum was pressed in B5: Excel wrote =SUM(B2:B4)\nItem | Amount\nTea | 120\nCoffee | 250\nSugar | 80\nTotal | [450]\n```',
        'At work this gives you a total under any export in a second, without typing a formula.',
        'Next to {{AutoSum}} the drop-down list has {{Average}}, {{Count Numbers}}, {{Max}} and {{Min}} - the same functions as in the next lessons. The {{Insert Function}} button (the `fx` icon to the left of the formula bar, {{Formulas › Insert Function}}) opens a dialog: you search for a function by description, then fill in the arguments in the {{Function Arguments}} window.',
        'One more way without formulas: select a range of numbers - the sum, average and count appear in the {{Status Bar}} at the bottom of the window. This is view-only; nothing is written to a cell.',
        '## Common mistakes\n- If there is an empty row above the cell, or text in the column, {{AutoSum}} may pick not the whole range - always look at the border. Example: the numbers `10`, `20`, an empty row, `30`, `40` - AutoSum under them takes only `30` and `40` and shows `70` instead of `100`, with no error.\n- The result of {{AutoSum}} is an ordinary formula: you can edit it and drag it with the [[fill-handle|fill handle]].'
      ].join('\n\n'),
      steps: [
        'Select an empty cell below a column of numbers.',
        'Click {{Home › AutoSum}} (on Mac also `⌘⇧T`, on Windows `Alt+=`) and check the border.',
        'Press {{Enter}}.',
        'Select another empty cell and open {{Formulas › Insert Function}}; find `AVERAGE` and look at the {{Function Arguments}} window.'
      ]
    },
    'l03-average-minmax': {
      title: 'AVERAGE, MIN and MAX',
      goal: 'Calculate the average, minimum and maximum, and remember how they treat empty cells.',
      body: [
        '## Why\nAn average order value, the hottest and the coldest shift, the spread of values - these are questions you can ask about any column of numbers.',
        '## How it works\n```excel\n=AVERAGE(B2:B7)\n=MIN(B2:B7)\n=MAX(B2:B7)\n=MAX(B2:B7)-MIN(B2:B7)\n```\n`AVERAGE` divides the sum by the **count of numeric cells**, not by the number of rows. It skips empty cells and text, but `0` is a number and is included in the average.',
        'Example: scores `80, 90, (empty), 70`. `AVERAGE` gives `(80+90+70)/3 = 80`. If the empty cell contains `0`, you get `240/4 = 60`. "Did not take the test" and "scored zero" are different things, and Excel tells them apart.',
        '```sheet\n# Empty cell: B6 contains =AVERAGE(B2:B5)\nStudent | Score\nAnna | 80\nBoris | 90\nVera |\nGleb | 70\nAverage | [80]\n```',
        '```sheet\n# 0 typed into the empty cell: B6 contains =AVERAGE(B2:B5)\nStudent | Score\nAnna | 80\nBoris | 90\nVera | 0\nGleb | 70\nAverage | [60]\n```',
        'At work this is how you calculate an average order value, an average grade or a processing time: gaps should not drag the average down.',
        '## A formula step by step\n`=AVERAGE(B2:B5)` in the first sheet:\n- Excel picks the numeric cells: `80`, `90`, `70` (the empty `B4` is skipped).\n- It adds them: `240`.\n- It divides by **3** (the count of numbers, not 4 rows): `240/3` = 80.',
        '`MIN` and `MAX` also ignore empty cells and text. If there are no numbers at all, both return `0`, while `AVERAGE` returns the `#DIV/0!` error.',
        '## Common mistakes\n- Expecting an empty cell to count as zero.\n- Dividing `SUM` by the number of rows by hand: with an empty cell the average comes out too low - in the example `240/4` = 60 instead of the correct 80, and there is no error.'
      ].join('\n\n'),
      steps: [
        'Type six numbers into column `B`, leaving one cell empty.',
        'In the neighboring cell type `=AVERAGE(` and select the range.',
        'Compare with the result when the empty cell contains `0`.',
        'Build `=MAX(…)-MIN(…)` - the spread of the values.'
      ]
    },
    'l03-count': {
      title: 'COUNT, COUNTA and COUNTBLANK',
      goal: 'Choose between counting numbers, non-empty cells and empty cells.',
      body: [
        '## Why\n"How many orders have been placed?", "For how many items is the stock not filled in?" - these are questions about a count, not a sum.',
        '## How it works\n| Function | What it counts |\n|---|---|\n| `COUNT` | only cells with numbers (dates are numbers too) |\n| `COUNTA` | all non-empty cells: numbers, text, errors |\n| `COUNTBLANK` | empty cells in the range |',
        'A number stored as text (`\'95`) is not a number for `COUNT`, but it is a non-empty cell for `COUNTA`. Zero is **not** blank for `COUNTBLANK`: only a cell with no content counts as empty (and a cell with a formula that returned `""`).',
        '```excel\n=COUNT(B2:B9)\n=COUNTA(B2:B9)\n=COUNTBLANK(B2:B9)\n```\nFor a range without a header this equation holds: `COUNTA + COUNTBLANK` = the number of cells in the range.',
        '```sheet\n# Range B2:B9: COUNT = 4, COUNTA = 6, COUNTBLANK = 2\nItem | Stock\nTea | 15\nCoffee | 0\nSugar | no data\nSalt |\nFlour | 95 (as text)\nPepper |\nRice | 7\nSoda | 3\n```',
        'Cell by cell: the numbers are `15`, `0`, `7`, `3` (4 cells); the non-empty cells are those four plus "no data" and the text "95" (6 cells); the empty ones are `B5` and `B7` (2 cells). Check: `6+2` = 8 cells in `B2:B9`.',
        'At work this is how you find gaps in an export: `COUNTBLANK` shows for how many items the stock is not filled in.',
        '## Common mistakes\n- Using `COUNTA` to count numbers: the text "no data" gets counted too.\n- Including the header row in the range: `COUNTA` counts it as well - in the example `COUNTA(B1:B9)` gives `7` instead of `6` ("Stock" was counted as a value).'
      ].join('\n\n'),
      steps: [
        'Type some numbers into a column, a couple of text values, and leave two cells empty.',
        'Next to it calculate `COUNT`, `COUNTA` and `COUNTBLANK` for the same range.',
        'Select the range and compare with what the {{Status Bar}} shows.',
        'Type `\'95` (with an apostrophe) into one cell and see how the counts change.'
      ]
    },
    'l03-round': {
      title: 'ROUND, ROUNDUP and ROUNDDOWN',
      goal: 'Round a formula result to the right number of digits and understand the difference between formatting and rounding.',
      body: [
        '## Why\nA price with VAT `99.9 × 1.2 = 119.88`, but an amount on a receipt is in cents. And for 25 items with 12 per box you need 3 boxes, not `2.08`.',
        '## How it works\n```excel\n=ROUND(B2*1.2, 2)\n=ROUNDUP(B2/12, 0)\n=ROUNDDOWN(B2/1000, 0)\n```\nThe second argument, `num_digits`, is the number of digits after the decimal point. `0` rounds to a whole number, and a negative number rounds digits to the left: `=ROUND(1234.567, -2)` gives `1200`.',
        '- `ROUND` - by the usual rules (5 and above rounds up).\n- `ROUNDUP` - always **away from zero**: `ROUNDUP(2.1, 0)` = 3, `ROUNDUP(-2.1, 0)` = -3.\n- `ROUNDDOWN` - always **toward zero**: `ROUNDDOWN(2.9, 0)` = 2, `ROUNDDOWN(-2.7, 0)` = -2.',
        'The main difference from formatting: {{Home › Increase Decimal}} only changes how the number looks, while the full value stays inside. `ROUND` changes the value itself, and later formulas work with the rounded number.',
        '```sheet\n# "0 decimals" format changes the look, ROUND changes the value\nItem | Value | Shown in cell | ROUND(…, 0)\nA | 1.6 | 2 | [2]\nB | 1.6 | 2 | [2]\nTotal | 3.2 | 3 | [4]\n```',
        'The cells show `2` and `2`, but the sum of the real values is `3.2` (with the "0 decimals" format it shows `3`), while the sum of the values rounded with `ROUND` is `4`. At work this is the discrepancy in invoices and statements: "it does not match the calculator".',
        '## A formula step by step\n`=ROUNDUP(25/12, 0)` - how many boxes for 25 items:\n- Division first: `25/12` = 2.0833…\n- Then `ROUNDUP` with `0` digits: it rounds **away from zero** to a whole number, which gives `3`.',
        '## Common mistakes\n- Showing two decimals with formatting and being surprised that the sum "does not match" the calculator.\n- Forgetting the second argument: `ROUNDUP(B2/12)` is an error, it is required.\n- Using `ROUND` instead of `ROUNDUP` for boxes: `=ROUND(25/12, 0)` gives `2`, and two boxes are not enough for 25 items.'
      ].join('\n\n'),
      steps: [
        'Type the number `119.876` into `B2`.',
        'In `C2` calculate `=ROUND(B2, 2)`, in `D2` - `=ROUNDUP(B2, 1)`, in `E2` - `=ROUNDDOWN(B2, 0)`.',
        'For `B2` separately click {{Home › Decrease Decimal}} twice and compare the value in the formula bar with what you see in the cell.',
        'Try `=ROUND(1234.567, -2)`.'
      ]
    }
  },
  tasks: {
    'm3-t01': {
      title: 'Orders for the week',
      prompt: 'In `B7` calculate the total number of orders for the week - the sum of `B2:B6`.',
      sheetText: { A1: 'Day', B1: 'Orders', A2: 'Mon', A3: 'Tue', A4: 'Wed', A5: 'Thu', A6: 'Fri', A7: 'Total' },
      hints: [
        'You need the sum of the numbers in the orders column.',
        'The `SUM` function, with a range from the first day to Friday, joined by a colon.',
        'Starter: `=SUM(B2:___)`.'
      ],
      explain: '`=SUM(B2:B6)` adds all the numbers in the range; if the orders change, the total recalculates.'
    },
    'm3-t02': {
      title: 'Total for each month',
      prompt: 'In `D2` calculate the sales for the month (online + offline) and drag the formula down to `D5`. Try {{Home › AutoSum}} in real Excel, and here enter the formula by hand.',
      sheetText: { A1: 'Month', B1: 'Online', C1: 'Offline', D1: 'Total', A2: 'Jan', A3: 'Feb', A4: 'Mar', A5: 'Apr' },
      hints: [
        'You need to add the values to the left, in the same row.',
        '`SUM` accepts a range of two cells: `B2:C2`.',
        'Starter: `=SUM(B2:___)`, then drag down to `D5`.'
      ],
      explain: 'The range `B2:C2` is relative; when dragged down it becomes `B3:C3` and so on. {{AutoSum}} in a row, to the right of the numbers, would suggest exactly this formula.'
    },
    'm3-t03': {
      title: 'What SUM returns with a text number',
      prompt: 'In `A1:A4` there are: the number `10`, the text number `\'20` (left-aligned, as text), the number `5` and an empty cell. What result does the formula below give? Enter the value.',
      hints: [
        'Think about what `SUM` does with text and empty cells inside a range.',
        'Only real numbers are taken from a range.',
        'Add up only `10` and `5`.'
      ],
      explain: '`SUM` skips empty cells and text inside a range, even if the text looks like a number: `10 + 5 = 15`. This is a common reason for "lost" sums.'
    },
    'm3-t04': {
      title: 'Average score with a gap',
      prompt: 'In `B9` calculate the average score for `B2:B7`. The student with no score entered (an empty cell) is not part of the average.',
      sheetText: { A1: 'Student', B1: 'Score', A2: 'Anna', A3: 'Boris', A4: 'Vera', A5: 'Gleb', A6: 'Dina', A7: 'Egor', A9: 'Average score' },
      hints: [
        'An average that ignores empty cells by itself.',
        'The `AVERAGE` function with the range of scores.',
        'Starter: `=AVERAGE(___)`.'
      ],
      explain: '`AVERAGE` divides the sum by the count of **numeric** cells: here by 5, not 6. If the empty cell contained `0`, it would be included in the average.'
    },
    'm3-t05': {
      title: 'Temperature range',
      prompt: 'In `B10` calculate the range of the daily highs for the week: the highest temperature minus the lowest (`B2:B8`).',
      sheetText: { A1: 'Day', B1: 'High, °C', A2: 'Mon', A3: 'Tue', A4: 'Wed', A5: 'Thu', A6: 'Fri', A7: 'Sat', A8: 'Sun', A10: 'Range' },
      hints: [
        'You need two functions: one for the largest and one for the smallest value.',
        '`MAX` and `MIN` with the same range, with a minus between them.',
        'Starter: `=MAX(___)-MIN(___)`.'
      ],
      explain: '`=MAX(B2:B8)-MIN(B2:B8)`: the maximum minus the minimum. Negative values do not get in the way, and the functions skip empty cells.'
    },
    'm3-t06': {
      title: 'How many orders have an amount',
      prompt: 'In `B11` count how many orders in `B2:B9` have a numeric amount. The text "no data", empty cells and a number stored as text (`\'95`) do not count.',
      sheetText: { A1: 'Order', B1: 'Amount', B3: 'no data', B9: 'no data', A11: 'With amount' },
      hints: [
        'You need the count of numbers specifically, not of any filled cells.',
        '`COUNT` counts only numbers; `COUNTA` would count the text as well.',
        'Starter: `=COUNT(___)`.'
      ],
      explain: '`COUNT` counts cells with real numbers: 250, 180, 320, 410 - 4 in total. The text number `\'95` and "no data" are skipped. `COUNTA` would give 7.'
    },
    'm3-t07': {
      title: 'Items with no stock in the table',
      prompt: 'In `B11` count for how many items the stock (`B2:B9`) is not filled in at all. Zero is a filled-in stock, so do not count it.',
      sheetText: { A1: 'Item', B1: 'Stock', A2: 'Tea', A3: 'Coffee', A4: 'Cocoa', A5: 'Honey', A6: 'Sugar', A7: 'Cookies', A8: 'Milk', A9: 'Cheese', A11: 'No stock' },
      hints: [
        'You need the count of empty cells in the range.',
        'There is a special function for this: `COUNTBLANK`.',
        'Starter: `=COUNTBLANK(___)`.'
      ],
      explain: '`COUNTBLANK` counts empty cells: here `B4` and `B6`, so 2. Zeros are not blanks, so Coffee and Milk are not counted.'
    },
    'm3-t08': {
      title: 'Price with VAT to the cent',
      prompt: 'In `C2:C6` calculate the price with 20% VAT (price × 1.2), rounded to 2 decimal places. One formula for the whole column. Round with a function, not with cell formatting.',
      sheetText: { A1: 'Item', B1: 'Price excl. VAT', C1: 'Incl. VAT', A2: 'Tea', A3: 'Coffee', A4: 'Honey', A5: 'Cheese', A6: 'Cookies' },
      hints: [
        'You need to round the result of the multiplication, not the price itself.',
        'The `ROUND` function: the first argument is what to round, the second is how many digits to keep.',
        'Starter: `=ROUND(B2*1.2, ___)`, then drag down.'
      ],
      explain: '`=ROUND(B2*1.2,2)` multiplies the price by 1.2 and rounds to the cent, for example `74.99 × 1.2 = 89.988` → `89.99`. Cell formatting would change only how the number looks, not its value.'
    },
    'm3-t09': {
      title: 'How many boxes are needed',
      prompt: 'The goods are shipped in boxes of 12. In `C2:C6` calculate how many boxes each order needs (a partly filled box counts too). An order of 0 items needs 0 boxes.',
      sheetText: { A1: 'Order', B1: 'Pieces', C1: 'Boxes', A2: 'West', A3: 'North', A4: 'South', A5: 'East', A6: 'Center' },
      hints: [
        'Divide the pieces by the box size, and round the fractional part up.',
        'The `ROUNDUP` function always rounds away from zero; the second argument `0` means a whole number.',
        'Starter: `=ROUNDUP(B2/___, 0)`.'
      ],
      explain: '`=ROUNDUP(B2/12,0)`: 25 items → `2.08` → 3 boxes. A plain `ROUND` would give 2, and there would not be enough room; exactly 24 items give exactly 2.'
    },
    'm3-t10': {
      title: 'Bonus points per thousand',
      prompt: 'For every **full** 1000 in a purchase amount, 1 point is awarded. In `C2:C6` calculate the points from the amount in `B`. You may not use `INT` - solve it with a round-down function.',
      sheetText: { A1: 'Client', B1: 'Purchase', C1: 'Points', A2: 'Anna', A3: 'Boris', A4: 'Vera', A5: 'Gleb', A6: 'Dina' },
      hints: [
        'Divide by 1000 and drop the fractional part.',
        '`ROUNDDOWN` drops the "tail", rounding toward zero, while `ROUND` may round up (2.9995 → 3).',
        'Starter: `=ROUNDDOWN(B2/___, 0)`.'
      ],
      explain: '`=ROUNDDOWN(B2/1000,0)`: `4520 → 4.52 → 4`, `999 → 0.999 → 0`. `ROUND` would go wrong here: `ROUND(2.9995, 0)` gives 3.'
    },
    'm3-t11': {
      title: 'Rounding negative numbers',
      prompt: 'What number does the formula return? Think separately about each of the three functions: which way they round negative numbers.',
      hints: [
        'Work out the three terms separately.',
        '`ROUNDUP` and `ROUND` (at 5) go "away from zero", `ROUNDDOWN` goes "toward zero".',
        '`-3`, `-2` and `-3`.'
      ],
      explain: '`ROUND(-2.5,0)` = -3 (a half rounds away from zero), `ROUNDDOWN(-2.7,0)` = -2 (toward zero), `ROUNDUP(-2.1,0)` = -3 (away from zero). The sum: -8.'
    },
    'm3-t12': {
      title: 'Yearly revenue in real Excel',
      prompt: 'Open the practice workbook `shop.xlsx`. On the `Sales` sheet calculate the average `Amount` (`H2:H201`) with {{AutoSum}} › {{Average}} or with the `AVERAGE` formula. Enter the result rounded to 2 decimal places.',
      hints: [
        'You need the arithmetic mean of the order amount column, without the header.',
        'Select an empty cell below the data or to the right and open the {{AutoSum}} list, or type `=SUM(`.',
        'Starter: `=AVERAGE(Sales!H2:H201)`; if you see many decimal places, wrap it in `ROUND(…, 2)`.'
      ],
      explain: '`=AVERAGE(Sales!H2:H201)` averages `Amount` across all 200 orders (empty cells and text are skipped). The range starts at `H2` so as not to include the header (it would be skipped anyway as text).'
    }
  }
});
