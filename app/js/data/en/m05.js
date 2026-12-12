/* EN: module 5 "Text" - lessons and tasks. Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm05-text': {
      title: 'Text',
      summary: 'LEFT/RIGHT/MID/LEN, FIND/SEARCH, TRIM/CLEAN/UPPER/LOWER/PROPER/SUBSTITUTE, joining text, TEXT, TEXTBEFORE/TEXTAFTER and Flash Fill.'
    }
  },
  lessons: {
    'l05-extract': {
      title: 'LEFT, RIGHT, MID, LEN: pulling out a piece of text',
      goal: 'Take the start, the end and the middle of a string, and count its length.',
      body: [
        '## Why\nData often has several values "glued" together: a code like `RU-2025-0042`, a phone number, a part number. To split off the year or the country, you need to cut out part of the text. At work this is how people break down order numbers, part numbers and branch codes so they can then count by year or by country.',
        '## How it works\n```excel\n=LEFT(A2, 2)      → first 2 characters\n=RIGHT(A2, 4)     → last 4 characters\n=MID(A2, 4, 4)    → 4 characters, starting at the 4th\n=LEN(A2)          → length of the string\n```\n`LEFT(text, count)`, `RIGHT(text, count)`, `MID(text, start, count)`. Positions are counted from **one**, and spaces and hyphens are characters too. If you leave out the number of characters in `LEFT`/`RIGHT`, Excel takes one.',
        '```sheet\n# Formulas: B2 =LEFT(A2, 2), C2 =MID(A2, 4, 4), D2 =LEN(A2) - and the same in every row\nCode | Country | Year | Length\nRU-2025-0042 | [RU] | [2025] | [12]\nDE-2024-0107 | [DE] | [2024] | [12]\nUS-2023-0555 | [US] | [2023] | [12]\n```',
        '## The formula step by step\n`=MID(A2, 4, 4)` for `RU-2025-0042`:\n- Excel numbers the characters: `R`=1, `U`=2, `-`=3, `2`=4, `0`=5, `2`=6, `5`=7.\n- It starts at the 4th character and takes 4 of them: `2025`.\n- The result is text, not a number.',
        'The result of these functions is **text**, even if you cut out only digits: `=MID("RU-2025-0042", 4, 4)` returns the text `2025`, not a number. It is left-aligned, which is a sign of text. To calculate with it, multiply by 1 or wrap it in `VALUE` (see [[data-type|data types]]).',
        '## Common mistakes\n- Off-by-one error: `MID(A2, 3, 4)` starts at the third character, not after it.\n- Extra spaces at the start shift the positions - clean the text first (the `TRIM` lesson).\n- Cut-out digits stay text: `=SUM(C2:C4)` over years from `MID` gives `0`, because `SUM` skips text in cells. The fix is `=VALUE(MID(A2, 4, 4))` or `=MID(A2, 4, 4)*1`.'
      ].join('\n\n'),
      steps: [
        'Type `RU-2025-0042` in `A2`.',
        'In `B2` enter `=LEFT(A2, 2)`, in `C2` enter `=MID(A2, 4, 4)`, in `D2` enter `=LEN(A2)`.',
        'Compare the alignment of `C2` with a regular number: the result of `MID` is text.',
        'Drag the formulas down with the [[fill-handle|fill handle]] over a few codes.'
      ]
    },
    'l05-find': {
      title: 'FIND and SEARCH: where a character is',
      goal: 'Find the position of a character in text and cut out a part by a delimiter.',
      body: [
        '## Why\nThe length of a part is not always the same: in an e-mail address the login before `@` can be anything. You cannot cut "up to the at sign" with a fixed number of characters - you have to find the `@`. At work this is how people split a login from a domain, a file name from its extension, a city from an address.',
        '## How it works\n```excel\n=FIND("@", A2)          → position of @\n=SEARCH("ana", A2)      → the same, ignoring case\n=LEFT(A2, FIND("@", A2) - 1)\n```\n`FIND(find_text, within_text, [start_num])` returns the number of the character where the found text begins. If nothing is found, you get a `#VALUE!` error.',
        '```sheet\n# B2 =FIND("@", A2), C2 =LEFT(A2, FIND("@", A2) - 1)\nE-mail | @ position | Login\nivan.petrov@mail.example | [12] | [ivan.petrov]\nanna@mail.example | [5] | [anna]\nolga.i.sidorova@firm.example | [16] | [olga.i.sidorova]\n```',
        '## The formula step by step\n`=LEFT(A2, FIND("@", A2) - 1)` for `ivan.petrov@mail.example`:\n- First the inner `FIND("@", A2)` is calculated: `@` is the 12th character, so we get 12.\n- Then `12 - 1` = 11: the login is 11 characters long, and the `@` itself is not part of it.\n- `LEFT(A2, 11)` returns `ivan.petrov`.',
        'The difference: `FIND` is case-sensitive (`"A"` and `"a"` are different), `SEARCH` is not, and `SEARCH` also understands the wildcards `?` (one character) and `*` (any run of characters). For cutting out text you often need minus one: `FIND` gives the position of the delimiter itself, and the text you want ends just before it.',
        '## Common mistakes\n- No delimiter in the string gives `#VALUE!`: for `ivan.petrov.mail.example` (the `@` is missing) the formula `=FIND("@", A2)` returns `#VALUE!`, and `LEFT` after it too. You can wrap it in `IFERROR` (the logic module).\n- Forgetting `- 1` puts the delimiter itself into the result.\n- `FIND` did not find the text because of case, while `SEARCH` did - check which function you actually need.'
      ].join('\n\n'),
      steps: [
        'Type `ivan.petrov@mail.example` in `A2`.',
        'In `B2` enter `=FIND("@", A2)`; remember the number.',
        'In `C2` enter `=LEFT(A2, FIND("@", A2) - 1)`: you get the login.',
        'In `B2` replace `FIND` with `SEARCH` and look for `"MAIL"` - it is found; with `FIND` you get `#VALUE!`.'
      ]
    },
    'l05-clean': {
      title: 'TRIM, CLEAN, UPPER, LOWER, PROPER, SUBSTITUTE: tidying up',
      goal: 'Remove extra spaces and junk, change case and replace parts of text.',
      body: [
        '## Why\nData from exports and manual entry is dirty: extra spaces, "iVAN", non-printing line breaks. Because of that, search, `VLOOKUP` and comparisons break: `"Ivan "` is not equal to `"Ivan"`. A typical case at work is two customer tables that do not match because of an invisible space at the end.',
        '## How it works\n```excel\n=TRIM(A2)                 → removes spaces at the edges and extra ones inside\n=CLEAN(A2)                → removes non-printing characters\n=UPPER(A2)  =LOWER(A2)  =PROPER(A2)\n=SUBSTITUTE(A2, "-", "")  → replace text\n```\n`TRIM` leaves one space between words. `PROPER` capitalizes the first letter of every word and lowercases the rest. `SUBSTITUTE(text, old_text, new_text, [instance_num])` replaces all matches or only the one you specify by count; it is case-sensitive.',
        'Functions can be nested: `=PROPER(TRIM(A2))` first cleans the spaces, then fixes the case. For several replacements in a row, nest `SUBSTITUTE` calls.',
        '```sheet\n# B2 =TRIM(A2), C2 =PROPER(B2), D2 =LEN(A2), E2 =LEN(B2). A2 has two spaces at the start, four between the words, two at the end (not visible on the sheet)\nOriginal | TRIM | PROPER | LEN before | LEN after\niVAN    pETROV | [iVAN pETROV] | [Ivan Petrov] | 18 | [11]\n```',
        '## The formula step by step\n`=PROPER(TRIM(A2))` for `  iVAN    pETROV  `:\n- First the inner `TRIM`: it removes 2 spaces in front and 2 at the end, and squeezes the 4 spaces between the words into one - you get `iVAN pETROV` (11 characters instead of 18).\n- Then `PROPER`: the first letter of each word is capitalized, the rest are lowercase - `Ivan Petrov`.\n- `=SUBSTITUTE("+7 (016) 123-45-67", "-", "")` removes all hyphens: `+7 (916) 1234567`.',
        '## Common mistakes\n- `TRIM` does not remove a non-breaking space (character 160 from web pages); you have to replace it with `SUBSTITUTE` and `CHAR(160)`.\n- `PROPER("o\'neil")` gives `O\'Neil`, while `PROPER("mcdonald")` gives `Mcdonald`: the function does not know names.\n- The comparison `="Ivan "="Ivan"` returns `FALSE` until you clean the text: `=TRIM("Ivan ")="Ivan"` returns `TRUE`.\n- The result is a formula; to "lock in" the cleaned data, copy it and paste as values ([[paste-special|Paste Special]]).'
      ].join('\n\n'),
      steps: [
        'In `A2` type `  iVAN    pETROV  ` (with spaces at the edges).',
        'In `B2` enter `=TRIM(A2)`; in `C2` enter `=PROPER(TRIM(A2))`.',
        'Check with `=LEN(A2)` and `=LEN(B2)` that the length changed.',
        'Try `=SUBSTITUTE("+7 (016) 123-45-67", "-", "")`.'
      ]
    },
    'l05-join': {
      title: 'Joining text: &, CONCAT and TEXTJOIN',
      goal: 'Build text from several cells and delimiters.',
      body: [
        '## Why\nA full name from "First name" and "Last name", a label like "Order #1001: 5 pcs.", a comma-separated list - all of this is joining text. At work this is how people build names for letters, addresses from several columns and chart captions.',
        '## How it works\n```excel\n=A2 & " " & B2\n=CONCAT(A2, " ", B2)\n=TEXTJOIN(", ", TRUE, A2:C2)\n```\nThe `&` operator joins whatever is on its left and right; a number is turned into text. `CONCAT` does the same as a function and can take a whole range. `TEXTJOIN(delimiter, ignore_empty, range…)` puts the delimiter only between non-empty values when the second argument is `TRUE`.',
        '```sheet\n# D2 =A2 & " " & B2, E2 =TEXTJOIN(", ", TRUE, A2:C2); Anna has no last name filled in\nFirst name | Last name | City | Full name | List\nIvan | Petrov | Omsk | [Ivan Petrov] | [Ivan, Petrov, Omsk]\nAnna |  | Tula | [Anna ] | [Anna, Tula]\n```',
        '## The formula step by step\n- `=A3 & " " & B3` with an empty `B3`: `"Anna"`, then a space, then an empty string - you get `Anna` with a trailing space (not visible on the sheet).\n- `=TEXTJOIN(", ", TRUE, A3:C3)` skips the empty `B3` and puts a comma only between `Anna` and `Tula`.\n- With `FALSE` as the second argument the result would be `Anna, , Tula`.',
        'Delimiters are written in quotes: `" "`, `", "`. The priority of `&` is lower than arithmetic: `="Total: "&A2+1` adds first, then joins ([[precedence|operator precedence]]).',
        '## Common mistakes\n- Forgetting the space between words: `=A2&B2` gives `IvanPetrov`.\n- A joined number loses its format: `="Price "&0.5` is `Price 0.5`; to keep a format you need `TEXT` (next lesson).\n- The old `CONCATENATE` does not accept ranges - use `CONCAT`.\n- {{Flash Fill}} ([[flash-fill|Flash Fill]], `Ctrl+E`; in Excel for Mac check the shortcut in {{Data › Flash Fill}}) builds text from an example without formulas, but the result is values: it will not update when the source data changes.'
      ].join('\n\n'),
      steps: [
        'In `A2` enter `Ivan`, in `B2` enter `Petrov`.',
        'In `C2` enter `=A2 & " " & B2`.',
        'In `D2` enter `=TEXTJOIN(", ", TRUE, A2:B2)`; clear `B2` and look at the result.',
        'In `E2` type an example "Ivan Petrov" by hand for the next row and try {{Flash Fill}} on several rows.'
      ]
    },
    'l05-text-format': {
      title: 'TEXT, TEXTBEFORE and TEXTAFTER',
      goal: 'Turn numbers and dates into text of the right form, and split text by a delimiter with a single function.',
      body: [
        '## Why\nWhen you join a number to text, you lose its [[number-format|format]]: `="Amount due: "&1234.5` shows `1234.5`. The `TEXT` function sets the look explicitly. At work you need this for letters and reports: "Total: 1,234.50", "Report for March", a percentage in a caption.',
        '## How it works\n```excel\n=TEXT(1234.5, "#,##0.00")   → 1,234.50\n=TEXT(0.256, "0.0%")       → 25.6%\n=TEXT(A2, "dd.mm.yyyy")    → 15.03.2025\n=TEXT(A2, "mmmm")          → March\n```\n`TEXT(value, format_text)`: the format goes in quotes, the same as in the {{Format Cells}} dialog. `0` is a required digit, `#` is an optional one, `,` is the thousands separator, `.` is the decimal point; in dates `yyyy`, `mm`, `dd`, and `mmm`/`mmmm` and `ddd`/`dddd` are the short and full names of the month and the day. The result is **text**, so you cannot calculate with it.',
        '```sheet\n# Result of TEXT(value, format) for different formats\nValue | Format | Result\n1234.5 | #,##0.00 | [1,234.50]\n0.256 | 0.0% | [25.6%]\n2025-03-15 | dd.mm.yyyy | [15.03.2025]\n2025-03-15 | mmmm | [March]\n```',
        '## The formula step by step\n`=TEXT(1234.5, "#,##0.00")`:\n- `#,##` is the integer part with a thousands separator: `1,234`.\n- `.00` is exactly two digits after the point, the missing one is added as a zero: `.50`.\n- `=TEXT(0.256, "0.0%")`: `%` first multiplies by 100 (25.6), then one digit after the point - `25.6%`.',
        'To split by a delimiter there are `TEXTBEFORE` and `TEXTAFTER` (Microsoft 365): `=TEXTAFTER("ivan@mail.example", "@")` returns `mail.example`. This is shorter than `MID`+`FIND`. The third argument is the instance number: `=TEXTBEFORE(A2, "/", 2)` - everything before the second `/`. If the delimiter is not found, you get `#N/A`.',
        '```sheet\n# B2 =TEXTBEFORE(A2, "/", 2), C2 =TEXTAFTER(A2, "/", 2)\nPath | Before 2nd / | After 2nd /\n2025/03/15 | [2025/03] | [15]\nivan/mail.example | [#N/A] | [#N/A]\n```',
        '## Common mistakes\n- The format is text in quotes; without quotes you get an error.\n- The result of `TEXT` is text: `=SUM(B2:B4)` over cells with `=TEXT(A2, "0.00")` gives `0`. For calculations use the original numbers, and `TEXT` only for display.\n- Month names depend on the language: in English Excel it is `March`, in other languages it is localized (format codes are localized too: in some languages the year code is not `yyyy`).\n- `TEXTBEFORE`/`TEXTAFTER` are not in every version of Excel (you need Microsoft 365 or 2024).'
      ].join('\n\n'),
      steps: [
        'In `A2` type `1234.5`, in `B2` enter `=TEXT(A2, "#,##0.00")`.',
        'In `C2` enter `=TEXT(0.256, "0.0%")`.',
        'In `D2` enter `=TEXT(DATE(2025,3,15), "dd.mm.yyyy")` (the `DATE` function comes in the next module; you can type the number `45731` instead).',
        'In `E2` enter `=TEXTAFTER("ivan@mail.example", "@")`.'
      ]
    }
  },
  tasks: {
    'm5-t01': {
      title: 'Country code from a part number',
      prompt: 'In `B2`, take the first two characters of the part number - the country code. Drag the formula down to `B5`.',
      hints: ['You need the "left" piece of a string of fixed length.', 'The function `LEFT(text, count)`.', 'Template: `=LEFT(A2, ___)`.'],
      explain: '`=LEFT(A2, 2)` takes the first two characters; when you drag it, `A2` becomes `A3`, `A4`... If the string is shorter, you get whatever there is.',
      sheetText: { A1: 'Part number', B1: 'Country' }
    },
    'm5-t02': {
      title: 'Year from a part number',
      prompt: 'In `B2`, take the four digits of the year from the part number (between the two hyphens) and drag down to `B5`. The result is text, as `MID` returns it.',
      hints: ['The year does not start at the first character.', '`MID(text, start, count)`; characters are counted from one, and the hyphen is a character too.', 'Template: `=MID(A2, ___, 4)`.'],
      explain: '`RU-2025`: `R`=1, `U`=2, `-`=3, so the year starts at the 4th character: `=MID(A2, 4, 4)`. The result is text.',
      sheetText: { A1: 'Part number', B1: 'Year' }
    },
    'm5-t03': {
      title: 'Length of a string with spaces',
      prompt: '`A1` contains `  Excel 365 ` - two spaces at the start, one at the end. What does the formula below return? Enter a number.',
      hints: ['Spaces are characters too.', 'Count separately the letters, the digits, the space between the words and the spaces at the edges.', '`Excel` is 5, the space is 1, `365` is 3, plus 3 spaces at the edges.'],
      explain: '`LEN` counts all characters, including spaces: 5 + 1 + 3 + 3 = 12. That is why "invisible" spaces break comparisons - `TRIM` removes them.'
    },
    'm5-t04': {
      title: 'Login from an e-mail',
      prompt: 'In `B2`, take the login - everything before the `@` - and drag down to `B5`. The login length is different in every row.',
      hints: ['You need to find the position of `@`, and then take everything to the left of it.', '`FIND("@", A2)` gives the position, `LEFT` takes the piece; the `@` sign itself is not needed.', 'Template: `=LEFT(A2, FIND("@", A2) ___ 1)`.'],
      explain: '`FIND("@", A2)` is the number of the `@` character; the login is one character shorter, hence `- 1`.',
      sheetText: { A1: 'E-mail', B1: 'Login' }
    },
    'm5-t05': {
      title: 'FIND or SEARCH',
      prompt: '`A1` contains `Green Tea`. Which of the formulas returns a number (and not `#VALUE!`)?',
      options: ['`=FIND("tea", A1)`', '`=SEARCH("tea", A1)`', '`=FIND("TEA", A1)`', '`=SEARCH("coffee", A1)`'],
      hints: ['Recall which of the two functions is case-sensitive.', '`FIND` is case-sensitive, `SEARCH` is not.', '`A1` has `Tea` with a capital letter.'],
      explain: '`SEARCH("tea", A1)` ignores case and returns `7`. `FIND` with `"tea"` or `"TEA"` will not find `Tea` and gives `#VALUE!`; `"coffee"` is not in the string at all.'
    },
    'm5-t06': {
      title: 'Names in order',
      prompt: 'In `B2`, turn the name into the form "Ivan Petrov": remove extra spaces (including at the edges) and capitalize only the first letter of each word. Drag down to `B5`.',
      hints: ['Two jobs: spaces and case.', '`TRIM` cleans the spaces, `PROPER` sets the case; functions can be nested.', 'Template: `=PROPER(___(A2))`.'],
      explain: '`TRIM` leaves one space between words and removes the ones at the edges, `PROPER` capitalizes the first letter of a word. The nesting order does not matter here, but this way it reads left to right.',
      sheetText: { A1: 'As typed', B1: 'Clean' },
      strings: {
        '  иВАН    пЕТРОВ ': '  iVAN    pETROV ',
        'анна  ИВАНОВА': 'anna  IVANOVA',
        'ПЁТР  СИДОРОВ  ': 'PETER  SIDOROV  ',
        ' мария ': ' maria '
      }
    },
    'm5-t07': {
      title: 'Phone number as digits only',
      prompt: 'In `B2`, keep only the digits of the number: remove spaces, hyphens and parentheses. Drag down to `B5`. The result is text made of digits; remove the `+` too.',
      hints: ['You need several replacements of "character → nothing".', '`SUBSTITUTE(text, old_text, new_text)`; nest one replacement inside another.', 'Template: `=SUBSTITUTE(SUBSTITUTE(A2, " ", ""), "-", "")` and so on for the other characters.'],
      explain: 'Each `SUBSTITUTE` removes one kind of character (replacing it with an empty string `""`) and passes the result to the next one. There are five characters in total: space, `-`, `(`, `)`, `+`.',
      sheetText: { A1: 'Phone', B1: 'Digits' }
    },
    'm5-t08': {
      title: 'Full name without an empty middle name',
      prompt: 'In `D2`, join the last name, first name and middle name with spaces. The middle name can be empty - then there must be no extra space at the end. Drag down to `D5`.',
      hints: ['Simple joining with `&` leaves an extra space.', '`TEXTJOIN` with a space as the delimiter and the "skip empty" mode.', 'Template: `=TEXTJOIN(" ", ___, A2:C2)`.'],
      explain: '`TEXTJOIN(" ", TRUE, A2:C2)` puts a space only between non-empty values; `TRUE` means "ignore empty".',
      sheetText: { A1: 'Last name', B1: 'First name', C1: 'Middle name', D1: 'Full name' },
      strings: {
        'Петров': 'Petrov', 'Иван': 'Ivan', 'Сергеевич': 'Sergeevich',
        'Иванова': 'Ivanova', 'Анна': 'Anna',
        'Сидоров': 'Sidorov', 'Олег': 'Oleg', 'Иванович': 'Ivanovich',
        'Кузнецова': 'Kuznetsova', 'Мария': 'Maria'
      }
    },
    'm5-t09': {
      title: 'Order label',
      prompt: 'In `C2`, build a label like `Order 1001: 5 pcs.` from the number and the quantity. Drag down to `C5`.',
      hints: ['Text and cells are joined with the `&` operator.', 'Text goes in quotes; spaces and punctuation are inside the quotes too.', 'Template: `="Order "&A2&___&B2&" pcs."`.'],
      explain: '`&` joins text and numbers; a number is turned into text automatically. The colon with a space is a separate piece of text `": "`.',
      sheetText: { A1: 'Order', B1: 'Qty', C1: 'Label' },
      strings: { 'Заказ ': 'Order ', ' шт.': ' pcs.' }
    },
    'm5-t10': {
      title: 'Amount with thousands',
      prompt: 'In `B2`, turn the amount into text with a thousands separator and two digits after the point: `1,234.50`. Drag down to `B5`.',
      hints: ['You need a function that turns a number into text by a format.', '`TEXT(value, "format")`; thousands are separated by a comma, decimals by a point.', 'Template: `=TEXT(A2, "#,##0.___")`.'],
      explain: 'The format `#,##0.00`: `#,` is the thousands separator, `0` means the digit is always shown, `.00` is two digits after the point. `TEXT` rounds according to the format, but the result is text.',
      sheetText: { A1: 'Amount', B1: 'Text' }
    },
    'm5-t11': {
      title: 'Date as text',
      prompt: 'In `B2`, show the date from `A2` as `15.03.2025` (day.month.year, four-digit year) and drag down to `B5`. Column `A` holds dates as serial numbers.',
      hints: ['A date in Excel is a number; you need `TEXT` to control how it looks.', 'Format codes: `dd` is the day, `mm` is the month, `yyyy` is the year; the points are separators.', 'Template: `=TEXT(A2, "dd.___.yyyy")`.'],
      explain: '`dd.mm.yyyy` gives the day with a leading zero, the month with a leading zero and a four-digit year. In some languages `yyyy` is written differently - format codes depend on the interface language.',
      sheetText: { A1: 'Date', B1: 'Text' }
    },
    'm5-t12': {
      title: 'Domain from an e-mail',
      prompt: 'In `B2`, take the domain - everything after the `@` - with a single function (no `MID` and `FIND`). Drag down to `B5`.',
      hints: ['There is a "text after a delimiter" function.', '`TEXTAFTER(text, delimiter)`.', 'Template: `=TEXTAFTER(A2, ___)`.'],
      explain: '`TEXTAFTER(A2, "@")` returns everything after the `@`. Its pair `TEXTBEFORE` returns everything before the delimiter. If there is no delimiter, you get `#N/A`.',
      sheetText: { A1: 'E-mail', B1: 'Domain' }
    }
  }
});
