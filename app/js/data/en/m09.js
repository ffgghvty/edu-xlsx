/* EN: module 9 "Tables and data" - lessons and tasks. Stage 21 translation. */
App.i18n.content('en', {
  modules: {
    'm09-tables': {
      title: 'Tables and data',
      summary: 'Smart tables and structured references, sorting and filters, data cleaning, input validation and conditional formatting.'
    }
  },
  lessons: {
    'l09-format-table': {
      title: 'The smart table: Format as Table',
      goal: 'Turn a range into a [[excel-table|smart table]], give it a name, turn on the total row and add a [[calculated-column|calculated column]].',
      body: [
        '## Why\nYou keep a sales list and add rows at the bottom every week. You have to stretch `=SUM(D2:D100)` formulas, move filters and copy formatting. A smart table removes all of that: it grows together with the data.',
        '## How it works\nA table is a range with headers that has a **name**. Excel remembers its boundaries: type a row right under the table and it becomes part of the table, while formulas, charts and filters pick it up on their own. An analogy: an ordinary range is loose sheets on a desk, a table is the same sheets in a folder with a label on the spine: Excel knows what is inside and puts a new sheet into the same folder.\n```sheet\n# Before: an ordinary range, the total was calculated by hand\nItem | Qty | Price\nTea | 3 | 120\nCoffee | 2 | 250\n```\n```sheet\n# After: the table Sales, the row Sugar was typed under it - Excel included it and filled in Total by itself\nItem | Qty | Price | Total\nTea | 3 | 120 | [360]\nCoffee | 2 | 250 | [500]\nSugar | 5 | 60 | [300]\n```',
        '## Steps in Excel\n1. Click any cell of the data. The headers must be in the first row, with no empty rows or columns inside.\n2. Click {{Home > Format as Table}} and choose any style, or press `⌘T` / `Ctrl+T`. Tick the {{My table has headers}} checkbox.\n3. The contextual tab {{Table Design}} appears (on Mac it may be called {{Table}}, in older Windows versions {{Design}}; it is visible while a table cell is selected). In the {{Table Name}} box on the left replace `Table1` with a meaningful name, for example `Sales` (no spaces, starts with a letter).\n4. Turn on {{Table Design > Total Row}} - a total row appears under the data; its cells have a drop-down list: Sum, Average, Count and others.',
        '## Calculated column\nIn the first cell of a new column enter a formula, for example `=[@Qty]*[@Price]`, and press Enter. Excel fills the whole column with it and will put it into new rows. If you change the formula in one cell of the column, Excel offers to apply the change to the whole column.\n### The formula step by step\n`=[@Qty]*[@Price]`: `[@Qty]` is the number from the `Qty` column **in the same row**, `[@Price]` is the price from the same row, `*` multiplies them. For the `Tea` row you get 3 × 120 = 360, for `Coffee` 2 × 250 = 500. It is one formula for the whole column, not `=B2*C2`, `=B3*C3`...\nWhy at work: an order log grows every day, and you do not have to drag the totals by hand.',
        '## Common mistakes\n- Empty rows or columns inside the data: Excel selects only part of the range. For example, with an empty row between `Coffee` and `Sugar` only `Tea` and `Coffee` get into the table, while `Sugar` stays outside it with no formula in `Total`. Check the frame when you create the table.\n- Merged cells in the data area: a table does not like them.\n- The name `Table1` left as is - a month later nobody knows what is inside.\n- You need an ordinary range back: {{Table Design > Convert to Range}}. Column names in formulas are replaced with addresses.'
      ].join('\n\n'),
      steps: [
        'In `A1:C4` enter the headers `Item`, `Qty`, `Price` and three rows of data.',
        'Click `A1` and press `⌘T` / `Ctrl+T`, confirm the range with headers.',
        'On the {{Table Design}} tab set the table name `Sales` and turn on {{Total Row}}.',
        'Add a `Total` column with the formula `=[@Qty]*[@Price]`; type a row under the table and check that the formula appeared by itself.'
      ]
    },
    'l09-structured-refs': {
      title: 'Structured references: Sales[Amount] and [@Qty]',
      goal: 'Read and write [[structured-reference|structured references]] and understand why they are better than addresses like `A2:A100`.',
      body: [
        '## Why\n`=SUM(D2:D100)` breaks when the table grows to row 101, and it is unclear to someone who opens the workbook half a year later: what is in column D? A structured reference answers both questions: `=SUM(Sales[Amount])` reads like a phrase and grows with the table by itself.\n```sheet\n# The table Sales in A1:D4 (header in row 1); we write the formulas outside the table\nItem | Qty | Price | Total | | Formula | Result\nTea | 3 | 120 | 360 | | =SUM(Sales[Total]) | [1160]\nCoffee | 2 | 250 | 500 | | =ROWS(Sales[Item]) | [3]\nSugar | 5 | 60 | 300\n```',
        '## Syntax\n```excel\n=SUM(Sales[Amount])\n=Sales[@Amount]\n=[@Qty]*[@Price]\n=COUNTA(Sales[Item])\n=Sales[[#Headers],[Amount]]\n=Sales[#Totals]\n```\n- `Sales[Amount]` is the whole `Amount` column without the header and the total row;\n- `[@Amount]` (inside the table) or `Sales[@Amount]` (outside) is the value from the **current row**; read the `@` sign as "in this same row";\n- `Sales[#Headers]` is the header row, `Sales[#Totals]` is the total row, `Sales[#All]` is the whole table;\n- `Sales[[Qty]:[Price]]` is several columns in a row.\n### The formula step by step\n`=SUM(Sales[Total])`: Excel finds the table `Sales`, takes the `Total` column without the header (360, 500, 300) and adds it up: 360 + 500 + 300 = 1160. If you type a new row, it joins the reference too, and the formula text does not change.\nWhy at work: a report with `=SUM(Sales[Amount])` does not need fixing when 200 rows are added during the month.',
        'Excel suggests names as you type: type `Sales[` and a list of columns appears; choose one with the `Tab` key. A column name with special characters (a space, parentheses) is written in square brackets, and an apostrophe is placed before `[`, `]`, `#`, `\'`. It is easier to name columns without spaces.',
        '## Why it is better than A2:A100\n- **It grows by itself:** you added a row - all formulas, charts and pivot tables see it.\n- **It is readable:** `=SUM(Sales[Amount])` is clear without digging around the sheet.\n- **It does not shift** when you insert, delete, sort or drag.\n- **One formula per column:** `[@Qty]*[@Price]` is the same in every row, instead of "`B2*C2`, `B3*C3`...".',
        '## Common mistakes\n- `#REF!`: the table or column was deleted or renamed not through the table. Renaming a column in the header updates the formulas by itself.\n- `@` outside the table without a name (`=[@Qty]` on a neighboring sheet) - you need to write `Sales[@Qty]`.\n- Intersection with a wrong row: `Sales[@Qty]` from a cell outside the table rows gives `#VALUE!`\n- You expected `Sales[Amount]` to include the total row: it does not, you have to take it separately through `[#Totals]`.'
      ].join('\n\n'),
      steps: [
        'Take the table `Sales` from the previous lesson (`Item`, `Qty`, `Price`, `Total`).',
        'Outside the table enter `=SUM(Sales[Total])` - type `Sales[` and choose the column with the `Tab` key.',
        'Enter `=ROWS(Sales[Item])` - you get the number of data rows; type another row and check that the value grew.',
        'Enter `=Sales[[#Headers],[Qty]]` - you get the header text.'
      ]
    },
    'l09-sort-filter': {
      title: 'Sorting and filters',
      goal: 'Sort by one or several columns, turn on the [[autofilter|autofilter]] and total only the visible rows with `SUBTOTAL`.',
      body: [
        '## Why\nIn a sales list you need to see the biggest orders, group them by city or show only one city. And after a filter the total must recalculate for what is left on the screen.',
        '## Sort\n1. Click any cell of the column you sort by.\n2. {{Data > Sort A to Z}} or {{Data > Sort Z to A}} sorts by this column; Excel finds the data boundaries itself and **whole rows move**.\n3. For several levels: {{Data > Sort}} opens a dialog ({{Custom Sort}}). Click {{Add Level}} and set the order: first `City`, then `Amount` descending.\nSorting **changes the row order permanently** (the only way back is Undo).\n```sheet\n# Before\nCity | Amount\nBerlin | 500\nParis | 300\nBerlin | 700\nRome | 400\n```\n```sheet\n# After: level 1 - City A to Z, level 2 - Amount descending (whole rows moved)\nCity | Amount\nBerlin | [700]\nBerlin | [500]\nParis | 300\nRome | 400\n```\nWhy at work: in a second you see which city has the biggest orders. If you need a sorted result without changing the source data, use the `SORT` function (the dynamic arrays module).',
        '## Filter\n{{Data > Filter}} (already on in a table) puts arrows in the headers. Through the arrow you choose values, or {{Text Filters}} / {{Number Filters}} for conditions ("greater than", "contains"). A filter **hides** rows without deleting them; the row numbers on the left turn blue. To remove it, use {{Data > Clear}}.\n```sheet\n# Filter City = Berlin: rows 3 and 4 (Paris, Rome) are hidden, the numbers go 1, 2, 5\nCity | Amount\nBerlin | 500\nBerlin | 700\n```',
        '## Totals of the visible: SUBTOTAL\n`SUM(D2:D100)` also adds the rows hidden by a filter. The function `SUBTOTAL(function_num, ref1, …)` does it differently:\n```excel\n=SUBTOTAL(109, D2:D100)\n=SUBTOTAL(103, A2:A100)\n```\nThe first argument chooses the action: `109` is sum, `101` is average, `102` is count of numbers, `103` is count of non-empty cells, `104` is maximum, `105` is minimum. Codes 1-11 include rows **hidden by hand**, while 101-111 do not; **rows hidden by a filter are ignored by both sets**. The table\'s total row ({{Total Row}}) uses exactly `SUBTOTAL`, so after a filter it shows the sum of the visible rows.\n```sheet\n# The amounts are 500, 300, 700, 400; the filter City = Berlin is on\nFormula | Result\n=SUM(B2:B5) | [1900]\n=SUBTOTAL(109, B2:B5) | [1200]\n```\n### The formula step by step\n`=SUBTOTAL(109, B2:B5)`: `109` means "sum, without hidden rows"; Excel goes through `B2:B5`, skips Paris (300) and Rome (400) hidden by the filter, and adds the visible ones: 500 + 700 = 1200. `SUM` takes all four: 1900.',
        '## Common mistakes\n- You sorted one column while the neighboring ones were not selected: the data "drifted apart". Excel usually grabs everything itself, but an empty column inside the data breaks the area.\n- The total after the filter "did not change": the formula has `SUM` instead of `SUBTOTAL`.\n- A filter on a range did not notice new rows at the bottom: a table does not have this problem.\n- Numbers stored as text sort as text: the column `9`, `10`, `100` will line up as `10`, `100`, `9` - comparison goes by the first character. Convert the types (module 1).'
      ].join('\n\n'),
      steps: [
        'Turn the list into a table `Sales` and sort it by `Amount` from largest to smallest.',
        'Add a second sort level through {{Data > Sort}} → {{Add Level}}.',
        'Filter one city and look at the row numbers on the left.',
        'Enter `=SUBTOTAL(109, Sales[Amount])` next to the table and compare it with `=SUM(Sales[Amount])`.'
      ]
    },
    'l09-clean': {
      title: 'Cleaning data: duplicates, text to columns, Flash Fill',
      goal: 'Remove repeats, split "glued" values and tidy up text with built-in commands and functions.',
      body: [
        '## Why\nAn export from someone else\'s system: the same customers twice, "Ivanov Ivan" in one cell, names sometimes in CAPITALS and sometimes in lowercase, extra spaces. Before you calculate, the data has to be put in order.\n```sheet\n# Before: an "export" (A4 has a trailing space, shown as _)\nCustomer\nIvanov Ivan\nPetrov Petr\nivanov ivan\nIvanov Ivan_\nSidorov Sergey\n```',
        '## Remove Duplicates\n1. Select the data (or click inside the table).\n2. {{Data > Remove Duplicates}}.\n3. In the dialog tick the columns to look for repeats in; the {{My data has headers}} checkbox is for when there are headers.\n4. Excel deletes the **repeat rows, keeping the first one**, and shows how many were removed and how many are left.\n```sheet\n# After Remove Duplicates (column A, without the trailing space): rows 3 and 4 are repeats of row 1\nCustomer\nIvanov Ivan\nPetrov Petr\nSidorov Sergey\n```\nA duplicate is a match in **all** the selected columns. Case is ignored (`a` and `A` are the same), but an extra space makes values different. The action cannot be undone except with Undo, so copy the data to another sheet first.',
        '## Text to Columns\nSplits the contents of cells by a delimiter. Select the column → {{Data > Text to Columns}} → {{Delimited}} → tick the delimiter (comma, space, semicolon) → {{Finish}}. The result is written **to the right** of the column and overwrites what was there - make room first.\n```sheet\n# Before → after: the delimiter is a space\nIvanov Ivan | [Ivanov] | [Ivan]\nPetrov Petr | [Petrov] | [Petr]\n``` On the third step you can set a format: for example, {{Text}}, so as not to lose leading zeros. The same wizard turns numbers stored as text into real numbers.',
        '## Functions instead of commands\nCommands change data in place; functions create a result next to it and leave the source as it was: `=TRIM(A2)` removes extra spaces, `=PROPER(A2)` capitalizes the first letters, `=LEFT(A2, FIND(" ", A2)-1)` takes the first word (module 5). This is more reliable when updated data arrives: you drag the formula again, while a command has to be repeated by hand.\n```sheet\n# The formula in B1 is dragged down; A1 has extra spaces at the edges and the case jumps around\niVANOV  ivan | [=PROPER(TRIM(A1))]\nPETROV PETR | [=PROPER(TRIM(A2))]\n```\n`TRIM(A1)` first removes extra spaces (it leaves one in the middle), then `PROPER` capitalizes the first letters: the result is `Ivanov Ivan` and `Petrov Petr`.',
        '## Flash Fill\nIn the neighboring column write a sample of the result in two or three rows (for example, "Ivan" next to "Ivanov Ivan") and click {{Data > Flash Fill}} or press `Ctrl+E` (Windows; on Mac check the shortcut - the menu is more reliable). Excel guesses the rule and fills in the rest. The result is values, not formulas, and does not update when the source data changes. Check a few rows: it does not always guess right.',
        '## Common mistakes\n- You removed duplicates by one column and lost different rows: tick all the columns that define "the same record".\n- A duplicate was not found because of a trailing space: `Ivanov Ivan` and `Ivanov Ivan ` are different for Excel, and both rows stay in the list. `TRIM` first.\n- `Text to Columns` overwrote a neighboring column.\n- You hoped `Flash Fill` would update by itself: it will not, it is a one-time action.'
      ].join('\n\n'),
      steps: [
        'In `A1:A5` enter the names: `Ivanov Ivan`, `Petrov Petr`, `ivanov ivan`, `Ivanov Ivan ` (with a space), `Sidorov Sergey`.',
        'In `B1` enter `=PROPER(TRIM(A1))` and drag down - see what became identical.',
        'Copy `A1:A5` to another sheet, apply {{Data > Remove Duplicates}} and compare the number of remaining rows.',
        'Select the source column and split it into surname and first name through {{Data > Text to Columns}} by space.'
      ]
    },
    'l09-validation': {
      title: 'Data Validation',
      goal: 'Restrict input to a list or a numeric range and show a prompt and an error message.',
      body: [
        '## Why\nSomeone types the status "Paid", someone "paid", and someone "Settled" - and then `COUNTIF` counts the wrong thing. [[data-validation|Data validation]] does not let an unsuitable value into a cell: like a turnstile that lets through only people with a pass.\n```sheet\n# Cells B2:B4 with the List rule: New,Paid,Closed. Typing "Done" is refused, "Paid" is accepted\nOrder | Status\n1001 | New\n1002 | [Paid]\n1003 | Closed\n```',
        '## Steps in Excel\n1. Select the cells where people will type.\n2. {{Data > Data Validation}} (the ribbon button has the same name, in the menu it is the item {{Data Validation…}}).\n3. On the {{Settings}} tab → {{Allow}}: {{List}} - values from a list (separated by commas: `New,Paid,Closed`, or a range `=$E$2:$E$4`); {{Whole number}} - integers within {{Minimum}} / {{Maximum}}; {{Decimal}}, {{Date}}, {{Text length}}; {{Custom}} - your own formula that returns `TRUE` or `FALSE`.\n4. The {{Input Message}} tab is a prompt visible when you select the cell.\n5. The {{Error Alert}} tab - {{Style}}: {{Stop}} (will not let it in), {{Warning}} or {{Information}} (let you continue), plus the error title and text.',
        '## What to know\n- Validation works **only for manual input**. Pasting copied cells with a different format can bypass the rule and erase it.\n- Values already entered are not checked by themselves: {{Data Validation > Circle Invalid Data}} finds them (it circles the violators in red; to remove the circles use {{Clear Validation Circles}}).\n- A list from a range is better kept in a table (`=Statuses[Status]`): when the list grows, the drop-down updates. A structured reference directly in {{Source}} may not work in some versions - then use a range name or `INDIRECT("Statuses[Status]")`.\n- A {{Custom}} rule with a formula: for example, to forbid duplicates - `=COUNTIF($A$2:$A$100, A2)=1`. The formula is written for the first cell of the selection, references are relative, as in conditional formatting.\n```sheet\n# The Custom rule for A2:A4: =COUNTIF($A$2:$A$4, A2)=1\nCode\nK-01\nK-02\n[K-02]\n```\n### The formula step by step\nYou typed `K-02` into `A4`. `COUNTIF($A$2:$A$4, A4)` counts how many cells of the range equal `K-02`: two. `2=1` is `FALSE`, and with the {{Stop}} style Excel refuses. For a new `K-03` the count is 1, `1=1` is `TRUE`, the input is accepted. The range is locked with `$`, the criterion `A4` shifts for each cell.',
        '## Common mistakes\n- The list was typed with spaces: `New, Paid` gives an item ` Paid` with a space. Write without spaces after the comma.\n- You forgot the {{In-cell dropdown}} checkbox - there is no arrow.\n- The list separator in the regional settings is different (a semicolon) - then in {{Source}} write it with that separator.\n- The {{Information}} style is chosen, and wrong values still get through.\n- You pasted a copied value `Done` into a cell with a list: the rule did not work and a "not allowed" status ended up in the column. Check with {{Circle Invalid Data}}.'
      ].join('\n\n'),
      steps: [
        'Select `B2:B10`, open {{Data > Data Validation}} and allow {{List}} with the values `New,Paid,Closed`.',
        'On the {{Input Message}} tab set a prompt, on the {{Error Alert}} tab set the {{Stop}} style and an error text.',
        'Try to enter `Done` - Excel refuses. Enter `Paid` from the drop-down list.',
        'Select `C2:C10`, allow {{Whole number}} from `1` to `100` and enter `150`.'
      ]
    },
    'l09-conditional-format': {
      title: 'Conditional formatting',
      goal: 'Highlight the cells you need with rules and with a formula, and manage the rules through {{Manage Rules}}.',
      body: [
        '## Why\nIn a column of 500 amounts you need to see the large ones, the repeats and the weakest sales without reading every cell. [[conditional-formatting|Conditional formatting]] colors cells by a rule and recolors them when the data changes. Like a marker that picks rows by a condition by itself and erases itself when the condition stops being true.',
        '## Ready-made rules\nSelect a range and open {{Home > Conditional Formatting}}:\n- {{Highlight Cells Rules}} - {{Greater Than}}, {{Less Than}}, {{Between}}, {{Equal To}}, {{Text that Contains}}, {{Duplicate Values}}: set a value and a color;\n- {{Top/Bottom Rules}} - {{Top 10 Items}}, {{Bottom 10 Items}}, {{Above Average}}: highlights the best/worst;\n- {{Data Bars}} - bars inside cells, the length is proportional to the value;\n- {{Color Scales}} - a gradient from smaller to larger;\n- {{Icon Sets}} - arrows and traffic lights.',
        '## A rule with a formula\nWhen ready-made rules are not enough, choose {{New Rule}} → {{Use a formula to determine which cells to format}}. The formula returns `TRUE`/`FALSE` and is written **for the first cell of the selection**:\n```excel\n=$D2>1000\n=AND($B2="Berlin", $D2>500)\n=COUNTIF($A$2:$A$100, $A2)>1\n```\nThe rule `$D2>1000` colors **the whole row** if the amount in `D` is greater than 1000: select `A2:D100`, lock the column `$D` and leave the row relative. The last one highlights repeats in `A`. These are the same rules of [[mixed-reference|mixed references]] as in ordinary formulas.\n```sheet\n# The rule =$D2>1000 for A2:D4: rows 2 and 4 are highlighted entirely\nItem | City | Qty | Amount\n[Tea] | [Berlin] | [3] | [1200]\nCoffee | Paris | 2 | 800\n[Sugar] | [Berlin] | [5] | [1500]\n```\n### The formula step by step\nExcel checks the formula for every cell of the selection, shifting the relative part. For the cells of row 2 it is `$D2>1000`: 1200 > 1000, `TRUE`, color it. For row 3 it is `$D3>1000`: 800 > 1000, `FALSE`. For row 4 it is `$D4`: 1500, `TRUE`. The `$` before `D` stops the column from "running away" when `B`, `C`, `D` are checked.',
        '## Management: Manage Rules\n{{Home > Conditional Formatting > Manage Rules}} shows all the rules of the sheet (in the {{Show formatting rules for}} list - {{This Worksheet}}). Here you **edit** the rules, change their order (the top one has priority) and change the range in the {{Applies to}} column. To remove, use {{Clear Rules}}.',
        '## Common mistakes\n- All the references in the rule formula are absolute (`$D$2`): everything or nothing gets highlighted. In the example above `$D$2` is always 1200 > 1000, `TRUE`, and all three rows are colored, including `Coffee` with 800. You need a mixed one: `$D2`.\n- The formula is not written for the top-left cell of the selection - the highlight "slides off".\n- Many extra rules after copying: slowdowns and confusion, clean them up through {{Manage Rules}}.\n- Color is not data: you cannot sum the highlighted cells with a formula, count by the condition (`SUMIFS`).'
      ].join('\n\n'),
      steps: [
        'Enter numbers in `A1:A10` and select them.',
        'Apply {{Home > Conditional Formatting > Highlight Cells Rules > Greater Than}} and set a threshold.',
        'Select `A1:A10` and add {{Data Bars}}, then {{Top/Bottom Rules > Top 10 Items}} with `3`.',
        'Open {{Manage Rules}}, change the order of the rules, then create a rule with the formula `=MOD(ROW(), 2)=0`.'
      ]
    }
  },
  tasks: {
    'm9-t01': {
      title: 'Sum of a table column',
      prompt: '`A1:B9` is a smart table `Sales` (`Region`, `Amount`). In `E2` calculate the total sales, referring to the table column by name, not by addresses.',
      hints: ['You need the sum of the whole `Amount` column of the table.', 'The function is `SUM`, and a table column is written as `Name[Column]`.', '`=SUM(___[___])`'],
      explain: '`=SUM(Sales[Amount])` adds up the `Amount` column without the header. `SUM` skips empty cells and text. The formula will also count rows added to the table later.',
      sheetText: { E1: 'Total' }
    },
    'm9-t02': {
      title: 'Sum by region: SUMIFS on a table',
      prompt: '`A1:B9` is a table `Sales` (`Region`, `Amount`). `E2` holds a region. In `F2` calculate the sales total for this region using structured references.',
      hints: ['A sum with a condition on another column of the table.', '`SUMIFS(sum_range, criteria_range, criteria)`; the ranges are table columns.', '`=SUMIFS(Sales[___], Sales[___], E2)`'],
      explain: '`=SUMIFS(Sales[Amount], Sales[Region], E2)` is the sum of `Amount` for the region in `E2`. For a region that does not exist you get `0`.',
      sheetText: { E1: 'Region', F1: 'Total' }
    },
    'm9-t03': {
      title: 'Calculated column: quantity × price',
      prompt: '`A1:D7` is a table `Items` (`Item`, `Qty`, `Price`, `Total`). In `D2` enter the calculated column formula (quantity × price of the **current row**, using `@`) and fill `D2:D7` with it.',
      hints: ['You need the values from the `Qty` and `Price` columns of the same row.', 'The value of the current row is written as `[@Column]`.', '`=[@___]*[@___]`'],
      explain: '`=[@Qty]*[@Price]` is the same for all rows: Excel fills the whole column with it and puts it into new rows. An empty price or quantity gives `0`.'
    },
    'm9-t04': {
      title: 'How many large paid orders',
      prompt: '`A1:C9` is a table `Orders` (`Customer`, `Status`, `Amount`). In `E2` count the orders with the status `paid` whose `Amount` is **greater than 100**.',
      hints: ['Two conditions at once: by status and by amount.', '`COUNTIFS(range1, criteria1, range2, criteria2)`; the "strictly greater" boundary is `">100"`.', '`=COUNTIFS(Orders[Status], "paid", Orders[___], ">___")`'],
      explain: '`=COUNTIFS(Orders[Status], "paid", Orders[Amount], ">100")`. Exactly `100` is not counted: the condition is "strictly greater". Empty and text amounts do not take part in the comparison.',
      sheetText: { E1: 'Large' }
    },
    'm9-t05': {
      forbidMessage: 'You need `XLOOKUP` here.',
      title: 'Order total: price from another table',
      prompt: '`A1:C4` is a table `Orders` (`Code`, `Qty`, `Total`), `E1:F6` is a table `Prices` (`Code`, `Price`). In `C2` enter a calculated column formula: quantity × the price by code from `Prices`; if the code is not in the price list, the total is `0`. Fill `C2:C4`. Use `XLOOKUP`.',
      hints: ['You need to find the price in the table `Prices` by the code from the current row.', '`XLOOKUP(lookup_value, lookup_array, return_array, if_not_found)`; the fourth argument is `0`.', '`=[@Qty]*XLOOKUP([@Code], Prices[___], Prices[___], 0)`'],
      explain: '`XLOOKUP` takes the code from its own row (`[@Code]`), looks in `Prices[Code]` and returns the price; for an unknown code it returns `0`, and the total is `0` too. The order of rows in the price list does not matter.'
    },
    'm9-t06': {
      title: 'Total in the total row: SUBTOTAL',
      prompt: '`A1:C9` is a table `Sales` (`Item`, `Qty`, `Amount`) with a **total row** (row `9`). In cell `C9` (the total of the `Amount` column) enter a formula that adds up the column but ignores rows hidden by a filter. Use `SUBTOTAL`.',
      hints: ['You need a sum that does not count rows hidden by a filter.', 'The function is `SUBTOTAL`, the first argument is the action code; for a sum without hidden rows it is `109`.', '`=SUBTOTAL(___, Sales[Amount])`'],
      explain: '`=SUBTOTAL(109, Sales[Amount])` is exactly the formula Excel puts in the total row when you choose `Sum`. With a filter the total recalculates for the visible rows, while `SUM` would count the hidden ones too.'
    },
    'm9-t07': {
      title: 'How many amounts are not filled in',
      prompt: '`A1:B9` is a table `Sales` (`Item`, `Amount`). Some amounts are missing or written as text. In `E2` count how many data rows of the table **do not contain a number** in `Amount`.',
      hints: ['All rows minus the rows with numbers.', '`ROWS` counts the rows of a range, `COUNT` counts numbers.', '`=ROWS(Sales[Amount]) - ___(Sales[Amount])`'],
      explain: '`ROWS(Sales[Amount])` is the number of data rows (without the header), `COUNT` counts only numbers; the difference is the empty and text cells. Adding rows to the table breaks nothing.',
      sheetText: { E1: 'No number' }
    },
    'm9-t08': {
      title: 'What @ means in a formula',
      prompt: 'In the table `Sales` the `Total` column has the formula `=[@Qty]*[@Price]`. What does `@` mean?',
      options: [
        'Multiplying the values of all rows of the `Qty` and `Price` columns',
        'The value of the column from the same row where the formula is',
        'A reference to the first row of the table',
        'A reference to the total row'
      ],
      hints: ['The formula is the same in all rows, but the results differ.', 'Read the `@` sign as "in this same row".', 'A whole column is written without `@`, like `Sales[Qty]`.'],
      explain: '`[@Qty]` is the value of `Qty` from the current row. That is why the same formula in every row calculates its own total. A whole column is written without `@`: `Sales[Qty]`.'
    },
    'm9-t09': {
      title: 'The last value of a column',
      prompt: '`A1:B5` is a table `Sales` (`Item`, `Amount`). What will the formula below return? Enter a number.',
      hints: ['`ROWS` counts the data rows of the column, without the header.', '`INDEX(column, n)` takes the n-th value - here n equals the number of rows.', 'You need the value from the very last data row.'],
      explain: '`ROWS(Sales[Amount])` = 4 (the header is not included), `INDEX(…, 4)` is the fourth value, `40`. Add a row to the table and the formula will return its amount.'
    },
    'm9-t10': {
      title: 'Remove Duplicates: how many rows will remain',
      prompt: 'Open `datasets/messy.xlsx`, the `Orders` sheet (`A1:H121`). Copy the sheet and apply {{Data > Remove Duplicates}} on **all** columns (there are headers). How many data rows (without the header) remain? The answer is a whole number.',
      hints: ['Excel removes only rows that match in all columns and keeps the first of each group.', 'The dialog shows how many repeats were found and how many values remain.', 'After OK Excel shows a message with the result: how many repeats were removed and how many unique values remain ("… unique values remain").'],
      explain: 'The repeats in this workbook are full copies of rows (the same `OrderID` and other fields), so there are as many unique rows as unique `OrderID`s. `Remove Duplicates` does not tell case apart, but it does tell extra spaces apart.'
    },
    'm9-t11': {
      title: 'Text to Columns: the sum of numbers in codes',
      prompt: 'Open `datasets/messy.xlsx`, the `Contacts` sheet (`A1:D41`). The `Code` column looks like `RU-MSK-0012`. Split it with {{Data > Text to Columns}} by the delimiter `-` and add up the numbers from the last part (`0012` → `12`). The answer is a whole number.',
      hints: ['The delimiter is a hyphen, you will get three columns.', 'The third column becomes a number, the leading zeros disappear; add it with `SUM`.', 'Select the whole third column (`F2:F41`: `Code` in column `D` splits into `D`, `E`, `F`) and look at the sum in the status bar.'],
      explain: 'The wizard splits the code into `RU`, the city and the number. The number becomes a numeric value, leading zeros are not needed. You can also add it all with a formula: `RIGHT(…, 4)` takes the last four digits, `VALUE` turns them into numbers.'
    },
    'm9-t12': {
      title: 'A highlight rule: how many Price cells are greater than 4',
      prompt: 'Open `datasets/messy.xlsx`, the `Orders` sheet. Select `G2:G121` (`Price`) and apply {{Home > Conditional Formatting > Highlight Cells Rules > Greater Than}} with the value `4`. How many cells were highlighted (repeated prices are not removed - every cell counts)? The answer is a whole number.',
      hints: ['Only prices strictly greater than `4` count; an empty price is not highlighted.', 'A formula with the same condition counts the highlighted cells.', '`=COUNTIF(G2:G121, ">4")`'],
      explain: 'The rule colors cells with `Price > 4`; `Price = 4` and an empty cell do not turn red. Color is not data: you can count the highlighted cells only by repeating the condition in a formula, like `COUNTIF(G2:G121, ">4")`.'
    },
    'm9-t13': {
      title: 'Filter by city: how many records are visible',
      prompt: 'Open `datasets/messy.xlsx`, the `Orders` sheet. Turn on {{Data > Filter}} and in the `City` column keep only `Kazan`. How many data rows (without the header) are visible? The answer is a whole number.',
      hints: ['In the filter value list case is not distinguished: `Kazan` and `kazan` are one item.', 'The number of visible records is shown in the status bar on the left: "… of 120 records found".', 'Check it with the formula `=SUBTOTAL(103, A2:A121)` under the table, or with `COUNTIF`.'],
      explain: 'The autofilter does not tell case apart, so `kazan` and `KAZAN` also fall into `Kazan`. `COUNTIF` does not tell case apart either and gives the same result. But `Kazan ` with a space would be a separate item.'
    },
    'm9-t14': {
      title: 'Circle Invalid Data: customers with extra spaces',
      prompt: 'Open `datasets/messy.xlsx`, the `Orders` sheet. Select `C2:C121` (`Customer`), set {{Data > Data Validation}} → {{Custom}} with the formula `=LEN(C2)=LEN(TRIM(C2))` and click {{Circle Invalid Data}}. How many cells are circled? The answer is a whole number.',
      hints: ['`TRIM` removes spaces at the edges and extra ones inside - the text length changes.', 'The rule is broken by cells where `LEN` before and after `TRIM` differs.', 'Empty cells are not circled by default ({{Ignore blank}}), and their `LEN` is `0` anyway.'],
      explain: 'A cell breaks the rule when there is a space at the start, at the end or a double space inside - `TRIM` shortens such a value. The formula `SUMPRODUCT(--(LEN(…)<>LEN(TRIM(…))))` counts these cells the same way.'
    }
  }
});
