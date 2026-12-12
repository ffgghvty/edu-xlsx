/* EN: reference "Power Query" (data/reference/21-power-query.js, category power-query). Stage 22 translation. */
App.i18n.content('en', {
  categories: { 'power-query': { title: 'Power Query', description: 'Get Data and the query editor, cleaning, Merge and Append, Unpivot and Group By, combining files from a folder, the M language.' } },
  entries: {
    'pq-get-data': {
      title: 'Loading data and the query editor',
      summary: 'Reads a source, records transformation steps in a query and loads the result onto a sheet; updated with the Refresh button.',
      description: '{{Data > Get & Transform Data > From Table/Range}} opens the {{Power Query Editor}}. On the right, the {{Applied Steps}} pane lists the steps of the query. {{Home > Close & Load}} puts the result on a new sheet, {{Home > Close & Load > Close & Load To}} lets you choose a table, {{PivotTable Report}} or {{Only Create Connection}} and tick {{Add this data to the Data Model}}. Other sources are under {{Data > Get Data}} ({{From File}}: {{From Text/CSV}}, {{From Workbook}}, a folder). To update: {{Data > Refresh All}}; the list of queries: {{Data > Queries & Connections}}.',
      notes: ['A query does not change the source: it builds a new table.', 'Manual edits in the result table disappear on {{Refresh}}.', 'Excel for Mac: the editor and refresh are available, but the set of sources is narrower than on Windows.'],
      mac: 'Data > Get Data (Power Query) and Launch Power Query Editor; the set of sources is limited (to verify)',
      since: 'Excel 2016+; Microsoft 365',
      keywords: ['power query', 'get data', 'from table/range', 'query editor', 'close & load', 'refresh', 'applied steps', 'load data', 'import']
    },
    'pq-clean': {
      title: 'Cleaning: types, text, duplicates, blanks',
      summary: 'Data types, Trim / Clean / case, Replace Values, Fill Down, Split Column, Remove Duplicates: cleaning steps in a query.',
      description: '{{Home > Data Type}} sets the column type ({{Whole Number}}, {{Decimal Number}}, {{Date}}, {{Text}}). {{Transform > Format}}: {{Trim}} (spaces at the edges), {{Clean}} (non-printing characters), {{Capitalize Each Word}}, {{lowercase}}, {{UPPERCASE}}. {{Transform > Replace Values}}, {{Transform > Fill > Down}}, {{Transform > Split Column > By Delimiter}}, {{Home > Remove Columns > Remove Columns}}, {{Home > Remove Rows > Remove Duplicates}}. Empty cells are `null`.',
      notes: ['{{Trim}} in Power Query does not collapse double spaces inside the text (the `TRIM` worksheet function does).', 'Remove Duplicates is case-sensitive: normalize the case first.', 'The order of steps matters: clean the text before removing duplicates and grouping.'],
      mac: 'The same commands in the Power Query Editor (verify the labels)',
      win: 'Power Query Editor: the Home and Transform tabs',
      since: 'Excel 2016+; Microsoft 365',
      keywords: ['data cleaning', 'trim', 'remove duplicates', 'dedupe', 'fill down', 'split column', 'data type', 'replace values']
    },
    'pq-merge': {
      title: 'Joining tables by a key (Merge Queries)',
      summary: 'Joins two tables on a key column; the type of join is the Join Kind.',
      description: '{{Home > Merge Queries}}: choose the tables and keys, then the {{Join Kind}}: {{Left Outer (all from first, matching from second)}}, {{Right Outer (all from second, matching from first)}}, {{Full Outer (all from both)}}, {{Inner (only matching rows)}}, {{Left Anti (rows only in first)}} and {{Right Anti (rows only in second)}}. The result is a table column that you expand with the button with arrows. {{Merge Queries as New}} creates a new query.',
      notes: ['A non-unique key in the second table multiplies rows; `XLOOKUP` returns only the first match.', 'Keys are compared exactly: spaces and case matter, so apply {{Trim}} first.', 'The closest formula is `XLOOKUP` on a key with a single match.'],
      mac: 'Home > Merge Queries in the Power Query Editor (to verify)',
      since: 'Excel 2016+; Microsoft 365',
      keywords: ['merge', 'merge queries', 'join kind', 'left outer', 'inner', 'anti', 'join tables', 'sql join']
    },
    'pq-append': {
      title: 'Adding rows (Append Queries)',
      summary: 'Stacks the rows of one table under the rows of another; columns are matched by name.',
      description: '{{Home > Append Queries}} adds the rows of a second table (or several) under the first; {{Append Queries as New}} creates a new query. Columns are matched by name, and a missing value becomes `null`. Duplicates are not removed: to get rid of them, add {{Home > Remove Rows > Remove Duplicates}}.',
      notes: ['Different column names (`Qty` and `Quantity`) give two separate columns with blank values.', 'In a formula, `VSTACK` does the same, but it stacks columns by position.'],
      mac: 'Home > Append Queries in the Power Query Editor (to verify)',
      since: 'Excel 2016+; Microsoft 365',
      keywords: ['append', 'append queries', 'union all', 'stack tables', 'combine tables']
    },
    'pq-unpivot': {
      title: 'Unpivot and Pivot Column: wide and long tables',
      summary: 'Unpivot turns columns into name-value pairs; Pivot Column does the opposite.',
      description: '{{Transform > Unpivot Columns}} has the options {{Unpivot Columns}}, {{Unpivot Other Columns}} (everything except the selected ones; more reliable) and {{Unpivot Only Selected Columns}}. The new columns are named `Attribute` and `Value` (rename them). Blank values disappear during Unpivot. {{Transform > Pivot Column}} turns the values of a column into headers and aggregates the values ({{Sum}}, {{Count (All)}}, {{Count (Not Blank)}}; {{Don\'t Aggregate}} is in Advanced options).',
      notes: ['{{Unpivot Other Columns}} picks up new months in the source.', 'Pivot Column is a query step, not an Excel PivotTable.', 'With a formula: `TOCOL(range, 1)` puts values into one column without blanks.'],
      mac: 'Transform > Unpivot Columns in the Power Query Editor (to verify)',
      since: 'Excel 2016+; Microsoft 365',
      keywords: ['unpivot', 'pivot column', 'wide table', 'long table', 'columns to rows', 'normalize']
    },
    'pq-group-by': {
      title: 'Grouping in Power Query (Group By)',
      summary: 'Collapses rows into one per group and computes aggregates: sum, row count, minimum and so on.',
      description: '{{Transform > Group By}}: a column (or several in {{Advanced}} mode), a new name and an operation: {{Sum}}, {{Average}}, {{Count Rows}}, {{Count Distinct Rows}}, {{Min}}, {{Max}}. The result is a table with the keys and aggregates; the other columns are not kept.',
      notes: ['Apply {{Trim}} and normalize the case before grouping, otherwise `"Pen"` and `"Pen "` become different groups.', 'The result is data, not a report: an Excel PivotTable is still handier for interactive analysis.'],
      mac: 'Transform > Group By in the Power Query Editor (to verify)',
      since: 'Excel 2016+; Microsoft 365',
      keywords: ['group by', 'grouping', 'count rows', 'aggregate', 'summary', 'sql group by']
    },
    'pq-combine-files': {
      title: 'Combining files from a folder (Combine Files)',
      summary: 'Reads all files in a folder and combines them into one table using a sample; new files are picked up on Refresh.',
      description: '{{Data > Get Data > From File > From Folder}}, then {{Combine > Combine & Transform Data}}: choose a sample file and a sheet or table. Excel creates helper queries and a final one with a `Source.Name` column (the file name). The files must have the same structure. Filter out extra files by `Extension`.',
      notes: ['If the folder was moved, fix the path in {{Data > Get Data > Data Source Settings}}.', 'Excel for Mac: {{From Folder}} may be unavailable (to verify).', 'Renaming a sheet or the headers in one file breaks the query.'],
      mac: 'From Folder may be unavailable on Mac (to verify)',
      since: 'Excel 2016+ (Windows); Microsoft 365',
      keywords: ['from folder', 'combine files', 'folder of files', 'merge files', 'combine & transform data']
    },
    'pq-m-language': {
      title: 'The M language and the Advanced Editor',
      summary: 'The Power Query language: each step is a line `Name = expression` inside `let … in`.',
      description: '{{Home > Advanced Editor}} shows the whole query. The skeleton: `let` (a comma-separated list of steps) and `in` (the name of the final step). A step refers to the previous one by name; names with spaces look like `#"Changed Type"`. Case matters: `Text.Trim`, `Table.Distinct`. Changes are applied with the {{Done}} button. The same language is used in Power BI.',
      notes: ['An extra or missing comma between steps is a syntax error.', 'Comparison is `=`, "not equal" is `<>`.', 'A step that nothing refers to is not evaluated.'],
      mac: 'Home > Advanced Editor in the Power Query Editor (to verify)',
      since: 'Excel 2016+; Microsoft 365',
      keywords: ['m', 'm language', 'advanced editor', 'let in', 'power query m', 'power bi']
    }
  }
});
