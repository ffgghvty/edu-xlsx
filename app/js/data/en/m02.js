/* EN: module 2 "Formulas: the basics" - lessons and tasks. Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm02-formulas': {
      title: 'Formulas: the basics',
      summary: 'The = sign, operators and precedence, relative and absolute references, copying formulas, errors.'
    }
  },
  lessons: {
    'l02-operators': {
      title: 'Formulas, operators and precedence',
      goal: 'Write a formula with several operators and predict its result using the order of operations.',
      body: [
        '## Why',
        'A manager wants an order total: quantity times price, plus shipping. Calculating on a calculator and typing the number in means redoing it every time the price changes. A [[formula|formula]] recalculates itself.',
        '## How it works',
        'Anything that starts with `=` is a formula for Excel. Without `=` it is just text or a number. A formula can contain numbers, [[cell|cells]] (`B2`), [[function|functions]] and [[operator|operators]]:',
        '- arithmetic: `+`, `-`, `*`, `/`, `^` (power), `%` (percent: `20%` = 0.2);',
        '- comparison: `=`, `<>`, `>`, `<`, `>=`, `<=` - the result is `TRUE` or `FALSE`;',
        '- text: `&` joins strings: `="Order "&A2`.',
        '```sheet\n# E2 contains the formula =B2*C2+D2; the cell shows the result\nItem | Qty | Price | Shipping | Total\nTea | 3 | 120 | 50 | [410]\nCoffee | 2 | 250 | 50 | [550]\n```',
        'This is how orders, invoices and estimates are calculated at work: change the price in `C2` and the total in `E2` updates by itself.',
        '## Precedence ([[precedence|order of operations]])',
        'Like in school, with a few twists: parentheses first, then `%`, then `^`, then `*` and `/`, then `+` and `-`, then `&`, and comparisons come last.',
        '```excel\n=2+3*4      → 14\n=(2+3)*4    → 20\n=2^3^2      → 64   (powers go left to right: (2^3)^2)\n=-2^2       → 4    (unary minus beats ^, this is not 0-2^2)\n```',
        'If in doubt, add parentheses: they cost nothing and make the formula easier to read.',
        '## A formula step by step\n`=B2*C2+D2` for the Tea row:\n- Excel takes the cell values: `3*120+50`.\n- Multiplication first: `3*120` = 360.\n- Then addition: `360+50` = 410.\nAnd `=B2*(C2+D2)` would give `3*170` = 510: parentheses change the order.',
        '## Steps in Excel',
        '1. Select a cell and type `=B2*C2+D2`, then press {{Enter}}.',
        '2. Select the cell again: the formula is shown in the {{Formula Bar}}, the value in the cell.',
        '3. Double-click the cell or press F2 to edit; references in the formula are highlighted in color and match the borders on the sheet.',
        '## Common mistakes',
        '- Forgetting `=` - Excel shows the formula as text, and nothing is calculated.',
        '- Text without quotes: `=Order&A2` gives `#NAME?` - Excel thinks `Order` is a name. You need `="Order "&A2`.',
        '- No parentheses: `=A1+B1/2` is not an average, it is `A1 + (B1/2)`.',
        '- Percent confusion: `=B2*20` and `=B2*20%` are different things (with `B2` = 100 the first gives 2000, the second gives 20).'
      ].join('\n\n')
    },
    'l02-relative': {
      title: 'Relative references and copying formulas',
      goal: 'Write one formula and drag it down the whole column.',
      body: [
        '## Why',
        'A sales table has 200 rows, and each needs a total = quantity × price. You do not need to write 200 formulas by hand.',
        '## How it works',
        'A [[relative-reference|relative reference]] (`B2`) remembers not an address but an **offset**: "two columns to the left, in the same row". When you copy the formula one row down, the offset stays and `B2` becomes `B3`.',
        'The formula `=B2*C2` in `D2`, copied to `D3`, becomes `=B3*C3`; copied to the right into `E2`, it becomes `=C2*D2`.',
        '```sheet\n# Before: the formula is only in D2\nItem | Qty | Price | Total\nTea | 3 | 120 | [=B2*C2]\nCoffee | 2 | 250 |\nSugar | 5 | 80 |\n```',
        '```sheet\n# After: dragged down, each row has its own formula\nItem | Qty | Price | Total\nTea | 3 | 120 | =B2*C2\nCoffee | 2 | 250 | [=B3*C3]\nSugar | 5 | 80 | [=B4*C4]\n```',
        'On the sheet you will see totals of 360, 500 and 400; the formulas themselves are visible in the formula bar. Think of it as "the second house to the left", not "5 Main Street": wherever you move, the count starts from yourself.',
        '## Steps in Excel',
        '1. Enter the formula in the first cell of the column, for example `D2`.',
        '2. Drag the [[fill-handle|fill handle]] ({{Fill Handle}}, the small square at the bottom-right corner of the cell) down - or select `D2:D201` and press `⌘D` / `Ctrl+D` (Fill Down).',
        '3. Double-clicking the handle fills the column down to the end of the neighboring data.',
        '4. Check the last cell: the formula should refer to its own row.',
        '## Common mistakes',
        '- Dragging the formula the wrong way: `=B2*C2` from `D2` to the right in `E2` becomes `=C2*D2` - price times total, `120*360` = 43200, not the order total.',
        '- Copying a formula to a place where the reference "slides" onto empty cells - the result is 0.',
        '- Typing different formulas by hand into the cells you would fill - the column stops being uniform, and editing one row does not change the others.'
      ].join('\n\n')
    },
    'l02-absolute': {
      title: 'Absolute references and the F4 key',
      goal: 'Lock a reference to one cell (a rate, a total, an exchange rate) when dragging a formula.',
      body: [
        '## Why',
        'The markup rate sits in one cell, `F1`. The prices are in column `B`. You drag the formula `=B2*(1+F1)` down - and in `D3` you get `=B3*(1+F2)`: the reference to the rate "slid away". You need a reference that does not move.',
        '## How it works',
        'An [[absolute-reference|absolute reference]] is written with `$` signs: `$F$1` means "column F and row 1 are fixed". Copy it anywhere - the address does not change.',
        '```excel\n=B2*(1+$F$1)     ← in D2; in D3 it will be =B3*(1+$F$1)\n=B2/$B$7         ← share of the total in B7\n```',
        'A `$` before the letter fixes the column, before the number it fixes the row.',
        '```sheet\n# Without $, D3 became =B3*(1+F2): F2 is empty, the markup is gone\nItem | Price | | With markup | Rate | 10%\nTea | 100 | | 110 | |\nCoffee | 200 | | [=B3*(1+F2)] | |\n```',
        '```sheet\n# With $F$1 both rows take the rate from F1\nItem | Price | | With markup | Rate | 10%\nTea | 100 | | [110] | |\nCoffee | 200 | | [220] | |\n```',
        'The formulas here are `=B2*(1+$F$1)` and `=B3*(1+$F$1)`. At work this is how you store one rate, exchange rate or VAT and change it in one place - every row recalculates.',
        '## A formula step by step\n`=B2*(1+$F$1)` for Tea:\n- `$F$1` is the rate 10% = 0.1; the address does not change when copied.\n- `1+$F$1` = 1.1.\n- `B2*1.1` = `100*1.1` = 110.',
        '## Steps in Excel',
        '1. Enter the formula, placing the cursor on the reference (or selecting it in the formula bar).',
        '2. Press `F4` (Windows) or `⌘T` (Mac; on some keyboards `fn+F4`). The reference becomes `$F$1`.',
        '3. Repeated presses cycle the type: `$F$1` → `F$1` → `$F1` → `F1`.',
        '4. Drag the formula and check the last row.',
        '## Common mistakes',
        '- Dragging the formula without `$`: `=B2/B7` in the next row became `=B3/B8`, and `B8` is empty - you get `#DIV/0!` or strange numbers.',
        '- Putting `$` in the wrong place: `$B2/$B7` fixes the column, but the row still "slides".',
        '- Not locking the total range: a dragged `SUM(B2:B6)` shifts down and captures the wrong cells. You need `SUM($B$2:$B$6)`.'
      ].join('\n\n')
    },
    'l02-mixed': {
      title: 'Mixed references: a whole table from one formula',
      goal: 'Lock only the column or only the row and fill a two-dimensional table with one formula.',
      body: [
        '## Why',
        'You need a "price × discount" table: prices in the rows, discounts in the column headers. One formula has to be dragged both down and to the right.',
        '## How it works',
        'A [[mixed-reference|mixed reference]] fixes just one thing: `$A2` - column A is locked, the row changes; `B$1` - row 1 is locked, the column changes.',
        'The formula in `B2`:',
        '```excel\n=$A2*B$1\n```',
        'To the right, `$A2` stays `$A2`, while `B$1` becomes `C$1`; down, `B$1` stays, while `$A2` becomes `$A3`. Every cell of the table is filled by dragging in both directions.',
        '```sheet\n# Before: the formula is only in B2\n| 5% | 10%\n100 | [=$A2*B$1] | =$A2*C$1\n200 | =$A3*B$1 | =$A3*C$1\n```',
        '```sheet\n# After: the table is filled with one formula (discount amount)\n| 5% | 10% | 15%\n100 | [5] | [10] | [15]\n200 | [10] | [20] | [30]\n300 | [15] | [30] | [45]\n```',
        'This is how price lists with discounts, tax tables by rate and payment schedules are built: two lists along the edges - and the whole grid comes from one formula.',
        '## A formula step by step\nIn `C3` (200 and 10%) the formula looks like `=$A3*C$1`:\n- `$A3` - column `A` is locked, the row is its own: price 200;\n- `C$1` - row 1 is locked, the column is its own: discount 10%;\n- `200*10%` = 20.',
        '## Steps in Excel',
        '1. Enter the formula in the top-left cell of the table.',
        '2. Place the `$` signs with `F4` / `⌘T` (cycling: `$A$2` → `A$2` → `$A2` → `A2`).',
        '3. Select the whole table and press `⌘D`, then `⌘R` (Mac) or `Ctrl+D`, `Ctrl+R` (Windows) - or drag one direction after the other.',
        '## Common mistakes',
        '- All references absolute (`$A$2*$B$1`) - the same number everywhere: `100*5%` = 5 in every cell.',
        '- References without `$` (`=A2*B1`) - in `C3` you get `=B3*C2`: instead of the price and discount, neighboring results are used, and the table "slides" along the diagonal.',
        '- Not looking at the corner and bottom-right cells: errors are usually visible right there.'
      ].join('\n\n')
    },
    'l02-errors': {
      title: 'Formula errors and IFERROR',
      goal: 'Recognize the most common errors by their value and handle expected errors with `IFERROR`.',
      body: [
        '## Why',
        'A cell shows `#DIV/0!` instead of a unit price - and breaks the total for the whole column. You need to understand what happened and either fix the data or handle it properly.',
        '## How it works',
        'An [[error-value|error value]] is a special formula result; it "infects" everything that depends on it. The most common ones:',
        '- `#DIV/0!` - division by 0 or by an empty cell;',
        '- `#VALUE!` - arithmetic with text that cannot be turned into a number (`="a"+1`);',
        '- `#REF!` - a reference points to a deleted cell or went off the sheet;',
        '- `#NAME?` - Excel did not recognize a function name or a name (a typo: `=SUMM(A1:A3)`);',
        '- `#N/A` - "no data" (most often from a lookup; that is a topic for the lookup module);',
        '- `#####` - not a formula error but a narrow column: widen it.',
        '```sheet\n# One error in D3 "infects" the total in D5\nItem | Total | Units | Per unit\nTea | 360 | 3 | 120\nCoffee | 500 | 0 | [#DIV/0!]\nSugar | 400 | 5 | 80\nTotal | | | [#DIV/0!]\n```',
        'The formulas here: `=B2/C2` in column `D`, `=SUM(D2:D4)` in the total. Coffee has 0 units, you cannot divide, and `SUM` broke too.',
        '## A formula step by step\n`=IFERROR(B2/C2, 0)` - if the division worked, it returns its result, otherwise the second argument:\n- Excel divides `B2` by `C2`;\n- if it gets a number (`360/3` = 120) - it keeps it;\n- if it gets an error (`500/0`) - it substitutes `0`.',
        '```sheet\n# With IFERROR the total works again\nItem | Total | Units | Per unit\nTea | 360 | 3 | 120\nCoffee | 500 | 0 | [0]\nSugar | 400 | 5 | 80\nTotal | | | [200]\n```',
        '`IFERROR` catches **any** error, including typos, so do not wrap everything in it: first try to understand the cause.',
        '```excel\n=IFERROR(B2/C2, 0)\n=IF(C2=0, 0, B2/C2)   ← the same, but only for division by zero\n```',
        '## Steps in Excel',
        '1. Select the cell with the error - an icon may appear next to it; click it to see a tooltip.',
        '2. {{Formulas > Error Checking}} offers options; {{Formulas > Trace Precedents}} draws arrows to the cells the formula refers to.',
        '3. For expected errors, wrap the formula in `IFERROR`.',
        '## Common mistakes',
        '- Adding text: `=B2+C2`, where `C2` contains the word "none", gives `#VALUE!`. Check that the cell holds a number, not text.',
        '- `IFERROR(..., 0)` hides real problems: zeros instead of `#REF!` then end up in the report.',
        '- Confusing `#####` with a formula error.',
        '- Fixing the error value in the total cell instead of the cause in the source cell.'
      ].join('\n\n')
    }
  },
  tasks: {
    'm2-t01': {
      title: 'Order row total',
      prompt: 'In `D2`, calculate the order cost: quantity (`B2`) × price (`C2`) + shipping (`E2`). One formula, no functions.',
      hints: ['You only need references to three cells and two operators.', 'Multiplication is done before addition - parentheses are not required.', 'Template: `=B2*___+E2`.'],
      explain: '`=B2*C2+E2`: first `B2*C2`, then the shipping is added. We do not type numbers, only references - when the price changes, the total recalculates.',
      sheetText: { A1: 'Order', D1: 'Total', E1: 'Shipping' }
    },
    'm2-t02': {
      title: 'Order of operations',
      prompt: 'What will the formula return? Enter the number.',
      hints: ['Power first, then multiplication and division.', '`4^2` = 16, `3*16` = 48, `10/5` = 2.', 'Result: 2 + 48 − 2.'],
      explain: 'The order: `^`, then `*` and `/`, then `+` and `-`. 2 + 48 − 2 = 48.'
    },
    'm2-t03': {
      title: 'Unary minus and power',
      prompt: 'What will the formula `=-2^2+2^3^2` return? Enter the number.',
      hints: ['In Excel the unary minus is done before `^`: `-2^2` is `(-2)^2`.', 'Powers `2^3^2` are calculated left to right: `(2^3)^2`.', '4 + 64.'],
      explain: 'In Excel `=-2^2` equals 4 (not −4 as in math), and `2^3^2` equals 64, not 512. Total: 68. If in doubt, use parentheses.'
    },
    'm2-t04': {
      title: 'Total for each row',
      prompt: 'In `D2`, calculate the row total (quantity × price) and drag the formula down to `D6` (with the fill handle or `⌘D` / `Ctrl+D`).',
      hints: ['Multiply the quantity by the price from the same row.', 'The references are relative: when dragged down, `B2` becomes `B3`.', '`D2`: `=B2*C2`, then `⌘D` / `Ctrl+D` on `D2:D6`.'],
      explain: 'Relative references shift together with the formula: in `D3` you get `=B3*C3`.',
      sheetText: { A1: 'Item' }
    },
    'm2-t05': {
      title: 'A name from two columns',
      prompt: 'In `C2`, build text like `Anna Lee` from the first name (`A2`) and the last name (`B2`) with a space between, and drag it down to `C5`. Use the `&` operator.',
      hints: ['Joining text is the `&` operator; a space is text in quotes.', 'Put `" "` between the references.', '`=A2&___&B2`.'],
      explain: '`=A2&" "&B2`: `&` joins the values, `" "` is the space between them.'
    },
    'm2-t06': {
      title: 'Markup from a single cell',
      prompt: 'The markup rate is in `F1`. In `C2:C6`, calculate the price with markup: price × (1 + rate). One formula, dragged down.',
      hints: ['You need to take the rate from `F1` in every row - the reference must not move.', 'Lock the reference with `$` signs: `F4` (Windows) or `⌘T` (Mac).', '`=B2*(1+$F$___)`.'],
      explain: '`$F$1` is an [[absolute-reference|absolute reference]]: when dragged, it stays `F1`. Without `$`, `C3` would get `F2` - an empty cell.',
      sheetText: { A1: 'Item', B1: 'Price', C1: 'With markup', E1: 'Rate' }
    },
    'm2-t07': {
      title: 'Region share of the total',
      prompt: 'In `C2:C6`, calculate each region\'s share of total sales. There is no total on the sheet - calculate it inside the formula. One formula for the whole column.',
      hints: ['Share = region sales / sum of all sales.', 'The range of the sum must be locked: `SUM($B$2:$B$6)`.', '`=B2/SUM(___)`.'],
      explain: 'The relative `B2` changes by row, while the range `$B$2:$B$6` is locked - the divisor is the same for all.',
      sheetText: { A1: 'Region', B1: 'Sales', C1: 'Share' }
    },
    'm2-t08': {
      title: 'What F4 does',
      prompt: 'The cursor is on the reference `B2` inside a formula. You press `F4` (Windows) or `⌘T` (Mac). What happens to the reference?',
      options: ['The formula is copied to the row below', 'The reference becomes text', 'It becomes `$B$2` (absolute)', 'The reference turns into a range name'],
      hints: ['The key is related to the `$` sign.', 'Repeated presses cycle the type.', 'The first press locks both the column and the row.'],
      explain: 'The first press gives `$B$2`, then `B$2`, `$B2`, then `B2` again.'
    },
    'm2-t09': {
      title: 'A "price × quantity" table',
      prompt: 'Prices are in `A2:A4`, quantities are in `B1:D1`. Fill `B2:D4` with one formula (price × quantity), dragging it right and down.',
      hints: ['The price always comes from column A, the quantity always from row 1.', 'Mixed references: lock only the column for the price and only the row for the quantity.', '`=$A2*B$___`.'],
      explain: '`$A2` - the column is locked, the row changes; `B$1` - the row is locked, the column changes. One formula for the whole table.'
    },
    'm2-t10': {
      title: 'Which reference is needed here',
      prompt: 'In `B2` the formula is `=B$1*$A2`. You dragged it to `C3`. What will be there?',
      options: ['`=B$1*$A2`', '`=C$2*$A3`', '`=C$1*$A3`', '`=$C$1*$A3`'],
      hints: ['The shift: one column right and one row down.', 'The `$` sign blocks the shift of whatever it stands in front of.', '`B$1` → the column shifts, the row does not.'],
      explain: '`B$1` → `C$1` (the row is locked), `$A2` → `$A3` (the column is locked).'
    },
    'm2-t11': {
      title: 'Unit price without errors',
      prompt: 'In `D2:D6`, calculate the unit price: total (`B`) / quantity (`C`). If the quantity is 0 or empty, the result must be `0`, not an error. Drag the formula down.',
      hints: ['Division by 0 gives `#DIV/0!` - you need to replace it with zero.', 'Wrap the division in a function that catches the error.', '`=IFERROR(B2/C2, ___)`.'],
      explain: '`IFERROR(value, value_if_error)` returns the second argument for any error. A version that does not mask other errors: `=IF(C2=0, 0, B2/C2)`.',
      sheetText: { A1: 'Item', B1: 'Total', D1: 'Per unit' }
    },
    'm2-t12': {
      title: 'What an error means',
      prompt: 'Select all the true statements.',
      options: ['`#DIV/0!` - division by zero or by an empty cell', '`#NAME?` - Excel did not recognize a function name (for example, the typo `SUMM`)', '`#####` - always a formula error', '`#REF!` - a reference points to a deleted cell', '`IFERROR` catches only `#DIV/0!`'],
      hints: ['Every error starts with `#` and hints at the cause.', '`#####` is about column width.', '`IFERROR` catches any error.'],
      explain: '`#####` is a narrow column (the number does not fit), not a formula error. `IFERROR` catches all errors, so it can hide problems.'
    }
  }
});
