/* EN: module 15 "Data Model and Power Pivot" - lessons and tasks. Stage 21 translation. */
App.i18n.content('en', {
  modules: {
    'm15-data-model': {
      title: 'Data Model and Power Pivot 🪟',
      summary: 'Several tables in one PivotTable without VLOOKUP: relationships, the "facts and dimensions" star, DAX measures, Power Pivot. Part of it is Windows only; on Mac there are workarounds.'
    }
  },
  lessons: {
    'l15-data-model': {
      title: 'What the Data Model is: fact tables and dimension tables',
      goal: 'Understand why you need the [[data-model|Data Model]], how the "star" is built, and how to add a table to the model.',
      body: [
        '## Why\nThe `shop.xlsx` workbook has three tables: `Sales` (orders), `Products` and `Customers`. `Sales` has neither the product category nor the customer segment, only the codes `ProductID` and `CustomerID`. To get "sales by category" you would add a column with `XLOOKUP` or `VLOOKUP`. The Data Model lets you do it differently: **relate the tables once** and build a PivotTable straight from fields of different tables.',
        '## What the Data Model is\nThe [[data-model|Data Model]] is a set of tables and the relationships between them, stored **inside the workbook** rather than on worksheets. It compresses the data, so it can hold more rows than fit on a sheet (the sheet limit is 1,048,576), and a PivotTable on it calculates fast. Tables get into it from worksheets, from Power Query (loading a query into the model with `Close & Load To…`) or from external sources.',
        '## The star: facts and dimensions\nThe [[star-schema|star]] is the typical shape of a model. In the centre is the **fact table**: the events you count, here orders (`Sales`): quantity and amount. Around it are **dimension tables**: lookup lists you group by, here products (`Products`: category) and customers (`Customers`: segment, city). In a dimension each record appears **once** (the key is unique); in the facts it appears many times.\nThe rule: numbers that you add up live in the facts; text attributes that you slice by live in the dimensions.\nAn analogy: facts are till receipts, dimensions are the shop\'s reference lists (products, customers). A receipt carries only a product code, and you look up the name and category in the list.\n```sheet\n# Facts: Sales - orders repeat ProductID\nOrderID | ProductID | Amount\n1 | P1 | 100\n2 | P2 | 40\n3 | P1 | 60\n4 | P3 | 80\n5 | P2 | 20\n```\n```sheet\n# Dimension: Products - each ProductID once\nProductID | Category\nP1 | Coffee\nP2 | Tea\nP3 | Coffee\n```\nIf the tables are related, a PivotTable of `Products[Category]` and the sum of `Sales[Amount]` will show:\n```sheet\n# PivotTable from the model\nCategory | Sum of Amount\nCoffee | [240]\nTea | [60]\nGrand Total | [300]\n```\n`Coffee` = orders 1, 3 and 4: 100 + 60 + 80 = 240. Why it matters at work: category, region and manager live in lookup lists, and you do not need to copy them into every sales row.',
        '## How to add a table to the model\n1. Turn the range into a table: {{Insert > Table}} (or `Ctrl+T`), and give it a name in {{Table Name}}: `Sales`, `Products`, `Customers`. Names matter: relationships and measures are built on them later.\n2. Select any cell of the table → {{Insert > PivotTable}}.\n3. In the {{Create PivotTable}} window tick {{Add this data to the Data Model}} → {{OK}}.\nThe table goes into the model. Repeat for the other tables (tick this box when creating the next PivotTable too) or, on Windows, use {{Power Pivot > Add to Data Model}} (see the lesson on Power Pivot).',
        '## Common mistakes\n- The tables stayed as unnamed ranges: in the model they are `Table1`, `Table2`, and later you cannot tell them apart.\n- You added only `Sales` to the model: there are no `Category` and `Segment` fields in the PivotTable. In the {{PivotTable Fields}} pane you see only `OrderID`, `ProductID`, `Amount`, and there is nothing to slice sales by category with.\n- Extra dimensions "just in case": the model grows and the file slows down.\n- Mixing up the Data Model and the PivotTable: the PivotTable is a report, the model is the data source for it (and for several PivotTables at once).'
      ].join('\n\n'),
      steps: [
        'Open `datasets/shop.xlsx`: on the `Sales`, `Products`, `Customers` sheets turn each range into a table ({{Insert > Table}}) and type `Sales`, `Products`, `Customers` in {{Table Name}}.',
        'Select a cell in `Sales` → {{Insert > PivotTable}}: tick {{Add this data to the Data Model}} → {{OK}}.',
        'Repeat for `Products` and `Customers` (a new PivotTable or the {{Power Pivot > Add to Data Model}} command).',
        'In the {{PivotTable Fields}} pane, on the {{All}} tab, expand all three tables: they are now in one model.',
        'Write down which of the three tables is the facts, which are the dimensions, and which field relates them (product code, customer code).'
      ]
    },
    'l15-relationships': {
      title: 'Relationships between tables: keys and "one-to-many"',
      goal: 'Create a [[relationship|relationship]] between tables and understand the "one → many" filter direction.',
      body: [
        '## Why\nThe model can add up `Sales[Amount]` by `Products[Category]` only if it knows how an order row reaches a product row. That "glue" is a [[relationship|relationship]]: a match between one column of each of two tables.',
        '## Keys and "one-to-many"\nA relationship has two sides:\n- the **"one"** side (`1`): a column with **unique** values, `Products[ProductID]`, `Customers[CustomerID]`;\n- the **"many"** side (`*`): a column where values repeat, `Sales[ProductID]`, `Sales[CustomerID]`.\nThe relationship is **one-to-many**: one product, many orders. If the "one" side has repeats, Excel refuses to create the relationship: the values there must be unique. In an Excel model this is the main kind of relationship; a direct "many-to-many" cannot be built through the interface.\n```sheet\n# Orders from Sales and the category the relationship takes from Products\nOrderID | ProductID (many) | Category (from Products, where ProductID is the one)\n1 | P1 | [Coffee]\n2 | P2 | [Tea]\n3 | P1 | [Coffee]\n```\nBoth orders `1` and `3` point to the same `P1` row in `Products`: "one product, many orders". The reverse is impossible: `Products` has no two `P1` rows. Why it matters at work: you fix a category name in one place, and it immediately changes every report.',
        '## Filter direction\nBy default the filter goes from "one" to "many": if you pick `Category = Coffee` in the PivotTable, you filter `Products`, and through the relationship also the `Sales` rows for those products. Not the other way round (from `Sales` to `Products`). That is why you take sums from the fact table and slices from the dimensions.\nExample: a slicer `Category = Coffee` leaves rows `P1` and `P3` in `Products`, and through the relationship orders 1, 3 and 4 in `Sales`. Orders 2 and 5 (`P2`, tea) are filtered out.',
        '## How to create a relationship\n**Way 1 - from a PivotTable.** When you take fields from two unrelated tables in the {{PivotTable Fields}} pane, Excel shows a yellow warning; click {{Create…}} → in the {{Create Relationship}} window choose {{Table}}: `Sales`, {{Column (Foreign)}}: `ProductID`, {{Related Table}}: `Products`, {{Related Column (Primary)}}: `ProductID` → {{OK}}. There is also an {{Auto-Detect…}} button.\n**Way 2 - by command.** {{Data > Data Tools > Relationships}} → {{New…}} → the same {{Create Relationship}} window.\nAll relationships are managed in the {{Manage Relationships}} window ({{Edit…}}, {{Delete}}, the {{Active}} checkbox). Between two tables only one relationship is active; the others are "dormant".',
        '## Diagram View\nYou can look at the model as a diagram in the Power Pivot window: the {{Diagram View}} button (Windows) shows tables as rectangles and relationships as lines with `1` and `*` at the ends. Dragging a field of one table onto a field of another creates a relationship. For flat teaching models of three tables, the {{Create Relationship}} dialog is enough.',
        '## Common mistakes\n- The key in the dimension is not unique (two rows with the same `ProductID`): the relationship is not created or sums are duplicated.\n- Different column types: the code is text in one table and a number in the other.\n- A key with extra spaces: the pair is not matched (the Data Model ignores case, while Power Query does not), and `(blank)` appears in the PivotTable. For example, in `Sales` the code `P1 ` (with a trailing space) will not match `P1` from `Products`: its 100 goes to the `(blank)` row, and `Coffee` is 100 lower.\n- Mixing up `Customers[Region]` and `Sales[Region]`: these are different fields with similar names, so decide which one you slice by.'
      ].join('\n\n'),
      steps: [
        'In the model from the previous lesson open {{Data > Data Tools > Relationships}} and see whether there are any relationships.',
        'Click {{New…}}: {{Table}} `Sales`, {{Column (Foreign)}} `ProductID`; {{Related Table}} `Products`, {{Related Column (Primary)}} `ProductID` → {{OK}}.',
        'In the same way relate `Sales[CustomerID]` to `Customers[CustomerID]`.',
        'Open {{Manage Relationships}} and check that both relationships are marked {{Active}}.',
        'Build a PivotTable: `Products[Category]` in {{Rows}}, the sum of `Sales[Amount]` in {{Values}}. Compare with a `SUMIFS` check for one category.'
      ]
    },
    'l15-power-pivot': {
      title: 'Power Pivot 🪟: the model window and calculated columns',
      goal: 'Turn on the Power Pivot add-in, open the model window and create a calculated column.',
      body: [
        '## Why\nYou can build the Data Model without Power Pivot, through PivotTables. But the **Power Pivot** 🪟 add-in gives you a full management window: viewing tables, the relationship diagram, calculated columns and measures in the [[dax|DAX]] language. This is a Windows tool: Mac has no Power Pivot window (see the last lesson of the module).',
        '## How to turn it on\nIn Excel for Windows: {{File > Options > Add-ins}} → at the bottom {{Manage}}: {{COM Add-ins}} → {{Go}} → tick {{Microsoft Power Pivot for Excel}} → {{OK}}. The {{Power Pivot}} tab appears on the ribbon. Availability depends on your Microsoft 365 licence and build: if the item is missing, check your plan.',
        '## The Power Pivot window\nThe {{Power Pivot}} tab → the {{Data Model}} group → {{Manage}} opens a separate window. It has two modes: {{Data View}} (tables with columns and a calculation area at the bottom) and {{Diagram View}} (the relationship diagram). To add a worksheet table to the model, click in it and press {{Power Pivot > Add to Data Model}}.',
        '## A calculated column\nIn the Power Pivot window a table has an empty column {{Add Column}}. Type a formula starting with `=` and it is calculated **for every row** and saved in the model as an ordinary column. For example, in `Sales` (if there is no `Amount` column):\n```excel\n=Sales[Qty] * Sales[Price]\n```\nAnd the main relationship trick is the `RELATED` function: pull a value from the table on the "one" side:\n```excel\n=RELATED(Products[Category])\n```\nNow `Sales` has a column with the category, like an `XLOOKUP` column, but with no manual ranges and tied to the relationship. (The DAX formulas are shown here as text: the mini-sheet engine does not calculate them.)\n```sheet\n# Sales in the Power Pivot window: two calculated columns\nOrderID | ProductID | Qty | Price | Amount | Category\n1 | P1 | 2 | 50 | [100] | [Coffee]\n2 | P2 | 2 | 20 | [40] | [Tea]\n3 | P1 | 1 | 60 | [60] | [Coffee]\n```\nThe formula step by step for row 1: `Sales[Qty] * Sales[Price]` takes `Qty` and `Price` from the same row: 2 × 50 = 100. `RELATED(Products[Category])` takes `ProductID` = `P1`, follows the relationship into `Products` and returns `Coffee`. Why it matters at work: you calculate the category and the amount once, and any PivotTable can use them.',
        '## A calculated column and an Excel table\nIn a [[calculated-column|calculated column]] of an Excel table you can see the formula on the sheet. In Power Pivot the column lives in the model, takes no worksheet cells and works with relationships. But it is **stored**: the more rows, the bigger the file. If you need the result only as a total in a PivotTable, a [[measure|measure]] is usually better (next lesson).',
        '## Common mistakes\n- A formula without `=` or with A1 references: in Power Pivot references go by name, `Table[Column]`.\n- `RELATED` in a dimension table: the function works from the "many" side to the "one" side. Writing `=RELATED(Sales[Amount])` in `Products` will not pull the amount, because a product has several orders: instead of a value you get an error.\n- Too many "cache" columns: the file gets heavy; calculate sums with a measure instead.\n- Believing that Power Pivot exists on Mac. It does not: you will have to build the project on Windows.'
      ].join('\n\n'),
      steps: [
        'Windows: {{File > Options > Add-ins}} → {{Manage}}: {{COM Add-ins}} → {{Go}} → tick {{Microsoft Power Pivot for Excel}}.',
        'On the {{Power Pivot}} tab click {{Manage}} (the {{Data Model}} group): a window with the model tables opens.',
        'Switch between {{Data View}} and {{Diagram View}}: look at the relationships `Sales → Products`, `Sales → Customers`.',
        'In the `Sales` table, in the {{Add Column}} column, type `=RELATED(Products[Category])` and name the column `Category`.',
        'Compare with an ordinary `XLOOKUP` column on the sheet: the same values, but no worksheet cells.'
      ]
    },
    'l15-dax-measures': {
      title: 'DAX measures: SUM, COUNTROWS, DISTINCTCOUNT, DIVIDE, CALCULATE',
      goal: 'Write simple [[measure|measures]] in [[dax|DAX]] and tell a measure from a calculated column.',
      body: [
        '## Why\nTotals, counts and shares in a PivotTable are calculated "on the fly" for each row of the report. To avoid piling up columns, you describe the total once as a [[measure|measure]]: a formula in the [[dax|DAX]] language (Data Analysis Expressions). A measure is stored in the model as a formula, not as values.',
        '## A measure and a calculated column\n- A **calculated column** is calculated **for every row** of the table and stored; its values are visible in cells; you can use it in {{Rows}}.\n- A **measure** is calculated **for every PivotTable group** (a report row, a slicer selection) at the moment of building; it is not visible in the table; it goes in {{Values}}.\nThis is the main difference: `Sales[Qty] * Sales[Price]` is a column (per order row), "total sales" is a measure (per group).',
        '## Creating a measure\nStraight from Excel: {{Power Pivot > Calculations > Measures}} → {{New Measure}} (Windows). In the window: the table (`Sales`), {{Measure Name}} (`Total Sales`), {{Formula}}. A measure can also be created in the calculation area of the Power Pivot window, where it is written as `Total Sales:=SUM(Sales[Amount])` (a colon before `=`). The measure appears in the {{PivotTable Fields}} pane with a function icon.\n```excel\nTotal Sales := SUM(Sales[Amount])\nOrders := COUNTROWS(Sales)\nCustomers := DISTINCTCOUNT(Sales[CustomerID])\nAvg Order := DIVIDE([Total Sales], [Orders])\n```\nIn the "Measure" window you write only the right-hand part in the formula field, for example `=SUM(Sales[Amount])`; the name is entered separately. `[Total Sales]` in square brackets is a reference to another measure.',
        '## The main functions\n- `SUM(Table[Column])` - the sum of the column in the current group.\n- `COUNTROWS(Table)` - the number of rows of the table in the current group (like `COUNT(*)`).\n- `DISTINCTCOUNT(Column)` - the number of **distinct** values (in worksheet formulas, `ROWS(UNIQUE(…))`).\n- `DIVIDE(numerator, denominator, [alternate_result])` - division without `#DIV/0!`: with a zero or empty denominator it returns a blank value (BLANK) or the third argument. It is shorter than `IF(denominator=0, …)`.',
        '## CALCULATE\n`CALCULATE(expression, filter1, …)` calculates the expression with a changed filter. For example, coffee sales regardless of the row of a PivotTable by category:\n```excel\nCoffee Sales := CALCULATE([Total Sales], Products[Category] = "Coffee")\n```\nThis is the foundation of DAX. A filter in `CALCULATE` is applied on top of the PivotTable filters on the same column and **replaces** them. The simple form of the argument: `Table[Column] = value`.',
        '## Filter context\nThe main idea of DAX: a measure knows nothing about "report rows"; it is called in a [[filter-context|filter context]]. The "Coffee" row in a PivotTable = the filter `Category = Coffee` for all measures in that row. That is why the same `Total Sales` shows the total over all orders in the "Grand Total" row and the coffee total in the "Coffee" row. Filters flow through the relationship from dimensions to facts.\nA step-by-step breakdown on the order data (amounts 100, 40, 60, 80, 20; products P1, P2, P1, P3, P2; categories P1 and P3 are Coffee, P2 is Tea; customers C1, C2, C1, C2, C2):\n```sheet\n# PivotTable result: Category in Rows, measures in Values\nCategory | Total Sales | Orders | Customers | Avg Order | Coffee Sales\nCoffee | 240 | 3 | 2 | 80 | [240]\nTea | 60 | 2 | 1 | 30 | [240]\nGrand Total | 300 | 5 | 2 | 60 | [240]\n```\n1. The `Coffee` row: the filter `Category = Coffee` leaves orders 1, 3, 4. `SUM` = 100 + 60 + 80 = 240; `COUNTROWS` = 3; customers C1, C1, C2 give 2 distinct; `DIVIDE(240, 3)` = 80.\n2. The `Tea` row: orders 2 and 5 → 40 + 20 = 60; 2 rows; one customer (C2); 60 / 2 = 30.\n3. `Grand Total`: no filter, all 5 orders: 300; 2 distinct customers; 300 / 5 = 60.\n4. `Coffee Sales` is 240 everywhere: `CALCULATE` replaces the PivotTable filter on `Category` with `Coffee`, so even in the `Tea` row the coffee orders are counted. Why it matters at work: this is how you calculate the share "coffee of all sales": the numerator from `CALCULATE`, the denominator is the total.',
        '## Common mistakes\n- A measure in {{Rows}}, or a column instead of a measure in {{Values}}: the field "does not add up".\n- `SUM` over a text column: you can sum only numeric columns.\n- `DIVIDE` instead of `/`: people forget that with an empty denominator a blank value is returned, not 0 (you set it with the third argument).\n- A measure calculates "everything" in the totals row: this is not a bug but context: in totals the filter is removed.\n- Expecting `Coffee Sales` in the `Tea` row to show 0 or blank: in fact it shows 240, because the `CALCULATE` filter replaced the row filter (see the table above).'
      ].join('\n\n'),
      steps: [
        'In the {{Power Pivot > Calculations > Measures}} window → {{New Measure}}: table `Sales`, name `Total Sales`, formula `=SUM(Sales[Amount])`.',
        'Create `Orders` (`=COUNTROWS(Sales)`) and `Customers` (`=DISTINCTCOUNT(Sales[CustomerID])`).',
        'Create `Avg Order`: `=DIVIDE([Total Sales], [Orders])` and compare it with division by `/` on empty groups.',
        'Create `Coffee Sales`: `=CALCULATE([Total Sales], Products[Category] = "Coffee")`.',
        'Put all the measures in {{Values}} of a PivotTable with `Products[Category]` in {{Rows}} and see how `Coffee Sales` behaves in the other rows.'
      ]
    },
    'l15-pivot-from-model': {
      title: 'A PivotTable from the model: fields from several tables',
      goal: 'Build a PivotTable from the Data Model with fields from `Sales`, `Products`, `Customers`.',
      body: [
        '## Why\nThis is the "finale" of working with the model: once the tables are related, a PivotTable is built from any of their fields at the same time, with no helper columns and no VLOOKUP.',
        '## How to create it\n1. {{Insert > PivotTable}} → {{From Data Model}} (on Windows this is a separate item in the button\'s drop-down; in the {{Create PivotTable}} window it is {{Use this workbook\'s Data Model}}).\n2. Choose the location ({{New Worksheet}}) → {{OK}}.\n3. In {{PivotTable Fields}} the {{All}} tab shows **all the tables of the model**. Expand `Products` → drag `Category` to {{Rows}}; expand `Customers` → `Segment` to {{Columns}}; the `Total Sales` measure (or the `Sales[Amount]` field) to {{Values}}.',
        '## What you get\nCategories as rows, customer segments as columns, sales sums inside: two dimension tables in one report. This is the "star in action": filters go from `Products` and `Customers` to `Sales` through the relationships. The `Sales` sheet has no `Category` and `Segment` columns, but the PivotTable uses them. For orders 1-5 (coffee: orders 1, 3, 4; tea: 2, 5; customers C1 is `Retail`, C2 is `Wholesale`; by order: C1, C2, C1, C2, C2) you get:\n```sheet\n# PivotTable: Category in Rows, Segment in Columns, sum of Amount\nCategory | Retail | Wholesale | Grand Total\nCoffee | 160 | 80 | [240]\nTea |  | 60 | [60]\nGrand Total | 160 | 140 | [300]\n```\n`Coffee` + `Retail`: orders 1 and 3, 100 + 60 = 160. `Coffee` + `Wholesale`: order 4 = 80. `Tea` + `Retail` is empty: there are no such orders. Why it matters at work: one "product × customer type" report without a single `XLOOKUP`.',
        '## Features of a PivotTable from the model\n- A field from a table that is not related to the facts does not filter them: Excel shows a warning and offers to create a relationship.\n- Numeric fields go to {{Values}} as implicit measures; for shares, distinct counts and conditional sums you need explicit DAX measures.\n- A {{Slicer}} on dimension fields works and filters all the measures at once.\n- Updating: {{Refresh}} recalculates the PivotTable; the data in the model is updated from the source tables.',
        '## Checking the result\nA PivotTable built from the model must agree with a formula: `=SUMPRODUCT((XLOOKUP(Sales!E2:E201, Products!A2:A21, Products!C2:C21)="Coffee")*Sales!H2:H201)` gives the same number as the `Coffee` row of the PivotTable. This comparison is a quick way to catch a wrong relationship (for example, a key on the wrong column).',
        '## Common mistakes\n- You created an ordinary PivotTable from a range, not from the model: fields of other tables are unavailable.\n- A dimension field in {{Values}}: it counts rows instead of summing.\n- You forgot the relationship: the categories in the PivotTable repeat the same number ("does not slice"): `Coffee` and `Tea` both show 300, that is the grand total, not 240 and 60.\n- You changed the data on the sheets but did not update the model: you need {{Refresh}}.'
      ].join('\n\n'),
      steps: [
        'Insert a PivotTable: {{Insert > PivotTable}} → {{From Data Model}} (or {{Use this workbook\'s Data Model}}) → {{New Worksheet}} → {{OK}}.',
        'In {{PivotTable Fields}}, on the {{All}} tab: `Products[Category]` in {{Rows}}, `Customers[Segment]` in {{Columns}}, `Sales[Amount]` in {{Values}}.',
        'Find the number at the intersection of `Coffee` and `Wholesale`; compare it with your `XLOOKUP` formula.',
        'Add {{Insert Slicer}} on `Customers[Region]` and select one region.',
        'Click {{Refresh}} after editing the data in `Sales`.'
      ]
    },
    'l15-mac': {
      title: 'The Data Model on Mac: what is available and workarounds',
      goal: 'Understand what in the Data Model is unavailable on Mac and get the same result with formulas.',
      body: [
        '## Why\nThe whole module is about Windows features. If your Excel is on Mac, some steps are unavailable. This lesson is about getting the same result without the model.',
        '## What Mac has\n- There is **no** Power Pivot window, no Power Pivot add-in and no DAX measure/column editor.\n- PivotTables on a ready model (created on Windows) open and recalculate in Excel for Mac; the ability to create and change a model on Mac is limited and depends on the version (uiCheck: check whether you have {{Data > Relationships}} and the {{Add this data to the Data Model}} checkbox).\n- To work with the model in full you need Excel for Windows (or a virtual machine), or Power BI Desktop (also Windows only).',
        '## Workaround 1: XLOOKUP columns\nInstead of a relationship, use helper columns on the `Sales` sheet:\n```excel\n=XLOOKUP([@ProductID], Products[ProductID], Products[Category], "Unknown")\n=XLOOKUP([@CustomerID], Customers[CustomerID], Customers[Segment], "Unknown")\n```\nAfter that an ordinary PivotTable ({{Insert > PivotTable}}) on the extended `Sales` table slices by `Category` and `Segment`. It is the same as `RELATED` in a calculated column, only the values sit on the sheet.\n```sheet\n# Sales with a helper column: write the formula in D2 and fill down\nOrderID | ProductID | Amount | Category\n1 | P1 | 100 | [=XLOOKUP(B2,Products!$A$2:$A$4,Products!$B$2:$B$4,"Unknown")]\n2 | P2 | 40 | Tea\n3 | P9 | 30 | Unknown\n```\nThe formula step by step (row 2): `B2` is the code to look up, `P1`; `Products!$A$2:$A$4` is where to look; `Products!$B$2:$B$4` is what to return; `"Unknown"` is the answer if the code is missing. The result for `P1` is `Coffee`. The code `P9` is not in the lookup list, so row 4 shows `Unknown`, not `#N/A`. Why it matters at work: a PivotTable on such a table slices by `Category` even though there is no relationship in the model.',
        '## Workaround 2: a measure = SUMIFS\nA `Total Sales` measure with a condition is `SUMIFS`: `=SUMIFS(Sales[Amount], Sales[Category], "Coffee")`. And `DISTINCTCOUNT` is `=ROWS(UNIQUE(FILTER(…)))`. You cannot reproduce the PivotTable context with a formula, but totals for a given category are fine; dynamic arrays (`GROUPBY`, `PIVOTBY`) give PivotTable-like results without a model.',
        '## Workaround 3: Power Query and Power BI\nYou can combine tables in Power Query (**Merge Queries**, module 14) and get one flat table. A real model with measures is built in Power BI Desktop, but it exists only for Windows: on Mac what remains is a virtual machine or a cloud Windows PC.',
        '## When the workaround is worse\nA flat table with `XLOOKUP` columns duplicates data and grows; recalculation on 100 thousand rows is already noticeable; there are no explicit measures and no context. But it works on any platform, is visible to the eye and matches the reference check in this app.',
        '## Common mistakes\n- Looking for {{Power Pivot}} on Mac: the tab is not there, and that is normal.\n- Forgetting `if_not_found` in `XLOOKUP`: new products in `Sales` give `#N/A`.\n- `XLOOKUP` ranges do not stretch when rows are added: use Excel tables and structured references.'
      ].join('\n\n'),
      steps: [
        'Check your platform: is there a {{Power Pivot}} tab? Open {{Data}} and see whether {{Data > Data Tools > Relationships}} exists.',
        'On the `Sales` sheet add `Category` and `Segment` columns through `XLOOKUP` with `if_not_found` set to `"Unknown"`.',
        'Build an ordinary PivotTable on `Sales`: `Category` in {{Rows}}, `Segment` in {{Columns}}, `Amount` in {{Values}}.',
        'Compare the total for `Coffee` with the `SUMPRODUCT` formula and with `SUMIFS` on the `Category` column.',
        'Write down what is missing compared with the model (measures, context, data volume).'
      ]
    }
  },
  tasks: {
    'm15-t01': {
      title: 'A PivotTable from the model: coffee sales',
      prompt: 'Open `datasets/shop.xlsx`. Relate `Sales[ProductID]` to `Products[ProductID]` and build a PivotTable from the model: `Products[Category]` in {{Rows}}, the sum of `Sales[Amount]` in {{Values}}. Windows: Data Model (tables `Sales`, `Products`, `Customers`, relationships on `ProductID` and `CustomerID`); Mac or no model: `XLOOKUP` columns on the `Sales` sheet. What is the sales total of the `Coffee` category? Round to 1 decimal place.',
      hints: ['`Sales` has no category: you need to get it from `Products` by product code.', 'The relationship: `Sales[ProductID]` (many) → `Products[ProductID]` (one); the category goes in {{Rows}}, the sum in {{Values}}.', 'Check with a formula: `=SUMPRODUCT((XLOOKUP(Sales!E2:E201, Products!A2:A21, Products!C2:C21)="Coffee") * Sales!H2:H201)`.'],
      explain: 'A PivotTable from the model adds up `Sales[Amount]` by `Products[Category]` through the relationship; the formula does the same by hand: `XLOOKUP` pulls the category for each order, and `SUMPRODUCT` adds up the coffee orders. The total is `3476.9`. If your number differs, check the relationship key and the column types (the code is text in both tables).'
    },
    'm15-t02': {
      title: 'A relationship with customers: wholesale',
      prompt: 'Relate `Sales[CustomerID]` to `Customers[CustomerID]` (in the model or with an `XLOOKUP` column). Windows: Data Model (tables `Sales`, `Products`, `Customers`, relationships on `ProductID` and `CustomerID`); Mac or no model: `XLOOKUP` columns on the `Sales` sheet. What is the total sales (`Amount`) to customers of the `Wholesale` segment? Round to 1 decimal place.',
      hints: ['The segment is stored in `Customers`, the sums in `Sales`.', 'The "one" side is `Customers[CustomerID]` (unique), the "many" side is `Sales[CustomerID]`; the segment goes in {{Rows}}.', 'Check: `=SUMPRODUCT((XLOOKUP(Sales!D2:D201, Customers!A2:A51, Customers!E2:E51)="Wholesale") * Sales!H2:H201)`.'],
      explain: 'The filter goes from `Customers` (a dimension) to `Sales` (the facts): choose a segment and you get its orders. The total is `1898.6`. The same formula check is the first way to make sure the relationship is set up correctly.'
    },
    'm15-t03': {
      title: 'Two dimension tables: tea for retail',
      prompt: 'Build a PivotTable from the model: `Products[Category]` in {{Rows}}, `Customers[Segment]` in {{Columns}}, the sum of `Sales[Amount]` in {{Values}}. Windows: Data Model (tables `Sales`, `Products`, `Customers`, relationships on `ProductID` and `CustomerID`); Mac or no model: `XLOOKUP` columns on the `Sales` sheet. What is the sum at the intersection of the `Tea` category and the `Retail` segment? Round to 1 decimal place.',
      hints: ['You need both relationships: with products and with customers.', 'For each order we look at the product category **and** the customer segment; conditions on an order are joined with "and".', 'Check: `=SUMPRODUCT((XLOOKUP(… category …)="Tea") * (XLOOKUP(… segment …)="Retail") * Sales!H2:H201)`.'],
      explain: 'Each order is checked against two dimensions; in the PivotTable this is the `Tea` row and the `Retail` column. The sum is `863.2`. The conditions are joined by multiplication, like `AND` in `SUMIFS` with two criteria.'
    },
    'm15-t04': {
      title: 'DISTINCTCOUNT: customers of dairy products',
      prompt: 'Create a measure `Customers` = `DISTINCTCOUNT(Sales[CustomerID])` and put it in {{Values}} with `Products[Category]` in {{Rows}} (Windows). Without the model, use a formula with `UNIQUE`, `FILTER` and an `XLOOKUP` category. How many **distinct** customers bought products of the `Dairy` category? The answer is a whole number.',
      hints: ['We count customers, not orders: one customer could buy several times.', 'This is `DISTINCTCOUNT` on `CustomerID`; in worksheet formulas, filter by category, then `UNIQUE` and count the rows.', '`=ROWS(UNIQUE(FILTER(Sales!D2:D201, ___)))`, where the condition is the category from `XLOOKUP`.'],
      explain: 'The measure `DISTINCTCOUNT(Sales[CustomerID])` in the `Dairy` row counts customers in the filter context `Category = Dairy`. The worksheet formula: `FILTER` keeps the customers of dairy orders, `UNIQUE` removes repeats, `ROWS` counts. The answer is `27`. `COUNTROWS(Sales)` would give the number of orders, not customers.'
    },
    'm15-t05': {
      title: 'Instead of a relationship: an XLOOKUP column',
      prompt: 'In `A2:B7` are orders (product and amount), in `E2:F5` a product list (`ProductID` and `Category`). There are no relationships. In `C2` get the category of the product in `A2`; if the product is not in the list, the text `Unknown`. Use {{XLOOKUP}}; you can then fill the formula down (like `RELATED` in Power Pivot).',
      hints: ['You need to find the product from `A2` in the list `E2:E5` and return the value from `F2:F5`.', '`XLOOKUP(lookup_value, lookup_array, return_array, if_not_found)`.', '`=XLOOKUP(A2, E2:E5, F2:F5, "___")`'],
      explain: '`=XLOOKUP(A2, E2:E5, F2:F5, "Unknown")` takes the category by key, and the fourth argument covers an "orphan" key. This is what a model relationship does implicitly: the "many" side (orders) looks up its row on the "one" side (products). Remember that the key in the lookup list must be unique.'
    },
    'm15-t06': {
      title: 'The Total Sales measure is SUMIFS',
      prompt: 'In `A2:B9` are the category and the order amount, in `D2` the chosen category. In `F2` calculate the sales total of the chosen category, the analogue of the measure `CALCULATE([Total Sales], Products[Category] = D2)`. Use {{SUMIFS}}.',
      hints: ['This is a sum with a condition on the category.', '`SUMIFS(sum_range, criteria_range, criteria)`.', '`=SUMIFS(B2:B9, A2:A9, ___)`'],
      explain: '`=SUMIFS(B2:B9, A2:A9, D2)`. The DAX measure `CALCULATE(SUM(Sales[Amount]), Products[Category] = …)` does the same, but in the model the category lives in another table. For a category that does not exist you get `0`; an empty cell in the sum range does no harm.'
    },
    'm15-t07': {
      title: 'DIVIDE: a category share without #DIV/0!',
      prompt: 'In `A2:B9` are the category and the order amount, in `D2` the chosen category. In `F2` calculate the category\'s **share** of the total as a number rounded to 4 decimals (`0.3333`). If the total is `0`, the result is `0`, not an error (the analogue of `DIVIDE(numerator, denominator, 0)`).',
      hints: ['Share = category sum / total sum; be careful with a zero divisor.', 'The conditional sum is `SUMIFS`, the total is `SUM`; `IF` or `IFERROR` helps divide safely.', '`=IF(SUM(B2:B9)=0, 0, ROUND(SUMIFS(…) / SUM(B2:B9), 4))`'],
      explain: '`DIVIDE(a, b, 0)` in DAX replaces `IF(b=0, 0, a/b)`: with a zero or empty denominator it returns the alternative instead of an error. Here it is `IF`; `IFERROR(…, 0)` would also work, but it hides other errors too. A category that does not exist gives a share of `0`.'
    },
    'm15-t08': {
      title: 'DISTINCTCOUNT with a condition on the sheet',
      prompt: 'In `A2:B11` are the region and the customer code, in `D2` the chosen region. In `F2` calculate how many **distinct** customers there were in that region; if the region is not in the data, the result is `0`. The analogue of the measure `CALCULATE(DISTINCTCOUNT(Sales[CustomerID]), Sales[Region] = D2)`.',
      hints: ['You need to keep the customers of the region and remove repeats, then count.', '`FILTER` selects by region, `UNIQUE` removes repeats, `ROWS` counts; a region with no data gives an error, and you need to catch it.', '`=IFERROR(ROWS(UNIQUE(FILTER(B2:B11, A2:A11=___))), 0)`'],
      explain: '`=IFERROR(ROWS(UNIQUE(FILTER(B2:B11, A2:A11=D2))), 0)`. `FILTER` keeps the customer codes of the region, `UNIQUE` keeps the distinct ones, `ROWS` counts them. If the region does not exist, `FILTER` returns `#CALC!`, and `IFERROR` replaces it with `0`. In DAX `DISTINCTCOUNT` itself returns `0`/blank: there is no error there.'
    },
    'm15-t09': {
      title: 'A one-to-many relationship: which side is which',
      prompt: 'We relate `Sales[ProductID]` and `Products[ProductID]`: in `Products` each code appears once, in `Sales` many times. What is true for such a relationship?',
      options: [
        '`Products` is the "one" side, `Sales` is the "many" side; by default the filter goes from `Products` to `Sales`',
        '`Sales` is the "one" side, `Products` is the "many" side; the filter goes from `Sales` to `Products`',
        'Both sides are "one"; filters are not passed',
        'Direction does not matter: filters always go both ways equally'
      ],
      hints: ['The "one" side is the one where the key values are **unique**.', 'The dimension (the lookup list) is "one", the facts are "many".', 'You chose a category in the PivotTable: that is a filter on the dimension, and it must reach the facts.'],
      explain: '"One" is the column with unique values: `Products[ProductID]`. "Many" is `Sales[ProductID]`. By default the filter goes from "one" to "many": a category selects products, products select their orders. In the opposite direction the filter does not go by default.'
    },
    'm15-t10': {
      title: 'A measure or a calculated column',
      prompt: 'You need: (A) for each order row to calculate `Qty * Price` and use the result as a field; (B) to show in a PivotTable a sales total that is calculated differently in each report row. What should you choose?',
      options: [
        '(A) a calculated column; (B) a measure',
        '(A) a measure; (B) a calculated column',
        'In both cases a measure: models do not use columns',
        'In both cases a calculated column: measures calculate only totals'
      ],
      hints: ['A calculated column is calculated for every row of the table and stored.', 'A measure is calculated for every PivotTable group at the moment of building.', '`Qty * Price` is a property of the order row; "the total for a report row" is a property of a group.'],
      explain: 'A column is a value in every row of the table (stored in the model, and you can put it in {{Rows}}). A measure is a formula calculated for a group in the filter context of the PivotTable and not visible in the table. Totals and shares are measures; row attributes are columns. (The sum of `Qty * Price` over a group can also be obtained with a measure: `SUMX(Sales, Sales[Qty] * Sales[Price])`.)'
    },
    'm15-t11': {
      title: 'The star: what belongs to facts and what to dimensions',
      prompt: 'Select **all** the true statements about the schema of `Sales`, `Products`, `Customers`.',
      options: [
        '`Sales` is the fact table: many event rows and numbers (`Qty`, `Amount`)',
        '`Products` and `Customers` are dimension tables: lookup lists with a unique key',
        'It makes sense to take the product category from `Products`, not copy it into `Sales`',
        'The customer segment must be stored in `Sales` in every order row',
        'In a dimension the same `ProductID` may repeat many times'
      ],
      hints: ['Facts are events you count; dimensions are attributes you slice by.', 'Dimensions do not repeat the key: one row, one product/customer.', 'Duplicating attributes in the facts is exactly what the model gets rid of.'],
      explain: '`Sales` is the facts (orders with numbers), `Products` and `Customers` are dimensions with a unique key. Attributes (category, segment) are stored once in the dimension and pulled in through a relationship, not copied into every order. A repeating key in a dimension is a violation: a one-to-many relationship cannot be created.'
    },
    'm15-t12': {
      title: 'Power Pivot and Mac: what is true',
      prompt: 'Select **all** the true statements.',
      options: [
        'The Power Pivot window and the Power Pivot add-in are available only in Excel for Windows',
        'Instead of a relationship you can add to `Sales` columns with `XLOOKUP` that pull `Category` and `Segment`',
        '`RELATED` and DAX measures can be written in an ordinary worksheet cell',
        'Without a model you can combine tables in Power Query (Merge Queries)',
        'The Data Model is limited to the same 1,048,576 rows as a worksheet'
      ],
      hints: ['Think about where DAX code lives: in the model, not on the sheet.', 'Any "many → one" relationship can be reproduced with a lookup by key.', 'The model stores compressed data in the workbook, not in worksheet cells.'],
      explain: 'Power Pivot is Windows. `XLOOKUP` columns and Merge Queries give the same result without a model. `RELATED` and measures are DAX expressions: they are written in the Power Pivot window / the measure dialog, not in a cell. The model rows are not limited by the sheet limit (memory limits them), so the last statement is false.'
    }
  }
});
