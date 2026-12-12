/*
 * Движок формул — функции Date & Time: DATE, YEAR, MONTH, DAY, TIME, HOUR, MINUTE, SECOND, TODAY, NOW,
 * DATEVALUE, TIMEVALUE, DAYS, EDATE, EOMONTH, WEEKDAY, WEEKNUM, NETWORKDAYS, NETWORKDAYS.INTL, WORKDAY, DATEDIF.
 * Даты — серийные числа системы 1900 (помощники в values.js: dateToSerial, serialToDate, parseDateText).
 * Текст-дата в аргументах ("2025-03-15", "3/15/2025") приводится через E.toNumber.
 */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const isErr = E.isError;
  const NUM = () => E.err('#NUM!');
  const VALUE = () => E.err('#VALUE!');

  /* Аргумент-дата: число ≥ 0 и ≤ 31.12.9999 (дробная часть сохраняется), иначе #NUM!/#VALUE!. */
  function dateArg(v) {
    if (isErr(v)) return v;
    const n = E.toNumber(v);
    if (isErr(n)) return n;
    if (n < 0 || n >= E.MAX_DATE + 1) return NUM();
    return n;
  }
  function intArg(v) {
    if (isErr(v)) return v;
    const n = E.toNumber(v);
    return isErr(n) ? n : Math.trunc(n);
  }
  const firstErr = (...xs) => xs.find(isErr);
  const inRange = (s) => (s < 0 || s > E.MAX_DATE ? NUM() : s);

  /* Скалярная функция над датами/числами с поэлементным применением к массивам. */
  const scalar = (fn) => (args, ctx) => fx.scalar(args, ctx, fn);

  /* ---------- DATE, части даты ---------- */
  E.define('DATE', {
    min: 3, max: 3,
    impl: scalar((a, b, c) => {
      const y = intArg(a), m = intArg(b), d = intArg(c);
      const e = firstErr(y, m, d);
      if (e) return e;
      if (y < 0 || y >= 10000) return NUM();
      return inRange(E.dateToSerial(y < 1900 ? y + 1900 : y, m, d));
    })
  });

  const part = (key) => scalar((v) => {
    const n = dateArg(v);
    if (isErr(n)) return n;
    return E.serialToDate(n)[key];
  });
  E.define('YEAR', { min: 1, max: 1, impl: part('y') });
  E.define('MONTH', { min: 1, max: 1, impl: part('m') });
  E.define('DAY', { min: 1, max: 1, impl: part('d') });

  /* ---------- Время ---------- */
  E.define('TIME', {
    min: 3, max: 3,
    impl: scalar((a, b, c) => {
      const h = intArg(a), m = intArg(b), s = intArg(c);
      const e = firstErr(h, m, s);
      if (e) return e;
      if (h > 32767 || m > 32767 || s > 32767) return NUM();
      const total = h * 3600 + m * 60 + s;
      if (total < 0) return NUM();
      return E.num((total % 86400) / 86400);
    })
  });

  const tpart = (key) => scalar((v) => {
    const n = dateArg(v);
    if (isErr(n)) return n;
    return E.serialToTime(n)[key];
  });
  E.define('HOUR', { min: 1, max: 1, impl: tpart('h') });
  E.define('MINUTE', { min: 1, max: 1, impl: tpart('mi') });
  E.define('SECOND', { min: 1, max: 1, impl: tpart('s') });

  /* ---------- TODAY, NOW (волатильные; «сейчас» — из книги: createWorkbook(…, { now })) ---------- */
  const nowOf = (ctx) => (ctx && ctx.wb && ctx.wb.now ? ctx.wb.now() : E.jsDateToSerial(new Date()));
  E.define('TODAY', { min: 0, max: 0, volatile: true, impl: (args, ctx) => Math.floor(nowOf(ctx)) });
  E.define('NOW', { min: 0, max: 0, volatile: true, impl: (args, ctx) => nowOf(ctx) });

  /* ---------- DATEVALUE, TIMEVALUE: только текст ---------- */
  function textArg(v) {
    if (isErr(v)) return v;
    if (typeof v !== 'string') return VALUE();
    const n = E.parseDateText(v);
    if (n === null || n < 0 || n >= E.MAX_DATE + 1) return VALUE();
    return n;
  }
  E.define('DATEVALUE', { min: 1, max: 1, impl: scalar((v) => { const n = textArg(v); return isErr(n) ? n : Math.floor(n); }) });
  E.define('TIMEVALUE', { min: 1, max: 1, impl: scalar((v) => { const n = textArg(v); return isErr(n) ? n : E.num(E.round15(n - Math.floor(n))); }) });

  /* ---------- DAYS, EDATE, EOMONTH ---------- */
  E.define('DAYS', {
    min: 2, max: 2,
    impl: scalar((a, b) => {
      const e1 = dateArg(a), s1 = dateArg(b);
      const e = firstErr(e1, s1);
      if (e) return e;
      return Math.floor(e1) - Math.floor(s1);
    })
  });

  function addMonths(a, b, endOfMonth) {
    const s = dateArg(a), k = intArg(b);
    const e = firstErr(s, k);
    if (e) return e;
    const d = E.serialToDate(s);
    const total = d.y * 12 + (d.m - 1) + k;
    const y = Math.floor(total / 12), m = (total % 12) + 1;
    if (y < 1900 || y > 9999) return NUM();
    const dim = E.daysInMonth(y, m);
    return inRange(E.dateToSerial(y, m, endOfMonth ? dim : Math.min(Math.max(d.d, 1), dim)));
  }
  E.define('EDATE', { min: 2, max: 2, impl: scalar((a, b) => addMonths(a, b, false)) });
  E.define('EOMONTH', { min: 2, max: 2, impl: scalar((a, b) => addMonths(a, b, true)) });

  /* ---------- WEEKDAY, WEEKNUM ---------- */
  // Первый день недели (1 = воскресенье … 7 = суббота) для return_type 11–17; WEEKDAY 1/2/3 — отдельно.
  E.define('WEEKDAY', {
    min: 1, max: 2,
    impl(args, ctx) {
      const vals = args.map((a) => fx.deref(ctx, a));
      if (args.length < 2 || (args.missing && args.missing[1])) vals[1] = 1;
      return fx.lift(vals, (a, t) => {
        const n = dateArg(a), type = intArg(t);
        const e = firstErr(n, type);
        if (e) return e;
        const w = E.weekdayOf(n); // 1 = вс
        if (type === 1) return w;
        if (type === 2) return ((w + 5) % 7) + 1;
        if (type === 3) return (w + 5) % 7;
        if (type >= 11 && type <= 17) {
          const start = ((type - 11 + 1) % 7) + 1; // 11 → пн (2), 17 → вс (1)
          return ((w - start + 7) % 7) + 1;
        }
        return NUM();
      });
    }
  });

  const WEEKNUM_START = { 1: 1, 2: 2, 11: 2, 12: 3, 13: 4, 14: 5, 15: 6, 16: 7, 17: 1 };
  function isoWeek(n) {
    const iso = ((E.weekdayOf(n) + 5) % 7) + 1; // пн = 1 … вс = 7
    const thu = Math.floor(n) - iso + 4;
    const y = thu < 1 ? 1899 : E.serialToDate(thu).y; // четверг недели раньше 1.1.1900 → неделя 1899 года
    return Math.floor((thu - E.dateToSerial(y, 1, 1)) / 7) + 1;
  }
  E.define('WEEKNUM', {
    min: 1, max: 2,
    impl(args, ctx) {
      const vals = args.map((a) => fx.deref(ctx, a));
      if (args.length < 2 || (args.missing && args.missing[1])) vals[1] = 1;
      return fx.lift(vals, (a, t) => {
        const n = dateArg(a), type = intArg(t);
        const e = firstErr(n, type);
        if (e) return e;
        if (type === 21) return isoWeek(n);
        const start = WEEKNUM_START[type];
        if (!start) return NUM();
        const day = Math.floor(n);
        const jan1 = E.dateToSerial(E.serialToDate(day).y, 1, 1);
        const j = (E.weekdayOf(jan1) - start + 7) % 7; // сколько дней недели прошло до 1 января
        return Math.floor((day - jan1 + j) / 7) + 1;
      });
    }
  });

  /* ---------- Рабочие дни ---------- */
  /* Маска выходных: индекс 0 = понедельник … 6 = воскресенье (как строка "0000011" в .INTL). */
  const WEEKEND_CODES = { 1: '0000011', 2: '1000001', 3: '1100000', 4: '0110000', 5: '0011000', 6: '0001100', 7: '0000110',
    11: '0000001', 12: '1000000', 13: '0100000', 14: '0010000', 15: '0001000', 16: '0000100', 17: '0000010' };
  function weekendMask(v) {
    if (v === E.BLANK || v === undefined) return WEEKEND_CODES[1];
    if (isErr(v)) return v;
    if (typeof v === 'string') {
      if (!/^[01]{7}$/.test(v) || v === '1111111') return VALUE();
      return v;
    }
    const n = E.toNumber(v);
    if (isErr(n)) return n;
    return WEEKEND_CODES[Math.trunc(n)] || NUM();
  }
  const monIndex = (s) => (E.weekdayOf(s) + 5) % 7; // пн = 0 … вс = 6

  /* Праздники: ссылка/массив/скаляр → Set серийных дней или ошибка. Пустые пропускаются. */
  function holidaySet(ctx, h) {
    const set = new Set();
    if (h === undefined || h === E.BLANK) return set;
    let e = null;
    fx.eachValue(ctx, h, (x) => {
      if (x === E.BLANK) return true;
      const n = dateArg(x);
      if (isErr(n)) { e = n; return false; }
      set.add(Math.floor(n));
      return true;
    });
    return e || set;
  }

  function countWorkdays(s, t, mask, hol) {
    const sign = s <= t ? 1 : -1;
    const a = Math.min(s, t), b = Math.max(s, t);
    const perWeek = [...mask].filter((c) => c === '0').length;
    const total = b - a + 1;
    const weeks = Math.floor(total / 7);
    let count = weeks * perWeek;
    for (let d = a + weeks * 7; d <= b; d++) if (mask[monIndex(d)] === '0') count++;
    hol.forEach((d) => { if (d >= a && d <= b && mask[monIndex(d)] === '0') count--; });
    return sign * count;
  }

  function networkdays(ctx, sv, ev, wv, hv) {
    return fx.lift([fx.deref(ctx, sv), fx.deref(ctx, ev)], (a, b) => {
      const s = dateArg(a), t = dateArg(b);
      const e = firstErr(s, t);
      if (e) return e;
      const mask = weekendMask(wv === undefined ? undefined : fx.deref(ctx, wv));
      if (isErr(mask)) return mask;
      const hol = holidaySet(ctx, hv);
      if (isErr(hol)) return hol;
      return countWorkdays(Math.floor(s), Math.floor(t), mask, hol);
    });
  }
  const opt = (args, i) => (i < args.length && !(args.missing && args.missing[i]) ? args[i] : undefined);

  E.define('NETWORKDAYS', { min: 2, max: 3, impl: (args, ctx) => networkdays(ctx, args[0], args[1], undefined, opt(args, 2)) });
  E.define('NETWORKDAYS.INTL', {
    min: 2, max: 4,
    impl: (args, ctx) => networkdays(ctx, args[0], args[1], opt(args, 2), opt(args, 3))
  });

  E.define('WORKDAY', {
    min: 2, max: 3,
    impl(args, ctx) {
      const hv = opt(args, 2);
      return fx.lift([fx.deref(ctx, args[0]), fx.deref(ctx, args[1])], (a, b) => {
        const s = dateArg(a), k = intArg(b);
        const e = firstErr(s, k);
        if (e) return e;
        const hol = holidaySet(ctx, hv);
        if (isErr(hol)) return hol;
        const mask = WEEKEND_CODES[1];
        let d = Math.floor(s);
        const step = k < 0 ? -1 : 1;
        let left = Math.abs(k);
        // Целые недели — скачком (5 рабочих дней = 7 календарных), остаток и праздники — по дням.
        if (!hol.size && left > 10) {
          const w = Math.floor((left - 5) / 5);
          d += step * w * 7;
          left -= w * 5;
        }
        while (left > 0) {
          d += step;
          if (d < 0 || d > E.MAX_DATE) return NUM();
          if (mask[monIndex(d)] === '0' && !hol.has(d)) left--;
        }
        return inRange(d);
      });
    }
  });

  /* ---------- DATEDIF (недокументированная в мастере функций, но есть в Excel) ---------- */
  E.define('DATEDIF', {
    min: 3, max: 3,
    impl: scalar((a, b, u) => {
      const s = dateArg(a), t = dateArg(b);
      const e = firstErr(s, t, u);
      if (e) return e;
      const unit = String(E.toText(u)).toUpperCase();
      const S = Math.floor(s), T = Math.floor(t);
      if (S > T) return NUM();
      const d1 = E.serialToDate(S), d2 = E.serialToDate(T);
      let months = (d2.y - d1.y) * 12 + (d2.m - d1.m);
      if (d2.d < d1.d) months--;
      switch (unit) {
        case 'D': return T - S;
        case 'M': return months;
        case 'Y': return Math.floor(months / 12);
        case 'YM': return months % 12;
        case 'MD': {
          if (d2.d >= d1.d) return d2.d - d1.d;
          // как в Excel: дни предыдущего месяца конечной даты − день начала + день конца (бывает < 0)
          const pm = d2.m === 1 ? 12 : d2.m - 1, py = d2.m === 1 ? d2.y - 1 : d2.y;
          return E.daysInMonth(py, pm) - d1.d + d2.d;
        }
        case 'YD': {
          // дата начала в году конца (29.02 в невисокосном → 01.03, как DATE); позже конца — год назад
          let start = E.dateToSerial(d2.y, d1.m, d1.d);
          if (start > T) start = E.dateToSerial(d2.y - 1, d1.m, d1.d);
          return T - start;
        }
      }
      return NUM();
    })
  });
})();
