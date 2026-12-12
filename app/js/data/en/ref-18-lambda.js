/* EN: reference "LET, LAMBDA and advanced formulas" (data/reference/18-lambda.js, category lambda). Stage 22 translation. */
App.i18n.content('en', {
  categories: {
    lambda: {
      title: 'LET, LAMBDA and advanced formulas',
      description: 'LET, LAMBDA, the helper functions MAP, REDUCE, SCAN, BYROW, BYCOL, MAKEARRAY, GROUPBY and PIVOTBY; Name Manager, Evaluate Formula, F9 and Trace Precedents.'
    }
  },
  entries: {
    let: {
      title: 'LET', summary: 'Assigns names to calculation results inside a formula.',
      args: [
        { desc: 'The first name; it must start with a letter and must not look like a cell reference.' },
        { desc: 'The value the name receives.' },
        { desc: 'The final calculation or the next name.' }
      ],
      returns: 'The result of the last argument, the calculation.',
      description: 'The arguments come in "name, value" pairs, and the last one is the calculation in which the names are available. A value is calculated once. A name is visible only in the following pairs and in the final calculation. An inner name overrides an outer one. A value can be a range (the reference is kept) or an array.',
      examples: [
        { explain: 'The name `x` equals 5; the result is `x*2`.' },
        { explain: 'Two "name, value" pairs; the result is the product.' },
        { explain: 'The name holds a range; the sum is 6, multiplied by 2.' },
        { explain: 'Inside the nested `LET`, `x` is 2; outside it is 1.' }
      ],
      notes: ['An even number of arguments - the formula is not accepted.', 'A name like `AB1` looks like a cell reference - not allowed.', 'A name is local: it is not visible in another cell.', 'To debug, put a name in the last position to see the intermediate value.'],
      keywords: ['let', 'names', 'variables', 'intermediate', 'cte']
    },
    lambda: {
      title: 'LAMBDA', summary: 'Creates your own function with parameters; it is called in place or by name.',
      args: [
        { desc: 'The name of a function input. In square brackets, `[p]`, the parameter is optional.' },
        { desc: 'The calculation that uses the parameters; its result is what the function returns.' }
      ],
      returns: 'A function value; when called, the result of the calculation.',
      description: 'To call it in place, put parentheses with arguments right after `LAMBDA(…)`. Without a call the cell shows `#CALC!`. A wrong number of arguments gives `#VALUE!`. To use the function across the whole workbook, save it under a name in {{Name Manager}}; such a `LAMBDA` can call itself (recursion). Optional parameters are checked with `ISOMITTED`.',
      examples: [
        { explain: 'The parameter is `x`, called with the argument 5.' },
        { explain: 'Two parameters: price and rate.' },
        { explain: 'The optional `y` is omitted, so `x` is returned.' },
        { explain: 'A function in a local name, and two calls.' }
      ],
      notes: ['`=LAMBDA(x,x*2)` without a call gives `#CALC!`.', 'The number of arguments must match the number of parameters (except optional ones).', 'The limit is 253 parameters.', 'Recursion depth is limited.'],
      keywords: ['lambda', 'custom function', 'user-defined function', 'recursion', 'parameters']
    },
    isomitted: {
      title: 'ISOMITTED', summary: 'Checks whether an optional `LAMBDA` parameter was omitted.',
      args: [{ desc: 'The name of the `LAMBDA` parameter to check.' }],
      returns: '`TRUE` if no value was passed, otherwise `FALSE`.',
      description: 'Works only inside `LAMBDA`, for its parameters. Usually used in the condition of `IF` to set a default value.',
      examples: [
        { explain: 'The second argument was not passed.' },
        { explain: 'The second argument was passed.' }
      ],
      notes: ['For required parameters it is always `FALSE`.', 'An omitted parameter cannot be used in the calculation without a check.'],
      keywords: ['isomitted', 'omitted', 'optional parameter']
    },
    map: {
      title: 'MAP', summary: 'Applies a `LAMBDA` to every element of an array (or to sets of elements from several arrays).',
      args: [
        { desc: 'The array whose elements are passed to `lambda`.' },
        { desc: 'Additional arrays of the same shape.' },
        { desc: 'A `LAMBDA` with as many parameters as there are arrays; it returns a single value.' }
      ],
      returns: 'An array of the same shape as the input; it spills.',
      description: '`lambda` is called for each position; the values in different positions are independent. If the number of parameters does not match the number of arrays, the result is `#VALUE!`.',
      examples: [
        { explain: 'Squares 1, 4, 9 - the sum is 14.' },
        { explain: 'Element-by-element products 4, 10, 18.' }
      ],
      notes: ['The size of the result always equals the size of the input.', 'An error in an element ends up in the result: wrap with `IFERROR` inside `lambda`.'],
      keywords: ['map', 'for each', 'element by element', 'apply to each']
    },
    reduce: {
      title: 'REDUCE', summary: 'Collapses an array into a single value, accumulating the result of a `LAMBDA`.',
      args: [
        { desc: 'The starting value of the accumulator; without it the accumulator starts empty (in concatenation "", in arithmetic 0), and the first element goes into `v` on the first step.' },
        { desc: 'The array to walk through.' },
        { desc: '`LAMBDA(acc, v)` - returns the new value of the accumulator.' }
      ],
      returns: 'The value of the accumulator after the last step.',
      description: 'On each step `lambda` receives the accumulated value and the next element. The walk goes along the rows from left to right, then down.',
      examples: [
        { explain: 'The sum 1+2+3.' },
        { explain: 'The product, starting from 1.' },
        { explain: 'Joining text, starting with an empty string.' }
      ],
      notes: ['Without `initial_value` the accumulator starts empty, not with the first element: for a product, a start of 0 gives 0.', 'For all the intermediate values, use `SCAN`.'],
      keywords: ['reduce', 'fold', 'accumulator', 'aggregate']
    },
    scan: {
      title: 'SCAN', summary: 'Like `REDUCE`, but returns all the intermediate values of the accumulator.',
      args: [
        { desc: 'The starting value of the accumulator.' },
        { desc: 'The array to walk through.' },
        { desc: '`LAMBDA(acc, v)` - the new value of the accumulator; `SCAN` puts the same value into the result.' }
      ],
      returns: 'An array of the same shape; it spills.',
      description: 'The classic use is a running total without dragging the formula down.',
      examples: [
        { explain: 'A running total.' },
        { explain: 'Accumulated products 2, 6, 24 - the sum is 32.' }
      ],
      notes: ['The last element of `SCAN` equals the result of `REDUCE` with the same `lambda`.'],
      keywords: ['scan', 'running total', 'cumulative', 'accumulation']
    },
    byrow: {
      title: 'BYROW', summary: 'Applies a `LAMBDA` to each row of an array; returns a column of results.',
      args: [
        { desc: 'The array to process row by row.' },
        { desc: '`LAMBDA(row)` - receives a row and returns a single value. You can pass a function name: `SUM`.' }
      ],
      returns: 'A column with one value per row; it spills.',
      description: '`lambda` must return a single value; an array per row gives `#CALC!`. Eta form: `BYROW(A1:C3, SUM)`.',
      examples: [
        { explain: 'Row sums.' },
        { explain: 'Eta form: a function instead of `LAMBDA`.' }
      ],
      notes: ['An array per row - `#CALC!`.', '`=SUM` without parentheses outside a helper function - `#NAME?`.'],
      keywords: ['byrow', 'by rows', 'row total', 'eta']
    },
    bycol: {
      title: 'BYCOL', summary: 'Applies a `LAMBDA` to each column of an array; returns a row of results.',
      args: [
        { desc: 'The array to process column by column.' },
        { desc: '`LAMBDA(column)` - receives a column and returns a single value. You can pass a function name: `MAX`.' }
      ],
      returns: 'A row with one value per column; it spills.',
      description: 'The column-wise counterpart of `BYROW`. An array per column gives `#CALC!`.',
      examples: [
        { explain: 'Column maximums.' },
        { explain: 'Column sums 4 and 6.' }
      ],
      notes: ['For row totals, use `BYROW`.'],
      keywords: ['bycol', 'by columns', 'column total']
    },
    makearray: {
      title: 'MAKEARRAY', summary: 'Builds an array of a given size by calling a `LAMBDA` for each position.',
      args: [
        { desc: 'The number of rows (at least 1).' },
        { desc: 'The number of columns (at least 1).' },
        { desc: '`LAMBDA(r, c)` - the row and column numbers starting from 1; returns the value of the cell.' }
      ],
      returns: 'A `rows × cols` array; it spills.',
      description: 'The value depends on the position: this is how you build a multiplication table, an identity matrix and the like.',
      examples: [
        { explain: 'A 3×3 multiplication table: the sum is 36.' },
        { explain: 'Values row by row.' }
      ],
      notes: ['Sizes below 1 give `#VALUE!`.'],
      keywords: ['makearray', 'build array', 'multiplication table', 'generate']
    },
    groupby: {
      title: 'GROUPBY', summary: 'Groups rows by the values of one or more columns and aggregates the values.',
      args: [
        { desc: 'The column (or columns) to group by.' },
        { desc: 'The column (or columns) of values to aggregate.' },
        { desc: 'The aggregate: `SUM`, `AVERAGE`, `COUNT`, `MAX`, `MIN` … or a `LAMBDA`.' },
        { desc: 'Whether there are headers: `0` no, `1` yes (do not show), `2` no (show), `3` yes (show); the default is auto-detection.' },
        { desc: 'Totals: `0` none, `1` grand total (default), `2` grand total and subtotals; a negative number puts totals on top.' },
        { desc: 'The number of the result column to sort by; a negative number sorts in descending order.' },
        { desc: '`TRUE`/`FALSE` per row - filtering before grouping.' },
        { desc: 'How the fields relate: `0` hierarchy (default), `1` table.' }
      ],
      returns: 'An array with the grouping columns and the aggregates; it spills.',
      description: 'The formula counterpart of a PivotTable with fields in Rows and Values. It recalculates by itself, and the result can be nested in other formulas. Groups are case-insensitive.',
      examples: [
        { explain: 'Two groups, `a` and `b`; without a total row.' },
        { explain: 'Two groups and a grand total.' },
        { explain: 'Group sums: `a` is 4, `b` is 2; `SUM` skips the text.' }
      ],
      notes: ['The output with `SUM` is `a 4`, `b 2`.', '`row_fields` and `values` must have the same height - otherwise `#VALUE!`.', 'Specify `field_headers` explicitly: auto-detection of the header row can be wrong.', 'Microsoft 365 only; the name in localized versions of Excel has not been verified.'],
      keywords: ['groupby', 'grouping', 'group', 'group by', 'pivot']
    },
    pivotby: {
      title: 'PIVOTBY', summary: 'Builds a cross-tab with a formula: fields for rows and for columns, an aggregate at the intersection.',
      args: [
        { desc: 'The fields that form the rows.' },
        { desc: 'The fields that form the columns.' },
        { desc: 'The values to aggregate.' },
        { desc: 'An aggregate or a `LAMBDA`.' },
        { desc: 'As in `GROUPBY`.' },
        { desc: 'Totals for rows and for columns: `0` none, `1` grand total, `2` grand total and subtotals.' },
        { desc: 'Sorting by column (row) number; a negative number sorts in descending order.' },
        { desc: '`TRUE`/`FALSE` per row.' },
        { desc: 'What `PERCENTOF` is calculated relative to.' }
      ],
      returns: 'A cross-tab; it spills.',
      description: 'The formula counterpart of a PivotTable with fields in Rows, Columns and Values. There is no {{Refresh}}: it recalculates automatically.',
      examples: [
        { explain: 'No totals; the sum of the cross-tab values 1+2+3+4 (the labels are text and are skipped).' }
      ],
      notes: ['It takes more arguments than `GROUPBY` - specify them explicitly.', 'Microsoft 365 only; the name in localized versions of Excel has not been verified.'],
      keywords: ['pivotby', 'cross-tab', 'pivot', 'formula pivot table']
    },
    'lm-name-manager': {
      title: 'Name Manager',
      summary: 'A window with all the names in the workbook: create, edit and delete names here, including named `LAMBDA`s.',
      description: 'Open {{Formulas > Name Manager}} (on Windows also Ctrl+F3). {{New…}} creates a name: {{Name}} (no spaces, must not look like a cell reference), {{Scope}} ({{Workbook}} or a specific sheet), {{Comment}} and {{Refers to}} - the formula. For a function, enter `=LAMBDA(price, rate, price*(1+rate))`; it is called as `=GROSS(100, 0.2)`. In {{Refers to}} you can refer to the name itself - that is recursion.',
      notes: ['A name scoped to a sheet is not visible on other sheets.', 'References in the definition without `$` shift when called from another cell.', 'Long definitions are easier to write in the Advanced Formula Environment (Excel Labs).'],
      keywords: ['name manager', 'named range', 'named lambda', 'defined names', 'refers to'],
      mac: 'Formulas > Define Name - the creation form; the list is in Name Manager (check the path)', win: 'Formulas > Name Manager or Ctrl+F3'
    },
    'lm-evaluate-formula': {
      title: 'Evaluate Formula',
      summary: 'A window in which a formula is calculated step by step: you can see the value of each part.',
      description: 'Select a cell with a formula and click {{Formulas > Evaluate Formula}}. The underlined part is calculated with the {{Evaluate}} button; {{Step In}} goes into a nested reference, {{Step Out}} comes back out. It suits long `IF` formulas, `INDEX`/`MATCH` and nested functions; with arrays and `LAMBDA` it shows condensed values.',
      notes: ['On Mac the command is not available in every build - check.', 'An alternative: select a part in the formula bar and press F9; for arrays and `LAMBDA`, substitute `LET` names.'],
      keywords: ['evaluate formula', 'debugging', 'step by step', 'debug formula'],
      mac: 'Formulas > Evaluate Formula', win: 'Formulas > Evaluate Formula'
    },
    'lm-f9': {
      title: 'F9 in the Formula Bar',
      summary: 'F9 replaces the selected part of a formula with its value - a quick way to see an intermediate result.',
      description: 'In the {{Formula Bar}}, select a syntactically complete subexpression (with the closing parenthesis) and press F9 to see the value. Then **Esc** restores the original formula. Enter commits the value in place of the formula. On Mac the function keys may need Fn.',
      notes: ['If you pressed Enter, undo with Ctrl+Z / `⌘Z`.', 'A selection without the closing parenthesis gives an error.', 'For arrays the value is shown as a `{…}` constant.'],
      keywords: ['f9', 'evaluate part of formula', 'debugging', 'formula bar'],
      mac: 'Fn+F9, then Esc', win: 'F9, then Esc'
    },
    'lm-trace': {
      title: 'Trace Precedents / Dependents',
      summary: 'Draws arrows to the cells a formula depends on and to the cells that depend on the selected one.',
      description: 'Select a cell and click {{Formulas > Trace Precedents}} (where the data comes from) or {{Formulas > Trace Dependents}} (who uses this cell); clicking again goes one level further. {{Remove Arrows}} removes the arrows. The group is called {{Formula Auditing}}. Windows: Ctrl+[ selects the precedent cells, Ctrl+] the dependent ones (no arrows are drawn).',
      notes: ['It does not see cells whose address is text (`INDIRECT`, `OFFSET`).', 'For formulas with names and `LAMBDA` the arrow may lead to the name.', 'Check the shortcuts on Mac in your version.'],
      keywords: ['trace precedents', 'trace dependents', 'arrows', 'dependencies', 'formula auditing'],
      mac: 'Formulas > Trace Precedents / Trace Dependents', win: 'Formulas > Formula Auditing > Trace Precedents (Ctrl+[ and Ctrl+] select the precedent and dependent cells, without arrows)'
    }
  }
});
