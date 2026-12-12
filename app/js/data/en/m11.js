/* EN: module 11 "PivotTables and charts" - lessons and tasks. Stage 21 translation. */
App.i18n.content('en', {
  modules: {
    'm11-pivots': {
      title: 'PivotTables and charts',
      summary: 'PivotTable: fields, Summarize Values By and Show Values As, date grouping, slicers and timeline; charts, sparklines and GETPIVOTDATA.'
    }
  },
  lessons: {
    'l11-pivot-basics': {
      title: 'The PivotTable',
      goal: 'Create a [[pivot-table|PivotTable]] from the `Sales` table, place fields in the Rows, Columns, Values and Filters areas, and refresh it after the data changes.',
      body: [
        '## Why\n`Sales` has 200 orders. You need an answer: how much did we sell in each region, and how is it spread over the months? You can do it with `SUMIFS`, but every cell of the report needs its own formula. A [[pivot-table|PivotTable]] builds such a report with the mouse in a minute.',
        '## How it works\nA PivotTable does not store your data. It **reads** the [[pivot-source|source]] (a table or a range) and builds a summary table from it. Every source column becomes a [[pivot-field|field]], and you place the fields into four areas:\n- {{Rows}} - the values of the field become report rows (for example, `Region`);\n- {{Columns}} - the values of the field become columns;\n- {{Values}} - what to calculate (for example, the sum of `Amount`);\n- {{Filters}} - a filter field above the report: show only one region or only one month.\nIn the last row and last column Excel calculates the [[grand-total|grand total]] (Grand Total) by itself.\nExample: six source rows (`Sales` has 200, but the principle is the same).\n```sheet\n# Source: Region, Product, Amount\nRegion | Product | Amount\nNorth | Tea | 100\nSouth | Tea | 80\nNorth | Coffee | 150\nSouth | Coffee | 120\nNorth | Tea | 50\nEast | Tea | 90\n```\nWe put `Region` in {{Rows}} and `Amount` in {{Values}} - Excel added up the amounts for each region: 100+150+50 = 300 for North, 80+120 = 200 for South.\n```sheet\n# PivotTable: Rows = Region, Values = Sum of Amount\nRow Labels | Sum of Amount\nEast | 90\nNorth | 300\nSouth | 200\nGrand Total | [590]\n```\nWe added `Product` to {{Columns}} - the report became a cross-tab: each region has a sum for tea and for coffee. East sold no coffee, so that cell is empty.\n```sheet\n# PivotTable: Rows = Region, Columns = Product\nSum of Amount | Column Labels | |\nRow Labels | Coffee | Tea | Grand Total\nEast | | 90 | 90\nNorth | 150 | 150 | 300\nSouth | 120 | 80 | 200\nGrand Total | 270 | 320 | [590]\n```\nAt work this is how people get "who sold how much" in a minute without a single formula.',
        '## Steps in Excel\n1. Prepare the source: headers in the first row, a unique name for every column, no empty rows or columns. It is best to turn the data into a table (`⌘T` / `Ctrl+T`, module 9) and name it `Sales`.\n2. Click any data cell and choose {{Insert > PivotTable}}. In the {{PivotTable from table or range}} dialog the source is filled in automatically (`Sales`); choose {{New Worksheet}} and {{OK}}.\n3. The {{PivotTable Fields}} pane opens on the right: the field list on top, the four areas below. Drag `Region` to {{Rows}} and `Amount` to {{Values}} - you get the sum of sales by region.\n4. Drag `Date` or `ProductID` to {{Columns}} - the report becomes a [[cross-tab|cross-tab]]. A field in {{Filters}} adds a drop-down list above the report.\n5. While the cursor is inside the PivotTable, the ribbon shows the contextual tabs {{PivotTable Analyze}} and {{Design}} (on Mac the names may differ). The {{Refresh}} button updates the report.',
        '## Updating: Refresh\nA PivotTable **does not recalculate by itself** when you edit the source. Choose {{PivotTable Analyze > Refresh}} (or right-click > {{Refresh}}). If the source is a smart table, new rows are picked up on refresh. If it is a plain range `A1:H201` and you added row 202, you also need to change the source ({{PivotTable Analyze > Change Data Source}}). That is why it is better to keep the source in a table.',
        '## Category: a helper column\n`Sales` has no product category; it lives in `Products`. For a PivotTable "sum by category", add a column to the `Sales` table, for example `Category`, with the formula `=XLOOKUP([@ProductID], Products[ProductID], Products[Category], "")`, refresh the PivotTable, and a new field appears. This is how you bring any attribute in from a reference table.\nThe formula step by step: `[@ProductID]` is the product code in the current `Sales` row; `Products[ProductID]` is where to look for it; `Products[Category]` is what to return; `""` is what to write if the code is not in the reference table (an empty cell instead of `#N/A`, so the PivotTable does not break).',
        '## Common mistakes\n- The PivotTable is empty or calculates oddly: there is an empty row in the middle of the source, or merged cells in the header.\n- Numbers are counted as `Count` instead of `Sum`: the column contains text or empty cells (text-numbers), so Excel chooses counting. Instead of 590 in Grand Total you will see 6 - the number of filled cells - and the header will say "Count of Amount". Fix the data and refresh.\n- You added rows to the source but they are not in the report: you did not click {{Refresh}}, or the source is not a table. A typical picture: North in the source is now 100+150+250 = 500, but the PivotTable still shows 300.\n- You try to type a formula or number inside the body of a PivotTable: it is redrawn on refresh. Do your calculations next to it or in the source.'
      ].join('\n\n'),
      steps: [
        'Turn the sales data into a `Sales` table (`⌘T` / `Ctrl+T`) and click any cell in it.',
        'Choose {{Insert > PivotTable}}, select {{New Worksheet}} and {{OK}}.',
        'Put `Region` in {{Rows}} and `Amount` in {{Values}}; compare the numbers with `=SUMIFS(Sales[Amount], Sales[Region], "…")`.',
        'Add `Region` to {{Filters}} and put another field in {{Columns}}; then change one amount in the source and click {{Refresh}}.'
      ]
    },
    'l11-pivot-values': {
      title: 'What to calculate: Summarize Values By and Show Values As',
      goal: 'Switch the calculation in {{Values}} (Sum, Count, Average, Max), show shares and running totals with {{Show Values As}}, and set a number format.',
      body: [
        '## Why\nThe sum by region is only the beginning. A manager also wants: how many orders per region, the average order, the largest order, and the **share of each region in total revenue**. All of this is a setting of the field in {{Values}}; no formulas needed.',
        '## Summarize Values By\nRight-click a number in {{Values}} > {{Summarize Values By}} > {{Sum}}, {{Count}}, {{Average}}, {{Max}}, {{Min}}, {{Product}}, {{Count Numbers}} and others. For `Amount` by region:\n- {{Sum}} - revenue (≈ `SUMIFS`);\n- {{Count}} - number of orders (≈ `COUNTIFS`, counts non-empty cells);\n- {{Average}} - average order (≈ `AVERAGEIFS`);\n- {{Max}} - the largest order (≈ `MAXIFS`).\nYou can put the same field in {{Values}} several times: `Amount` as {{Sum}} and `Amount` as {{Count}} side by side.',
        '## Value Field Settings\nRight-click > {{Value Field Settings}} (or click the field in the {{Values}} area > {{Value Field Settings}}). The dialog has two tabs and two more elements:\n- the {{Summarize Values By}} tab - the function;\n- the {{Show Values As}} tab - how to display the result;\n- {{Custom Name}} - rename the header, for example "Revenue";\n- the {{Number Format}} button - number format (for example, {{Number}} with a thousands separator, or {{Percentage}}). A format set here survives a refresh, while manual cell formatting does not.',
        '## Show Values As\nThe same sum, expressed differently:\n- {{% of Grand Total}} - share of the grand total: the region sum / the sum of all;\n- {{% of Column Total}} - share within its column (if there is a field in {{Columns}});\n- {{% of Row Total}} - share within its row;\n- {{Running Total In}} - a running total over the chosen field (for example, over months);\n- {{Difference From}} - the difference from the previous or a chosen item of the field (for example, from last month);\n- {{Rank Smallest to Largest}} / {{Rank Largest to Smallest}} - place in a ranking.\nWith formulas, the region share is `=SUMIFS(Sales[Amount], Sales[Region], A2) / SUM(Sales[Amount])`.\nStep by step: `SUMIFS(…)` is the sum of the region from `A2` (the numerator); `SUM(Sales[Amount])` is the sum of all rows (the denominator); the division gives the share, which you then format as {{Percentage}}.',
        '## Example\nThe `Region` field in {{Rows}}, `Amount` in {{Values}} three times: {{Sum}}, then {{Sum}} with {{Show Values As}} > {{% of Grand Total}}, then {{Count}}. Now each region row shows how much was sold, what share that is, and how many orders there were. The shares add up to 100%.\nOn the same six source rows as in the previous lesson (North: 100, 150, 50; South: 80, 120; East: 90), plus {{Average}}:\n```sheet\n# PivotTable: Rows = Region; Values = Sum, % of Grand Total, Count, Average\nRegion | Sum of Amount | % of Grand Total | Count of Amount | Average of Amount\nEast | 90 | 15.3% | 1 | 90\nNorth | 300 | 50.8% | 3 | 100\nSouth | 200 | 33.9% | 2 | 100\nGrand Total | [590] | [100.0%] | [6] | [98.3]\n```\nThe share of North: 300 / 590 = 50.8%. The average in Grand Total is 590 / 6 = 98.3: it is the average over all six rows, not the average of the three averages (100, 100, 90 would give 96.7). At work this shows both revenue and each region\'s contribution in a minute.\nRunning total: if the monthly sums are 100, 150, 120, then {{Running Total In}} over the `Month` field shows 100, 250, 370 - each row adds itself to the previous ones.',
        '## Common mistakes\n- {{Count}} is used instead of {{Sum}}: `Amount` has empty cells or text. Instead of the revenue 300 for North you see 3 - the number of orders.\n- The percentage looks "strange": check which base is chosen - {{% of Grand Total}}, {{% of Column Total}} or {{% of Row Total}}.\n- {{Running Total In}} requires choosing a **base field** (Base field) whose order the total accumulates over; the wrong field gives the wrong running total.\n- You show an average, but the grand total is the average over all source rows, not the average of the averages.'
      ].join('\n\n'),
      steps: [
        'Build a PivotTable: `Region` in {{Rows}}, `Amount` in {{Values}}.',
        'Right-click the number and choose {{Summarize Values By > Count}}, compare with `=COUNTIFS(Sales[Region], "…")`; then switch back to {{Sum}}.',
        'Add `Amount` to {{Values}} once more and in {{Value Field Settings}} > {{Show Values As}} choose {{% of Grand Total}}.',
        'Set {{Number Format}} to {{Percentage}} and {{Custom Name}} to "Share".'
      ]
    },
    'l11-pivot-group': {
      title: 'Date grouping, slicers and Timeline',
      goal: 'Group dates by months, quarters and years, group numbers by intervals, and filter the report with [[slicer|slicers]] and a [[timeline|timeline]].',
      body: [
        '## Why\n`Sales` has individual orders by date. A manager does not need 200 dates; they need revenue **by quarter**, plus handy buttons like "North only" and a slider over time.',
        '## Grouping dates\nPut the `Date` field in {{Rows}}: if Excel has not grouped the dates by itself, do it manually. Right-click a date > {{Group}}. In the dialog choose the steps: {{Months}}, {{Quarters}}, {{Years}} (you can pick several at once: years and quarters). The groups get new fields in the pane. In Microsoft 365 grouping by months is often switched on automatically when you add a date. To undo, use {{Ungroup}}.\nGrouping works only if **all** values in the column are real dates, with no text and no empty cells.\nExample: five orders in the source.\n```sheet\n# Source: Date, Amount\nDate | Amount\n2025-01-15 | 100\n2025-02-10 | 80\n2025-02-20 | 150\n2025-04-05 | 120\n2026-01-12 | 50\n```\nGrouping by {{Quarters}} and {{Years}} turns five dates into three rows: January and February fell into Q1 2025, 100+80+150 = 330.\n```sheet\n# PivotTable: Rows = Years, Quarters; Values = Sum of Amount\nRow Labels | Sum of Amount\n2025 | 450\nQtr1 | 330\nQtr2 | 120\n2026 | 50\nQtr1 | 50\nGrand Total | [500]\n```\nAt work this is how hundreds of dates become "quarter over quarter".',
        '## Grouping numbers\nOn a numeric field (for example, `Amount` in {{Rows}}) right-click > {{Group}} > set {{Starting at}}, {{Ending at}} and {{By}} (the interval step, for example 500). You get a report "how many orders in the range 0-500, 500-1000…" (with `Count` in {{Values}}). This is grouping numbers by intervals.\nOn the same five orders (amounts 100, 80, 150, 120, 50) with {{By}} 100 starting from 0 you get:\n```sheet\n# PivotTable: Rows = Amount (group, step 100); Values = Count of Amount\nRow Labels | Count of Amount\n0-99 | 2\n100-199 | 3\nGrand Total | [5]\n```\nThe first group got 80 and 50, the second got 100, 150 and 120.',
        '## Filters: Report Filter and slicers\n- **Report Filter** - a field in the {{Filters}} area: a drop-down list above the report.\n- **Slicer** - a panel with buttons. {{PivotTable Analyze > Insert Slicer}}, tick `Region`. Clicking a button filters the report; `⌘`/`Ctrl` + click selects several; the icon with a cross clears the filter. One slicer can be connected to several PivotTables: {{Report Connections}} (Windows) / in the slicer context menu.\n- **Timeline** - a slicer for dates. {{PivotTable Analyze > Insert Timeline}}, tick `Date`; drag the slider along the scale and choose {{Months}}, {{Quarters}} or {{Years}} as the level of detail. It works only with real dates.',
        '## Windows and Mac\nSlicers and Timeline exist in Excel for Mac (Microsoft 365). Differences appear in the location of ribbon buttons and in the dialog for connecting slicers to several PivotTables: on Mac the names may differ, while on Windows all items are usually available. If in doubt, search by name in {{Tell me what you want to do}} or in the search box.',
        '## Common mistakes\n- {{Group}} does not work or shows "Cannot group that selection": the date column contains text or empty cells.\n- You group months without the year: January 2025 and January 2026 merge: on the data above Jan shows 100+50 = 150 instead of two separate sums (100 for 2025 and 50 for 2026). Choose {{Months}} and {{Years}} together.\n- A slicer does not filter the second PivotTable: it is not connected through {{Report Connections}}.\n- Timeline cannot be inserted: the source has no column with real dates.'
      ].join('\n\n'),
      steps: [
        'Build a PivotTable: `Date` in {{Rows}}, `Amount` in {{Values}}.',
        'Right-click a date > {{Group}} > choose {{Months}} and {{Years}}; then try {{Quarters}}.',
        'Insert a slicer: {{PivotTable Analyze > Insert Slicer}} > `Region`. Pick a region and check the total against `=SUMIFS(Sales[Amount], Sales[Region], "…")`.',
        'Insert {{Insert Timeline}} for `Date` and limit the scale to one quarter.'
      ]
    },
    'l11-charts': {
      title: 'Charts: which one to choose and how to build it',
      goal: 'Choose a chart type for the task, insert it with {{Recommended Charts}}, adjust its elements and build a [[pivot-chart|PivotChart]].',
      body: [
        '## Why\nNumbers in a table persuade less than a picture. But a poorly chosen chart type can distort the meaning: a pie for twelve months or a line across unrelated categories misleads. The rule: **question first, type second**.\nThe type depends on the shape of the source table. One column of categories and one column of numbers - columns or a pie; dates and numbers - a line; two numeric columns per category - a scatter or a combo chart.\n```sheet\n# Chart source: categories on the left, numbers on the right\nRegion | Amount | Orders\nNorth | 300 | 3\nSouth | 200 | 2\nEast | 90 | 1\n```\nWe selected `A1:B4` and got three columns (300, 200, 90). We added `Orders` and chose {{Combo}} - revenue columns and a line of orders on the {{Secondary Axis}}, because the scales 0-300 and 0-3 are not comparable.',
        '## Which type to choose\n- {{Column}} - compare values across categories: revenue by region.\n- {{Bar}} (horizontal columns) - the same, but when category labels are long or there are many of them.\n- {{Line}} - change over time: revenue by month.\n- {{Pie}} - shares of a whole, **only 2-5 segments**, the parts add up to 100%.\n- {{Scatter}} (XY) - the relationship of two numbers: price and quantity in an order.\n- {{Combo}} - different scales: revenue columns and a line of order counts on a secondary axis ({{Secondary Axis}}).',
        '## Steps in Excel\n1. Select the data with headers (or click inside the PivotTable).\n2. {{Insert > Recommended Charts}} - Excel suggests options based on the shape of the data; the {{All Charts}} tab has the full list. Or choose the type straight on the ribbon: {{Insert > Column or Bar Chart}}, {{Line or Area Chart}}, {{Pie or Doughnut Chart}}, {{Scatter (X, Y) or Bubble Chart}}, {{Combo Chart}}.\n3. With the chart selected, open {{Chart Design}} and {{Format}}. In {{Chart Design > Add Chart Element}} you find {{Axis Titles}}, {{Chart Title}}, {{Data Labels}}, {{Legend}}, {{Gridlines}}. The {{Chart Design > Quick Layout}} button has ready-made sets.\n4. {{Chart Design > Switch Row/Column}} swaps series and categories: a chart "regions by month" turns into "months by region". {{Chart Design > Change Chart Type}} changes the type without rebuilding.',
        '## PivotChart\nA chart **on top of a PivotTable**: {{PivotTable Analyze > PivotChart}} (or {{Insert > PivotChart}}). Filter and axis fields appear right on the chart and are linked to the PivotTable: a slicer, filter or grouping changes both. A PivotChart may not support some types (for example, scatter or bubble).',
        '## Common mistakes\n- A pie chart with 10+ segments: it cannot be read. Use a sorted {{Bar}}.\n- Columns with a truncated axis (not starting at zero): the difference looks bigger than it is.\n- {{Line}} across unrelated categories (regions): a line implies order and continuity.\n- The title and axis labels are not set: a month later nobody knows what the chart shows.\n- A total series got into the selection - the "Total" column dwarfs all the others.\n```sheet\n# We selected A1:B5 with the total: the Total column (590) is almost twice as tall as the biggest region\nRegion | Amount\nNorth | 300\nSouth | 200\nEast | 90\nTotal | [590]\n```\nSelect only `A1:B4` - without the total row.'
      ].join('\n\n'),
      steps: [
        'Build a `Region` × `Amount` PivotTable and click inside it.',
        'Choose {{Insert > Recommended Charts}} and compare the suggested options; pick {{Column}}.',
        'In {{Chart Design > Add Chart Element}} add a title and {{Data Labels}}; check {{Switch Row/Column}} after adding a second field to {{Columns}}.',
        'Change the type to {{Pie}} (regions ≤ 5) and say whether it became more readable; then to {{Combo}} with the number of orders on the secondary axis.'
      ]
    },
    'l11-sparklines': {
      title: 'Sparklines: a chart in a cell',
      goal: 'Insert [[sparkline|sparklines]] of type Line, Column and Win/Loss, mark the maximum and minimum, and align the axes.',
      body: [
        '## Why\nYou have 20 product rows and 12 months of sales. A separate chart for each product is overkill. A **sparkline** is a tiny chart inside a single cell: you see the trend of the row without spending space.',
        '## Types\n- {{Line}} - a trend line over a series of values;\n- {{Column}} - tiny columns;\n- {{Win/Loss}} - only the sign of the value: up for positive, down for negative (zeros are blank). Good for "went up / went down".\nExample: two products, four months; {{Line}} sparklines sit in `F2:F3`, the {{Data Range}} is `B2:E3`.\n```sheet\n# Data and a place for sparklines (column F holds small lines)\nProduct | Jan | Feb | Mar | Apr | Sparkline\nTea | 10 | 12 | 11 | 14 | [line]\nCoffee | 100 | 120 | 90 | 140 | [line]\n```\nTea grows from 10 to 14, Coffee from 100 to 140. With separate axes both lines look equally "wild" (up-down-up), although Coffee is ten times larger. At work this is how you collapse a table of dozens of rows into a clear column of trends.',
        '## Steps in Excel\n1. Select the cell (or a column of cells) where the sparklines should be, for example `N2:N21`.\n2. {{Insert > Sparklines > Line}} (or {{Column}}, {{Win/Loss}}).\n3. In the {{Create Sparklines}} dialog specify the {{Data Range}} - for example `B2:M21` - and the {{Location Range}}. Excel creates one sparkline per row.\n4. On the contextual {{Sparkline}} tab (on Mac it may be named differently) tick {{High Point}}, {{Low Point}}, {{First Point}}, {{Last Point}}, {{Negative Points}}, {{Markers}} - the points are highlighted with color.\n5. {{Axis}} controls the scale: by default each cell has **its own** axis (each sparkline is "stretched" to its own range). To compare rows with each other, set the same value in {{Vertical Axis Minimum Value}} and {{Vertical Axis Maximum Value}} - {{Same for All Sparklines}}.',
        '## Features\n- A sparkline is **not an object** but a cell decoration: you can type text in the cell and it sits under the line.\n- The size is set by the width and height of the cell.\n- Empty and hidden data: {{Hidden & Empty Cells}} decides whether to show gaps; by default hidden rows/columns are not drawn.\n- Sparklines can be dragged with autofill - they are grouped, and settings change for the whole group at once.',
        '## Common mistakes\n- Rows are compared by eye with different axes: each cell is scaled to itself by default, so the Tea series "10-14" looks as wild as Coffee "90-140". Align the axes: with a common minimum of 0 and maximum of 140 the Tea line becomes noticeably lower.\n- You chose a {{Location Range}} of a different shape than the {{Data Range}}: the dialog shows an error - the number of rows/columns must match.\n- You expected "Win/Loss" on positive data: all columns will point up. For the difference from a plan, calculate the difference first.\n- A sparkline in a cell with no width: the column is too narrow.'
      ].join('\n\n'),
      steps: [
        'Enter the sales: names in `A2:A5`, six months of values in `B2:G5`.',
        'Select `H2:H5` and insert {{Insert > Sparklines > Line}} with {{Data Range}} `B2:G5`.',
        'Tick {{High Point}} and {{Low Point}}; compare how the rows look, then set the same axis limits.',
        'Change the type to {{Column}}, then to {{Win/Loss}} and see how they differ.'
      ]
    },
    'l11-getpivotdata': {
      title: 'GETPIVOTDATA: a value from a PivotTable',
      goal: 'Understand where `GETPIVOTDATA` comes from, read its syntax, take numbers from a PivotTable with a formula, and see how a PivotTable differs from formulas.',
      body: [
        '## Why\nYou clicked a PivotTable cell while typing a formula in the neighboring cell - and got not `=B5` but a long `=GETPIVOTDATA("Amount", $A$3, "Region", "North")`. This is not a bug: Excel suggested a function that finds the number in the PivotTable **by meaning** (field and item), not by address. If the PivotTable is rearranged, the address `B5` points to something else, but `GETPIVOTDATA` stays correct.',
        '## Syntax\n```excel\n=GETPIVOTDATA("Amount", $A$3)\n=GETPIVOTDATA("Amount", $A$3, "Region", "North")\n=GETPIVOTDATA("Amount", $A$3, "Region", "North", "Years", 2025)\n```\n`GETPIVOTDATA(data_field, pivot_table, [field1, item1], …)`: `data_field` is the name of the field in {{Values}} in quotes (as in the header: both `"Amount"` and `"Sum of Amount"` work); `pivot_table` is any cell of the PivotTable; then come "field, item" pairs. Without pairs you get the grand total. If the requested value is not in the report right now (the field is collapsed, the item is filtered out), the result is `#REF!`.\nExample: the PivotTable starts at `A3`, the formulas are in column D.\n```sheet\n# PivotTable in A3:B7; GETPIVOTDATA formulas on the right\nReport for 2025 | | |\nSource: Sales | | |\nRow Labels | Sum of Amount | | [=GETPIVOTDATA("Amount", $A$3)]\nEast | 90 | | [=GETPIVOTDATA("Amount", $A$3, "Region", "North")]\nNorth | 300 | | [=GETPIVOTDATA("Amount", $A$3, "Region", "Mars")]\nSouth | 200 | |\nGrand Total | 590 | |\n```\nThe first formula returns 590 (the grand total), the second 300 (North), the third `#REF!`: there is no region Mars in the report. If North moves to a different row, the second formula still finds 300.',
        '## Where it comes from\nWhen you type `=` in a cell and click a PivotTable cell with the mouse, Excel inserts `GETPIVOTDATA`. You can switch this off: {{PivotTable Analyze > Options > Generate GetPivotData}} (a checkbox; on the ribbon it is the drop-down next to {{Options}}) - then a click gives an ordinary reference `=B5`. On Mac the path may differ (see the note).',
        '## Why you need it\n- The reference does not "drift" when rows are added to the report or a group is expanded.\n- The formula is readable: you can see that the field `Amount` is taken for the region `North`.\n- It suits PivotTable reports where management wants to see a number in a nice form that takes its values from the PivotTable.\nWhen you need a simple reference, switch generation off or type the address by hand.',
        '## What `GETPIVOTDATA` cannot do\nIt takes only what is **visible** in the report right now. It is not a "query to the source". If you need to calculate from the data independently of the PivotTable, use `SUMIFS`: `=SUMIFS(Sales[Amount], Sales[Region], "North")`. `GETPIVOTDATA` is not implemented in the app mini-sheet (there are no PivotTables there), but `SUMIFS` and `UNIQUE` let you build the same thing with formulas.',
        '## Common mistakes\n- `#REF!`: the field or item is not shown in the PivotTable (filtered by a slicer, collapsed, renamed). Check the exact name (case does not matter).\n- The header of the sum field says "Sum of Amount": in the formula `"Amount"` is enough, but if you renamed it via {{Custom Name}}, write the new name.\n- You dragged the formula down while the field is hard-coded in quotes: instead of a literal use a reference to a cell with the name: `=GETPIVOTDATA("Amount", $A$3, "Region", A10)`.\n- You need an independent number but took it from the PivotTable: it will change after a slicer filter. Use `SUMIFS`.'
      ].join('\n\n'),
      steps: [
        'Build a `Region` × `Amount` PivotTable (default {{Sum}}) at `A3`.',
        'In an empty cell type `=` and click a region sum - look at which `GETPIVOTDATA` appears.',
        'Replace the region literal with a reference to a cell with the word and check that the value changes.',
        'Switch off {{Generate GetPivotData}}, repeat the click and compare with an ordinary reference.'
      ]
    }
  },
  tasks: {
    'm11-t01': {
      title: 'PivotTable: sum by region',
      prompt: 'Open `datasets/shop.xlsx`, sheet `Sales`. Select any data cell and create a {{Insert > PivotTable}} on a new sheet: `Region` in {{Rows}}, `Amount` in {{Values}}. What is the `Amount` sum for the `North` region? Round to one decimal place.',
      hints: ['You need a PivotTable where each row is one region.', 'Drag the `Region` field to Rows and `Amount` to Values; by default for numbers this is `Sum of Amount`.', 'Check with a formula: `=SUMIFS(Sales!H:H, Sales!C:C, "North")` - the PivotTable calculates the same thing.'],
      explain: 'The `North` row in the PivotTable equals `SUMIFS(Amount, Region, "North")`. The field in Rows defines the groups, the field in Values defines the aggregate. The grand total across all regions is `6344.2`.'
    },
    'm11-t02': {
      title: 'Number of orders in March',
      prompt: 'In a PivotTable on `Sales` put `Date` in {{Rows}} (if needed {{Group}} by {{Months}}) and `OrderID` in {{Values}} with the {{Count}} function. How many orders were placed in **March 2025**? The answer is a whole number.',
      hints: ['Dates must be grouped by months - otherwise the PivotTable has a row for every day.', 'Right-click the date in the PivotTable > Group > Months. For `OrderID` choose Summarize Values By > Count (numbers are summed by default!).', 'Check: `=COUNTIFS(Sales!B:B, ">="&DATE(2025,3,1), Sales!B:B, "<"&DATE(2025,4,1))`.'],
      explain: 'Counting is done by the `Count` function, not `Sum of OrderID` - the sum of order numbers is meaningless. Newer versions of Excel group dates in a PivotTable automatically; if the months are missing, group manually. A month is a half-open interval: from March 1 inclusive to April 1.'
    },
    'm11-t03': {
      title: 'Average order in the East region',
      prompt: 'In a PivotTable on `Sales` (`Region` in {{Rows}}) put `Amount` in {{Values}} and change the function to {{Average}} via {{Value Field Settings}}. What is the average `Amount` of an order in the `East` region? Round to two decimal places.',
      hints: ['By default a PivotTable sums; you need to change the aggregate.', 'Right-click the field in Values > Summarize Values By > Average (or Value Field Settings).', 'Check: `=AVERAGEIFS(Sales!H:H, Sales!C:C, "East")`.'],
      explain: '`Average of Amount` calculates the average over the region orders, not the average of the region sums. It is the average inside each region. Empty cells do not take part in the calculation.'
    },
    'm11-t04': {
      title: 'Largest order in the West region',
      prompt: 'In a PivotTable on `Sales` (`Region` in {{Rows}}) put `Amount` in {{Values}} with the {{Max}} function. What is the largest order in the `West` region? Round to one decimal place.',
      hints: ['You need not a total but the largest value inside the group.', 'Summarize Values By > Max.', 'Check: `=MAXIFS(Sales!H:H, Sales!C:C, "West")`.'],
      explain: '`Max of Amount` is the maximum for each region. The formula equivalent is `MAXIFS`. The sum and the maximum would match only for a region with a single order.'
    },
    'm11-t05': {
      title: 'Share of East in the grand total',
      prompt: 'In a PivotTable on `Sales` (`Region` in {{Rows}}, `Amount` in {{Values}}) open {{Show Values As}} and choose {{% of Grand Total}}. What percentage does the `East` region have? The answer is a number in percent (not a fraction); round to two decimals and enter it without the % sign, for example `12.34`.',
      hints: ['The region share = its sum / the grand total.', 'Value Field Settings > Show Values As > % of Grand Total (on Mac - right-click the value > Show Values As).', 'Check: `=SUMIFS(Sales!H:H, Sales!C:C, "East") / SUM(Sales!H2:H201)`, multiply by `100`.'],
      explain: 'Show Values As does not change the data - only the display: instead of the sum it shows its share of the grand total. For the four regions the percentages add up to `100%`. Each share is the region sum divided by the grand total.'
    },
    'm11-t06': {
      title: 'Running Total to the end of March',
      prompt: 'In a PivotTable on `Sales` put `Date` in {{Rows}} (grouping by {{Months}}) and `Amount` in {{Values}}. Open {{Show Values As}} > {{Running Total In}} (base field - `Date` / `Months`). What value is in the **March** row? Round to one decimal place.',
      hints: ['A running total is the sum of all months from January to the current one inclusive.', 'Show Values As > Running Total In; the base field is months.', 'Check: `=SUMIFS(Sales!H:H, Sales!B:B, "<"&DATE(2025,4,1))`.'],
      explain: 'The Running Total at March = January + February + March. This is a cumulative total. The value depends on the row order - do not sort months by sum, or the accumulation loses its meaning.'
    },
    'm11-t07': {
      title: 'Slicer for West and Timeline for the third quarter',
      prompt: 'In a PivotTable on `Sales` (`Amount` in {{Values}}) add a {{Slicer}} for `Region` - choose `West` - and a {{Timeline}} for `Date` at the {{Quarters}} level - choose **the third quarter of 2025** (July-September). What `Amount` sum is shown? Round to one decimal place.',
      hints: ['A slicer and a timeline work as two "AND" conditions.', 'PivotTable Analyze > Insert Slicer (Region) and Insert Timeline (Date); change the Timeline level to Quarters. On Mac the tab and buttons may be named differently.', 'Check: `=SUMIFS(Sales!H:H, Sales!C:C, "West", Sales!B:B, ">="&DATE(2025,7,1), Sales!B:B, "<"&DATE(2025,10,1))`.'],
      explain: 'A slicer and a Timeline are filters with buttons: both conditions apply at once, so only rows of the `West` region for the chosen period are counted. Because of the half-open interval, October 1 does not fall into the quarter.'
    },
    'm11-t08': {
      title: 'The tallest column of a chart by month',
      prompt: 'Build a {{PivotChart}} (a {{Clustered Column}} chart): `Date` grouped by {{Months}}, `Amount` as {{Values}}. What is the value of **the tallest column** (the month with the largest sum)? Round to one decimal place.',
      hints: ['You need the sum for each of the twelve months; we look for the largest.', 'PivotTable by months > Insert PivotChart > Clustered Column; the values are visible in the PivotTable (or turn on Data Labels).', 'Check: `=MAX(SUMIFS(…))` over the twelve months; in the PivotTable just find the maximum.'],
      explain: 'The chart columns are the same numbers as in the PivotTable by months; a PivotChart is always tied to its PivotTable and changes with it. The tallest column is the month with the highest revenue (May); February is the lowest.'
    },
    'm11-t09': {
      title: 'A mini PivotTable with a formula: UNIQUE + SUMIFS',
      prompt: '`A1:B9` holds `Region`, `Amount`. In `F2` output, with **one formula**, a column of `Amount` sums for each region - one number per unique region, in the order of first appearance in the data. No dragging is needed.',
      hints: ['You need a list of regions without repeats and a sum for each.', '`UNIQUE` returns the regions; if you pass it to `SUMIFS` as the criterion, the sums spill across all groups.', '`=SUMIFS(B2:B9, A2:A9, ___(A2:A9))`'],
      explain: '`=SUMIFS(B2:B9, A2:A9, UNIQUE(A2:A9))` is a PivotTable built with formulas: `UNIQUE` gives the groups, `SUMIFS` gives the aggregate for each. The result is the sum for each region. Unlike a PivotTable, it recalculates by itself, with no Refresh. `SUMIFS` skips text in `Amount`, while multiplying `(…)*B2:B9` on text gives `#VALUE!` - so `SUMIFS` is more reliable for conditional sums.'
    },
    'm11-t10': {
      title: 'Orders in a month: a date range',
      prompt: '`A1:B12` holds `Date` and `Amount` (dates are serial numbers for 2024-2025). `E2` holds the date of the **first day of a month**. In `F2` count the number of orders **in that month of that year**. Do not use the `MONTH` function - solve it with interval boundaries (the first day of this and of the next month).',
      sheetText: { E1: 'Month from' },
      hints: ['You need an interval: from the first day of the month to the first day of the next.', '`COUNTIFS` with two conditions on one date range; the end of the month is `EDATE(E2, 1)`.', '`=COUNTIFS(A2:A12, ">="&E2, A2:A12, "<"&___(E2, 1))`'],
      explain: 'A month as a half-open interval `>= start` and `< start of next` works for any year and does not depend on the time of day. Date grouping in a PivotTable does the same thing - by months and years together.'
    },
    'm11-t11': {
      title: '% of grand total with a formula',
      prompt: '`A1:B9` holds `Region`, `Amount`. `E2` names a region. In `F2` calculate the **share** (a number from `0` to `1`, not percent) of this region sum in the total `Amount`.',
      sheetText: { E1: 'Region' },
      hints: ['The share = the region sum / the sum of all.', '`SUMIFS` for the region, `SUM` for the grand total.', '`=SUMIFS(B2:B9, A2:A9, E2) / ___(B2:B9)`'],
      explain: 'This is what Show Values As > % of Grand Total does: the numerator is the group aggregate, the denominator is the grand total. For a region with no data you get `0`. Use `SUMIFS`/`SUM`: they skip text in `Amount`, while multiplying arrays on text gives `#VALUE!`.'
    },
    'm11-t12': {
      title: 'Cross-tab: region × quarter',
      prompt: '`A1:C13` holds `Region`, `Quarter`, `Amount`. The regions are in `E2:E3`, the quarters in `F1:G1`. With one formula in `F2`, filled across `F2:G3`, build a cross-tab of sums (Rows × Columns). You need mixed references: lock the region by column, the quarter by row.',
      hints: ['Each cell is a sum with two conditions: the region from the row and the quarter from the column.', '`SUMIFS` with two pairs of conditions; the region is `$E2`, the quarter is `F$1`.', '`=SUMIFS($C$2:$C$13, $A$2:$A$13, $E2, $B$2:$B$13, ___)`'],
      explain: 'Rows × Columns of a PivotTable is a `SUMIFS` with two conditions where the headers are taken through mixed references. That is why Excel also has the reverse - GETPIVOTDATA pulls such a number out of a finished PivotTable.'
    },
    'm11-t13': {
      title: 'Which chart to choose',
      prompt: 'You need to show how revenue changed by month over a year. Which chart type suits best?',
      options: ['Line or Column by month', 'Pie - one slice per month', 'Scatter with months on both axes', 'Any: the chart type does not affect perception'],
      hints: ['Time goes in order, and the dynamics matter.', 'A pie shows shares of a whole, not change over time.', 'A line and columns show the order of values along the time axis.'],
      explain: 'Dynamics over time are shown by a line or columns. A pie is only for shares of a whole and not for 12 slices. Scatter is for the relationship of two numeric quantities. Choosing a type means choosing the question the chart answers.'
    },
    'm11-t14': {
      title: 'Which field goes where',
      prompt: 'You need a PivotTable: regions in rows, years in columns, the sum of `Amount` in the cells. How do you place the fields?',
      options: ['`Region` - Rows, `Year` - Columns, `Amount` - Values', '`Region` - Values, `Year` - Rows, `Amount` - Columns', '`Region` - Filters, `Year` - Values, `Amount` - Rows', '`Region` - Columns, `Year` - Rows, `Amount` - Filters'],
      hints: ['Rows are labels on the left, Columns are labels on top.', 'Values is what we calculate; a numeric field almost always goes here.', 'Filters is a selection condition; it does not add rows or columns.'],
      explain: 'Rows and Columns are groupings (a cross-tab), Values is the aggregate, Filters is the selection. For example, Region in Rows and Year in Columns give the sum for each "region - year" pair, with the years laid out horizontally.'
    },
    'm11-t15': {
      title: 'What Show Values As does',
      prompt: 'Select **all** true statements about {{Show Values As}} in a PivotTable.',
      options: ['It changes only the display: the source data does not change', '{{% of Grand Total}} shows the share of a value in the grand total', '{{Running Total In}} accumulates values over the base field', 'It replaces the `Sum` function with `Average`', 'The values on the source sheet also turn into percentages'],
      hints: ['Changing the aggregate is done elsewhere - in Summarize Values By.', 'Show Values As is a way of showing, not a way of calculating.', 'A PivotTable never changes the source data.'],
      explain: 'Show Values As recalculates what is already calculated: shares, running totals, difference from another value. The aggregate (`Sum`, `Average`) is changed in Summarize Values By, and the source stays as it was.'
    },
    'm11-t16': {
      title: 'Region share: what the formula returns',
      prompt: '`A1:B7` holds `Region`, `Amount`. What does the formula below return? Enter a number (a fraction, not percent).',
      hints: ['First the sum for `East`, then the sum of all.', '`East`: `30 + 90`; total: `100 + 30 + 120 + 90 + 60 + 0`.', 'Divide the numerator by the denominator.'],
      explain: '`East` = `120`, total `400`, `120 / 400 = 0.3` - in a PivotTable this is `30%` in the % of Grand Total mode.'
    }
  }
});
