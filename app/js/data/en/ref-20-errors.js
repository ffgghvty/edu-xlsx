/* EN: reference "Errors" (data/reference/20-errors.js, category errors). Stage 22 translation. */
App.i18n.content('en', {
  categories: { errors: { title: 'Errors', description: 'What #N/A, #VALUE! and the other errors mean, and how to fix them.' } },
  entries: {
    'err-na': {
      title: '#N/A — value not available',
      summary: 'The lookup value was not found.',
      description: 'Most often returned by `VLOOKUP`, `MATCH` and `XLOOKUP` when the lookup value is not in the table. The error can also be intentional: charts do not plot #N/A.',
      notes: ['Check for extra spaces and the data type: a number and a number stored as text are different values.', 'To hide it: `IFNA(formula, "none")`.'],
      keywords: ['not found', 'no data', 'not available', 'lookup failed']
    },
    'err-div0': {
      title: '#DIV/0! — division by zero',
      summary: 'The formula divides by 0 or by an empty cell.',
      description: 'An empty cell used as a divisor counts as zero. A common case is a percentage of a total that does not exist yet.',
      notes: ['Check the divisor: is it 0, empty, or a reference to an empty cell?', 'A safeguard: `IF(B2=0, "", A2/B2)` or `IFERROR(A2/B2, 0)`; but `IFERROR` hides other errors too.'],
      keywords: ['division by zero', 'divide by 0', 'zero divisor', 'div zero']
    },
    'err-value': {
      title: '#VALUE! — wrong type of value',
      summary: 'An operation got a value of the wrong type, for example text instead of a number.',
      description: 'Appears when an operator or function expects a number but gets text that cannot be turned into a number (`="abc"+1`). Text like "5" is usually converted to a number by Excel itself.',
      notes: ['Look for cells with invisible spaces or text in place of numbers.', 'A range where a single value is needed also gives #VALUE! in older versions.'],
      keywords: ['data type', 'text instead of number', 'wrong type', 'value error']
    },
    'err-ref': {
      title: '#REF! — invalid reference',
      summary: 'A reference points to a cell that no longer exists.',
      description: 'Appears after you delete a row, column or sheet that a formula referred to, or when a formula is copied past the edge of the sheet.',
      notes: ['Right after deleting, undo: {{Undo}} (⌘Z / Ctrl+Z).', 'In the formula the reference turns into `#REF!` — you have to rewrite it by hand.'],
      keywords: ['reference', 'deleted', 'deleted column', 'broken link']
    },
    'err-name': {
      title: '#NAME? — name not recognized',
      summary: 'Excel does not know a function name or a range name in the formula.',
      description: 'Causes: a typo in a function name (`SUMM`), text without quotes, a range name that does not exist, a function not available in your version of Excel.',
      notes: ['Put text in a formula in double quotes: `"Tea"`.', 'Start typing a function name — Excel shows a hint; pick from it.'],
      keywords: ['name', 'typo', 'function not found', 'unknown name']
    },
    'err-num': {
      title: '#NUM! — invalid number',
      summary: 'The result is impossible, or too large or too small for Excel.',
      description: 'Examples: `SQRT(-1)`, a number above about 1E+308, an iterative function that found no solution.',
      notes: ['Check the arguments: are they within the allowed domain (square root of a negative number, logarithm of zero)?'],
      keywords: ['number', 'square root of negative', 'overflow', 'too large']
    },
    'err-null': {
      title: '#NULL! — empty intersection',
      summary: 'Two ranges separated by a space do not intersect.',
      description: 'A space between references is the intersection operator. If there are no common cells, the result is #NULL!. Most often it is a forgotten separator: `=SUM(A1:A3 C1:C3)` instead of `=SUM(A1:A3, C1:C3)`.',
      notes: ['Check the argument separator (a comma) and the colon in the range.'],
      keywords: ['intersection', 'space', 'empty', 'null']
    },
    'err-spill': {
      title: '#SPILL! — cannot spill the array',
      summary: 'A dynamic formula has nowhere to put its result: data is in the way.',
      description: 'Dynamic array formulas (Microsoft 365) return several values into neighboring cells. If part of the range is occupied or merged, or the result is too large, you get #SPILL!. Causes: the area contains a value or a formula (even a space), the area overlaps another spill or a table, or it goes past the edge of the sheet.',
      notes: ['Clear the cells below and to the right of the formula, or click the error icon and choose {{Select Obstructing Cells}}.', 'Arrays do not spill inside a {{Table}} (an Excel table): move the formula outside the table.', 'Once the obstacle is removed, the error disappears by itself.', 'See also the articles "Spill" and "The # operator".'],
      keywords: ['spill', 'dynamic array', 'blocked', 'obstructing cells']
    },
    'err-calc': {
      title: '#CALC! — array calculation error',
      summary: 'A dynamic array could not be calculated, for example the result is an empty array.',
      description: 'Appears in Microsoft 365 when a formula returns an empty array (`FILTER` found nothing and has no `if_empty`) or nested arrays.',
      notes: ['For `FILTER`, set the third argument `if_empty`.'],
      keywords: ['array', 'empty array', 'calc', 'calculation error']
    },
    'err-hashes': {
      title: '#### — column too narrow',
      summary: 'This is not a formula error: the value does not fit in the column width.',
      description: 'A number, date or time does not fit in the cell, and Excel shows hash signs. A negative date or time also gives ####.',
      notes: ['Widen the column by double-clicking the edge of its header.', 'If the width is enough, check that the date is not negative.'],
      keywords: ['hash signs', 'narrow column', 'does not fit', 'pound signs']
    }
  }
});
