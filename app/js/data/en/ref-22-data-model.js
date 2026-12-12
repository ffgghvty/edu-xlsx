/* EN: reference "Data Model and Power Pivot" (data/reference/22-data-model.js, category data-model). Stage 22 translation. */
App.i18n.content('en', {
  categories: { 'data-model': { title: 'Data Model and Power Pivot 🪟', description: 'The Data Model, relationships, the star schema of facts and dimensions, Power Pivot (Windows), DAX measures and calculated columns, a PivotTable from the model; what is available on Mac.' } },
  entries: {
    'dm-data-model': {
      title: 'The Data Model',
      summary: 'A set of related tables inside the workbook: a source for PivotTables that does not occupy worksheet cells.',
      description: 'Tables get into the model through the {{Add this data to the Data Model}} checkbox in the {{Create PivotTable}} window, with the {{Power Pivot > Add to Data Model}} command (Windows) or from Power Query. The data is stored compressed, and the worksheet limit of 1,048,576 rows does not apply to it. Relationships are defined between tables; PivotTables are built on the model and DAX measures are computed in it.',
      notes: ['It is best to give tables names in {{Table Name}} before adding them to the model.', 'Creating and editing the model in full is Excel for Windows; on Mac the capabilities are limited (uiCheck).', 'The model is part of the workbook: the `.xlsx` file grows with it.'],
      keywords: ['data model', 'power pivot', 'add this data to the data model', 'tables', 'related tables']
    },
    'dm-relationships': {
      title: 'Relationships between tables',
      summary: 'A match between the columns of two tables in the model: "one-to-many", by key.',
      description: 'Open {{Data > Data Tools > Relationships}} → {{New…}} or create a relationship from the warning in {{PivotTable Fields}}. In the {{Create Relationship}} window: {{Table}} and {{Column (Foreign)}} are the "many" side (`Sales[ProductID]`), {{Related Table}} and {{Related Column (Primary)}} are the "one" side (`Products[ProductID]`). Management: {{Manage Relationships}}, the {{Active}} checkbox. By default the filter goes from "one" to "many".',
      notes: ['The column on the "one" side must be unique and have no blanks.', 'Column types must match (text with text).', 'Only one relationship between two tables can be active.', 'A key with no match in the dimension produces a `(blank)` row in the PivotTable.'],
      keywords: ['relationship', 'one-to-many', 'key', 'foreign key', 'primary key', 'create relationship', 'manage relationships', 'diagram view', 'join']
    },
    'dm-star-schema': {
      title: 'Star schema: fact and dimension tables',
      summary: 'A shape of a model: a fact table (events with numbers) in the centre, dimensions (lookup tables) around it.',
      description: 'Facts are orders, payments, visits: many rows, numbers to sum, foreign keys. Dimensions are products, customers, dates: one row per object, text attributes for grouping. Relationships go from each dimension to the fact table ("one-to-many"). Attributes are stored once in the dimension rather than copied into the facts.',
      notes: ['In the course workbook: `Sales` is the facts, `Products` and `Customers` are the dimensions.', 'Slices come from dimensions, numbers from facts.', 'If dimensions are chained too deeply (a snowflake), the model is harder to read.'],
      keywords: ['star schema', 'facts', 'dimensions', 'fact table', 'dimension table', 'lookup table']
    },
    'dm-power-pivot': {
      title: 'Power Pivot 🪟: the model window',
      summary: 'An Excel add-in for Windows: the model window, relationships in Diagram View, calculated columns and DAX measures.',
      description: 'To enable it: {{File > Options > Add-ins}} → {{Manage}}: {{COM Add-ins}} → {{Go}} → {{Microsoft Power Pivot for Excel}}. The {{Power Pivot}} tab appears; {{Power Pivot > Data Model > Manage}} opens a window with the {{Data View}} and {{Diagram View}} modes. Measures ({{Power Pivot > Calculations > Measures}} → {{New Measure}}) and calculated columns are created here too.',
      notes: ['Windows: availability depends on the licence and the Microsoft 365 build.', 'On Mac there is no Power Pivot window or add-in.', 'Power Pivot formulas are DAX; columns are referenced by name as `Table[Column]`.'],
      keywords: ['power pivot', 'add-in', 'com add-ins', 'manage', 'data view', 'diagram view', 'windows']
    },
    'dm-measure-vs-column': {
      title: 'Measure vs calculated column',
      summary: 'A column is computed for each row and stored; a measure is computed for a PivotTable group at the time of building.',
      description: 'A calculated column: `=Sales[Qty] * Sales[Price]` is a value in every row, visible in the table, suitable for {{Rows}} and filters; it takes up space in the model. A measure: `=SUM(Sales[Amount])` is a formula whose result depends on the filter context (a report row, a slicer); it goes in {{Values}}. Totals, shares and distinct counts are measures; row attributes are columns.',
      notes: ['A measure does not store values, so the file does not grow.', 'A column can be used as a filter or grouping, a measure cannot.', '`RELATED(Products[Category])` is a calculated-column function: it pulls a value from the "one" side.'],
      keywords: ['measure', 'calculated column', 'related', 'context', 'dax']
    },
    'dm-dax-basics': {
      title: 'DAX basics: SUM, COUNTROWS, DISTINCTCOUNT, DIVIDE',
      summary: 'The formula language of data models: measures compute aggregates in a filter context.',
      description: 'References are by name: `Sales[Amount]`, and to another measure `[Total Sales]`. Main functions: `SUM(Sales[Amount])` is a sum; `COUNTROWS(Sales)` is the number of rows; `DISTINCTCOUNT(Sales[CustomerID])` is the number of distinct values; `DIVIDE(numerator, denominator, [alternate_result])` is division without `#DIV/0!` (with a zero or blank denominator it returns a blank or the third argument). A measure is defined in the {{Power Pivot > Calculations > Measures}} → {{New Measure}} dialog.',
      notes: ['The argument separator depends on regional settings (comma or semicolon).', 'The measure `Total Sales := SUM(Sales[Amount])` is written with `:=` in the Power Pivot calculation area.', 'DAX is not evaluated in this app\'s mini-sheet: the analogues are `SUMIFS`, `COUNTA`, `ROWS(UNIQUE(…))`.'],
      keywords: ['dax', 'sum', 'countrows', 'distinctcount', 'divide', 'measure', 'aggregate']
    },
    'dm-calculate': {
      title: 'DAX: CALCULATE and the filter context',
      summary: 'Evaluates an expression under a changed filter: `CALCULATE([Total Sales], Products[Category] = "Coffee")`.',
      description: '`CALCULATE(expression, filter1, …)` evaluates the expression in a modified [[filter-context|filter context]]. A filter on a column replaces the PivotTable filter on that same column. A simple filter is `Table[Column] = value`. The context is created by the rows and columns of the PivotTable, slicers and relationships: the filter goes from dimensions to facts.',
      notes: ['In the "Grand Total" row the filters are removed, so the measure computes over all the data.', 'For conditional sums without a model, use `SUMIFS`.', 'Advanced filters (`FILTER`, `ALL`) are not covered here.'],
      keywords: ['calculate', 'filter context', 'dax', 'conditional measure']
    },
    'dm-pivot-from-model': {
      title: 'A PivotTable from the Data Model',
      summary: 'A PivotTable with fields from several related tables and DAX measures.',
      description: '{{Insert > PivotTable}} → {{From Data Model}} (in the {{Create PivotTable}} window, {{Use this workbook\'s Data Model}}). In {{PivotTable Fields}} the {{All}} tab shows all the tables: dimension fields go in {{Rows}} and {{Columns}}, measures and fact numbers in {{Values}}. If no relationships are defined, Excel offers to create them.',
      notes: ['Slicers ({{Slicer}}) on dimension fields filter all the measures.', 'A dimension field in {{Values}} counts rows rather than summing.', 'After edits in the source tables you need {{Refresh}}.'],
      keywords: ['pivottable', 'from data model', 'data model', 'multiple tables', 'fields from several tables']
    },
    'dm-mac': {
      title: 'The Data Model on Mac: limitations and workarounds',
      summary: 'There is no Power Pivot window or add-in; the same result comes from `XLOOKUP` columns, `SUMIFS` and a Power Query Merge.',
      description: 'Excel for Mac does not include Power Pivot (no window, no editor for DAX measures and columns); the ability to create and edit a model is limited and depends on the version (uiCheck). Workarounds: helper columns `XLOOKUP(key, table[key], table[attribute], "Unknown")` on the facts sheet and an ordinary PivotTable; conditional sums with `SUMIFS`; distinct counts with `ROWS(UNIQUE(FILTER(…)))`; joining tables with Merge Queries in Power Query; a real model needs Excel for Windows or Power BI Desktop (Windows).',
      notes: ['A model created on Windows opens on Mac and works in PivotTables (verify on your version).', 'Workarounds store duplicate data and do not replace the filter context.'],
      keywords: ['mac', 'workaround', 'xlookup', 'without a model', 'power bi', 'power pivot']
    }
  }
});
