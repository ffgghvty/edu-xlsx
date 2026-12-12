/* EN: reference "Tables & data" (data/reference/15-tables.js, category tables). Stage 22 translation. */
App.i18n.content('en', {
  categories: { tables: { title: 'Tables and data', description: 'Tables, sorting and filters, data cleaning, data validation, conditional formatting.' } },
  entries: {
    subtotal: {
      title: 'SUBTOTAL',
      summary: 'Calculates a sum, average, count and so on over a range, skipping rows hidden by a filter.',
      args: [
        { desc: 'The action code: `1`–`11` (rows hidden by hand are included) or `101`–`111` (they are not).' },
        { desc: 'The ranges or references to calculate over.' }
      ],
      returns: 'A number: the result of the chosen action over the visible rows.',
      description: 'Codes: `1`/`101` is `AVERAGE`, `2`/`102` is `COUNT`, `3`/`103` is `COUNTA`, `4`/`104` is `MAX`, `5`/`105` is `MIN`, `6`/`106` is `PRODUCT`, `9`/`109` is `SUM`. Rows hidden by a **filter** are ignored with any code; the codes differ only for rows hidden by hand (Hide). The {{Total Row}} of a table inserts this function. Nested `SUBTOTAL` formulas inside the range are ignored, so a grand total does not double-count subtotals.',
      examples: [
        { explain: 'Code `109` sums the visible rows; with no filter it matches `SUM`.' },
        { explain: 'A structured reference: the `Amount` column of the `Sales` table, without the header.' }
      ],
      notes: [
        'For a total of what stays visible after filtering, use `109` (sum) or `103` (count of non-empty cells).',
        'Hidden columns are never excluded, with any code; only rows are.',
        'Plain `SUM` and `COUNT` also count the rows hidden by a filter.'
      ],
      keywords: ['subtotal', 'visible rows', 'filter', 'total', 'ignore hidden rows']
    },
    'ft-format-table': {
      title: 'Table (Format as Table)',
      summary: 'Turns a range into a named table that grows along with the data.',
      description: 'Click inside the data and choose {{Home > Format as Table}} or press `⌘T` / `Ctrl+T`; confirm the range and the {{My table has headers}} checkbox. The {{Table Design}} tab appears (on Mac it may be {{Table}}): the {{Table Name}} box (a name instead of `Table1`), {{Total Row}} (a totals row built on `SUBTOTAL`), {{Convert to Range}} (back to a plain range). A formula in a new column fills the whole column (a calculated column).',
      notes: ['A table name has no spaces and starts with a letter or `_`.', 'A row typed right under the table becomes part of it.', 'Table headers are always text; Excel makes duplicate names unique (`Name2`).'],
      keywords: ['table', 'smart table', 'format as table', 'ctrl+t', 'table design', 'total row'],
      mac: '`⌘T`; the Table (or Table Design) tab', win: '`Ctrl+T`; the Table Design tab'
    },
    'ft-structured-refs': {
      title: 'Structured references',
      summary: 'References to tables and their columns by name: `Sales[Amount]`, `[@Qty]`.',
      description: '`Sales[Amount]` is a column without the header and totals; `[@Qty]` is the value in the current row; `Sales[[#Headers],[Amount]]` is the header; `Sales[#Totals]` is the totals row; `Sales[#All]` is the whole table; `Sales[[Qty]:[Price]]` is several columns. The reference grows with the table and does not shift when you sort or insert.',
      notes: ['Inside the table you can write `[@Qty]`; outside it, `Sales[@Qty]`.', 'Special characters in a column name are escaped with an apostrophe.', 'When you rename a column or a table through the interface, formulas update by themselves.'],
      keywords: ['structured references', 'structured reference', '@', 'table column', 'sales[amount]', '#headers', '#totals']
    },
    'ft-sort': {
      title: 'Sort',
      summary: 'Changes the order of rows by one or several columns.',
      description: '{{Data > Sort A to Z}} / {{Data > Sort Z to A}} sort by the column of the active cell. {{Data > Sort}} opens the {{Custom Sort}} dialog with levels ({{Add Level}}): first one column, then another; the order is ascending, descending or by a custom list. Rows move as whole rows.',
      notes: ['Sorting changes the data in place; to take it back, use Undo.', 'Numbers stored as text sort as text.', 'To leave the source untouched, use the `SORT` function (dynamic arrays).'],
      keywords: ['sort', 'sorting', 'custom sort', 'order']
    },
    'ft-filter': {
      title: 'Filter (AutoFilter)',
      summary: 'Hides the rows that do not match a condition.',
      description: '{{Data > Filter}} puts arrows into the headers (a table has them by default). Through an arrow you pick values or conditions ({{Text Filters}}, {{Number Filters}}). Hidden rows are not deleted, and the row numbers turn blue. {{Data > Clear}} removes the filters. For a sum of what is visible, use `SUBTOTAL`.',
      notes: ['`SUM` counts hidden rows too, while `SUBTOTAL(109, …)` counts only visible ones.', 'To copy what is visible: select it and paste; Excel copies only the visible rows.'],
      keywords: ['filter', 'autofilter', 'hide rows']
    },
    'ft-remove-duplicates': {
      title: 'Remove Duplicates',
      summary: 'Deletes repeated rows, keeping the first one.',
      description: '{{Data > Remove Duplicates}}: choose the columns to look for repeats in, and tick {{My data has headers}}. A duplicate is a match on **all** the chosen columns; case does not matter, an extra space makes a value different. Excel reports how many rows were removed and how many remain.',
      notes: ['It changes the data in place, so make a copy first.', 'Remove extra spaces first (`TRIM`).', 'To leave the source untouched, use the `UNIQUE` function.'],
      keywords: ['duplicates', 'repeats', 'remove duplicates', 'unique']
    },
    'ft-text-to-columns': {
      title: 'Text to Columns',
      summary: 'Splits the contents of cells into several columns by a delimiter.',
      description: 'Select a column → {{Data > Text to Columns}} → {{Delimited}} (by a separator) or {{Fixed width}} → tick the delimiter → set the column formats if needed → {{Finish}}. The result is written to the right and overwrites any occupied cells. The same wizard turns numbers stored as text into numbers.',
      notes: ['Clear the columns to the right beforehand.', 'To keep leading zeros, set the {{Text}} format on the last step.', 'Without changing the source, use `TEXTBEFORE`, `TEXTAFTER`, `LEFT`, `MID` (module 5).'],
      keywords: ['text to columns', 'split', 'delimiter', 'separator']
    },
    'ft-data-validation': {
      title: 'Data Validation',
      summary: 'Restricts what can be typed into a cell: a list, a number, a date, a text length or a formula.',
      description: '{{Data > Data Validation}} → the tabs {{Settings}} ({{Allow}}: {{List}}, {{Whole number}}, {{Decimal}}, {{Date}}, {{Text length}}, {{Custom}}), {{Input Message}} (a hint) and {{Error Alert}} (style {{Stop}}, {{Warning}}, {{Information}}). {{Circle Invalid Data}} circles values that were already entered and break the rule.',
      notes: ['It checks only manual entry; pasting by copy can get around the rule.', 'In {{List}}, separate values with commas and no spaces: `New,Paid,Closed`.', 'A {{Custom}} rule is a `TRUE`/`FALSE` formula, for example `=COUNTIF($A$2:$A$100, A2)=1`.'],
      keywords: ['data validation', 'drop-down list', 'dropdown', 'input restriction', 'circle invalid data']
    },
    'ft-conditional-formatting': {
      title: 'Conditional Formatting',
      summary: 'Colors cells by rules, and the look changes along with the data.',
      description: '{{Home > Conditional Formatting}}: {{Highlight Cells Rules}} (greater than, less than, between, text, duplicates), {{Top/Bottom Rules}} (top/bottom N, above average), {{Data Bars}}, {{Color Scales}}, {{Icon Sets}}, {{New Rule}} → a formula rule (`=$D2>1000`, written for the first cell of the selection). {{Manage Rules}} lists the rules, their order and the {{Applies to}} range; {{Clear Rules}} deletes them.',
      notes: ['A rule formula needs mixed references: `$D2` colors the row based on column D.', 'A color is not a value: you cannot count highlighted cells with a formula, so count by the condition instead.', 'Copying and pasting piles up extra rules; check {{Manage Rules}}.'],
      keywords: ['conditional formatting', 'highlight', 'data bars', 'color scales', 'manage rules', 'formula rule']
    }
  }
});
