/* Движок формул — функции Statistical: AVERAGE, COUNT, COUNTA, COUNTBLANK, MIN, MAX, MEDIAN,
   LARGE, SMALL, RANK.EQ/RANK, RANK.AVG, MODE.SNGL/MODE, PERCENTILE.INC/PERCENTILE, PERCENTILE.EXC,
   QUARTILE.INC/QUARTILE, QUARTILE.EXC, STDEV.S/STDEV, STDEV.P/STDEVP, VAR.S/VAR, VAR.P/VARP. */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const isErr = E.isError;

  const withNumbers = (fn) => (args, ctx) => {
    const n = fx.numbers(args, ctx);
    return isErr(n) ? n : fn(n);
  };

  E.define('AVERAGE', {
    min: 1, max: 255,
    impl: withNumbers((n) => (n.length ? E.num(n.reduce((s, x) => s + x, 0) / n.length) : E.err('#DIV/0!')))
  });

  E.define('MIN', {
    min: 1, max: 255,
    impl: withNumbers((n) => (n.length ? n.reduce((m, x) => (x < m ? x : m)) : 0))
  });

  E.define('MAX', {
    min: 1, max: 255,
    impl: withNumbers((n) => (n.length ? n.reduce((m, x) => (x > m ? x : m)) : 0))
  });

  E.define('MEDIAN', {
    min: 1, max: 255,
    impl: withNumbers((n) => {
      if (!n.length) return E.err('#NUM!');
      const s = n.slice().sort((a, b) => a - b);
      const h = s.length >> 1;
      return s.length % 2 ? s[h] : E.num((s[h - 1] + s[h]) / 2);
    })
  });

  /* COUNT: в ссылках/массивах — только числа; прямые аргументы — числа, логические, текст-числа. Ошибки не считаются. */
  E.define('COUNT', {
    min: 1, max: 255,
    impl(args, ctx) {
      let k = 0;
      args.forEach((a, i) => {
        if (E.isRef(a) || E.isArray(a)) fx.eachValue(ctx, a, (x) => { if (typeof x === 'number') k++; });
        else if (args.missing && args.missing[i]) { /* пропущенный аргумент не считается */ }
        else if (typeof a === 'number' || typeof a === 'boolean') k++;
        else if (typeof a === 'string' && E.textToNumber(a) !== null) k++; // текст-число и текст-дата, как в SUM
      });
      return k;
    }
  });

  /* COUNTA: всё непустое, включая ошибки и "" из формулы. */
  E.define('COUNTA', {
    min: 1, max: 255,
    impl(args, ctx) {
      let k = 0;
      args.forEach((a, i) => {
        if (E.isRef(a) || E.isArray(a)) fx.eachValue(ctx, a, (x) => { if (x !== E.BLANK) k++; });
        else if (!(args.missing && args.missing[i]) && a !== E.BLANK) k++;
      });
      return k;
    }
  });

  /* COUNTBLANK(range): пустые ячейки и "" (текст нулевой длины); нули не считаются. Аргумент — только ссылка. */
  E.define('COUNTBLANK', {
    min: 1, max: 1, refArgs: [0],
    impl(args, ctx) {
      const a = args[0];
      if (isErr(a)) return a;
      if (!E.isRef(a)) return E.err('#VALUE!');
      let k = 0;
      fx.eachValue(ctx, a, (x) => { if (x === E.BLANK || x === '') k++; });
      return k;
    }
  });

  /* ---------- Порядковые статистики, ранги, мода, процентили, разброс ---------- */
  const given = (args, i) => args.length > i && !(args.missing && args.missing[i]);
  /* Числа набора-аргумента (как в SUM: из ссылок/массивов — только числа, ошибки наружу). */
  const dataOf = (ctx, a) => fx.numbers([a], ctx, { skipMissing: true });
  /* Числовой скаляр (пусто → 0); ошибки и нечисловой текст — наружу. */
  const toNum = (x) => (isErr(x) ? x : E.toNumber(x === E.BLANK ? 0 : x));
  const asc = (n) => n.slice().sort((a, b) => a - b);

  /* LARGE/SMALL(array, k): k — по элементам (LARGE(A1:A9,{1,2,3}) — массив); дробное k округляется вверх. */
  function kth(largest) {
    return (args, ctx) => {
      const n = dataOf(ctx, args[0]);
      if (isErr(n)) return n;
      const s = asc(n);
      return fx.scalar([args[1]], ctx, (kv) => {
        let k = toNum(kv);
        if (isErr(k)) return k;
        k = Math.ceil(k);
        if (k < 1 || k > s.length) return E.err('#NUM!');
        return largest ? s[s.length - k] : s[k - 1];
      });
    };
  }
  E.define('LARGE', { min: 2, max: 2, impl: kth(true) });
  E.define('SMALL', { min: 2, max: 2, impl: kth(false) });

  /* RANK.EQ / RANK.AVG(number, ref, [order]): order 0/пропущен — по убыванию, иначе по возрастанию.
     number и order — по элементам (RANK.EQ(B2:B9,B2:B9) разливается); нет в списке → #N/A;
     ref — только ссылка (константу-массив Excel не примет). */
  function rank(avg) {
    return (args, ctx) => {
      const n = dataOf(ctx, args[1]);
      if (isErr(n)) return n;
      const ord = given(args, 2) ? args[2] : 0;
      return fx.scalar([args[0], ord], ctx, (xv, ov) => {
        if (isErr(xv)) return xv;
        const order = toNum(ov);
        if (isErr(order)) return order;
        if (xv === E.BLANK) xv = 0;
        const x = E.toNumber(xv);
        if (isErr(x)) return x;
        let before = 0, same = 0;
        for (const v of n) {
          if (v === x) same++;
          else if (order ? v < x : v > x) before++;
        }
        if (!same) return E.err('#N/A');
        return avg ? E.num(before + (same + 1) / 2) : before + 1;
      });
    };
  }
  E.define('RANK.EQ', { min: 2, max: 3, refArgs: [1], impl: rank(false) });
  E.define('RANK', { min: 2, max: 3, refArgs: [1], impl: rank(false) });
  E.define('RANK.AVG', { min: 2, max: 3, refArgs: [1], impl: rank(true) });

  /* MODE.SNGL / MODE: самое частое число; при равенстве — то, что встретилось раньше; без повторов → #N/A. */
  const modeImpl = withNumbers((n) => {
    const cnt = new Map();
    let best = null, bestK = 1;
    for (const x of n) {
      const k = (cnt.get(x) || 0) + 1;
      cnt.set(x, k);
      if (k > bestK) { bestK = k; best = x; }
    }
    if (best === null) return E.err('#N/A');
    // при равенстве частот побеждает первое по порядку из набравших максимум
    for (const x of n) if (cnt.get(x) === bestK) return x;
    return best;
  });
  E.define('MODE.SNGL', { min: 1, max: 255, impl: modeImpl });
  E.define('MODE', { min: 1, max: 255, impl: modeImpl });

  /* Процентиль по отсортированным s: inc — ранг k·(n−1) (k от 0 до 1), exc — k·(n+1) (строго внутри). */
  function pct(s, k, exc) {
    if (!s.length) return E.err('#NUM!');
    let h;
    if (exc) {
      if (k <= 0 || k >= 1) return E.err('#NUM!');
      h = k * (s.length + 1) - 1;
      if (h < 0 || h > s.length - 1 + 1e-12) return E.err('#NUM!');
      h = Math.min(h, s.length - 1);
    } else {
      if (k < 0 || k > 1) return E.err('#NUM!');
      h = k * (s.length - 1);
    }
    const lo = Math.floor(h), f = h - lo;
    return E.num(f ? s[lo] + f * (s[lo + 1] - s[lo]) : s[lo]);
  }
  function percentile(exc, quart) {
    return (args, ctx) => {
      const n = dataOf(ctx, args[0]);
      if (isErr(n)) return n;
      const s = asc(n);
      return fx.scalar([args[1]], ctx, (kv) => {
        let k = toNum(kv);
        if (isErr(k)) return k;
        if (quart) {
          k = Math.trunc(k);
          if (exc ? k <= 0 || k >= 4 : k < 0 || k > 4) return E.err('#NUM!');
          k /= 4;
        }
        return pct(s, k, exc);
      });
    };
  }
  E.define('PERCENTILE.INC', { min: 2, max: 2, impl: percentile(false, false) });
  E.define('PERCENTILE', { min: 2, max: 2, impl: percentile(false, false) });
  E.define('PERCENTILE.EXC', { min: 2, max: 2, impl: percentile(true, false) });
  E.define('QUARTILE.INC', { min: 2, max: 2, impl: percentile(false, true) });
  E.define('QUARTILE', { min: 2, max: 2, impl: percentile(false, true) });
  E.define('QUARTILE.EXC', { min: 2, max: 2, impl: percentile(true, true) });

  /* Дисперсия: sample — по выборке (n−1), иначе по генеральной совокупности (n). */
  function variance(sample, root) {
    return withNumbers((n) => {
      const k = n.length - (sample ? 1 : 0);
      if (k < 1) return E.err('#DIV/0!');
      const m = n.reduce((s, x) => s + x, 0) / n.length;
      const v = n.reduce((s, x) => s + (x - m) * (x - m), 0) / k;
      return E.num(root ? Math.sqrt(v) : v);
    });
  }
  E.define('VAR.S', { min: 1, max: 255, impl: variance(true, false) });
  E.define('VAR', { min: 1, max: 255, impl: variance(true, false) });
  E.define('VAR.P', { min: 1, max: 255, impl: variance(false, false) });
  E.define('VARP', { min: 1, max: 255, impl: variance(false, false) });
  E.define('STDEV.S', { min: 1, max: 255, impl: variance(true, true) });
  E.define('STDEV', { min: 1, max: 255, impl: variance(true, true) });
  E.define('STDEV.P', { min: 1, max: 255, impl: variance(false, true) });
  E.define('STDEVP', { min: 1, max: 255, impl: variance(false, true) });
})();
