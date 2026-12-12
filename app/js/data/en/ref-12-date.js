/* EN: reference "Date & time" (data/reference/12-date.js, category date). Stage 22 translation. */
App.i18n.content('en', {
  categories: { date: { title: 'Date and time', description: 'Build, split and shift dates; working days.' } },
  entries: {
    date: {
      title: 'DATE', summary: 'Builds a date from a year, a month and a day.',
      args: [{ desc: 'The year.' }, { desc: 'The month; it can be above 12 or below 1 — Excel rolls over into the neighboring year.' }, { desc: 'The day; going outside the month rolls over too.' }],
      returns: 'A number — the date serial number (display it with a date format).',
      description: 'The safe way to create a date: unlike a text such as `"15.03.2025"`, it does not depend on regional settings. The serial number counts days from January 1, 1900.',
      examples: [
        { explain: 'March 15, 2025 as a serial number.' },
        { explain: 'Month 14 rolls over to February of the next year: 2026-02-01.' }
      ],
      notes: ['Day `0` gives the last day of the previous month: `DATE(2025,3,0)` is February 28.', 'Excel adds a year from 0 to 1899 to 1900; always use four digits.'],
      keywords: ['build date', 'create date', 'make a date']
    },
    year: {
      title: 'YEAR', summary: 'Returns the year from a date.',
      args: [{ desc: 'A date (a number or a cell with a date).' }],
      returns: 'An integer from 1900 to 9999.',
      description: 'Part of "group by year": `YEAR(A2)` next to the sum.',
      examples: [{ explain: 'The year from 2025-03-15.' }],
      keywords: ['year from date', 'extract year']
    },
    month: {
      title: 'MONTH', summary: 'Returns the month number from a date.',
      args: [{ desc: 'A date.' }],
      returns: 'An integer from 1 to 12.',
      examples: [{ explain: 'March.' }],
      keywords: ['month from date', 'extract month']
    },
    day: {
      title: 'DAY', summary: 'Returns the day of the month from a date.',
      args: [{ desc: 'A date.' }],
      returns: 'An integer from 1 to 31.',
      examples: [{ explain: 'The 15th.' }],
      notes: ['`DAY(EOMONTH(A1,0))` is the number of days in the month.'],
      keywords: ['day from date', 'extract day']
    },
    time: {
      title: 'TIME', summary: 'Builds a time from hours, minutes and seconds.',
      args: [{ desc: 'Hours.' }, { desc: 'Minutes.' }, { desc: 'Seconds.' }],
      returns: 'A fraction from 0 to 0.99999 — a part of a day.',
      description: 'In Excel, time is a fraction of a day: noon = `0.5`. Display it with a time format.',
      examples: [
        { explain: 'Noon is half a day.' },
        { explain: 'Six in the morning.' }
      ],
      notes: ['Hours above 23 wrap around modulo 24: `TIME(25,0,0)` = `TIME(1,0,0)`.'],
      keywords: ['build time', 'make a time']
    },
    hour: {
      title: 'HOUR', summary: 'Returns the hour from a time value.',
      args: [{ desc: 'A time or a date with a time.' }],
      returns: 'An integer from 0 to 23.',
      examples: [{ explain: '0.75 of a day is 18:00.' }],
      keywords: ['hours', 'hour from time']
    },
    minute: {
      title: 'MINUTE', summary: 'Returns the minutes from a time value.',
      args: [{ desc: 'A time.' }],
      returns: 'An integer from 0 to 59.',
      examples: [{ explain: 'The minutes from 10:45:30.' }],
      keywords: ['minutes', 'minute from time']
    },
    second: {
      title: 'SECOND', summary: 'Returns the seconds from a time value.',
      args: [{ desc: 'A time.' }],
      returns: 'An integer from 0 to 59.',
      examples: [{ explain: 'The seconds from 10:45:30.' }],
      keywords: ['seconds', 'second from time']
    },
    today: {
      title: 'TODAY', summary: "Returns today's date.",
      returns: 'The serial number of the current date.',
      description: 'A **volatile** function: it recalculates every time the workbook is opened or recalculated. It takes no arguments, but the parentheses are required.',
      examples: [{ explain: 'Any operation on a single value; the date itself changes every day.' }],
      notes: ['For a fixed date, type it as `DATE(…)` or use the shortcut {{Ctrl+;}} (it inserts the current date as a value).', 'Tests and golden values with `TODAY` cannot be reproduced — the result depends on the day.'],
      keywords: ['today', 'current date', 'volatile']
    },
    now: {
      title: 'NOW', summary: 'Returns the current date and time.',
      returns: 'A serial number with a fractional part for the time.',
      description: 'Volatile, like `TODAY`, but with the time. For a date without the time, use `INT(NOW())` or `TODAY()`.',
      examples: [{ explain: 'The integer part of `NOW` equals `TODAY`.' }],
      keywords: ['now', 'current time', 'volatile']
    },
    datevalue: {
      title: 'DATEVALUE', summary: 'Turns a text date into a serial number.',
      args: [{ desc: 'Text that looks like a date.' }],
      returns: 'A serial number or `#VALUE!`.',
      description: 'What counts as a date depends on regional settings: `"15.03.2025"` in some locales, `"3/15/2025"` in the US. The `"2025-03-15"` format is understood everywhere.',
      examples: [{ explain: 'An ISO-format text became a date.' }],
      notes: ['If the text is not recognized, you get `#VALUE!`. It is more reliable to split the text into parts and build the date with `DATE`.'],
      keywords: ['text to date', 'convert date', 'string to date']
    },
    timevalue: {
      title: 'TIMEVALUE', summary: 'Turns a text time into a fraction of a day.',
      args: [{ desc: 'Text such as `"18:00"`.' }],
      returns: 'A number from 0 to 0.99999.',
      description: 'The counterpart of `DATEVALUE`.',
      examples: [{ explain: '18:00 is three quarters of a day.' }],
      keywords: ['text to time', 'convert time', 'string to time']
    },
    days: {
      title: 'DAYS', summary: 'Returns the number of days between two dates.',
      args: [{ desc: 'The end date.' }, { desc: 'The start date.' }],
      returns: 'An integer (can be negative).',
      description: 'The argument order is **end first**, then start. Plain subtraction `end - start` gives the same result.',
      examples: [{ explain: 'From 2025-03-15 to 2025-04-14 is 30 days.' }],
      notes: ['The result is a difference in days, not in "calendar" months; for months and years use `DATEDIF`.'],
      keywords: ['date difference', 'days between']
    },
    edate: {
      title: 'EDATE', summary: 'Shifts a date by a given number of months.',
      args: [{ desc: 'The start date.' }, { desc: 'Months forward (positive) or back (negative).' }],
      returns: 'A date serial number.',
      description: 'The day of the month is kept; if the new month has no such day, the last day of that month is used.',
      examples: [{ explain: '2025-01-31 + 1 month is 2025-02-28 (the last day).' }],
      notes: ['Months are not 30 days long: that is exactly why it is not `A1+30`.'],
      keywords: ['add month', 'shift months']
    },
    eomonth: {
      title: 'EOMONTH', summary: 'Returns the last day of a month, with an offset.',
      args: [{ desc: 'The start date.' }, { desc: 'The offset in months; `0` is the month of the date itself.' }],
      returns: 'A date serial number.',
      description: 'A versatile trick: the first day of the month is `EOMONTH(A1,-1)+1`, the number of days is `DAY(EOMONTH(A1,0))`.',
      examples: [
        { explain: 'The end of March 2025 is 2025-03-31.' },
        { explain: 'The first day of March.' }
      ],
      keywords: ['end of month', 'start of month', 'month end']
    },
    weekday: {
      title: 'WEEKDAY', summary: 'Returns the day-of-week number.',
      args: [{ desc: 'A date.' }, { desc: 'Optional: `1` (default) — Sun=1…Sat=7; `2` — Mon=1…Sun=7; `3` — Mon=0…Sun=6.' }],
      returns: 'An integer.',
      description: 'For a week that starts on Monday, set `return_type` to `2`.',
      examples: [
        { explain: '2025-03-15 is a Saturday; with type 1 that is 7.' },
        { explain: 'With type 2, Saturday is 6.' }
      ],
      notes: ['`WEEKDAY(d,2)>5` flags a weekend.'],
      keywords: ['day of week', 'weekend']
    },
    weeknum: {
      title: 'WEEKNUM', summary: 'Returns the week number in the year.',
      args: [{ desc: 'A date.' }, { desc: 'The day the week starts on: `1` (default, Sunday) or `2` (Monday).' }],
      returns: 'An integer from 1 to 54.',
      description: 'Week 1 is the one that contains January 1. This is **not** the ISO week (for that, use `ISOWEEKNUM`).',
      examples: [{ explain: '2025-03-15 is in week 11 under system 1.' }],
      notes: ['Week numbers around the turn of the year can differ from ISO.'],
      keywords: ['week number', 'week of year']
    },
    networkdays: {
      title: 'NETWORKDAYS', summary: 'Counts working days between dates (Sat and Sun are days off).',
      args: [{ desc: 'The start date (included).' }, { desc: 'The end date (included).' }, { desc: 'Optional: a range of holiday dates.' }],
      returns: 'An integer.',
      description: 'Both ends are counted. The days off are always Sat and Sun; for other weeks use `NETWORKDAYS.INTL`.',
      examples: [
        { explain: 'Mon 2025-03-10 to Fri 2025-03-14: five working days.' },
        { explain: 'Wednesday 2025-03-12 is a holiday.' }
      ],
      notes: ['If `start_date` is later than `end_date`, the result is negative.'],
      keywords: ['working days', 'business days']
    },
    'networkdays.intl': {
      title: 'NETWORKDAYS.INTL', summary: 'Counts working days with configurable days off.',
      args: [{ desc: 'The start date.' }, { desc: 'The end date.' }, { desc: 'A weekend code (`1` — Sat+Sun, `2` — Sun+Mon, `11` — Sunday only …) or a 7-character string `"0000011"` (Mon…Sun, `1` — day off).' }, { desc: 'Optional: holidays.' }],
      returns: 'An integer.',
      description: 'Like `NETWORKDAYS`, but the days off are up to you. The string `"0000011"` is the classic Sat and Sun.',
      examples: [
        { explain: 'Mon 2025-03-10 to Sun 2025-03-16; only Sunday is off, so 6 working days.' },
        { explain: 'The string: Sat and Sun are days off.' }
      ],
      keywords: ['weekends', 'work schedule', 'custom weekend']
    },
    workday: {
      title: 'WORKDAY', summary: 'Shifts a date by a given number of working days.',
      args: [{ desc: 'The start date.' }, { desc: 'How many working days to add (negative — back).' }, { desc: 'Optional: holidays.' }],
      returns: 'A date serial number.',
      description: 'The days off are Sat and Sun. The `start_date` itself is not counted.',
      examples: [{ explain: 'Friday 2025-03-14 + 1 working day gives Monday 2025-03-17.' }],
      keywords: ['deadline', 'add working days', 'business days']
    },
    datedif: {
      title: 'DATEDIF', summary: 'Counts complete years, months or days between dates.',
      args: [{ desc: 'The start date.' }, { desc: 'The end date (not earlier than the start).' }, { desc: '`"Y"` — complete years, `"M"` — complete months, `"D"` — days, `"MD"`, `"YM"`, `"YD"` — remainders.' }],
      returns: 'An integer.',
      description: 'A classic "hidden" function: it is not in the insert-function wizard, but it works. Handy for age and length of service.',
      examples: [
        { explain: 'Complete years between the dates.' },
        { explain: 'From 01-31 to 03-31-2025 is two complete months.' }
      ],
      notes: ['If `start_date` is later than `end_date`, the result is `#NUM!`.', 'The `"MD"` and similar variants are known in Excel for their inaccuracies — use them with care.'],
      keywords: ['age', 'length of service', 'difference in years', 'tenure']
    }
  }
});
