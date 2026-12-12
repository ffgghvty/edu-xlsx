/*
 * Движок формул — значения Excel, приведение типов, сравнение, реестр функций.
 * Значения: число — number, текст — string, логическое — boolean, пусто — App.engine.BLANK,
 * ошибка — { type: 'error', code }, массив — { type: 'array', rows: [[…]] },
 * ссылка (только внутри вычисления) — { type: 'ref', sheet, r1, c1, r2, c2 } (строки/столбцы с 1).
 */
(function () {
  const App = (window.App = window.App || {});
  const E = (App.engine = App.engine || {});

  const ERRORS = ['#NULL!', '#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#NUM!', '#N/A', '#SPILL!', '#CALC!', '#GETTING_DATA'];
  const errCache = {};
  ERRORS.forEach((c) => { errCache[c] = Object.freeze({ type: 'error', code: c }); });

  E.ERRORS = ERRORS;
  E.BLANK = Object.freeze({ type: 'blank' });
  E.MAX_ROWS = 1048576;
  E.MAX_COLS = 16384;
  E.MAX_ARRAY = 1000000; // защита от зависания: больше элементов в массиве — #CALC!

  E.err = (code) => errCache[code] || Object.freeze({ type: 'error', code });
  E.isError = (v) => !!v && typeof v === 'object' && v.type === 'error';
  E.isBlank = (v) => v === E.BLANK;
  E.isArray = (v) => !!v && typeof v === 'object' && v.type === 'array';
  E.isRef = (v) => !!v && typeof v === 'object' && v.type === 'ref';
  E.isErrorCode = (s) => typeof s === 'string' && ERRORS.includes(s.toUpperCase());
  E.array = (rows) => ({ type: 'array', rows });

  /* ---------- Текст → число (как при вводе в ячейку en-US: пробелы, 1,000, $, %, (5), 1E3) ---------- */
  function parseNumber(s) {
    let t = String(s).trim();
    if (!t) return null;
    let neg = false;
    let pct = false;
    if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1).trim(); }
    if (t[0] === '-' || t[0] === '+') { if (t[0] === '-') neg = !neg; t = t.slice(1).trim(); }
    if (t[0] === '$') t = t.slice(1).trim();
    if (t[0] === '-' && !neg) { neg = true; t = t.slice(1).trim(); }
    if (t.endsWith('%')) { pct = true; t = t.slice(0, -1).trim(); }
    if (!/^(\d{1,3}(,\d{3})+|\d+)?(\.\d*)?([eE][+-]?\d+)?$/.test(t) || !/\d/.test(t.replace(/[eE].*$/, ''))) return null;
    let n = Number(t.replace(/,/g, ''));
    if (!isFinite(n)) return null;
    if (pct) n /= 100;
    return neg ? -n : n;
  }
  E.parseNumber = parseNumber;

  /* Число → текст как формат General без ограничения ширины: до 15 значащих цифр. */
  function numberToText(n) {
    if (n === 0) return '0';
    if (!isFinite(n)) return '#NUM!';
    const p = Number(n.toPrecision(15));
    const exp = Math.floor(Math.log10(Math.abs(p)));
    if (exp >= 15 || exp < -9) {
      let [m, e] = p.toExponential(14).split('e');
      if (m.includes('.')) m = m.replace(/0+$/, '').replace(/\.$/, '');
      const en = Number(e);
      return m + 'E' + (en < 0 ? '-' : '+') + String(Math.abs(en)).padStart(2, '0');
    }
    let s = String(p);
    if (/e/i.test(s)) { // маленькие числа JS пишет как 1e-7 — переводим в десятичную запись
      const digits = Math.max(0, -exp + 14);
      s = p.toFixed(Math.min(digits, 100)).replace(/0+$/, '').replace(/\.$/, '');
    }
    return s;
  }
  E.numberToText = numberToText;

  /* Округление до 15 значащих цифр (так Excel сравнивает и показывает числа). */
  E.round15 = (n) => (n === 0 || !isFinite(n) ? n : Number(n.toPrecision(15)));

  /* Итог числовой операции: NaN/бесконечность → #NUM!, −0 → 0. */
  E.num = (n) => (typeof n !== 'number' || !isFinite(n) ? E.err('#NUM!') : n === 0 ? 0 : n);

  /* ---------- Даты: система 1900 с «ошибкой 1900 года» ----------
     Серийное 1 = 01.01.1900, 60 = 29.02.1900 (несуществующий день, как в Excel), 61 = 01.03.1900,
     0 = «00.01.1900», максимум 2958465 = 31.12.9999. Дробная часть — время суток. */
  const DAY_MS = 86400000;
  const BASE_LATE = Date.UTC(1899, 11, 30);  // для серийных ≥ 61
  const BASE_EARLY = Date.UTC(1899, 11, 31); // для серийных 1..59
  E.MAX_DATE = 2958465;

  /* Первое число месяца (после нормализации месяца) → серийное по «календарю Excel» (1900 — високосный). */
  function monthStart(y, m) {
    if (y === 1900 && m === 1) return 1;
    if (y === 1900 && m === 2) return 32;
    const d = new Date(Date.UTC(2000, 0, 1)); d.setUTCFullYear(y, m - 1, 1); // Date.UTC(y<100) понял бы как 19yy
    const ms = d.getTime();
    return ms < Date.UTC(1900, 0, 1) ? (ms - BASE_EARLY) / DAY_MS : (ms - BASE_LATE) / DAY_MS;
  }
  /* dateToSerial(y, m, d) — месяцы и дни с переполнением (месяц 13 → январь след. года, день 0 → последний
     день прошлого месяца). Год берётся как есть (правило «0–1899 → +1900» — в функции DATE). */
  E.dateToSerial = function (y, m, d) {
    y = Math.trunc(y); m = Math.trunc(m); d = Math.trunc(d);
    y += Math.floor((m - 1) / 12);
    m = ((((m - 1) % 12) + 12) % 12) + 1;
    return monthStart(y, m) + d - 1;
  };
  /* serialToDate(n) → { y, m, d } (дробная часть отбрасывается) или null вне 0..2958465. */
  E.serialToDate = function (n) {
    n = Math.floor(n);
    if (!(n >= 0 && n <= E.MAX_DATE)) return null;
    if (n === 0) return { y: 1900, m: 1, d: 0 };
    if (n === 60) return { y: 1900, m: 2, d: 29 };
    const dt = new Date((n < 60 ? BASE_EARLY : BASE_LATE) + n * DAY_MS);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  };
  /* День недели по-Excel: 1 = воскресенье … 7 = суббота (серийное 1 — «воскресенье», как в Excel). */
  E.weekdayOf = (n) => ((((Math.floor(n) - 1) % 7) + 7) % 7) + 1;
  /* Серийное → время { h, mi, s } (округление до секунды, как в HOUR/MINUTE/SECOND). */
  E.serialToTime = function (n) {
    const frac = n - Math.floor(n);
    let secs = Math.round(E.round15(frac * 86400));
    if (secs >= 86400) secs = 0;
    return { h: Math.floor(secs / 3600), mi: Math.floor((secs % 3600) / 60), s: secs % 60 };
  };
  /* Текущее время машины → серийное (местное время). */
  E.jsDateToSerial = function (dt) {
    const local = Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate(), dt.getHours(), dt.getMinutes(), dt.getSeconds(), dt.getMilliseconds());
    const s = (local - BASE_LATE) / DAY_MS;
    return s < 61 ? (local - BASE_EARLY) / DAY_MS : s;
  };

  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  E.MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  E.DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function monthIndex(s) {
    const t = s.toLowerCase();
    if (t.length < 3) return 0;
    for (let i = 0; i < 12; i++) {
      const full = E.MONTH_NAMES[i].toLowerCase();
      if (t === MONTHS[i] || t === full || (t === 'sept' && i === 8)) return i + 1;
    }
    return 0;
  }
  const year2 = (y, len) => (len <= 2 ? (y < 30 ? 2000 + y : 1900 + y) : y);
  function validDate(y, m, d) {
    if (!(y >= 1900 && y <= 9999 && m >= 1 && m <= 12 && d >= 1)) return null;
    if (d > E.daysInMonth(y, m)) return null;
    return E.dateToSerial(y, m, d);
  }
  function daysIn(y, m) { const dt = new Date(Date.UTC(2000, 0, 1)); dt.setUTCFullYear(y, m, 0); return dt.getUTCDate(); }
  E.daysInMonth = (y, m) => (y === 1900 && m === 2 ? 29 : daysIn(y, m));

  /* Время: "14:30", "14:30:15", "2:30 PM", "2 PM", "14:30:15.5" → доля суток или null. */
  function parseTimeText(t) {
    let m = /^(\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}(?:\.\d+)?))?\s*([AaPp][Mm]?)?$/.exec(t);
    if (!m) {
      // "mm:ss.0" (минуты:секунды с долей) — редкий случай, не поддерживаем
      return null;
    }
    if (m[2] === undefined && !m[4]) return null; // просто число — не время
    let h = Number(m[1]);
    const mi = m[2] === undefined ? 0 : Number(m[2]);
    const s = m[3] === undefined ? 0 : Number(m[3]);
    if (m[4]) {
      if (h < 1 || h > 12) return null;
      const pm = m[4][0].toLowerCase() === 'p';
      h = (h % 12) + (pm ? 12 : 0);
    }
    if (mi > 59 || s >= 60) return null;
    if (!m[4] && h > 9999) return null;
    return (h * 3600 + mi * 60 + s) / 86400;
  }

  /* Дата без времени → серийное или null. Форматы English (US) Excel. */
  function parseDatePart(t) {
    let m;
    // 2025-03-15, 2025/3/15
    if ((m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(t))) return validDate(+m[1], +m[2], +m[3]);
    // 3/15/2025, 3-15-2025, 3/15/25, 1/2/3 (месяц/день/год, как в US; год 0–29 → 20xx, 30–99 → 19xx)
    if ((m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{1,2}|\d{4})$/.exec(t))) return validDate(year2(+m[3], m[3].length), +m[1], +m[2]);
    // 15-Mar-2025, 15 Mar 2025, 15/March/2025, 15-Mar-25
    if ((m = /^(\d{1,2})[-/ ]([A-Za-z]{3,9})\.?[-/ ,]\s*(\d{1,2}|\d{4})$/.exec(t))) {
      const mo = monthIndex(m[2]);
      return mo ? validDate(year2(+m[3], m[3].length), mo, +m[1]) : null;
    }
    // Mar 15, 2025 / March 15 2025 / Mar-15-2025
    if ((m = /^([A-Za-z]{3,9})\.?[-/ ]\s*(\d{1,2})(?:st|nd|rd|th)?,?[-/ ]\s*(\d{4})$/.exec(t))) {
      const mo = monthIndex(m[1]);
      return mo ? validDate(+m[3], mo, +m[2]) : null;
    }
    // Mar-2025, March 2025 → 1-е число
    if ((m = /^([A-Za-z]{3,9})[-/ ](\d{4})$/.exec(t))) {
      const mo = monthIndex(m[1]);
      return mo ? validDate(+m[2], mo, 1) : null;
    }
    return null;
  }

  /* parseDateText(s) → серийное число (дата + время) или null. Без года ("Mar 15", "3/15") — не разбираем
     (Excel подставил бы текущий год). */
  E.parseDateText = function (s) {
    const t = String(s).trim().replace(/\s+/g, ' ');
    if (!t || !/\d/.test(t)) return null;
    const tm = parseTimeText(t);
    if (tm !== null) return tm;
    const d = parseDatePart(t);
    if (d !== null) return d;
    // дата + пробел + время
    const m = /^(.+?) (\d{1,2}(?::\d{1,2}){0,2}(?:\.\d+)?\s*(?:[AaPp][Mm]?)?)$/.exec(t);
    if (m) {
      const dd = parseDatePart(m[1]);
      const tt = parseTimeText(m[2]);
      if (dd !== null && tt !== null) return dd + tt;
    }
    return null;
  };
  /* Текст → число в арифметике: сначала число, затем дата/время. */
  E.textToNumber = function (s) {
    const n = parseNumber(s);
    return n !== null ? n : E.parseDateText(s);
  };

  /* ---------- Приведение скаляров (ссылки и массивы сюда не попадают) ---------- */
  E.toNumber = function (v) {
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (v === E.BLANK || v == null) return 0;
    if (typeof v === 'string') { const n = E.textToNumber(v); return n === null ? E.err('#VALUE!') : n; }
    if (E.isError(v)) return v;
    return E.err('#VALUE!');
  };

  E.toText = function (v) {
    if (typeof v === 'string') return v;
    if (typeof v === 'number') return numberToText(v);
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (v === E.BLANK || v == null) return '';
    if (E.isError(v)) return v;
    return E.err('#VALUE!');
  };

  E.toBool = function (v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (v === E.BLANK || v == null) return false;
    if (typeof v === 'string') {
      const u = v.toUpperCase();
      if (u === 'TRUE') return true;
      if (u === 'FALSE') return false;
      return E.err('#VALUE!');
    }
    if (E.isError(v)) return v;
    return E.err('#VALUE!');
  };

  /* Сравнение скаляров по правилам Excel → -1 / 0 / 1 (ошибки отсекаются раньше).
     Порядок типов: число < текст < логическое; пусто принимает тип второй стороны. */
  const collator = typeof Intl !== 'undefined' ? new Intl.Collator('en', { sensitivity: 'accent' })
    : { compare: (x, y) => { x = x.toLowerCase(); y = y.toLowerCase(); return x === y ? 0 : x < y ? -1 : 1; } };
  const rank = (v) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);
  E.compare = function (a, b) {
    if (a === E.BLANK && b === E.BLANK) return 0;
    if (a === E.BLANK) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
    if (b === E.BLANK) b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
    const ra = rank(a), rb = rank(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    if (ra === 0) {
      if (a === b) return 0;
      if (E.round15(a) === E.round15(b)) return 0;
      return a < b ? -1 : 1;
    }
    if (ra === 1) {
      if (a === b) return 0;
      const c = collator.compare(a, b); // без учёта регистра, с учётом диакритики
      return c === 0 ? 0 : c < 0 ? -1 : 1;
    }
    return a === b ? 0 : a ? 1 : -1;
  };

  /* ---------- Адреса A1 ---------- */
  E.colToNum = function (s) {
    let n = 0;
    for (const ch of s.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n;
  };
  E.numToCol = function (n) {
    let s = '';
    while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  };
  /* 'B3' → { r: 3, c: 2 } или null */
  E.parseA1 = function (ref) {
    const m = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(String(ref).trim());
    if (!m) return null;
    const c = E.colToNum(m[1]), r = Number(m[2]);
    if (c < 1 || c > E.MAX_COLS || r < 1 || r > E.MAX_ROWS) return null;
    return { r, c };
  };
  E.addr = (r, c) => E.numToCol(c) + r;

  /* ---------- Значения для тестов: формат золотых файлов ---------- */
  E.toPlain = function toPlain(v) {
    if (v === E.BLANK || v == null) return null;
    if (E.isError(v)) return v.code;
    if (E.isArray(v)) return v.rows.map((row) => row.map(toPlain));
    if (typeof v === 'number') return v === 0 ? 0 : v;
    if (v && typeof v === 'object' && v.syntax) return { syntax: true };
    return v;
  };
  E.fromPlain = function fromPlain(x) {
    if (x == null) return E.BLANK;
    if (Array.isArray(x)) return E.array(x.map((row) => (Array.isArray(row) ? row : [row]).map(fromPlain)));
    if (typeof x === 'string' && E.isErrorCode(x)) return E.err(x.toUpperCase());
    return x;
  };

  /* ---------- Реестр функций ---------- */
  const fns = Object.create(null);
  /* define('SUM', { min, max, lazy, volatile, refArgs: [индексы аргументов-только-ссылок], impl(args, ctx) }). */
  E.define = function (name, spec) {
    const key = String(name).toUpperCase();
    fns[key] = Object.assign({ min: 0, max: 255, lazy: false, volatile: false }, spec, { name: key });
    return fns[key];
  };
  E.has = (name) => Object.prototype.hasOwnProperty.call(fns, String(name).toUpperCase());
  E.getFn = (name) => fns[String(name).toUpperCase()] || null;
  E.list = () => Object.keys(fns).sort();
})();
