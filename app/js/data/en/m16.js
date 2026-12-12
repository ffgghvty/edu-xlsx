/* EN: module 16 "Automation" - lessons and tasks. Stage 21 translation. */
(function () {
  const fence = (lang, code) => '```' + lang + '\n' + code + '\n```';
  const vba = (code) => fence('vba', code);

  App.i18n.content('en', {
    modules: {
      'm16-automation': {
        title: 'Automation',
        summary: 'Macros and VBA, Office Scripts and security: how to record repetitive actions, read code, and avoid running someone else\'s malware.'
      }
    },
    lessons: {
      'l16-record-macro': {
        title: 'Record a macro: the Developer tab, Record Macro, the .xlsm format',
        goal: 'Turn on the Developer tab, record a simple macro, run it, and save the workbook in a macro-enabled format.',
        body: [
          '## Why\nEvery Monday you do the same thing: select the header, make it bold, add a filter, set the column widths. That is 30 seconds of manual work and a risk of forgetting something. A [[macro|macro]] remembers such actions and repeats them with one command. Under the hood it is [[vba|VBA]] code: Excel writes it for you while you work.\n```sheet\n# Before: a header with no formatting, formatted by hand every time\nItem | Qty | Price\nTea | 3 | 120\n```\n```sheet\n# After running the FormatHeader macro: A1:C1 is bold and filled (highlighted)\n[Item] | [Qty] | [Price]\nTea | 3 | 120\n```',
          '## Turning on the Developer tab\nThe {{Developer}} tab is hidden by default.\n- **Mac:** {{Excel > Settings > Ribbon & Toolbar}} → in the {{Main Tabs}} list tick {{Developer}} → {{Save}} (or {{OK}}).\n- **Windows:** {{File > Options > Customize Ribbon}} → on the right, in {{Main Tabs}}, tick {{Developer}} → {{OK}}.\nThe {{Code}} group now has the buttons {{Visual Basic}}, {{Macros}}, {{Record Macro}} and {{Use Relative References}}.',
          '## Recording a macro\n1. {{Developer > Code > Record Macro}}.\n2. {{Macro name}} - a name with no spaces that starts with a letter: `FormatHeader`.\n3. {{Shortcut key}} - optional, one letter. Do not take familiar shortcuts (`C`, `V`, `S`): the macro will override them.\n4. {{Store macro in}} - {{This Workbook}} (the macro lives in this workbook) or {{Personal Macro Workbook}} (shared by all your workbooks, see below).\n5. Click {{OK}} and **do only the actions you need**: select `A1:H1`, {{Home}} → bold, fill color.\n6. {{Developer > Code > Stop Recording}}.\nTo run it: {{Developer > Code > Macros}} → choose the macro → {{Run}}, or use the shortcut you assigned.',
          '## Absolute and relative references\nBy default the recorder remembers **absolute addresses**: you selected `A1:H1` - the macro will always select `A1:H1`. If the macro should work from the current cell ("make the next row down bold"), turn on {{Developer > Code > Use Relative References}} before recording: then offsets from the active cell are recorded. The button stays on until you click it again or close Excel.',
          '## The .xlsm format\nA workbook in {{Excel Workbook (.xlsx)}} **cannot store macros**: when you save, Excel warns that the code will be lost. Choose {{File > Save As}} and the type {{Excel Macro-Enabled Workbook (.xlsm)}} (on Mac, the {{File Format}} field in the {{Save As}} window). An `.xlsm` file is the same as `.xlsx` plus a VBA block, which is why it is opened with care (see the security lesson).',
          '## Personal Macro Workbook\nA macro in {{This Workbook}} works only in this workbook. If you want "my formatting macro everywhere", choose {{Personal Macro Workbook}}: Excel creates a hidden workbook `PERSONAL.XLSB` that opens together with Excel. A macro from it is available in any workbook. When you close Excel, it offers to save changes to it.',
          '## What the recorder writes\nThe recorder writes **everything**, including unnecessary selections (`Select`, `Selection`). For the header in the example you get roughly this code (the real one is longer: the fill color adds a few more lines):\n' + vba(`Sub FormatHeader()
    Range("A1:C1").Select
    Selection.Font.Bold = True
End Sub`) + '\nLine by line:\n- `Sub FormatHeader()` and `End Sub` - the start and end of the macro; the name comes from the {{Record Macro}} window;\n- `Range("A1:C1").Select` - your mouse selection recorded as a command;\n- `Selection.Font.Bold = True` - "make the font of the selection bold".\nThe recorder cannot do loops and conditions - you will add them by hand in the next lessons. A macro that has run **cannot be undone** with `⌘Z` / `Ctrl+Z`: the undo history is cleared. So try it on a copy of the file.',
          '## Common mistakes\n- You saved as `.xlsx` and the macros vanished: tomorrow you open the file, the {{Macros}} window is empty, and the button runs nothing.\n- You recorded a macro with absolute addresses when you needed a relative one.\n- You made extra clicks during recording - they went into the macro too.\n- You assigned `Ctrl+C` as the macro shortcut - while this workbook is open, normal copying stops working **in all workbooks**: the macro shortcut overrides the standard one globally.'
        ].join('\n\n'),
        steps: [
          'Turn on the {{Developer}} tab (Mac: {{Excel > Settings > Ribbon & Toolbar}}; Windows: {{File > Options > Customize Ribbon}}).',
          'Click {{Developer > Code > Record Macro}}, name it `FormatHeader`, {{Store macro in}} - {{This Workbook}}, {{OK}}.',
          'Select `A1:C1`, make the font bold, fill it with a color, and stop recording: {{Developer > Code > Stop Recording}}.',
          'Clear the formatting and run the macro: {{Developer > Code > Macros}} → `FormatHeader` → {{Run}}.',
          'Save as {{Excel Macro-Enabled Workbook (.xlsm)}}; close and reopen the file - the warning bar will show a button to enable macros.'
        ]
      },
      'l16-vba-editor': {
        title: 'The Visual Basic Editor: modules, Sub, MsgBox, running and debugging',
        goal: 'Open the VBA editor, read recorded code, write your own Sub procedure, run it, and step through it.',
        body: [
          '## Why\nA recorded macro is always a rough draft. To fix it ("do not select, just format"), or to add a loop or a condition, you need to open the code. It lives in the **VBA editor** - the Visual Basic Editor (VBE): a separate window with its own interface.',
          '## Opening the editor\n{{Developer > Code > Visual Basic}} (on Windows also `Alt+F11`; on Mac `⌥F11`, sometimes `fn+⌥F11`) or via {{Developer > Code > Macros}} → choose a macro → {{Edit}}. On the left is the {{Project Explorer}} (a tree: workbooks, sheets, modules), on the right is the code window. If the pane is missing: the View menu → {{Project Explorer}}. The {{Immediate Window}} is handy for quick checks.',
          '## Modules and procedures\nCode is stored in **modules**. The recorder creates `Module1`; you add your own module via Insert → {{Module}}. Inside a module are **procedures**: a block between `Sub` and `End Sub`.\n' + vba(`Sub FormatHeader()
    ' A comment starts with an apostrophe
    Range("A1:C1").Font.Bold = True
    Range("A1:C1").Interior.Color = RGB(255, 235, 156)
End Sub`) + '\nThe procedure name is the macro name. The parentheses `()` are required. The line `Range("A1:C1").Font.Bold = True` reads like a path: range → font → the "bold" property ← True.',
          '## Your first procedure\n' + vba(`Option Explicit

Sub Hello()
    Dim x As Long
    x = 5
    x = x * 2
    MsgBox "Result: " & x
End Sub`) + '\n`MsgBox` shows a window with text; `&` joins strings (in Excel formulas it is `&` too); `Dim x As Long` declares a variable - a whole number. `Option Explicit` at the top of a module **requires you to declare** variables: a typo `xx` instead of `x` then becomes an error rather than a silent zero result. Always turn it on.\nLine by line, what `Hello` does:\n- `Dim x As Long` - we made a "box" `x` for a whole number;\n- `x = 5` - put 5 into it;\n- `x = x * 2` - Excel takes what is in `x` (5), multiplies it by 2 and puts the result back: now it holds 10;\n- `MsgBox "Result: " & x` - joins the text and the number; the screen shows a window `Result: 10`.',
          '## Running\nPut the cursor inside the procedure → {{Run > Run Sub/UserForm}} (on Windows `F5`; on Mac the item is in the same menu, check the keys). Or from Excel: {{Developer > Code > Macros}} → {{Run}}. If the cursor is outside a procedure, VBE shows a list of macros. To stop a hung macro: `Esc` (sometimes `Ctrl+Break`).',
          '## Debugging\nThe most honest way to understand code is to walk through it line by line.\n- {{Debug > Step Into}} - run the next line (Windows `F8`; on Mac check the key in the {{Debug}} menu).\n- A line highlighted in yellow has **not been executed yet**. Hover over a variable: its value appears.\n- {{Debug > Toggle Breakpoint}} - a red dot: the run will stop at that line.\n- `Debug.Print x` prints the value to the {{Immediate Window}} - like `print` in programming.\n- A run-time error: the Debug dialog highlights the line with the problem.',
          '## Macro vs function\nBesides `Sub` there is `Function` - it **returns a value** and can be called straight from a cell as a user-defined function. We do not cover that topic: `Sub` is enough for a start.',
          '## Common mistakes\n- You forgot `Option Explicit` - a typo in a variable name goes unnoticed: you wrote `xx = x * 2` but showed `x` in `MsgBox` - the window still says `5` and there is no error. With `Option Explicit` the editor stops at `xx` right away with the message `Compile error: Variable not defined`.\n- People try to run a procedure with parameters via {{Macros}} - such procedures are not visible in the list.\n- `Sub` without `End Sub` - Compile error.\n- You edit the code and forget to save the workbook as `.xlsm`.'
        ].join('\n\n'),
        steps: [
          'Open the editor with {{Developer > Code > Visual Basic}}, and in the Insert menu choose {{Module}}.',
          'Type the `Hello` procedure from the lesson together with `Option Explicit` on the first line.',
          'Put the cursor inside the `Sub` and run {{Run > Run Sub/UserForm}}: a window `Result: 10` should appear.',
          'Set {{Debug > Toggle Breakpoint}} on `x = x * 2`, run it and continue through {{Debug > Step Into}}; watch the value of `x`.',
          'Replace `MsgBox` with `Debug.Print x` and find the result in the {{Immediate Window}}.'
        ]
      },
      'l16-vba-range': {
        title: 'VBA: Range, Cells, Offset, variables, For and If',
        goal: 'Read and write cell values from code, count with a loop, and branch the logic with a condition.',
        body: [
          '## Why\nFor a macro to do something smarter than replaying clicks, you need to be able to **refer to a cell**, **read** it, **make a decision** and **repeat** for all rows. These are four elements: `Range`/`Cells`, variables, `If`, loops.',
          '## Range, Cells and Offset\n' + vba(`Range("A1").Value = 5            ' write to A1
Range("B1").Value = Range("A1").Value * 2
Cells(2, 3).Value = 7            ' row 2, column 3 = C2
Range("B2").Offset(1, 2).Value = 9   ' from B2: 1 down, 2 right = D3
Range("A2:A10").Clear            ' a method: clear the range`) + '\n- `Range("C2")` - by address as in Excel;\n- `Cells(row, column)` - by numbers, handy in a loop: `Cells(i, 3)`;\n- `Offset(rows, cols)` - a shift from a cell; positive numbers go down/right, negative ones go up/left;\n- `.Value` - the value (a property); `.Formula` - the formula as text; `.Clear` - a method.\n```sheet\n# The sheet after the first four lines of code (A2:A10 is empty, Clear changes nothing)\n[5] | [10] | |\n | | [7] |\n | | | [9]\n```\nThe values: `A1` is 5; `B1` is 5*2 = 10; `C2` is row 2, column 3; `D3` is 1 down and 2 right from `B2`.\nThis is part of the [[object-model|object model]]: object → dot → property or method. By default the active sheet is used; to be precise, write `Worksheets("Sales").Range("A1")`.',
          '## Variables and types\n' + vba(`Dim total As Double      ' a number with a fraction
Dim n As Long            ' a whole number
Dim name As String       ' text
Dim ws As Worksheet      ' an object: a sheet
Set ws = Worksheets("Sales")   ' objects are assigned with Set`) + '\n`Dim` declares a variable, `As` gives the type. For a number with cents use `Double`, for a counter and a row number use `Long` (`Integer` is too short for 1,000,000 rows). Assignment is the `=` sign; comparison inside `If` is also `=` (the same as in formulas).',
          '## If / ElseIf / Else\n' + vba(`If Range("A1").Value > 100 Then
    Range("B1").Value = "Large"
ElseIf Range("A1").Value > 10 Then
    Range("B1").Value = "Medium"
Else
    Range("B1").Value = "Small"
End If`) + '\nComparison operators: `=`, `<>`, `<`, `>=`; logic - `And`, `Or`, `Not`. The remainder of a division is `Mod`: `i Mod 2 = 0` means even.\n**A trap:** in VBA an empty cell equals both `0` and `""`. The check `If c.Value = 0` fires on a zero and on an empty cell. If you need to tell empty cells apart, write `IsEmpty(c.Value)`.\nFor example, you need to flag zero balances: a loop with a `= 0` check will flag both a real `0` and an empty cell you skipped while typing - "extra" zeros appear in the report.',
          '## For and For Each loops\n' + vba(`Dim i As Long, s As Long
For i = 1 To 10
    If i Mod 2 = 0 Then s = s + i
Next i
' now s = 30 (2+4+6+8+10)

Dim c As Range
For Each c In Range("A2:A20")
    If c.Value > 100 Then c.Interior.Color = vbYellow
Next c`) + '\n`For i = 1 To 10` repeats the body with `i` from 1 to 10 inclusive. `For Each c In Range(…)` goes through the cells of the range one by one.\nHow the first loop counts: `i` = 1 - odd, skip; `i` = 2 → `s` = 0+2 = 2; `i` = 4 → 6; `i` = 6 → 12; `i` = 8 → 20; `i` = 10 → 30.\nThe second loop on the data `A2:A6` (at work this is how orders above a threshold are highlighted):\n```sheet\n# Before: numbers in A2:A6. After: the loop turned the cells greater than 100 yellow (highlighted)\nTotal\n50\n[150]\n80\n[200]\n100\n```\nThe value `100` is not highlighted: the condition `> 100` is strict. The last filled row is found like this: `Cells(Rows.Count, "A").End(xlUp).Row` - "go to the very bottom of column A and go up to the first filled cell" (the equivalent of `Ctrl+↑`).',
          '## Common mistakes\n- `Range(i, 3)` instead of `Cells(i, 3)`.\n- Forgetting `Set` when assigning an object: `ws = Worksheets(1)` is an error.\n- `Integer` for a row number: at row 32,768 the macro stops with the message `Run-time error 6: Overflow`.\n- The `= 0` check also catches empty cells.\n- A loop over thousands of cells with a write to each one: without `Application.ScreenUpdating = False` it is very slow.'
        ].join('\n\n'),
        steps: [
          'In a new module create `Sub Practice()` with `Option Explicit`.',
          'Write the number `5` to `A1` and double the value of `A1` into `B1`.',
          'Write the number `7` to `Cells(2, 3)` and check that it landed in `C2`.',
          'Write a `For i = 1 To 10` loop with `If i Mod 2 = 0`, show the sum via `MsgBox`: you should get `30`.',
          'Replace the hard-coded range with `For Each c In Selection` and color the cells greater than `100`.'
        ]
      },
      'l16-vba-practical': {
        title: 'VBA in practice: looping over rows, cleaning data, a button',
        goal: 'Write a macro that goes through the rows of a table, cleans text, and run it with a button on the sheet.',
        body: [
          '## Why\nHere are three real tasks for a macro: go through rows and mark something; tidy up text; give a colleague a "Make it nice" button so they do not have to open the editor.',
          '## A template for looping over rows\n' + vba(`Option Explicit

Sub MarkBigOrders()
    Dim ws As Worksheet, lastRow As Long, i As Long
    Set ws = ThisWorkbook.Worksheets("Sales")
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row

    Application.ScreenUpdating = False
    For i = 2 To lastRow
        If ws.Cells(i, "H").Value >= 100 Then
            ws.Cells(i, "I").Value = "Big"
        Else
            ws.Cells(i, "I").Value = "Regular"
        End If
    Next i
    Application.ScreenUpdating = True
End Sub`) + '\nThe structure is always the same: take the sheet → find the last row → loop from the first data row to the last.\nLine by line:\n- `Set ws = ThisWorkbook.Worksheets("Sales")` - we stored the sheet in a variable so we do not write it each time;\n- `lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row` - we went to the very bottom of column `A` and went up to the last filled cell: this is the number of the last data row;\n- `For i = 2 To lastRow` - from the second row (the first is the header) to the last;\n- `If … >= 100 Then … Else …` - for each row we read `H` and write a label to `I`.\n```sheet\n# The Sales sheet before and after the macro: column I was filled by MarkBigOrders (highlighted)\nOrder | | | | | | | Amount | Flag\n1001 | | | | | | | 120 | [Big]\n1002 | | | | | | | 80 | [Regular]\n1003 | | | | | | | 100 | [Big]\n```\nRow `1003`: the condition is `>= 100`, so exactly `100` is already `Big`. `ScreenUpdating = False` turns off redrawing and speeds up the loop many times over; **be sure** to turn it back on. The condition `>= 100` can be written as **one formula** in a column: `=IF(H2>=100, "Big", "Regular")` - for labeling a formula is better: it is live and recalculates itself. You need a macro when you need a **one-time result as values**.',
          '## Accumulating a sum\n' + vba(`Dim total As Double
For i = 2 To lastRow
    If ws.Cells(i, "C").Value = "West" And ws.Cells(i, "F").Value >= 8 Then
        total = total + ws.Cells(i, "H").Value
    End If
Next i
MsgBox total`) + '\nOn this data (for clarity, columns `C`, `F`, `H` are shown side by side):\n```sheet\n# Region | Qty | Amount: only the first row matches\nRegion | Qty | Amount\nWest | 8 | 40\nWest | 5 | 70\nEast | 9 | 30\n```\nRow 2: `West` and `8 >= 8` - add 40. Row 3: `West`, but `5 < 8` - skip. Row 4: `East` - skip. `total` is `40`.\nThe same with one formula: `=SUMIFS(Sales!H:H, Sales!C:C, "West", Sales!F:F, ">=8")`. The formula and the accumulating loop give the same result: the loop just does the same thing row by row. Text comparison in VBA is **case-sensitive** by default (`"west"` ≠ `"West"`); in `SUMIFS` it is not.',
          '## Cleaning data\n' + vba(`Sub CleanNames()
    Dim c As Range
    For Each c In Selection
        If Not IsEmpty(c.Value) Then
            c.Value = Application.WorksheetFunction.Proper( _
                Application.WorksheetFunction.Trim(c.Value))
        End If
    Next c
End Sub`) + '\nIn VBA you can call worksheet functions through `Application.WorksheetFunction.<Name>`. The plain VBA `Trim` removes spaces **only at the edges**, while `WorksheetFunction.Trim` also collapses repeated spaces inside (like `TRIM` in a cell). The `_` at the end of a line is a line continuation for a long line of code. `IsEmpty` skips empty cells so we do not write `""` into them.\nLine by line:\n- `For Each c In Selection` - take each selected cell in turn;\n- `If Not IsEmpty(c.Value) Then` - skip the empty ones;\n- `Trim(c.Value)` - first remove extra spaces, `Proper(…)` - then capitalize the first letter of each word (the order is from the inside out, as in a formula);\n- we write the result back into the same cell.\n```sheet\n# Before: a name with spaces and mixed case. After: CleanNames has run (highlighted)\nName | Result\nanna   IVANOVA | [Anna Ivanova]\n```\nCell `A2` originally holds ` anna   IVANOVA ` (spaces at the edges and three in the middle); the macro writes the result into the same cell; here it is shown separately for clarity. At work this is how CRM exports are cleaned before `XLOOKUP`.',
          '## A button for a macro\n1. {{Developer > Controls > Insert}} → in the {{Form Controls}} group choose {{Button (Form Control)}} (on Mac: {{Developer > Button}}).\n2. Draw the button on the sheet - the {{Assign Macro}} window opens right away.\n3. Choose the macro → {{OK}}. The button label is edited by right-click → Edit Text.\nThe sheet with the button must be saved as `.xlsm`. Those you send the workbook to will have to enable macros (see the security lesson).',
          '## Common mistakes\n- Deleting rows in a loop from top to bottom: after row 3 is deleted, the former row 4 becomes the third, and `i` has already moved to 4 - consecutive rows to delete stay in the table. Delete from the bottom up (`For i = lastRow To 2 Step -1`).\n- `Application.ScreenUpdating = False` without turning it back to `True` - the screen is "frozen" after an error (set `True` before the error or in the handler).\n- The macro wiped out data: make a copy before running - `Ctrl+Z` will not undo it.\n- References `Range("A" & i)` without a sheet name work on the active sheet - which is a different one if the user has switched.'
        ].join('\n\n'),
        steps: [
          'Enter the names from the `Customers` sheet in `A2:A10` and add extra spaces at the start, end and middle of some of them.',
          'Paste the `CleanNames` procedure into a module, select `A2:A10` and run it from {{Developer > Code > Macros}}.',
          'Copy the `Sales` table into a workbook and run `MarkBigOrders` - make sure the last row is detected without manually editing `200`.',
          'Insert a button: {{Developer > Controls > Insert}} → {{Button (Form Control)}}, and in the {{Assign Macro}} window specify `MarkBigOrders`.',
          'Check the loop sum against the `SUMIFS` formula for the region `West` with `Qty >= 8`.'
        ]
      },
      'l16-office-scripts': {
        title: 'Office Scripts: the Automate tab, TypeScript, Power Automate',
        goal: 'Understand how Office Scripts differ from VBA, where they are available, and record your first script.',
        body: [
          '## Why\nVBA is a language from the 1990s: it works only on a computer and is considered a security risk. [[office-scripts|Office Scripts]] are a modern replacement for Excel scripts: the code is **TypeScript** (a variant of JavaScript), stored in the cloud, run in the browser, and can be called from **Power Automate** (automated flows, for example "every morning process the new file from email").',
          '## Where they are available\n- **Excel for the web** - the main environment; you need a Microsoft 365 work or school subscription, plus administrator permission.\n- **Windows** - available too, in Microsoft 365 versions with the right license.\n- **Mac** - depends on the version and license; with a personal Microsoft 365 subscription the {{Automate}} tab may be missing. Check your Excel: if there is no tab, Office Scripts are not available to you, and VBA remains.\nThe workbook must be in OneDrive or SharePoint (the cloud); scripts are stored there too.',
          '## Recording and running\n1. {{Automate > Record Actions}} - Excel records your actions.\n2. When you are done - Stop; the script gets a name and appears in {{All Scripts}}.\n3. {{Automate > All Scripts}} → choose the script → {{Run}}. If you choose {{New Script}}, the {{Code Editor}} opens for manual entry.\n' + fence('typescript', `function main(workbook: ExcelScript.Workbook) {
  // Get the active sheet and write a value to A1
  let sheet = workbook.getActiveWorksheet();
  sheet.getRange("A1").setValue("Hello");
}`) + '\nThe editor suggests objects (`workbook`, `getRange`, `setValue`). The idea is the same as in VBA: object → method; but the syntax is like JavaScript: curly braces, `let` instead of `Dim`.\nLine by line:\n- `function main(workbook: ExcelScript.Workbook) {` - the entry point: Excel calls `main` and passes it the current workbook in `workbook` (the equivalent of `Sub` in VBA);\n- `let sheet = workbook.getActiveWorksheet();` - take the active sheet and put it in the variable `sheet`;\n- `sheet.getRange("A1").setValue("Hello");` - take cell `A1` and write text into it (the equivalent of `Range("A1").Value = "Hello"`);\n- `}` - the end of the script.\n```sheet\n# The sheet before the script and after: A1 is filled (highlighted)\nHello\n```\nAt work such a script is run from Power Automate, for example to write the date into a summary file every morning.',
          '## VBA or Office Scripts\n- **Language:** VBA is Visual Basic; Office Scripts is TypeScript.\n- **Where it works:** VBA - desktop Excel; Office Scripts - the web (and desktop with a suitable license).\n- **Where it is stored:** VBA - in the `.xlsm` workbook; Office Scripts - in the cloud (OneDrive).\n- **Scheduled runs:** VBA - no; Office Scripts - yes, through Power Automate.\n- **Access to files and the system:** VBA - yes (and that is the risk); Office Scripts - no, a sandbox.\nVBA is still more powerful in desktop Excel (forms, working with other programs); Office Scripts are safer and work well with the cloud.',
          '## Common mistakes\n- Looking for the {{Automate}} tab in a local `.xlsx` when the workbook is not in the cloud.\n- Expecting it to run in Excel for Mac: the features depend on the version.\n- Copying VBA code into Office Scripts: the languages differ, so you have to port it by hand.'
        ].join('\n\n'),
        steps: [
          'Open a workbook from OneDrive in Excel for the web (or in desktop Excel with the {{Automate}} tab).',
          'Click {{Automate > Record Actions}}, type the word `Test` in `A1`, make it bold and stop recording.',
          'Open {{Automate > All Scripts}}, find the script and look at the code in the {{Code Editor}}.',
          'Change the text in `setValue` and run the script with the {{Run}} button.',
          'Find the line with `getRange` in the code and match it with `Range("A1")` from VBA.'
        ]
      },
      'l16-security': {
        title: 'Macro security: Macro Settings, Protected View, signatures',
        goal: 'Understand why macros are dangerous, how the Trust Center works, and what to do with other people\'s .xlsm workbooks.',
        body: [
          '## Why\nA macro is a **program** run with your rights. An attachment `Invoice_March.xlsm` can read your files, send them out, or encrypt your disk. Many attacks on office workers start exactly with an email and the phrase "enable macros to see the content". That is why Excel blocks macros by default.',
          '## What Excel does to protect you\n- [[protected-view|Protected View]]: a workbook from the internet, email or another unsafe folder opens in {{Protected View}} mode: read-only, macros and external data are off, a yellow bar at the top with the {{Enable Editing}} button.\n- After {{Enable Editing}} the macros are **still off**: a Security Warning bar at the top with the {{Enable Content}} button.\nSo it is a chain of two steps: the file is open in {{Protected View}} (reading) → {{Enable Editing}} (you can edit, macros are off) → {{Enable Content}} (macros work). Each step is a separate decision.\n- On Windows, for files that came from the internet, Microsoft blocks macros outright by default (a red bar: it cannot be enabled with the usual button). This is the Mark of the Web; the block can be removed only deliberately through the file properties - do not do this for other people\'s files.',
          '## Macro Settings\nThe path on Windows: {{File > Options > Trust Center > Trust Center Settings > Macro Settings}}. On Mac the security section is in {{Excel > Settings}}, the Security item (check the path). There are four modes (this is how they are labeled in Windows Microsoft 365; on Mac and in older versions they are "Disable all macros …" and "Enable all macros"):\n- {{Disable VBA macros without notification}} - off and silent;\n- {{Disable VBA macros with notification}} - the default mode: off, but the {{Enable Content}} button is visible;\n- {{Disable VBA macros except digitally signed macros}} - only macros with a [[digital-signature|digital signature]] from a trusted publisher run;\n- {{Enable VBA macros (not recommended; potentially dangerous code can run)}} - all are allowed, including malicious ones. **Do not turn this on.**\nThe separate checkbox {{Trust access to the VBA project object model}} lets programs change code in other workbooks - it is off by default.',
          '## Signatures and trusted locations\n- A signature: in VBE - Tools → {{Digital Signature}}; for personal tests you can make a self-signed certificate, for work files - a signature from the company. Then the recipient adds the publisher to the trusted list once.\n- {{Trusted Locations}} - folders from which workbooks open without warnings. Keep only your own files there; never add "Downloads" or the whole desktop.',
          '## Danger signs\n- An email with an unexpected `.xlsm`, `.xlsb` or `.xls` and a request to "enable content".\n- Macros named `Auto_Open`, `Workbook_Open` - they run on their own when the file opens.\n- Someone else\'s code with `Shell`, `CreateObject("WScript.Shell")`, `URLDownloadToFile`, `Kill` - launching programs, downloading files, deleting files.\n- The workbook asks you to lower the protection level or turn off the antivirus.',
          '## What to do with someone else\'s .xlsm\n1. Do not click {{Enable Editing}}/{{Enable Content}} until you know the sender and have confirmed the email with them through another channel.\n2. If you only need the data - ask for an `.xlsx` or open it in Protected View, the data is visible.\n3. If you want to study the code - open VBE and **read** it without running it; do not run anything through Step Into on a work machine.\n4. Sign your own `.xlsm` files or distribute them from a trusted folder.',
          '## Common mistakes\n- You turned on {{Enable VBA macros (not recommended; potentially dangerous code can run)}} "so it does not get in the way" - now any workbook can run code.\n- You decided that `.xlsx` is safe: it is safe as a format, but external links and hyperlinks remain a risk.\n- You clicked {{Enable Editing}} and think macros can now be run - these are two different steps.'
        ].join('\n\n'),
        steps: [
          'Open {{File > Options > Trust Center > Trust Center Settings > Macro Settings}} (Windows) and make sure {{Disable VBA macros with notification}} is selected.',
          'Open {{Trusted Locations}} and see which folders are trusted; remove the unnecessary ones.',
          'Open {{Protected View}} in the Trust Center and check that protection is on for files from the internet.',
          'Open your own `.xlsm` workbook and find the {{Enable Content}} bar: make sure the macro run button does not work until you click it.',
          'Write a rule for yourself: when it is safe to click {{Enable Content}}.'
        ]
      }
    },
    tasks: {
      'm16-t01': {
        title: 'Which format to save a workbook with a macro in',
        prompt: 'You recorded a macro and click {{File > Save As}}. Which format must you save the workbook in for the macro to stay inside?',
        options: [
          '{{Excel Macro-Enabled Workbook (.xlsm)}}',
          '{{Excel Workbook (.xlsx)}}',
          'CSV (comma delimited)',
          'Any format: the macro is stored in the Excel program, not in the file'
        ],
        hints: ['A macro is code, so it has to live in the file itself.', 'The ordinary `.xlsx` format cannot store code.', 'The format that stores macros has the letter `m` - macro-enabled.'],
        explain: 'A macro is VBA code saved inside the workbook. The `.xlsx` format contains no code: Excel will warn you and throw the macros away. You need {{Excel Macro-Enabled Workbook (.xlsm)}}. The exception is the Personal Macro Workbook (`PERSONAL.XLSB`), which stores macros separately, but that is also a file with code.'
      },
      'm16-t02': {
        title: 'Where to store a macro "for all workbooks"',
        prompt: 'You recorded a report-formatting macro and want to run it in **any** workbook without copying the code. What should you choose in the {{Store macro in}} field of the {{Record Macro}} dialog?',
        options: [
          '{{This Workbook}}',
          '{{Personal Macro Workbook}}',
          'New Workbook - then the macro will appear in all workbooks',
          'Nothing: a macro is always available in all workbooks'
        ],
        hints: ['You need a place that opens with Excel, not with a single workbook.', 'This is the user\'s hidden service workbook.', '`PERSONAL.XLSB` is a hidden workbook; macros from it are visible in any open workbook.'],
        explain: '{{This Workbook}} ties the macro to the current workbook. {{Personal Macro Workbook}} creates a hidden `PERSONAL.XLSB` that loads together with Excel; its macros are always available. The downside: when you pass the file to a colleague, the macro will not be in it.'
      },
      'm16-t03': {
        title: 'What MsgBox will show',
        prompt: 'What will the window show after the macro runs?\n' + vba(`Sub Demo()
    Dim x As Long
    x = 5
    x = x * 2
    MsgBox x + 1
End Sub`),
        options: ['`6`', '`10`', '`11`', '`x + 1`'],
        hints: ['Run the lines from top to bottom and track the value of `x`.', 'After `x = x * 2`, `x` holds 10.', '`MsgBox` shows the value of the expression `x + 1`, and `x` itself does not change.'],
        explain: '`x = 5`, then `x = x * 2` - that is 10. `MsgBox x + 1` calculates the expression and shows `11`; the variable itself stays 10. This kind of step-by-step reading is exactly what F8 debugging ({{Debug > Step Into}}) trains.'
      },
      'm16-t04': {
        title: 'Offset: which cell will the value go to',
        prompt: 'Which cell will `9` be written to?\n' + vba(`Range("B2").Offset(1, 2).Value = 9`),
        options: ['`C4`', '`D3`', '`C3`', '`B2`'],
        hints: ['The first `Offset` argument is rows, the second is columns.', 'From `B2`: 1 row down and 2 columns right.', 'Column `B` + 2 = `D`, row `2` + 1 = `3`.'],
        explain: '`Offset(rows, columns)` shifts from the starting cell: down and right are positive numbers. `B2` → 1 down (row 3), 2 right (`B` → `C` → `D`) → `D3`. The order "rows, then columns" is the same as in `Cells(i, j)`.'
      },
      'm16-t05': {
        title: 'Which lines write 7 into C2',
        prompt: 'Select **all** the VBA lines after which cell `C2` will contain `7`.',
        options: [
          '`Range("C2").Value = 7`',
          '`Cells(2, 3).Value = 7`',
          '`Cells(3, 2).Value = 7`',
          '`Range("B2").Offset(0, 1).Value = 7`',
          '`Range("C" & 2).Value = 7`'
        ],
        hints: ['`Cells` takes the row number first, then the column number.', 'Column `C` is the third one.', '`"C" & 2` is joined into the text `"C2"`.'],
        explain: '`Cells(2, 3)` is row 2, column 3 = `C2`; `Cells(3, 2)` is `B3`, so the third option is wrong. `Offset(0, 1)` from `B2` is the neighboring cell to the right, `C2`. `"C" & 2` gives the string `"C2"`; this is how an address is built in loops: `Range("C" & i)`.'
      },
      'm16-t06': {
        title: 'A loop with a sum as one formula',
        prompt: 'A macro goes through rows `2…9` and accumulates a sum:\n' + vba(`For i = 2 To 9
    If Cells(i, "A").Value = Range("E2").Value And Cells(i, "B").Value >= Range("E3").Value Then
        total = total + Cells(i, "C").Value
    End If
Next i`) + '\nColumn `A` holds the region, `B` the quantity, `C` the order amount; `E2` holds the region, `E3` the minimum quantity. In `F2` get the same `total` with **one formula**, without a macro. Use `SUMIFS`.',
        hints: ['A loop with `If` and accumulation is a sum with conditions.', 'There are two conditions: the region equals the value and the quantity is not less than the threshold. A sum function with several conditions will do.', '`=SUMIFS(C2:C9, A2:A9, E2, B2:B9, ">="&___)`'],
        explain: '`=SUMIFS(C2:C9, A2:A9, E2, B2:B9, ">="&E3)`. A `>=` condition with a cell is joined with `&`. The VBA loop does the same thing row by row. If nothing matched, the result is `0`, just like the macro.'
      },
      'm16-t07': {
        title: 'Text cleanup: the same as the CleanNames macro',
        prompt: 'For each row the macro does:\n' + vba(`Cells(i, "B").Value = UCase(Application.WorksheetFunction.Trim(Cells(i, "A").Value))`) + '\n`A2` holds a "raw" name. In `F2` get the same result with a formula: extra spaces removed (at the edges and repeated ones inside), all letters uppercase. Use `TRIM` and `UPPER`.',
        hints: ['You need to remove spaces and convert the letters to uppercase.', 'The `TRIM` function removes extra spaces at the edges and between words, and `UPPER` makes the letters uppercase.', '`=UPPER(TRIM(___))`'],
        explain: '`=UPPER(TRIM(A2))`. Note: the plain VBA `Trim` would remove spaces only at the edges, but here the macro calls `WorksheetFunction.Trim`, which works like the `TRIM` formula - it collapses the inner repeats as well. For such operations a formula in a neighboring column is simpler than a macro and updates itself.'
      },
      'm16-t08': {
        title: 'Macro: the sum of West orders with Qty ≥ 8',
        prompt: 'Open `datasets/shop.xlsx` and save a copy as `.xlsm`. In {{Developer > Code > Visual Basic}} insert a {{Module}} and write a macro that, in a `For i = 2 To 201` loop over the `Sales` sheet, sums `Amount` (column `H`) for the rows where `Region` (column `C`) equals `West` and `Qty` (column `F`) is at least `8`; show the result via `MsgBox`. Run the macro with {{Run}}. What number did you see? Round to one decimal place.',
        hints: ['Inside the loop you need a condition with two parts joined by the word `And`.', 'Accumulate the sum in a `Double` variable: `total = total + Cells(i, "H").Value`.', 'A check without a macro: `=SUMIFS(Sales!H:H, Sales!C:C, "West", Sales!F:F, ">=8")`.'],
        explain: 'The macro: `For i = 2 To 201`, `If Cells(i, "C").Value = "West" And Cells(i, "F").Value >= 8 Then total = total + Cells(i, "H").Value`, then `MsgBox total`. The result matches the `SUMIFS` formula - the formula and the loop give the same answer.'
      },
      'm16-t09': {
        title: 'Macro: the Empty = 0 trap on Products',
        prompt: 'In the workbook `datasets/shop.xlsx`, on the `Products` sheet, column `E` (`Stock`) has zeros and **empty** cells. Write a macro:\n' + vba(`Sub CountZero()
    Dim i As Long, n As Long
    For i = 2 To 21
        If Worksheets("Products").Cells(i, "E").Value = 0 Then n = n + 1
    Next i
    MsgBox n
End Sub`) + '\nRun it (after saving a copy as `.xlsm`). What number will `MsgBox` show? The answer is a whole number.',
        hints: ['Compare the number of zeros with the number of empty cells in `Stock`.', 'In VBA an empty cell is considered equal to zero when compared with `0`.', 'A check with a formula: `=COUNTIF(Products!E:E, 0) + COUNTBLANK(Products!E2:E21)`.'],
        explain: 'An empty cell returns `Empty`, and `Empty = 0` in VBA is `True`. So the macro counts both real zeros and empty cells. `COUNTIF(…, 0)` does not count empty cells, while `COUNTBLANK` does; the sum gives the macro\'s answer. To count only zeros, write `If Not IsEmpty(c.Value) And c.Value = 0 Then …`.'
      },
      'm16-t10': {
        title: 'VBA or Office Scripts',
        prompt: 'A colleague wants a workbook in OneDrive to process itself every morning on a schedule, with no human involved. What fits?',
        options: [
          'Office Scripts: a TypeScript script, run on a schedule through Power Automate',
          'A VBA macro in an `.xlsx` - Excel will run it on a schedule',
          'The formula `=AUTORUN()` in the first cell',
          'None of the above: Excel cannot automate anything'
        ],
        hints: ['You need a run without Excel open on a computer.', 'The script has to be stored together with the workbook in the cloud.', 'The "script + Power Automate" pair is a schedule trigger.'],
        explain: 'Office Scripts are stored in the cloud, and Power Automate can run them on a schedule or on an event (an email arrived, a file changed). A VBA macro cannot be run like that, and an `.xlsx` does not store macros at all. There is no `AUTORUN` function in Excel. For desktop tasks with forms and other programs, VBA remains.'
      },
      'm16-t11': {
        title: 'The default macro mode',
        prompt: 'You open an `.xlsm` workbook with the "default" security settings. What happens to the macros?',
        options: [
          'They are off, but Excel shows a bar with an {{Enable Content}} button',
          'They run immediately as soon as the workbook opens',
          'Excel silently deletes the code from the workbook',
          'Macros are off forever and cannot be enabled'
        ],
        hints: ['Excel must not run unknown code without your decision.', 'The decision is made by clicking a button on the yellow bar.', 'This mode is called {{Disable VBA macros with notification}}.'],
        explain: 'By default {{Disable VBA macros with notification}} applies: the code does not run until you click {{Enable Content}}. This protects against `Auto_Open` and `Workbook_Open`. For a file from the internet on Windows, macros may be blocked harder - with a red bar and no enable button.'
      },
      'm16-t12': {
        title: 'An email with an .xlsm: what to do',
        prompt: 'An email from an unknown sender has an attachment `Invoice.xlsm` and the text "Click Enable Content to see the invoice". Select **all** the sensible actions.',
        options: [
          'Do not click {{Enable Content}} and do not enable macros',
          'Confirm the email with the sender through another channel (phone, messenger)',
          'Immediately choose {{Enable VBA macros (not recommended; potentially dangerous code can run)}} so it "does not get in the way"',
          'Report it to the security team or delete the email',
          'Click {{Enable Editing}}, because it is harmless'
        ],
        hints: ['A macro can do everything you can do on your computer.', 'The {{Enable Content}} button is the decision to "trust the code".', '{{Enable VBA macros (not recommended; potentially dangerous code can run)}} will make all your workbooks unsafe.'],
        explain: 'A request to "enable content" from a stranger is a classic phishing trick. Do not enable macros, confirm the email through another channel, and report it to security or delete it. {{Enable VBA macros (not recommended; potentially dangerous code can run)}} is the worst setting. {{Enable Editing}} removes Protected View: after that external data and updates may load; it is better to stay in view mode.'
      }
    }
  });
})();
