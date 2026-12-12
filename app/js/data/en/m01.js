/* EN: module 1 "Data and formats" - lessons and tasks. Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm01-data': {
      title: 'Data and formats',
      summary: 'Data types, number formats, dates as numbers, AutoFill, Flash Fill and Paste Special.'
    }
  },
  lessons: {
    'l01-data-types': {
      title: 'Data types: number, text, logical, error',
      goal: 'Understand what is really stored in a cell and spot numbers that are "pretending" to be text.',
      body: `**Why it matters.** You exported sales from a system, and the column total does not add up. Most often the cause is the same: some of the "numbers" are really text.

**How it works.** Every [[cell|cell]] has a [[data-type|data type]]: number (including date and time), text, logical value (\`TRUE\`/\`FALSE\`) and [[error-value|error]] (\`#N/A\`, \`#DIV/0!\`). By default a number is aligned to the right and text to the left. The type belongs to **each cell separately**, not to the whole column.

Text that looks like a number gets a green triangle in the corner of the cell. A leading apostrophe (\`'007\`) is a way to enter a number as text on purpose: the apostrophe is not visible in the cell, but it is visible in the {{Formula Bar}}.

\`\`\`sheet
# A2 holds the text 5 (left-aligned, with a green triangle), A3 holds the number 3
Data | Formula | Result
5 (text) | =A2+A3 | [8]
3 | =SUM(A2:A3) | [3]
\`\`\`

**How formulas behave.** Arithmetic (\`+ - * /\`) reads text-numbers by itself: if \`A1\` is the text \`5\` and \`A2\` is the number \`3\`, then \`=A1+A2\` returns \`8\`. But \`SUM\`, \`AVERAGE\` and \`COUNT\` **skip** text inside a range: \`=SUM(A1:A2)\` returns \`3\`.

At work this is how exports from accounting systems and banks "break": amounts arrive as text, and the total is silently too low.

**How to fix it.** (1) Multiply by 1: \`=A1*1\`. (2) Select the cells, click the icon with the exclamation mark and choose {{Convert to Number}}. (3) {{Data > Text to Columns}} and {{Finish}} - for the whole column at once. (4) The \`VALUE\` function.

**Common mistakes.**

- The total "does not add up": some numbers are text (look at the alignment and the green triangles).
- The whole column came in as text: \`=SUM(A2:A4)\` returns \`0\`, not an error - the function simply skipped all three cells. Fix the type, not the formula.
- The cell format was set to {{Text}} in advance: the formula you type becomes just a string and is not calculated.
- Leading zeros (\`007\`) disappear if the cell has a number format: a product code is text, not a number.`,
      steps: [
        'In an empty sheet, type \`5\` in \`A1\`, \`\'5\` (with an apostrophe) in \`A2\` and \`3\` in \`A3\`.',
        'Look at the alignment: the number goes right, the text goes left, and \`A2\` gets a green triangle.',
        'In \`B1\` type \`=SUM(A1:A3)\` and compare it with \`=A1+A2+A3\`. Why are the results different?',
        'Select \`A2\`, click the icon next to the cell and choose {{Convert to Number}}.'
      ]
    },
    'l01-number-formats': {
      title: 'Number formats and the Format Cells window',
      goal: 'Change how a number looks without changing its value, and know when you really need rounding.',
      body: `**Why it matters.** A price of \`2.3456\` should look like \`2.35\` in a report, and a date should look like \`15.03.2025\`. That is the job of a [[number-format|number format]].

**How it works.** A format is a "mask" over the value: the cell holds \`2.3456\`, you see \`2.35\` on screen, and formulas still use \`2.3456\`. The value is visible in the {{Formula Bar}}, the look is in the cell.

Main categories: {{General}} (the default), {{Number}}, {{Currency}}, {{Percentage}}, {{Date}}, {{Time}}, {{Text}}, {{Custom}}. Percentages are stored as fractions: \`0.15\` with the percentage format is shown as \`15%\`.

**Steps.** (1) Select the cells. (2) Open {{Format Cells}}: \`⌘1\` (Mac) / \`Ctrl+1\` (Windows) or {{Home > Format > Format Cells}}. (3) On the {{Number}} tab pick a category and the number of decimal places. (4) {{OK}}. A faster way is the format drop-down in the {{Home > Number}} group.

\`\`\`sheet
# Number format, 2 decimals: the screen shows 2.35 and 7.04, but inside it is 2.3456 and 7.0368
Price | Price ×3 | ROUND(price, 2) | ×3 after ROUND
2.35 | [7.04] | 2.35 | [7.05]
\`\`\`

Here \`=A2*3\` calculates from \`2.3456\`, while \`=ROUND(A2,2)*3\` calculates from \`2.35\`, hence \`7.0368\` and \`7.05\`. At work this matters for invoices and statements: the amount on screen must match the amount that gets signed.

**Format or ROUND.** A format only changes the look. If you need totals that "add up to the eye", round the value: \`=ROUND(A2,2)\`. Then the sum is also calculated from the rounded numbers.

**Common mistakes.**

- The cell shows \`####\`: the column is too narrow for the number - widen it (double-click the border of the column header).

\`\`\`sheet
# Format with no decimals: 1.4 is shown as 1
Value |
1 | (inside 1.4)
1 | (inside 1.4)
[3] | =SUM(A2:A3) = 2.8
\`\`\`

- The sum of formatted cells does not equal the sum of the displayed values: the screen shows \`1\` and \`1\`, but the total is \`3\` (inside, \`1.4+1.4=2.8\`). You need \`ROUND\`.
- The {{Text}} format turns a number you type into text.`,
      steps: [
        'Type the number \`2.3456\` in \`A1\` and the formula \`=A1*3\` in \`A2\`.',
        'Open {{Format Cells}} for \`A1\` with \`⌘1\` / \`Ctrl+1\` and choose {{Number}} with 2 decimals. Check in the {{Formula Bar}} that the value is still \`2.3456\`.',
        'In \`A3\` type \`=ROUND(A1,2)\` and compare \`A3*3\` with \`A2\`.'
      ]
    },
    'l01-dates': {
      title: 'Dates and time are numbers',
      goal: 'Understand that a date is a count of days, and calculate deadlines with plain arithmetic.',
      body: `**Why it matters.** How many days passed between an order and its delivery? What is the payment due date 14 days from now? You do not need special functions for this: a [[data-type|date]] is just a number.

**How it works.** Excel stores a date as the number of days since January 1, 1900: \`45658\` is January 1, 2025. Time is the fractional part of a day: \`0.5\` is noon, \`0.75\` is 18:00. So \`45658.75\` is January 1, 2025, 18:00. The format only decides whether to show the number as a date ({{Date}}, {{Short Date}}) or as is ({{General}}).

\`\`\`sheet
# Inside are the numbers 45658, 45665 and 45672; the Date format shows them as dates (the look of a date depends on regional settings)
Ordered | Delivered | Days | Payment due
2025-01-01 | 2025-01-08 | [7] | [2025-01-15]
\`\`\`

\`C2\` contains \`=B2-A2\` and \`D2\` contains \`=A2+14\`. Days are counted by subtraction: \`45665-45658\` = 7. Payment due: \`45658+14\` = \`45672\`, that is 2025-01-15. At work this is how people calculate overdue days, warranty periods and the age of a debt.

**Formulas.**

- Payment due date: \`=A2+14\`.
- Days between dates: \`=B2-A2\` (if the result is shown as a date, set the {{General}} format).
- Comparison: \`=B2>A2\` returns \`TRUE\`/\`FALSE\`.

In all the practice data (\`shop.xlsx\`) dates are stored as numbers with a date format.

**Common mistakes.**

- The date is left-aligned and does not calculate: it is text (for example, \`15.03.2025\` was not recognized because of regional settings). \`=B2-A2\` with such a date returns \`#VALUE!\`.
- Instead of the number of days you see the date \`1900-01-03\`: the result cell has the Date format, but you need {{General}}.
- The date is shown as \`45658\`: the General format instead of Date.`,
      steps: [
        'Type the number \`45658\` in \`A1\` and set the {{Short Date}} format using {{Home > Number}} (the format list).',
        'In \`B1\` type \`=A1+14\` and set the same format.',
        'In \`C1\` type \`=B1-A1\` and set {{General}}. You should get \`14\`.',
        'In \`D1\` type \`=A1+0.75\` and set a time format: you get 18:00.'
      ]
    },
    'l01-fill-flash': {
      title: 'Fill handle, AutoFill and Flash Fill',
      goal: 'Fill rows and columns quickly: series, copying, splitting text by example.',
      body: `**Why it matters.** Fill 200 rows with numbering, copy a formula down a whole column, pull a last name out of a full name - without typing by hand.

**The [[fill-handle|fill handle]]** is the small square in the lower-right corner of the selection. Drag it and [[autofill|AutoFill]] kicks in: one number - a copy; two or more numbers - the series continues (1, 2 → 3, 4, 5); days of the week and months - by list; formulas are copied with relative references shifted. Double-clicking the handle fills the column down to the end of the neighboring data.

\`\`\`sheet
# Before: A1:A2 is selected, we drag the handle down
Number
[1]
[2]
\`\`\`

\`\`\`sheet
# After: Excel saw a step of +1 and continued the series
Number
1
2
[3]
[4]
[5]
\`\`\`

If you select only \`A1\` with a one in it and drag, you get \`1, 1, 1\`: no step is visible, so Excel copies.

After dragging, the {{Auto Fill Options}} icon appears: use it to choose {{Copy Cells}}, {{Fill Series}}, {{Fill Formatting Only}}, {{Fill Without Formatting}} and {{Flash Fill}}.

**Through the ribbon.** {{Home > Fill > Series}} fills by a step and a stop value; {{Home > Fill > Down}} works like \`⌘D\` (Mac) / \`Ctrl+D\`.

**[[flash-fill|Flash Fill]]** guesses a pattern from an example. In the neighboring column, type the result you want for the first row (for example, the last name from \`Anna Ivanova\`) and press \`⌃E\` (Mac) / \`Ctrl+E\` or {{Data > Flash Fill}}. The result is values, not formulas: it will not update when the source data changes.

\`\`\`sheet
# The example in B2 was typed by hand, Flash Fill did the rest
Full name | Last name
Anna Ivanova | Ivanova
Petr Sidorov | [Sidorov]
Maria Kuzmina | [Kuzmina]
\`\`\`

At work this is how people split exports: last names from a full name, the domain from an e-mail, a code from an item number.

**Common mistakes.**

- You dragged a formula and the reference "ran away": you need an [[absolute-reference|absolute reference]] (module 2).
- Flash Fill did not work: there are too few examples or the pattern is ambiguous - type one more example.
- The series did not continue but was just copied: only one cell is selected, you need a second example.
- You changed the source name, but the last name in the neighboring column stayed old: Flash Fill inserts values, there is no formula there. If you need it to be dynamic, write a formula.`,
      steps: [
        'Type \`1\` in \`A1\` and \`2\` in \`A2\`, select both cells and drag the handle down to \`A10\`.',
        'Type \`Anna Ivanova\` in \`C1\` and \`Ivanova\` in \`D1\`. Keep typing a pair of examples in a few rows.',
        'Select \`D2\` and press \`⌃E\` / \`Ctrl+E\`.',
        'Click the {{Auto Fill Options}} icon after dragging and see which modes are available.'
      ]
    },
    'l01-paste-special': {
      title: 'Paste Special: paste values, formats, transpose',
      goal: 'Paste not "everything", but just the part you need: values, formats, an operation, a rotated table.',
      body: `**Why it matters.** You need to "freeze" formulas into numbers, copy the formatting to another table, or rotate rows into columns. That is what [[paste-special|Paste Special]] is for.

**How to open it.** Copy the cells (\`⌘C\` / \`Ctrl+C\`), then {{Home > Paste > Paste Special}} or \`⌃⌘V\` (Mac) / \`Ctrl+Alt+V\` (Windows). The {{Paste Special}} dialog opens.

**What you can paste.** {{All}} - everything; {{Formulas}} - formulas without formatting; {{Values}} - results only; {{Formats}} - formatting only; {{Column widths}} - column widths; {{Values & Number Formatting}} - values and number formats.

\`\`\`sheet
# Before: B1 has the formula =A1*2
Number | Formula
5 | [=A1*2]
\`\`\`

\`\`\`sheet
# After: we pasted with Values - C1 holds the number 10, no formula
Number | Formula | Value
5 | =A1*2 | [10]
\`\`\`

At work this is how people "freeze" a calculation before sending a file: your colleague sees numbers, not your formulas and references.

**Operations.** {{Add}}, {{Subtract}}, {{Multiply}}, {{Divide}} apply the copied number to the selected cells: copy \`1.1\`, select the prices, paste with {{Multiply}} - all prices go up by 10%.

\`\`\`sheet
# We copied 1.1, selected the prices, pasted with Multiply
Price | Before | After
Tea | 100 | [110]
Coffee | 200 | [220]
Sugar | 300 | [330]
\`\`\`

**Extras.** {{Skip blanks}} does not overwrite data with empty cells, {{Transpose}} swaps rows and columns.

**Common mistakes.**

- You pasted values and lost the formulas: save the original sheet beforehand.
- You pasted dates with {{Values}}: instead of \`2025-01-01\` you see \`45658\`. The values were pasted without the format - use {{Values & Number Formatting}}.
- You pasted a copy with a format that "broke" the styling: use {{Values}}.
- You forgot that pasting with an operation changes the original data in place.`,
      steps: [
        'Type numbers in \`A1:A3\`, type \`=A1*2\` in \`B1\` and drag it down to \`B3\`.',
        'Select \`B1:B3\`, press \`⌘C\` / \`Ctrl+C\`, click \`C1\` and open {{Paste Special}} (\`⌃⌘V\` / \`Ctrl+Alt+V\`).',
        'Choose {{Values}} and {{OK}}. In the {{Formula Bar}}, \`C1\` now holds a number, not a formula.',
        'Type \`1.1\` in an empty cell, copy it, select \`A1:A3\` and paste via {{Paste Special}} with {{Multiply}}.'
      ]
    }
  },
  tasks: {
    'm1-t01': {
      title: 'What the fill handle will drag',
      prompt: '\`A1\` holds the number \`1\` and \`A2\` holds the number \`2\`. You selected both cells and dragged the [[fill-handle|fill handle]] down to \`A5\`. What ends up in \`A5\`?',
      options: ['1', '2', '5', '10'],
      hints: [
        'Excel looks at the selected cells and searches for a pattern.',
        'Two cells with the numbers 1 and 2 set the series step: +1.',
        'The series continues 1, 2, 3, 4, 5.'
      ],
      explain: 'Two numbers set the step, and [[autofill|AutoFill]] continues the series: 3, 4, 5. If you select only \`A1\` (the number \`1\`) and drag, Excel just copies \`1\`.'
    },
    'm1-t02': {
      title: 'A text-number in arithmetic',
      prompt: '\`A1\` holds the **text** \`5\` (with a green triangle to its left), \`A2\` holds the number \`3\`. What will the formula in cell \`B1\` return? Enter the value.',
      hints: [
        'The \`+\` operator is arithmetic: Excel tries to turn both sides into numbers.',
        'The text \`5\` looks like a number, and in arithmetic Excel "reads" it.',
        '5 + 3 = 8.'
      ],
      explain: 'The operators \`+ - * /\` convert text that looks like a number into a number by themselves - that is why \`=A1+A2\` gives 8. But functions like \`SUM\` and \`COUNT\` skip text in ranges - see the next task.'
    },
    'm1-t03': {
      title: 'SUM and text in a range',
      prompt: '\`A1:A4\` hold the values \`5\` (text), \`3\`, \`12\` (text), \`10\`. What does \`=SUM(A1:A4)\` return?',
      hints: [
        'Think about how \`SUM\` treats text inside a range.',
        '\`SUM\` skips text inside a range - as if those cells were empty.',
        'Only real numbers are added: 3 and 10.'
      ],
      explain: '\`SUM\` adds only numbers and ignores text in the range: 3 + 10 = 13. This is the most common cause of a "wrong sum" - the export from a system stores numbers as text.'
    },
    'm1-t04': {
      title: 'Turn text into numbers',
      prompt: 'In \`A2:A6\` the prices were exported from a system as **text**. In \`B2:B6\`, get the same values as real numbers. One formula for the whole column - drag it down. No functions are needed.',
      hints: [
        'Arithmetic turns a text-number into a real number.',
        'Multiply the value by 1 (or add 0) - the result is already a number.',
        'In \`B2\`: \`=A2*1\`, then drag down.'
      ],
      explain: '\`=A2*1\` does not change the amount, but it makes Excel read the text as a number. In real work there are other ways too: the \`VALUE\` function, the {{Data > Text to Columns}} command, or the {{Convert to Number}} icon next to the green triangle.',
      sheetText: { A1: 'Price (text)', B1: 'Price (number)' }
    },
    'm1-t05': {
      title: 'Payment due: date + 14 days',
      prompt: '\`A2:A6\` hold invoice dates (the sheet shows them as serial numbers, the way Excel stores them). In \`B2:B6\`, get the payment due date: the invoice date plus 14 days. One formula for the whole column.',
      hints: [
        'To Excel a date is a number (a count of days), so ordinary arithmetic works on it.',
        'Add 14 to the date.',
        'In \`B2\`: \`=A2+14\`, drag down.'
      ],
      explain: 'A date is stored as a number of days: \`45658\` is January 1, 2025. Adding 14 shifts the date by exactly two weeks, and in real Excel you only need to set the {{Short Date}} format on the cell to see a date instead of a number.',
      sheetText: { A1: 'Invoice date', B1: 'Payment due' }
    },
    'm1-t06': {
      title: 'How many days for delivery',
      prompt: '\`A2:A6\` hold order dates and \`B2:B6\` hold delivery dates (serial numbers). In \`C2:C6\`, calculate how many days passed from the order to the delivery. One formula for the whole column.',
      hints: [
        'The difference between two dates is just the difference between two numbers.',
        'Subtract the order date from the delivery date.',
        'In \`C2\`: \`=B2-A2\`, drag down. If the delivery is on the same day, you get 0.'
      ],
      explain: 'Since dates are numbers, their difference gives the number of days: \`=B2-A2\`. If Excel shows the result as a date by itself (\`1900-01-03\`), the cell needs the {{General}} number format.',
      sheetText: { A1: 'Ordered', B1: 'Delivered', C1: 'Days' }
    },
    'm1-t07': {
      title: 'Time is a fractional part',
      prompt: 'A cell holds the number \`45658.75\`. What will the cell show if you apply the time format \`h:mm\` to it?',
      options: ['06:00', '12:45', '17:50', '18:00'],
      hints: [
        'The whole part is the day, the fractional part is the share of a day.',
        '0.75 is three quarters of a day.',
        '24 hours × 0.75 = 18 hours.'
      ],
      explain: 'Time is a share of a day: \`0.5\` = 12:00, \`0.25\` = 06:00, \`0.75\` = 18:00. The whole part \`45658\` is January 1, 2025, so with a date and time format you get January 1, 2025, 18:00.'
    },
    'm1-t08': {
      title: 'Round the value, not just the look',
      prompt: '\`A2:A6\` hold prices with "tails" after the decimal point. The cell format shows 2 decimals, but the full number is inside. In \`B2:B6\`, get the **value itself** rounded to 2 decimals (so you can keep calculating in cents). One formula for the whole column.',
      hints: [
        'A format only changes how the number looks, but you need to change the value.',
        'There is a function for this: \`ROUND(number, num_digits)\`.',
        'In \`B2\`: \`=ROUND(A2,2)\`, drag down.'
      ],
      explain: '{{Format Cells}} changes only the display: the cell still holds \`2.3456\`, and sums over such cells will not "add up" with what you see. \`ROUND\` changes the value itself - you need this when an exact total matters.',
      sheetText: { A1: 'Price', B1: 'Rounded' }
    },
    'm1-t09': {
      title: 'What Paste Special can do',
      prompt: 'Select **all** the true statements about {{Paste Special}}.',
      options: [
        'The {{Values}} option replaces formulas with their results',
        'The {{Transpose}} option rotates rows into columns',
        'The {{Values}} option also carries over the cell number format',
        'The {{Multiply}} operation multiplies the selected cells by the copied number',
        'After pasting values, the formulas stay live'
      ],
      hints: [
        'Think about what exactly is copied in each option: formulas, values or formatting.',
        '{{Values}} is results only, with no formulas and no formats.',
        'True: Values - results; Transpose - rotation; Multiply - multiplication. Formulas disappear after Values, and the format is not copied.'
      ],
      explain: '{{Values}} keeps only the results (formulas disappear, the format is not carried over - there are separate items for that, such as {{Values & Number Formatting}}). {{Transpose}} swaps rows and columns, and {{Multiply}} lets you, for example, raise all prices by 10% at once: copy \`1.1\` and paste with multiplication.'
    },
    'm1-t10': {
      title: 'How to start Flash Fill',
      prompt: 'Column \`A\` holds full names ("Anna Ivanova"), and you need only the last names in \`B\`. What is the right way to use [[flash-fill|Flash Fill]]?',
      options: [
        'Write the function \`FLASHFILL(A2)\` in \`B2\`',
        'Type the last name from \`A2\` into \`B2\` by hand and press \`⌃E\` (Mac) / \`Ctrl+E\`',
        'Select \`A:A\` and choose {{Data > Remove Duplicates}}',
        'Turn on {{AutoSave}} and wait'
      ],
      hints: [
        'Flash Fill learns from an example, not from a formula.',
        'You need one or two examples of the result next to the source data.',
        'Type the example in \`B2\`, then {{Data > Flash Fill}} or the keyboard shortcut.'
      ],
      explain: 'Flash Fill guesses the pattern from your example: type the result for the first row, and Excel offers to fill in the rest. Important: the result is plain **values**, not formulas, and it will not update by itself when the source data changes.'
    },
    'm1-t11': {
      title: 'Total sales in the shop workbook',
      prompt: 'Open \`datasets/shop.xlsx\`, the \`Sales\` sheet. Select the {{Qty}} column (\`F2:F201\`) and look at the sum in the {{Status Bar}} at the bottom of the window (or calculate it with a formula in a free cell). Enter the total - the overall number of units sold (a whole number, no rounding needed).',
      hints: [
        'The sum of the selected numbers is visible without formulas - at the bottom of the window.',
        'If you do not see Sum at the bottom right, right-click the {{Status Bar}} and check {{Sum}}.',
        'Or with a formula: \`=SUM(F2:F201)\`.'
      ],
      explain: 'The status bar shows {{Sum}}, {{Average}}, {{Count}} for the selected cells - a quick way to check a total. If Excel shows something other than you expected, check whether the numbers are stored as text (then they will not be counted in Count).'
    }
  }
});
