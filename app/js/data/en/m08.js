/* EN: module 8 "Lookup and references" - lessons and tasks. Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm08-lookup': {
      title: 'Lookup and references',
      summary: 'VLOOKUP and why XLOOKUP is better, INDEX + MATCH, XMATCH, approximate and two-way lookup.'
    }
  },
  lessons: {
    'l08-vlookup': {
      title: 'VLOOKUP and HLOOKUP: the classics and their traps',
      goal: 'Find a value by key with `VLOOKUP` and `HLOOKUP`, know the three main traps, and understand why `XLOOKUP` is better in Microsoft 365.',
      body: [
        '## Why\nYou have two tables: orders (product code and quantity) and a price list (code and price). You need to pull the price into every order. Excel has lookup functions for this. `VLOOKUP` is the best known of them: you will meet it in almost any workbook written by someone else. At work this is how people pull a price, a department or an exchange rate by code without retyping the data by hand.\n\n```sheet\n# Before: orders have no price. After: C2 pulled the price from the price list by code K3\nCode | Qty | Price | | Code | Price\nK3 | 3 | [30] | | K1 | 10\nK1 | 2 | 10 | | K2 | 20\nK5 | 1 | 50 | | K3 | 30\n | | | | K4 | 40\n | | | | K5 | 50\n```',
        '## The formula step by step\n```excel\n=VLOOKUP(A2, $E$2:$F$6, 2, FALSE)\n```\nThe arguments in order:\n1. `lookup_value` - what to look for (`A2`, the code from the order);\n2. `table_array` - the table; the value is searched **in its first column**;\n3. `col_index_num` - the number of the column **inside the table** to take the result from (`1` is the key itself, `2` is the next one);\n4. `range_lookup` - `FALSE` for an exact match.\n\nHow Excel calculates `C2`: it takes `K3` from `A2`, goes down the first column of the price list `E2:E6`, finds `K3` in its third row (`E4`), and from that row returns the value of the table\'s second column (`F4`) - `30`.',
        'Lock the table with `$` ([[absolute-reference|absolute reference]]) so it does not shift when you drag the formula, and leave the lookup value relative. The result is an ordinary value: `=B2*VLOOKUP(A2, $E$2:$F$6, 2, FALSE)` multiplies the quantity by the price found.',
        '`HLOOKUP` works the same way, but for tables where the headers are **in the first row** rather than in the first column. Instead of a column number you give a **row** number: `=HLOOKUP("Apr", $B$1:$F$3, 3, FALSE)` finds `Apr` in the top row and returns the value from the third row of the table.\n\n```sheet\n# HLOOKUP: Apr is found in the top row, 125 is taken from the third row of the table\nMonth | Jan | Feb | Mar | Apr | May\nPlan | 100 | 110 | 120 | 130 | 140\nActual | 95 | 115 | 118 | [125] | 150\n```',
        '## Three traps\n**1. Forgetting `FALSE`.** If the fourth argument is omitted, `VLOOKUP` treats it as `TRUE` - an approximate match that relies on a sorted first column. On unsorted codes it returns the wrong row or `#N/A`, with no warning. Always write `FALSE` when you look for an exact key.',
        '**2. The column number is just a number.** It is counted from the first column of the *table*, not of the sheet. If you insert a column inside the table, the range expands but the number stays the same, and the formula quietly returns neighboring data. A number larger than the table width gives `#REF!`.\nExample: an empty column was inserted between the key and the price. The formula with number `2` now looks at that empty column and returns `0`, not the price. There is no error, so the swap is hard to notice.',
        '**3. Only to the right.** The result is always to the right of the key (or in the key column itself). If you want to find an ID by last name and the ID is to the left of the name, `VLOOKUP` cannot help (that is what `INDEX` + `MATCH` solves).',
        'Also remember: with duplicate keys the **first** match is taken; the text "K01" and "K01 " (with a space) are different keys; the number `5` and the text `"5"` are different too (convert the types, see module 1).',
        '## Why XLOOKUP is better\nMicrosoft 365 has `XLOOKUP` (lesson 3): it matches exactly by default, needs no column numbers, can look to the left, and can substitute a value for `#N/A` by itself. `VLOOKUP` is worth knowing because it appears in other people\'s files and works in every version of Excel, but in new formulas choose `XLOOKUP`.',
        '## Common mistakes\n- `#N/A` for a key that "seems to exist": the price list has `K1`, while the order has `K1 ` with a trailing space; a number stored as text; a forgotten `FALSE` on unsorted data. `=LEN(A2)` will reveal the extra character.\n- The table is not locked with `$` and "slides" down when you drag the formula, so the last keys stop being found.\n- `table_array` includes the header and "extra" columns - the column number is counted from them.'
      ].join('\n\n'),
      steps: [
        'In `A1:B3` enter a price list: codes `K3`, `K1`, `K2` (out of order) and prices `30`, `10`, `20`.',
        'In `D1` enter `K1`, in `E1` enter `=VLOOKUP(D1, $A$1:$B$3, 2, FALSE)`: you get `10`.',
        'Remove `FALSE` (`=VLOOKUP(D1, $A$1:$B$3, 2)`) and see what changes on unsorted codes.',
        'Change the column number to `3` and look at the error.'
      ]
    },
    'l08-index-match': {
      title: 'INDEX + MATCH: flexible lookup in any direction',
      goal: 'Build a lookup from `MATCH` (finds the position) and `INDEX` (returns the value at a position), including to the left of the key.',
      body: [
        '## Why\n`VLOOKUP` has three weak spots: it only looks right, the column number is a hard-coded number, and it is fragile when columns are inserted. The `INDEX` + `MATCH` pair has none of the three, and people used it before `XLOOKUP` appeared. In other people\'s workbooks it is as common as `VLOOKUP`. At work: find an employee ID by last name when the ID is to the left of the name.\n\n```sheet\n# MATCH found Sidorov in row 3 of the list, INDEX took the 3rd ID\nID | Surname | | Look for | MATCH | INDEX\n101 | Ivanov | | Sidorov | [3] | [103]\n102 | Petrov\n103 | Sidorov\n104 | Kozlov\n105 | Orlov\n106 | Belov\n```',
        '## How it works\n`MATCH(lookup_value, range, 0)` returns the **position** of a value in a one-dimensional range (the first match). The last argument `0` means an exact match (`1` is ascending, `-1` is descending; the default is `1`, just like `TRUE` in `VLOOKUP`, so always write `0`).\n`INDEX(range, row_number, [column_number])` returns the value of a cell by its number inside the range.',
        '```excel\n=MATCH("Sidorov", $B$2:$B$7, 0)\n=INDEX($A$2:$A$7, 3)\n=INDEX($A$2:$A$7, MATCH("Sidorov", $B$2:$B$7, 0))\n```\nThe `MATCH` formula finds the position of the name (for example, `3`), the `INDEX` formula takes the third value from the ID column, and the combined one joins them: "find the position in the name column - and take the value at the same position in the ID column". The ranges must be the **same height** and start on the same row.\n\nStep by step: Excel first calculates the inner `MATCH` and gets `3`; then it passes it to `INDEX`, which returns the third value of the ID column - `103`.',
        '## Why it is better than VLOOKUP\n- **Any direction:** the result range can be to the left or to the right of the lookup range.\n- **No column number:** the result is a separate column, and the reference to it shifts by itself when columns are inserted.\n- **One column, not the whole table:** the formula is lighter and easier to read.',
        'If `INDEX` gets a two-dimensional range, the second number is the column. `INDEX(range, 0, 3)` returns the entire third column, and `INDEX(range, 2, 0)` returns the entire second row. This is used in two-way lookup (lesson 4).',
        '## Common mistakes\n- The lookup range and the result range are offset (`INDEX` looks in `$A$3:$A$8` while `MATCH` looks in `$B$2:$B$7`): position `3` now points to the third cell starting from `A3`, that is `104` instead of `103`. There is no error, the answer is just somebody else\'s.\n- Forgetting `0` in `MATCH`: an approximate match on unsorted data gives a wrong position.\n- Dragging the formula without `$` - the ranges shift.\n- `#N/A` - the key is not in the range; catch it with `IFNA` (module 4).'
      ].join('\n\n'),
      steps: [
        'In `A1:B4` enter "ID - surname" pairs (the ID on the left).',
        'In `D1` enter a surname, in `E1` enter `=MATCH(D1, $B$1:$B$4, 0)`: you will see the position.',
        'In `F1` enter `=INDEX($A$1:$A$4, E1)`, then combine both formulas into one.',
        'Insert a column between `A` and `B` and make sure the formula keeps working.'
      ]
    },
    'l08-xlookup': {
      title: 'XLOOKUP and XMATCH: modern lookup',
      goal: 'Write `XLOOKUP` with `if_not_found`, `match_mode` and `search_mode`, find the last match, and get a position with `XMATCH`.',
      body: [
        '## Why\n`XLOOKUP` is the successor of `VLOOKUP`, `HLOOKUP` and the `INDEX`/`MATCH` pair. It is in Microsoft 365 and Excel 2021 and newer; Excel 2019 and older do not have it. If the workbook is opened in an old version, the formula shows `#NAME?`. At work: pull a price by code and immediately show "Not in price list" instead of `#N/A`.\n\n```sheet\n# XLOOKUP found K4, and for K9 there is nothing in the price list so it returned the text from the fourth argument\nCode | Item | Price | | Look for | Result\nK1 | Tea | 120 | | K4 | [300]\nK2 | Coffee | 250 | | K9 | [Not in price list]\nK3 | Cocoa | 180\nK4 | Honey | 300\nK5 | Sugar | 60\n```',
        '## The formula step by step\n```excel\n=XLOOKUP(E2, $A$2:$A$6, $C$2:$C$6, "Not in price list")\n```\nArguments:\n1. `lookup_value` - what to look for;\n2. `lookup_array` - where to look (one column or one row);\n3. `return_array` - where to take the result from (the same size, on **any** side);\n4. `if_not_found` - what to return if nothing is found (instead of `#N/A`);\n5. `match_mode` - the comparison mode;\n6. `search_mode` - the search direction.',
        'The first three are required, the rest are optional. The search is **exact by default** - you do not need to write `FALSE`, and you do not need column numbers at all: you point to the result column itself.',
        '## match_mode\n- `0` - exact match (the default);\n- `-1` - exact or the next **smaller** value;\n- `1` - exact or the next **larger** value;\n- `2` - wildcards (`*`, `?`) in the lookup value.\nWith `-1` and `1` no sorting is needed - unlike the approximate `VLOOKUP`.',
        '## search_mode\n- `1` - top to bottom, first match (the default);\n- `-1` - **bottom to top**, that is, the last match;\n- `2` and `-2` - binary search ascending/descending; they require sorted data and are not needed in everyday work.\nThe task "a customer\'s last order" is solved with one argument: `=XLOOKUP(E2, $A$2:$A$9, $B$2:$B$9, "", 0, -1)`. About `""` in the fourth argument: an empty string means "show nothing".\n\n```sheet\n# Anna appears three times: with -1 the last row is taken (300), by default the first (100)\nCustomer | Amount\nAnna | 100\nBoris | 200\nAnna | 150\nAnna | [300]\n```\nFor this sheet `=XLOOKUP("Anna", $A$2:$A$5, $B$2:$B$5, "", 0, -1)` returns `300`, and without the last two arguments it returns `100`.',
        'If `return_array` is several columns (`$B$2:$D$6`), `XLOOKUP` returns the whole row and the result "spills" into neighboring cells (a dynamic array, covered in a separate module).',
        '## XMATCH\n`XMATCH(lookup_value, lookup_array, [match_mode], [search_mode])` is the successor of `MATCH`: it returns a position, the modes are the same as in `XLOOKUP`, and the **default is an exact match** (for `MATCH` it is approximate). It is used together with `INDEX`: `=INDEX($A$2:$A$7, XMATCH(D2, $B$2:$B$7))`. For the codes from the sheet above, `=XMATCH("K4", $A$2:$A$6)` returns `4`.',
        '## Common mistakes\n- `lookup_array` and `return_array` of different length - `#VALUE!`.\n- Expecting `if_not_found` to catch errors *inside* the found cell: it reacts only to "not found".\n- The found result cell is empty - `XLOOKUP` returns `0`, not an empty string.\n- You searched for `K4 ` with a space: you will see "Not in price list" even though the code is in the price list. The text in the fourth argument also masks such data errors.\n- `XLOOKUP` is not case-sensitive: `k4` and `K4` are the same to it.\n- The workbook goes to a colleague with an old Excel - the formula will not calculate.'
      ].join('\n\n'),
      steps: [
        'Enter a price list of five codes and prices, and in a separate cell a code that is not in the price list.',
        'Write `=XLOOKUP(code, codes, prices)` - you get `#N/A`.',
        'Add the fourth argument `"Not in price list"` and look at the result.',
        'Add a duplicate to the list of codes and compare the result with `search_mode` `1` and `-1`.'
      ]
    },
    'l08-approx': {
      title: 'Approximate and two-way lookup',
      goal: 'Pick a value from a scale (discounts, grades) and look up at the intersection of a row and a column.',
      body: [
        '## Why\n"The discount depends on the order amount", "score to grade", "tax rate by income". There is no key match here: you need to find the **step of the scale** that the value falls into. Another common task is a "product x size -> price" table.\n\n```sheet\n# The scale is in E:F (lower bounds), B holds the discount found; 499.99 fell into step 100, 500 into step 500\nAmount | Discount | | From | Discount\n50 | [0%] | | 0 | 0%\n100 | [5%] | | 100 | 5%\n499.99 | [5%] | | 500 | 10%\n500 | [10%] | | 1000 | 15%\n2500 | [15%]\n```',
        '## Approximate match\nThe scale is stored in a table whose first column holds the **lower bounds** in ascending order:\n```excel\n=VLOOKUP(A2, $E$2:$F$5, 2, TRUE)\n```\nWith `TRUE` (or without the fourth argument) `VLOOKUP` takes the row with the largest bound that does **not exceed** the lookup value. For an amount of 499.99 that is the step `100`, and for exactly `500` it is the step `500`. Conditions: the first column is sorted ascending ({{Data > Sort}}), and the first bound is not larger than the smallest lookup value - otherwise `#N/A`. Start the scale with `0`.\nHow Excel calculates `499.99`: it looks at the bounds `0`, `100`, `500`, `1000`, picks the largest one not exceeding `499.99` - that is `100` - and returns `5%` from the adjacent column. If the scale started at `100`, an amount of `50` would give `#N/A`: there is no suitable step.',
        '`MATCH(value, bounds, 1)` has the same effect - it returns the position of the step, and `INDEX` fetches the grade: `=INDEX($F$2:$F$5, MATCH(A2, $E$2:$E$5, 1))`. In `XLOOKUP` the same job is done by `match_mode` `-1` ("exact or next smaller"): `=XLOOKUP(A2, $E$2:$E$5, $F$2:$F$5, , -1)` - no sorting is required there.',
        'The main risk is **broken sorting**: on an unsorted scale an approximate lookup quietly returns wrong values. Check the edge cases: an amount exactly on a bound, less than the first bound, more than the last.',
        '## Two-way lookup\nA price table: products in rows, sizes in columns. You need the price for a pair. Two `MATCH` calls - the row and the column, `INDEX` - the intersection:\n```excel\n=INDEX($B$2:$D$5, MATCH(F2, $A$2:$A$5, 0), MATCH(G2, $B$1:$D$1, 0))\n```\nThe matrix `$B$2:$D$5` is **without** headers, and `MATCH` searches the row headers (`$A$2:$A$5`) and the column headers (`$B$1:$D$1`).\n\n```sheet\n# Hoodie, size M: the first MATCH gives row 2, the second gives column 2, at the intersection 1450\nProduct | S | M | L | | Product | Size | Price\nT-shirt | 500 | 550 | 600 | | Hoodie | M | [1450]\nHoodie | 1300 | 1450 | 1600\nCap | 300 | 320 | 340\nSocks | 100 | 110 | 120\n```',
        'The same with `XLOOKUP`: one lookup returns a row, the other picks a column from it: `=XLOOKUP(G2, $B$1:$D$1, XLOOKUP(F2, $A$2:$A$5, $B$2:$D$5))`. The inner `XLOOKUP` returns the whole product row, and the outer one finds the needed size in it.',
        '## Common mistakes\n- The scale is not sorted, or the bounds are set as "up to" instead of "from".\n- A boundary value fell into the wrong step - decide whether the bound is included, and test it.\n- The headers got into the matrix - the result is shifted: `INDEX` counts positions from the first cell of the matrix, so instead of the price of `Hoodie` in `M` you get a neighboring one.\n- The size names in the data and in the headers differ in case or by a space - `#N/A`.'
      ].join('\n\n'),
      steps: [
        'Enter a discount scale: `0 - 0`, `100 - 5%`, `500 - 10%`, `1000 - 15%`.',
        'Plug the amounts `50`, `100`, `499.99`, `500`, `2500` into `=VLOOKUP(amount, scale, 2, TRUE)`.',
        'Shuffle the rows of the scale and see what changes.',
        'Build a "product x size" matrix and find a price with `INDEX` + `MATCH` + `MATCH`.'
      ]
    },
    'l08-careful': {
      title: 'INDIRECT, OFFSET, CHOOSE, ROW, COLUMN: be careful',
      goal: 'Know what `CHOOSE`, `ROW`, `COLUMN`, `ADDRESS`, `OFFSET` and `INDIRECT` are for, and understand why the last two are dangerous.',
      body: [
        '## Why\nIn other people\'s workbooks you will meet formulas that "build a cell address from text" or "shift by N rows". You need to understand how they work - and why they are best avoided in new formulas.',
        '## Safe helpers\n- `ROW()` is the row number of the current cell, `ROW(A5)` is the row of a reference (`5`); `COLUMN()` and `COLUMN(C1)` are the same for columns. Numbering that does not depend on position: `=ROW()-1` gives 1, 2, 3... going down from the second row.\n- `ROWS(A2:A10)` and `COLUMNS(A2:C2)` are the number of rows and columns in a range (`9` and `3`).\n- `CHOOSE(index_num, value1, value2, ...)` picks by number: `=CHOOSE(2, "low", "mid", "high")` returns `mid`. Good for short lists instead of nested `IF`.\n- `ADDRESS(row, column)` is an address as text: `=ADDRESS(3, 2)` gives `$B$3`.\n\n```sheet\n# What the safe helpers return\nFormula | Result\n=ROW(A5) | [5]\n=COLUMN(C1) | [3]\n=ROWS(A2:A10) | [9]\n=CHOOSE(2, "low", "mid", "high") | [mid]\n=ADDRESS(3, 2) | [$B$3]\n```',
        '## Dangerous: OFFSET and INDIRECT\n`OFFSET(reference, rows, cols, [height], [width])` returns a reference shifted from the starting one: `=OFFSET(A1, 2, 1)` is `B3`. `INDIRECT("A" & ROW()+1)` builds an address from **text** and returns the value of that cell.\n\n```sheet\n# =OFFSET(A1, 2, 2): from A1 two rows down and two columns right, that is C3\n1 | 2 | 3\n4 | 5 | 6\n7 | 8 | [9]\n```',
        'Why "be careful":\n- **Volatility.** Both functions recalculate on any change in the workbook (like `TODAY` and `RAND`). In large workbooks this slows everything down.\n- **Fragility.** The `INDIRECT` address is ordinary text: when you insert rows or rename a sheet, Excel will not fix it. For example, `=INDIRECT("B3")` after a row is inserted above row `3` still looks at `B3`, although your data moved to `B4`: you get `0` from an empty cell or someone else\'s value, with no error. The cell that `OFFSET` or `INDIRECT` finally points to is not shown by {{Trace Precedents}}.\n- **Readability.** Someone else\'s formula with `OFFSET` and `INDIRECT` is hard to understand.',
        'What to use instead: a dynamic range - `INDEX` (`A2:INDEX(A:A, n)`), lookup - `XLOOKUP`, choosing a sheet - separate formulas or Power Query. `INDIRECT` is rarely justified (for example, a drop-down list by range name); remember it as an exception.',
        '## Common mistakes\n- `INDIRECT` pointing to a closed workbook gives `#REF!`; with a sheet whose name contains spaces you need apostrophes in the address text.\n- `OFFSET` with zero height - `#REF!`.\n- `ROW()` in a formula pasted from another position returns the new row - this is not a "bug" but a feature.\n- Numbering with `ROW()-1` breaks when a row is inserted above the table - `ROWS($A$2:A2)` is sometimes more reliable.'
      ].join('\n\n'),
      steps: [
        'In `A1` enter `=ROW()`, in `B1` enter `=COLUMN()`, in `C1` enter `=CHOOSE(2, "low", "mid", "high")`.',
        'In `D1` enter `=ADDRESS(3, 2)`.',
        'In `E1` enter `=OFFSET(A1, 2, 1)` and in `E2` enter `=INDIRECT("B3")`: both point to `B3`.',
        'Insert a row above row `3` and compare: did `OFFSET` and `INDIRECT` stay on `B3` or move?'
      ]
    }
  },
  tasks: {
    'm8-t01': {
      title: 'Price by code: VLOOKUP',
      prompt: '`A1:C7` is a price list (code, name, price); the codes are not in order. `E2:E4` holds product codes. In `F2` find the price by code and drag the formula down to `F4`.',
      hints: [
        'You need a lookup in the first column of the table that returns a value from another column.',
        'The function is `VLOOKUP(lookup_value, table, column_number, exact)`; the price is the third column of the table.',
        'Template: `=VLOOKUP(E2, $A$2:$C$7, 3, ___)`. For an exact match the last argument is `FALSE`.'
      ],
      explain: '`FALSE` at the end means an exact match. Without it `VLOOKUP` searches approximately and on unsorted codes returns somebody else\'s price or `#N/A`. We lock the table with `$` so it does not "slide" when the formula is dragged.',
      strings: { 'Код': 'Code', 'Товар': 'Item', 'Цена': 'Price', 'Блокнот': 'Notebook', 'Ручка': 'Pen', 'Папка': 'Folder', 'Степлер': 'Stapler', 'Маркер': 'Marker', 'Скотч': 'Tape' }
    },
    'm8-t02': {
      title: 'Actual by month: HLOOKUP',
      prompt: '`A1:F3` is a table by month: names in row 1, plan in row 2, actual in row 3. `A6:A8` holds months. In `B6` find the **actual** for the month in `A6` and drag down to `B8`.',
      hints: [
        'The data lies in rows, and the lookup value is in the top row of the table.',
        'This is `HLOOKUP`: it searches the first row and takes the value from the row with the given number.',
        'Template: `=HLOOKUP(A6, $B$1:$F$3, ___, FALSE)` - count the number from the first row of the table.'
      ],
      explain: '`HLOOKUP` is a "horizontal" `VLOOKUP`: it searches the first row of the table, and the third argument is the **row** number (here 3 is the "Actual" row). The month names are not in alphabetical order, so an exact match `FALSE` is needed.',
      strings: { 'Месяц': 'Month', 'План': 'Plan', 'Факт': 'Actual' }
    },
    'm8-t03': {
      title: 'Order total: quantity x price from the price list',
      prompt: '`A2:B5` holds orders (code and quantity). `E2:F6` is the price list (codes not in order). In `C2` calculate the order total (quantity x price from the price list) and drag down to `C5`.',
      hints: [
        'You need to find the price in the price list by code, and then multiply by the quantity.',
        '`VLOOKUP` can be nested in a multiplication: `B2*VLOOKUP(...)`.',
        'Template: `=B2*VLOOKUP(A2, $E$2:$F$6, ___, FALSE)`.'
      ],
      explain: '`VLOOKUP` returns an ordinary number, so it can be multiplied like any cell. The price list is locked with `$`, the code `A2` is not: it must change when the formula is dragged.',
      strings: { 'Код': 'Code', 'Кол-во': 'Qty', 'Сумма': 'Total', 'Цена': 'Price' }
    },
    'm8-t04': {
      title: 'Lookup to the left: INDEX + MATCH',
      prompt: '`A1:B7` lists employees: the employee ID on the left, the surname on the right. `D2:D4` holds surnames. In `E2` find the ID by surname and drag down to `E4`. `VLOOKUP` cannot look to the left - use `INDEX` and `MATCH`.',
      hints: [
        'The lookup value (surname) is to the right of the result (ID) - `VLOOKUP` only looks to the right.',
        '`MATCH(surname, surname_column, 0)` gives the row number, `INDEX(ID_column, row_number)` returns the value.',
        'Template: `=INDEX($A$2:$A$7, MATCH(D2, $B$2:$B$7, ___))`.'
      ],
      explain: '`MATCH` with type `0` searches exactly and returns the position in the list, `INDEX` takes the value at that position from any other column - including one to the left. Both ranges have the same height and are locked.',
      strings: {
        'Номер': 'ID', 'Фамилия': 'Surname',
        'Иванова': 'Ivanova', 'Петров': 'Petrov', 'Сидоров': 'Sidorov', 'Кузнецова': 'Kuznetsova', 'Смирнов': 'Smirnov', 'Попов': 'Popov',
        'Орлов': 'Orlov', 'Яковлев': 'Yakovlev', 'Белова': 'Belova', 'Власов': 'Vlasov', 'Гусева': 'Guseva', 'Дроздов': 'Drozdov'
      }
    },
    'm8-t05': {
      title: 'A column was inserted: what breaks',
      prompt: 'The price list is in `E:G` (code, name, price). The price is taken with `=VLOOKUP(A2, $E:$G, 3, FALSE)`. Then a new column was inserted between the name and the price. What happens?',
      options: [
        'Nothing: Excel will change `3` to `4` by itself',
        'The range expands to `$E:$H`, but the number `3` stays - the formula starts returning data from the new column',
        'The formula returns `#REF!`',
        'The formula returns `#N/A` in all rows'
      ],
      hints: [
        'Excel can adjust references to ranges when columns are inserted.',
        'But the column number is just a number in the formula, not a reference.',
        'An insertion inside the range expands it, and the "third column" is now the new one.'
      ],
      explain: 'The reference `$E:$G` expands to `$E:$H`, but `3` is an ordinary number and does not change, so the formula quietly returns the value from the new (inserted) column. There will be no error - and that is the worst case. `INDEX/MATCH` and `XLOOKUP` refer to the result column directly and do not suffer from insertions.'
    },
    'm8-t06': {
      title: 'Price or "Not in price list": XLOOKUP',
      prompt: '`A2:C6` is a price list (code, name, price). `E2:E5` holds codes to look up; some of them may be missing from the price list. In `F2` return the price, and if the code is not there - the text `Not in price list`. Drag the formula down to `F5`.',
      hints: [
        'You need a lookup that can return your own value if nothing is found.',
        'In `XLOOKUP` the fourth argument is `if_not_found`.',
        'Template: `=XLOOKUP(E2, $A$2:$A$6, $C$2:$C$6, "___")`.'
      ],
      explain: '`XLOOKUP(lookup_value, lookup_array, return_array, if_not_found)`: an exact match by default, and `#N/A` is replaced by your text. A price of `0` is a found value, not "absence"; `K105 ` with a trailing space is a different code, and it is not in the price list.',
      strings: { 'Нет в прайсе': 'Not in price list', 'Код': 'Code', 'Товар': 'Item', 'Цена': 'Price', 'Блокнот': 'Notebook', 'Ручка': 'Pen', 'Папка': 'Folder', 'Степлер': 'Stapler', 'Маркер': 'Marker' }
    },
    'm8-t07': {
      title: 'A customer\'s last order',
      prompt: '`A2:B9` is an order log (customer and amount), new orders at the bottom. Customers repeat. `E2:E4` holds customers. In `F2` find the amount of the customer\'s **last** order, and if the customer is not in the log - an empty string `""`. Drag down to `F4`.',
      hints: [
        'By default the search goes top to bottom and stops at the first match.',
        'In `XLOOKUP` the sixth argument `search_mode` sets the direction; `-1` goes from the end to the start.',
        'Template: `=XLOOKUP(E2, $A$2:$A$9, $B$2:$B$9, "", 0, ___)`: the fifth argument `0` is an exact match.'
      ],
      explain: '`search_mode` = `-1` searches from the end of the list, so the **last** occurrence is found. `VLOOKUP` cannot do this: it always takes the first one. The fifth argument `0` is an exact match, the fourth `""` is what to return if the customer is not there.',
      strings: { 'Клиент': 'Customer', 'Сумма': 'Amount', 'Последний заказ': 'Last order', 'Анна': 'Anna', 'Борис': 'Boris', 'Вера': 'Vera', 'Денис': 'Denis', 'Елена': 'Elena' }
    },
    'm8-t08': {
      title: 'Discount by scale',
      prompt: '`E2:F5` is a discount scale: order amount "from" and the discount, sorted ascending. `A2:A7` holds order amounts. In `B2` find the discount from the scale (for an amount exactly on a bound, the discount of that step) and drag down to `B7`.',
      hints: [
        'An exact match is not needed here: the amount falls "into a step".',
        'An approximate lookup takes the nearest value that is **not greater** than the lookup value; the scale must be ascending.',
        'Template: `=VLOOKUP(A2, $E$2:$F$5, 2, ___)`. `XLOOKUP` with the fifth argument `-1` ("exact or next smaller") also works.'
      ],
      explain: 'The approximate `VLOOKUP` (`TRUE`) finds the last step whose threshold is not greater than the amount: 499.99 gives step 100, and exactly 500 gives step 500. This only works when the thresholds are sorted ascending.',
      strings: { 'Сумма': 'Amount', 'Скидка': 'Discount', 'От': 'From' }
    },
    'm8-t09': {
      title: 'MATCH on a scale',
      prompt: '`A1:A5` holds grade bounds in ascending order: `0`, `60`, `70`, `80`, `90`. What does the formula below return? Enter a number.',
      hints: [
        'Type `1` is an approximate match on ascending data.',
        'It looks for the largest value that is not greater than `79`.',
        'The result is the position of that value in the list, not the value itself.'
      ],
      explain: 'The largest bound not exceeding 79 is `70`, and it is third in the list. `MATCH` returns the **position** (3), not the value; with it `INDEX` can fetch the grade from an adjacent column.'
    },
    'm8-t10': {
      title: 'Two-way lookup: product and size',
      prompt: '`A1:D5` is a price matrix: products in rows, sizes (`S`, `M`, `L`) in columns. `F2:G4` holds "product, size" pairs. In `H2` find the price at the intersection and drag down to `H4`.',
      hints: [
        'You need two numbers: the product row and the size column.',
        '`INDEX(matrix, row, column)`; each number is found by its own `MATCH`.',
        'Template: `=INDEX($B$2:$D$5, MATCH(F2, $A$2:$A$5, 0), MATCH(G2, ___, 0))`.'
      ],
      explain: 'The first `MATCH` looks up the product among the row names, the second looks up the size among the column headers, and `INDEX` takes the cell at their intersection. The matrix `B2:D5` is **without** headers, otherwise the numbers shift.',
      strings: { 'Товар': 'Product', 'Размер': 'Size', 'Цена': 'Price', 'Футболка': 'T-shirt', 'Кепка': 'Cap', 'Куртка': 'Jacket', 'Шарф': 'Scarf' }
    },
    'm8-t11': {
      title: 'What is wrong with OFFSET and INDIRECT',
      prompt: 'Which statement about `OFFSET` and `INDIRECT` is true?',
      options: [
        'They are "volatile": they recalculate on every recalculation of the workbook, even if their arguments did not change, and slow down large workbooks',
        'They are faster than `INDEX`, so it pays to replace `INDEX` with them everywhere',
        'The text in `INDIRECT("A1")` shifts by itself when rows are inserted above `A1`',
        'They only work in Excel for Windows'
      ],
      hints: [
        'Recall the word "volatile" functions.',
        '`INDIRECT` gets the address as **text** - and Excel does not edit text inside formulas on insertions.',
        'The less often it recalculates, the faster the workbook; these functions recalculate always.'
      ],
      explain: '`OFFSET` and `INDIRECT` are volatile (like `TODAY` and `RAND`): they are always recalculated. The address in `INDIRECT` is ordinary text, so inserting rows and columns will not fix it, and the formula "breaks" silently. Wherever you can, use `INDEX`, `XLOOKUP` and tables.'
    },
    'm8-t12': {
      title: 'Price of the product from order 1050',
      prompt: 'Open `datasets/shop.xlsx`. Order no. `1050` is on the `Sales` sheet (column `OrderID`). Find its product code (`ProductID`), then use that code on the `Products` sheet to find the **price** (`Price`). Enter the number (no rounding needed: the price has one decimal place). The solution is one formula with two lookups (`XLOOKUP` inside `XLOOKUP`, or `INDEX`/`MATCH`).',
      hints: [
        'First you need the product code from order 1050 on the `Sales` sheet.',
        'Then that code is looked up in `Products` - the second lookup.',
        'Put the inner `XLOOKUP` as the first argument of the outer one; the product code is column `E` in `Sales`.'
      ],
      explain: 'These are two lookups in a row: order -> product -> price. The inner lookup returns the code, the outer one uses it as the lookup value. For order 1050 this is product `P10` (Cold Brew) with a price of `8.6`. The `Products` price list is the only source of the price, and `Sales` stores only the product code: this is how the two tables are linked in the practice workbook.'
    }
  }
});
