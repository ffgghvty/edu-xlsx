/* EN: module 17 "Final projects and exams" - module, lessons and project tasks (without exam banks). Stage 21 translation. */
App.i18n.content('en', {
  modules: {
    'm17-final': {
      title: 'Final projects and exams',
      summary: 'Three end-to-end projects (sales report, budget, dashboard) on the shop.xlsx practice workbook, preparation for the MO-200 and MO-201 exams, and a course map for review.'
    }
  },
  lessons: {
    'l17-project-sales': {
      title: 'Project 1: sales report',
      goal: 'Build a report from raw data to a chart: a table, XLOOKUP columns, a PivotTable, a chart and a slicer.',
      body: [
        '## Why\nYou have been given an export `Sales` (200 orders) and the lookup sheets `Products` and `Customers`. You need to answer your manager: which product **categories** bring in the most, how they split between **wholesale** and **retail** customers, and what it looks like in a picture. This is an end-to-end task: you have already learned every step, now we join them into one process.',
        '## Project plan\n1. **Data into a table.** Open `datasets/shop.xlsx`, sheet `Sales`, select the data and use {{Insert > Table}} (in a table, formulas read through column names, and new rows are picked up automatically).\n2. **Pull in the lookups.** `Sales` has no category name and no customer segment. Add a `Category` column: `=XLOOKUP([@ProductID], Products!A:A, Products!C:C, "not found")` and a `Segment` column: `=XLOOKUP([@CustomerID], Customers!A:A, Customers!E:E, "not found")`. The fourth argument keeps you from getting `#N/A`.\n3. **PivotTable.** {{Insert > PivotTable}} on a new sheet: `Category` in {{Rows}}, `Segment` in {{Columns}}, `Amount` in {{Values}} (sum).\n4. **Chart.** {{Insert > PivotChart}} (type {{Clustered Column}}): the chart is tied to the PivotTable.\n5. **Slicer.** {{PivotTable Analyze > Insert Slicer}} on `Segment`: the `Wholesale` and `Retail` buttons switch both the PivotTable and the chart.\n6. **Formatting.** A chart title, data labels, number format `#,##0.0`.',
        '## How the category lookup works\nIn `Sales` an order has only a product code, while the category names live in `Products`. `XLOOKUP` takes the code and looks it up in the lookup table (more in module 8). An example on three rows (made-up numbers, not from `shop.xlsx`):\n\n```sheet\n# Products: lookup table\nProductID | Name | Category\nP03 | Tea | Drinks\nP07 | Chips | Snacks\n```\n\n```sheet\n# Sales: the Category column is filled by an XLOOKUP formula\nOrderID | ProductID | Amount | Category\n1001 | P03 | 120 | [Drinks]\n1002 | P07 | 80 | [Snacks]\n1003 | P99 | 45 | [not found]\n```\n\n**The formula step by step** (for row 1003):\n1. `[@ProductID]` - what we look for: `P99`.\n2. `Products!A:A` - where we look: the column of codes; `P99` is not in it.\n3. `Products!C:C` - what to return when found; this is where the category would come from.\n4. `"not found"` - what to show if the value is missing, instead of `#N/A`.\n\n**Why it matters at work:** the lookup table is edited in one place, and the category updates by itself in every report.',
        '## What you should get and how to check yourself\nThe total across all orders is `6344.2`. The category totals must add up to the same number: if not, some orders did not find a category (look for `"not found"`) or the data has duplicate keys. To check any cell of the PivotTable, use a `SUMIFS` formula with the same conditions.',
        '## Common mistakes\n- The PivotTable is built on a range, not a table: new rows do not get into it.\n- The PivotTable was not updated after the data changed ({{Refresh}}).\n- Lookup columns without a "not found" value: `#N/A` appears, and the PivotTable shows it as a separate category.\n- The slicer is connected to the wrong PivotTable ({{Report Connections}}).\n- Numbers stored as text in `Amount`: the PivotTable counts them as `Count`, not `Sum`.\n- A code with an extra space (`"P03 "` instead of `"P03"`): `XLOOKUP` does not find it, the `Category` column shows `"not found"`, and the PivotTable gets an extra row. Remove the spaces with `TRIM`.'
      ].join('\n\n'),
      steps: [
        'Open `datasets/shop.xlsx`, sheet `Sales`: {{Insert > Table}}, tick {{My table has headers}}.',
        'Add the `Category` and `Segment` columns with `XLOOKUP` formulas on `ProductID` and `CustomerID`.',
        'Build the PivotTable: `Category` in {{Rows}}, `Segment` in {{Columns}}, `Amount` in {{Values}}.',
        'Add a {{PivotChart}} ({{Clustered Column}}) and a slicer on `Segment`; check that the category totals add up to `6344.2`.',
        'Solve the practice tasks and compare the numbers with your PivotTable.'
      ]
    },
    'l17-project-budget': {
      title: 'Project 2: plan vs. actual budget',
      goal: 'Compare actual with plan by month, highlight the variances and fit a parameter to a target.',
      body: [
        '## Why\nA classic finance report: for every month there is a **plan** and an **actual**, and you need to show the [[variance|variance]] and see the problem months at once. Then answer a "what if" question: by how much do prices have to rise to hit the annual target?',
        '## Project plan\n1. **Skeleton.** A new sheet: `A2:A13` - the first days of the months of 2025 (`=DATE(2025, ROW()-1, 1)`), `B` - `Plan` (the constant `500` in one parameter cell, the rest refer to it), `C` - `Fact`, `D` - `Variance`.\n2. **Actual.** `=SUMIFS(Sales!H:H, Sales!B:B, ">="&A2, Sales!B:B, "<"&EDATE(A2, 1))` - the month as a half-open interval. Drag it down.\n3. **Variance.** `=C2-B2` as an amount and `=IF(B2=0, "", (C2-B2)/B2)` as a percentage - protection against division by zero.\n4. **Conditional formatting.** {{Home > Conditional Formatting > Highlight Cells Rules > Less Than}} for a simple threshold, or {{Home > Conditional Formatting > New Rule}} with the formula `=$C2<$B2` - colour the months below plan; {{Home > Conditional Formatting > Data Bars}} - visual bars.\n5. **Totals.** A totals row (`SUM`), and the number of months below plan: `=COUNTIF(D2:D13, "<0")`.\n6. **What if.** In `B1` - `Total` (the year total), in `B2` - the price increase, in `B3` - `=B1*(1+B2/100)`. {{Data > What-If Analysis > Goal Seek}}: {{Set cell}} `B3`, {{To value}} the target, {{By changing cell}} `B2`.',
        '## How to read the report\nA mini example on three months (made-up numbers, except May and February from shop.xlsx):\n\n```sheet\n# Variance = Fact - Plan: minus means "below plan"\nMonth | Plan | Fact | Variance | Var %\n2025-01-01 | 500 | 420 | [-80] | -16%\n2025-02-01 | 500 | 133 | [-367] | -73.4%\n2025-05-01 | 500 | 805.1 | [305.1] | 61%\n```\n\n**The actual formula step by step** (`SUMIFS`, module 7):\n1. `Sales!H:H` - what we sum: the column of order amounts.\n2. `Sales!B:B, ">="&A2` - the order date is not earlier than the first day of the month.\n3. `Sales!B:B, "<"&EDATE(A2, 1)` - and strictly earlier than the first day of the next month.\n4. Excel takes only the rows where both conditions hold and adds up their amounts.\n\n**Why it matters at work:** a report like this shows where the result drifted from the plan before anyone asks about it.',
        '## What you should get\nWith a plan of `500`, six months out of twelve come out below plan, the best month is May (`805.1`), the weakest is February (`133`). For a target of `7500` for the year, the price increase is about `18.2%`. Check Goal Seek with the formula `=(7500/B1-1)*100`.',
        '## Common mistakes\n- The plan is typed as a number into every row: to change it you have to edit 12 cells - move it into a parameter.\n- The month as "`<=` end of month" loses orders that have a time: if an order is recorded as `2025-01-31 15:00`, its number `45688.625` is greater than `45688` (midnight of 31 January) and it does not fall into January. Use "`<` start of the next month".\n- Dividing by a zero plan gives `#DIV/0!`.\n- A conditional formatting rule with absolute references (`$C$2<$B$2`) colours all rows the same.\n- Goal Seek replaces the formula in the changing cell with a number.'
      ].join('\n\n'),
      steps: [
        'Create a `Budget` sheet: months in `A2:A13`, plan `500` in `B`, actual `SUMIFS` in `C`, variance in `D`.',
        'Highlight the months below plan with a rule from {{Home > Conditional Formatting > New Rule}} and add {{Data Bars}} to the `Variance` column.',
        'Count the months below plan and find the largest variance.',
        'Build a price-increase model and fit the increase to the target `7500` with {{Data > What-If Analysis > Goal Seek}}.',
        'Solve the practice tasks; compare your numbers with the formula check.'
      ]
    },
    'l17-project-dashboard': {
      title: 'Project 3: dashboard',
      goal: 'Build a sheet with KPIs, a top list, filters and sparklines on dynamic arrays.',
      body: [
        '## Why\nA [[dashboard|dashboard]] is one screen on which a manager sees the main things in a minute: the key indicators ([[kpi|KPI]]), the leaders and the monthly trend. Here we use everything learned in modules 10-12: dynamic arrays, `FILTER`, `SORT`, `UNIQUE`, `GROUPBY`, plus slicers and [[sparkline|sparklines]].',
        '## Project plan\n1. **The `Dashboard` sheet.** At the top - KPI tiles: total revenue `=SUM(Sales[Amount])`, number of orders `=COUNTA(Sales[OrderID])`, average order `=AVERAGE(Sales[Amount])`.\n2. **Top 3 customers.** `=TAKE(SORTBY(Customers[CustomerID], SUMIFS(Sales[Amount], Sales[CustomerID], Customers[CustomerID]), -1), 3)` - a list; the sum of the three leaders: `=SUM(TAKE(SORT(SUMIFS(Sales[Amount], Sales[CustomerID], Customers[CustomerID]), , -1), 3))`.\n3. **Large orders of a region.** `=FILTER(Sales, (Sales[Region]="North")*(Sales[Qty]>=8), "no orders")` - a dynamic list; the number of rows is `=ROWS(…)`.\n4. **Summary by region.** `=GROUPBY(Sales[Region], Sales[Amount], SUM)` (or `UNIQUE` + `SUMIFS`) - a region → total table.\n5. **Trend.** For each region - a series of 12 monthly sums; next to it {{Insert > Sparklines > Line}} with {{High Point}} and {{Low Point}} highlighted.\n6. **Slicer.** A PivotTable and a {{PivotChart}} on the same sheet, {{PivotTable Analyze > Insert Slicer}} on `Region` and {{PivotTable Analyze > Insert Timeline}} on `Date`.\n7. **Formatting.** Turn off {{Gridlines}} ({{View}}), set one number format, align the tiles, label the charts.',
        '## How the top list works\nThe formulas in step 2 are the most complex. A mini example on four customers (made-up numbers); `SUMIFS` first calculates the sum for every customer at once as a whole list (modules 7 and 10):\n\n```sheet\n# Before: customers and their sums\nCustomerID | Sum\nC01 | 300\nC02 | 950\nC03 | 120\nC04 | 610\n```\n\n```sheet\n# After: TAKE(SORTBY(..., -1), 2), the top 2 as a list\nTop\n[C02]\n[C04]\n```\n\n**The formula step by step:**\n1. `SUMIFS(…, Customers[CustomerID])` - the sum of orders for each customer.\n2. `SORTBY(customers, sums, -1)` - customers ordered by their sums in descending order (`-1`): C02, C04, C01, C03.\n3. `TAKE(…, 3)` - the first three rows of the result (the mini example takes two for brevity: C02 and C04).\n\n**Why it matters at work:** "who are our main customers" updates with every new order, with no manual sorting.',
        '## Principles of a good dashboard\n- **One question - one block.** Do not pile everything on the sheet: KPIs first, then the trend, then the details.\n- **Formulas instead of manual copies.** Then the dashboard updates when the data does: PivotTables via {{Data > Refresh All}}, dynamic arrays by themselves.\n- **Check first, make it pretty later.** Verify every tile against a control `SUMIFS`.',
        '## Common mistakes\n- `#SPILL!`: something is in the way of the array - clear the area.\n- A PivotTable on a range, not a table: new rows are not visible.\n- The slicer is connected to only one PivotTable - connect the others through {{Report Connections}}.\n- A sparkline over empty cells - set how empty cells are shown ({{Hidden & Empty Cells}}).\n- `GROUPBY` and `TAKE` exist only in recent versions of Microsoft 365: older ones give `#NAME?`.\n- `-1` forgotten in `SORTBY`: the order is ascending, and the "top 3" turns out to be the three weakest customers.'
      ].join('\n\n'),
      steps: [
        'Create a `Dashboard` sheet, turn `Sales` and `Customers` into tables and make the KPI tiles.',
        'Build the top 3 customers with `SORT`/`TAKE` and calculate their total.',
        'Output a `FILTER` by region and quantity; count the rows with `ROWS`.',
        'Make a monthly series for the `West` region and add {{Sparklines}} with {{Low Point}} marked.',
        'Add a slicer and a timeline; check the tiles against control `SUMIFS`.'
      ]
    },
    'l17-mo200': {
      title: 'Exam MO-200: Excel Associate',
      goal: 'Understand the format of the MO-200 exam and take the practice exams in the app.',
      body: [
        '## What it is\n**MO-200** is the Microsoft exam "Microsoft Excel (Microsoft 365 Apps)" for the **Associate** level. The certificate confirms that you do everyday work in Excel confidently: worksheets and workbooks, ranges, tables, formulas and functions, charts.\n\nThe format as Microsoft describes it: the exam is taken **in real Excel**, it is a set of **projects and tasks** (do such-and-such in an open workbook), the time is about **50 minutes**, the score scale is 1-1000, and the passing score is **700**. The exact number of tasks and the content may change, so follow the exam page on learn.microsoft.com.',
        '## Exam sections\n- Manage worksheets and workbooks - sheets, workbooks, options, printing, document inspection.\n- Manage data cells and ranges - entering, formatting, filling, ranges, conditional formatting, sparklines.\n- Manage tables and table data - creating, sorting, filtering, the totals row.\n- Perform operations by using formulas and functions - references, `SUM`, `IF`, `COUNTIF`, `XLOOKUP`, text, dates.\n- Manage charts - creating, formatting, changing the type.\n\nMicrosoft updates the weight of the sections from time to time - look at the current list of skills on the exam page.',
        '## How to use the app practice exam\nThe app has an **"Exam"** mode (section `#/exam`): a bank of 30 MO-200 questions with explanations. Choose MO-200, the number of questions and the timer (50 minutes by default), and press "Start". Questions come one at a time in random order; during the exam the hints and explanations are hidden, and you can change your answers until you finish. At the end you will see a score on a 0-1000 scale (passing 700), a breakdown by section and an explanation of each question.\n\n**An honest caveat.** The real exam is practice in Excel itself, while the app questions are a multiple-choice test and short formulas. The trainer checks knowledge and readiness but does not replace hands-on work: after every wrong answer, repeat the task in Excel.',
        '## How to prepare\n1. Take the practice exam once "as is" - without hints.\n2. Go through all the mistakes by section: a weak section means the modules from the "Course map" lesson (`l17-review`).\n3. Review the paths through the [[ribbon|ribbon]]: in the exam it is important to find a command quickly.\n4. A week later, take the exam again.',
        '## Common mistakes\n- Studying only formulas: MO-200 has many tasks on sheets, printing, formats and charts.\n- Looking for a command "from memory": in Excel you need to know it on the ribbon.\n- Spending too long on one task: in the exam you can skip it and come back.'
      ].join('\n\n'),
      steps: [
        'Open the "Exam" section in the sidebar and choose MO-200.',
        'Take 20-30 questions with the timer; save formula answers with the "Submit" button.',
        'Review the result by section and write down three weak topics.',
        'Repeat these topics with the `l17-review` lesson and come back to the questions below in regular practice.'
      ]
    },
    'l17-mo201': {
      title: 'Exam MO-201: Excel Expert',
      goal: 'Understand the format of the MO-201 (Expert) exam and take the practice exams in the app.',
      body: [
        '## What it is\n**MO-201** is an **Expert**-level exam: advanced formulas, macros, PivotTables, advanced charts, workbook options. The format is the same as MO-200: **projects and tasks in real Excel**, about **50 minutes**, a 1-1000 scale, passing score **700**. People usually take MO-200 first, but formally the order is not required.',
        '## Exam sections\n- Manage workbook options and settings - protection, collaboration, calculation options, Trust Center.\n- Manage and format data - custom number formats, data validation, advanced conditional formatting.\n- Create advanced formulas and macros - `IFS`, `XLOOKUP`, `LET`, `LAMBDA`, dynamic arrays, dates, financial functions, recording and running macros.\n- Manage advanced charts and tables - PivotTables and PivotCharts, slicers, calculated fields, advanced charts.\n\nMicrosoft updates the list of skills, so check it on the exam page.',
        '## How to use the app practice exam\nThe **"Exam"** section (`#/exam`) contains a bank of 30 MO-201 questions with explanations. Formula questions are solved right on the mini-sheet. The rules are the same: random order, a timer, no hints or explanations until the end, a result on the 0-1000 scale and by section.\n\nLimitation: Power Query, the data model, Solver, VBA and similar tasks cannot be fully checked in a test - review them with the lessons and in real Excel. Some features depend on the platform (Windows/Mac): on Mac some tools are missing or are named differently.',
        '## How to prepare\n1. Make sure you hold the MO-200 level confidently (formulas, tables, charts).\n2. Take MO-201 as is, then go through the weak sections with `l17-review`.\n3. For every wrong question, repeat the action in real Excel - it is better to learn the ribbon path with your hands.\n4. Review macros and protection: some tasks are "configure macro security", "protect a range".',
        '## Common mistakes\n- Skipping the topics on protection and calculation options: they are "boring", but there are questions on them.\n- Using functions that your version of Excel does not have: the exam has its own version of the application.\n- Not reading the task to the end: you are often asked to do something in a particular way.'
      ].join('\n\n'),
      steps: [
        'In the "Exam" section choose MO-201 and start an attempt with the timer.',
        'Solve formulas on the mini-sheet, and the other questions by choosing.',
        'After the result, go through the answers by section.',
        'Review the topics where you made mistakes with `l17-review`, then take the exam again.'
      ]
    },
    'l17-review': {
      title: 'Course map: what to review before the exam',
      goal: 'Find a weak topic by exam section and return to the right lesson.',
      body: [
        '## How to use it\nAfter a practice exam you see your scores by section. Find the weak section in the table below and review the lessons of the module. The lessons are in the sidebar in the "Course" tree.',
        '## The map: section → where you learned it\n| Topic | Lessons |\n|------|-------|\n| Interface, navigation, saving, workbook options | `l00-interface`, `l00-navigation`, `l00-save` |\n| Entering and formatting data, dates as numbers, fill, paste | `l01-data-types`, `l01-number-formats`, `l01-dates`, `l01-fill-flash`, `l01-paste-special` |\n| References: relative, absolute, mixed; errors | `l02-relative`, `l02-absolute`, `l02-mixed`, `l02-errors` |\n| Basic functions: `SUM`, `AVERAGE`, `COUNT`, rounding | module 3 (`l03-*`) |\n| Logic: `IF`, `IFS`, `AND`/`OR`, `IFERROR` | module 4 (`l04-*`) |\n| Text and dates | modules 5 and 6 (`l05-*`, `l06-*`) |\n| Conditional aggregation: `SUMIFS`, `COUNTIFS`, `AVERAGEIFS` | module 7 (`l07-*`) |\n| Lookup: `XLOOKUP`, `INDEX`/`MATCH`, `VLOOKUP` | module 8 (`l08-*`) |\n| Tables, sort and filter, data validation, conditional formatting | module 9 (`l09-*`) |\n| Dynamic arrays: `FILTER`, `SORT`, `UNIQUE`, `SEQUENCE` | module 10 (`l10-*`) |\n| PivotTables, charts, sparklines | module 11 (`l11-*`) |\n| `LET`, `LAMBDA`, `MAP`, `GROUPBY` | module 12 (`l12-*`) |\n| What-if: Goal Seek, Data Table, Scenarios, Solver; finance | module 13 (`l13-*`) |\n| Power Query | module 14 (`l14-*`) |\n| Data model and Power Pivot | module 15 (`l15-*`) |\n| Macros, VBA, Office Scripts, security | module 16 (`l16-*`) |',
        '## How to lock it in\n- For a weak topic, solve the practice tasks of that module, then retake the exam after a few days.\n- The three projects (`l17-project-sales`, `l17-project-budget`, `l17-project-dashboard`) are end-to-end training: if the projects come out without hints, you are ready.\n- In the reference, look up functions and commands with search ⌘K / Ctrl+K.\n- If something does not work in real Excel, check the names with {{Tell me what you want to do}}.',
        '## Common mistakes\n- Rereading everything in order instead of the weak sections.\n- Reviewing only what you like.\n- Not coming back to the exam: "one attempt" is not enough to be sure a mistake is fixed.'
      ].join('\n\n'),
      steps: [
        'Open the result of the last exam and write down the sections scoring below 70%.',
        'Find them in the map and review the matching lessons (one module at a time).',
        'Solve the practice of those lessons and return to the exam questions in regular practice.',
        'Take the exam again and compare the scores.'
      ]
    }
  },
  tasks: {
    'm17-t01': {
      title: 'Sales report, step 1: category via XLOOKUP',
      prompt: 'Open `datasets/shop.xlsx`, sheet `Sales`. Turn the data into a table ({{Insert > Table}}) and add a `Category` column: `=XLOOKUP([@ProductID], Products!A:A, Products!C:C, "?")`. What is the sum of `Amount` for the `Coffee` category? Round to one decimal place.',
      hints: ['`Sales` has no category name - it lives on the `Products` sheet, and the link is by `ProductID`.', 'A calculated table column with `XLOOKUP` pulls the category into every order; then you can sum the `Amount` column filtered by `Category`.', 'Check: `=SUMIFS(Sales!H:H, Sales!I:I, "Coffee")` (if `Category` is column `I`) or a PivotTable with `Category` in {{Rows}}.'],
      explain: '`XLOOKUP` here pulls data by the key `ProductID` (in `Products` the key is unique, so rows are not multiplied). After that, the sum for `Coffee` is an ordinary `SUMIFS`. The grand total over all categories is `6344.2`; `Coffee` is the largest category.'
    },
    'm17-t02': {
      title: 'Sales report, step 2: PivotTable category × segment',
      prompt: 'Add one more column, `Segment`, to the `Sales` table (`XLOOKUP` on `CustomerID` in the `Customers` sheet, column `Segment`). Build a {{Insert > PivotTable}}: `Category` in {{Rows}}, `Segment` in {{Columns}}, `Amount` in {{Values}}. What number is at the intersection of `Tea` and `Wholesale`? Round to one decimal place.',
      hints: ['You need both new columns, otherwise the PivotTable has nothing to put in rows and columns.', 'Each column is a separate `XLOOKUP` from its own lookup table: product → `Products`, customer → `Customers`.', 'Check: `=SUMIFS(Sales!H:H, Sales!I:I, "Tea", Sales!J:J, "Wholesale")`, if `Category` is `I` and `Segment` is `J`.'],
      explain: 'The PivotTable groups by `Category` and `Segment` as a cross-tab. The values come from two "joined" columns, so the order is: first the `XLOOKUP` columns, then the PivotTable. The total for `Tea` among wholesale customers is `625.7`; the rest of that category is bought by retail customers.'
    },
    'm17-t03': {
      title: 'Sales report, step 3: slicer and chart',
      prompt: 'Build a {{PivotChart}} ({{Clustered Column}}) from the same PivotTable: `Category` as the axis, `Amount` in {{Values}}. Add a {{Slicer}} on `Segment` and select `Retail`. What is the value of the **tallest column**? Round to one decimal place.',
      hints: ['The slicer leaves only retail customers in the PivotTable (and on the chart).', 'The tallest column is the category with the largest retail sum. The slicer and the chart are two "covers" of one PivotTable.', 'Check: `=SUMIFS(Sales!H:H, Sales!I:I, "Coffee", Sales!J:J, "Retail")` and the same for the other categories; take the largest.'],
      explain: 'The chart and the slicer are connected to the PivotTable: change the slicer and both the numbers and the columns recalculate. The slicer keeps only the selected segment (`Retail`) in the calculation. `Coffee` stays the largest (retail gives most of its sales).'
    },
    'm17-t04': {
      title: 'Sales report as a formula: sum by category',
      prompt: '`A1:B9` hold `ProductID` and `Amount` of orders, `D1:E6` hold a lookup `ProductID` → `Category`. `G2` holds a category. In `H2` calculate the sum of `Amount` for this category **without helper columns**: the category of an order has to be found from the lookup table. A product that is not in the lookup table does not belong to any category.',
      sheetText: { G1: 'Category' },
      hints: ['For every order you need to find the category from the lookup table and compare it with `G2`.', '`XLOOKUP` can look up a whole array of values at once; the result is a column of categories. Add up `Amount` where the category matched.', '`=SUMPRODUCT(--(XLOOKUP(A2:A9, D2:D6, E2:E6, "") = ___), B2:B9)`'],
      explain: '`=SUMPRODUCT(--(XLOOKUP(A2:A9, D2:D6, E2:E6, "")=G2), B2:B9)`: `XLOOKUP` over the whole column gives the category of every order (an empty string for an unknown product, which never equals a category), the comparison gives `TRUE`/`FALSE`, `--` turns it into `1`/`0`, and `SUMPRODUCT` with a comma skips text and blanks in `Amount`. This is both a key lookup and a conditional sum in one formula.'
    },
    'm17-t05': {
      title: 'Budget, step 1: largest overrun',
      prompt: 'Budget: the planned revenue is `500` in every month of 2025. On a new sheet, `A2:A13` hold the first days of the months of 2025, `B2:B13` hold `Plan` (`500`), `C2:C13` hold `Fact` (`SUMIFS` over `Sales!Amount` and the dates: from the first day of the month to the first day of the next), and `D2:D13` hold `Variance` = `Fact` - `Plan`. What is the **largest** `Variance` (the biggest "plus" over plan)? Round to one decimal place.',
      hints: ['The actual of each month is the sum of orders dated from the start of the month to the start of the next.', '`SUMIFS` with two conditions on `Date`: `">="&A2` and `"<"&EDATE(A2,1)`; the variance is a difference, not a ratio.', 'Check: `=MAX(D2:D13)`; separately verify one month: `=SUMIFS(Sales!H:H, Sales!B:B, ">="&DATE(2025,5,1), Sales!B:B, "<"&DATE(2025,6,1))`.'],
      explain: '`Variance = Fact - Plan`: plus means revenue above plan. The month is counted as a half-open interval so that orders on the boundary are neither lost nor duplicated. The largest variance comes from the month with the highest revenue (May).'
    },
    'm17-t06': {
      title: 'Budget, step 2: how many months below plan',
      prompt: 'On the table from the previous step apply {{Home > Conditional Formatting > Highlight Cells Rules > Less Than}} to the `Fact` column (highlight if `Fact` is less than `Plan`; to compare with a neighbouring column the formula rule from {{Home > Conditional Formatting > New Rule}} is more convenient). How many months are highlighted, that is, how many months of 2025 are **below the plan of 500**? The answer is a whole number.',
      hints: ['Highlighting is a visual "filter": red cells show the months where the plan was not met.', 'A formula rule like `=C2<B2` applied to `C2:C13` compares each actual with its own plan (the row reference is relative).', 'Check: `=COUNTIF(D2:D13, "<0")` - the months with a negative variance.'],
      explain: 'Conditional formatting does not calculate anything - it colours. The counter itself is `COUNTIF(D2:D13, "<0")` over the variance. The number of months with revenue below 500 is six (February is the weakest, about `133`). If the rule is written as a formula, mixed references decide what is compared with what.'
    },
    'm17-t07': {
      title: 'Budget, step 3: Goal Seek on price growth',
      prompt: 'The model: `B1` holds `Total` = the sum of `Sales!Amount` for the year, `B2` holds the price increase in percent (`0`), `B3` holds `=B1*(1+B2/100)`. Use {{Data > What-If Analysis > Goal Seek}} to find `B2` at which `B3` becomes **7500** ({{Set cell}} `B3`, {{To value}} `7500`, {{By changing cell}} `B2`). What price increase in percent do you get? Round to 2 decimal places (for example, `15.30`).',
      hints: ['You need to find the increase at which the total reaches the target; the answer is percent, not a fraction.', 'The changing cell `B2` must be a number, and the target `B3` a formula that depends on `B2`.', 'Check without Goal Seek: `=(7500/B1-1)*100`.'],
      explain: 'Goal Seek solves the equation `B1*(1+x/100)=7500`; here it can also be solved in one line: `(7500/B1-1)*100`. The search gives an approximate value (accurate to `0.001`), and the answer is accepted with a tolerance. The Goal Seek result is a constant number: when the data changes, you have to repeat the search.'
    },
    'm17-t08': {
      title: 'Budget as a formula: total overrun',
      prompt: '`A1:C7` hold `Month`, `Plan`, `Fact` (expenses: actual above plan is an overrun). In `F2` calculate the **total overrun**: the sum of the excesses of `Fact` over `Plan` only for the months where the actual is above plan. Months with savings or equality are not included; an empty cell counts as zero.',
      hints: ['You need to add up the difference only where it is positive.', 'The condition "actual is greater than plan" gives `TRUE`/`FALSE`; multiply it by the difference inside `SUMPRODUCT`.', '`=SUMPRODUCT((C2:C7 > ___) * (C2:C7 - B2:B7))`'],
      explain: '`=SUMPRODUCT((C2:C7>B2:B7)*(C2:C7-B2:B7))` - for every month the condition (`1` or `0`) multiplies the difference, so months with savings and equality give `0`. A plain `SUM(C-B)` would "eat" the overrun with the savings: pluses and minuses cancel out. Empty cells in arithmetic are zeros.'
    },
    'm17-t09': {
      title: 'Dashboard, step 1: top 3 customers by formula',
      prompt: 'On the `Dashboard` sheet output the KPI "sum of the three largest customers": for every `CustomerID` from the `Customers` sheet calculate the sum of `Amount` from `Sales`, take the three largest and add them up (for example, `LARGE` with the array `{1,2,3}`, `SORT` and `TAKE`, or a PivotTable sorted in descending order). What is the final value? Round to one decimal place.',
      hints: ['First the sum for each customer, then pick the three largest.', '`SUMIFS` with an array of customers in the criteria returns an array of sums; `LARGE(…, {1,2,3})` takes the three largest from it (`SORT` in descending order and `TAKE` do the same).', '`=SUM(LARGE(SUMIFS(Sales!H2:H201, Sales!D2:D201, Customers!A2:A51), {1,2,3}))`'],
      explain: 'This is a "top-N" task: first the sum for each customer, then sorting and the sum of the best three. Dynamic arrays replace a helper table: the formula recalculates by itself when the data is updated.'
    },
    'm17-t10': {
      title: 'Dashboard, step 2: FILTER - large orders in the North',
      prompt: 'On the `Dashboard` sheet use a `FILTER` formula to output the list of orders of the `North` region where `Qty` is at least `8`, and then count the rows in the list (`ROWS`). How many such orders are there? The answer is a whole number.',
      hints: ['Two conditions - "AND": region and quantity.', '`FILTER(array, (condition1)*(condition2))`: the product of conditions works as "AND".', '`=ROWS(FILTER(Sales!A2:H201, (Sales!C2:C201="North")*(Sales!F2:F201>=8)))`'],
      explain: '`FILTER` picks the rows and `ROWS` counts them. For just the number, `COUNTIFS(Sales!C:C, "North", Sales!F:F, ">=8")` is enough; `FILTER` gives the list itself, which is handy to place on a dashboard and update without {{Refresh}}.'
    },
    'm17-t11': {
      title: 'Dashboard, step 3: sparkline for the West region',
      prompt: 'Build a table of `Amount` sums by month of 2025 for the `West` region (12 values). Add {{Insert > Sparklines > Line}} and turn on {{Low Point}}. What is the value marked as {{Low Point}} (the weakest month)? Round to one decimal place.',
      hints: ['A sparkline is built on 12 numbers; months without orders give `0`.', 'The lowest point of the line is the smallest of the 12 values; highlight it with the {{Low Point}} option on the Sparkline tab.', 'Check: `=MIN(B2:B13)` over the column of monthly sums for the `West` region.'],
      explain: 'A sparkline is a mini chart inside a cell; {{Low Point}} and {{High Point}} highlight the minimum and maximum of the series. The series is built on the numbers of a table, so you first need a monthly summary (`SUMIFS` with the region and month boundaries), and the chart is only a "cover".'
    },
    'm17-t12': {
      title: 'Dashboard as a formula: leader share (KPI)',
      prompt: '`A1:B9` hold `Region` and `Amount`. In `F2` output a dashboard KPI: the **share** (a number from `0` to `1`) of the leading region (the one with the largest `Amount` sum) in the grand total. The list of regions is not known in advance.',
      hints: ['You need the sum for each region, then the largest, then the share of the grand total.', '`UNIQUE` gives the list of regions, `SUMIFS` with it gives the sums, `MAX` gives the largest.', '`=MAX(SUMIFS(B2:B9, A2:A9, UNIQUE(A2:A9))) / ___(B2:B9)`'],
      explain: '`=MAX(SUMIFS(B2:B9, A2:A9, UNIQUE(A2:A9)))/SUM(B2:B9)`: `UNIQUE` + `SUMIFS` is a formula-based PivotTable, `MAX` picks the leader, and the division gives the share. If two leaders tie, the share is the same - that is what `MAX` means. `SUMIFS` skips text in `Amount`, whereas array multiplication would have given `#VALUE!`.'
    }
  }
});
