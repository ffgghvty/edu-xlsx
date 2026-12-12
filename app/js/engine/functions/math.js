/* Движок формул — функции Math & Trig: SUM, PRODUCT, ROUND, ROUNDUP, ROUNDDOWN, ABS, INT, MOD, POWER, SQRT, TRUNC, SUBTOTAL,
   SIGN, PI, EXP, LN, LOG, LOG10, RAND, RANDBETWEEN, RANDARRAY. */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const isErr = E.isError;

  /* Числа из скаляров (ошибки — первая по порядку аргументов). */
  function nums(...vals) {
    const out = [];
    for (const v of vals) {
      if (isErr(v)) return v;
      const n = E.toNumber(v);
      if (isErr(n)) return n;
      out.push(n);
    }
    return out;
  }
  /* Скалярная числовая функция: поэлементно по массивам/диапазонам. */
  const numeric = (fn) => (args, ctx) => fx.scalar(args, ctx, (...vals) => {
    const n = nums(...vals);
    return isErr(n) ? n : fn(...n);
  });

  /* Сдвиг десятичной точки без двоичных ошибок: shift(1.005, 2) = 100.5. */
  function shift(n, k) {
    const [m, e] = String(n).split('e');
    return Number(m + 'e' + (Number(e || 0) + k));
  }
  /* Округление как в Excel: сначала до 15 значащих цифр (2.675 → 2.68), затем mode по модулю. */
  function roundWith(mode) {
    return numeric((x, d) => {
      d = Math.trunc(d);
      if (x === 0) return 0;
      const sign = x < 0 ? -1 : 1;
      const a = E.round15(Math.abs(x));
      // Знаков после запятой больше, чем значащих цифр у double, — округлять нечего (ROUND(1E-20,20) = 1E-20).
      if (d + Math.floor(Math.log10(a)) >= 15) return E.num(sign * a);
      if (d < -308) return 0;
      const s = shift(a, d);
      const r = mode === 'round' ? Math.round(s) : mode === 'up' ? Math.ceil(s) : Math.floor(s);
      return E.num(sign * shift(r, -d));
    });
  }

  E.define('SUM', {
    min: 1, max: 255,
    impl(args, ctx) {
      const n = fx.numbers(args, ctx);
      if (isErr(n)) return n;
      return E.num(n.reduce((s, x) => s + x, 0));
    }
  });

  E.define('PRODUCT', {
    min: 1, max: 255,
    impl(args, ctx) {
      const n = fx.numbers(args, ctx);
      if (isErr(n)) return n;
      if (!n.length) return 0; // без чисел — 0, как в Excel
      return E.num(n.reduce((s, x) => s * x, 1));
    }
  });

  E.define('ROUND', { min: 2, max: 2, impl: roundWith('round') });
  E.define('ROUNDUP', { min: 2, max: 2, impl: roundWith('up') });
  E.define('ROUNDDOWN', { min: 2, max: 2, impl: roundWith('down') });

  /* TRUNC(number, [num_digits]) — отбрасывание знаков к нулю (как ROUNDDOWN, num_digits по умолчанию 0). */
  const truncImpl = roundWith('down');
  E.define('TRUNC', { min: 1, max: 2, impl: (args, ctx) => truncImpl(args.length < 2 ? args.concat([0]) : args, ctx) });

  E.define('ABS', { min: 1, max: 1, impl: numeric((x) => E.num(Math.abs(x))) });
  E.define('INT', { min: 1, max: 1, impl: numeric((x) => E.num(Math.floor(x))) });

  E.define('MOD', {
    min: 2, max: 2,
    impl: numeric((n, d) => {
      if (d === 0) return E.err('#DIV/0!');
      const r = n - d * Math.floor(n / d);
      return E.num(r);
    })
  });

  E.define('POWER', { min: 2, max: 2, impl: numeric((x, y) => E.power(x, y)) });
  E.define('SQRT', { min: 1, max: 1, impl: numeric((x) => (x < 0 ? E.err('#NUM!') : E.num(Math.sqrt(x)))) });

  /* SUBTOTAL(function_num, ref1, …): 1–11 и 101–111 — AVERAGE, COUNT, COUNTA, MAX, MIN, PRODUCT, STDEV, STDEVP,
     SUM, VAR, VARP. Аргументы после первого — только ссылки (константу Excel ввести не даст). Ячейки, в которых
     стоит формула с SUBTOTAL, пропускаются (двойного счёта итогов нет). Скрытых строк в мини-листе нет — 1xx = xx. */
  const SUB = [null, 'avg', 'count', 'counta', 'max', 'min', 'product', 'stdev', 'stdevp', 'sum', 'var', 'varp'];
  function variance(n, sample) {
    const k = n.length - (sample ? 1 : 0);
    if (k < 1) return E.err('#DIV/0!');
    const m = n.reduce((s, x) => s + x, 0) / n.length;
    return n.reduce((s, x) => s + (x - m) * (x - m), 0) / k;
  }
  function subtotal(code, refs, ctx) {
    if (isErr(code)) return code;
    let k = E.toNumber(code === E.BLANK ? 0 : code);
    if (isErr(k)) return k;
    k = Math.trunc(k);
    if (k > 100) k -= 100;
    const op = k >= 1 && k <= 11 ? SUB[k] : null;
    if (!op) return E.err('#VALUE!');
    const n = [];
    let counta = 0, firstErr = null;
    for (const a of refs) {
      fx.eachCell(ctx, a, (x, r, c, sheet) => {
        if (ctx.wb.isSubtotalCell(sheet, r, c)) return;
        if (x !== E.BLANK) counta++;
        if (isErr(x)) { if (!firstErr) firstErr = x; } else if (typeof x === 'number') n.push(x);
      });
    }
    if (op === 'count') return n.length;
    if (op === 'counta') return counta;
    if (firstErr) return firstErr;
    const sum = () => n.reduce((s, x) => s + x, 0);
    switch (op) {
      case 'sum': return E.num(sum());
      case 'avg': return n.length ? E.num(sum() / n.length) : E.err('#DIV/0!');
      case 'max': return n.length ? n.reduce((m, x) => (x > m ? x : m)) : 0;
      case 'min': return n.length ? n.reduce((m, x) => (x < m ? x : m)) : 0;
      case 'product': return n.length ? E.num(n.reduce((s, x) => s * x, 1)) : 0;
      case 'var': case 'varp': { const v = variance(n, op === 'var'); return isErr(v) ? v : E.num(v); }
      default: { const v = variance(n, op === 'stdev'); return isErr(v) ? v : E.num(Math.sqrt(v)); }
    }
  }
  E.define('SUBTOTAL', {
    min: 2, max: 255, refArgsFrom: 1,
    impl(args, ctx) {
      const refs = args.slice(1);
      for (const a of refs) { if (isErr(a)) return a; if (!E.isRef(a)) return E.err('#VALUE!'); }
      const code = fx.deref(ctx, args[0]);
      return fx.lift([code], (x) => subtotal(x, refs, ctx));
    }
  });

  E.define('SIGN', { min: 1, max: 1, impl: numeric((x) => (x > 0 ? 1 : x < 0 ? -1 : 0)) });
  E.define('PI', { min: 0, max: 0, impl: () => Math.PI });
  E.define('EXP', { min: 1, max: 1, impl: numeric((x) => E.num(Math.exp(x))) });
  E.define('LN', { min: 1, max: 1, impl: numeric((x) => (x <= 0 ? E.err('#NUM!') : E.num(Math.log(x)))) });
  E.define('LOG10', { min: 1, max: 1, impl: numeric((x) => (x <= 0 ? E.err('#NUM!') : E.num(Math.log10(x)))) });
  /* LOG(number, [base]): основание по умолчанию 10; base = 1 → #DIV/0!. */
  E.define('LOG', {
    min: 1, max: 2,
    impl: (args, ctx) => numeric((x, b) => {
      if (x <= 0 || b <= 0) return E.err('#NUM!');
      if (b === 1) return E.err('#DIV/0!');
      return E.num(b === 10 ? Math.log10(x) : Math.log(x) / Math.log(b));
    })(args.length < 2 ? [args[0], 10] : args, ctx) // LOG(8,) — пустой аргумент = 0, а не 10
  });

  /* ---------- Случайные (волатильные): источник — книга (createWorkbook(…, { random })) или Math.random ---------- */
  const rnd = (ctx) => (ctx.wb && typeof ctx.wb.random === 'function' ? ctx.wb.random() : Math.random());
  E.define('RAND', { min: 0, max: 0, volatile: true, impl: (args, ctx) => rnd(ctx) });
  /* RANDBETWEEN(bottom, top): целое; bottom округляется вверх, top — вниз; bottom > top → #NUM!. */
  E.define('RANDBETWEEN', {
    min: 2, max: 2, volatile: true,
    impl: (args, ctx) => numeric((lo, hi) => {
      lo = Math.ceil(lo); hi = Math.floor(hi);
      if (lo > hi) return E.err('#NUM!');
      return lo + Math.floor(rnd(ctx) * (hi - lo + 1));
    })(args, ctx)
  });
  /* RANDARRAY([rows], [columns], [min], [max], [whole_number]): по умолчанию 1×1, от 0 до 1, дробные. */
  E.define('RANDARRAY', {
    min: 0, max: 5, volatile: true,
    impl(args, ctx) {
      const arg = (i, def) => {
        if (args.length <= i || (args.missing && args.missing[i])) return def;
        let v = fx.deref(ctx, args[i]);
        if (E.isArray(v)) v = v.rows[0][0];
        if (isErr(v)) return v;
        return v === E.BLANK ? 0 : v; // пустая ячейка — 0 (умолчание только для пропущенного аргумента)
      };
      const vals = [arg(0, 1), arg(1, 1), arg(2, 0), arg(3, 1)].map((v) => (isErr(v) ? v : E.toNumber(v)));
      for (const v of vals) if (isErr(v)) return v;
      let whole = arg(4, false);
      if (isErr(whole)) return whole;
      whole = E.toBool(whole);
      if (isErr(whole)) return whole;
      const R = Math.trunc(vals[0]), C = Math.trunc(vals[1]);
      let lo = vals[2], hi = vals[3];
      if (R < 0 || C < 0) return E.err('#VALUE!');
      if (R === 0 || C === 0) return E.err('#CALC!');
      if (R * C > E.MAX_ARRAY) return E.err('#NUM!');
      if (lo > hi) return E.err('#VALUE!');
      if (whole && (lo !== Math.trunc(lo) || hi !== Math.trunc(hi))) return E.err('#VALUE!');
      const rows = [];
      for (let r = 0; r < R; r++) {
        const row = [];
        for (let c = 0; c < C; c++) row.push(whole ? lo + Math.floor(rnd(ctx) * (hi - lo + 1)) : E.num(lo + rnd(ctx) * (hi - lo)));
        rows.push(row);
      }
      return R === 1 && C === 1 ? rows[0][0] : E.array(rows);
    }
  });

  E.fx.nums = nums;
  E.fx.numeric = numeric;
})();
