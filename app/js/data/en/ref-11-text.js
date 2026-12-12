/* EN: reference "Text" (data/reference/11-text.js, category text). Stage 22 translation. */
App.i18n.content('en', {
  categories: { text: { title: 'Text functions', description: 'Joining, splitting, cleaning and formatting text.' } },
  entries: {
    left: {
      title: 'LEFT', summary: 'Returns the first characters of a string, counting from the left.',
      args: [{ desc: 'A string or a cell.' }, { desc: 'How many characters to take; the default is `1`.' }],
      returns: 'Text.',
      description: 'If `num_chars` is greater than the length of the string, the whole string is returned.',
      examples: [
        { formula: '=LEFT(A1,3)', sheet: [['Honey blend']], result: 'Hon', explain: 'The first three characters.' },
        { formula: '=LEFT(A1)', sheet: [['Tea']], result: 'T', explain: 'Without the second argument, one character is taken.' }
      ],
      notes: ['If the cell holds a number, the result is still **text**: `LEFT(12345,2)` gives the text `"12"`.'],
      keywords: ['left characters', 'start of string', 'first characters']
    },
    right: {
      title: 'RIGHT', summary: 'Returns the last characters of a string, counting from the right.',
      args: [{ desc: 'A string or a cell.' }, { desc: 'How many characters to take; the default is `1`.' }],
      returns: 'Text.',
      description: 'Handy for taking a suffix: a region code, a file extension, the last digits.',
      examples: [
        { explain: 'Two characters from the end.' },
        { explain: 'More characters were requested than exist, so the whole string is returned.' }
      ],
      keywords: ['right characters', 'end of string', 'last characters']
    },
    mid: {
      title: 'MID', summary: 'Returns characters from the middle of a string.',
      args: [{ desc: 'A string.' }, { desc: 'The character to start from; the first character is `1`.' }, { desc: 'How many characters to take.' }],
      returns: 'Text.',
      description: 'All three arguments are required (unlike `LEFT`).',
      examples: [
        { explain: 'Two characters starting from the third.' },
        { explain: 'More characters were requested than remain, so it takes everything to the end of the string.' }
      ],
      notes: ['A `start_num` less than `1` gives `#VALUE!`.'],
      keywords: ['substring', 'cut out', 'extract']
    },
    len: {
      title: 'LEN', summary: 'Returns the number of characters in a string.',
      args: [{ desc: 'A string or a cell.' }],
      returns: 'A number.',
      description: 'Counts all characters, including spaces. A number is counted by its text form.',
      examples: [
        { formula: '=LEN(A1)', sheet: [['Tea']], result: '3', explain: 'Three characters.' },
        { formula: '=LEN(A1)', sheet: [['  a  ']], result: '5', explain: 'Spaces are counted too; compare with `TRIM`.' }
      ],
      notes: ['An empty cell gives `0`.'],
      keywords: ['length', 'character count', 'number of characters']
    },
    find: {
      title: 'FIND', summary: 'Looks for a substring in a string, case-sensitive.',
      args: [{ desc: 'What to look for.' }, { desc: 'Where to look.' }, { desc: 'The character to start the search from; the default is `1`.' }],
      returns: 'A number (the position of the first character found), or `#VALUE!` if nothing is found.',
      description: '**Case matters**, and wildcards do not work. For a case-insensitive search, use `SEARCH`.',
      examples: [
        { explain: 'The first hyphen is at position 2.' },
        { explain: 'Lowercase "p" is not found: the case is different.' }
      ],
      notes: ['Wrap it in `IFERROR` if a missing substring is a normal case.'],
      keywords: ['find', 'position', 'instr', 'case sensitive']
    },
    search: {
      title: 'SEARCH', summary: 'Looks for a substring, ignoring case; allows `?` and `*`.',
      args: [{ desc: 'What to look for; you can use `?` (one character) and `*` (any characters).' }, { desc: 'Where to look.' }, { desc: 'The character to start from; the default is `1`.' }],
      returns: 'A number (the position) or `#VALUE!`.',
      description: 'Like `FIND`, but case does not matter and wildcards work.',
      examples: [
        { formula: '=SEARCH("tea",A1)', sheet: [['Green TEA']], result: '7', explain: 'Case is ignored.' },
        { formula: '=SEARCH("p*e",A1)', sheet: [['Maple']], result: '3', explain: '`*` stands for any sequence of characters.' }
      ],
      notes: ['To find a literal `?` or `*`, put `~` in front of it.'],
      keywords: ['case-insensitive search', 'wildcard', 'position']
    },
    trim: {
      title: 'TRIM', summary: 'Removes extra spaces: at the edges and repeated ones inside.',
      args: [{ desc: 'A string.' }],
      returns: 'Text.',
      description: 'Leaves one space between words. It does not remove a non-breaking space (code 160).',
      examples: [
        { formula: '=TRIM(A1)', sheet: [['  Lime   honey ']], result: 'Lime honey', explain: 'The edges are removed and double spaces are collapsed.' },
        { formula: '=LEN(TRIM(A1))', sheet: [['  a  ']], result: '1', explain: 'One character is left.' }
      ],
      notes: ['A common cause of "not found in `XLOOKUP`" is invisible spaces in the key.'],
      keywords: ['spaces', 'clean up', 'remove spaces']
    },
    clean: {
      title: 'CLEAN', summary: 'Removes non-printable characters (codes 0–31).',
      args: [{ desc: 'A string.' }],
      returns: 'Text.',
      description: 'Useful for data exported from other systems: line breaks and control characters.',
      examples: [
        { formula: '=CLEAN(A1)', sheet: [['Honey']], result: 'Honey', explain: 'Nothing to remove, so the string stays the same.' },
        { explain: 'The line break (code 10) was removed.' }
      ],
      notes: ['It does not touch spaces; it is usually used together as `TRIM(CLEAN(…))`.'],
      keywords: ['clean', 'non-printable', 'remove line breaks']
    },
    upper: {
      title: 'UPPER', summary: 'Converts text to UPPER case.',
      args: [{ desc: 'A string.' }],
      returns: 'Text.',
      examples: [{ explain: 'All letters are capitals.' }],
      keywords: ['capitals', 'uppercase', 'case']
    },
    lower: {
      title: 'LOWER', summary: 'Converts text to lower case.',
      args: [{ desc: 'A string.' }],
      returns: 'Text.',
      description: 'Handy for bringing keys to one form before comparing them.',
      examples: [{ formula: '=LOWER(A1)', sheet: [['Lime HONEY']], result: 'lime honey', explain: 'All letters are lowercase.' }],
      keywords: ['lowercase', 'small letters', 'case']
    },
    proper: {
      title: 'PROPER', summary: 'Capitalizes the first letter of each word and lowercases the rest.',
      args: [{ desc: 'A string.' }],
      returns: 'Text.',
      description: 'A word starts after any character that is not a letter.',
      examples: [{ formula: '=PROPER(A1)', sheet: [['john SMITH']], result: 'John Smith', explain: 'Each word starts with a capital.' }],
      notes: ['Non-letters also start a word: `PROPER("o\'brien")` gives `O\'Brien`, and `PROPER("1abc")` gives `1Abc`.'],
      keywords: ['title case', 'capitalize', 'names']
    },
    substitute: {
      title: 'SUBSTITUTE', summary: 'Replaces specified text with other text, based on content.',
      args: [{ desc: 'The original string.' }, { desc: 'What to replace.' }, { desc: 'What to replace it with.' }, { desc: 'Optional: the occurrence number; without it, all occurrences are replaced.' }],
      returns: 'Text.',
      description: 'Works by content and is case-sensitive. To replace by position, use `REPLACE`.',
      examples: [
        { explain: 'All hyphens are removed.' },
        { explain: 'Only the second occurrence is replaced.' }
      ],
      notes: ['An empty replacement `""` is a way to delete characters.'],
      keywords: ['replace', 'remove character', 'swap text']
    },
    replace: {
      title: 'REPLACE', summary: 'Replaces part of a string by position and length.',
      args: [{ desc: 'The original string.' }, { desc: 'The character to start replacing from.' }, { desc: 'How many characters to replace; `0` means insert.' }, { desc: 'What to insert.' }],
      returns: 'Text.',
      description: 'Unlike `SUBSTITUTE`, it ignores the content and looks only at the position.',
      examples: [
        { explain: 'The first character is replaced.' },
        { explain: 'A length of `0` is a plain insert.' }
      ],
      keywords: ['replace by position', 'insert']
    },
    rept: {
      title: 'REPT', summary: 'Repeats text a given number of times.',
      args: [{ desc: 'What to repeat.' }, { desc: 'How many times; `0` gives an empty string.' }],
      returns: 'Text.',
      description: 'A simple in-cell "histogram": `REPT("█", B2)`.',
      examples: [
        { explain: 'Three repeats.' },
        { explain: 'Zero repeats give an empty string.' }
      ],
      notes: ['A result longer than 32,767 characters gives `#VALUE!`.'],
      keywords: ['repeat', 'histogram', 'bar in cell']
    },
    value: {
      title: 'VALUE', summary: 'Turns a text-number into a real number.',
      args: [{ desc: 'Text that looks like a number, a date or a time.' }],
      returns: 'A number or `#VALUE!`.',
      description: 'Solves the "number stored as text" problem. `--A1` or multiplying by `1` often does the same.',
      examples: [
        { explain: 'The text `"1250"` became a number.' },
        { explain: 'Not a number, so it is an error.' }
      ],
      notes: ['How decimals and dates are recognized depends on regional settings (`.` or `,`).'],
      keywords: ['text to number', 'convert', 'number stored as text']
    },
    concat: {
      title: 'CONCAT', summary: 'Joins strings and ranges into one string.',
      args: [{ desc: 'A string or a range.' }, { desc: 'Optional: more values.' }],
      returns: 'Text.',
      description: 'Replaces `CONCATENATE`: it understands ranges. To join with a delimiter, `TEXTJOIN` is better. The `&` operator does the same for two values.',
      examples: [
        { explain: 'The range is joined with no delimiters.' },
        { explain: 'Joining separate values.' }
      ],
      keywords: ['join', 'combine text', 'concatenate']
    },
    concatenate: {
      title: 'CONCATENATE', summary: 'Joins separate strings (a legacy function).',
      args: [{ desc: 'The first string.' }, { desc: 'The next strings.' }],
      returns: 'Text.',
      description: 'Kept for compatibility. It does not understand ranges, so use `CONCAT` or `TEXTJOIN`.',
      examples: [{ formula: '=CONCATENATE(A1," ",B1)', sheet: [['John', 'Smith']], result: 'John Smith', explain: 'First and last name with a space between.' }],
      keywords: ['join', 'concatenate', 'combine']
    },
    textjoin: {
      title: 'TEXTJOIN', summary: 'Joins values with a delimiter, optionally skipping empty ones.',
      args: [{ desc: 'The delimiter, for example `", "`.' }, { desc: '`TRUE` skips empty cells.' }, { desc: 'A string or a range.' }, { desc: 'Optional: more values.' }],
      returns: 'Text.',
      description: 'The main tool for joining lists: it understands ranges and a delimiter.',
      examples: [
        { explain: 'The empty cell is skipped.' },
        { explain: 'Without skipping, an empty gap remains.' }
      ],
      keywords: ['comma separated list', 'string_agg', 'join with delimiter']
    },
    exact: {
      title: 'EXACT', summary: 'Checks whether two strings match, case-sensitive.',
      args: [{ desc: 'The first string.' }, { desc: 'The second string.' }],
      returns: '`TRUE` or `FALSE`.',
      description: 'The `=` operator does **not** tell case apart; `EXACT` does.',
      examples: [
        { formula: '=EXACT(A1,B1)', sheet: [['Honey', 'honey']], result: 'FALSE', explain: 'The case is different.' },
        { formula: '=A1=B1', sheet: [['Honey', 'honey']], result: 'TRUE', explain: 'The `=` operator ignores case.' }
      ],
      keywords: ['compare strings', 'case sensitive', 'match']
    },
    textbefore: {
      title: 'TEXTBEFORE', summary: 'Returns the text before a delimiter.',
      args: [{ desc: 'A string.' }, { desc: 'The delimiter.' }, { desc: 'Optional: the occurrence number of the delimiter; the default is `1`.' }],
      returns: 'Text, or `#N/A` if the delimiter is not found.',
      description: 'A modern replacement for the `LEFT` + `FIND` combination. Supported in Microsoft 365 and Excel 2024. Only the main arguments are described here; for the extra ones (`match_mode`, `if_not_found` and others) see the Microsoft documentation.',
      examples: [
        { explain: 'Everything before the first hyphen.' },
        { explain: 'Up to the second hyphen.' }
      ],
      keywords: ['before delimiter', 'split', 'text before']
    },
    textafter: {
      title: 'TEXTAFTER', summary: 'Returns the text after a delimiter.',
      args: [{ desc: 'A string.' }, { desc: 'The delimiter.' }, { desc: 'Optional: the occurrence number; the default is `1`.' }],
      returns: 'Text, or `#N/A` if the delimiter is not found.',
      description: 'The partner of `TEXTBEFORE`. Microsoft 365 and Excel 2024.',
      examples: [
        { explain: 'Everything after the first hyphen.' },
        { explain: 'After the second hyphen.' }
      ],
      keywords: ['after delimiter', 'split', 'text after']
    },
    char: {
      title: 'CHAR', summary: 'Returns a character by its numeric code.',
      args: [{ desc: 'A code from 1 to 255.' }],
      returns: 'Text of one character.',
      description: '`CHAR(10)` is a line break, `CHAR(65)` is `A`. For codes above 255 there is `UNICHAR`.',
      examples: [{ explain: 'Code 65 is the Latin A.' }],
      notes: ['Codes 128–255 depend on the platform (Windows and Mac differ).'],
      keywords: ['character code', 'line break', 'ascii to character']
    },
    code: {
      title: 'CODE', summary: 'Returns the numeric code of the first character of a string.',
      args: [{ desc: 'A string.' }],
      returns: 'A number.',
      description: 'The inverse of `CHAR`.',
      examples: [
        { explain: 'The code of the letter A.' },
        { explain: 'Only the first character is used.' }
      ],
      keywords: ['character code', 'ascii', 'char to number']
    },
    text: {
      title: 'TEXT', summary: 'Turns a value into text using a given format.',
      args: [{ desc: 'A number, a date or a reference.' }, { desc: 'A format code in quotes: `"0.00"`, `"dd.mm.yyyy"`, `"#,##0"`.' }],
      returns: 'Text.',
      description: 'Needed to put a number or date inside a string: `"Total: "&TEXT(B1,"#,##0")`. The result is text, so you cannot calculate with it.',
      examples: [
        { explain: 'Two digits after the decimal point.' },
        { explain: 'The serial number is shown as a date.' }
      ],
      notes: ['Format codes depend on the Excel language: in some locales the letters in codes differ (for example, other words for year and day instead of `yyyy`, `dd`). Check on your own version.', 'The result is text: you cannot sum it without `VALUE`.'],
      keywords: ['number format', 'format', 'format as text']
    }
  }
});
