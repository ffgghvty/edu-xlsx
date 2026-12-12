/* EN: reference "Logical" and "Information" (data/reference/10-functions.js, categories logical, information). Stage 22 translation. */
App.i18n.content('en', {
  categories: {
    logical: { title: 'Logical functions', description: 'Conditions, AND/OR, error handling.' },
    information: { title: 'Information functions', description: 'Check a value\'s type, emptiness, or error.' }
  },
  entries: {
    if: {
      title: 'IF',
      summary: 'Returns one value if a condition is true and another if it is not.',
      args: [{ desc: 'The condition.' }, { desc: 'What to return when it is `TRUE`.' }, { desc: 'What to return when it is `FALSE`; if omitted, `FALSE`.' }],
      returns: 'The value of one of the two branches; only the chosen branch is evaluated.',
      description: 'The basis of branching. Combine conditions with `AND`, `OR`, `NOT`; branches can be nested inside each other.',
      examples: [{ explain: '72 ≥ 50, so the first branch is returned.' }, { explain: 'The third argument is omitted, so `FALSE` is returned.' }],
      keywords: ['if', 'condition', 'branching', 'conditional']
    },
    and: {
      title: 'AND',
      summary: 'True if all conditions are true.',
      args: [{ desc: 'A condition or a range of logical values.' }, { desc: 'Optional: more conditions.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'In ranges, text and empty cells are skipped; if there are no logical values at all, the result is `#VALUE!`.',
      examples: [{ explain: 'Both conditions are met.' }],
      keywords: ['and', 'all conditions', 'both']
    },
    or: {
      title: 'OR',
      summary: 'True if at least one condition is true.',
      args: [{ desc: 'A condition or a range of logical values.' }, { desc: 'Optional: more conditions.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'The rules for ranges are the same as for `AND`.',
      examples: [{ explain: 'Neither condition is met.' }],
      keywords: ['or', 'any condition', 'either']
    },
    not: {
      title: 'NOT',
      summary: 'Changes `TRUE` to `FALSE` and vice versa.',
      args: [{ desc: 'A value or a condition.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'The number `0` counts as `FALSE`, any other number as `TRUE`.',
      examples: [{ explain: 'The condition is true, and `NOT` flips it.' }],
      keywords: ['not', 'negation', 'invert']
    },
    xor: {
      title: 'XOR',
      summary: 'Exclusive OR: true if an odd number of arguments are true.',
      args: [{ desc: 'A condition or a range.' }, { desc: 'Optional: more conditions.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'With two arguments it means "exactly one of the two". With three or more it means "an odd number are true", not "exactly one".',
      examples: [{ explain: 'Exactly one is true.' }, { explain: 'Three true values is an odd count.' }],
      keywords: ['exclusive or', 'xor']
    },
    iferror: {
      title: 'IFERROR',
      summary: 'Returns a fallback value if the formula produced any error.',
      args: [{ desc: 'A formula that may return an error.' }, { desc: 'What to return instead of the error.' }],
      returns: 'The result of `value` or `value_if_error`.',
      description: 'Catches all errors (`#DIV/0!`, `#N/A`, `#VALUE!` …) and hides real bugs. For `#N/A` alone, `IFNA` is better.',
      examples: [{ explain: 'Division by zero is replaced with zero.' }],
      keywords: ['error handling', 'hide error', 'trap error']
    },
    ifna: {
      title: 'IFNA',
      summary: 'Returns a fallback value only if the result is `#N/A`.',
      args: [{ desc: 'A formula that may return `#N/A`.' }, { desc: 'What to return instead of `#N/A`.' }],
      returns: 'The result of `value` or `value_if_na`.',
      description: 'Other errors pass through, which makes it more precise than `IFERROR`. Typical use: `IFNA(VLOOKUP(…), "none")`.',
      examples: [
        { formula: '=IFNA(7,"none")', explain: 'Not an error, so the value is returned as is.' },
        { formula: '=IFNA(1/0,"none")', explain: 'A different error is not caught.' }
      ],
      keywords: ['n/a', 'not found', 'missing']
    },
    true: {
      title: 'TRUE',
      summary: 'Returns the logical value `TRUE`.',
      returns: '`TRUE`.',
      description: 'You can type the word `TRUE` without parentheses. In arithmetic, `TRUE` equals `1`.',
      examples: [{ explain: '`TRUE` is converted to 1.' }],
      keywords: ['true', 'boolean']
    },
    false: {
      title: 'FALSE',
      summary: 'Returns the logical value `FALSE`.',
      returns: '`FALSE`.',
      description: 'You can type the word `FALSE` without parentheses. In arithmetic, `FALSE` equals `0`.',
      examples: [{ explain: '`FALSE` is converted to 0.' }],
      keywords: ['false', 'boolean']
    },
    ifs: {
      title: 'IFS',
      summary: 'Checks conditions in order and returns the value for the first true one.',
      args: [{ desc: 'The first condition.' }, { desc: 'What to return if it is true.' }, { desc: 'Optional: the next "condition, value" pairs.' }],
      returns: 'The value of the first true condition, or `#N/A` if none is true.',
      description: 'Replaces a chain of nested `IF`. There is no "else" branch; to get one, put `TRUE` as the last condition.',
      examples: [{ explain: '90 is not reached, 70 is.' }, { explain: 'No condition is true.' }],
      notes: ['Conditions are checked from top to bottom, so order matters: put the strictest first.', 'An odd number of arguments is an error.'],
      keywords: ['multiple conditions', 'nested if', 'case when']
    },
    switch: {
      title: 'SWITCH',
      summary: 'Compares an expression with a list of values and returns the matching result.',
      args: [{ desc: 'What we compare.' }, { desc: 'A value to compare with.' }, { desc: 'The result on a match.' }, { desc: 'Optional: the result if nothing matches (the last single argument).' }],
      returns: 'The result of the first match, `default`, or `#N/A`.',
      description: 'Like `IFS`, but it tests one expression for equality: more compact than many `IF(A1=…)`.',
      examples: [
        { formula: '=SWITCH(A1,1,"Low",2,"Medium",3,"High","—")', result: 'Medium', explain: 'Matched the second value.' },
        { formula: '=SWITCH(A1,1,"Low",2,"Medium","other")', result: 'other', explain: 'No match, so `default` was returned.' }
      ],
      notes: ['Without `default` and without a match it gives `#N/A`.', 'It only fits equality; for ranges and inequalities use `IFS`.'],
      keywords: ['case', 'switch', 'lookup value', 'map value']
    },
    isnumber: {
      title: 'ISNUMBER',
      summary: 'Checks whether a value is a number.',
      args: [{ desc: 'Any value or cell.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'Dates and times are numbers too. A number stored as text is **not** a number.',
      examples: [{ explain: 'A number.' }, { explain: 'Text in quotes is not a number.' }],
      notes: ['A common "it does not calculate" diagnosis: `ISNUMBER` gives `FALSE`.'],
      keywords: ['is number', 'data type', 'numeric']
    },
    istext: {
      title: 'ISTEXT',
      summary: 'Checks whether a value is text.',
      args: [{ desc: 'Any value or cell.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'An empty cell is not text; an empty string `""` from a formula is text.',
      examples: [{ sheet: [['honey']], explain: 'Text.' }, { explain: 'A number.' }],
      keywords: ['is text', 'data type', 'string']
    },
    isblank: {
      title: 'ISBLANK',
      summary: 'Checks whether a cell is empty.',
      args: [{ desc: 'A cell reference.' }],
      returns: '`TRUE` or `FALSE`.',
      description: '`TRUE` only for a truly empty cell. A cell with a formula that returned `""` is not considered empty.',
      examples: [{ explain: 'Nothing is entered.' }, { explain: '`0` is a value.' }],
      notes: ['To check "empty or `""`", use `A1=""`.'],
      keywords: ['empty cell', 'blank', 'null']
    },
    iserror: {
      title: 'ISERROR',
      summary: 'Checks whether a value is any error.',
      args: [{ desc: 'A value or a formula.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'Catches **all** kinds of errors, including `#N/A`. `IFERROR` is often more convenient.',
      examples: [{ explain: 'Division by zero gives `#DIV/0!`.' }, { explain: 'No error.' }],
      keywords: ['is error', 'check error', 'has error']
    },
    isna: {
      title: 'ISNA',
      summary: 'Checks whether a value is the `#N/A` error.',
      args: [{ desc: 'A value or a formula.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'Only `#N/A`, meaning "not found". Other errors (`#DIV/0!`, `#VALUE!`) give `FALSE`.',
      examples: [{ explain: '`NA()` returns `#N/A`.' }, { explain: '`#DIV/0!` is not `#N/A`.' }],
      keywords: ['not found', 'n/a', 'is na']
    },
    islogical: {
      title: 'ISLOGICAL',
      summary: 'Checks whether a value is logical (`TRUE`/`FALSE`).',
      args: [{ desc: 'A value or a cell.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'The text `"TRUE"` is not a logical value.',
      examples: [{ explain: 'A comparison gives a logical value.' }, { explain: 'Text in quotes, not a logical value.' }],
      keywords: ['logical', 'boolean', 'is logical']
    },
    iseven: {
      title: 'ISEVEN',
      summary: 'Checks whether a number is even.',
      args: [{ desc: 'A number; the fractional part is dropped.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'For non-numeric values the result is `#VALUE!`.',
      examples: [{ explain: 'Even.' }, { explain: 'Odd.' }],
      notes: ['Alternative: `MOD(A1,2)=0`.'],
      keywords: ['even', 'is even', 'parity']
    },
    isodd: {
      title: 'ISODD',
      summary: 'Checks whether a number is odd.',
      args: [{ desc: 'A number; the fractional part is dropped.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'The pair of `ISEVEN`.',
      examples: [{ explain: 'Odd.' }, { explain: 'Even.' }],
      notes: ['Handy for "zebra" shading and for picking every second row.'],
      keywords: ['odd', 'is odd', 'parity']
    },
    na: {
      title: 'NA',
      summary: 'Returns the `#N/A` error.',
      returns: 'The `#N/A` error.',
      description: 'Deliberately marks "no data": a chart skips such a point instead of drawing it as zero.',
      examples: [{ explain: '`NA()` is `#N/A`.' }],
      notes: ['The parentheses are required; there are no arguments.'],
      keywords: ['n/a', 'no data', 'not available']
    }
  }
});
