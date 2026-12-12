/* EN: reference "Math" (data/reference/10-functions.js, category math). Stage 22 translation. */
App.i18n.content('en', {
  categories: { math: { title: 'Math functions', description: 'Sums, rounding, arithmetic.' } },
  entries: {
    sum: {
      title: 'SUM',
      summary: 'Adds up the numbers in its arguments and ranges.',
      args: [{ desc: 'The first number or [[range|range]] to add.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number: the sum of the arguments. Text and logical values inside ranges are skipped.',
      description: 'The most common Excel function. To insert it quickly: {{Home › AutoSum}}.',
      examples: [{ explain: 'Three cells are added up.' }, { explain: 'Text in the range is skipped.' }],
      notes: ['A number stored as text inside a range is not added; as a direct argument, `"3"` is converted to a number.', 'An error in any cell of the range returns that same error.'],
      keywords: ['sum', 'add', 'total', 'add up']
    },
    sumif: {
      title: 'SUMIF',
      summary: 'Adds the cells that meet one condition.',
      args: [{ desc: 'Where to check the condition.' }, { desc: 'The condition: a number, text, a cell reference, or an expression such as `">10"`.' }, { desc: 'Optional: what to add if it is not `range` itself. The size is taken from the top-left cell.' }],
      returns: 'A number: the sum of the matching cells.',
      description: 'The one-condition version of `SUMIFS`. In `SUMIF` the sum range comes **last**, in `SUMIFS` it comes first. Criteria: `5` or `"honey"` means equal (case-insensitive); `">10"`, `"<=5"`, `"<>0"` are comparisons; `"<>"` means non-empty; `""` means empty; `"h*"`, `"?oney"` are wildcards (`*` is any string of characters, `?` is one character). Condition from a cell: `">"&D1`. Condition on a date: `">="&DATE(2025,3,1)`.',
      examples: [
        { explain: 'The values themselves greater than 1 are added: 5 and 2.' },
        { formula: '=SUMIF(A1:A4,"Honey",B1:B4)', sheet: [['Honey', 10], ['Tea', 20], ['honey', 30], ['Coffee', 5]], explain: 'Case does not matter: "Honey" and "honey".' },
        { formula: '=SUMIF(A1:A4,"h*",B1:B4)', sheet: [['Honey', 10], ['Tea', 20], ['Hemp', 30], ['Coffee', 5]], explain: 'The `*` wildcard: everything that starts with "h".' },
        { explain: 'The threshold comes from cell C1 (2): 5 and 3 are added.' }
      ],
      notes: ['A number stored as text in `range` is not compared as a number by the condition `">1"` and will not be included in the sum.', 'No matches: the result is `0`, not an error.'],
      keywords: ['sum by condition', 'sumif', 'sum if', 'criteria', 'conditional sum']
    },
    sumifs: {
      title: 'SUMIFS',
      summary: 'Adds the cells that meet several conditions at once.',
      args: [{ desc: 'What to add.' }, { desc: 'Where to check the first condition.' }, { desc: 'The condition: a number, text, a reference, or an expression such as `">10"`.' }, { desc: 'Optional: the next pairs. All conditions are combined with **AND**.' }],
      returns: 'A number: the sum of the rows where all conditions are met.',
      description: 'A sum with several "AND" conditions. All ranges must be **the same size**, otherwise `#VALUE!`. The criteria are the same as in `SUMIF`: `">10"`, `"<>"`, `"h*"`, `">="&D1`, dates via `">="&DATE(…)`. An `OR` condition on one field is the sum of two `SUMIFS` or `SUMPRODUCT`.',
      examples: [
        { formula: '=SUMIFS(B1:B4,A1:A4,"Honey")', sheet: [['Honey', 10], ['Tea', 20], ['Honey', 30], ['Coffee', 5]], explain: 'The sum over the rows where column A holds "Honey".' },
        { formula: '=SUMIFS(C1:C4,A1:A4,"Honey",B1:B4,">=2")', sheet: [['Honey', 1, 10], ['Honey', 2, 20], ['Tea', 3, 30], ['Honey', 3, 40]], explain: 'Two conditions together: "Honey" and B ≥ 2, which are rows 2 and 4.' },
        { explain: '`"<>"` matches only the non-empty cells in A.' }
      ],
      notes: ['The argument order differs from `SUMIF`: the sum range comes first.', 'Ranges of different sizes give `#VALUE!`.'],
      keywords: ['condition', 'sum by condition', 'sumifs', 'multiple conditions', 'conditional sum']
    },
    product: {
      title: 'PRODUCT',
      summary: 'Multiplies the numbers in its arguments and ranges.',
      args: [{ desc: 'The first number or range.' }, { desc: 'Optional: more numbers or ranges.' }],
      returns: 'A number: the product. Text and empty cells in ranges are skipped.',
      description: 'Like `SUM`, but it multiplies. Handy for chains of coefficients.',
      examples: [{ explain: '2 × 3 × 4.' }],
      keywords: ['product', 'multiply']
    },
    sumproduct: {
      title: 'SUMPRODUCT',
      summary: 'Multiplies arrays element by element and adds up the products.',
      args: [{ desc: 'The first array or range.' }, { desc: 'Optional: more arrays **of the same size**.' }],
      returns: 'A number. Non-numeric elements are treated as zeros; different sizes give `#VALUE!`.',
      description: 'The classic "price × quantity" in one formula. With logical conditions it works as a flexible `SUMIFS`: `SUMPRODUCT((A1:A4="Honey")*B1:B4)`. A comparison gives `TRUE`/`FALSE`, and multiplying turns them into 1/0. For "OR", add the conditions (`+`); for "AND", multiply them (`*`).',
      examples: [
        { explain: '1·4 + 2·5 + 3·6.' },
        { formula: '=SUMPRODUCT((A1:A4="Honey")*B1:B4)', sheet: [['Honey', 10], ['Tea', 20], ['Honey', 30], ['Coffee', 5]], explain: 'The condition gives 1/0, and multiplication cuts off the other rows.' },
        { formula: '=SUMPRODUCT((A1:A4="Honey")+(A1:A4="Tea"),B1:B4)', sheet: [['Honey', 10], ['Tea', 20], ['Honey', 30], ['Coffee', 5]], explain: '"OR" by adding the conditions.' }
      ],
      notes: ['If a logical array is passed as a **separate argument** (after a comma), it is not turned into 1/0 and is treated as zero, so multiply with `*`.', 'Does not need `Ctrl+Shift+Enter`: it handles arrays by itself.'],
      keywords: ['sum of products', 'dot product', 'revenue', 'sumproduct']
    },
    round: {
      title: 'ROUND',
      summary: 'Rounds a number to a given number of digits.',
      args: [{ desc: 'What to round.' }, { desc: 'How many decimal places to keep; `0` rounds to a whole number, a negative value rounds to tens, hundreds.' }],
      returns: 'The rounded number. Halves are rounded "away from zero".',
      description: 'It changes the value itself, unlike a number format, which only hides the digits.',
      examples: [{ explain: 'A half goes up.' }, { explain: 'For negatives: "away from zero".' }, { explain: 'A negative `num_digits` rounds to hundreds.' }],
      keywords: ['round', 'rounding']
    },
    roundup: {
      title: 'ROUNDUP',
      summary: 'Rounds a number "away from zero" to a given number of digits.',
      args: [{ desc: 'What to round.' }, { desc: 'How many digits to keep.' }],
      returns: 'A number rounded toward the larger absolute value.',
      description: 'Any non-zero remainder increases the last digit. For negative numbers the result is even more negative.',
      examples: [{ explain: 'A remainder of 0.1 still goes up.' }, { explain: '"Away from zero" for negatives.' }],
      keywords: ['round up', 'ceiling']
    },
    rounddown: {
      title: 'ROUNDDOWN',
      summary: 'Rounds a number "toward zero" to a given number of digits.',
      args: [{ desc: 'What to round.' }, { desc: 'How many digits to keep.' }],
      returns: 'A number rounded toward zero (the remainder is dropped).',
      description: 'It simply drops the extra digits. For negatives it differs from `INT`.',
      examples: [{ explain: 'The remainder is dropped.' }, { explain: 'Toward zero, not down.' }],
      keywords: ['round down', 'truncate', 'drop']
    },
    abs: {
      title: 'ABS',
      summary: 'Returns the absolute value of a number (without the sign).',
      args: [{ desc: 'A number.' }],
      returns: 'A non-negative number.',
      description: 'Useful for "deviation regardless of direction". The function name is the same in every language: `ABS`.',
      examples: [{ explain: 'The sign is removed.' }],
      keywords: ['absolute value', 'modulus', 'no sign']
    },
    int: {
      title: 'INT',
      summary: 'Rounds a number down to the nearest integer.',
      args: [{ desc: 'A number.' }],
      returns: 'The largest integer not greater than the number.',
      description: 'For negatives it goes to the larger absolute value: `INT(-1.5)` = `-2`, not `-1`. The fractional part: `x - INT(x)`.',
      examples: [{ explain: 'Down.' }, { explain: 'Down means toward −2.' }],
      keywords: ['integer part', 'drop fraction', 'floor', 'whole number']
    },
    mod: {
      title: 'MOD',
      summary: 'Returns the remainder of a division.',
      args: [{ desc: 'The dividend.' }, { desc: 'The divisor; `0` gives `#DIV/0!`.' }],
      returns: 'The remainder; its sign matches the sign of the divisor.',
      description: 'Check for evenness: `MOD(n,2)=0`. For negatives the remainder follows the sign of the divisor.',
      examples: [{ explain: '10 = 3·3 + 1.' }, { explain: 'The sign is the same as the divisor (2).' }],
      notes: ['The sign of the result differs from the `%` operator in some programming languages.'],
      keywords: ['remainder', 'modulo', 'division', 'even', 'odd']
    },
    power: {
      title: 'POWER',
      summary: 'Raises a number to a power.',
      args: [{ desc: 'The base.' }, { desc: 'The exponent.' }],
      returns: 'A number. Equivalent to the `^` operator.',
      description: '`POWER(2,3)` and `2^3` give the same result. A fractional power is a root: `POWER(9,0.5)` = `3`.',
      examples: [{ explain: '2 to the tenth power.' }],
      keywords: ['power', 'exponent', 'raise']
    },
    sqrt: {
      title: 'SQRT',
      summary: 'Returns the square root.',
      args: [{ desc: 'A non-negative number.' }],
      returns: 'A number; for negatives, `#NUM!`.',
      description: 'For a root of another degree, use `POWER` or `^`.',
      examples: [{ explain: 'The root of 16.' }, { explain: 'A negative number has no square root.' }],
      keywords: ['square root', 'root']
    },
    trunc: {
      title: 'TRUNC',
      summary: 'Drops the fractional part (or digits) without rounding.',
      args: [{ desc: 'A number.' }, { desc: 'Optional: how many digits to keep; `0` by default.' }],
      returns: 'A number.',
      description: 'It simply cuts off the extra **toward zero**. The difference from `INT`: for negatives `TRUNC(-3.7)` = `-3`, while `INT(-3.7)` = `-4`.',
      examples: [{ explain: 'The fractional part is dropped.' }, { explain: 'Toward zero, not down (`INT` would give `-4`).' }, { explain: 'One decimal place, no rounding.' }],
      keywords: ['truncate', 'drop fractional part', 'cut off']
    },
    sign: {
      title: 'SIGN',
      summary: 'Returns the sign of a number: 1, 0 or −1.',
      args: [{ desc: 'A number.' }],
      returns: '`1` for a positive number, `0` for zero, `-1` for a negative number.',
      description: 'Useful to tell growth from decline without caring about the size: `=SIGN(B2-A2)`. Text that does not look like a number gives `#VALUE!`.',
      examples: [{ explain: 'A negative number.' }, { explain: 'Zero.' }, { explain: 'A positive number.' }],
      notes: ['Together with `ABS` it splits a number into sign and absolute value: `SIGN(x)*ABS(x) = x`.'],
      keywords: ['sign', 'positive', 'negative']
    },
    pi: {
      title: 'PI',
      summary: 'Returns the number π (3.14159265358979).',
      args: [],
      returns: 'The number π accurate to 15 digits.',
      description: 'A function with no arguments: the parentheses are required. Used in formulas for the circumference and the area of a circle.',
      examples: [{ explain: 'π rounded to hundredths.' }, { explain: 'The area of a circle with radius 2.' }],
      notes: ['You cannot write `=PI` without parentheses: it gives an error.'],
      keywords: ['pi', 'number pi', 'circle', 'circumference']
    },
    exp: {
      title: 'EXP',
      summary: 'Returns e raised to the power x (e ≈ 2.71828).',
      args: [{ desc: 'The exponent.' }],
      returns: 'The number e^x.',
      description: 'The inverse of `LN`: `LN(EXP(x))` equals x. Used in continuous compounding and exponential growth.',
      examples: [{ explain: 'The number e itself.' }, { explain: 'Any number to the power of zero is 1.' }],
      notes: ['For an arbitrary base, use `POWER` or `^`.'],
      keywords: ['exponent', 'exponential', 'number e', 'exp']
    },
    ln: {
      title: 'LN',
      summary: 'Returns the natural logarithm of a number (base e).',
      args: [{ desc: 'A positive number.' }],
      returns: 'A number.',
      description: 'The inverse of `EXP`. Good for calculating growth time: `LN(final/initial)/rate`.',
      examples: [{ explain: 'The logarithm "cancels" the exponential.' }, { explain: 'The logarithm is defined only for positive numbers.' }],
      notes: ['A number ≤ 0 gives `#NUM!`.'],
      keywords: ['natural logarithm', 'ln', 'log']
    },
    log: {
      title: 'LOG',
      summary: 'Returns the logarithm of a number to a given base (10 by default).',
      args: [{ desc: 'A positive number.' }, { desc: 'The base; 10 by default.' }],
      returns: 'A number.',
      description: 'It answers the question "to what power must the base be raised to get the number".',
      examples: [{ explain: 'Base 10: 10² = 100.' }, { explain: '2³ = 8.' }, { explain: 'A logarithm with base 1 is not defined.' }],
      notes: ['A number or base ≤ 0 gives `#NUM!`.'],
      keywords: ['logarithm', 'base', 'log']
    },
    log10: {
      title: 'LOG10',
      summary: 'Returns the base-10 logarithm of a number.',
      args: [{ desc: 'A positive number.' }],
      returns: 'A number.',
      description: 'Equal to `LOG(number, 10)`. Good for the order of magnitude: `LOG10(1000)` is 3.',
      examples: [{ explain: '10³ = 1000.' }, { explain: 'There is no logarithm for negatives.' }],
      notes: ['A number ≤ 0 gives `#NUM!`.'],
      keywords: ['base 10 logarithm', 'common logarithm', 'log10']
    },
    rand: {
      title: 'RAND',
      summary: 'Returns a random number from 0 (inclusive) to 1 (exclusive).',
      args: [],
      returns: 'A fraction, new on every recalculation.',
      description: 'A volatile function: the value changes on any change to the sheet and when you press F9. To "freeze" the result, copy the cells and paste them as values.',
      examples: [{ explain: 'Every value is strictly less than 1. The exact number is unpredictable, so we check the boundary.' }, { explain: 'The range is [0; 1).' }],
      notes: ['The parentheses are required.', 'For random integers use `RANDBETWEEN`; for a grid of random numbers use `RANDARRAY`.', 'Because of recalculation, a large number of `RAND` calls slows the workbook down.'],
      keywords: ['random number', 'random', 'rand', 'volatile']
    },
    randbetween: {
      title: 'RANDBETWEEN',
      summary: 'Returns a random integer between two bounds, inclusive.',
      args: [{ desc: 'The smallest possible integer.' }, { desc: 'The largest possible integer.' }],
      returns: 'An integer, new on every recalculation.',
      description: 'A volatile function, like `RAND`. Both bounds can come up: `RANDBETWEEN(1,6)` is a die.',
      examples: [{ explain: 'The bounds are equal, so there is only one choice.' }, { explain: 'Any roll lies within 1…6.' }],
      notes: ['`bottom` greater than `top` gives `#NUM!`.', 'The result is recalculated on every change to the sheet.'],
      keywords: ['random integer', 'dice', 'random', 'randbetween']
    }
  }
});
