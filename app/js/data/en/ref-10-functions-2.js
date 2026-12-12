/* EN: reference "Statistical" (data/reference/10-functions.js, category statistical). Stage 22 translation. */
App.i18n.content('en', {
  categories: {
    statistical: { title: 'Statistical functions', description: 'Average, counting, minimum and maximum, median.' }
  },
  entries: {
    average: {
      title: 'AVERAGE',
      summary: 'Returns the arithmetic mean.',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number. If there are no numbers - `#DIV/0!`.',
      description: 'Empty cells, text and logical values in ranges are skipped (they are not counted as zeros!). A zero is included in the average.',
      examples: [{ explain: '(2+4+6)/3.' }, { explain: 'The empty cell does not count: (2+6)/2.' }],
      keywords: ['average', 'mean', 'avg']
    },
    count: {
      title: 'COUNT',
      summary: 'Counts cells that contain numbers.',
      args: [{ desc: 'A value or a range.' }, { desc: 'Optional: more values.' }],
      returns: 'The number of numeric values (dates included).',
      description: 'Text, logical values, errors and empty cells in a range are not counted. To count non-empty cells of any type, use `COUNTA`.',
      examples: [{ explain: 'Only two numbers.' }],
      notes: ['A text-number `"5"` in a cell is not counted.'],
      keywords: ['count', 'count numbers', 'how many numbers']
    },
    counta: {
      title: 'COUNTA',
      summary: 'Counts non-empty cells of any type.',
      args: [{ desc: 'A value or a range.' }, { desc: 'Optional: more values.' }],
      returns: 'The number of non-empty cells.',
      description: 'Counts numbers, text, logical values, errors, and even an empty string `""` returned by a formula.',
      examples: [{ explain: 'The empty cell is not counted.' }],
      keywords: ['non-empty', 'filled', 'counta', 'count non blank']
    },
    countblank: {
      title: 'COUNTBLANK',
      summary: 'Counts empty cells in a range.',
      args: [{ desc: 'A range (only a range, not separate values).' }],
      returns: 'The number of empty cells, including cells with `""` from a formula.',
      description: 'A cell containing zero is not counted as empty.',
      examples: [{ explain: 'Zero is not empty.' }],
      keywords: ['blank', 'empty', 'gaps', 'countblank']
    },
    countif: {
      title: 'COUNTIF',
      summary: 'Counts cells that meet a condition.',
      args: [{ desc: 'Where to count.' }, { desc: 'The condition: a number, text, a reference or an expression like `">10"`.' }],
      returns: 'The number of matching cells.',
      description: 'The condition is not case-sensitive. Operators: `">10"`, `"<=5"`, `"<>0"`; `"<>"` means non-empty, `""` means empty; wildcards `*` and `?`; a value from a cell - `">"&D1`; a date - `">="&DATE(2025,3,1)`. To search for the character `*` or `?` itself, put `~` before it.',
      examples: [
        { explain: 'Greater than 1 - the values 5 and 2.' },
        { formula: '=COUNTIF(A1:A4,"honey")', sheet: [['Honey'], ['tea'], ['HONEY'], []], explain: 'Case does not matter.' },
        { explain: '`"<>"` - all non-empty cells, zero included.' },
        { formula: '=COUNTIF(A1:A3,"?oney*")', sheet: [['Honey'], ['Honey blossom'], ['Tea']], explain: '`?` is any single character, `*` is any tail.' }
      ],
      notes: ['A text-number `"5"` and the number `5` both match the criterion `5` - they are counted alike.', 'For several conditions - `COUNTIFS`.'],
      keywords: ['count by condition', 'count if', 'countif', 'criteria']
    },
    countifs: {
      title: 'COUNTIFS',
      summary: 'Counts rows where all the conditions are met.',
      args: [{ desc: 'Where to check the first condition.' }, { desc: 'The condition: a number, text, a reference, an expression like `">10"`.' }, { desc: 'Optional: further pairs. Conditions are combined with **AND**.' }],
      returns: 'The number of rows that meet all the conditions.',
      description: 'The ranges must be the same size. Criteria work as in `COUNTIF`. Two conditions on one column give an interval: `COUNTIFS(A:A,">=10",A:A,"<20")`.',
      examples: [
        { formula: '=COUNTIFS(A1:A4,"Honey",B1:B4,">1")', sheet: [['Honey', 1], ['Honey', 2], ['Tea', 3], ['Honey', 5]], explain: '"Honey" and B > 1 - rows 2 and 4.' },
        { explain: 'The interval [10; 20) - two conditions on one range.' }
      ],
      notes: ['Ranges of different sizes - `#VALUE!`.'],
      keywords: ['count multiple conditions', 'countifs', 'count with several criteria']
    },
    averageif: {
      title: 'AVERAGEIF',
      summary: 'The average of cells that meet one condition.',
      args: [{ desc: 'Where to check the condition.' }, { desc: 'The condition: a number, text, a reference or an expression like `">10"`.' }, { desc: 'Optional: what to average, if not `range` itself.' }],
      returns: 'A number. If nothing matched - `#DIV/0!`.',
      description: 'Like `SUMIF`, but an average. Empty and text cells in the averaging range are skipped. The criteria are the same: operators, `"<>"`, `*`/`?`, `">"&D1`, dates.',
      examples: [
        { formula: '=AVERAGEIF(A1:A4,"Honey",B1:B4)', sheet: [['Honey', 10], ['Tea', 20], ['Honey', 30], ['Coffee', 5]], explain: '(10+30)/2.' },
        { explain: 'Nothing matches - there is no average.' }
      ],
      notes: ['Wrap it in `IFERROR` if "no data" is possible.'],
      keywords: ['average by condition', 'averageif', 'conditional average']
    },
    averageifs: {
      title: 'AVERAGEIFS',
      summary: 'The average of cells that meet all the conditions.',
      args: [{ desc: 'What to average (first, as in `SUMIFS`).' }, { desc: 'Where to check the first condition.' }, { desc: 'The condition.' }, { desc: 'Optional: further pairs (**AND**).' }],
      returns: 'A number; if nothing matched - `#DIV/0!`.',
      description: 'All ranges must be the same size. Rows where the value to average is text or empty are skipped.',
      examples: [
        { formula: '=AVERAGEIFS(C1:C4,A1:A4,"Honey",B1:B4,">=2")', sheet: [['Honey', 1, 10], ['Honey', 2, 20], ['Tea', 3, 30], ['Honey', 3, 40]], explain: 'Rows 2 and 4: (20+40)/2.' },
        { formula: '=AVERAGEIFS(C1:C2,A1:A2,"Cheese")', sheet: [['Honey', 1, 10], ['Tea', 3, 30]], explain: 'There are no "Cheese" rows.' }
      ],
      keywords: ['average multiple conditions', 'averageifs', 'average with several criteria']
    },
    maxifs: {
      title: 'MAXIFS',
      summary: 'The largest value among the rows that meet the conditions.',
      args: [{ desc: 'Where to look for the maximum.' }, { desc: 'Where to check the first condition.' }, { desc: 'The condition.' }, { desc: 'Optional: further pairs (**AND**).' }],
      returns: 'A number; if no row matched - `0`.',
      description: 'Replaces the array formula `MAX(IF(…))`. The ranges must be the same size. Available in Excel 2019 / Microsoft 365.',
      examples: [
        { formula: '=MAXIFS(B1:B4,A1:A4,"Honey")', sheet: [['Honey', 10], ['Tea', 20], ['Honey', 30], ['Coffee', 5]], explain: 'The maximum among "Honey" rows only.' },
        { formula: '=MAXIFS(B1:B2,A1:A2,"Cheese")', sheet: [['Honey', 10], ['Tea', 20]], explain: 'Nothing matched - `0`, not an error.' }
      ],
      notes: ['A zero for "no matches" is easy to mistake for a real value.'],
      keywords: ['max by condition', 'maxifs', 'conditional maximum']
    },
    minifs: {
      title: 'MINIFS',
      summary: 'The smallest value among the rows that meet the conditions.',
      args: [{ desc: 'Where to look for the minimum.' }, { desc: 'Where to check the first condition.' }, { desc: 'The condition.' }, { desc: 'Optional: further pairs (**AND**).' }],
      returns: 'A number; if no row matched - `0`.',
      description: 'The twin of `MAXIFS`. Replaces `MIN(IF(…))` as an array formula.',
      examples: [
        { formula: '=MINIFS(B1:B4,A1:A4,"Honey")', sheet: [['Honey', 10], ['Tea', 20], ['Honey', 30], ['Coffee', 5]], explain: 'The minimum among "Honey" rows only.' },
        { formula: '=MINIFS(B1:B2,A1:A2,"Cheese")', sheet: [['Honey', 10], ['Tea', 20]], explain: 'Nothing matched - `0`.' }
      ],
      keywords: ['min by condition', 'minifs', 'conditional minimum']
    },
    min: {
      title: 'MIN',
      summary: 'Returns the smallest number.',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'The smallest number; if there are no numbers - `0`.',
      description: 'Text and empty cells in ranges are skipped.',
      examples: [{ explain: 'The smallest.' }],
      notes: ['A range with no numbers gives `0`, not an error - easy to mistake for a real minimum.'],
      keywords: ['minimum', 'smallest', 'lowest']
    },
    max: {
      title: 'MAX',
      summary: 'Returns the largest number.',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'The largest number; if there are no numbers - `0`.',
      description: 'Text and empty cells in ranges are skipped.',
      examples: [{ explain: 'The largest.' }],
      notes: ['A range with no numbers gives `0`.'],
      keywords: ['maximum', 'largest', 'highest']
    },
    median: {
      title: 'MEDIAN',
      summary: 'Returns the median - the middle of an ordered set of numbers.',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number. With an even count - the average of the two middle values.',
      description: 'Unlike `AVERAGE`, it is not sensitive to outliers. Empty cells and text in ranges are skipped.',
      examples: [{ explain: 'Sorted: 1, 2, 3, 4, 100 - the middle is 3.' }, { explain: 'Even count: (2+3)/2.' }],
      keywords: ['median', 'middle', 'midpoint']
    },
    large: {
      title: 'LARGE',
      summary: 'Returns the k-th largest number in a set: 1st is the maximum, 2nd is the next one, and so on.',
      args: [{ desc: 'A range or an array of numbers.' }, { desc: 'The position from the largest: 1 is the maximum. You can pass an array `{1,2,3}`.' }],
      returns: 'A number; if `k` is an array, an array of numbers (it spills).',
      description: 'Text, empty cells and `TRUE`/`FALSE` in a range are skipped. Equal values are counted separately: in `10, 40, 40` the second largest is 40 again.',
      examples: [
        { explain: 'Values in descending order: 40, 40, 25, 10, 5 - the second one is 40 (the duplicate counts).' },
        { explain: 'An array `k` gives the three largest: 40 + 40 + 25 - the sum of the top 3 sales.' },
        { result: 'three values: 40, 40, 25', explain: 'With an array `k` the formula spills into three cells - a ready-made "top 3".' },
        { explain: 'There are five numbers, so there is no sixth largest.' }
      ],
      notes: ['`k` <= 0 or greater than the count of numbers - `#NUM!`.', '`LARGE(range,1)` equals `MAX`, and `SMALL(range,1)` equals `MIN`.', 'To show the names as well, combine it with `SORT`/`TAKE` or `INDEX`/`MATCH`.'],
      keywords: ['largest', 'top', 'top n', 'k-th largest', 'large']
    },
    small: {
      title: 'SMALL',
      summary: 'Returns the k-th smallest number in a set: 1st is the minimum, 2nd is the next one, and so on.',
      args: [{ desc: 'A range or an array of numbers.' }, { desc: 'The position from the smallest: 1 is the minimum. You can pass an array `{1,2,3}`.' }],
      returns: 'A number; if `k` is an array, an array of numbers (it spills).',
      description: 'The mirror of `LARGE`: the same rules - text, empty cells and logical values are skipped, duplicates are counted separately.',
      examples: [
        { explain: 'Ascending: 5, 10, 25, 40, 40 - the second one is 10.' },
        { explain: 'The two smallest: 5 + 10.' },
        { explain: 'The position `k` starts at 1.' }
      ],
      notes: ['`k` <= 0 or greater than the count of numbers - `#NUM!`.', 'Handy for finding a "second minimum" or the "three worst results".'],
      keywords: ['smallest', 'worst', 'bottom n', 'k-th smallest', 'small']
    },
    'rank.eq': {
      title: 'RANK.EQ',
      summary: 'Returns the rank of a number in a list; for ties - the same (highest) rank.',
      args: [{ desc: 'The number whose rank you want.' }, { desc: 'A range of numbers.' }, { desc: '`0` or omitted - descending (largest = 1); any other number - ascending.' }],
      returns: 'A number - the rank.',
      description: 'Equal values get the same rank, and the next rank is skipped: for `90, 90, 85` the ranks are 1, 1, 3. Text and empty cells in `ref` are skipped.',
      examples: [
        { explain: 'Two numbers of 90 are ahead - 85 is in third place.' },
        { explain: 'A tie: both 90s share 1st place, and there is no 2nd in the list.' },
        { explain: '`order = 1` - count from the smallest: 60 is the minimum.' },
        { result: 'array of ranks: 1, 3, 1, 4, 5', explain: 'The first argument is a range: the formula spills and ranks the whole list at once.' },
        { explain: 'The number 77 is not in the list.' }
      ],
      notes: ['The number is not among `ref` - `#N/A`.', 'The old name `RANK` works the same way - kept for compatibility.', 'If you need the average rank for ties - `RANK.AVG`.', 'A ranking without gaps and ties is built with `COUNTIFS`.'],
      keywords: ['rank', 'place', 'rating', 'ranking', 'rank.eq']
    },
    'rank.avg': {
      title: 'RANK.AVG',
      summary: 'Returns the rank of a number in a list; for ties - the average of the ranks taken.',
      args: [{ desc: 'The number whose rank you want.' }, { desc: 'A range of numbers.' }, { desc: '`0` or omitted - descending; any other number - ascending.' }],
      returns: 'A number; for ties it can be fractional (for example, 1.5).',
      description: 'It differs from `RANK.EQ` only for ties: for `90, 90, 85` both 90s get (1 + 2) / 2 = 1.5, and 85 gets 3.',
      examples: [
        { explain: 'Two numbers share places 1 and 2 - they get 1.5 each.' },
        { explain: 'With no tie the result is the same as `RANK.EQ`.' },
        { explain: 'The number 77 is not in the list.' }
      ],
      notes: ['The number is not among `ref` - `#N/A`.', 'The sum of the ranks of all items is always 1 + 2 + … + n - handy for statistical tests.'],
      keywords: ['rank', 'average rank', 'tie', 'rank.avg']
    },
    'mode.sngl': {
      title: 'MODE.SNGL',
      summary: 'Returns the mode - the most frequent number in a set.',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number. If several values occur equally often - the one that comes first in the list.',
      description: 'Text and empty cells in a range are skipped. If nothing repeats at all - `#N/A`.',
      examples: [
        { explain: 'The number 3 occurs three times.' },
        { explain: 'A tie by frequency - the first one encountered is taken.' },
        { explain: 'There are no repeats.' }
      ],
      notes: ['For several modes at once there is `MODE.MULT` (not in this reference yet).', 'The old name `MODE` works the same way - kept for compatibility.', 'There is no mode for text: use `UNIQUE` + `COUNTIF` + `SORTBY` or a PivotTable.'],
      keywords: ['mode', 'most frequent', 'most common', 'mode.sngl']
    },
    'percentile.inc': {
      title: 'PERCENTILE.INC',
      summary: 'Returns the k-th percentile of a set, with k from 0 to 1 inclusive.',
      args: [{ desc: 'A range or an array of numbers.' }, { desc: 'A fraction from 0 to 1: `0.25` is the 25th percentile.' }],
      returns: 'A number; between neighboring values it is found by linear interpolation.',
      description: '`k = 0` gives the minimum, `k = 1` the maximum, `k = 0.5` the median. The position is calculated as `k × (n − 1)` counted from zero; if it is fractional, the value is taken proportionally between the neighbors.',
      examples: [
        { explain: 'Position 0.25 × 4 = 1 (from zero) - the second number, 2.' },
        { explain: 'Position 0.4: 1 + 0.4 × (2 − 1) = 1.4.' },
        { explain: '`k` is outside the range 0…1.' }
      ],
      notes: ['`k` less than 0 or greater than 1 - `#NUM!`.', 'The old name `PERCENTILE` works the same way - kept for compatibility.', 'The version without the endpoints - `PERCENTILE.EXC`.'],
      keywords: ['percentile', 'quantile', 'percentile.inc', 'inclusive']
    },
    'percentile.exc': {
      title: 'PERCENTILE.EXC',
      summary: 'Returns the k-th percentile of a set, with k strictly between 0 and 1.',
      args: [{ desc: 'A range or an array of numbers.' }, { desc: 'A fraction strictly between 0 and 1.' }],
      returns: 'A number; linear interpolation.',
      description: 'The position is calculated as `k × (n + 1)` (counted from one). If it falls outside the set - `#NUM!`, so the minimum and maximum cannot be obtained, and for small sets extreme values of `k` are unavailable too.',
      examples: [
        { explain: 'Position 0.25 × 6 = 1.5 - halfway between 1 and 2.' },
        { explain: 'The middle - the median.' },
        { explain: 'Position 0.6 is less than 1 - outside the set.' }
      ],
      notes: ['`k` = 0, 1 or too close to them for the size of the set - `#NUM!`.', 'On the same data the result differs from `PERCENTILE.INC` - it is not a mistake, just a different method.'],
      keywords: ['percentile', 'quantile', 'exclusive', 'percentile.exc']
    },
    'quartile.inc': {
      title: 'QUARTILE.INC',
      summary: 'Returns a quartile of a set (inclusive method): 0 is the minimum, 1 is Q1, 2 is the median, 3 is Q3, 4 is the maximum.',
      args: [{ desc: 'A range or an array of numbers.' }, { desc: 'The quartile number from 0 to 4.' }],
      returns: 'A number.',
      description: 'The same as `PERCENTILE.INC` with `k = quart / 4`. Quartiles are robust to outliers, so they are used to build a box plot and to cut off outliers (the 1.5 × IQR rule).',
      examples: [
        { explain: 'The first quartile of salaries: between 35 and 40, position 1.25.' },
        { explain: 'The median: (40 + 50) / 2.' },
        { explain: '4 is the maximum; 0 would give the minimum.' },
        { explain: 'Valid numbers are 0…4.' }
      ],
      notes: ['`quart` outside 0…4 - `#NUM!`.', 'The old name `QUARTILE` works the same way - kept for compatibility.', 'The interquartile range: `=QUARTILE.INC(r,3)-QUARTILE.INC(r,1)`.'],
      keywords: ['quartile', 'quartile.inc', 'interquartile', 'outliers', 'IQR']
    },
    'quartile.exc': {
      title: 'QUARTILE.EXC',
      summary: 'Returns a quartile of a set (exclusive method): 1 is Q1, 2 is the median, 3 is Q3.',
      args: [{ desc: 'A range or an array of numbers.' }, { desc: 'The quartile number: 1, 2 or 3.' }],
      returns: 'A number.',
      description: 'The same as `PERCENTILE.EXC` with `k = quart / 4`. The minimum and maximum are not supported.',
      examples: [
        { explain: 'Position 0.25 × 6 = 1.5.' },
        { explain: 'Position 4.5: between 4 and 5.' },
        { explain: 'For `.EXC` only 1…3 are valid.' }
      ],
      notes: ['`quart` other than 1, 2, 3 - `#NUM!`.', 'The result differs from `QUARTILE.INC` on the same data - they are different methods.'],
      keywords: ['quartile', 'quartile.exc', 'exclusive']
    },
    'stdev.s': {
      title: 'STDEV.S',
      summary: 'The standard deviation of a sample (divisor n − 1).',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number - the "typical spread" of values around the mean, in the units of the data itself.',
      description: 'Use it when the data is a sample from a larger population (the grades of a few students from a year group). Text and empty cells in ranges are skipped. It is the square root of `VAR.S`.',
      examples: [
        { explain: 'The mean is 3; the sum of squared deviations is 10; √(10 / 4).' },
        { explain: 'With one number you cannot divide by n − 1 = 0.' },
        { explain: 'All the values are equal - there is no spread.' }
      ],
      notes: ['Fewer than two numbers - `#DIV/0!`.', 'The old name `STDEV` works the same way - kept for compatibility.', 'If the data is the whole population, you need `STDEV.P`.', 'When comparing the spread of two sets, remember: `STDEV.S` is measured in the same units as the data.'],
      keywords: ['standard deviation', 'spread', 'sample', 'stdev', 'sigma']
    },
    'stdev.p': {
      title: 'STDEV.P',
      summary: 'The standard deviation of an entire population (divisor n).',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number.',
      description: 'Use it when the range holds the whole population (all employees of a department, not a part of them). The square root of `VAR.P`. Always slightly smaller than `STDEV.S` on the same data.',
      examples: [
        { explain: 'The sum of squared deviations is 10; √(10 / 5).' },
        { explain: 'One number: no spread, and no division by zero here.' }
      ],
      notes: ['An empty set - `#DIV/0!`.', 'The old name `STDEVP` works the same way - kept for compatibility.', 'If in doubt, use `STDEV.S`.'],
      keywords: ['standard deviation', 'population', 'stdevp', 'stdev.p']
    },
    'var.s': {
      title: 'VAR.S',
      summary: 'The variance of a sample (divisor n − 1).',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number - the mean squared deviation from the mean (in squared units of the data).',
      description: 'The square of `STDEV.S`. Text and empty cells in ranges are skipped. Variance is convenient in calculations, but for explaining to people the standard deviation is better - it is in the same units.',
      examples: [
        { explain: 'The sum of squared deviations is 10, divided by 4.' },
        { explain: 'One number - division by 0.' }
      ],
      notes: ['Fewer than two numbers - `#DIV/0!`.', 'The old name `VAR` works the same way - kept for compatibility.', 'For the whole population - `VAR.P`.'],
      keywords: ['variance', 'sample', 'var', 'var.s']
    },
    'var.p': {
      title: 'VAR.P',
      summary: 'The variance of an entire population (divisor n).',
      args: [{ desc: 'A number or a range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number.',
      description: 'The square of `STDEV.P`. Use it when the data is the whole population, not a sample.',
      examples: [
        { explain: 'The sum of squared deviations is 10, divided by 5.' },
        { explain: 'Identical numbers - zero variance.' }
      ],
      notes: ['An empty set - `#DIV/0!`.', 'The old name `VARP` works the same way - kept for compatibility.'],
      keywords: ['variance', 'population', 'varp', 'var.p']
    }
  }
});
