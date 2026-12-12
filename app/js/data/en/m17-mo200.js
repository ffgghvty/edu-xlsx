/* EN: MO-200 mock exam, 30 questions. Stage 21 translation. */
App.i18n.content('en', {
  tasks: {
    'ex200-q01': {
      title: 'Freeze the header row',
      prompt: 'In a long table you want the first row with the headers to stay on screen while you scroll down. What should you do?',
      options: [
        'Select row `1` and click {{Home > Format}}',
        '{{View > Freeze Panes > Freeze Top Row}}',
        '{{Page Layout > Print Titles}}',
        '{{Data > Filter}}'
      ],
      hints: ['This is about viewing on screen, not printing.', 'You need a command on the {{View}} tab.', 'The command is called "freeze the top row".'],
      explain: '{{View > Freeze Panes > Freeze Top Row}} keeps the first row on screen while you scroll. {{Page Layout > Print Titles}} repeats rows on every printed page but freezes nothing on screen. {{Data > Filter}} adds filter buttons, not freezing. {{Home > Format}} changes height, visibility and protection, but does not freeze anything.'
    },
    'ex200-q02': {
      title: 'Repeat headers on every printed page',
      prompt: 'When printed, the table takes five pages. How do you make row `1` with the headers print on every page?',
      options: [
        '{{View > Freeze Panes}} - freeze row `1`',
        '{{Page Layout > Print Titles}} → the "Rows to repeat at top" field → `$1:$1`',
        '{{Page Layout > Print Area > Set Print Area}} for row `1`',
        'Copy row `1` by hand to the top of every page'
      ],
      hints: ['You need a print setting, not a screen view.', 'The option is called "rows to repeat at top".', 'It is in the Page Setup dialog, which a button on the {{Page Layout}} tab opens.'],
      explain: 'Rows to repeat are set in {{Page Layout > Print Titles}}, the "Rows to repeat at top" field. Freeze Panes works only on screen. The print area only limits what gets printed, and copying by hand corrupts the data.'
    },
    'ex200-q03': {
      title: 'Inspect Document: what it can find',
      prompt: 'Before sending the workbook outside, you run {{File > Info > Check for Issues > Inspect Document}}. What can the inspector find? Select **all** correct answers.',
      options: [
        'Comments and personal data in the document properties',
        'Hidden sheets, rows and columns',
        'Formula errors such as `#DIV/0!`',
        'Headers and footers',
        'Typos in cell text'
      ],
      hints: ['The inspector looks for what is hidden in the workbook or reveals the author.', 'Think: hidden, personal, service content.', 'Formula errors are found by {{Error Checking}}, typos by the spell checker.'],
      explain: 'Inspect Document finds comments, document properties and personal data, hidden sheets/rows/columns, headers and footers, and other "invisible" content. Formula errors are the job of {{Formulas > Error Checking}}, and typos are the job of the spell checker; the inspector does not deal with them.'
    },
    'ex200-q04': {
      title: 'Sheet protection: open only some cells for input',
      prompt: 'Only `B2:B10` should be editable on the sheet, and everything else should be protected. Which sequence is correct?',
      options: [
        'Turn on {{Review > Protect Sheet}}, then select `B2:B10` and remove protection',
        'Select `B2:B10`, clear the Locked checkbox on the Protection tab of {{Format Cells}}, then turn on {{Review > Protect Sheet}}',
        'Select everything except `B2:B10` and apply {{Home > Format}} → Hide',
        'Save the workbook as `.xlsx`: protection turns on by itself'
      ],
      hints: ['All cells have the Locked attribute by default, but it only works when sheet protection is on.', 'First you need to unlock the "working" cells.', 'Sheet protection is turned on as the last step.'],
      explain: 'By default all cells are locked, but locking works only after {{Review > Protect Sheet}}. So first clear Locked on `B2:B10`, then turn on protection. On a protected sheet you can no longer clear Locked. Hiding cells is not protection, and the `.xlsx` format does not turn protection on.'
    },
    'ex200-q05': {
      title: 'Print only the selected area',
      prompt: 'The sheet has a big table, but you need to print only `A1:F20`. How?',
      options: [
        'Hide all other rows and columns by hand',
        'Select `A1:F20` and choose {{Page Layout > Print Area > Set Print Area}}',
        'Delete everything except `A1:F20`',
        'Apply {{Data > Filter}}'
      ],
      hints: ['Excel has a special print area setting.', 'It is on the {{Page Layout}} tab.', 'Select the range first, then the command.'],
      explain: '{{Page Layout > Print Area > Set Print Area}} sets the print area without changing the data. Hiding and deleting damage the workbook, and a filter hides rows by a condition rather than selecting a rectangle.'
    },
    'ex200-q06': {
      title: 'Copy a sheet in the same workbook',
      prompt: 'You need a duplicate of the sheet `Plan` in this same workbook, and the original must stay. What do you do?',
      options: [
        'Right-click the sheet tab → {{Move or Copy}} → tick Create a copy → OK',
        'Right-click the sheet tab → {{Move or Copy}} → OK, without ticking Create a copy',
        'Select all cells of the sheet and paste them to a new sheet via {{Paste Special}} → {{Values}}',
        'Right-click the tab → {{Delete}}'
      ],
      hints: ['The dialog has a checkbox that separates copying from moving.', 'Without the checkbox the sheet just moves.', 'Pasting values does not carry over formulas and formatting.'],
      explain: 'The {{Move or Copy}} dialog without the Create a copy checkbox **moves** the sheet; with the checkbox it creates a copy. Pasting values via {{Paste Special}} loses formulas, formats and sheet settings. {{Delete}} would delete the sheet.'
    },
    'ex200-q07': {
      title: 'Flash Fill: take the initials',
      prompt: 'Column `A` holds surnames and first names ("Petrov Ivan"). In `B2` you typed "P.I." by hand. How do you fill the rest of the column by the pattern without formulas?',
      options: [
        '{{Data > Flash Fill}} (`⌘E` / `Ctrl+E`)',
        '{{Data > Remove Duplicates}}',
        '{{Home > Fill > Series}}',
        '{{Data > Sort}}'
      ],
      hints: ['Excel can guess the pattern from one or two examples.', 'This is "instant fill".', 'The shortcut is `Ctrl+E` (on Mac - `⌘E`).'],
      explain: 'Flash Fill recognizes the pattern from the example you typed and fills the column with values (not formulas). `Remove Duplicates` removes repeats, `Fill > Series` continues numeric and date series, `Sort` rearranges rows.'
    },
    'ex200-q08': {
      title: 'The series 1, 3, 5, 7…',
      prompt: 'You need to fill `A1:A10` with the numbers 1, 3, 5, 7… What is the shortest way?',
      options: [
        'Type 1 and 3, select both cells and drag the {{Fill Handle}} down',
        'Type 1 and drag down: Excel will figure out the step of 2 itself',
        'Type 1 and 3 and drag while holding `Ctrl` - you always get a copy',
        'Type `=A1+1` and drag'
      ],
      hints: ['Excel determines the series step from two selected cells.', 'A single number dragged with the handle is usually just copied.', 'The formula `=A1+1` gives a step of 1, not 2.'],
      explain: 'Two cells set the step: Excel continues the progression (1, 3, 5, 7…). A single cell with a number is copied when dragged, not continued. `=A1+1` gives 1, 2, 3 - the wrong step, and you do not need formulas anyway.'
    },
    'ex200-q09': {
      title: 'Row to column: Transpose',
      prompt: 'Month names are in a row `A1:L1`, but you need them in a column. How do you flip the range without retyping it?',
      options: [
        'Copy `A1:L1`, select the target cell and use {{Paste Special}} → {{Transpose}}',
        'Sort the row with {{Data > Sort}} → {{Sort A to Z}}',
        'Apply {{Data > Text to Columns}}',
        'Turn on {{Home > Wrap Text}}'
      ],
      hints: ['You need a special paste.', 'The checkbox is called "transpose".', 'Sorting and text wrapping do not change where the cells are.'],
      explain: '{{Paste Special}} with the {{Transpose}} checkbox swaps rows and columns. Sorting changes the order of values, `Text to Columns` splits text by a delimiter, and text wrapping only changes appearance.'
    },
    'ex200-q10': {
      title: 'Surname and initial',
      prompt: '`A2` holds the first name and `B2` the last name. In `C2` build "Last N.": the last name, a space, the first letter of the first name, a period. For example, `Petrov I.`',
      hints: ['The first letter is taken by a function that works from the left edge of the text.', '`LEFT(text, num_chars)`, and joining is the `&` operator.', '`=___&" "&LEFT(___,1)&"."`'],
      explain: '`=B2&" "&LEFT(A2,1)&"."` - the last name, a space, the first letter of the first name and a period. An empty first name gives `Lee .` - the formula does not fail, because `LEFT("",1)` returns empty text.'
    },
    'ex200-q11': {
      title: 'Drop-down list in a cell',
      prompt: 'In cell `D2` only `Low`, `Medium` or `High` should be selectable. What do you set up?',
      options: [
        '{{Data > Data Validation}} → {{Allow}}: {{List}}, source `Low,Medium,High`',
        '{{Home > Conditional Formatting}} → {{Data Bars}}',
        '{{Data > Filter}}',
        '{{Home > Format as Table}}'
      ],
      hints: ['You need to restrict input, not color it.', 'The tool is called "data validation".', 'The type of allowed values is List.'],
      explain: '{{Data > Data Validation}} with the {{List}} type creates a drop-down list and rejects anything not in it. Conditional formatting changes only the look, a filter selects rows, and a table formats a range.'
    },
    'ex200-q12': {
      title: 'Rule condition: highlight a row with status Late',
      prompt: 'You create a {{Home > Conditional Formatting > New Rule}} → {{Use a formula to determine which cells to format}} rule for rows `A2:C50`: a row must be colored if the status in column `C` equals `Late`. In `E2` enter the condition formula for the first row (the result is `TRUE` or `FALSE`).',
      hints: ['The condition is a comparison of the status with text; the result must be `TRUE` or `FALSE`.', 'Column `C` must be locked, the row left relative.', '`=$C2="___"`'],
      explain: '`=$C2="Late"`. Tip: `$` before `C` keeps the column when checking `A`, `B`, `C`, while the row number changes from row to row. The comparison is not case-sensitive (`late` → `TRUE`), but an extra space in `Late ` gives `FALSE`.'
    },
    'ex200-q13': {
      title: 'Range to a smart table',
      prompt: 'Which of these turns the range `A1:D50` with headers into an Excel table?',
      options: [
        '{{Home > Format as Table}} or `⌘T` / `Ctrl+T`, the {{My table has headers}} checkbox',
        '{{Data > Group}}',
        '{{Data > Data Validation}}',
        '{{Page Layout > Print Area}}'
      ],
      hints: ['The `Ctrl+T` shortcut does the same.', 'In the dialog you must confirm that there are headers.', 'Group and Data Validation do not create tables.'],
      explain: '{{Home > Format as Table}} (or `⌘T` / `Ctrl+T`) creates a table; the {{My table has headers}} checkbox makes the first row the headers. Group, Data Validation and Print Area do not create a table.'
    },
    'ex200-q14': {
      title: 'Total row',
      prompt: 'How do you add a total row under a table with a choice of function in each cell (Sum, Average, Count)?',
      options: [
        'Go to any cell of the table and turn on {{Table Design > Total Row}}',
        'Insert an empty row and type `=SUM(…)` by hand - there is no other way',
        '{{Data > Remove Duplicates}}',
        '{{Insert > Slicer}}'
      ],
      hints: ['It is a checkbox on the table\'s contextual tab.', 'The tab appears when a table cell is selected.', 'A drop-down list of functions appears in the total cells.'],
      explain: 'The {{Total Row}} checkbox on the {{Table Design}} tab adds a total row; in it you can choose a function (Sum, Average, Count…). Typing by hand also works, but "there is no other way" is wrong. Remove Duplicates and a slicer do not create a total row.'
    },
    'ex200-q15': {
      title: 'Average amount by status',
      prompt: '`A1:C9` is the table `Orders` (`Customer`, `Status`, `Amount`). `E2` holds a status. In `F2` calculate the average `Amount` of orders with that status; if there are no such orders, the text `none`.',
      hints: ['An average with a condition; when no rows match you get a divide-by-zero error.', '`AVERAGEIFS(average_range, criteria_range, criteria)` inside `IFERROR`.', '`=IFERROR(AVERAGEIFS(Orders[___], Orders[___], E2), "none")`'],
      explain: '`AVERAGEIFS` averages only the rows with the right status and skips text and empty cells. If there are no matching rows it returns `#DIV/0!`, and `IFERROR` replaces it with `none`.',
      strings: { 'нет': 'none' }
    },
    'ex200-q16': {
      title: 'What is true about Excel tables',
      prompt: 'Select **all** correct statements about Excel tables (Format as Table).',
      options: [
        'A new row under the table automatically becomes part of it',
        'A formula in a calculated column is filled into all rows automatically',
        'The table name cannot be changed after creation',
        'Filtering and sorting are available from the buttons in the headers',
        'In a table you can use references like `Sales[Amount]`'
      ],
      hints: ['Think about automatic expansion.', 'The name is changed in the Table Name field.', 'Structured references are one of the main conveniences.'],
      explain: 'A table expands when you type next to it, fills calculated columns, has filter buttons in the headers and supports structured references `Name[Column]`. The statement about the name is wrong: it is changed in {{Table Name}} on the {{Table Design}} tab.'
    },
    'ex200-q17': {
      title: 'Two-level sort',
      prompt: 'You need to sort the table by `Region` from A to Z, and within a region by `Amount` from largest to smallest. How?',
      options: [
        'Apply {{Sort A to Z}} twice: first to `Region`, then to `Amount`',
        '{{Data > Sort}} → first level `Region`, {{Add Level}} → `Amount` descending',
        '{{Data > Filter}} → pick the values by hand',
        'Copy the columns to another sheet and sort them one after another'
      ],
      hints: ['Excel supports several levels in one dialog.', 'Each next level is a "then by".', 'Two separate sorts will overwrite each other.'],
      explain: 'In the {{Custom Sort}} dialog add levels with the {{Add Level}} button: first `Region`, then `Amount` descending. If you sort twice in a row, the second sort breaks the order by region. A filter does not order data.'
    },
    'ex200-q18': {
      title: 'Who is first by amount',
      prompt: '`A1:C5` is the table `Sales`. What does the formula below return? Enter the value.',
      hints: ['`MAX` finds the largest amount, `MATCH` finds its position.', 'If the largest value appears twice, `MATCH` with `0` takes the first.', 'Then `INDEX` takes the name from the same position.'],
      explain: '`MAX` = `180`, `MATCH(…, 0)` finds the first match - position 2 (`Folder`), even though `Glue` is also `180`. `INDEX(Sales[Item], 2)` returns `Folder`. In a tie the top row wins.'
    },
    'ex200-q19': {
      title: 'Mixed references when copying',
      prompt: '`D2` contains `=$A2+B$1`. The formula was copied to `E4`. What do you get in `E4`?',
      options: [
        '`=$A4+C$1`',
        '`=$A2+B$1`',
        '`=$A4+C$3`',
        '`=$B4+C$1`'
      ],
      hints: ['Copying shifts the formula 1 column right and 2 rows down.', '`$` fixes whatever stands right after it.', '`$A` does not shift across columns, `$1` does not shift across rows.'],
      explain: 'The shift: column `+1`, row `+2`. In `$A2` the column is locked, the row shifts: `$A4`. In `B$1` the row is locked, the column shifts: `C$1`. The result is `=$A4+C$1`. The other options shift the wrong part or nothing at all.'
    },
    'ex200-q20': {
      title: 'IF with AND and text case',
      prompt: 'What does the formula below return? Enter the value.',
      hints: ['`AND` is true only when both conditions are true.', 'Text comparison in Excel is not case-sensitive.', '`12 > 10` is true; `"ok" = "OK"` is too.'],
      explain: 'Both conditions are true: `12 > 10`, and `"ok"="OK"` is `TRUE` in Excel because case is ignored. `AND` returns `TRUE`, and `IF` returns `pass`.'
    },
    'ex200-q21': {
      title: 'Price by code: exact lookup',
      prompt: '`A1:B6` is a price list (`Code`, `Price`). `E2` holds a code. In `F2` return the price for an **exact** match of the code; if the code is not found, return `0`. Use `VLOOKUP`.',
      hints: ['You need an exact lookup in the first column of the price list and protection against `#N/A`.', '`VLOOKUP(lookup_value, table, col_index, FALSE)` inside `IFERROR`.', '`=IFERROR(VLOOKUP(E2, A2:B6, ___, ___), 0)`'],
      explain: '`VLOOKUP(…, 2, FALSE)` is an exact lookup; without `FALSE` Excel would search approximately and on an unsorted price list return the wrong price. `IFERROR` replaces `#N/A` for an unknown code with `0`.'
    },
    'ex200-q22': {
      title: 'How many names start with "Ab"',
      prompt: '`A2:A9` holds product names. In `C2` count how many of them **start** with `Ab` (case does not matter).',
      hints: ['You need a count by a text pattern.', '`COUNTIF` understands the wildcard `*` - any number of characters.', '`=COUNTIF(A2:A9, "Ab___")`'],
      explain: '`=COUNTIF(A2:A9,"Ab*")` counts cells that start with `Ab`, ignoring case (`ABC kit` and `abc` match too). `Tab` and `Stab` contain `ab` not at the start, so they are not counted.'
    },
    'ex200-q23': {
      title: 'Which error is in the formula',
      prompt: 'You typed `=SUMM(A1:A5)` and got an error. Which error is it and why?',
      options: [
        '`#NAME?` - Excel does not know the function `SUMM`',
        '`#REF!` - the range `A1:A5` does not exist',
        '`#VALUE!` - there is text in the range',
        '`#DIV/0!` - the formula divides by zero'
      ],
      hints: ['Look at the function name.', 'There is no such function in Excel.', '`#REF!` appears when a reference was deleted, and `#VALUE!` when an argument has the wrong type.'],
      explain: '`#NAME?` means "Excel does not recognize the name": here it is a typo in `SUM`. `#REF!` is a lost reference (a row or column was deleted), `#VALUE!` is an argument of the wrong type, `#DIV/0!` is division by zero.'
    },
    'ex200-q24': {
      title: 'INT and MOD with negative numbers',
      prompt: 'What does the formula below return? Enter the number.',
      hints: ['`INT` rounds down, toward the smaller number, not toward zero.', '`MOD` takes the sign of the divisor: the result is non-negative when the divisor is `3`.', '`INT(-3.5)` and `MOD(-7, 3)` are calculated separately.'],
      explain: '`INT(-3.5) = -4` (down, not toward zero). `MOD(-7, 3) = 2`, because `-7 = 3×(-3) + 2`. The sum is `-4 + 2 = -2`.'
    },
    'ex200-q25': {
      title: 'Quickly pick a chart',
      prompt: 'You selected `A1:B13` (month and revenue) and do not know which chart to choose. What do you open?',
      options: [
        '{{Insert > Recommended Charts}}',
        '{{Formulas > Insert Function}}',
        '{{Data > Flash Fill}}',
        '{{Review > Protect Sheet}}'
      ],
      hints: ['Excel can suggest charts based on the shape of the data.', 'You need the {{Insert}} tab.', 'The button is called "recommended charts".'],
      explain: '{{Insert > Recommended Charts}} shows options that suit the selected data. The other commands relate to formulas, filling and protection.'
    },
    'ex200-q26': {
      title: 'Chart type for the task',
      prompt: 'You need to show how revenue changed by month over two years. Which chart type fits best?',
      options: [
        'Pie',
        'Line',
        'Doughnut',
        'Scatter with fixed categories'
      ],
      hints: ['The data runs along a time axis.', 'You need to see the trend.', 'A pie chart shows share, not change over time.'],
      explain: 'Change over time calls for a line chart (`Line`): the line shows the trend. Pie and doughnut suit shares of one whole, and scatter suits the relationship between two numeric quantities.'
    },
    'ex200-q27': {
      title: 'Axis titles',
      prompt: 'You need to add axis titles to a finished chart. Where do you go?',
      options: [
        'Select the chart → {{Chart Design > Add Chart Element > Axis Titles}}',
        '{{Home > Number Format}}',
        '{{Page Layout > Print Titles}}',
        '{{Data > Sort}}'
      ],
      hints: ['The tab appears only when a chart is selected.', 'Chart elements are added with a single button.', 'The axis titles are Axis Titles.'],
      explain: '{{Chart Design > Add Chart Element > Axis Titles}} adds titles to the horizontal and vertical axes. It is a command on a contextual tab: without a selected chart it is not there. The other commands have nothing to do with the chart.'
    },
    'ex200-q28': {
      title: 'Swap series and categories',
      prompt: 'On the chart the X axis shows products, but you need months (or the other way round). What do you do?',
      options: [
        '{{Chart Design > Switch Row/Column}}',
        'Delete the chart and make a new one by hand',
        '{{Data > Text to Columns}}',
        '{{Home > Paste Special}} → {{Transpose}} on the chart itself'
      ],
      hints: ['You do not need to touch the data.', 'There is a "row/column" button.', 'The command is on the chart\'s contextual tab.'],
      explain: '{{Switch Row/Column}} swaps series and categories without changing the data. Recreating the chart takes long, `Text to Columns` works with cells, and paste with transpose does not apply to a chart.'
    },
    'ex200-q29': {
      title: 'What is true about charts',
      prompt: 'Select **all** correct statements.',
      options: [
        'A chart is linked to the data: when a number in a cell changes, the chart updates',
        'A chart can be moved to a separate sheet',
        'The chart title cannot be changed, it comes from the first cell',
        'The chart data must be on the same sheet',
        'A pie chart suits shares of one whole'
      ],
      hints: ['A chart stores not a copy but a reference to the range.', 'The title is an ordinary editable element.', 'Series can be on other sheets.'],
      explain: 'A chart references a range, so it follows the data; it can be moved to a separate sheet; a pie chart shows shares of a whole. The title is editable, and the series can lie on another sheet.'
    },
    'ex200-q30': {
      title: 'Revenue and margin on one chart',
      prompt: 'You need to show revenue (in currency) and margin (in percent) on one chart. How do you keep the margin from collapsing onto the zero line?',
      options: [
        'Build a {{Combo}} chart and turn on {{Secondary Axis}} for the margin series',
        'Multiply the margin by 100,000 and leave it on the shared axis',
        'Show the two series as a pie chart',
        'Delete the revenue series'
      ],
      hints: ['The units differ, so you need a second scale.', 'The chart type is combination.', 'The margin is sent to the secondary axis.'],
      explain: 'A combo chart with a secondary axis gives each series its own scale: revenue on the left, margin on the right. Multiplying the margin distorts the data, a pie chart does not suit two different series, and deleting a series does not solve the task.'
    }
  }
});
