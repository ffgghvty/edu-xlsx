/* EN: reference "Shortcuts" (data/reference/40-shortcuts.js, category shortcuts). Stage 22 translation. */
App.i18n.content('en', {
  categories: { shortcuts: { title: 'Keyboard shortcuts', description: 'Mac and Windows side by side.' } },
  entries: {
    'sc-fill-down': {
      title: 'Fill down',
      summary: 'Copies the top cell of the selection into all the selected cells below it.',
      description: 'Select the cell with the formula and the cells below it, then press the shortcut. It does the same as the {{Home › Fill › Down}} button.',
      keywords: ['fill', 'copy down', 'fill down']
    },
    'sc-fill-right': {
      title: 'Fill right',
      summary: 'Copies the leftmost cell of the selection into all the selected cells to its right.',
      description: 'Like Fill Down, but along a row. Relative references in formulas shift.',
      keywords: ['fill right', 'copy right']
    },
    'sc-autosum': {
      title: 'AutoSum',
      summary: 'Inserts `SUM` for the adjacent numbers.',
      description: 'Select the cell below a column of numbers and press the shortcut; check the suggested range, then Enter.',
      keywords: ['autosum', 'sum']
    },
    'sc-toggle-ref': {
      title: 'Toggle reference type ($)',
      summary: 'In formula edit mode, cycles B2 → $B$2 → B$2 → $B2.',
      keys: { mac: '⌘T (or Fn+F4)' },
      description: 'Put the cursor on a reference inside the formula (in edit mode, F2) and keep pressing the shortcut.',
      keywords: ['absolute reference', 'dollar', 'f4', 'lock reference']
    },
    'sc-edit-cell': {
      title: 'Edit cell',
      summary: 'Enters edit mode in the cell itself.',
      keys: { mac: '⌃U (or F2 with Fn)' },
      description: 'The cursor goes to the end of the contents; in edit mode the formula references are highlighted. Esc cancels, Enter confirms.',
      keywords: ['edit', 'f2', 'edit cell']
    },
    'sc-undo': {
      title: 'Undo',
      summary: 'Undoes the last action.',
      description: 'It works for several steps back; to redo what you undid, use Redo.',
      keywords: ['undo', 'revert', 'step back']
    },
    'sc-redo': {
      title: 'Redo',
      summary: 'Brings back an undone action.',
      keys: { mac: '⌘Y (or ⌘⇧Z)' },
      description: 'It works after Undo, until you make a new action.',
      keywords: ['redo', 'repeat']
    },
    'sc-copy-paste': {
      title: 'Copy and paste',
      summary: 'Copying, cutting and pasting cells.',
      description: 'The copied area is outlined with a marching border. When pasted, formulas shift their relative references; cutting does not shift references.',
      keywords: ['copy', 'paste', 'cut']
    },
    'sc-paste-special': {
      title: 'Paste Special',
      summary: 'Opens the Paste Special dialog.',
      description: 'Lets you paste only values, formats, transpose, and more.',
      keywords: ['paste special', 'values']
    },
    'sc-format-cells': {
      title: 'Format Cells',
      summary: 'Opens the Format Cells dialog.',
      description: 'Number format, alignment, font, borders, fill.',
      keywords: ['format', 'number format']
    },
    'sc-select-column': {
      title: 'Select column',
      summary: 'Selects the whole column of the active cell.',
      description: 'A row is Shift+Space; the whole sheet is Ctrl+A (⌘A).',
      keywords: ['select column', 'select row']
    },
    'sc-select-region': {
      title: 'Select current region',
      summary: 'Selects the rectangle of data around the active cell.',
      keys: { mac: '⌃⇧* or ⌘A', win: 'Ctrl+Shift+* or Ctrl+A' },
      description: 'The region is bounded by empty rows and columns. Ctrl+A (⌘A) inside data does the same; pressing it again selects the whole sheet.',
      keywords: ['select table', 'current region', 'select data']
    },
    'sc-jump-edge': {
      title: 'Jump to the edge of the data',
      summary: 'Jumps to the last filled cell in the direction of the arrow.',
      keys: { mac: '⌘ + arrow', win: 'Ctrl + arrow' },
      description: 'With Shift it selects the range up to the edge: ⌘⇧↓ / Ctrl+Shift+↓. Handy for selecting a whole column of data.',
      keywords: ['edge of data', 'jump', 'ctrl+arrow']
    },
    'sc-go-to-start': {
      title: 'Go to A1',
      summary: 'Returns to the start of the sheet.',
      keys: { mac: '⌃Home (or ⌃Fn←)' },
      description: 'Ctrl+End goes to the last used cell.',
      keywords: ['start of sheet', 'home', 'top left']
    },
    'sc-new-line': {
      title: 'New line in a cell',
      summary: 'Inserts a line break inside a cell.',
      description: 'It works in edit mode; in a formula, `CHAR(10)` gives the same character.',
      keywords: ['line break', 'enter in cell', 'new line']
    },
    'sc-insert-row': {
      title: 'Insert / delete rows and cells',
      summary: 'Adds or removes the selected rows and columns.',
      description: 'Insert opens a dialog if individual cells are selected; for a selected row or column it inserts right away. Formulas that referred to deleted cells will get `#REF!`.',
      keywords: ['insert row', 'delete column', 'add row']
    },
    'sc-find': {
      title: 'Find',
      summary: 'Opens search across the sheet.',
      description: 'Ctrl+H (⌃H on Mac) — Find and Replace. You can also search within formulas.',
      keywords: ['search', 'find', 'replace']
    },
    'sc-save': {
      title: 'Save',
      summary: 'Saves the workbook.',
      description: 'For workbooks in OneDrive/SharePoint, AutoSave works and saves changes automatically.',
      keywords: ['save', 'autosave']
    }
  }
});
