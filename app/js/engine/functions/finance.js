/*
 * Движок формул — финансовые функции: PMT, IPMT, PPMT, FV, PV, NPER, RATE, NPV, IRR, XNPV, XIRR, MIRR,
 * EFFECT, NOMINAL, CUMIPMT, CUMPRINC. Знаки как в Excel: выплаты — отрицательные, поступления — положительные.
 * type ≠ 0 → 1 (платёж в начале периода). Нет сходимости (RATE, IRR, XIRR) → #NUM!.
 */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const isErr = E.isError;
  const NUM = () => E.err('#NUM!');

  /* Скалярная числовая функция: пропущенные необязательные аргументы заменяются defs[i]; поэлементно по массивам. */
  function fin(defs, fn) {
    return (args, ctx) => {
      const a = args.map((x, i) => (args.missing && args.missing[i] && defs[i] !== undefined ? defs[i] : x));
      for (let i = a.length; i < defs.length; i++) if (defs[i] !== undefined) a.push(defs[i]);
      return fx.scalar(a, ctx, (...vals) => {
        const n = [];
        for (const v of vals) {
          if (isErr(v)) return v;
          const x = E.toNumber(v);
          if (isErr(x)) return x;
          n.push(x);
        }
        const r = fn(...n);
        return typeof r === 'number' ? (isFinite(r) ? E.num(r) : NUM()) : r;
      });
    };
  }
  const T = (t) => (t ? 1 : 0);

  function pmtF(r, n, pv, fv, t) {
    if (r === 0) return -(pv + fv) / n;
    const g = Math.pow(1 + r, n);
    return -(fv + pv * g) * r / ((1 + r * t) * (g - 1));
  }
  function fvF(r, n, pmt, pv, t) {
    if (r === 0) return -(pv + pmt * n);
    const g = Math.pow(1 + r, n);
    return -(pv * g + pmt * (1 + r * t) * (g - 1) / r);
  }
  function pvF(r, n, pmt, fv, t) {
    if (r === 0) return -(fv + pmt * n);
    const g = Math.pow(1 + r, n);
    return -(fv + pmt * (1 + r * t) * (g - 1) / r) / g;
  }
  function ipmtF(r, per, n, pv, fv, t) {
    const pmt = pmtF(r, n, pv, fv, t);
    if (t) {
      if (per === 1) return 0;
      return (fvF(r, per - 2, pmt, pv, 1) - pmt) * r;
    }
    return fvF(r, per - 1, pmt, pv, 0) * r;
  }

  E.define('PMT', { min: 3, max: 5, impl: fin([, , , 0, 0], (r, n, pv, fv, t) => (n === 0 ? NUM() : pmtF(r, n, pv, fv, T(t)))) });
  E.define('FV', { min: 3, max: 5, impl: fin([, , , 0, 0], (r, n, pmt, pv, t) => fvF(r, n, pmt, pv, T(t))) });
  E.define('PV', { min: 3, max: 5, impl: fin([, , , 0, 0], (r, n, pmt, fv, t) => pvF(r, n, pmt, fv, T(t))) });
  E.define('IPMT', {
    min: 4, max: 6,
    impl: fin([, , , , 0, 0], (r, per, n, pv, fv, t) => {
      per = Math.trunc(per);
      if (per < 1 || per > n || n <= 0) return NUM();
      return ipmtF(r, per, n, pv, fv, T(t));
    })
  });
  E.define('PPMT', {
    min: 4, max: 6,
    impl: fin([, , , , 0, 0], (r, per, n, pv, fv, t) => {
      per = Math.trunc(per);
      if (per < 1 || per > n || n <= 0) return NUM();
      return pmtF(r, n, pv, fv, T(t)) - ipmtF(r, per, n, pv, fv, T(t));
    })
  });
  E.define('NPER', {
    min: 3, max: 5,
    impl: fin([, , , 0, 0], (r, pmt, pv, fv, t) => {
      t = T(t);
      if (r === 0) return pmt === 0 ? NUM() : -(pv + fv) / pmt;
      const z = pmt * (1 + r * t) / r;
      const q = (z - fv) / (pv + z);
      if (!(q > 0) || r <= -1) return NUM();
      const d = Math.log(1 + r);
      return d === 0 ? NUM() : Math.log(q) / d;
    })
  });
  E.define('RATE', {
    min: 3, max: 6,
    impl: fin([, , , 0, 0, 0.1], (n, pmt, pv, fv, t, guess) => {
      t = T(t);
      if (n <= 0 || (pv === 0 && pmt === 0 && fv === 0)) return NUM();
      const f = (r) => (r === 0 ? pv + pmt * n + fv : pv * Math.pow(1 + r, n) + pmt * (1 + r * t) * (Math.pow(1 + r, n) - 1) / r + fv);
      let r = guess;
      for (let i = 0; i < 100; i++) {
        if (r <= -1) break;
        const y = f(r);
        const h = 1e-7 * Math.max(1, Math.abs(r));
        const d = (f(r + h) - f(r - h)) / (2 * h);
        if (!isFinite(y) || !isFinite(d) || d === 0) break;
        const nr = r - y / d;
        if (Math.abs(nr - r) < 1e-10) return isFinite(nr) && nr > -1 ? nr : NUM();
        r = nr;
      }
      // запасной метод: поиск смены знака на сетке ставок и деление пополам
      const grid = [-0.99, -0.9, -0.5, -0.2, -0.1, -0.05, -0.01, -0.001, 0.0001, 0.001, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 100];
      for (let i = 0; i + 1 < grid.length; i++) {
        let lo = grid[i], hi = grid[i + 1], flo = f(lo), fhi = f(hi);
        if (!isFinite(flo) || !isFinite(fhi) || flo * fhi > 0) continue;
        for (let k = 0; k < 200; k++) {
          const mid = (lo + hi) / 2, fm = f(mid);
          if (flo * fm <= 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
          if (hi - lo < 1e-14) break;
        }
        return (lo + hi) / 2;
      }
      return NUM();
    })
  });

  /* Накопленные проценты / основной долг за периоды start..end. */
  function cum(principal) {
    return fin([], (r, n, pv, s, e, t) => {
      s = Math.trunc(s); e = Math.trunc(e); n = Math.trunc(n); t = Math.trunc(t);
      if (r <= 0 || n <= 0 || pv <= 0 || s < 1 || e < s || e > n || (t !== 0 && t !== 1)) return NUM();
      let sum = 0;
      for (let p = s; p <= e; p++) {
        const i = ipmtF(r, p, n, pv, 0, t);
        sum += principal ? pmtF(r, n, pv, 0, t) - i : i;
      }
      return sum;
    });
  }
  E.define('CUMIPMT', { min: 6, max: 6, impl: cum(false) });
  E.define('CUMPRINC', { min: 6, max: 6, impl: cum(true) });

  E.define('EFFECT', {
    min: 2, max: 2,
    impl: fin([], (r, n) => { n = Math.trunc(n); return r <= 0 || n < 1 ? NUM() : Math.pow(1 + r / n, n) - 1; })
  });
  E.define('NOMINAL', {
    min: 2, max: 2,
    impl: fin([], (r, n) => { n = Math.trunc(n); return r <= 0 || n < 1 ? NUM() : n * (Math.pow(1 + r, 1 / n) - 1); })
  });

  /* ---------- Потоки: NPV, IRR, XNPV, XIRR, MIRR ---------- */
  const scalarNum = (ctx, v) => {
    v = fx.deref(ctx, v);
    if (E.isArray(v)) v = v.rows[0][0];
    if (isErr(v)) return v;
    return E.toNumber(v);
  };
  const hasBoth = (v) => v.some((x) => x > 0) && v.some((x) => x < 0);

  E.define('NPV', {
    min: 2, max: 255,
    impl(args, ctx) {
      const r = scalarNum(ctx, args[0]);
      if (isErr(r)) return r;
      const v = fx.numbers(args.slice(1), ctx);
      if (isErr(v)) return v;
      if (r === -1) return E.err('#DIV/0!');
      return E.num(v.reduce((s, x, i) => s + x / Math.pow(1 + r, i + 1), 0));
    }
  });

  function solve(f, df, guess) {
    let r = guess;
    for (let i = 0; i < 100; i++) {
      const y = f(r), d = df(r);
      if (!isFinite(y) || !isFinite(d) || d === 0) return null;
      let nr = r - y / d;
      if (nr <= -1) nr = (r - 1) / 2; // не выпускать за -100%
      if (Math.abs(nr - r) < 1e-10) return nr;
      r = nr;
    }
    return null;
  }

  E.define('IRR', {
    min: 1, max: 2,
    impl(args, ctx) {
      const v = fx.numbers([args[0]], ctx);
      if (isErr(v)) return v;
      let g = 0.1;
      if (args.length > 1 && !(args.missing && args.missing[1])) { g = scalarNum(ctx, args[1]); if (isErr(g)) return g; }
      if (!hasBoth(v)) return NUM();
      const f = (r) => v.reduce((s, x, i) => s + x / Math.pow(1 + r, i), 0);
      const df = (r) => v.reduce((s, x, i) => s - i * x / Math.pow(1 + r, i + 1), 0);
      const r = solve(f, df, g);
      return r === null ? NUM() : E.num(r);
    }
  });

  /* Значения ссылки/массива/скаляра по порядку (без пропуска пустых и текста). */
  function flat(ctx, a) {
    const out = [];
    if (E.isRef(a) || E.isArray(a)) fx.eachValue(ctx, a, (x) => { out.push(x); return true; });
    else out.push(fx.deref(ctx, a));
    return out;
  }
  /* Значения и даты попарно по позиции; пусто/текст в паре → #VALUE!. */
  function xargs(args, ctx) {
    const vs = flat(ctx, args[1]), ds = flat(ctx, args[2]);
    if (vs.length !== ds.length || !vs.length) return NUM();
    const v = [], d = [];
    for (let i = 0; i < vs.length; i++) {
      for (const x of [vs[i], ds[i]]) if (isErr(x)) return x;
      if (typeof vs[i] !== 'number' || typeof ds[i] !== 'number') return E.err('#VALUE!');
      v.push(vs[i]); d.push(Math.trunc(ds[i]));
    }
    if (d.some((x) => x < d[0] || x < 0)) return NUM();
    return { v, d };
  }
  E.define('XNPV', {
    min: 3, max: 3,
    impl(args, ctx) {
      const r = scalarNum(ctx, args[0]);
      if (isErr(r)) return r;
      const x = xargs(args, ctx);
      if (isErr(x)) return x;
      if (r <= -1) return NUM();
      return E.num(x.v.reduce((s, y, i) => s + y / Math.pow(1 + r, (x.d[i] - x.d[0]) / 365), 0));
    }
  });
  E.define('XIRR', {
    min: 2, max: 3,
    impl(args, ctx) {
      const x = xargs([null, args[0], args[1]], ctx);
      if (isErr(x)) return x;
      let g = 0.1;
      if (args.length > 2 && !(args.missing && args.missing[2])) { g = scalarNum(ctx, args[2]); if (isErr(g)) return g; }
      if (!hasBoth(x.v)) return NUM();
      const t = x.d.map((d) => (d - x.d[0]) / 365);
      const f = (r) => x.v.reduce((s, y, i) => s + y / Math.pow(1 + r, t[i]), 0);
      const df = (r) => x.v.reduce((s, y, i) => s - t[i] * y / Math.pow(1 + r, t[i] + 1), 0);
      const r = solve(f, df, g);
      return r === null ? NUM() : E.num(r);
    }
  });

  E.define('MIRR', {
    min: 3, max: 3,
    impl(args, ctx) {
      const v = fx.numbers([args[0]], ctx);
      if (isErr(v)) return v;
      const fr = scalarNum(ctx, args[1]); if (isErr(fr)) return fr;
      const rr = scalarNum(ctx, args[2]); if (isErr(rr)) return rr;
      const n = v.length;
      if (!hasBoth(v) || n < 2) return E.err('#DIV/0!');
      if (fr === -1 || rr === -1) return E.err('#DIV/0!');
      let pos = 0, neg = 0;
      v.forEach((x, i) => {
        if (x > 0) pos += x / Math.pow(1 + rr, i + 1);
        else if (x < 0) neg += x / Math.pow(1 + fr, i + 1);
      });
      const q = -pos * Math.pow(1 + rr, n) / (neg * (1 + fr));
      if (!(q > 0)) return NUM();
      return E.num(Math.pow(q, 1 / (n - 1)) - 1);
    }
  });
})();
