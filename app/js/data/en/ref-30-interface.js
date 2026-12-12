/* EN: reference "Interface" (data/reference/30-interface.js, category interface). Stage 22 translation. */
App.i18n.content('en', {
  categories: { interface: { title: 'Interface', description: 'The Excel window: the ribbon, formula bar, sheets, status bar.' } },
  entries: {
    'ui-ribbon': {
      title: 'Ribbon',
      summary: 'The strip of tabs and commands at the top of the window.',
      description: 'Commands are grouped into tabs ({{Home}}, {{Insert}}, {{Page Layout}}, {{Formulas}}, {{Data}}, {{Review}}, {{View}}) and groups. Some tabs appear only in context: for example, Table Design for a selected table.',
      notes: ['Collapse/expand the ribbon: ⌘⌥R (Mac), Ctrl+F1 (Windows).', 'On Mac, the menu bar at the top also has the Excel and File menus — some commands are duplicated there.'],
      keywords: ['ribbon', 'tabs', 'toolbar', 'commands'],
      mac: 'At the top of the window, under the macOS menu bar', win: 'At the top of the window, under the title bar'
    },
    'ui-tabs': {
      title: 'Ribbon tabs',
      summary: 'The main tabs and what each is for.',
      description: '{{Home}} — font, alignment, number formats; {{Insert}} — tables, charts, PivotTables; {{Formulas}} — function library, names, formula auditing; {{Data}} — sort, filter, Power Query, data validation; {{Review}} — comments, protection; {{View}} — freeze panes, view modes.',
      notes: ['The {{Developer}} tab is hidden by default and is turned on in the ribbon settings.'],
      keywords: ['tabs', 'home', 'insert', 'data', 'formulas']
    },
    'ui-name-box': {
      title: 'Name Box',
      summary: 'Shows the address of the selected cell or the range name, and lets you jump to an address.',
      description: 'It sits at the left above the sheet, next to the formula bar. Type an address (`D20`, `A1:B5`) or a name and press Enter — Excel jumps there or selects the range. This is also where you give a selected range a name.',
      notes: ['Jump to any cell: ⌃G (Mac) or F5 / Ctrl+G (Windows) — the {{Go To}} dialog.'],
      keywords: ['address', 'cell name', 'go to', 'name box'],
      mac: 'At the left, above the sheet grid', win: 'At the left, above the sheet grid'
    },
    'ui-formula-bar': {
      title: 'Formula Bar',
      summary: 'Shows and lets you edit the contents of the selected cell.',
      description: 'The cell shows the result, while the formula bar shows the formula itself or the value you typed. On the right is an expand button for long formulas. You can also edit in the cell (F2).',
      notes: ['Expand/collapse the formula bar: ⌃⇧U (Mac), Ctrl+Shift+U (Windows).', 'If the bar is not visible, turn it on in the {{View}} tab (the Formula Bar checkbox).'],
      keywords: ['formula', 'cell contents', 'fx', 'formula bar']
    },
    'ui-status-bar': {
      title: 'Status Bar',
      summary: 'The bottom strip: mode, quick statistics for the selection, zoom.',
      description: 'When you select numbers it shows Average, Count and Sum without a single formula. Right-clicking the bar opens a list of the indicators to display. On the left is the mode: Ready, Enter, Edit.',
      notes: ['For a quick check of the sum of a selected range, just look at the Status Bar.'],
      keywords: ['sum of selection', 'average', 'mode', 'ready']
    },
    'ui-qat': {
      title: 'Quick Access Toolbar',
      summary: 'A small toolbar with favorite commands: save, undo, redo.',
      description: 'On Windows it is above or below the ribbon; on Mac it is hidden by default and is turned on through {{Excel › Settings › Ribbon & Toolbar}}. You can add any command to it.',
      notes: ['On Windows: Alt plus the position number runs a toolbar button.'],
      keywords: ['quick access', 'undo', 'qat', 'toolbar'],
      mac: 'Excel › Settings › Ribbon & Toolbar', win: 'Above the ribbon, with an arrow button on the right for customizing'
    },
    'ui-backstage': {
      title: 'File menu (Backstage)',
      summary: 'Working with the whole file: open, save, export, print, options.',
      description: 'On Windows the {{File}} tab opens a full-screen Backstage with Info, Save As, Export, Options. On Mac the same commands are in the macOS menu bar: the File menu and the Excel menu (Settings, in older versions Preferences).',
      notes: ['Excel options: Windows — File › Options; Mac — Excel › Settings (⌘,; in older versions Preferences).'],
      keywords: ['file', 'save as', 'options', 'backstage', 'settings'],
      mac: 'The File and Excel menus in the menu bar', win: 'The File tab'
    },
    'ui-sheet-tabs': {
      title: 'Sheet tabs',
      summary: 'The strip at the bottom of the window with the names of the workbook sheets.',
      description: 'A click switches sheets, a double-click renames, the + button adds a new one, and a right-click opens a menu: {{Insert}}, {{Delete}}, {{Rename}}, {{Move or Copy}}, tab color.',
      notes: ['A reference to another sheet: `Sheet2!A1`; if the sheet name has a space, put it in apostrophes: `\'My Sheet\'!A1`.', 'Next/previous sheet: Ctrl+PgDn / Ctrl+PgUp (on Mac — Fn+Ctrl+↓ / ↑ or ⌥→ / ⌥←).'],
      keywords: ['sheet', 'tabs at the bottom', 'rename sheet', 'worksheet']
    },
    'ui-grid': {
      title: 'Worksheet grid: cells, headers, selection',
      summary: 'The work area: columns A, B, C…, rows 1, 2, 3…, cells at the intersections.',
      description: 'The active cell is outlined, and it has a Fill Handle in its bottom-right corner. Clicking a column or row header selects it whole, and the corner at the top left selects the entire sheet. A sheet has 1,048,576 rows and 16,384 columns (up to XFD).',
      notes: ['Select a column: Ctrl+Space (Mac and Windows); a row: Shift+Space.'],
      keywords: ['cell', 'column', 'row', 'fill handle', 'grid']
    },
    'ui-format-cells': {
      title: 'The Format Cells dialog',
      summary: 'A window with all the cell formatting settings.',
      description: 'Tabs: Number (number formats), Alignment, Font, Border, Fill, Protection. Open it by right-clicking a cell › {{Format Cells…}} or with ⌘1 (Mac) / Ctrl+1 (Windows).',
      notes: ['Formatting changes only the appearance; the value in the cell stays the same.'],
      keywords: ['format cells', 'number format', 'alignment']
    },
    'ui-insert-function': {
      title: 'The Insert Function dialog (fx)',
      summary: 'A wizard for choosing a function and filling in its arguments.',
      description: 'The fx button to the left of the formula bar, or {{Formulas › Insert Function}}. Describe what you need, choose a category, then fill in the arguments in the Function Arguments window — you can see the intermediate values.',
      notes: ['It is faster to type a function from the keyboard: Excel suggests the name and arguments. Shift+F3 opens the dialog on Windows (on Mac — ⇧F3).'],
      keywords: ['fx', 'function wizard', 'function arguments']
    },
    'ui-autosum': {
      title: 'The AutoSum button',
      summary: 'Inserts SUM for the adjacent numbers with one click.',
      description: 'The Σ button on the {{Home}} and {{Formulas}} tabs. Select the cell below a column or to the right of a row of numbers — Excel fills in `=SUM(…)` with a guessed range; check the outline and press Enter. The drop-down list next to it has Average, Count Numbers, Max, Min.',
      notes: ['Shortcut: ⌘⇧T (Mac), Alt+= (Windows).'],
      keywords: ['autosum', 'sum', 'sigma', 'σ']
    },
    'ui-fill-handle': {
      title: 'Fill Handle',
      summary: 'The small square at the bottom-right corner of the active cell for dragging and autofill.',
      description: 'Drag the handle to copy a value or formula, or to continue a series (1, 2, 3; dates; weekdays). Double-clicking the handle fills down to the end of the adjacent data. The Auto Fill Options button next to it chooses: copy, continue the series, formatting only.',
      notes: ['When you drag formulas, relative references shift; `$` locks them.'],
      keywords: ['drag', 'autofill', 'fill handle', 'fill series']
    },
    'ui-paste-special': {
      title: 'Paste Special',
      summary: 'Paste only values, formulas, formats, with an operation, or transposed.',
      description: 'The dialog: right-click › {{Paste Special…}} or ⌃⌘V (Mac) / Ctrl+Alt+V (Windows). Typical options: Values (formulas turn into numbers), Formats, Transpose, Operation (add a number to all cells).',
      notes: ['Values is a way to "freeze" the result of a formula.'],
      keywords: ['paste values', 'transpose', 'paste special']
    }
  }
});
