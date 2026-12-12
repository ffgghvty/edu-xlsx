/*
 * Движок формул — условная агрегация: критерии (E.makeCriterion), COUNTIF(S), SUMIF(S), AVERAGEIF(S),
 * MAXIFS, MINIFS и SUMPRODUCT. Подстановочные знаки — E.wildcardMatch из text.js (подключается раньше).
 */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const isErr = E.isError, BLANK = E.BLANK;
  const VALUE = () => E.err('#VALUE!');

  /* ---------- Критерии ----------
     makeCriterion(crit) → (cellValue) => bool. crit — скаляр (число, текст, логическое, пусто, ошибка).
     Правила (как в Excel):
     - пустая ячейка-критерий = 0; число 5 = текст "5" = "=5": совпадают числа 5 и текст, читаемый как 5;
     - операторы > >= < <= сравнивают только значения того же типа (числа с числами, текст с текстом);
     - "<>X" — отрицание "=X" (совпадают и пустые, и другие типы);
     - "" — пустые ячейки и "" из формул; "=" — только пустые; "<>" — все непустые;
     - текст с * ? ~ при = и <> — шаблон без учёта регистра; ошибка/"#N/A" — ячейки с той же ошибкой. */
  const OPS = ['>=', '<=', '<>', '>', '<', '='];
  const hasWild = (s) => /[*?~]/.test(s);
  /* Текст ячейки → число (с кэшем: одни и те же ячейки проверяются для каждого критерия-массива). */
  const numCache = new Map();
  function textNum(s) {
    let n = numCache.get(s);
    if (n === undefined) {
      if (numCache.size > 20000) numCache.clear();
      n = E.textToNumber(s);
      numCache.set(s, n);
    }
    return n;
  }
  const MAX_WORK = 5e7; // ячеек × условий × элементов критерия-массива — больше → #CALC!

  function makeCriterion(crit) {
    if (crit === BLANK || crit == null) crit = 0;
    let op = '=', operand;
    if (typeof crit === 'string') {
      const o = OPS.find((p) => crit.startsWith(p));
      if (o) { op = o; operand = crit.slice(o.length); } else operand = crit;
    } else operand = crit;

    let eq, ord = null; // eq(v) — равенство; ord(v) → -1/0/1 или null (несравнимо) для > < >= <=
    if (isErr(operand)) {
      const code = operand.code;
      eq = (v) => isErr(v) && v.code === code;
    } else if (typeof operand === 'number') {
      const n = operand;
      eq = (v) => (typeof v === 'number' && E.compare(v, n) === 0) ||
        (typeof v === 'string' && (() => { const t = textNum(v); return t !== null && E.compare(t, n) === 0; })());
      ord = (v) => (typeof v === 'number' ? E.compare(v, n) : null);
    } else if (typeof operand === 'boolean') {
      const b = operand;
      eq = (v) => v === b;
      ord = (v) => (typeof v === 'boolean' ? E.compare(v, b) : null);
    } else {
      const s = String(operand);
      const up = s.toUpperCase();
      if (s === '') {
        if (crit === '') return (v) => v === BLANK || v === ''; // "" — пустые и "" из формул
        if (op === '=') return (v) => v === BLANK;               // "=" — только пустые
        if (op === '<>') return (v) => v !== BLANK;              // "<>" — непустые (включая "" из формул)
        return () => false;                                       // ">" без операнда — ничего
      }
      const num = E.textToNumber(s);
      if (num !== null) return makeCriterionTyped(op, num, crit);
      if (up === 'TRUE' || up === 'FALSE') return makeCriterionTyped(op, up === 'TRUE', crit);
      if (E.isErrorCode(s)) return makeCriterionTyped(op, E.err(up), crit);
      if (hasWild(s)) { const m = E.wildcardMatcher(s); eq = (v, lv) => typeof v === 'string' && m(v, lv); }
      else {
        // Быстрый путь: совпадение без учёта регистра; критерий из ASCII сверяется только так,
        // иначе (кириллица, диакритика) — ещё и через E.compare (как оператор =).
        const sl = E.lowerText(s), sa = /^[\x00-\x7f]*$/.test(s);
        eq = (v, lv) => {
          if (typeof v !== 'string') return false;
          if ((lv !== undefined ? lv : E.lowerText(v)) === sl) return true;
          return !sa && E.compare(v, s) === 0;
        };
      }
      ord = (v) => (typeof v === 'string' ? E.compare(v, s) : null);
    }
    return byOp(op, eq, ord);
  }

  function makeCriterionTyped(op, operand, crit) {
    // Операнд уже разобран из текста: строим критерий так, будто передан скаляр с тем же оператором.
    const base = makeCriterion(operand);
    if (op === '=') return base;
    if (op === '<>') return (v, lv) => !base(v, lv);
    if (isErr(operand)) return () => false;
    const ord = typeof operand === 'number'
      ? (v) => (typeof v === 'number' ? E.compare(v, operand) : null)
      : (v) => (typeof v === 'boolean' ? E.compare(v, operand) : null);
    return byOp(op, base, ord);
  }

  function byOp(op, eq, ord) {
    switch (op) {
      case '=': return eq;
      case '<>': return (v, lv) => !eq(v, lv);
      case '>': return (v) => { const c = ord && ord(v); return c != null && c > 0; };
      case '<': return (v) => { const c = ord && ord(v); return c != null && c < 0; };
      case '>=': return (v) => { const c = ord && ord(v); return c != null && c >= 0; };
      case '<=': return (v) => { const c = ord && ord(v); return c != null && c <= 0; };
    }
    return () => false;
  }
  E.makeCriterion = makeCriterion;

  /* ---------- Диапазоны ----------
     area → { rows, h, w, H, W }: rows/h/w — прочитанная часть (целый столбец/строка — в пределах занятой
     области листа), H×W — настоящий размер ссылки (A:A — 1048576 строк). За прочитанной частью — пустые. */
  function area(ctx, v) {
    if (isErr(v)) return v;
    if (!E.isRef(v)) return VALUE();
    const d = fx.deref(ctx, v);
    if (isErr(d)) return d;
    const rows = E.isArray(d) ? d.rows : [[d]];
    const H = v.whole === 'col' ? E.MAX_ROWS - v.r1 + 1 : v.r2 - v.r1 + 1;
    const W = v.whole === 'row' ? E.MAX_COLS - v.c1 + 1 : v.c2 - v.c1 + 1;
    return { rows, h: rows.length, w: rows[0].length, H, W };
  }
  const cell = (a, r, c) => { const row = a.rows[r]; return row && c < row.length ? row[c] : BLANK; };
  /* Текст ячеек в нижнем регистре — один раз на диапазон (для сравнения с текстовыми критериями). */
  function lowRows(a) {
    if (!a.low) a.low = a.rows.map((row) => row.map((v) => (typeof v === 'string' ? E.lowerText(v) : undefined)));
    return a.low;
  }

  /* sum_range/average_range в SUMIF/AVERAGEIF: левый верхний угол + размер criteria_range (H×W). */
  function resized(ctx, v, H, W) {
    if (isErr(v)) return v;
    if (!E.isRef(v)) return VALUE();
    if (H === E.MAX_ROWS && v.r1 === 1) {
      return area(ctx, { type: 'ref', sheet: v.sheet, r1: 1, c1: v.c1, r2: E.MAX_ROWS, c2: Math.min(E.MAX_COLS, v.c1 + W - 1), whole: 'col' });
    }
    if (W === E.MAX_COLS && v.c1 === 1) {
      return area(ctx, { type: 'ref', sheet: v.sheet, r1: v.r1, c1: 1, r2: Math.min(E.MAX_ROWS, v.r1 + H - 1), c2: E.MAX_COLS, whole: 'row' });
    }
    return area(ctx, { type: 'ref', sheet: v.sheet, r1: v.r1, c1: v.c1,
      r2: Math.min(E.MAX_ROWS, v.r1 + H - 1), c2: Math.min(E.MAX_COLS, v.c1 + W - 1) });
  }

  /* Обход: { areas (условия), vals (значения или null), H, W, h, w } — h×w = объединение прочитанных частей. */
  function frame(areas, vals) {
    const all = vals ? areas.concat([vals]) : areas;
    return { areas, vals, H: areas[0].H, W: areas[0].W,
      h: Math.max(...all.map((a) => a.h)), w: Math.max(...all.map((a) => a.w)) };
  }

  /* Критерии-аргументы: ссылка на ячейку → значение; диапазон/массив → результат поэлементно (массив). */
  function withCriteria(ctx, f, crits, fn) {
    const vals = crits.map((c) => fx.deref(ctx, c));
    let combos = 1;
    vals.forEach((v) => { if (E.isArray(v)) combos = Math.max(combos, v.rows.length * v.rows[0].length); });
    if (f.h * f.w * f.areas.length * combos > MAX_WORK) return E.err('#CALC!');
    return fx.lift(vals, (...cs) => fn(cs.map(makeCriterion)));
  }

  /* Совпавшие ячейки: { hits: [[r, c]…], blanks } — blanks: сколько пустых за прочитанной частью совпали. */
  function mask(f, tests) {
    const hits = [];
    const { areas, h, w } = f;
    const lows = areas.map(lowRows);
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        let ok = true;
        for (let k = 0; k < areas.length && ok; k++) {
          const row = lows[k][r];
          ok = tests[k](cell(areas[k], r, c), row ? row[c] : undefined);
        }
        if (ok) hits.push([r, c]);
      }
    }
    const blanks = tests.every((t) => t(BLANK)) ? f.H * f.W - h * w : 0;
    return { hits, blanks };
  }

  /* Пары criteria_range/criteria начиная с индекса from → { areas, crits } или ошибка. */
  function pairs(args, ctx, from, H, W) {
    if ((args.length - from) % 2 !== 0 || args.length - from < 2) return VALUE();
    const areas = [], crits = [];
    for (let i = from; i < args.length; i += 2) {
      const a = area(ctx, args[i]);
      if (isErr(a)) return a;
      if (H != null && (a.H !== H || a.W !== W)) return VALUE();
      H = a.H; W = a.W;
      areas.push(a); crits.push(args[i + 1]);
    }
    return { areas, crits };
  }

  /* Агрегат по совпавшим ячейкам значения: числа берутся, текст/логические/пустые пропускаются, ошибка — наружу. */
  function aggregate(valArea, hits, kind) {
    let s = 0, n = 0, mx = -Infinity, mn = Infinity;
    for (const [r, c] of hits) {
      const v = cell(valArea, r, c);
      if (isErr(v)) return v;
      if (typeof v !== 'number') continue;
      s += v; n++;
      if (v > mx) mx = v;
      if (v < mn) mn = v;
    }
    switch (kind) {
      case 'sum': return E.num(s);
      case 'avg': return n ? E.num(s / n) : E.err('#DIV/0!');
      case 'max': return n ? mx : 0;
      case 'min': return n ? mn : 0;
    }
    return VALUE();
  }

  /* ---------- COUNTIF / COUNTIFS ---------- */
  const count = (f) => (tests) => { const m = mask(f, tests); return m.hits.length + m.blanks; };
  E.define('COUNTIF', {
    min: 2, max: 2, refArgs: [0],
    impl(args, ctx) {
      const a = area(ctx, args[0]);
      if (isErr(a)) return a;
      const f = frame([a], null);
      return withCriteria(ctx, f, [args[1]], count(f));
    }
  });

  const ODD = []; for (let i = 1; i < 255; i += 2) ODD.push(i);
  const EVEN = ODD.map((i) => i - 1);
  E.define('COUNTIFS', {
    min: 2, max: 254, evenArgs: true, refArgs: EVEN,
    impl(args, ctx) {
      const p = pairs(args, ctx, 0);
      if (isErr(p)) return p;
      const f = frame(p.areas, null);
      return withCriteria(ctx, f, p.crits, count(f));
    }
  });

  /* ---------- SUMIF / AVERAGEIF: (range, criteria, [sum_range]) ---------- */
  function ifOne(kind) {
    return function (args, ctx) {
      const a = area(ctx, args[0]);
      if (isErr(a)) return a;
      let vals = a;
      if (args.length > 2 && !(args.missing && args.missing[2])) {
        vals = resized(ctx, args[2], a.H, a.W);
        if (isErr(vals)) return vals;
      }
      const f = frame([a], vals);
      return withCriteria(ctx, f, [args[1]], (tests) => aggregate(vals, mask(f, tests).hits, kind));
    };
  }
  E.define('SUMIF', { min: 2, max: 3, refArgs: [0, 2], impl: ifOne('sum') });
  E.define('AVERAGEIF', { min: 2, max: 3, refArgs: [0, 2], impl: ifOne('avg') });

  /* ---------- SUMIFS / AVERAGEIFS / MAXIFS / MINIFS: (value_range, range1, crit1, …) ---------- */
  function ifMany(kind) {
    return function (args, ctx) {
      const v = area(ctx, args[0]);
      if (isErr(v)) return v;
      const p = pairs(args, ctx, 1, v.H, v.W);
      if (isErr(p)) return p;
      const f = frame(p.areas, v);
      return withCriteria(ctx, f, p.crits, (tests) => aggregate(v, mask(f, tests).hits, kind));
    };
  }
  const IFS = { min: 3, max: 255, oddArgs: true, refArgs: [0].concat(ODD) };
  E.define('SUMIFS', Object.assign({ impl: ifMany('sum') }, IFS));
  E.define('AVERAGEIFS', Object.assign({ impl: ifMany('avg') }, IFS));
  E.define('MAXIFS', Object.assign({ impl: ifMany('max') }, IFS));
  E.define('MINIFS', Object.assign({ impl: ifMany('min') }, IFS));

  /* ---------- SUMPRODUCT(array1, [array2], …) ----------
     Все массивы одного размера (иначе #VALUE!), нечисловые элементы = 0, ошибка в любом элементе — наружу. */
  E.define('SUMPRODUCT', {
    min: 1, max: 255,
    impl(args, ctx) {
      const arrs = [];
      for (const a of args) {
        const d = fx.deref(ctx, a);
        if (isErr(d)) return d;
        arrs.push(E.isArray(d) ? d.rows : [[d]]);
      }
      const h = arrs[0].length, w = arrs[0][0].length;
      if (arrs.some((x) => x.length !== h || x[0].length !== w)) return VALUE();
      let s = 0;
      for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          let p = 1;
          for (const x of arrs) {
            const v = x[r][c];
            if (isErr(v)) return v;
            p *= typeof v === 'number' ? v : 0;
          }
          s += p;
        }
      }
      return E.num(s);
    }
  });
})();
