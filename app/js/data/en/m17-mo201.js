/* EN: module 17 MO-201 mock exam - 30 tasks. Stage 21 translation. */
App.i18n.content('en', {
  tasks: {
    'ex201-q01': {
      title: 'Recalculation in a workbook with data tables',
      prompt: 'The workbook is slow because of large `Data Table` ("what-if") ranges. You want all ordinary formulas to recalculate automatically, and data tables only on demand (`F9`). Which mode do you choose in {{Formulas > Calculation Options}}?',
      options: ['{{Automatic}}', '{{Automatic Except for Data Tables}}', '{{Manual}}', 'Delete the data table and use {{Goal Seek}} instead'],
      hints: ['You need a mode where automatic calculation stays on but one category is turned off.', 'There are three modes: automatic, automatic except for data tables, and manual.', 'The name of the mode literally contains the words "Except for Data Tables".'],
      explain: '{{Automatic Except for Data Tables}} recalculates everything by itself, and data tables only on `F9` (or with the calculate button). {{Automatic}} also recalculates the tables, which is what slows things down. {{Manual}} turns off automatic recalculation altogether: ordinary formulas go stale too, which is more than you need. {{Goal Seek}} is a different tool (finding one input value) and does not replace a data table.'
    },
    'ex201-q02': {
      title: 'Macros do not run after Enable Editing',
      prompt: 'You received an `.xlsm` file by email. It opened in {{Protected View}}, you clicked {{Enable Editing}}, but the macro button does not work. What should you do next?',
      options: [
        'Save the file as `.xlsx` - the macros will work in it',
        'Restart Excel: after the restart macros are enabled automatically',
        'Click {{Enable Content}} in the yellow security warning bar - it is a separate permission for macros',
        'Nothing: macros in workbooks from email never run'
      ],
      hints: ['{{Protected View}} and running macros are two different protections.', '{{Enable Editing}} only lifts Protected View.', 'After that a Security Warning bar appears with a button to enable content.'],
      explain: '{{Enable Editing}} takes the file out of {{Protected View}}, but macros stay disabled until you click {{Enable Content}} (with the "disable with notification" setting). `.xlsx` cannot store macros at all, a restart changes nothing, and "never" is wrong: the decision is yours. A caveat: for files downloaded from the internet Microsoft may block macros completely (Mark of the Web) - then you need to unblock the file in its properties.'
    },
    'ex201-q03': {
      title: 'What workbook structure protection prevents',
      prompt: 'You turned on {{Review > Protect Workbook}} with the {{Structure}} box checked (no password, sheets not protected). Select **all** actions that are now impossible.',
      options: ['Add a new sheet', 'Rename a sheet', 'Type a number into a cell', 'Change the format of cells on a sheet', 'Reorder the sheets'],
      hints: ['Structure protection concerns sheets as objects, not their contents.', 'You cannot change the set and order of sheets: insert, delete, rename, move, hide.', 'Cell values and formats are protected by a different command - {{Review > Protect Sheet}}.'],
      explain: '{{Structure}} protects the set of sheets: adding, deleting, renaming, moving, hiding/unhiding. Entering values and formatting cells is not affected - those are restricted by {{Protect Sheet}} (and only for locked cells). A password is optional: without one anybody can remove the protection, so this guards against accidents, not against a malicious user. On Windows the button is in the Protect group of the {{Review}} tab.'
    },
    'ex201-q04': {
      title: 'Cleaning a workbook before sending it to a client',
      prompt: 'Before sending a workbook to a client you need to find and remove hidden rows and sheets, comments and the author\'s personal data. What do you use?',
      options: [
        '{{Review > Protect Sheet}}',
        '{{File > Info > Check for Issues > Inspect Document}}',
        'Save the workbook as CSV',
        'Select everything and click {{Home > Clear}} > Clear Formats'
      ],
      hints: ['You need a tool that inspects the workbook and offers to remove what it finds.', 'It lives in the file information section, in the issue-checking block.', 'It is called Inspect Document: it looks for comments, hidden content and document properties.'],
      explain: '{{Inspect Document}} (from {{Check for Issues}}) scans the workbook for comments, properties and personal data, hidden rows/columns/sheets and invisible content - and removes what it finds on a button click. {{Protect Sheet}} blocks edits but deletes nothing. CSV keeps one sheet and loses formatting and formulas. {{Clear}} for formats will not remove hidden sheets or properties. The path on Mac may differ (file information) - to be verified.'
    },
    'ex201-q05': {
      title: 'Policy: only signed macros',
      prompt: 'Security policy: run only macros with a digital signature from a trusted publisher and silently block the rest. Which option do you choose in {{File > Options > Trust Center > Trust Center Settings > Macro Settings}}?',
      options: [
        '{{Disable VBA macros without notification}}',
        '{{Disable VBA macros with notification}}',
        '{{Disable VBA macros except digitally signed macros}}',
        '{{Enable VBA macros (not recommended; potentially dangerous code can run)}}'
      ],
      hints: ['You need the option whose name mentions a digital signature.', 'Signed macros from trusted publishers run, all others are blocked.', 'Of the four options three say "Disable" and one says "Enable"; you need "Disable ... except digitally signed".'],
      explain: '{{Disable VBA macros except digitally signed macros}}: macros signed by a trusted publisher run, the rest are disabled (for unsigned ones a notification is shown). The first option blocks all macros, including signed ones. The second asks the user about every macro. The fourth allows everything, which is unsafe. On Mac the security settings are in {{Excel}} > {{Settings}} - verify the path.'
    },
    'ex201-q06': {
      title: 'Drop-down list from a range',
      prompt: 'Column `D` must accept only values from the status list in `H2:H6`, with a drop-down arrow. What do you do?',
      options: [
        '{{Data > Data Validation}}: in {{Allow}} choose {{Whole number}}, and specify `H2:H6` as the range',
        '{{Data > Data Validation}}: in {{Allow}} choose {{List}}, and in {{Source}} enter `=$H$2:$H$6`',
        '{{Data > Text to Columns}} and choose a delimiter',
        '{{Home > Conditional Formatting > New Rule}} with a color scale'
      ],
      hints: ['Restricting the allowed values is a data validation feature.', 'Among the allowed types you need the one that creates a drop-down list.', '{{Allow}} → {{List}}, and the range address goes in the {{Source}} field.'],
      explain: '{{Data Validation}} → {{Allow}}: {{List}} → {{Source}}: `=$H$2:$H$6` (the address is absolute so it does not "slide"). The arrow is turned on by the {{In-cell dropdown}} checkbox. {{Whole number}} checks integers, not a list. {{Text to Columns}} splits text, and conditional formatting only colors cells and does not restrict input.'
    },
    'ex201-q07': {
      title: 'Data validation: no duplicates',
      prompt: 'For `A2:A100`, {{Data Validation}} has {{Allow}}: {{Custom}}, and the active cell is `A2`. Which formula will prevent entering duplicate values?',
      options: [
        '`=COUNTIF(A2:A100,A2)=1`',
        '`=COUNTIF($A$2:$A$100,A2)>1`',
        '`=COUNTIF($A$2:$A$100,A2)=1`',
        '`=UNIQUE($A$2:$A$100)`'
      ],
      hints: ['The validation formula is evaluated for each cell of the range and must return `TRUE` for valid input.', 'The search range must be fixed, and the checked cell must be relative.', 'The new value is also part of the range, so exactly one match is acceptable.'],
      explain: '`=COUNTIF($A$2:$A$100,A2)=1`: the range is locked, `A2` is relative - for `A3` the formula becomes `A3`. In the first option the range without `$` "slides" down (`A3:A101`) and the check breaks. `>1` would allow exactly the duplicates. `UNIQUE` returns an array, not `TRUE/FALSE`. Important: this validation only works for manual entry - pasting from the clipboard bypasses it.'
    },
    'ex201-q08': {
      title: 'Number format: millions with the letter M',
      prompt: 'A cell contains `1234567`. In {{Format Cells}} → {{Number}} → {{Custom}} you want to show `1.2M` without changing the value. Which format works?',
      options: ['`0.0,"M"`', '`0.0%"M"`', '`0.0,,"M"`', '`#,##0.0 M`'],
      hints: ['A comma right after the digit placeholders divides the number by a thousand.', 'To get millions you need to divide by a thousand twice.', 'Text characters in a format are put in quotes: `"M"`.'],
      explain: '`0.0,,"M"`: each comma at the end of the numeric part divides by 1000, two give millions: `1234567 → 1.2M`; the value in the cell does not change. `0.0,"M"` will show `1234.6M`. `0.0%"M"` multiplies by 100 and adds a percent sign. In `#,##0.0 M` the unquoted letter may be read as a format code (M is month), and there is no scaling: you get `1,234,567.0`.'
    },
    'ex201-q09': {
      title: 'Conditional formatting: the whole row',
      prompt: 'You need to color the **whole row** of the table `A2:H100` when column `D` contains `Overdue`. `A2:H100` is selected, the active cell is `A2`, and the rule is created via {{Home > Conditional Formatting > New Rule}} → {{Use a formula to determine which cells to format}}. Which formula is correct?',
      options: ['`=D2="Overdue"`', '`=$D2="Overdue"`', '`=$D$2="Overdue"`', '`="Overdue"`'],
      hints: ['The formula is written for the active (top-left) cell and is copied to the rest like a formula.', 'The column must stay `D` for all columns, while the row must change.', 'You need a mixed reference: a `$` before the column letter.'],
      explain: '`=$D2="Overdue"`: the column is fixed, the row is relative, so for any cell in a row its own `D` is compared. Without `$`, column `B` would check `E` and the coloring would "drift". `$D$2` always checks one cell - everything or nothing gets colored. Plain `"Overdue"` is not a condition at all.'
    },
    'ex201-q10': {
      title: 'Split "Last name First name" into two columns',
      prompt: 'Column `A` contains values like "Ivanov Ivan". Select **all** ways to get the last name and the first name into separate columns.',
      options: [
        '{{Data > Text to Columns}} with the {{Delimited}} type and a space as the delimiter',
        '{{Data > Flash Fill}} (`Ctrl+E`) after typing an example in the adjacent cell',
        '{{Data > Remove Duplicates}}',
        '{{Paste Special}} with the {{Transpose}} option',
        'The formulas `TEXTBEFORE(A2," ")` and `TEXTAFTER(A2," ")` (Microsoft 365)'
      ],
      hints: ['There is a wizard that splits text by a delimiter and a tool that works "by example".', 'Another option is formulas that take the text before and after the space.', '{{Remove Duplicates}} removes rows, and {{Transpose}} only rotates a range.'],
      explain: '{{Text to Columns}} splits by a delimiter (the result is values, not formulas). {{Flash Fill}} guesses the pattern from your example. `TEXTBEFORE`/`TEXTAFTER` give live formulas. {{Remove Duplicates}} deletes repeated rows, {{Transpose}} swaps rows and columns - neither splits the text inside a cell.'
    },
    'ex201-q11': {
      title: 'Advanced Filter: AND and OR in the criteria range',
      prompt: 'The criteria range for {{Data > Advanced}}:\n\n| Region | Qty |\n|---|---|\n| West | >5 |\n| East | |\n\nWhich data rows pass the filter?',
      options: [
        'Only `West` with `Qty` greater than 5',
        '`West` with `Qty` greater than 5 **and** any `East` rows',
        'All `West` and all `East`',
        'Only `East`'
      ],
      hints: ['Conditions in one row of the criteria range are combined with AND.', 'Different rows of the range mean OR.', 'The second row has only `East`, with no restriction on `Qty`.'],
      explain: 'A criteria row is an AND group; rows are combined with OR. The result: `(Region = West AND Qty > 5) OR Region = East`. An empty cell in a criteria row does not restrict that column.'
    },
    'ex201-q12': {
      title: 'IFS: grade from a score',
      prompt: '`A2` holds a score. In `C2` output the grade: `A` for `90` and above, `B` from `75`, `C` from `60`, otherwise `D`. Use `IFS`.',
      hints: ['Conditions are checked in order from top to bottom; the first one that is true gives the result.', '`IFS(condition1, value1, condition2, value2, ...)`; the "otherwise" case is a condition that is always true.', '`=IFS(A2>=90,"A", A2>=75,"B", ___, "C", TRUE, "D")`'],
      explain: '`=IFS(A2>=90,"A",A2>=75,"B",A2>=60,"C",TRUE,"D")`. Order matters: conditions go from the strictest. The final `TRUE` is the "otherwise" case; without it `A2 = 50` would give `#N/A`. This is an "if ... then ... else ..." chain. The boundaries 90/75/60 belong to the higher grade because of `>=`; an empty cell equals `0` and gives `D`.'
    },
    'ex201-q13': {
      title: 'XLOOKUP: approximate match downward',
      prompt: 'What does the formula return? Enter the text without quotes.',
      hints: ['The fifth argument `-1` sets the match mode.', '`-1` means an exact match or the nearest **smaller** value.', 'Among `0, 50, 70, 90` the nearest value not above `85` is one of them.'],
      explain: 'Mode `-1` looks for an exact match, and if there is none, the nearest smaller one. For `85` that is `70`, so the result is `B`. The fourth argument `"-"` would be returned if nothing suitable were found (for example, looking up `-5`). It is like `VLOOKUP(..., TRUE)`, but without the requirement to sort ascending and with search in any direction.'
    },
    'ex201-q14': {
      title: 'XLOOKUP: lookup to the left',
      prompt: '`C2:C6` holds product codes, `A2:A6` holds names, and `E2` holds the code to find. In `F2` return the product name by code; if the code is missing, return the text `not found`. Do not use `VLOOKUP`.',
      hints: ['The key is to the right of the result column - classic `VLOOKUP` cannot do that.', '`XLOOKUP(lookup_value, lookup_array, return_array, if_not_found)`: the ranges can be in any order.', '`=XLOOKUP(___, C2:C6, A2:A6, "not found")`'],
      explain: '`=XLOOKUP(E2, C2:C6, A2:A6, "not found")`. The lookup and return ranges are separate, so you can look to the left. The fourth argument replaces `#N/A`. Case does not matter (`k-102` finds `K-102`). With duplicates the first match is taken, like a key lookup with a single match.'
    },
    'ex201-q15': {
      title: 'LET: price with a discount',
      prompt: 'What does the formula return? Enter a number.',
      hints: ['`LET` first declares names with values, and the last argument is the result.', 'The discount `disc` depends on `qty`: when `qty >= 10` it is `0.1`.', 'Calculate: `50 × 12 × (1 − 0.1)`.'],
      explain: '`price = 50`, `qty = 12`, the discount is `0.1` because `12 >= 10`. Result: `50 × 12 × 0.9 = 540`. `LET` evaluates each name once and makes the formula readable - the names act as intermediate results.'
    },
    'ex201-q16': {
      title: 'UNIQUE: number of distinct regions',
      prompt: '`A2:A9` holds order regions (no blanks). In `F2` count how many **distinct** regions occur. Use dynamic arrays.',
      hints: ['You need to keep only the non-repeating values and count them.', '`UNIQUE(range)` returns the list of distinct values; their count is the number of rows in the result.', '`=ROWS(UNIQUE(___))`'],
      explain: '`=ROWS(UNIQUE(A2:A9))` - `UNIQUE` keeps one of each value, `ROWS` counts the rows. Case is ignored (`north` = `North`). If the range has blank cells, `UNIQUE` returns the blank as a separate value - in such data you catch it with `FILTER`.'
    },
    'ex201-q17': {
      title: 'Which formulas spill',
      prompt: 'Select **all** formulas that in Microsoft 365 return several values and spill into neighboring cells.',
      options: ['`=SORT(A2:A10)`', '`=SUM(A2:A10)`', '`=SEQUENCE(5)`', '`=XLOOKUP(E2,A2:A10,B2:D10)`', '`=COUNTA(UNIQUE(A2:A10))`'],
      hints: ['Anything that returns an array larger than one cell spills.', '`SUM` and `COUNTA` collapse values into one number.', '`XLOOKUP` returns as many values as there are columns in the return range.'],
      explain: '`SORT` returns a sorted column, `SEQUENCE(5)` returns five numbers, and `XLOOKUP` with a three-column return range `B:D` returns the whole found row. `SUM` and `COUNTA(UNIQUE(...))` collapse the array into one number, so there is no spill. If the neighboring cells are occupied, `#SPILL!` appears instead of a spill.'
    },
    'ex201-q18': {
      title: 'EDATE and the end of February',
      prompt: 'What does the formula return? Enter a number.',
      hints: ['`EDATE` shifts a date by a given number of months.', 'February has no 31st, so Excel takes the last day of the month.', '2024 is a leap year.'],
      explain: '`EDATE(31 Jan 2024, 1)` is `29 Feb 2024`: if the target month has no such day, the last day of the month is used. `DAY` gives `29` (it is a leap year; in 2025 it would be `28`). Watch for this when calculating payment due dates.'
    },
    'ex201-q19': {
      title: 'NETWORKDAYS: working days with holidays',
      prompt: '`A2` is the start date, `B2` is the end date (inclusive), and `E2:E4` are holidays. In `F2` count the number of **working days** (Mon-Fri) between the dates inclusive, excluding holidays.',
      hints: ['There is a built-in function for working days between two dates.', '`NETWORKDAYS(start, end, [holidays])` - both boundaries are included in the count.', '`=NETWORKDAYS(A2, B2, ___)`'],
      explain: '`=NETWORKDAYS(A2,B2,E2:E4)`. From `03.03` (Mon) to `14.03` (Fri) there are 10 working days; the holiday `05.03` (Wed) is subtracted, and `08.03` is a Saturday - already a day off - so the result is `9`. Empty cells in the holiday range are safe. For a different working week there is `NETWORKDAYS.INTL`.'
    },
    'ex201-q20': {
      title: 'Recording a macro relative to the active cell',
      prompt: 'You recorded a macro that formats cell `B2`. But it should format **whichever cell is selected when it runs**, not always `B2`. What should you have done before recording?',
      options: [
        'Choose {{Personal Macro Workbook}} in the {{Store macro in}} field',
        'Save the workbook as `.xlsx`',
        'Turn on {{Developer > Code > Use Relative References}}, then {{Record Macro}}',
        'Assign a shortcut in the {{Shortcut key}} field'
      ],
      hints: ['By default the recorder remembers absolute cell addresses.', 'The ribbon has a toggle that changes how references are recorded.', 'It is in the {{Code}} group next to the record button.'],
      explain: 'By default absolute references are recorded: the macro always works with `B2`. The {{Use Relative References}} toggle, turned on before recording, makes the offsets relative to the active cell. {{Store macro in}} determines where the macro is stored, {{Shortcut key}} determines how it is launched, and `.xlsx` does not store macros at all.'
    },
    'ex201-q21': {
      title: 'A button on the sheet to run a macro',
      prompt: 'How do you add a button to a sheet that runs an existing macro?',
      options: [
        '{{Developer > Controls > Insert > Button (Form Control)}}, draw the button and choose the macro in the {{Assign Macro}} dialog',
        '{{Insert > Sparklines}} and specify the macro in the data source',
        '{{Developer > Code > Macros}}: after running, the macro turns into a button by itself',
        'Double-clicking any cell runs the last recorded macro'
      ],
      hints: ['Buttons are controls, and they are on the Developer tab.', 'You need a Form Control element.', 'After you draw the button Excel opens the macro assignment dialog by itself.'],
      explain: '{{Developer}} → {{Controls}} → {{Insert}} → {{Button (Form Control)}}: you draw the button and choose the macro in {{Assign Macro}}. If the tab is missing, enable it via {{Customize Ribbon}}. Sparklines draw mini charts and do not run code; running from {{Macros}} does not create buttons; double-clicking a cell does not work that way.'
    },
    'ex201-q22': {
      title: 'SUMPRODUCT with conditions and blanks',
      prompt: 'What does the formula return? Enter a number.',
      hints: ['Each condition gives a `TRUE/FALSE` array; multiplied, they become `1/0`.', 'A row is included in the sum only if both conditions hold.', 'The empty `A5` is not equal to `West`.'],
      explain: 'Rows 2 (`West`, `6 > 5`) and 6 (`West`, `8 > 5`) match: `10 + 50 = 60`. Row 4 is `West`, but `Qty = 5`, not greater than 5. Row 3 is `East`, row 5 has an empty region. Multiplying conditions is an AND; `SUMIFS(C2:C6, A2:A6, "West", B2:B6, ">5")` gives the same result.'
    },
    'ex201-q23': {
      title: 'Goal Seek: finding the rate for a payment',
      prompt: '`B5` holds the formula `=PMT(B2/12,B3,-B4)` (the payment), `B2` is the rate (a number), `B3` is the term, `B4` is the amount. You need to find the rate at which the payment equals `5000`. How do you fill in {{Data > What-If Analysis > Goal Seek}}?',
      options: [
        '{{Set cell}}: `B2`; {{To value}}: `5000`; {{By changing cell}}: `B5`',
        '{{Set cell}}: `B5`; {{To value}}: `5000`; {{By changing cell}}: `B2`',
        '{{Set cell}}: `B5`; {{To value}}: `B2`; {{By changing cell}}: `5000`',
        '{{Set cell}}: `B5`; {{To value}}: `5000`; {{By changing cell}}: `B3:B4`'
      ],
      hints: ['{{Set cell}} is the cell with the result formula.', '{{To value}} is the desired number, {{By changing cell}} is a single cell with a value that Excel changes.', 'The changing cell must contain a number, not a formula.'],
      explain: '{{Set cell}} = `B5` (the payment formula), {{To value}} = `5000`, {{By changing cell}} = `B2` (the rate is a constant). You cannot change a formula and you cannot specify several cells - that is what {{Solver}} is for. Swapping the target and the changing cell is a typical mistake: Excel will not accept `5000` as a reference.'
    },
    'ex201-q24': {
      title: 'PivotTable calculated field: profit',
      prompt: 'A PivotTable has sums of `Revenue` and `Cost`. You need to add a field `Profit = Revenue − Cost` that is calculated inside the PivotTable and rebuilt along with it. What do you do?',
      options: [
        'Type the formula `=B5-C5` next to the PivotTable and drag it down',
        '{{Value Field Settings}} → {{Show Values As}} → {{% of Grand Total}}',
        '{{PivotTable Analyze > Fields, Items & Sets > Calculated Field}}: name `Profit`, formula `=Revenue-Cost`',
        '{{PivotTable Analyze > Refresh}}'
      ],
      hints: ['You need a new field that lives inside the PivotTable cache.', 'PivotTable field formulas are created in the calculated field menu on the contextual PivotTable tab.', 'The formula uses the names of other fields: `=Revenue-Cost`.'],
      explain: '{{Calculated Field}} (from {{Fields, Items & Sets}}) adds a field with a formula over other fields to the PivotTable. The formula works on the **sums** of the fields: for a difference that is the same as `SUM(Revenue) - SUM(Cost)`; but for a ratio such as `Profit / Revenue` the result is the ratio of sums, not the average of row ratios. A formula next to the PivotTable points to specific cells and breaks when the layout changes; {{Show Values As}} changes how one field is displayed; {{Refresh}} only updates the data.'
    },
    'ex201-q25': {
      title: 'Grouping dates in a PivotTable',
      prompt: 'A PivotTable has orders for 2 years. You right-clicked a date, chose {{Group}} and selected **only** {{Months}}. What will you get?',
      options: [
        'Every month of every year as a separate row',
        'Excel will refuse to group the dates',
        'Same-named months of different years will combine: January 2024 and January 2025 land in one row',
        'Only the last 12 months will remain'
      ],
      hints: ['The "Months" group does not know which year a date belongs to.', 'What happens to the dates `15.01.2024` and `20.01.2025`?', 'To keep months of different years apart you need to select one more grouping level.'],
      explain: 'If only {{Months}} is selected, you get 12 rows in which January 2024 and January 2025 are summed together. To get separate periods, select {{Months}} and {{Years}} (or {{Quarters}} and {{Years}}). Grouping works as long as the field has no blank or text "dates" - otherwise Excel refuses.'
    },
    'ex201-q26': {
      title: 'One slicer for two PivotTables',
      prompt: 'You want a single {{Slicer}} by region to filter two PivotTables built on the same source at once. How do you do it?',
      options: [
        'A slicer works with only one PivotTable, so you need two slicers and must change both by hand',
        'Use a {{Timeline}} instead of a slicer: it always controls all PivotTables on the sheet',
        'Add a slicer ({{Insert Slicer}}), right-click it → {{Report Connections}} and check both PivotTables',
        'Copy the slicer and paste it on the second sheet'
      ],
      hints: ['The slicer\'s link to PivotTables is set up in a separate dialog.', 'It opens from the slicer\'s context menu.', 'The PivotTables must share a source (a shared cache).'],
      explain: 'A slicer has the {{Report Connections}} setting: you check all PivotTables it controls. The condition is a common data source (a shared PivotTable cache); PivotTables on different caches cannot be linked this way. A {{Timeline}} is a slicer for dates and also needs its connections configured. A copy of a slicer stays linked to the same PivotTables and adds nothing.'
    },
    'ex201-q27': {
      title: 'Combo chart with a secondary axis',
      prompt: 'A chart shows revenue (in millions) and margin (in percent). The margin columns are not visible because of the difference in scale. How do you make the margin readable?',
      options: [
        '{{Chart Design > Change Chart Type}} → {{Combo}}: choose {{Line}} for the margin series and turn on {{Secondary Axis}}',
        '{{Chart Design > Add Chart Element > Axis Titles}}',
        '{{Chart Design > Switch Row/Column}}',
        'Increase the chart height'
      ],
      hints: ['You need a second vertical scale for one of the series.', 'The chart type can be changed for each series separately.', 'In the change-type dialog choose a combo chart and check the box for the percent series.'],
      explain: 'In {{Combo}} the type and axis are set for each series. The margin is shown as a line on the {{Secondary Axis}}: a percent scale appears on the right. {{Axis Titles}} only label the axes, {{Switch Row/Column}} swaps the series, and the chart height does not solve the problem of different units.'
    },
    'ex201-q28': {
      title: 'What is true about sparklines',
      prompt: 'Select **all** true statements about sparklines ({{Insert > Sparklines}}).',
      options: [
        'A sparkline lives inside a cell and resizes with it',
        'There are three types: {{Line}}, {{Column}} and {{Win/Loss}}',
        'A sparkline has a {{Chart Title}} and a {{Legend}}, like a regular chart',
        'By default each sparkline has its own axis scale; a common scale for a group is set with {{Same for All Sparklines}}',
        'Sparklines are updated only after {{Refresh All}}'
      ],
      hints: ['A sparkline is a mini chart in a cell, not a separate object on the sheet.', 'It has no title or legend, and the data is picked up automatically.', 'The axis scale can be made the same for all sparklines in a group.'],
      explain: 'A sparkline is a picture inside a cell, of three types. It has no titles or legends (a difference from a chart). By default each has its own scale, so to compare rows you turn on {{Same for All Sparklines}}. Sparklines update automatically when the data changes - {{Refresh All}} is not needed for that.'
    },
    'ex201-q29': {
      title: 'Calculated column in a table',
      prompt: 'The `Orders` table has columns `Qty` and `Price`. A new column needs the row total. Which formula is correct for a calculated column?',
      options: ['`=Orders[Qty]*Orders[Price]`', '`=[@Qty]*[@Price]`', '`=SUM(Orders[Qty])*SUM(Orders[Price])`', '`=Qty*Price`'],
      hints: ['The formula must take values from the current table row.', 'In structured references the `@` sign does this.', '`[@Qty]` is the value of the `Qty` column in the same row.'],
      explain: '`=[@Qty]*[@Price]`: `@` means "this row", i.e. the column values in the current table row. The first option refers to the entire columns, not the current row. The third multiplies the sums of whole columns - that is not a row total. `=Qty*Price` just uses unknown names (`#NAME?`). The formula fills the whole column automatically.'
    },
    'ex201-q30': {
      title: 'Show Values As: share of the grand total',
      prompt: 'A PivotTable has regions in rows, years in columns, and the sum of `Amount` as values. You want to show what share of the **entire** sum (across all years and regions) each cell represents. What do you choose in {{Value Field Settings}} → {{Show Values As}}?',
      options: ['{{% of Column Total}}', '{{% of Row Total}}', '{{% of Grand Total}}', '{{Running Total In}}'],
      hints: ['You need a share of a single number - the total of the whole PivotTable.', 'The other options divide by the column or row total.', 'The name contains the words Grand Total.'],
      explain: '{{% of Grand Total}} divides each cell by the overall total - all the shares add up to 100%. {{% of Column Total}} divides by the total of its own year (each year gives 100%), {{% of Row Total}} divides by the region total, {{Running Total In}} computes accumulation. The field value itself does not change - this is only a display mode.'
    }
  }
});
