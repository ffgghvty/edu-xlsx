/* EN: module 0 "Start" - lessons and tasks (course/00-start.js, tasks/00-start.js, tasks/00-demo.js). Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm00-start': {
      title: 'Start',
      summary: 'The Excel window: ribbon, Name Box, Formula Bar, sheets; your first formula; navigation and selection; saving and AutoSave.'
    }
  },
  lessons: {
    'l00-interface': {
      title: 'The Excel window: workbook, sheet, ribbon',
      goal: 'Find the main parts of the Excel window and understand how a workbook differs from a sheet, and a cell from a range.',
      body: `## Why it matters

Before you calculate anything, you need to know where things are. A handy way to think about it: a [[workbook|workbook]] (\`.xlsx\`) is a file, like a folder of documents; a [[worksheet|worksheet]] is one page inside it. But a sheet has no schema: you can put anything into any cell.

At work this means you instantly understand what people say when they ask you to "look at \`C4\`" or "add up the range \`B2:C4\`".

## How the window is organized

- At the top is the [[ribbon|ribbon]] ({{Ribbon}}) with the tabs {{Home}}, {{Insert}}, {{Formulas}}, {{Data}}, {{Review}}, {{View}}. The buttons on each tab are collected into groups: for example, the {{Home}} tab has the groups {{Clipboard}}, {{Font}}, {{Number}}.

- On the left above the sheet is the {{Name Box}}, and to its right is the {{Formula Bar}}.

- The sheet itself is a grid: columns are named with letters (\`A\`, \`B\`, ... \`Z\`, \`AA\`...), rows with numbers. Where they cross is a [[cell|cell]] with an address like \`B3\`: column \`B\`, row \`3\`.

- A group of neighboring cells is a [[range|range]]: \`B2:D5\` is a rectangle from \`B2\` to \`D5\` (the address of the top-left corner, a colon, the address of the bottom-right corner).

- At the bottom are the sheet tabs and the [[status-bar|status bar]] ({{Status Bar}}): when you select numbers, it shows {{Average}}, {{Count}} and {{Sum}} by itself.

\`\`\`sheet
# Cell B3 is selected: column B, row 3. Its value is 2
Item | Qty | Price
Tea | 3 | 120
Coffee | [2] | 250
Sugar | 5 | 80
\`\`\`

\`\`\`sheet
# Range B2:C4: six numbers. The status bar shows: Sum = 460, Count = 6
Item | Qty | Price
Tea | [3] | [120]
Coffee | [2] | [250]
Sugar | [5] | [80]
\`\`\`

## Steps in Excel

1. Open Excel and create an empty workbook ({{Blank workbook}}).

2. Click cell \`C4\` and look at the {{Name Box}}: it says \`C4\`.

3. Drag the selection from \`B2\` to \`D5\` - while you drag, the {{Name Box}} shows the size (for example \`4R x 3C\`); after you release, it shows the address of the active cell.

4. Type numbers into a few cells, select them and look at {{Sum}} in the {{Status Bar}}.

5. Click through the ribbon tabs and find {{Home}}, {{Formulas}}, {{Data}}.

## Common mistakes

- Mixing up a cell and its contents: the address \`B3\` is a place, not a value. In the example above, \`B3\` holds \`2\`, not the word "B3".

- Expecting {{Sum}} for text: the {{Status Bar}} adds up only numbers. If you select \`A2:A4\` (item names), no sum appears - only {{Count}}.

- The ribbon may be collapsed (only the tab names are visible): double-click a tab to expand it.`,
      steps: [
        'Open a new workbook ({{Blank workbook}}).',
        'Click \`C4\` and check the {{Name Box}}.',
        'Select \`B2:D5\` and find the size of the selection in the {{Name Box}}.',
        'Type three numbers and look at {{Sum}} in the {{Status Bar}}.'
      ]
    },
    'l00-first-formula': {
      title: 'Your first formula: Name Box, Formula Bar and sheets',
      goal: 'Enter a formula with an equals sign, see the difference between a formula and its result, and know where to edit a formula.',
      body: `## Why it matters

Excel is valuable because results recalculate by themselves. To make that work, formulas use cell addresses instead of numbers. At work this is how report totals stay up to date: change one number and everything is recalculated.

## How it works

Every [[formula|formula]] starts with \`=\`. Type \`=2+3\` and the cell shows \`5\`, while the formula itself is kept in the {{Formula Bar}}. This is the key difference: **the cell shows the result, the Formula Bar shows what you typed**.

Instead of numbers it is better to write addresses in a formula: if \`A1\` = 10 and \`A2\` = 5, then \`=A1+A2\` gives \`15\`, and if you change \`A1\` to 20 it becomes \`25\` on its own.

\`\`\`sheet
# Before: A3 has the formula =A1+A2, the cell shows the result
Number | 
10 | 
5 | [15]
\`\`\`

\`\`\`sheet
# After: we replaced 10 with 20 - the formula recalculated itself
Number | 
[20] | 
5 | [25]
\`\`\`

**The formula step by step.** \`=A1+A2\`: \`=\` means "a formula follows"; \`A1\` and \`A2\` - Excel plugs in the current values of these cells (10 and 5); \`+\` adds them; the result, 15, appears in the cell, while the text of the formula stays in the {{Formula Bar}}.

Here the argument separator is a comma: \`=SUM(A1,A2)\`. If your Excel needs a semicolon (\`=SUM(A1;A2)\`), that is just how the region is set up on your system; the lessons stay the same in meaning.

Text in formulas goes in double quotes: \`="Total: "&A1\` does not calculate anything, it joins text. The \`&\` operator joins text together.

To edit a formula, select the cell and press {{F2}} (on a Mac laptop, \`fn+F2\`, or double-click), or click in the {{Formula Bar}}. Confirm with {{Enter}}, cancel with {{Esc}}.

## Sheets

Sheet tabs are at the bottom of the window. The \`+\` button ({{New sheet}}) adds a sheet; double-click a tab to rename it. A reference to another sheet: \`=Sheet2!A1\`; if the sheet name has a space, use \`='My Data'!A1\`.

A formula in a cell is not "run once": it stays alive and recalculates every time the data changes.

## Steps in Excel

1. Type 10 in \`A1\` and 5 in \`A2\`.

2. In \`A3\` type \`=A1+A2\` and press {{Enter}}.

3. Select \`A3\` and look at the formula in the {{Formula Bar}} and at the result in the cell.

4. Press {{F2}}, change the formula to \`=A1*A2\`, confirm with {{Enter}}; then open it again and press {{Esc}}.

## Common mistakes

- Forgetting \`=\`: \`A1+A2\` is just text. The cell will show literally \`A1+A2\`, not 15.

- Text without quotes: \`=Total: &A1\` - Excel will not accept such a formula or will return an error; the correct form is \`="Total: "&A1\`. If \`A1\` = 15, you get \`Total: 15\`.

- Typing the number right into the formula (\`=10+5\`): when the data changes, the result will not update.`,
      steps: [
        'Type numbers in \`A1\` and \`A2\`.',
        'In \`A3\` type \`=A1+A2\` and press {{Enter}}.',
        'Compare the cell and the {{Formula Bar}}.',
        'Change the formula with {{F2}}, then cancel the edit with {{Esc}}.'
      ]
    },
    'l00-navigation': {
      title: 'Navigation and selection (Mac and Windows)',
      goal: 'Move quickly around a large sheet and select ranges without the mouse.',
      body: `## Why it matters

In a table with 200 rows, the mouse is slow. Keyboard tricks save minutes every day: at work you constantly jump to the end of a report and select a column for a formula or a filter.

## How it works

- **Arrow keys** move one cell. {{Tab}} moves right, {{Enter}} moves down, \`Shift+Tab\` / \`Shift+Enter\` go the opposite way.

- **Jump to the edge of the data:** \`⌘↓\` (Mac) / \`Ctrl+↓\` (Windows) goes to the last non-empty cell of the column; if the current cell is empty, to the next non-empty one. The same works with \`→\`, \`←\`, \`↑\`.

- **Start and end of the sheet:** \`Ctrl+Home\` goes to \`A1\`, \`Ctrl+End\` to the last used cell (Windows). On a Mac laptop: \`fn+Ctrl+←\` and \`fn+Ctrl+→\` (or \`⌘fn+←\`) - check the exact combination on your machine.

- **Selecting:** \`Shift+arrow\` extends the selection by one cell; \`⌘Shift+↓\` / \`Ctrl+Shift+↓\` extends it to the edge of the data; \`⌘A\` / \`Ctrl+A\` selects the table, pressing it again selects the whole sheet.

- **Go to an address:** type the address in the {{Name Box}} (for example \`B2:D5\`) and press {{Enter}} - the selection appears at once. Or \`Ctrl+G\` / \`fn+F5\` → {{Go To}}.

- **A whole column/row:** click the column letter or row number; \`Ctrl+Space\` / \`Shift+Space\` on Windows (on a Mac, \`Ctrl+Space\` may be taken by the system - then click the header).

- **Non-adjacent areas:** hold \`⌘\` (Mac) / \`Ctrl\` (Windows) and select with the mouse.

\`\`\`sheet
# The cursor is in A1, the data below is continuous. ⌘↓ / Ctrl+↓ takes you to A4 (the last non-empty cell in a row)
Item | Price
[Tea] | 120
Coffee | 250
Sugar | 80
\`\`\`

\`\`\`sheet
# A3 is empty: from A1 the jump stops at A2, before the end of the data
Item | Price
[Tea] | 120
 | 250
Sugar | 80
\`\`\`

## Steps in Excel

1. Open the workbook \`shop.xlsx\` (sheet \`Sales\`).

2. Press \`⌘↓\` / \`Ctrl+↓\` in \`A1\` - you land on the last row of data.

3. Go back: \`⌘↑\` / \`Ctrl+↑\`.

4. Type \`A1:H201\` in the {{Name Box}} and press {{Enter}} - the whole table is selected.

## Common mistakes

- An empty cell inside a column stops the jump earlier than you expect (see the second example): you decide the data is over, but there are another 100 rows below. Press \`Ctrl+↓\` again or look at the row number.

- On a Mac laptop, function keys often need \`fn\`.`,
      steps: [
        'Open \`shop.xlsx\`, sheet \`Sales\`.',
        'Jump down with \`⌘↓\` / \`Ctrl+↓\` and look at the row number.',
        'Select \`A1:H201\` through the {{Name Box}}.'
      ]
    },
    'l00-save': {
      title: 'Saving, file formats and AutoSave',
      goal: 'Save a workbook so that nothing is lost, and understand what AutoSave does.',
      body: `## Why it matters

Losing an hour of work because a window was closed is the most unpleasant scenario; at work people guard against it with the habit of pressing \`⌘S\` / \`Ctrl+S\` after every important step. Excel gives you two mechanisms: manual saving and [[autosave|AutoSave]].

## How it works

- {{Save}}: \`⌘S\` / \`Ctrl+S\`. {{Save As}} saves a copy under a different name or in a different format.

- The main format is \`.xlsx\` (no macros). \`.xlsm\` has macros, \`.csv\` is plain text, "comma-separated values" (no formulas and no formatting, only values, one sheet).

- {{AutoSave}} is a switch in the top-left corner of the window. It works for files in OneDrive/SharePoint: changes are saved every few seconds. For a local file the switch is unavailable or off - save manually.

- Alongside it there is {{AutoRecover}} - it keeps temporary copies in case Excel closes abnormally; it is not a replacement for saving.

Excel has no "undo everything": undo is \`⌘Z\` / \`Ctrl+Z\`, but only until you close the workbook; and after saving, the previous version is gone (unless version history is on in the cloud).

## Steps in Excel

1. Type something into an empty workbook.

2. Press \`⌘S\` / \`Ctrl+S\` and choose a name and the {{Excel Workbook (.xlsx)}} format.

3. Look at the {{AutoSave}} switch in the top-left corner.

4. Open {{File > Save As}} and look at the list of formats (find CSV).

## Common mistakes

- Saving as \`.csv\` and losing formulas and sheets: when you reopen the file, the cell that had the formula \`=B2*C2\` holds only a number (for example \`360\`), and the second sheet is gone altogether.

- Thinking AutoSave is on while the file is stored locally.`,
      steps: [
        'Save a new workbook as {{Excel Workbook (.xlsx)}}.',
        'Find the {{AutoSave}} switch.',
        'Open {{File > Save As}} and find the CSV format.'
      ]
    }
  },
  tasks: {
    'm0-t01': {
      title: 'Cell address',
      prompt: 'The [[name-box|Name Box]] shows the address \`D7\`. What does it mean?',
      options: ['Row \`D\`, column 7', 'Column \`D\`, row 7', 'A range from \`D\` to 7', 'The seventh sheet of the workbook'],
      hints: ['A cell address is a letter and a number.', 'The letter is the column, the number is the row.', 'Answer: column \`D\`, row 7.'],
      explain: 'The address \`D7\` = column \`D\` + row 7, like "a column and a record number".'
    },
    'm0-t02': {
      title: 'Parts of the Excel window',
      prompt: 'Which of these are parts of the Excel window? Select all that apply.',
      options: ['The {{Ribbon}} with tabs', 'The {{Formula Bar}}', 'The {{Name Box}}', 'A VBA macro editor in the middle of the window'],
      hints: ['Think about the top of the window.', 'The ribbon, the Formula Bar and the Name Box are standard parts.', 'The main Excel window has no macro editor - it opens separately.'],
      explain: 'The [[ribbon|ribbon]], the {{Formula Bar}} and the {{Name Box}} are always in the window. Queries are written in Power Query (later), not in the main window.'
    },
    'm0-t03': {
      title: 'Result of a simple formula',
      prompt: 'What will the cell with this formula show?',
      hints: ['Multiplication is calculated first.', 'Precedence: \`*\` is higher than \`+\`.', '3*4=12, then 2+12.'],
      explain: 'Multiplication happens before addition: \`3*4 = 12\`, then \`2+12 = 14\`.'
    },
    'm0-t04': {
      title: 'A formula with references',
      prompt: '\`A1\` holds the number 10, \`A2\` holds 5. What will cell \`A3\` show with the formula below?',
      hints: ['Plug in the cell values.', 'Multiplication comes first.', '5*2=10, then 10-10.'],
      explain: '\`=A1-A2*2\` → \`10-5*2\` → \`10-10\` = \`0\`.'
    },
    'm0-t05': {
      title: 'Where to edit a formula',
      prompt: 'Cell \`B2\` shows the number \`15\`. Where can you see how it was obtained - by a formula or typed by hand?',
      options: ['In the {{Status Bar}}', 'In the {{Name Box}}', 'In the {{Formula Bar}} with \`B2\` selected', 'On the {{Review}} tab'],
      hints: ['The cell shows the result, but not the original input.', 'The original contents are visible in one line above the sheet.', 'That is the Formula Bar.'],
      explain: 'The cell shows the result, the {{Formula Bar}} shows what was typed: a number or a formula like \`=A1+A2\`.'
    },
    'm0-t06': {
      title: 'Joining text',
      prompt: 'What will the cell show? Enter the result without quotes.',
      hints: ['The \`&\` operator joins.', 'The number 7 becomes text.', 'The result is a word and a digit one after another, with no space.'],
      explain: '\`&\` joins values into text: \`Item\` + \`7\` = \`Item7\`.'
    },
    'm0-t07': {
      title: 'Last row of data',
      prompt: 'Open \`shop.xlsx\`, sheet \`Sales\`. Go to \`A1\` and press \`⌘↓\` / \`Ctrl+↓\`. Which row did you land on (give the row number)?',
      hints: ['The jump goes to the end of the continuous data.', 'Look at the row number on the left or in the {{Name Box}}.', 'This is the row number of the last order.'],
      explain: 'The data has no gaps: the header is in row 1 plus 200 orders, so the last row is 201.'
    },
    'm0-t08': {
      title: 'Sum of a selection in the Status Bar',
      prompt: 'On the \`Sales\` sheet, type \`H2:H201\` in the {{Name Box}}, press {{Enter}} and look at {{Sum}} in the {{Status Bar}}. Enter that number, rounded to a whole number.',
      hints: ['Select the \`Amount\` column without the header.', 'The sum is shown at the bottom of the window.', 'Round to a whole number if there are decimals.'],
      explain: 'Selecting a range shows the sum in the {{Status Bar}} with no formulas - a quick way to eyeball a total.'
    },
    'm0-t09': {
      title: 'A format that loses formulas',
      prompt: 'Which file format keeps only the values of a single sheet (no formulas, no formatting)?',
      options: ['\`.xlsx\`', '\`.csv\`', '\`.xlsm\`', '\`.xlsb\`'],
      hints: ['This is a simple text format.', 'The name means "comma-separated values".', '\`.csv\`.'],
      explain: '\`.csv\` is plain text: only the values of the active sheet. Formulas and multiple sheets are lost.'
    },
    'demo-sum-1': {
      title: 'Column total',
      prompt: 'In cell \`B6\`, calculate the sum of the prices of all items.',
      sheetText: { A1: 'Item', B1: 'Price', A2: 'Tea', A3: 'Coffee', A4: 'Sugar', A5: 'Cookies', A6: 'Total' },
      hints: [
        'The \`SUM\` function calculates the sum.',
        'The argument of \`SUM\` is the range with the prices: from the first price to the last, with a colon between them.',
        'The formula: \`=SUM(B2:\` and the address of the last price, then \`)\`.'
      ],
      explain: '\`=SUM(B2:B5)\` adds all the numbers in the range. If a price changes, the total recalculates itself - that is why the formula uses references, not numbers.'
    },
    'demo-fill-1': {
      title: 'Markup for every item',
      prompt: 'In \`C2\`, calculate the price with a 20% markup (price × 1.2) and fill the formula down to \`C6\` - with the fill handle or \`⌘D\` / \`Ctrl+D\`.',
      sheetText: { A1: 'Item', B1: 'Price', C1: 'With markup', A2: 'Tea', A3: 'Coffee', A4: 'Sugar', A5: 'Cookies', A6: 'Honey' },
      hints: [
        'It is enough to multiply the price in the same row by 1.2 - no functions needed.',
        'In \`C2\` type \`=B2*1.2\`. The reference is relative: when you fill down, it becomes \`B3\`, \`B4\`... by itself.',
        'Select \`C2:C6\` and press \`⌘D\` / \`Ctrl+D\` - or drag the little square in the corner of \`C2\` down to \`C6\`.'
      ],
      explain: 'The relative reference \`B2\` shifts along with the formula when you copy it down: \`C3\` gets \`=B3*1.2\` and so on. That is why one formula can be filled down the whole column.'
    },
    'demo-abs-1': {
      title: 'Share of the total',
      prompt: 'In \`C2:C6\`, calculate each region\'s share of sales out of the total in \`B7\`. You cannot use the \`SUM\` function - refer to the ready-made total. One formula for the whole column.',
      sheetText: { A1: 'Region', B1: 'Sales', C1: 'Share', A2: 'North', A3: 'South', A4: 'West', A5: 'East', A6: 'Central', A7: 'Total' },
      hints: [
        'A share is the region\'s sales divided by the total: \`B2/B7\`.',
        'If you fill \`=B2/B7\` down, the total "slides" down (\`B8\`, \`B9\`...). You need to lock the reference to the total with the \`$\` sign.',
        'The formula: \`=B2/$B$7\`. A quick way to add \`$\` is the \`F4\` key (on a Mac, \`fn+F4\` or \`⌘T\`) in real Excel.'
      ],
      explain: 'The [[absolute-reference|absolute reference]] \`$B$7\` does not change when copied, while the relative \`B2\` shifts. This way one formula divides each row by the same total.'
    }
  }
});
