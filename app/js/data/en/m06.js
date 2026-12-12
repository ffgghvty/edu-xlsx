/* EN: module 6 "Dates and time" - lessons and tasks. Stage 20 translation. */
App.i18n.content('en', {
  modules: {
    'm06-dates': {
      title: 'Dates and time',
      summary: 'A date is a number: DATE, YEAR/MONTH/DAY, EDATE/EOMONTH, WEEKDAY/WEEKNUM, NETWORKDAYS/WORKDAY, DATEDIF, time arithmetic.'
    }
  },
  lessons: {
    'l06-date': {
      title: 'A date is a number: DATE, YEAR, MONTH, DAY',
      goal: 'Understand that a date in Excel is a serial number, build a date with `DATE` and split it into year, month and day.',
      body: `## Why
Payment terms, age, "orders for March", quarterly reports: all of this is date work. If you do not know how Excel stores a date, half of the formulas will look like magic, and a date cell will suddenly show \`45731\`.

## How it works
In Excel **a date is an ordinary number**: the count of days since the start of the calendar. In the 1900 system (the default on both Mac and Windows) \`1\` is January 1, 1900, \`2\` is January 2, and so on. For example, \`45658\` is January 1, 2025. The cell shows a date because a [[number-format|number format]] ({{Short Date}} or {{Date}}) is applied to it: the format controls the look, and the value inside stays a number. If the cell has the {{General}} format, you will see that number. To change the format: {{Home > Number}} or {{Format Cells}}.

That is why you can do math with dates: \`=B2-A2\` is the number of days between two dates, \`=A2+30\` is the date 30 days later, \`=MAX(A2:A10)\` is the latest date. The fractional part is the time of day (more on that in the last lesson of the module).

One value, two looks (how a date appears in a cell depends on regional settings; here it is ISO):
\`\`\`sheet
# General format on the left, Short Date next to it; the third column is the date 30 days later
General format | Short Date | +30 days | Difference in days
45731 | 2025-03-15 | [2025-04-14] | 30
\`\`\`
Why it matters at work: a payment due "in 30 days" is just \`=date+30\`.

## A formula step by step
Build a date from parts:
\`\`\`excel
=DATE(2025, 3, 15)
\`\`\`
Arguments: year, month, day. Split an existing date:
\`\`\`excel
=YEAR(A2)
=MONTH(A2)
=DAY(A2)
\`\`\`
\`DATE\` handles "overflow": \`=DATE(2025, 14, 5)\` gives February 5, 2026 (month 14 = two more months after December), and \`=DATE(2025, 3, 0)\` gives the last day of February 2025 (day \`0\` = "the day before the first"). This is how you get "last day of the month" without \`EOMONTH\`: \`=DATE(YEAR(A2), MONTH(A2)+1, 0)\`.

\`\`\`sheet
# Results in Short Date format; in the YEAR, MONTH, DAY rows A2 holds 2025-03-15
Formula | Result | How to read it
=DATE(2025, 3, 15) | [2025-03-15] | year, month, day
=DATE(2025, 14, 5) | [2026-02-05] | month 14 = February of the next year
=DATE(2025, 3, 0) | [2025-02-28] | day 0 = the day before March 1
=YEAR(A2) | [2025] | year
=MONTH(A2) | [3] | month
=DAY(A2) | [15] | day
\`\`\`

The quarter of a date comes from the month: \`=ROUNDUP(MONTH(A2)/3, 0)\`. The order: first \`MONTH(A2)\` (for March it is \`3\`), then divide by 3 (\`1\`), and \`ROUNDUP\` rounds up to a whole number: months 1-3 give 1, months 4-6 give 2, and so on. For April: \`4/3 = 1.33\`, rounded up it is \`2\`.

## Today's date
\`=TODAY()\` returns today's date, \`=NOW()\` returns the date and time. Both recalculate every time the workbook is opened or the sheet changes (they are "volatile" functions), so they are not used in auto-checked tasks: the result would depend on the day of the check.

## Common mistakes
- A date "stayed a number" like \`45731\`: the cell needs the {{Short Date}} format, not a formula.
- A date imported as text: left-aligned, and \`YEAR\` gives \`#VALUE!\`. For example, if the cell holds the text \`15 March 2025\`, then \`=YEAR(A2)\` returns \`#VALUE!\`, not \`2025\`. The fix is in module 1 ({{Convert to Number}}, \`DATEVALUE\`).
- Subtracting two dates shows a date instead of a number of days: Excel "helpfully" picked a date format. Set {{General}}.
- A two-digit year in \`DATE\`: \`DATE(25, 1, 1)\` is the year 1925, not 2025. Write the full year.`,
      steps: [
        'In `A1` enter `15.03.2025` (or `3/15/2025`, whichever your regional format uses): the cell becomes a date.',
        'Select `A1` and choose {{General}} in {{Home > Number}}: you will see the serial number.',
        'Switch back to {{Short Date}} and enter `=A1+30` in `B1`: you get the date 30 days later.',
        'In `C1` enter `=DATE(2025, 14, 5)` and see which month and year you get.'
      ]
    },
    'l06-edate': {
      title: 'EDATE and EOMONTH: shift by months and end of month',
      goal: 'Shift a date by a whole number of months and find the last day of a month without manual calculations.',
      body: `## Why
"Payment in 3 months", "12-month warranty", "report for the last day of the month". Adding \`+90\` days will not work: months have different lengths, and a "3 months" term must land on the same day number.
\`\`\`sheet
# A 3-month term from January 31: +90 days and EDATE differ
Date | +90 days | EDATE(A2, 3)
2025-01-31 | 2025-05-01 | [2025-04-30]
\`\`\`

## A formula step by step
\`\`\`excel
=EDATE(A2, 3)
=EOMONTH(A2, 0)
\`\`\`
\`EDATE(date, months)\` returns the same date after the given number of months; a negative number shifts backward. \`EOMONTH(date, months)\` returns the **last day** of the month shifted by that many months; \`0\` means the month of the date itself. Excel shifts the month and keeps the day number (if it does not exist in the new month, it takes the last day).

If the target month does not have that day, \`EDATE\` takes the last day: \`=EDATE(DATE(2025,1,31), 1)\` is February 28, 2025 (the 29th in a leap year).

Useful \`EOMONTH\` patterns:
- \`=EOMONTH(A2, 0)\` - last day of the date's month;
- \`=EOMONTH(A2, -1) + 1\` - the **first** day of the month: the last day of the previous month plus one;
- \`=DAY(EOMONTH(A2, 0))\` - how many days are in the month (28-31).

Breaking down \`=EOMONTH(A2, -1) + 1\` for \`2025-03-15\`: \`EOMONTH(A2, -1)\` is the end of February, \`2025-02-28\`; \`+ 1\` is the next day, \`2025-03-01\`.
\`\`\`sheet
# Results in Short Date format
Date | EDATE(A2, 1) | EOMONTH(A2, 0) | EOMONTH(A2, -1)+1
2025-01-31 | [2025-02-28] | [2025-01-31] | [2025-01-01]
2025-03-15 | [2025-04-15] | [2025-03-31] | [2025-03-01]
2024-01-31 | [2024-02-29] | [2024-01-31] | [2024-01-01]
\`\`\`
Why it matters at work: "as of month end" and "month to date" reports without hand-typed dates.

## Common mistakes
- The result is shown as a number (\`45748\`): set the {{Short Date}} format.
- \`EDATE\`/\`EOMONTH\` drop the time of day: \`=EDATE(A2, 1)\` returns midnight.
- Expecting a month end from \`EDATE\`: \`EDATE(2025-02-28, 1)\` gives \`2025-03-28\`, not \`2025-03-31\`. For a month end you need \`EOMONTH\`.
- Months must be whole: the fractional part is dropped, \`EDATE(A2, 1.9)\` = a shift of 1 month.`,
      steps: [
        'In `A1` enter the date `31.01.2025` (or `1/31/2025`).',
        'In `B1` enter `=EDATE(A1, 1)` and choose {{Short Date}} in {{Home > Number}}.',
        'In `C1` enter `=EOMONTH(A1, 0)`, in `D1` enter `=EOMONTH(A1, -1)+1` and compare the results.'
      ]
    },
    'l06-weekday': {
      title: 'WEEKDAY and WEEKNUM: day of the week and week number',
      goal: 'Find the day of the week and the week number of a date and tell weekends from workdays.',
      body: `## Why
Separate weekends from workdays, total sales by day of the week, group orders by week.
\`\`\`sheet
# Dates in Short Date format; 2025-03-15 is a Saturday, 2025-01-05 is a Sunday
Date | WEEKDAY(A2) | WEEKDAY(A2, 2) | WEEKNUM(A2) | WEEKNUM(A2, 21)
2025-03-15 | 7 | [6] | 11 | 11
2025-03-17 | 2 | [1] | 12 | 12
2025-01-05 | 1 | [7] | 2 | 1
\`\`\`

## A formula step by step
\`\`\`excel
=WEEKDAY(A2)
=WEEKDAY(A2, 2)
=WEEKNUM(A2)
=WEEKNUM(A2, 21)
\`\`\`
\`WEEKDAY\` returns a **number**, not the name of the day. The second argument (\`return_type\`) sets the numbering:
- \`1\` or omitted: Sunday = 1, ... Saturday = 7;
- \`2\`: **Monday = 1**, ... Sunday = 7 (the usual choice in Europe);
- \`3\`: Monday = 0, ... Sunday = 6.

A weekend check in one formula: \`=IF(WEEKDAY(A2, 2) > 5, "Weekend", "Workday")\` - in mode \`2\` Saturday and Sunday give 6 and 7. The order: \`WEEKDAY(A2, 2)\` for a Saturday returns \`6\`, the condition \`6 > 5\` is true, so we get \`"Weekend"\`; for a Monday \`1 > 5\` is false, so \`"Workday"\`.

By default \`WEEKNUM\` treats the week that contains January 1 as week 1, and a week starts on Sunday. Mode \`21\` gives ISO weeks (a week starts on Monday, week 1 contains the first Thursday of the year). At the end and start of a year the numbers from the two modes may differ - that is normal.

The name of a weekday does not come from \`WEEKDAY\`, but from the formula \`=TEXT(A2, "dddd")\` or from the {{Custom}} cell format \`dddd\` - in English Excel that is \`Monday\`, \`Tuesday\`...

## Common mistakes
- \`return_type\` is not set: Sunday becomes "1", and the condition "weekend = 6 and 7" stops working. For example, \`=IF(WEEKDAY(A2) > 5, "Weekend", "Workday")\` for the Sunday \`2025-01-05\` returns \`"Workday"\` (it is \`1\`); Saturday (\`7\`) is still a "weekend", but Friday (\`6\`) also becomes "Weekend".
- Expecting a day name but getting a number: use \`TEXT(A2, "dddd")\`.
- Comparing week numbers from different years: \`WEEKNUM\` does not know the year, so group by the pair "year + week".`,
      steps: [
        'In `A1` enter the date `15.03.2025` (or `3/15/2025`).',
        'In `B1` enter `=WEEKDAY(A1, 2)` - for a Saturday you get `6`.',
        'In `C1` enter `=IF(B1>5, "Weekend", "Workday")`.',
        'Compare `=WEEKNUM(A1)` and `=WEEKNUM(A1, 21)`.'
      ]
    },
    'l06-networkdays': {
      title: 'NETWORKDAYS, WORKDAY and DATEDIF: workdays and "full years"',
      goal: 'Count workdays between dates, find a deadline in workdays and count full years, months and days.',
      body: `## Why
"How many workdays does the project have?", "when will the order arrive if delivery takes 5 workdays?", "what is an employee's length of service?". Plain date subtraction counts calendar days and knows nothing about this.
\`\`\`sheet
# A project from Monday 2025-03-03 to Friday 2025-03-14; the holiday is Wednesday 2025-03-05
Start | End | Holiday | Days B2-A2 | NETWORKDAYS without holiday | NETWORKDAYS with holiday | WORKDAY(A2, 5)
2025-03-03 | 2025-03-14 | 2025-03-05 | 11 | [10] | [9] | [2025-03-10]
\`\`\`

## A formula step by step
\`\`\`excel
=NETWORKDAYS(A2, B2)
=NETWORKDAYS(A2, B2, $C$2:$C$3)
=WORKDAY(A2, 5)
=WORKDAY(A2, 5, $C$2:$C$3)
\`\`\`
\`NETWORKDAYS(start, end, [holidays])\` is the number of workdays between the dates, **inclusive** (Saturdays and Sundays are excluded). The third argument is a range of holiday dates that are not counted either. Here there are two full weeks, 10 weekdays; the Wednesday holiday removes one day: \`9\`.

\`WORKDAY(start, days, [holidays])\` is the date that comes the given number of workdays **after** the start date (the start date itself is not counted). Negative days go backward. Holidays are the same range; keep it in a separate place and anchor it: \`$C$2:$C$3\`. Example: from Monday \`2025-03-03\`, five workdays are Tuesday, Wednesday, Thursday, Friday, Monday: \`2025-03-10\`. If Wednesday \`2025-03-05\` is a holiday, the deadline moves a day later: \`2025-03-11\`.

By default the days off are Saturday and Sunday. For a different work week there are \`NETWORKDAYS.INTL\` and \`WORKDAY.INTL\` - the course does not cover them.

## DATEDIF: full years, months, days
\`\`\`excel
=DATEDIF(B2, $E$1, "Y")
=DATEDIF(B2, $E$1, "M")
=DATEDIF(B2, $E$1, "YM")
\`\`\`
The third argument is the unit: \`"Y"\` - full years, \`"M"\` - full months, \`"D"\` - days, \`"YM"\` - months ignoring years, \`"YD"\` - days ignoring years. The start date must not be later than the end date, otherwise \`#NUM!\`.
\`\`\`sheet
# Length of service as of the report date
Birth | Report | Y (years) | M (months) | YM (months without years)
1990-06-20 | 2025-03-15 | [34] | [416] | [8]
\`\`\`
The 35th birthday only happens on 2025-06-20, so \`"Y"\` gives \`34\`; \`416 = 34 × 12 + 8\`. Why it matters at work: length of service, a client's age, a contract term.

\`DATEDIF\` is a legacy function from Lotus 1-2-3: it is not in {{Insert Function}} and no tooltip appears as you type, but it works. The \`"MD"\` unit is known for wrong results - do not use it. For service "as of today" people put \`TODAY()\` as the second argument, but in the course tasks it is better to keep the report date in a cell.

## Common mistakes
- Calculating a term by subtraction: \`B2-A2\` ignores weekends and does not include the last day (as \`NETWORKDAYS\` does).
- The holiday list is not anchored with \`$\` and "drifts" when you drag the formula.
- \`DATEDIF(B2, A2, "Y")\` with the order mixed up (start later than end): instead of \`34\` you get \`#NUM!\`.
- A holiday that falls on a weekend does not affect the result - that is normal.`,
      steps: [
        'In `A1` enter `03.03.2025`, in `B1` enter `14.03.2025` (or `3/3/2025`, `3/14/2025`).',
        'In `C1` enter `=NETWORKDAYS(A1, B1)` - you get `10`.',
        'In `D1` enter `=WORKDAY(A1, 5)` and set the {{Short Date}} format.',
        'In `E1` enter `=DATEDIF(A1, B1, "D")` - you get `11`; compare with `=B1-A1`.'
      ]
    },
    'l06-time': {
      title: 'Time: the fractional part of a day and time arithmetic',
      goal: 'Understand time as a fraction of a day and count hours between timestamps, including across midnight.',
      body: `## Why
"How many hours did the employee work?", "call duration", "a shift from 22:00 to 06:00". Time in Excel is a number too, and that makes its arithmetic a bit unusual.

## How it works
**Time is the fractional part of a day.** \`0.5\` is 12:00, \`0.25\` is 6:00, \`0.75\` is 18:00. One day = \`1\`, an hour = \`1/24\`, a minute = \`1/1440\`. A date with a time is a sum: \`45731.75\` is March 15, 2025, 18:00. A time cell is just a number with the {{Time}} format.
\`\`\`sheet
# One number, two looks
Number | In Time format
0.25 | 6:00
0.5 | 12:00
0.75 | 18:00
45731.75 | 2025-03-15 18:00
\`\`\`

Build a time: \`=TIME(9, 30, 0)\` is 9:30 (the number \`0.3958…\`). Split a time: \`=HOUR(A2)\`, \`=MINUTE(A2)\`, \`=SECOND(A2)\`.

## A formula step by step
The difference between times in hours:
\`\`\`excel
=(C2-B2)*24
\`\`\`
\`C2-B2\` is a fraction of a day, \`*24\` turns it into hours. Without \`*24\` you will see \`0.375\`, which is actually 9 hours.
\`\`\`sheet
# Hours: the first two rows use (C-B)*24, the third uses MOD(C-B, 1)*24; columns D and E are in General format
Shift | Start | End | End-Start | Hours
Day | 9:00 | 18:30 | 0.395833 | [9.5]
Night | 22:00 | 6:00 | -0.666667 | [-16]
Night with MOD | 22:00 | 6:00 | 0.333333 | [8]
\`\`\`
Why it matters at work: timesheets, call and shift durations.

For a shift across midnight (start 22:00, end 06:00), \`C2-B2\` is negative. \`MOD\` fixes it:
\`\`\`excel
=MOD(C2-B2, 1)*24
\`\`\`
\`MOD(x, 1)\` keeps the "fraction of a day" and turns a negative value into a positive one. For the night shift: \`6:00 - 22:00 = 0.25 - 0.916667 = -0.666667\`; \`MOD(-0.666667, 1) = 0.333333\`; \`* 24\` gives \`8\` hours.

If there are more than 24 hours (a weekly total), the {{Time}} format will "reset" the days: \`30:00\` shows as \`6:00\`. You need the {{Custom}} format \`[h]:mm\` (in {{Format Cells}}) - the square brackets mean "accumulated hours".

## Common mistakes
- Forgot \`*24\`: instead of \`9\` you got \`0.375\` or "9:00".
- Negative time is shown as \`#####\`: in the 1900 date system such a value cannot be displayed; use \`MOD\`.
- Floating-point error: when comparing a result with \`0.1\`, round with \`ROUND(…, 6)\`.
- Time typed as text \`9.30\` is not a time for Excel; type \`9:30\`.`,
      steps: [
        'In `A1` enter `9:00`, in `B1` enter `18:30`.',
        'In `C1` enter `=B1-A1` and set the {{General}} format: you get `0.395833…`.',
        'In `D1` enter `=(B1-A1)*24` - you get `9.5`.',
        'Enter `22:00` in `A2` and `6:00` in `B2`, and compare `=B2-A2` with `=MOD(B2-A2, 1)*24`.'
      ]
    }
  },
  tasks: {
    'm6-t01': {
      title: 'Build a date from parts',
      prompt: 'Columns `A`, `B`, `C` hold the year, month and day. In `D2` build a real date and fill the formula down to `D4`. On the mini-sheet a date looks like a serial number - that is normal.',
      hints: ['One function builds a date from three numbers.', '`DATE` takes year, month, day - in exactly that order.', 'Template: `=DATE(A2, ___, ___)`.'],
      explain: '`=DATE(A2,B2,C2)` returns a serial number. Month 14 in the third row "overflows" into February of the next year: `DATE` normalizes extra months and days by itself.',
      sheetText: { A1: 'Year', B1: 'Month', C1: 'Day', D1: 'Date' }
    },
    'm6-t02': {
      title: 'Quarter from a date',
      prompt: '`A2:A5` hold order dates (serial numbers). In `B2` calculate the quarter number (1-4) and fill the formula down to `B5`.',
      hints: ['The quarter is determined by the month of the date.', 'Divide the month number by 3 and round up.', 'Template: `=ROUNDUP(___(A2)/3, 0)`.'],
      explain: 'Months 1-3 give `MONTH/3` within (0; 1], and rounding up gives 1; months 4-6 give 2, and so on. `=INT((MONTH(A2)-1)/3)+1` works too.',
      sheetText: { A1: 'Date', B1: 'Quarter' }
    },
    'm6-t03': {
      title: 'Warranty end date',
      prompt: '`A2:A4` hold sale dates, `B2:B4` hold the warranty term in months. In `C2` calculate the warranty end date and fill down to `C4`. The result on the mini-sheet is a serial number.',
      hints: ['You need to shift a date by a whole number of months.', 'The `EDATE` function takes a date and a number of months.', 'Template: `=EDATE(A2, ___)`.'],
      explain: '`EDATE` keeps the day of the month, and if that day does not exist (January 31 + 1 month), it takes the last day of the month. You cannot add `B2*30`: the terms would drift apart.',
      sheetText: { A1: 'Sale', B1: 'Months', C1: 'Warranty until' }
    },
    'm6-t04': {
      title: 'Days in a month',
      prompt: '`A2:A4` hold dates. In `B2` calculate the number of days in the month of that date (28-31) and fill the formula down to `B4`.',
      hints: ['The number of days = the number of the last day of the month.', 'First find the last day of the month with `EOMONTH`, then take its day.', 'Template: `=DAY(EOMONTH(A2, ___))`.'],
      explain: '`EOMONTH(A2,0)` is the last day of the date\'s month, `DAY` takes its number. Leap years are handled automatically (February 2024 has 29 days, 2025 has 28).',
      sheetText: { A1: 'Date', B1: 'Days in month' }
    },
    'm6-t05': {
      title: 'First day of the month',
      prompt: '`A1` holds the date May 15, 2025. What does `=EOMONTH(A1,-1)+1` return?',
      options: ['April 30, 2025', 'May 1, 2025', 'May 31, 2025', 'June 1, 2025'],
      hints: ['`EOMONTH` with a shift of `-1` looks at the previous month.', 'It returns the last day of April.', 'Plus one day is the day after the last day of April.'],
      explain: '`EOMONTH(A1,-1)` is April 30, 2025, plus 1 day is May 1. This is the standard trick for "the first day of the month".'
    },
    'm6-t06': {
      title: 'Weekend or workday',
      prompt: '`A2:A6` hold dates. In `B2` return the text `Weekend` if the day is a Saturday or Sunday, otherwise `Workday`. Fill down to `B6`. (2025-03-15 is a Saturday.)',
      hints: ['You need to check the day-of-week number.', 'With `WEEKDAY(A2, 2)` Saturday and Sunday are 6 and 7; feed the result into `IF`.', 'Template: `=IF(WEEKDAY(A2, 2) > ___, "Weekend", "Workday")`.'],
      explain: 'In mode `2` Monday = 1 ... Sunday = 7, so a "weekend" is `> 5`. With the default mode (Sunday = 1) the condition would have to be written differently.',
      sheetText: { A1: 'Date', B1: 'Type' }
    },
    'm6-t07': {
      title: 'Which day of the week is it',
      prompt: 'Sunday, January 5, 2025. What does the formula below return? Enter a number.',
      hints: ['The second argument `2` sets the numbering.', 'With `2`, Monday is 1.', 'Sunday is the last day of the week.'],
      explain: 'With `return_type` 2 the week starts on Monday, Sunday = 7. With the default mode the same date would give `1`.'
    },
    'm6-t08': {
      title: 'Project workdays',
      prompt: '`A2:B4` hold the start and end of each stage (inclusive), `E2:E3` hold holidays. In `C2` count the workdays (excluding Saturdays, Sundays and holidays) and fill down to `C4`.',
      hints: ['Calendar subtraction of dates does not exclude weekends.', 'The `NETWORKDAYS` function with a list of holidays as the third argument.', 'Template: `=NETWORKDAYS(A2, B2, $E$2:___)`; anchor the list with `$`.'],
      explain: '`NETWORKDAYS` counts days inclusively, skipping Saturday, Sunday and the dates from the list. The holiday range is anchored so it does not shift when you fill down.',
      sheetText: { A1: 'Start', B1: 'End', C1: 'Workdays', E1: 'Holidays' }
    },
    'm6-t09': {
      title: 'Delivery date in workdays',
      prompt: '`A2:A4` hold order dates, `B2:B4` hold the delivery time in **workdays**, `E2:E3` hold holidays. In `C2` calculate the delivery date and fill down to `C4`.',
      hints: ['You need the date after N workdays, not calendar days.', 'The function `WORKDAY(start, days, holidays)`.', 'Template: `=WORKDAY(A2, B2, ___)`.'],
      explain: '`WORKDAY` counts workdays **after** the start date, skipping weekends and holidays. `A2+B2` would give a calendar date and could "land" on a weekend.',
      sheetText: { A1: 'Order', B1: 'Workdays', C1: 'Delivery', E1: 'Holidays' }
    },
    'm6-t10': {
      title: 'Service in full years',
      prompt: '`B2:B5` hold hire dates, `E1` holds the report date. In `C2` calculate the length of service in **full** years and fill down to `C5`. (The `DATEDIF` function does not show up in tooltips, but it works.)',
      hints: ['Plain date subtraction gives days, but you need full years.', 'The `DATEDIF` function with the unit `"Y"`; the report date is anchored.', 'Template: `=DATEDIF(B2, $E$1, "___")`.'],
      explain: '`DATEDIF(start, end, "Y")` counts full years: on the anniversary the year is already counted (Anna - 5 years), and a day before it is not yet (Boris - 4).',
      sheetText: { A1: 'Employee', B1: 'Hired', C1: 'Years of service', D1: 'Report date', A2: 'Anna', A3: 'Boris', A4: 'Vera', A5: 'Gleb' }
    },
    'm6-t11': {
      title: 'Hours worked',
      prompt: '`B2:C4` hold arrival and departure times (fractions of a day: `0.375` = 9:00). In `D2` calculate the hours in a shift as a number (not a time!) and fill down to `D4`.',
      hints: ['The difference of two times is a fraction of a day.', 'To turn it into hours, multiply by the number of hours in a day.', 'Template: `=(C2-B2)*___`.'],
      explain: '`C2-B2` is a fraction of a day (`0.375` for the first row), `*24` turns it into hours: `9`. Without the multiplication you would get a time, not a number of hours.',
      sheetText: { A1: 'Employee', B1: 'In', C1: 'Out', D1: 'Hours', A2: 'Anna', A3: 'Boris', A4: 'Vera' }
    },
    'm6-t12': {
      title: 'Night shift',
      prompt: 'A shift may run past midnight. `B2:C4` hold the start and end (fractions of a day). In `D2` calculate the shift length in hours (as a number) and fill down to `D4`. The solution must work for both day and night shifts.',
      hints: ['If the end is "earlier" than the start, the difference is negative.', '`MOD(x, 1)` turns a negative fraction of a day into a positive one.', 'Template: `=MOD(C2-B2, ___)*24`.'],
      explain: '`MOD(C2-B2,1)` adds a day to a negative difference and leaves a positive one unchanged. `=IF(C2<B2,C2+1-B2,C2-B2)*24` works too.',
      sheetText: { A1: 'Shift', B1: 'Start', C1: 'End', D1: 'Hours', A2: 'Night', A3: 'Day', A4: 'Evening' }
    }
  }
});
