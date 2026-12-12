/* EN: reference "Dynamic arrays" (data/reference/16-dynamic.js, category dynamic). Stage 22 translation. */
App.i18n.content('en', {
  categories: { dynamic: { title: 'Dynamic arrays', description: 'Formulas that return lists: FILTER, SORT, UNIQUE, SEQUENCE, array shaping. Spilling and the # operator.' } },
  entries: {
    filter: {
      summary: 'Returns the rows (or columns) of a range for which the condition is true.',
      args: [
        { desc: 'The range or array to pick from.' },
        { desc: 'An array of `TRUE`/`FALSE` (or numbers) of the same height (for rows) or width (for columns).' },
        { desc: 'What to return if nothing matches.' }
      ],
      returns: 'An array of the selected rows; it spills.',
      description: 'The condition is usually a comparison on a range: `FILTER(A2:C9, C2:C9>500)`. For several conditions use `*` for AND and `+` for OR, each one in parentheses. Any number other than 0 counts as true.',
      examples: [
        { explain: '20 and 30 are selected; their sum is 50.' },
        { result: 'two rows: b 20 and c 30', explain: 'The result is a 2×2 array; it spills from the cell with the formula.' },
        { formula: '=FILTER(A1:A3,A1:A3>100,"none")', result: 'none', explain: 'Nothing matched, so the `if_empty` value was returned.' }
      ],
      notes: ['No matches and no `if_empty` gives `#CALC!`.', 'An `include` of a different height than `array` gives `#VALUE!`.', '`AND` and `OR` do not work here: they collapse an array into a single value. Use `*` and `+`.'],
      keywords: ['filter', 'select rows', 'where', 'condition']
    },
    sort: {
      summary: 'Returns a sorted copy of an array without changing the source data.',
      args: [
        { desc: 'What to sort.' },
        { desc: 'The number of the column (row) inside `array`; the default is `1`. An array constant such as `{1,3}` gives several keys.' },
        { desc: '`1` for ascending (the default), `-1` for descending.' },
        { desc: '`TRUE` sorts columns; the default `FALSE` sorts rows.' }
      ],
      returns: 'An array of the same size; it spills.',
      description: 'The sort is stable: equal keys keep their original order. Numbers come before text, and text before logical values; text is compared ignoring case; errors and blanks go last.',
      examples: [
        { explain: 'Numbers in ascending order; `TEXTJOIN` glues the result into one cell for clarity.' },
        { explain: 'Rows sorted by the second column in descending order; a 3×2 array.' }
      ],
      notes: ['A `sort_index` larger than the number of columns gives `#VALUE!`.', 'The source range is not changed, unlike {{Data > Sort}}.'],
      keywords: ['sort', 'sorting', 'order by', 'ascending', 'descending']
    },
    sortby: {
      summary: 'Sorts an array by the values of another range (one or several).',
      args: [
        { desc: 'What to return.' },
        { desc: 'What to sort by; the same height (or width) as `array`.' },
        { desc: '`1` for ascending, `-1` for descending.' },
        { desc: 'Further keys as pairs: "array, order".' }
      ],
      returns: 'An array; it spills.',
      description: 'Unlike `SORT`, the key does not have to be among the returned columns.',
      examples: [
        { explain: 'The names are ordered by the numbers in the second column, descending.' }
      ],
      notes: ['A key of a different size than `array` gives `#VALUE!`.'],
      keywords: ['sortby', 'sort by', 'sort by another column', 'order by']
    },
    unique: {
      summary: 'Returns the unique rows (or columns), without repeats.',
      args: [
        { desc: 'A range or array.' },
        { desc: '`TRUE` compares columns; the default `FALSE` compares rows.' },
        { desc: '`TRUE` returns only values that occur once; the default `FALSE` returns every distinct value, once each.' }
      ],
      returns: 'An array of unique values; it spills.',
      description: 'Case is ignored; the order follows the first occurrence, and its spelling is kept. With several columns, the whole row is compared.',
      examples: [
        { explain: 'There are four distinct values: a, b, c, d.' },
        { explain: '`exactly_once`: `a` repeats and is dropped; b, c, d remain.' }
      ],
      notes: ['To skip an argument between commas, write `,,`.', 'Blank cells in the range may appear in the result (as `0`); use `FILTER` first.', 'The number of unique values: `COUNTA(UNIQUE(…))`.'],
      keywords: ['unique', 'distinct', 'duplicates', 'remove repeats']
    },
    sequence: {
      summary: 'Creates an array of consecutive numbers.',
      args: [
        { desc: 'The number of rows.' },
        { desc: 'The number of columns; the default is `1`.' },
        { desc: 'The first number; the default is `1`.' },
        { desc: 'The step; the default is `1`.' }
      ],
      returns: 'An array of numbers, filled row by row; it spills.',
      description: 'Fills left to right, then down. For a series of dates, add the result to a start date: `DATE(2026,1,1)+SEQUENCE(7,1,0)`.',
      examples: [
        null,
        { explain: '10, 15, 20.' },
        { explain: 'A 2×3 grid, filled row by row.' }
      ],
      notes: ['`rows` or `columns` less than 1 gives `#CALC!`.', 'The step can be negative or fractional.'],
      keywords: ['sequence', 'numbering', 'series of numbers', 'generate_series', 'counter']
    },
    choosecols: {
      summary: 'Returns the specified columns of an array in the given order.',
      args: [
        { desc: 'An array or range.' },
        { desc: 'Column numbers; negative numbers count from the end (`-1` is the last).' }
      ],
      returns: 'An array of the chosen columns.',
      description: 'Lets you reorder columns and repeat them. A number `0` or one outside the array gives `#VALUE!`.',
      examples: [
        { explain: 'Columns 1 and 3: 1+4+3+6.' },
        { explain: 'The last column: 3+6.' }
      ],
      notes: ['Numbers count inside the array, not on the sheet.'],
      keywords: ['choosecols', 'choose columns', 'select columns', 'select']
    },
    chooserows: {
      summary: 'Returns the specified rows of an array in the given order.',
      args: [
        { desc: 'An array or range.' },
        { desc: 'Row numbers; negative numbers count from the end.' }
      ],
      returns: 'An array of the chosen rows.',
      description: 'A number `0` or one outside the array gives `#VALUE!`. Numbers can be repeated and reordered.',
      examples: [
        { explain: 'The first and last rows: 1+4.' }
      ],
      notes: ['For the first or last N rows, `TAKE` is more convenient.'],
      keywords: ['chooserows', 'choose rows', 'select rows']
    },
    take: {
      summary: 'Returns the first or last rows and columns of an array.',
      args: [
        { desc: 'An array or range.' },
        { desc: 'How many rows to take; positive from the start, negative from the end.' },
        { desc: 'How many columns to take; the sign works as in `rows`.' }
      ],
      returns: 'Part of the array.',
      description: 'Top N: `TAKE(SORT(A2:C9, 3, -1), 3)`. If the number is larger than the size, the whole array is returned. `0` gives `#CALC!`.',
      examples: [
        { explain: 'The first two rows: 5+4.' },
        { explain: 'The last two: 2+1.' }
      ],
      notes: ['A zero argument means an empty array, `#CALC!`.'],
      keywords: ['take', 'top', 'limit', 'first rows', 'last rows']
    },
    drop: {
      summary: 'Removes rows and columns from the start or end of an array.',
      args: [
        { desc: 'An array or range.' },
        { desc: 'How many rows to remove; negative from the end.' },
        { desc: 'How many columns to remove; the sign works as in `rows`.' }
      ],
      returns: 'The remaining part of the array.',
      description: 'Often used to remove a header: `DROP(A1:C9, 1)`. If everything is removed, the result is `#CALC!`.',
      examples: [
        { explain: 'Without the first two, 3, 2, 1 remain.' }
      ],
      notes: ['The counterpart of `TAKE`.'],
      keywords: ['drop', 'skip rows', 'offset', 'remove header']
    },
    vstack: {
      summary: 'Stacks arrays one under another.',
      args: [{ desc: 'Ranges or arrays.' }],
      returns: 'One array. Missing cells, when the widths differ, are `#N/A`.',
      description: 'Joins lists into one long list.',
      examples: [
        { explain: 'Four values in a row: 1+2+10+20.' }
      ],
      notes: ['With different widths, the tail is `#N/A`: wrap it in `IFNA`.', 'To remove repeats, use `UNIQUE(VSTACK(…))`.'],
      keywords: ['vstack', 'union all', 'stack', 'append', 'combine ranges']
    },
    hstack: {
      summary: 'Places arrays side by side, horizontally.',
      args: [{ desc: 'Ranges or arrays.' }],
      returns: 'One array. With different heights, the missing cells are `#N/A`.',
      description: 'Joins columns from different places into one array.',
      examples: [
        { explain: 'Two columns side by side.' }
      ],
      notes: ['Different heights give `#N/A` at the bottom.'],
      keywords: ['hstack', 'join columns', 'stack horizontally', 'combine columns']
    },
    tocol: {
      summary: 'Turns an array into a single column.',
      args: [
        { desc: 'An array or range.' },
        { desc: '`0` keeps everything (the default); `1` skips blanks; `2` skips errors; `3` skips both.' },
        { desc: '`TRUE` scans by column; the default is by row.' }
      ],
      returns: 'A column of values.',
      description: 'Flattens a table into a list, for example before applying `UNIQUE` to the whole table.',
      examples: [
        { explain: 'Four values in one column.' },
        { explain: 'The blank cell is skipped.' }
      ],
      notes: ['By default the order is row by row.'],
      keywords: ['tocol', 'to column', 'flatten', 'unpivot']
    },
    torow: {
      summary: 'Turns an array into a single row.',
      args: [
        { desc: 'An array or range.' },
        { desc: '`0`–`3`, as in `TOCOL`.' },
        { desc: '`TRUE` scans by column.' }
      ],
      returns: 'A row of values.',
      description: 'The same as `TOCOL`, but the result lies in a single row.',
      examples: [
        { explain: 'A column of three cells became a row of three.' }
      ],
      keywords: ['torow', 'to row', 'flatten']
    },
    wraprows: {
      summary: 'Cuts a row or column into rows of a given length.',
      args: [
        { desc: 'A one-dimensional range (a row or a column).' },
        { desc: 'How many values in each row.' },
        { desc: 'What to fill the shortfall with; the default is `#N/A`.' }
      ],
      returns: 'An array of rows with `wrap_count` values each.',
      description: 'A long column becomes a grid filled row by row.',
      examples: [
        { explain: 'Six values, three per row: two rows.' }
      ],
      notes: ['If there are not enough values for the last row, `#N/A` or `pad_with` is added.', 'A two-dimensional `vector` gives `#VALUE!`.'],
      keywords: ['wraprows', 'wrap', 'reshape', 'split into rows']
    },
    wrapcols: {
      summary: 'Cuts a row or column into columns of a given height.',
      args: [
        { desc: 'A one-dimensional range.' },
        { desc: 'How many values in each column.' },
        { desc: 'What to fill the shortfall with; the default is `#N/A`.' }
      ],
      returns: 'An array of columns with `wrap_count` values each.',
      description: 'Like `WRAPROWS`, but fills the grid column by column.',
      examples: [
        { explain: 'Six values, three per column: two columns.' }
      ],
      keywords: ['wrapcols', 'wrap', 'reshape', 'split into columns']
    },
    expand: {
      summary: 'Expands an array to a given size, padding it with cells.',
      args: [
        { desc: 'The source array.' },
        { desc: 'The final number of rows.' },
        { desc: 'The final number of columns; by default the same as in `array`.' },
        { desc: 'What to fill the new cells with; the default is `#N/A`.' }
      ],
      returns: 'An array of the required size.',
      description: 'A size smaller than the source gives `#VALUE!`.',
      examples: [
        { explain: 'The new cells are filled with zeros; the sum is unchanged.' }
      ],
      notes: ['Without `pad_with`, the extra cells are `#N/A`.'],
      keywords: ['expand', 'pad', 'extend array']
    },
    'dyn-spill': {
      title: 'Spill',
      summary: 'A formula in one cell outputs an array of values into the neighboring cells.',
      description: 'The cell with the formula is the anchor; the neighboring cells are the spill range. The formula is stored only in the anchor; in the other cells of the range it is shown in gray in the formula bar. Excel outlines the range with a blue border. The size of the range changes along with the data. If non-empty cells are in the way, the result is `#SPILL!`. It works in Microsoft 365 and Excel 2021+. Spilling is impossible inside Excel tables.',
      notes: ['A reference to the whole spill range is `E2#`.', 'Old formulas that could return an array are marked with `@` (implicit intersection) in new Excel.', 'Typing a value into the spill range causes `#SPILL!` in the anchor.'],
      keywords: ['spill', 'dynamic array', 'anchor', 'implicit intersection', 'overflow']
    },
    'dyn-spill-operator': {
      title: 'The # operator (spill reference)',
      summary: 'A `#` after the anchor address is a reference to the whole spill range.',
      description: '`=SUM(E2#)` adds up the whole range spilled by the formula in `E2`, whatever its size. It also works with another sheet: `Sheet2!E2#`. If `E2` has no spill, the result is `#REF!`. A range such as `E2:E10` with fixed boundaries cannot do this.',
      notes: ['Fill-drag shifts `E2#` like a normal reference.', 'With `#` it is convenient to set the source of a drop-down list or a chart.'],
      keywords: ['# operator', 'spill range', 'hash', 'spill reference']
    },
    transpose: {
      since: 'All versions (in 365 it spills without Ctrl+Shift+Enter)',
      summary: 'Swaps the rows and columns of an array.',
      args: [{ desc: 'A range or array.' }],
      returns: 'An array whose number of rows equals the number of columns of the source, and vice versa.',
      description: 'The first row of the source becomes the first column of the result. In Microsoft 365 the formula spills by itself; in older versions you had to select the area and enter it as an array formula.',
      examples: [
        { explain: 'A 2×3 table became 3×2.' },
        { explain: 'Row 3, column 2 of the result is the source cell in row 2, column 3.' },
        { explain: 'A blank cell turns into 0.' }
      ],
      notes: ['Blank cells turn into 0 instead of staying blank.', 'The result is "live": it changes along with the source range (unlike Paste Special → Transpose).', 'For one-dimensional lists there are `TOROW` and `TOCOL`.'],
      keywords: ['transpose', 'rotate', 'rows to columns', 'swap rows and columns']
    },
    randarray: {
      summary: 'Returns an array of random numbers of a given size.',
      args: [{ desc: 'The number of rows; the default is 1.' }, { desc: 'The number of columns; the default is 1.' }, { desc: 'The lower bound; the default is 0.' }, { desc: 'The upper bound; the default is 1.' }, { desc: '`TRUE` for whole numbers, `FALSE` (the default) for decimals.' }],
      returns: 'An array of random numbers; it spills.',
      description: 'A volatile function: it recalculates on every change to the sheet. Handy for test data and shuffling: `SORTBY(list, RANDARRAY(ROWS(list)))`.',
      examples: [
        { explain: 'The size of the result is fixed: 4 rows.' },
        { explain: 'And 2 columns.' },
        { explain: 'Both bounds equal 7, so the result is four sevens.' }
      ],
      notes: ['With whole numbers, the bounds are included.', '`min` greater than `max` gives `#VALUE!`.', 'To freeze the result, paste it as values.'],
      keywords: ['random array', 'random', 'randarray', 'shuffle', 'test data']
    }
  }
});
