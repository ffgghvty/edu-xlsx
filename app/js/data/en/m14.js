/* EN: module 14 "Power Query" - lessons and tasks. Stage 21 translation. */
App.i18n.content('en', {
  modules: {
    'm14-power-query': {
      title: 'Power Query',
      summary: 'Loading and cleaning data with a query that remembers its steps: types, text cleanup, duplicates, merging and appending tables, Unpivot, Group By, folders of files and the basics of the M language.'
    }
  },
  lessons: {
    'l14-get-data': {
      title: 'Get Data and Power Query Editor: a query instead of manual cleanup',
      goal: 'Load a table into {{Power Query Editor}}, understand what a query and its steps are, and return the result to the sheet with the {{Close & Load}} button.',
      body: [
        '## Why\nData arrives dirty: stray spaces, duplicates, numbers stored as text. If you clean it by hand, you do it once, and next month the same kind of file arrives and you start over. [[power-query|Power Query]] records the cleanup **steps** in a query and repeats them with one {{Refresh}} button. This is ETL inside Excel: load, transform, output.',
        '## How it works\nA **query** = a source + a list of steps. The source is not changed: Power Query reads it and builds a **new** table. The steps are visible on the right in the {{Applied Steps}} pane ([[applied-steps|list of applied steps]]); any step can be selected, edited or deleted. The result is a table on a sheet, or just a connection.\n\n```sheet\n# Source: the Orders sheet (the query does not change it)\nOrder | Product | Qty\n1001 | Pen | 2\n1002 | Cup | 3\n```\n\n```sheet\n# Query result on a new sheet - after Refresh, once row 1003 was added to the source\nOrder | Product | Qty\n1001 | Pen | 2\n1002 | Cup | 3\n[1003] | [Pen] | [5]\n```\n\nWhy it matters at work: a weekly export from an accounting system always comes in the same shape - you set the query up once, and then refresh the report in seconds.',
        '## Steps in Excel\n1. Select any cell of the data.\n2. {{Data > Get & Transform Data > From Table/Range}} (if the range is not a table, Excel offers to make it one).\n3. The {{Power Query Editor}} window opens with a data preview.\n4. Apply transformations (the next lessons).\n5. {{Home > Close & Load}} - the result lands on a new sheet as a table; {{Home > Close & Load > Close & Load To}} - choose where: a table, a {{PivotTable Report}} or {{Only Create Connection}}, and also tick {{Add this data to the Data Model}}.\nThere are many sources: {{Data > Get Data > From File > From Text/CSV}}, {{From Workbook}}, a folder, databases, the web. They all lead to the same editor.',
        '## Refresh\nThe source data changed - click {{Data > Refresh All}} (or right-click the result table > {{Refresh}}). The query reads the source again and repeats the steps. Edits made **by hand** in the result table disappear on refresh: change the query, not the result. The list of queries is in {{Data > Queries & Connections}}.',
        '## Windows and Mac\nOn Windows all sources and features are available. In Excel for Mac (Microsoft 365) Power Query appeared later: query refresh, {{From Table/Range}}, text files and Excel workbooks work; some sources and commands are missing. If a button is missing, do that step on Windows or in Excel for the web, and on Mac use the finished query.',
        '## Common mistakes\n- You fixed a typo directly in the result table - after {{Refresh}} the old value from the source is back instead of your edit. Fix the source or a query step.\n- You expect the result to update by itself when the source changes: you need {{Refresh}} (or auto-refresh in the connection settings).\n- You load the result on top of existing data instead of a new sheet.\n- You confuse {{Close & Load}} (close the editor and load) with simply closing the window.'
      ].join('\n\n'),
      steps: [
        'Open `datasets/messy.xlsx`, sheet `Orders`; select `A1`.',
        'Click {{Data > Get & Transform Data > From Table/Range}} and agree to create a table.',
        'Look at the preview and the {{Applied Steps}} pane: the {{Source}} step and the column type step are already there.',
        'Click {{Home > Close & Load}} - a result table appears on a new sheet.',
        'Change a value in `Orders` and click {{Data > Refresh All}}: did the result update?'
      ]
    },
    'l14-clean': {
      title: 'Data cleanup: types, spaces, duplicates, blanks, splitting',
      goal: 'Put the messy `Orders` table in order with Power Query steps and count the rows and the total after cleanup.',
      body: [
        '## Why\n`messy.xlsx` has typical dirt: spaces at the start and end (`" Folder"`), `kazan` / `SAMARA` instead of `Kazan` / `Samara`, the number `"8"` stored as text, empty prices and copies of the same orders. With formulas this is fixed piece by piece; in Power Query it is fixed by steps that repeat on new data.\n\n```sheet\n# Before: the Orders export (Qty in row 2 is text, the price in row 3 is empty, the first two rows are one order)\nCustomer | City | Qty | Price\nAnn | kazan | 8 | 10\nAnn | KAZAN | 8 | 10\nBob | SAMARA | 3 |\n```\n\n```sheet\n# After: Capitalize Each Word, Whole Number and Remove Duplicates (the empty price is null)\nCustomer | City | Qty | Price\nAnn | Kazan | 8 | 10\nBob | Samara | 3 | null\n```\n\nWhy it matters at work: a report by city and customer is correct only if `kazan` and `Kazan` are the same value and duplicate orders do not double the total.',
        '## Data type\nThe first thing is the right column type: {{Home > Data Type}} (or the icon to the left of the header): {{Whole Number}}, {{Decimal Number}}, {{Date}}, {{Text}}. The text `"8"` in a number column becomes the number `8`. If a value cannot be converted to the type, the cell shows `Error`: the data type is strict, unlike the "anything goes" cell in Excel. Excel often adds a {{Changed Type}} step by itself - check that it guessed right.',
        '## Text: Trim, Clean, case\n{{Transform > Format > Trim}} removes spaces **at the start and at the end** (it does not touch the spaces inside - this is the difference from the `TRIM` function, which also collapses double spaces inside). {{Transform > Format > Clean}} removes non-printing characters. {{Transform > Format > Capitalize Each Word}} turns `kazan` and `KAZAN` into `Kazan`; there are also {{Transform > Format > lowercase}} and {{Transform > Format > UPPERCASE}}. Select the columns you need and apply the step to several at once.',
        '## Columns, values, blanks\n- {{Home > Remove Columns > Remove Columns}} - remove what you do not need; {{Remove Other Columns}} - keep only the selection (more reliable when new columns appear in the source).\n- {{Transform > Replace Values}} - replace one value with another (for example, `N/A` with blank).\n- {{Transform > Fill > Down}} - carry a value down over empty cells (group headers in reports).\n- {{Transform > Split Column > By Delimiter}} - split a column (for example, `Last name First name` by the space) into two.\nPower Query stores empty cells as `null`.',
        '## Duplicates\n{{Home > Remove Rows > Remove Duplicates}}: select the key columns and run the command - the first row of each repeated group stays. If **all** columns are selected, only a fully identical row counts as a duplicate. The comparison is **case-sensitive**: `Kazan` and `kazan` are different values, so fix the case first and remove duplicates after.',
        '## Step order matters\nEach step sees the result of the previous ones. First the type and text cleanup, then duplicates and grouping - otherwise `" Pen"` and `"Pen"` stay different. Any step can be opened by clicking it in {{Applied Steps}}, renamed (F2), dragged, or deleted with the cross; when you delete a step in the middle, make sure the later ones do not break.',
        '## Common mistakes\n- You removed duplicates before cleaning spaces and case: in the example above `kazan` and `KAZAN` are different values, both Ann rows stayed, and the sum of `Qty*Price` came out 80 too high (8*10 counted twice).\n- Duplicates removed by one column instead of the key or all columns.\n- You forgot that {{Trim}} in Power Query does not collapse inner double spaces.\n- You changed the type of a column with errors - the cells show `Error` and the sum is unavailable.'
      ].join('\n\n'),
      steps: [
        'Load `Orders` into {{Power Query Editor}} ({{Data > Get & Transform Data > From Table/Range}}).',
        'Select `Qty` and set {{Home > Data Type > Whole Number}}; for `Price` use {{Decimal Number}}.',
        'Select `Customer`, `City`, `Product` and apply {{Transform > Format > Trim}}; for `City` also {{Transform > Format > Capitalize Each Word}}.',
        'Select all columns and apply {{Home > Remove Rows > Remove Duplicates}}; look at the row count at the bottom of the window.',
        'Close with {{Home > Close & Load}} and compare the row count and the sum of `Qty*Price` with formulas on the sheet.'
      ]
    },
    'l14-merge-append': {
      title: 'Merge and Append: combining queries in Power Query',
      goal: 'Combine tables by a key ({{Merge Queries}}) and stack rows ({{Append Queries}}), choosing the right {{Join Kind}}.',
      body: [
        '## Why\nOrders are in one table, customers in another; you need them together. Or you have three tables of the same shape - January, February, March - that must be stacked into one. Before, this was done with `VLOOKUP` and copying; in Power Query it takes two commands.\n\n```sheet\n# Orders\nOrder | Customer | Amount\n1001 | Ann | 100\n1002 | Bob | 50\n1003 | Eve | 70\n```\n\n```sheet\n# Contacts: Bob has two rows, Eve has none at all\nFullName | Email\nAnn | ann@x.example\nBob | bob@x.example\nBob | bob2@x.example\n```\n\n```sheet\n# Merge, Left Outer, and after expanding Email: there are 4 rows instead of 3 (Bob twice, null for Eve)\nOrder | Customer | Amount | Email\n1001 | Ann | 100 | ann@x.example\n1002 | Bob | 50 | bob@x.example\n[1002] | [Bob] | [50] | [bob2@x.example]\n1003 | Eve | 70 | null\n```\n\nThe same tables with a different {{Join Kind}}: {{Inner (only matching rows)}} - 3 rows (without Eve), {{Left Anti (rows only in first)}} - one row, Eve\'s order.',
        '## Merge Queries: combining by a key\n{{Home > Merge Queries}}: choose the first table and its key column, the second table and its key, then the {{Join Kind}}. The result is a new table column, which you expand with the arrows button (choose which columns of the second table to take). [[join-kind|Join kinds]]:\n- {{Left Outer (all from first, matching from second)}} - all rows of the first table and the matching ones from the second;\n- {{Right Outer (all from second, matching from first)}} - all rows of the second table and the matching ones from the first;\n- {{Full Outer (all from both)}} - all rows of both tables;\n- {{Inner (only matching rows)}} - only the matching rows;\n- {{Left Anti (rows only in first)}} - rows of the first table with no pair in the second;\n- {{Right Anti (rows only in second)}} - the same for the second.',
        '## Where the XLOOKUP analogy breaks\n`XLOOKUP` returns **one** (the first) match. Merge returns **all** of them: if one order has four matching rows in the customers table, the result has four rows. So the row count after Merge can **grow**. Before merging, check that the key in the second table is unique (or remove duplicates). Also: keys are compared exactly, case- and space-sensitive - apply {{Trim}} first.',
        '## Append Queries: rows one under another\n{{Home > Append Queries}} puts the rows of the second table under the first. Columns are matched by **name**: if a name is missing in one table, you get `null` there. The {{Append Queries as New}} option (and {{Merge Queries as New}}) creates a new query without changing the originals. Duplicates are not removed - add {{Remove Duplicates}} to remove them. The formula equivalent is `VSTACK`.\n\n```sheet\n# January (Product, Qty)\nProduct | Qty\nPen | 2\nCup | 3\n```\n\n```sheet\n# February (Product, Qty)\nProduct | Qty\nPen | 4\nTea | 1\n```\n\n```sheet\n# Append Queries: four rows in one table, Pen appears twice - duplicates are not removed\nProduct | Qty\nPen | 2\nCup | 3\n[Pen] | [4]\n[Tea] | [1]\n```\n\nWhy it matters at work: monthly sheets of the same shape are collected into one table for a PivotTable.',
        '## Common mistakes\n- The key in the second table is not unique - there are more rows than before.\n- A space or a different case - no matches, `null` everywhere.\n- You chose `Inner` instead of `Left Outer` - you lost orders without a customer.\n- Column names differ in Append (`Qty` and `Quantity`) - you get two columns with gaps: `Qty` has January values and `null` for February, and `Quantity` the other way round.'
      ].join('\n\n'),
      steps: [
        'Load `Orders` and `Contacts` as two queries (in each, {{Data > Get & Transform Data > From Table/Range}}).',
        'In the `Orders` query apply {{Transform > Format > Trim}} to `Customer`.',
        '{{Home > Merge Queries}}: `Orders` (`Customer`) with `Contacts` (`FullName`), {{Join Kind}} - {{Left Outer (all from first, matching from second)}}.',
        'Expand the `Contacts` column and take `Email`; compare the row count with the original.',
        'Repeat with {{Inner (only matching rows)}} and {{Left Anti (rows only in first)}} and compare the results.'
      ]
    },
    'l14-unpivot': {
      title: 'Unpivot, Pivot Column and Group By',
      goal: 'Turn "wide" tables into long ones ({{Unpivot Columns}}), back again ({{Pivot Column}}) and aggregate ({{Group By}}).',
      body: [
        '## Why\nA report is often "wider than needed": regions in rows, months `Jan`, `Feb`, `Mar` in columns. For a PivotTable, filters and formulas the **long** layout is more convenient: three columns `Region`, `Month`, `Amount`. Converting from wide to long is [[unpivot|Unpivot]].\n\n```sheet\n# Before: a wide table (South has an empty cell in Feb)\nRegion | Jan | Feb | Mar\nNorth | 10 | 12 | 14\nSouth | 8 |  | 9\n```\n\n```sheet\n# After: Unpivot Other Columns on Region - 5 rows, the empty cell is gone\nRegion | Month | Amount\nNorth | Jan | 10\nNorth | Feb | 12\nNorth | Mar | 14\nSouth | Jan | 8\nSouth | Mar | 9\n```\n\nWhy it matters at work: every month the report gets a new column - in the long layout these are just new rows, and the PivotTable picks them up by itself.',
        '## Unpivot\nSelect the identifier columns (`Region`) and click {{Transform > Unpivot Columns > Unpivot Other Columns}}: all the other columns turn into "column name - value" pairs (by default `Attribute` and `Value`; rename them to `Month` and `Amount`). There are three variants: {{Unpivot Columns}} (the selected ones), {{Unpivot Other Columns}} (everything except the selected ones - **more reliable** when new months appear in the source), {{Unpivot Only Selected Columns}}. Empty cells (`null`) disappear during the unpivot. The formula equivalent is `TOCOL`.',
        '## Pivot Column\nThe reverse action: {{Transform > Pivot Column}}. Choose the column whose values become headers (`Month`), the values column (`Amount`) and the aggregation ({{Sum}}, {{Count (All)}}, {{Count (Not Blank)}}...; {{Don\'t Aggregate}} - in the {{Advanced}} options). Do not confuse it with an Excel **PivotTable**: Pivot Column is a query step and works inside the data itself.',
        '## Group By\n{{Transform > Group By}} groups rows: choose the grouping column and an operation: {{Sum}}, {{Average}}, {{Count Rows}}, {{Count Distinct Rows}}, {{Min}}, {{Max}}. In the advanced mode ({{Advanced}}) you can group by several columns and calculate several aggregates at once. The result is a new table with one row per group.\n\n```sheet\n# Group By on Month, operation Sum on Amount (from the long table above: Jan 10+8, Feb 12, Mar 14+9)\nMonth | Amount\nJan | 18\nFeb | 12\nMar | 23\n```',
        '## Common mistakes\n- Unpivot of selected columns: next month the new column will not be unpivoted - use {{Unpivot Other Columns}}.\n- You did not select the identifier columns - the regions were "unpivoted" too: `Attribute` contains `North`, `South` mixed with months, and the `Region` column is gone.\n- Group By on a column with extra spaces - separate groups `"Pen"` and `"Pen "`: apply {{Trim}} first.\n- You expect Group By to keep the other columns: only the key and the aggregates remain.'
      ].join('\n\n'),
      steps: [
        'Create a table on a sheet: `Region`, `Jan`, `Feb`, `Mar` with three or four regions; leave one cell empty.',
        '{{Data > Get & Transform Data > From Table/Range}}; select `Region`.',
        '{{Transform > Unpivot Columns > Unpivot Other Columns}}; rename the columns to `Month` and `Amount`.',
        'Check: the empty cell is gone, the row count = the number of non-empty values.',
        '{{Transform > Group By}}: by `Month`, operation {{Sum}} on `Amount`.'
      ]
    },
    'l14-combine-files': {
      title: 'A folder of files: From Folder and Combine Files',
      goal: 'Collect data from many files with the same structure into one table, so that a new file is picked up on {{Refresh}}.',
      body: [
        '## Why\nEvery month is a separate file: `sales-2025-01.csv`, `sales-2025-02.csv`... Copying them into one table by hand is a chore. {{From Folder}} reads the **whole folder**, and {{Combine Files}} merges the files into one table. When a new file lands in the folder, a {{Refresh}} is enough.\n\n```sheet\n# File sales-2025-01.csv\nDate | Product | Qty\n2025-01-10 | Pen | 2\n2025-01-22 | Cup | 3\n```\n\n```sheet\n# File sales-2025-02.csv\nDate | Product | Qty\n2025-02-05 | Pen | 4\n```\n\n```sheet\n# Combine Files result: all rows in a row, plus a Source.Name column with the file name\nSource.Name | Date | Product | Qty\nsales-2025-01.csv | 2025-01-10 | Pen | 2\nsales-2025-01.csv | 2025-01-22 | Cup | 3\n[sales-2025-02.csv] | [2025-02-05] | [Pen] | [4]\n```\n\nWhy it matters at work: branches send files of the same shape; you drop them into a folder and refresh one table.',
        '## Steps in Excel (Windows)\n1. {{Data > Get Data > From File > From Folder}}, choose the folder and click {{OK}}.\n2. In the window with the list of files click {{Combine > Combine & Transform Data}}.\n3. Choose the **sample file** (the first one) and the sheet or table inside it, then {{OK}}.\n4. The editor opens: helper queries appear (the sample file, the transform function) and the final one - with an added `Source.Name` column (the file name).\n5. Clean the data and {{Home > Close & Load}}.',
        '## Conditions\nThe files must have the **same structure**: the same column names and the same sheet or table. Extra files in the folder (`~$...`, other formats) also get into the query: filter by extension in the `Extension` column. All the cleanup logic is written **once** on the sample and applied to every file.',
        '## Windows and Mac\nThe {{From Folder}} source in Excel for Mac may be missing or limited - on Mac check {{Data > Get Data}}; a query built on Windows can usually be refreshed on Mac if the folder path is reachable. SharePoint and OneDrive folders work through separate sources.',
        '## Common mistakes\n- Someone renamed a sheet or headers in a file (for example, `Qty` to `Quantity`) - the query shows `Error` or empty values instead of the quantity, and the total is too low.\n- A strange sample was chosen: the wrong types are set up on it.\n- Foreign files are in the folder - foreign rows appear in the data.\n- The folder was moved: the path in the query points to the old place (change it in {{Data > Get Data > Data Source Settings}}).'
      ].join('\n\n'),
      steps: [
        'Create a folder and put two CSV files of the same structure into it (`Date`, `Product`, `Qty`).',
        'Windows: {{Data > Get Data > From File > From Folder}}, choose the folder.',
        'Click {{Combine > Combine & Transform Data}}, choose the sample and click {{OK}}.',
        'Check the `Source.Name` column, change the type of `Qty` to {{Whole Number}} and click {{Home > Close & Load}}.',
        'Add a third file to the folder and click {{Data > Refresh All}}: were the rows added?'
      ]
    },
    'l14-m-basics': {
      title: 'The M language and Advanced Editor',
      goal: 'Read query code in the {{Advanced Editor}}: the `let ... in` structure, steps and function names; understand the link with Power BI.',
      body: [
        '## Why\nEvery click in Power Query actually writes code in the **M** language ([[m-language|M language]]). Seeing this code is useful: you can quickly fix a step, copy a query to a colleague, move it to Power BI. A query in M is exactly what you set up with the mouse.',
        '## Where to look\n{{Home > Advanced Editor}} in the {{Power Query Editor}} window. It shows the whole query; the step formula bar is {{View > Formula Bar}} (it shows the code of one step).',
        '## Structure: let ... in\n```text\nlet\n    Source = Excel.CurrentWorkbook(){[Name="Orders"]}[Content],\n    #"Changed Type" = Table.TransformColumnTypes(Source, { {"Qty", Int64.Type} }),\n    #"Trimmed Text" = Table.TransformColumns(#"Changed Type", { {"City", Text.Trim, type text} }),\n    #"Removed Duplicates" = Table.Distinct(#"Trimmed Text")\nin\n    #"Removed Duplicates"\n```\n- `let` opens the list of steps, `in` returns the **result** - the name of the last step;\n- a step is `Name = expression`, steps are separated by commas; the last step has no comma;\n- each step takes the result of the previous one by **name** (`Source` -> `#"Changed Type"` -> ...);\n- names with spaces are written as `#"Changed Type"`.\n\nMatching the code to the {{Applied Steps}} pane:\n\n```sheet\n# Step in Applied Steps | what it does | line of code\nSource | reads the Orders table from the workbook | Source = Excel.CurrentWorkbook(){[Name="Orders"]}[Content]\nChanged Type | Qty becomes a whole number | Table.TransformColumnTypes\nTrimmed Text | removes spaces in City | Table.TransformColumns\nRemoved Duplicates | keeps the first of identical rows | Table.Distinct\n```\n\nWhy it matters at work: when you need to change a column name in ten queries, it is faster to do it in the code text than in ten dialogs.',
        '## Rules of M\n- **Case matters**: `Text.Trim` works, `text.trim` does not.\n- Functions have "namespaces": `Text.`, `Table.`, `List.`, `Number.`, `Date.`.\n- A list is `{1, 2, 3}`, a record is `[Name = "Ann", Qty = 3]`, a table is a set of records.\n- Strings are in double quotes; conditions are `if ... then ... else`; comparison is `=` (not `==`), "not equal" is `<>`.\n- The order of the lines in the code is set only by the list in {{Applied Steps}}; steps are evaluated by references to each other.',
        '## What to change by hand\nThe most common edits: the file path, a column name, a filter condition. After editing in the {{Advanced Editor}} click {{Done}}: the steps in {{Applied Steps}} are rebuilt. The code format is strict: an extra comma is an error. A beginner only needs to read the code and change values; writing from scratch is optional.',
        '## Power BI\nPower Query in Power BI Desktop is the same editor and the same M language. A query from Excel can be copied (the code from the {{Advanced Editor}}) and pasted into Power BI, and vice versa. So the time invested in Power Query pays off in both products.',
        '## Common mistakes\n- `text.trim` instead of `Text.Trim` - M is case-sensitive: the step is flagged with an error like "name not recognized", and the query result does not load.\n- An extra comma after the last step (or a missing one between steps).\n- You edit the text in the {{Advanced Editor}} and then break a step that referred to the old name.\n- You write Excel formulas (`TRIM(A2)`) inside a query: M is a different language.'
      ].join('\n\n'),
      steps: [
        'Open any query from the previous lessons: {{Data > Queries & Connections}} -> double-click the query.',
        'In the editor: {{Home > Advanced Editor}}.',
        'Find `let`, `in` and the list of steps; match each line with a step from {{Applied Steps}}.',
        'Find the {{Trimmed Text}} step (if there is one) and the `Text.Trim` call - which columns does it process?',
        'Change a name in one step and click {{Done}}; then undo the change.'
      ]
    }
  },
  tasks: {
    'm14-t01': {
      title: 'Refresh: the source changed',
      prompt: 'You loaded the `Orders` table into Power Query and returned the result to a new sheet ({{Close & Load}}). Then you corrected a price in the source `Orders` sheet. What do you need to do for the result table to show the new price?',
      options: [
        'Nothing: the result always recalculates by itself, like a formula',
        'Click {{Data > Refresh All}} (or {{Refresh}} in the result table)',
        'Also fix the price by hand in the result table',
        'Create the query again from scratch'
      ],
      hints: ['The query reads the source at the moment it runs, not continuously.', 'The Data tab has a command that repeats the query.', 'Manual edits in the result table disappear on refresh.'],
      explain: 'Power Query does not watch the source: it runs the steps when you click {{Refresh}} (or when auto-refresh on open is on). A manual edit in the result does not change the query and disappears on the next refresh. There is no need to create the query again: the steps are saved.'
    },
    'm14-t02': {
      title: 'The M language: what is true',
      prompt: 'Select **all** true statements about the M language and the Advanced Editor window.',
      options: [
        'A query starts with `let`, and after `in` comes the name of the step that is returned as the result',
        'M function names are case-insensitive: `text.trim` works the same as `Text.Trim`',
        'Every action in Applied Steps is recorded as a step in the M code',
        'Edits in the Advanced Editor are not reflected in Applied Steps',
        'The same M language is used in Power Query in Power BI'
      ],
      hints: ['Think about where the list of steps on the right comes from: it is built from the code.', 'M is a language with case-sensitive names.', 'A query from Excel can be moved to Power BI Desktop.'],
      explain: '`let ... in` is the skeleton of a query; Applied Steps and the code are two views of the same thing, so editing the code changes the steps. M is case-sensitive (`Text.Trim`). Power BI Desktop uses the same Power Query and the M language.'
    },
    'm14-t03': {
      title: 'Trim, Clean, Capitalize: a customer name with a formula',
      prompt: '`A2` holds a customer name with extra spaces and arbitrary case (`  sokolov   PETR `). In `C2`, get the clean name with one formula: no extra spaces, each word with a **capital** first letter and the rest lowercase (as after the Trim and Capitalize Each Word steps).',
      hints: ['You need to remove the extra spaces and fix the case: two actions in a row.', 'The functions `TRIM` (spaces) and `PROPER` (case) nest inside each other.', '`=PROPER(TRIM(___))`'],
      explain: '`=PROPER(TRIM(CLEAN(A2)))`. Excel\'s `TRIM` removes spaces at the edges **and** collapses double spaces inside (in Power Query {{Trim}} does not touch inner spaces). `PROPER` is the analog of {{Capitalize Each Word}}. For an empty cell the result is empty text.'
    },
    'm14-t04': {
      title: 'Remove Duplicates: how many orders are left',
      prompt: 'Open `datasets/messy.xlsx`, sheet `Orders` (`A1:H121`). Load it into Power Query ({{Data > Get & Transform Data > From Table/Range}}), select **all** columns and run {{Home > Remove Rows > Remove Duplicates}}. How many data rows (without the header) are left? The answer is a whole number.',
      hints: ['Whole order rows are duplicated (the same `OrderID` and everything else).', 'Remove Duplicates with all columns selected keeps the first of the fully identical rows.', 'Check with a formula: `=ROWS(UNIQUE(Orders!A2:H121))`.'],
      explain: '`Orders` has 120 rows, 12 of them are exact copies of orders (`2003`, `2007`, `2028`...), and after {{Remove Duplicates}} 108 remain. `UNIQUE` over the whole table gives the same result. If you selected only `OrderID`, the count would be the same, but it is more reliable to remove by all columns or by a key.'
    },
    'm14-t05': {
      title: 'Revenue after cleanup',
      prompt: 'In a query over `Orders` (`messy.xlsx`): set the type of `Qty` to {{Whole Number}} (in three cells the number is written as text, for example `"8"`), the type of `Price` to {{Decimal Number}}; remove duplicates by all columns; add a column with {{Add Column > Custom Column}} `Revenue = [Qty] * [Price]`. An empty price gives `null` and is not included in the sum. What is the sum of `Revenue` over all rows? Round to 1 decimal place (for example, `1234.5`).',
      hints: ['First the types and duplicates, then the `Revenue` column; you can sum with Group By or in Excel after loading.', 'Duplicates are exact copies of rows: each order must be counted once. An empty price gives `null`.', 'Check with a formula: the sum of `Qty*Price` divided by the number of rows with the same `OrderID` - `SUMPRODUCT(F*G/COUNTIF(A,A))`.'],
      explain: 'After {{Whole Number}} the text values `"8"` and `"11"` become numbers; after {{Remove Duplicates}} 108 orders remain; one order without a price (`2039`) gives `null` and is not included in the sum. The total is `2395.7`. The check formula divides each row by the number of its copies: a duplicate is counted exactly once.'
    },
    'm14-t06': {
      title: 'Which Join Kind: all orders, even without a customer',
      prompt: 'You merge `Orders` (the first table) and `Contacts` (the second) by customer name. You need to keep **all** orders and pull the Email where the customer was found (otherwise `null`). Which {{Join Kind}} should you choose?',
      options: [
        '{{Inner (only matching rows)}}',
        '{{Left Outer (all from first, matching from second)}}',
        '{{Left Anti (rows only in first)}}',
        '{{Full Outer (all from both)}}'
      ],
      hints: ['Which table is the main one: all of its rows must stay.', 'This is Left Outer: all rows of the main table stay.', '`Inner` loses orders without a customer, `Left Anti` keeps only them, `Full Outer` also adds customers without orders.'],
      explain: '{{Left Outer (all from first, matching from second)}} - all `Orders` rows, and the missing values from `Contacts` are `null`. {{Inner (only matching rows)}} drops orders without a customer, {{Left Anti (rows only in first)}} keeps exactly those, {{Full Outer (all from both)}} adds the `Contacts` rows that have no orders.'
    },
    'm14-t07': {
      title: 'Append Queries with a formula: VSTACK',
      prompt: '`A1:B3` is the January table (with the headers `Item`, `Qty`), `D2:E4` holds the February rows (no header, the same columns). In `G1`, get the combined table with **one** formula: the header, then the January rows, then the February rows (like {{Append Queries}}).',
      hints: ['You need to put one range under another without removing repeats.', '`VSTACK` stacks ranges one under another - the analog of {{Append Queries}} in formulas.', '`=VSTACK(A1:B3, ___)`'],
      explain: '`=VSTACK(A1:B3, D2:E4)` - the rows of the second range go under the rows of the first; duplicates (`Pen` in both tables) are not removed - just as in {{Append Queries}}, repeats stay. Columns are joined by **position**, while {{Append Queries}} matches them by **name** - a difference worth remembering.'
    },
    'm14-t08': {
      title: 'Merge with a formula: XLOOKUP as Left Outer',
      prompt: '`A1:B5` holds orders (`OrderID`, `ProductID`), `D1:E5` holds the product list (`ProductID`, `Name`; the IDs do not repeat). In `C2`, pull `Name` for every order (`B2:B5`) with **one** formula. If the product is not in the list, return the text `null` (as after {{Left Outer (all from first, matching from second)}}).',
      hints: ['For each order we look up the key in the list and take the neighboring value.', '`XLOOKUP` can look up the whole range of keys at once and accepts a "not found" value.', '`=XLOOKUP(B2:B5, D2:D5, E2:E5, "___")`'],
      explain: '`=XLOOKUP(B2:B5, D2:D5, E2:E5, "null")` - the same as {{Merge Queries}} with {{Left Outer (all from first, matching from second)}} and expanding `Name`: all orders stay, `null` for the ones not found. But if a key repeats in the list, `XLOOKUP` returns only the first match, while Merge returns **all** of them (there will be more rows).'
    },
    'm14-t09': {
      title: 'Merge: how many rows after Left Outer',
      prompt: 'In `messy.xlsx` load `Orders` and `Contacts` as two queries. In `Orders` apply {{Transform > Format > Trim}} to `Customer`. Then {{Home > Merge Queries}}: `Orders` (`Customer`) and `Contacts` (`FullName`), {{Join Kind}} - {{Left Outer (all from first, matching from second)}}, and expand the `Contacts` column (any field, for example `Email`). How many rows (without the header) are in the result? The answer is a whole number.',
      hints: ['In `Contacts` the same name appears several times - think about what Merge does with such matches.', 'An order with `k` matches gives `k` rows, one without matches gives one row (with `null`).', 'Check: count with the formula `COUNTIF(Contacts!A:A, name)` for each order; treat 0 as 1.'],
      explain: 'Orders whose name was found (18 rows) have 4 matches each in `Contacts` - they give 72 rows; the other 102 orders stay as one row each with `null`: `102 + 72 = 174`. That is more than in `Orders` (120): Merge multiplies rows when the key is not unique. `XLOOKUP` would return only the first match.'
    },
    'm14-t10': {
      title: 'Unpivot with a formula: TOCOL',
      prompt: '`A1:D4` has regions in rows, months (`Jan`, `Feb`, `Mar`) in columns, and totals at the intersections; some cells are empty. In `F1`, get all the totals from `B2:D4` as one column with **one** formula, row by row (like {{Unpivot Other Columns}}); empty cells must disappear, like `null` in Unpivot.',
      hints: ['You need to "pull" a 3x3 range into one column.', '`TOCOL` turns a range into a column; the function has a mode that skips empty cells.', '`=TOCOL(B2:D4, ___)`'],
      explain: '`=TOCOL(B2:D4, 1)` walks the cells row by row and drops the empty ones (the second argument `1`). {{Unpivot Other Columns}} does the same: empty values (`null`) do not appear in the result. To get the region and month along with the value you would need a couple more formulas - in Power Query one step does it.'
    },
    'm14-t11': {
      title: 'Group By: orders per product after cleanup',
      prompt: 'In a query over `Orders` (`messy.xlsx`): {{Transform > Format > Trim}} for `Product`, then {{Home > Remove Rows > Remove Duplicates}} by all columns, then {{Transform > Group By}}: by `Product`, operation {{Count Rows}}. How many orders does the product `Folder` have? The answer is a whole number.',
      hints: ['Step order matters: `" Folder"` with a space and `"Folder"` are different values until Trim is done.', 'After Trim and removing duplicates, Group By counts the rows of each product.', 'Check: `SUMPRODUCT((TRIM(E)="Folder")/COUNTIF(A,A))`.'],
      explain: 'First {{Trim}} merges `" Folder"` and `"Folder"`, then {{Remove Duplicates}} removes the copies of orders, then {{Group By}} with {{Count Rows}} gives 16 orders for `Folder`. If you did Group By before cleanup, `" Folder"` would become a separate group.'
    },
    'm14-t12': {
      title: 'Combine Files: the condition for combining',
      prompt: 'You are combining 12 sales files from a folder into one table ({{From Folder}}, {{Combine & Transform Data}}). What is needed for the result to be assembled correctly?',
      options: [
        'All files must be the same size and created on the same day',
        'The files have the same structure: the same column names and the same sheet or table',
        'The files must be open in Excel',
        'The files must be sorted alphabetically, otherwise the rows get mixed up'
      ],
      hints: ['The query is set up on one sample file.', 'The same steps are applied to the other files.', 'If a file has different headers or a different sheet, the steps will not find the needed columns.'],
      explain: '{{Combine Files}} builds a function from the sample and calls it for every file, so the structure must match: column names, sheet or table. Size and creation date do not matter, the files do not need to be open, and the file order only sets the row order - it does not affect correctness.'
    }
  }
});
