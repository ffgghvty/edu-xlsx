/* EN: module 4 "Logic" - lessons and tasks. Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm04-logic': {
      title: 'Logic',
      summary: 'IF and nested IF, AND/OR/NOT/XOR, IFS and SWITCH, IFERROR/IFNA, the IS functions (ISBLANK, ISNUMBER, ISTEXT...).'
    }
  },
  lessons: {
    'l04-if': {
      title: 'IF: the formula picks the answer',
      goal: 'Write `IF` with a condition, understand what the false branch returns, and avoid the trap of comparing text with a number.',
      body: [
        '## Why\nIs the plan met or not? Is shipping needed? Is a discount due? Wherever the answer depends on a condition, you need the `IF` function.',
        '## How it works\n```excel\n=IF(B2>=100, "Yes", "No")\n=IF(C2>=10, B2*C2*0.9, B2*C2)\n```\nThree [[argument|arguments]]: the **condition**, what to return when it is `TRUE`, and what to return when it is `FALSE`. The condition is a comparison: `=`, `<>`, `>`, `>=`, `<`, `<=` (see [[operator|operators]]). A branch can return text (in quotes), a number, a reference or a whole formula.',
        '```sheet\n# C2 contains the formula =IF(B2>=100, "Yes", "No"); the cells show the result\nManager | Sales | Plan met\nAnna | 120 | [Yes]\nBoris | 100 | [Yes]\nVera | 80 | [No]\n```',
        'At work this is how people mark plan completion, overdue items or needed shipping: one formula per column instead of manual marks.',
        '## A formula step by step\n`=IF(B2>=100, "Yes", "No")` for Vera:\n- Excel takes `B2` = 80 and checks the condition: `80>=100` is `FALSE`.\n- The condition is false, so the **third** argument is returned: `"No"`.\nFor Anna `120>=100` is `TRUE`, so the second argument is returned: `"Yes"`.',
        'If you leave out the third argument and the condition is false, `IF` returns `FALSE`: `=IF(B2>100, "Many")` with `B2 = 50` shows `FALSE`. If you want an empty cell, say so explicitly: `=IF(B2>100, "Many", "")`.',
        'It is better to keep the threshold in a separate cell and refer to it with an [[absolute-reference|absolute reference]]: `=IF(B2>=$F$1, "Yes", "No")`. Then when the threshold changes, you do not have to edit the formulas.',
        '## Comparison traps\n- An empty cell in a comparison behaves like `0` (and like `""`): `A1>=0` for an empty `A1` is `TRUE`.\n- **Text is always "greater" than any number**: if `A1` is the text `\'2`, then `A1>5` returns `TRUE`. Digits stored as text must first be turned into numbers.\n- Text comparison is not case-sensitive: `"vip"="VIP"` is `TRUE`.',
        '## Common mistakes\n- Text without quotes: `=IF(B2>100, Yes, No)` gives `#NAME?`.\n- Strict `>` instead of `>=`: exactly at the threshold you get "not met". In the example above `=IF(B2>100, "Yes", "No")` for Boris (`100>100` is `FALSE`) gives `No`, although he hit the plan exactly.\n- A hidden "implicit" branch: you forgot the third argument and got `FALSE` in the report.'
      ].join('\n\n'),
      steps: [
        'Enter five numbers in `B2:B6` and the threshold `100` in `F1`.',
        'In `C2` write `=IF(B2>=$F$1, "Yes", "No")` and drag it down.',
        'Put exactly `100` in one of the `B` cells and check that `>=` counts it.',
        'Try `=IF(B2>1000, "Many")` and see what the cell shows when the condition is false.'
      ]
    },
    'l04-and-or': {
      title: 'AND, OR, NOT, XOR: several conditions at once',
      goal: 'Combine conditions into one with `AND` and `OR`, flip a result with `NOT`, and know how `XOR` differs from `OR`.',
      body: [
        '## Why\nOften a decision depends on more than one feature: exam admission is "score of at least 60 **and** attendance of at least 75%"; a discount is "the client is VIP **or** the amount is over 5000".',
        '## How it works\n```excel\n=AND(B2>=60, C2>=75)\n=OR(B2="VIP", C2>5000)\n=NOT(B2="Hold")\n=XOR(B2>0, C2>0)\n```\n- `AND` is `TRUE` only if **all** conditions are true.\n- `OR` is `TRUE` if **at least one** is true.\n- `NOT` turns `TRUE` into `FALSE` and vice versa.\n- `XOR` is "exclusive or": `TRUE` if an **odd** number of conditions are true (for two - exactly one of them).',
        'On their own they return `TRUE`/`FALSE`, and together with `IF` they become the condition: `=IF(AND(B2>=60, C2>=75), "Admitted", "No")`.',
        '```sheet\n# D2 contains the formula =IF(AND(B2>=60, C2>=75), "Admitted", "No")\nStudent | Score | Attendance | Admission\nAnna | 70 | 80 | [Admitted]\nBoris | 65 | 70 | [No]\nVera | 55 | 90 | [No]\n```',
        'At work this is how you check several rules at once: a bonus for meeting the plan with no complaints, shipping for a big enough amount and an address in the zone.',
        '## A formula step by step\nFor Boris (65 and 70):\n- `B2>=60` is `65>=60`, `TRUE`.\n- `C2>=75` is `70>=75`, `FALSE`.\n- `AND(TRUE, FALSE)` is `FALSE`: `AND` needs **all** to be `TRUE`.\n- `IF` receives `FALSE` and returns `"No"`.\nWith `OR` instead of `AND`, Boris and Vera would be admitted: one condition would be enough for them.',
        '## Common mistakes\n- A chain like in math: `=IF(60<=B2<=90, "Yes", "No")` does not work the way you expect: first `60<=B2` is calculated (say, `TRUE`), and then `TRUE<=90` - a logical value is "greater" than any number in a comparison, so the result is always `FALSE`. Even with `B2 = 70` you get `No`. You need `AND(B2>=60, B2<=90)`.\n- Mixing up `AND`/`OR`: "not VIP and not wholesale" is `AND(B2<>"VIP", C2<>"Wholesale")`, not `OR`.\n- Missing parentheses around comparisons inside `IF(OR(...), ...)` - make sure every one is closed.'
      ].join('\n\n'),
      steps: [
        'Enter scores and attendance percentages (numbers) in `B2:C5`.',
        'In `D2` write `=IF(AND(B2>=60, C2>=75), "Admitted", "No")` and drag it down.',
        'Pick numbers where admission disappears exactly at the border (`B2` = 59 and `B2` = 60).',
        'Replace `AND` with `OR` and compare the results. Then try `=XOR(B2>=60, C2>=75)`.'
      ]
    },
    'l04-ifs': {
      title: 'Nested IF, IFS and SWITCH',
      goal: 'Choose from several options: nest `IF`, read a chain of conditions and replace it with `IFS` or `SWITCH`.',
      body: [
        '## Why\nA grade of "5, 4, 3, 2" by score, a rate by volume, a status name by code - there are more than two options.',
        '## Nested IF\n```excel\n=IF(B2>=90, 5, IF(B2>=75, 4, IF(B2>=60, 3, 2)))\n```\nInstead of the "else" of the outer `IF` there is another `IF`. The check goes **top to bottom** and stops at the first `TRUE`, so the order matters: put the conditions from the strictest to the loosest.',
        '```sheet\n# C2 contains the nested formula =IF(B2>=90, 5, IF(B2>=75, 4, IF(B2>=60, 3, 2)))\nStudent | Score | Grade\nAnna | 95 | [5]\nBoris | 75 | [4]\nVera | 60 | [3]\nGleb | 59 | [2]\n```',
        'At work this is how numbers become categories: a grade, a discount size, a client class, the urgency of a request.',
        '## A formula step by step\nFor Boris (75):\n- `B2>=90` is `75>=90`, `FALSE`: we go to the "else", the inner `IF`.\n- `B2>=75` is `75>=75`, `TRUE`: `4` is returned and the other `IF`s are not checked.\nFor Gleb (59) all three conditions are false, and the last "else" fires: `2`.',
        '## IFS\n```excel\n=IFS(B2>=90, 5, B2>=75, 4, B2>=60, 3, TRUE, 2)\n```\nPairs of "condition, result". The answer is the result of the first true condition. If none is true, `IFS` returns `#N/A`, so the last pair is `TRUE` as an "else". `IFS` is easier to read than a long nest. Available in Excel 2019 and Microsoft 365.',
        '## SWITCH\n```excel\n=SWITCH(B2, 1, "New", 2, "In progress", 3, "Done", "Unknown")\n```\n`SWITCH` compares **one** value with a list of exact matches. The last "unpaired" argument is the default result; without it and without a match you get `#N/A`. It suits codes and names, but not ranges like "from 75".',
        '```sheet\n# C2 contains the formula =SWITCH(B2, 1, "New", 2, "In progress", 3, "Done", "Unknown")\nOrder | Status code | Status\n101 | 2 | [In progress]\n102 | 3 | [Done]\n103 | 7 | [Unknown]\n```',
        'Code `2` matched the second value in the list; `7` matched none, so the default result was returned. At work this is how you decode status, department and document-type codes.',
        '## Common mistakes\n- Wrong order of conditions in the chain: `=IFS(B2>=60, 3, B2>=75, 4, B2>=90, 5, TRUE, 2)` returns `3` for 95, not `5`.\n- No "else": `=IFS(B2>=90, 5, B2>=75, 4, B2>=60, 3)` without `TRUE, 2` at the end gives `#N/A` in the cell for 59.\n- For text codes `SWITCH` is not case-sensitive, and the number `1` and the text `"1"` are different values: if the code in `B2` is stored as the text `\'1`, then `=SWITCH(B2, 1, "New", "Unknown")` returns `Unknown`.'
      ].join('\n\n'),
      steps: [
        'Enter scores in `B2:B7`, including `90`, `75`, `60`, `59`.',
        'In `C2` write the nested formula `=IF(B2>=90, 5, IF(B2>=75, 4, IF(B2>=60, 3, 2)))` and drag it down.',
        'In `D2` get the same with `IFS`; check that the results match.',
        'In `E2` try `=SWITCH(B2, 90, "excellent", 75, "good", "other")` and see how an exact match works.'
      ]
    },
    'l04-iferror': {
      title: 'IFERROR and IFNA: catching errors',
      goal: 'Replace formula errors with a clear value and tell "any error" (`IFERROR`) from "value not found" (`IFNA`).',
      body: [
        '## Why\nDivision by zero, text instead of a number, a missing value - the report shows `#DIV/0!`, `#VALUE!`, `#N/A` instead of figures ([[error-value|error values]]). You can replace them with "0", "n/a" or an empty string.',
        '## How it works\n```excel\n=IFERROR(B2/C2, "n/a")\n=IFNA(B2, 0)\n```\n- `IFERROR(value, value_if_error)` catches **any** error.\n- `IFNA(value, value_if_na)` catches **only** `#N/A` - "value not found". Other errors pass through as they are.',
        '```sheet\n# D2 contains the formula =IFERROR(B2/C2, "n/a")\nItem | Amount | Units | Per unit\nTea | 360 | 3 | [120]\nCoffee | 500 | 0 | [n/a]\nSugar | 400 | n/a | [n/a]\n```',
        'Without `IFERROR` the "Coffee" row would show `#DIV/0!` (you cannot divide by zero), and the "Sugar" row `#VALUE!` (there is text in `C4`). At work this is how you "clean" a report so that errors do not scare the reader or break the totals.',
        '## A formula step by step\n`=IFERROR(B2/C2, "n/a")` for "Coffee":\n- Excel calculates the first argument: `500/0` is the error `#DIV/0!`.\n- It is an error, so the second argument is returned: `"n/a"`.\nFor "Tea" `360/3` = 120 is a number, and it stays.',
        'Mind this: `IFERROR` also hides real breakage (a typo in a function name, a wrong reference). If you expect exactly "not found" from a formula, use `IFNA` - real errors will stay visible. Lookup functions (`XLOOKUP`, `VLOOKUP`) come later; `#N/A` is their typical answer.',
        'To get `#N/A` for testing, there is the `NA()` function.',
        '## Common mistakes\n- Wrapping everything in `IFERROR`: the errors disappear, but the cause stays.\n- Replacing an error with `0` in a column that is averaged later: the zeros distort the average. Sometimes `""` is better. Unit prices 120, `0` and 80 average to 66.67, but with `""` in place of the zero `AVERAGE` skips the text and returns 100.\n- Expecting `IFERROR` to fix empty cells: for that you need the check `IF(ISBLANK(...), ...)`.'
      ].join('\n\n'),
      steps: [
        'Enter numbers in `B2:C4`, leave `0` in `C3` and the text `n/a` in `C4`.',
        'In `D2` write `=B2/C2` and drag it down: you will see `#DIV/0!` and `#VALUE!`.',
        'Wrap it: `=IFERROR(B2/C2, "n/a")` and drag it down again.',
        'In `E2` enter `=NA()`, then `=IFNA(E2, 0)`; then compare `=IFNA(1/0, 0)` - the division error stays.'
      ]
    },
    'l04-is': {
      title: 'ISBLANK, ISNUMBER, ISTEXT and other IS functions',
      goal: 'Check what a cell contains: empty, number, text, error - and tell an empty cell from zero and from an empty string.',
      body: [
        '## Why\nBefore calculating it helps to ask "what is in this cell?": the data may not have been entered, may have been typed as text, or may be an error. The IS functions answer `TRUE`/`FALSE` without converting the type.',
        '## How it works\n```excel\n=ISBLANK(B2)\n=ISNUMBER(B2)\n=ISTEXT(B2)\n=ISERROR(B2)\n=ISNA(B2)\n=ISLOGICAL(B2)\n```\n- `ISBLANK` is `TRUE` only for a **truly empty** cell. A cell with `0`, a space, or a formula that returned `""` does not count as empty.\n- `ISNUMBER` - a number. A text-number (`\'95`) is **not** considered a number: `ISNUMBER` returns `FALSE`. Dates are numbers, so for them it is `TRUE`.\n- `ISTEXT` - text (including `""` and text-numbers).\n- `ISERROR` - any error; `ISNA` - only `#N/A`.\n- `ISLOGICAL` - `TRUE`/`FALSE`.',
        '```sheet\n# What the functions return for different values in B (\'95 is a number stored as text)\nWhat was entered | Value | ISNUMBER | ISBLANK | ISTEXT\nNumber | 250 | [TRUE] | [FALSE] | [FALSE]\nText | n/a | [FALSE] | [FALSE] | [TRUE]\nEmpty | | [FALSE] | [TRUE] | [FALSE]\nText-number | \'95 | [FALSE] | [FALSE] | [TRUE]\nZero | 0 | [TRUE] | [FALSE] | [FALSE]\n```',
        'At work this is how you find "dirty" data in exports: numbers that are really text, and half-filled rows.',
        'Combining with `IF` gives "protection from bad data":\n```excel\n=IF(ISBLANK(B2), "no data", IF(ISNUMBER(B2), B2*0.2, "input error"))\n```\nThe order of checks matters: `ISNUMBER` rejects an empty cell too, but "no data" and "input error" are different cases, and only `ISBLANK` can tell them apart.',
        '## Common mistakes\n- `=B2=""` and `ISBLANK(B2)` are not the same: the first is true for both an empty cell and a `""` from a formula, the second only for an empty cell.\n- Expecting `ISNUMBER("95")` to return `TRUE`: a cell with the text `\'95` gives `FALSE`, and `SUM` over such a column silently skips that "number" (you get 0 instead of 95).\n- Using `ISERROR` when you only need to catch `#N/A`: too much gets masked.'
      ].join('\n\n'),
      steps: [
        'Enter in `B2:B6`: the number `250`, the text `n/a`, leave one cell empty, the text-number `\'95`, and a cell with `0`.',
        'In `C2` write `=ISNUMBER(B2)`, in `D2` - `=ISBLANK(B2)`, in `E2` - `=ISTEXT(B2)`; drag them down.',
        'Compare the rows with the empty cell, the zero and `\'95`.',
        'Build the "protective" formula from `IF`, `ISBLANK` and `ISNUMBER` shown in the lesson.'
      ]
    }
  },
  tasks: {
    'm4-t01': {
      title: 'Is the sales plan met?',
      prompt: 'In `C2:C6` write "Yes" if the manager\'s sales (`B`) reached or exceeded the plan in `F1`, otherwise "No". Drag the formula down; take the plan from `F1`, do not type it in as a number.',
      hints: [
        'You need a function that chooses between two answers by a condition.',
        '`IF(condition, "Yes", "No")`; "reached or exceeded" means `>=`. Lock the threshold with `$` signs.',
        'Template: `=IF(B2>=___, "Yes", "No")`.'
      ],
      explain: '`=IF(B2>=$F$1,"Yes","No")`. Exactly at the threshold you need `>=`, not `>`. An empty cell in a comparison is `0`, so Dina gets "No". If you change the threshold in `F1`, the formulas do not need editing.',
      strings: { "Да": "Yes", "Нет": "No" },
      sheetText: { A1: 'Manager', B1: 'Sales', C1: 'Plan met', E1: 'Plan', A2: 'Anya', A3: 'Boris', A4: 'Vera', A5: 'Gleb', A6: 'Dina' }
    },
    'm4-t02': {
      title: 'Bulk discount',
      prompt: 'In `D2:D6` calculate the order total: price (`B`) x quantity (`C`). If 10 or more units are bought, a 10% discount applies to the whole amount (that is, multiply by `0.9`). Drag the formula down.',
      hints: [
        'The branches of `IF` can be not only text but also formulas.',
        'The condition is `C2>=10`; for `TRUE` - `B2*C2*0.9`, for `FALSE` - just `B2*C2`.',
        'Template: `=IF(C2>=10, B2*C2*0.9, ___)`.'
      ],
      explain: '`=IF(C2>=10,B2*C2*0.9,B2*C2)`. The border is included (`>=`): exactly 10 units already get the discount, 9 do not. An empty quantity (`Cookies`) gives `0`.',
      sheetText: { A1: 'Item', B1: 'Price', C1: 'Qty', D1: 'Total' }
    },
    'm4-t03': {
      title: 'What IF returns without a third argument',
      prompt: '`B2` contains the number `50`. What will the cell with the formula `=IF(B2>100, "Many")` show?',
      options: ['An empty cell', '`FALSE`', '`0`', '`#N/A`'],
      hints: [
        'Think: what does `IF` do when the condition is false and there is no "else" branch?',
        'The result is a logical value.',
        'To get an empty cell, you must explicitly write `""` as the third argument.'
      ],
      explain: 'Without a third argument a false condition gives `FALSE`. If you need an empty cell - `=IF(B2>100, "Many", "")`.'
    },
    'm4-t04': {
      title: 'Exam admission',
      prompt: 'In `D2:D6` show "Admitted" if the score (`B`) is at least 60 **and** attendance (`C`, %) is at least 75, otherwise "No". Drag the formula down.',
      hints: [
        'Both conditions must be met at the same time.',
        'Inside `IF` put `AND(..., ...)` with two comparisons.',
        'Template: `=IF(AND(B2>=60, ___), "Admitted", "No")`.'
      ],
      explain: '`=IF(AND(B2>=60,C2>=75),"Admitted","No")`. `AND` is true only if both comparisons are true; Dina\'s empty attendance is `0`, so no admission. Both borders are included.',
      strings: { "Допущен": "Admitted", "Нет": "No" },
      sheetText: { A1: 'Student', B1: 'Score', C1: 'Attend., %', D1: 'Admission', A2: 'Anya', A3: 'Boris', A4: 'Vera', A5: 'Gleb', A6: 'Dina' }
    },
    'm4-t05': {
      title: 'Discount for VIP or a big order',
      prompt: 'In `C2:C6` show "Discount" if the client is `VIP` (column `B`) **or** the order amount (`D`) is over 5000; otherwise leave it empty (`""`). Drag the formula down.',
      hints: [
        'It is enough for at least one of the two conditions to be met.',
        'The `OR` function with two comparisons; the result is "Discount" or an empty string.',
        'Template: `=IF(OR(B2="VIP", ___), "Discount", "")`.'
      ],
      explain: '`=IF(OR(B2="VIP",D2>5000),"Discount","")`. Exactly 5000 is not over 5000, so no discount. Text case does not matter in the comparison: `vip` for Delta is VIP too.',
      strings: { "Скидка": "Discount" },
      sheetText: { A1: 'Client', B1: 'Status', C1: 'Discount', D1: 'Amount', A2: 'Alfa LLC', A3: 'Borisov Sole Prop.', A4: 'Vega', A5: 'Gamma', A6: 'Delta' }
    },
    'm4-t06': {
      title: 'Text is greater than a number',
      prompt: '`A1` contains the text `\'2` (left-aligned, as text), `A2` contains the number `5`. What does the formula below return? Enter a number.',
      hints: [
        'Remember how Excel compares text and a number.',
        'In comparisons text counts as "greater" than any number.',
        'The condition is true, so the second part of the formula is chosen.'
      ],
      explain: 'In a comparison text is always "greater" than a number, even if it looks like `2`. So `A1>A2` is `TRUE`, and the answer is `1`. Digits stored as text must be turned into numbers before comparing.'
    },
    'm4-t07': {
      title: 'Grade by score: nested IF',
      prompt: 'In `C2:C8` give a grade by the score (`B`): 90 and above - `5`, 75 to 89 - `4`, 60 to 74 - `3`, below 60 (and empty) - `2`. Use nested `IF` and drag the formula down.',
      hints: [
        'The checks go top to bottom and stop at the first true one.',
        'Start with the strictest threshold (90); nest each next `IF` in the "else" of the previous one.',
        'Template: `=IF(B2>=90, 5, IF(B2>=75, 4, IF(___, 3, 2)))`.'
      ],
      explain: '`=IF(B2>=90,5,IF(B2>=75,4,IF(B2>=60,3,2)))`. If you put `B2>=60` first, fives and fours turn into threes: the check stops at the first `TRUE`. An empty score is `0` and gets `2`.',
      sheetText: { A1: 'Student', B1: 'Score', C1: 'Grade', A2: 'Anya', A3: 'Boris', A4: 'Vera', A5: 'Gleb', A6: 'Dina', A7: 'Egor', A8: 'Zhenya' }
    },
    'm4-t08': {
      title: 'Rate by volume: IFS',
      prompt: 'In `C2:C7` determine the rate by quantity (`B`): 100 units or more - "Wholesale", 10 to 99 - "Small wholesale", fewer than 10 (and empty) - "Retail". Solve it with `IFS` (with `TRUE` as the last pair) and drag it down.',
      hints: [
        '`IFS` takes pairs of "condition, result" and uses the first true one.',
        'Go from the larger threshold to the smaller; the "else" is set with the condition `TRUE`.',
        'Template: `=IFS(B2>=100, "Wholesale", ___, "Small wholesale", TRUE, "Retail")`.'
      ],
      explain: '`=IFS(B2>=100,"Wholesale",B2>=10,"Small wholesale",TRUE,"Retail")`. Without the last `TRUE, ...` pair, values below 10 would give `#N/A`. The borders 100 and 10 fall into the higher rate (`>=`).',
      strings: { "Опт": "Wholesale", "Мелкий опт": "Small wholesale", "Розница": "Retail" },
      sheetText: { A1: 'Order', B1: 'Qty', C1: 'Rate' }
    },
    'm4-t09': {
      title: 'Request status by code: SWITCH',
      prompt: 'In `C2:C7` show the status name by the status code (`B`): `1` - "New", `2` - "In progress", `3` - "Closed", any other code or empty - "Unknown". Use `SWITCH` and drag it down.',
      hints: [
        'There is one value and the matches are exact: a "switch" function fits.',
        '`SWITCH(B2, 1, "...", 2, "...", 3, "...", "Unknown")`: the last unpaired argument is the default value.',
        'Template: `=SWITCH(B2, 1, "New", ___, "Unknown")`.'
      ],
      explain: '`=SWITCH(B2,1,"New",2,"In progress",3,"Closed","Unknown")`. The last unpaired argument is the "else"; without it an unknown code would give `#N/A`.',
      strings: { "Новая": "New", "В работе": "In progress", "Закрыта": "Closed", "Неизвестно": "Unknown" },
      sheetText: { A1: 'Request', B1: 'Code', C1: 'Status' }
    },
    'm4-t10': {
      title: 'Conversion without errors',
      prompt: 'In `D2:D6` calculate the conversion: orders (`B`) / visitors (`C`). If it cannot be calculated (zero, empty, or text instead of a number), show "n/a". Drag the formula down.',
      hints: [
        'Division by zero gives `#DIV/0!`, text gives `#VALUE!`: the errors differ, but one replacement is needed.',
        'The `IFERROR` function catches any error.',
        'Template: `=IFERROR(B2/C2, ___)`.'
      ],
      explain: '`=IFERROR(B2/C2,"n/a")` catches both `#DIV/0!` (zero, empty) and `#VALUE!` (text). A conversion of `0 / 250` is an honest `0`, not an error.',
      strings: { "н/д": "n/a", "нет данных": "no data", "нет": "no" },
      sheetText: { A1: 'Channel', B1: 'Orders', C1: 'Visitors', D1: 'Conversion', A2: 'Website', A4: 'Ads', A5: 'Social', A6: 'Partners' }
    },
    'm4-t11': {
      title: 'Only "not found": IFNA',
      prompt: 'Column `B` holds a lookup result: it can be a number, `#N/A` ("not found") or a real division-by-zero error. In `C2:C6` return `0` instead of `#N/A`, but leave real errors (`#DIV/0!`) visible. Drag the formula down.',
      hints: [
        'You need a function that does not react to all errors.',
        '`IFNA(value, value_if_na)` catches only `#N/A`.',
        'Template: `=IFNA(B2, ___)`.'
      ],
      explain: '`=IFNA(B2,0)`. `IFERROR` would hide `#DIV/0!` too - a real breakage; `IFNA` leaves it visible.',
      sheetText: { A1: 'Item', B1: 'Price from price list', C1: 'Price in report' }
    },
    'm4-t12': {
      title: 'Checking data before calculating',
      prompt: 'In `C2:C7` calculate 20% VAT on the amount (`B`). If the cell is empty - show "no data"; if it holds something that is not a number (text or a text-number) - "input error". Drag the formula down.',
      hints: [
        'Three cases: empty, number, everything else - just right for nested `IF`.',
        '`ISBLANK` first, then `ISNUMBER`; a text-number does not count as a number.',
        'Template: `=IF(ISBLANK(B2), "no data", IF(ISNUMBER(B2), B2*0.2, ___))`.'
      ],
      explain: '`ISBLANK` tells a truly empty cell; `0` in `B5` is a number, its VAT is `0`. The text-number `\'95` is text, hence "input error".',
      strings: { "нет данных": "no data", "ошибка ввода": "input error", "нет": "no", "пусто": "empty" },
      sheetText: { A1: 'Order', B1: 'Amount', C1: 'VAT 20%' }
    }
  }
});
