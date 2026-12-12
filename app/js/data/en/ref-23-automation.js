/* EN: reference "Automation" (data/reference/23-automation.js, category automation). Stage 22 translation. */
App.i18n.content('en', {
  categories: { automation: { title: 'Automation: macros, VBA, Office Scripts', description: 'Recording macros, the VBA editor, the Range and Cells objects, loops, Office Scripts and macro security.' } },
  entries: {
    'au-macro-recorder': {
      title: 'Recording a macro (Record Macro)',
      summary: 'Records your actions as VBA code so you can repeat them with one command.',
      description: 'Enable the {{Developer}} tab and click {{Developer > Code > Record Macro}}. Set the {{Macro name}}, optionally a {{Shortcut key}}, and a location in {{Store macro in}}. Perform the actions and stop recording: {{Developer > Code > Stop Recording}}. {{Developer > Code > Use Relative References}} records offsets from the active cell instead of absolute addresses. Save a workbook with a macro as {{Excel Macro-Enabled Workbook (.xlsm)}}.',
      notes: ['The recorder does not create loops or conditions; add them to the code by hand.', 'Running a macro cannot be undone with `Ctrl+Z`.', 'The name has no spaces and starts with a letter.', 'Mac: the Developer tab is enabled in {{Excel > Settings > Ribbon & Toolbar}}.'],
      mac: 'Developer > Record Macro (verify the path)',
      keywords: ['record macro', 'macro', 'developer', 'xlsm', 'relative references', 'automation']
    },
    'au-personal-macro-workbook': {
      title: 'The Personal Macro Workbook (PERSONAL.XLSB)',
      summary: 'A hidden workbook that opens with Excel and stores macros available in all your workbooks.',
      description: 'Choose {{Personal Macro Workbook}} in the {{Store macro in}} field when recording a macro. Excel creates a hidden file `PERSONAL.XLSB` and offers to save it when you close. Macros from it can be run in any open workbook.',
      notes: ['If you send a workbook to a colleague, macros from PERSONAL.XLSB are not in it.', 'To show the workbook: {{View}} → Unhide.', 'Good for shared utilities: cleaning, formatting.'],
      mac: 'Works the same; the file path on Mac is in the hidden Excel startup folder (to verify)',
      win: 'The PERSONAL.XLSB file in the XLSTART folder',
      keywords: ['personal macro workbook', 'personal.xlsb', 'macros for all workbooks', 'xlstart']
    },
    'au-vba-editor': {
      title: 'The VBA editor (Visual Basic Editor)',
      summary: 'A window for reading, writing and debugging VBA code: modules, Sub procedures, running, F8 steps.',
      description: 'Open {{Developer > Code > Visual Basic}} (Windows: `Alt+F11`; Mac: `⌥F11`). On the left is the {{Project Explorer}}, on the right the code. A new module: Insert → {{Module}}. To run: {{Run > Run Sub/UserForm}} (Windows `F5`). Debugging: {{Debug > Step Into}} (Windows `F8`), {{Debug > Toggle Breakpoint}}, and `Debug.Print` output goes to the {{Immediate Window}}. `Option Explicit` at the top of a module requires you to declare variables.',
      notes: ['`Sub … End Sub` is a procedure; `Function` returns a value.', 'A comment starts with an apostrophe.', 'Code must be saved in `.xlsm`.', 'Check the run and step keys on Mac in the VBE menus.'],
      mac: 'Developer > Visual Basic; ⌥F11 (to verify)',
      keywords: ['vba', 'vbe', 'visual basic editor', 'alt+f11', 'module', 'sub', 'msgbox', 'debug', 'f8']
    },
    'au-vba-range-cells': {
      title: 'VBA: Range, Cells, Offset, Value',
      summary: 'How to refer to a cell from code: by address, by row and column numbers, with an offset.',
      description: '`Range("C2")` is by address; `Cells(2, 3)` is row, column (handy in a loop); `Range("B2").Offset(1, 2)` is a shift 1 down and 2 right (`D3`). `.Value` is the value, `.Formula` the formula, `.Clear` clears. An address in a loop: `Range("C" & i)`. More precisely, with the sheet: `Worksheets("Sales").Range("A1")`. Part of the [[object-model|object model]].',
      notes: ['Objects are assigned with `Set`: `Set ws = Worksheets(1)`.', 'An empty cell equals both `0` and `""` in a comparison: check with `IsEmpty`.', 'The last row: `Cells(Rows.Count, "A").End(xlUp).Row`.'],
      mac: 'The same', win: 'The same',
      keywords: ['range', 'cells', 'offset', 'value', 'vba', 'cell address', 'refer to a cell']
    },
    'au-vba-loops-if': {
      title: 'VBA: loops and conditions',
      summary: 'Code control blocks: repeat for each row and make a decision by a condition.',
      description: '`For i = 2 To lastRow … Next i` repeats the body for each row. `For Each c In Range("A2:A20") … Next c` walks over cells. `If … Then … ElseIf … Else … End If` branches; `And`, `Or`, `Not` are logic; `Mod` is the remainder. When deleting rows in a loop, go from the bottom up: `For i = lastRow To 2 Step -1`. For speed: `Application.ScreenUpdating = False` (do not forget to set it back to `True`).',
      notes: ['A loop that accumulates a sum is often replaced by `SUMIFS`.', 'Text in VBA is compared case-sensitively by default, in formulas it is not.', 'Use `Long`, not `Integer`, for a row number.'],
      mac: 'The same', win: 'The same',
      keywords: ['for', 'for each', 'if', 'loop', 'condition', 'vba', 'lastrow', 'iterate']
    },
    'au-office-scripts': {
      title: 'Office Scripts (Excel scripts in TypeScript)',
      summary: 'Cloud-based Excel automation in TypeScript: recording on the Automate tab, running on demand or from Power Automate.',
      description: 'The {{Automate}} tab: {{Record Actions}} records actions, {{New Script}} opens the {{Code Editor}}, {{All Scripts}} is the list of scripts; the {{Run}} button runs one. A script: `function main(workbook: ExcelScript.Workbook) { … }`. Scripts are stored in OneDrive. Through Power Automate they run on a schedule or on an event. They require a suitable Microsoft 365 licence.',
      notes: ['The main environment is Excel for the web; on desktop versions it depends on the version and licence.', 'No access to the file system, which makes it safer than VBA.', 'VBA code does not transfer directly.'],
      mac: 'Depends on the version and licence: check for the Automate tab',
      win: 'Automate (Microsoft 365 with a work or school licence)',
      keywords: ['office scripts', 'typescript', 'automate', 'power automate', 'script']
    },
    'au-macro-security': {
      title: 'Macro security (Macro Settings, Protected View)',
      summary: 'How Excel protects against malicious macros and which settings to choose.',
      description: 'Open {{File > Options > Trust Center > Trust Center Settings > Macro Settings}} (Windows; Mac: the Security section in {{Excel > Settings}}). Modes: {{Disable VBA macros without notification}}, {{Disable VBA macros with notification}} (the default), {{Disable VBA macros except digitally signed macros}}, {{Enable VBA macros (not recommended; potentially dangerous code can run)}} (not recommended). Workbooks from the internet and email open in {{Protected View}}: first {{Enable Editing}}, then a separate decision, {{Enable Content}}. {{Trusted Locations}} are folders without warnings. Signing: VBE → Tools → {{Digital Signature}}.',
      notes: ['Never enable macros in an email from a stranger.', 'Suspicious names: `Auto_Open`, `Workbook_Open`; dangerous calls: `Shell`, `CreateObject`.', 'The `.xlsx` format contains no macros, `.xlsm` does.', 'For files from the internet on Windows, macros may be blocked by default.'],
      mac: 'Excel > Settings > Security (verify the path)',
      keywords: ['macro security', 'trust center', 'protected view', 'enable content', 'xlsm', 'phishing', 'macro settings']
    }
  }
});
