/* EN: reference "Lookup & Reference" (data/reference/14-lookup.js, category lookup). Stage 22 translation. */
App.i18n.content('en', {
  categories: { lookup: { title: 'Lookup and reference', description: 'Find a value in a table and return a related one.' } },
  entries: {
    vlookup: {
      title: 'VLOOKUP', summary: 'Looks for a value in the first column of a table and returns a value from the same row.',
      args: [
        { desc: 'What to look for.' },
        { desc: 'The table; the lookup value must be in its first column.' },
        { desc: 'The number of the table column to take the result from.' },
        { desc: '`FALSE` is an exact match, `TRUE` is an approximate match (the default).' }
      ],
      returns: 'The value from the matching row, or the `#N/A` error if nothing is found.',
      description: 'The classic lookup function: it finds a key in the first column of a table and takes a value from the same row. In Microsoft 365, `XLOOKUP` is more convenient: it looks in any direction, does not break when a column is inserted, and matches exactly by default.',
      examples: [
        { explain: 'The row with B is found, and the second column is taken.' },
        { explain: 'There is no key Z, so the result is `#N/A`; `IFNA` catches it.' }
      ],
      notes: [
        'For an exact lookup always write `FALSE` (or `0`). If you skip the argument, the lookup is approximate, and on unsorted data it gives a wrong answer without any error.',
        'The key must be in the first column of the table: `VLOOKUP` does not look to the left of it.',
        '`col_index_num` is a number, not a reference: if you insert a column into the table and the number stays the same, the formula silently returns the wrong thing.',
        'It finds only the first match; the number `5` and the text `"5"` are different keys (`#N/A`).',
        'An extra space at the end of the key also gives `#N/A`; `TRIM` fixes it.'
      ],
      keywords: ['lookup', 'find', 'search', 'vlookup', 'vertical lookup']
    },
    hlookup: {
      title: 'HLOOKUP', summary: 'Looks for a value in the first row of a table and returns a value from the same column.',
      args: [
        { desc: 'What to look for.' },
        { desc: 'The table; the lookup value must be in its first row.' },
        { desc: 'The number of the table row to take the result from.' },
        { desc: '`FALSE` is an exact match, `TRUE` is an approximate match (the default).' }
      ],
      returns: 'The value from the matching column, or `#N/A`.',
      description: 'The horizontal twin of `VLOOKUP`: the headers are in a row, not in a column. The same traps apply: write `FALSE`, and the key must be in the first row only.',
      examples: [{ formula: '=HLOOKUP("Feb",A1:C2,2,FALSE)', sheet: [['Jan', 'Feb', 'Mar'], [100, 200, 300]], result: '200', explain: 'The Feb column is found, and the second row is taken.' }],
      notes: ['For horizontal tables in Microsoft 365, `XLOOKUP` is also better.'],
      keywords: ['horizontal lookup', 'hlookup', 'row lookup', 'search in a row']
    },
    match: {
      title: 'MATCH', summary: 'Returns the position of a value in a range (a number, not the value itself).',
      args: [
        { desc: 'What to look for.' },
        { desc: 'A single row or a single column.' },
        { desc: '`0` is an exact match; `1` (the default) finds the largest value not exceeding the lookup value, with the range sorted ascending; `-1` finds the smallest value not less than the lookup value, with the range sorted descending.' }
      ],
      returns: 'The position number (starting at 1) or `#N/A`.',
      description: 'Works as a pair with `INDEX`: `MATCH` finds the row, `INDEX` fetches the value. The `INDEX`+`MATCH` combination looks in any direction.',
      examples: [
        { explain: 'C is in the third position.' },
        { explain: 'Approximate match: the largest value not greater than 25 is 20, position 2.' }
      ],
      notes: ['If you forget the third argument, the lookup is approximate, and on unsorted data the answer is wrong. For an exact lookup write `0`.', 'The position is counted inside the range: for `A5:A9`, a key in `A5` gives `1`, not `5`.', 'With `0` and text, the wildcards `*` and `?` work.'],
      keywords: ['position', 'row number', 'match', 'find the number']
    },
    index: {
      title: 'INDEX', summary: 'Returns the value of a cell by row and column number within a range.',
      args: [
        { desc: 'A range or an array.' },
        { desc: 'The row number within the range.' },
        { desc: 'The column number within the range; for a one-dimensional range you can omit it.' }
      ],
      returns: 'The cell value (or `#REF!` if the number is outside the range).',
      description: 'Fetches by coordinates. Together with `MATCH` it replaces `VLOOKUP` without its limitations: `INDEX(B:B, MATCH(key, A:A, 0))`.',
      examples: [
        { explain: 'Row 2, column 2 of the range.' },
        { explain: '`MATCH` found position 3, and `INDEX` took the value from column B at that position.' }
      ],
      notes: ['Numbers are counted inside the range, not across the sheet.', 'Row number `0` returns the whole column, and column number `0` returns the whole row (in 365 the result spills).'],
      keywords: ['index', 'value by number', 'by coordinates']
    },
    xlookup: {
      title: 'XLOOKUP', since: 'Microsoft 365',
      summary: 'Looks for a value in one range and returns the matching value from another.',
      args: [
        { desc: 'What to look for.' },
        { desc: 'Where to look (a single column or a single row).' },
        { desc: 'Where to return the result from; the same length as `lookup_array`.' },
        { desc: 'What to return instead of `#N/A` if nothing is found.' },
        { desc: '`0` is exact (the default); `-1` is exact or the next smaller; `1` is exact or the next larger; `2` is wildcards.' },
        { desc: '`1` is from the start (the default); `-1` is from the end; `2`/`-2` is binary search.' }
      ],
      returns: 'The value found (it can be several cells if `return_array` has several columns) or `if_not_found`.',
      description: 'The modern replacement for `VLOOKUP`/`HLOOKUP`: it matches exactly by default, sees left and right, does not depend on a column number, can search from the end, and handles "not found" itself. Excel 2021 and Microsoft 365; not available in Excel 2019 and earlier.',
      examples: [
        { explain: 'Exact lookup of B, with the result from column B.' },
        { formula: '=XLOOKUP("Z",A1:A3,B1:B3,"none")', result: 'none', explain: 'Not found, so the fourth argument is returned instead of `#N/A`.' },
        { explain: 'Mode `-1`: there is no exact match, so the next smaller value is taken, 20.' }
      ],
      notes: ['With several matches it returns the first one (from the top); to take the last one, set `search_mode` to `-1`.', 'If `return_array` and `lookup_array` have different lengths, the result is `#VALUE!`.'],
      keywords: ['xlookup', 'lookup', 'find', 'search', 'vlookup replacement', 'x lookup']
    },
    xmatch: {
      title: 'XMATCH', since: 'Microsoft 365',
      summary: 'Returns the position of a value in a range; the modern version of `MATCH`.',
      args: [
        { desc: 'What to look for.' },
        { desc: 'A single row or a single column.' },
        { desc: '`0` is exact (the default); `-1` is exact or the next smaller; `1` is exact or the next larger; `2` is wildcards.' },
        { desc: '`1` is from the start (the default); `-1` is from the end.' }
      ],
      returns: 'The position number (starting at 1) or `#N/A`.',
      description: 'Unlike `MATCH`, it matches exactly by default, does not require sorting, and can search from the end. Excel 2021 and Microsoft 365.',
      examples: [
        { explain: 'Exact lookup by default.' },
        { explain: 'Searching from the end finds the last match.' }
      ],
      notes: ['For the last occurrence of a key, set `search_mode` to `-1`.'],
      keywords: ['xmatch', 'position', 'last occurrence', 'x match']
    },
    choose: {
      title: 'CHOOSE', summary: 'Picks a value from a list by number.',
      args: [
        { desc: 'The number of the option (an integer from 1; the fractional part is dropped).' },
        { desc: 'The options: numbers, text, references, formulas.' }
      ],
      returns: 'The option with the given number; `#VALUE!` if the number is less than 1 or greater than the number of options.',
      description: 'A short replacement for a chain of `IF` when choosing by number: a quarter number to a name, a weekday number to text.',
      examples: [
        { formula: '=CHOOSE(2,"low","medium","high")', result: 'medium', explain: 'The second option from the list.' },
        { formula: '=CHOOSE(WEEKDAY(A1,2),"Mon","Tue","Wed","Thu","Fri","Sat","Sun")', sheet: [[45731]], result: 'Sat', explain: 'March 15, 2025 is a Saturday (`WEEKDAY` with mode 2 gives 6).' }
      ],
      notes: ['A number out of range gives `#VALUE!`, not `#N/A`.'],
      keywords: ['choose', 'by number', 'pick an option', 'select']
    },
    row: {
      title: 'ROW', summary: 'Returns the row number of a reference.',
      args: [{ desc: 'A cell or a range; with no argument, the row of the formula itself.' }],
      returns: 'The row number; for a range, an array of numbers (spills in 365).',
      description: 'Used for numbering rows and in tricky formulas: `ROW()-1` gives a running number if the data starts in the second row.',
      examples: [
        { explain: 'The row of cell C5.' },
        { explain: 'For a range, `ROW` returned `{3;4;5}`, and the sum is 12.' }
      ],
      notes: ['This is the row number on the sheet, not the position within a range: inserting a row above shifts the result.'],
      keywords: ['row number', 'row', 'numbering']
    },
    column: {
      title: 'COLUMN', summary: 'Returns the column number of a reference.',
      args: [{ desc: 'A cell or a range; with no argument, the column of the formula itself.' }],
      returns: 'The column number (A = 1); for a range, an array of numbers.',
      examples: [
        { explain: 'Column C is the third one.' },
        { explain: 'AA is the twenty-seventh column.' }
      ],
      keywords: ['column number', 'column']
    },
    rows: {
      title: 'ROWS', summary: 'Returns the number of rows in a range.',
      args: [{ desc: 'A range or an array.' }],
      returns: 'The number of rows.',
      description: 'Counts the rows of a range, including empty ones. For the number of filled cells, use `COUNTA`.',
      examples: [{ explain: 'Four rows.' }],
      keywords: ['number of rows', 'rows', 'range size', 'count rows']
    },
    columns: {
      title: 'COLUMNS', summary: 'Returns the number of columns in a range.',
      args: [{ desc: 'A range or an array.' }],
      returns: 'The number of columns.',
      examples: [{ explain: 'Three columns.' }],
      keywords: ['number of columns', 'columns', 'range width', 'count columns']
    },
    address: {
      title: 'ADDRESS', summary: 'Builds a cell address as text from a row number and a column number.',
      args: [
        { desc: 'The row number.' },
        { desc: 'The column number.' },
        { desc: '`1` is `$A$1` (the default); `2` is `A$1`; `3` is `$A1`; `4` is `A1`.' },
        { desc: '`TRUE` is A1 style (the default), `FALSE` is R1C1.' },
        { desc: 'The sheet name to add to the address.' }
      ],
      returns: 'Text with the address, not a reference.',
      description: 'The result is a string; to turn it into a reference, you need `INDIRECT`.',
      examples: [
        { explain: 'An absolute address by default.' },
        { explain: 'A relative address without `$`.' }
      ],
      keywords: ['cell address', 'address', 'build an address']
    },
    offset: {
      title: 'OFFSET', summary: 'Returns a reference shifted from a starting cell by a given number of rows and columns.',
      args: [
        { desc: 'The starting cell or range.' },
        { desc: 'The shift in rows (down is positive).' },
        { desc: 'The shift in columns (right is positive).' },
        { desc: 'The height of the result in rows.' },
        { desc: 'The width of the result in columns.' }
      ],
      returns: 'A reference to a cell or a range.',
      description: 'Builds floating ranges, for example "the last 3 values". Be careful: `OFFSET` is volatile, meaning it recalculates on every change in the sheet and slows down large workbooks; the formula is also hard to read and audit. `INDEX` or a table is often better.',
      examples: [
        { explain: 'From A1, 2 rows down and 1 column right is B3.' },
        { explain: 'A range 3 rows high starting at A1 is `A1:A3`.' }
      ],
      notes: ['A volatile function: it recalculates constantly.', 'Fragile: the shift is counted from the starting cell, and when data is rearranged it breaks silently. Going past the sheet edge gives `#REF!`.'],
      keywords: ['offset', 'shift', 'floating range', 'dynamic range', 'volatile']
    },
    indirect: {
      title: 'INDIRECT', summary: 'Turns text containing an address into a reference.',
      args: [
        { desc: 'Text with an address: `"A1"`, `"Sheet2!B3"`.' },
        { desc: '`TRUE` is A1 style (the default), `FALSE` is R1C1.' }
      ],
      returns: 'The reference the text points to; `#REF!` if the address is invalid.',
      description: 'Lets you build an address from parts (a sheet name in a cell, a row number from a counter). Be careful: `INDIRECT` is volatile (it recalculates on every change), does not update its text when a sheet is renamed or rows are inserted, does not show dependencies with arrows, and does not work with closed workbooks. If you can get by with `INDEX` or `XLOOKUP`, do so.',
      examples: [
        { explain: 'The text `"B2"` became a reference to cell B2.' },
        { explain: 'The address is built by concatenation: `A2`.' }
      ],
      notes: ['A volatile function.', 'A typo in the address or a nonexistent sheet gives `#REF!`.'],
      keywords: ['indirect', 'reference from text', 'indirect reference']
    }
  }
});
