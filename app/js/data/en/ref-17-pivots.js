/* EN: reference "PivotTables & charts" (data/reference/17-pivots.js, category pivots). Stage 22 translation. */
App.i18n.content('en', {
  categories: { pivots: { title: 'PivotTables and charts', description: 'PivotTable, Show Values As, grouping, slicers and Timeline, charts, sparklines, GETPIVOTDATA.' } },
  entries: {
    getpivotdata: {
      title: 'GETPIVOTDATA',
      summary: 'Returns a value from a PivotTable by field and item names rather than by cell address.',
      args: [
        { desc: 'The name of a field from the {{Values}} area, in quotes, for example `"Amount"`.' },
        { desc: 'Any cell of the PivotTable (usually its top-left corner).' },
        { desc: 'Pairs of "field, item": which row/column of the report to take the value from. With no pairs, you get the grand total.' }
      ],
      returns: 'A number (or text) from the PivotTable; `#REF!` if the report does not currently contain such a value.',
      description: 'Excel inserts this function by itself when, while typing a formula, you click a PivotTable cell. It finds a value by meaning (field and item), so it does not break when the report is rearranged. To turn off the automatic insertion: {{PivotTable Analyze > Options > Generate GetPivotData}}. The function reads only what is visible in the report right now.',
      examples: [
        { explain: 'The grand total of the `Amount` field from the PivotTable that starts at `A3`.' },
        { explain: 'The sum of `Amount` for the `North` region.' }
      ],
      notes: [
        'It is not implemented in the app engine: the mini sheet has no PivotTables. `SUMIFS` over the source gives the same result.',
        'If the field or item is hidden by a slicer or collapsed, the result is `#REF!`.',
        'Instead of a literal in a pair, a cell reference is handier: `=GETPIVOTDATA("Amount", $A$3, "Region", A10)`.'
      ],
      keywords: ['pivot', 'get pivot data', 'getpivotdata', 'pivot table value']
    },
    'pv-pivot-table': {
      title: 'PivotTable',
      summary: 'Builds a summary report from a table: rows, columns, values and filters are arranged with the mouse.',
      description: 'Click inside the data and choose {{Insert > PivotTable}}; the source is a table or a range, the result goes to a {{New Worksheet}} or an existing sheet. In the {{PivotTable Fields}} pane, drag fields into the {{Rows}}, {{Columns}}, {{Values}} and {{Filters}} areas. The {{PivotTable Analyze}} and {{Design}} tabs are visible while a PivotTable cell is selected. {{Refresh}} updates the report after the source is edited; {{Change Data Source}} changes the range.',
      notes: ['A PivotTable does not recalculate by itself: after editing the data, click {{Refresh}}.', 'Keep the source in a table: new rows are picked up automatically.', 'The field you need is not in the data (for example, a category)? Add a helper column to the source.', 'Numbers stored as text in `Amount` give `Count` instead of `Sum`.'],
      keywords: ['pivot table', 'pivottable', 'pivot', 'summary report', 'rows', 'columns', 'values', 'filters', 'refresh'],
      mac: 'Insert > PivotTable; the PivotTable Fields pane; ribbon tabs may be named differently', win: 'Insert > PivotTable; the PivotTable Analyze and Design tabs'
    },
    'pv-show-values-as': {
      title: 'Show Values As',
      summary: 'Changes how a number is shown in a PivotTable: share of the total, running total, difference, rank.',
      description: 'Right-click a number in {{Values}} → {{Show Values As}} or {{Value Field Settings > Show Values As}}. Options: {{% of Grand Total}}, {{% of Column Total}}, {{% of Row Total}}, {{Running Total In}}, {{Difference From}}, {{% Difference From}}, {{Rank Smallest to Largest}}, {{Rank Largest to Smallest}}. {{Summarize Values By}} in the same settings changes the function: {{Sum}}, {{Count}}, {{Average}}, {{Max}}, {{Min}}. {{Number Format}} sets the number format.',
      notes: ['{{Running Total In}} and {{Difference From}} require you to choose a base field.', 'The same field can be placed in {{Values}} several times with different settings.', 'With {{Average}}, the grand total is the average over all source rows, not an average of averages.'],
      keywords: ['show values as', 'share', '% of grand total', 'percent of total', 'running total', 'difference from', 'summarize values by', 'value field settings']
    },
    'pv-group': {
      title: 'Group in a PivotTable',
      summary: 'Combines dates into months, quarters and years, and numbers into intervals.',
      description: 'Right-click a value in {{Rows}} or {{Columns}} → {{Group}}. For dates choose {{Months}}, {{Quarters}}, {{Years}} (several at once are allowed); for numbers set {{Starting at}}, {{Ending at}}, {{By}}. {{Ungroup}} undoes the grouping. It works only if every value in the column is a real date or number, with no text and no blank cells.',
      notes: ['Months without a year merge the same months of different years: choose {{Months}} and {{Years}} together.', 'The error "Cannot group that selection" is a sign of text or blanks in the column.', 'In Microsoft 365, dates are sometimes grouped automatically when you add them to the report.'],
      keywords: ['group', 'grouping', 'months', 'quarters', 'years', 'ungroup', 'intervals', 'bins']
    },
    'pv-slicer': {
      title: 'Slicer',
      summary: 'A panel of buttons for quickly filtering a PivotTable by the values of a field.',
      description: '{{PivotTable Analyze > Insert Slicer}} → tick the fields. Clicking a button filters the report, `⌘`/`Ctrl` + click selects several, and the icon with a cross clears the filter. One slicer can be connected to several PivotTables through {{Report Connections}}.',
      notes: ['Slicers exist in Excel for Mac too (Microsoft 365); button labels and connecting to several PivotTables may differ.', 'A slicer also works with tables ({{Table Design > Insert Slicer}}).'],
      keywords: ['slicer', 'filter', 'filter buttons', 'report connections'],
      mac: 'Insert Slicer on the PivotTable Analyze ribbon; connecting to several PivotTables is in the slicer context menu', win: 'PivotTable Analyze > Insert Slicer; Report Connections'
    },
    'pv-timeline': {
      title: 'Timeline',
      summary: 'A slicer for dates: a time slider with a choice of months, quarters or years.',
      description: '{{PivotTable Analyze > Insert Timeline}} → a date field. Drag the slider along the scale; the level of detail is {{Months}}, {{Quarters}}, {{Years}}. It works only with real dates: a Timeline will not accept text in place of a date.',
      notes: ['It also suits several PivotTables on one source, through {{Report Connections}}.', 'If the field is not offered, check the type of the values in the column.'],
      keywords: ['timeline', 'date slicer', 'time slider', 'slider']
    },
    'pv-pivot-chart': {
      title: 'PivotChart',
      summary: 'A chart on top of a PivotTable: filters, slicers and grouping change both at once.',
      description: '{{PivotTable Analyze > PivotChart}} or {{Insert > PivotChart}}. The axis and filter fields on the chart are linked to the PivotTable. The type is {{Chart Design > Change Chart Type}}; not all types are available (for example, scatter and bubble are not supported).',
      notes: ['When you change the PivotTable, you change the chart too.', 'If you delete the PivotTable, the chart becomes an ordinary one with fixed data.', 'For a one-off picture with no link, use an ordinary chart.'],
      keywords: ['pivot chart', 'pivotchart', 'chart from pivot table']
    },
    'pv-chart-types': {
      title: 'Choosing a chart type',
      summary: 'Which chart type suits which task.',
      description: '{{Column}} compares categories; {{Bar}} does the same with long labels; {{Line}} shows change over time; {{Pie}} shows parts of a whole (2–5 segments); {{Scatter}} shows the relationship of two numbers; {{Combo}} handles different scales on two axes ({{Secondary Axis}}). Elements: {{Chart Design > Add Chart Element}} ({{Chart Title}}, {{Axis Titles}}, {{Data Labels}}, {{Legend}}); {{Switch Row/Column}} swaps series and categories.',
      notes: ['A pie chart with 10+ segments is unreadable; use {{Bar}}.', 'Start the value axis at zero for column charts.', 'A line implies order: do not connect unrelated categories.'],
      keywords: ['chart type', 'column', 'bar', 'line', 'pie', 'scatter', 'combo', 'which chart to choose', 'chart design', 'switch row/column']
    },
    'pv-recommended-charts': {
      title: 'Recommended Charts',
      summary: 'Excel suggests chart options based on the shape of the selected data.',
      description: 'Select the data with headers → {{Insert > Recommended Charts}}. On the left is a list of options, on the right a preview; the {{All Charts}} tab shows every type. Confirm with {{OK}}: the chart appears on the sheet, and the {{Chart Design}} tab lets you refine it.',
      notes: ['A recommendation is a starting point, not the truth: check that the type fits your question.', 'Do not include the totals row in the selection.', 'For a PivotTable, a {{PivotChart}} is chosen.'],
      keywords: ['recommended charts', 'all charts', 'insert chart']
    },
    'pv-sparklines': {
      title: 'Sparklines',
      summary: 'Tiny charts inside a cell: Line, Column and Win/Loss.',
      description: 'Select cells → {{Insert > Sparklines}} → {{Line}}, {{Column}} or {{Win/Loss}}. In {{Create Sparklines}} set the {{Data Range}} and the {{Location Range}}. On the {{Sparkline}} tab tick {{High Point}}, {{Low Point}}, {{Markers}} and so on. {{Axis}} sets a common scale ({{Same for All Sparklines}}); otherwise each cell has its own scale.',
      notes: ['A sparkline is formatting of a cell, not an object: the cell can also hold a number.', 'Without a common axis, sparklines of different rows cannot be compared by height.', 'Hidden rows and columns are not drawn by default: see {{Hidden & Empty Cells}}.'],
      keywords: ['sparkline', 'mini chart', 'win/loss', 'chart in a cell']
    }
  }
});
