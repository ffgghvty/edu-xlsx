/*
 * Движок формул — форма массива: CHOOSECOLS, CHOOSEROWS, TAKE, DROP, VSTACK, HSTACK, TOCOL, TOROW, WRAPROWS,
 * WRAPCOLS, EXPAND, TRANSPOSE. Ссылки разворачиваются в массивы, скаляр — массив 1×1; результат — E.array.
 * Отрицательные индексы — с конца; 0 или выход за границы в CHOOSE* → #VALUE!; TAKE/DROP с пустым результатом → #CALC!;
 * VSTACK, HSTACK, WRAPROWS, WRAPCOLS, EXPAND дополняют недостающее #N/A (или pad_with).
 */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const err = E.err, isErr = E.isError, BLANK = E.BLANK;
  const given = (args, i) => args.length > i && !(args.missing && args.missing[i]);

  /* Аргумент → строки данных или ошибка (скалярная ошибка / слишком большой диапазон). */
  function rowsOf(ctx, v) {
    const d = fx.deref(ctx, v);
    if (isErr(d)) return d;
    return E.isArray(d) ? d.rows : [[d]];
  }
  /* Целое-скаляр (первый элемент, усечение). */
  function int(ctx, v) {
    let d = fx.deref(ctx, v);
    if (E.isArray(d)) d = d.rows[0][0];
    if (isErr(d)) return d;
    const n = E.toNumber(d === BLANK ? 0 : d);
    return isErr(n) ? n : Math.trunc(n);
  }
  /* Список целых из аргументов (массивы разворачиваются). */
  function ints(ctx, vs) {
    const out = [];
    for (const v of vs) {
      const d = fx.deref(ctx, v);
      const items = E.isArray(d) ? [].concat(...d.rows) : [d];
      for (const x of items) {
        if (isErr(x)) return x;
        const n = E.toNumber(x === BLANK ? 0 : x);
        if (isErr(n)) return n;
        out.push(Math.trunc(n));
      }
    }
    return out;
  }
  const pad = (ctx, args, i) => {
    if (!given(args, i)) return err('#N/A');
    let d = fx.deref(ctx, args[i]);
    if (E.isArray(d)) d = d.rows[0][0];
    return d;
  };
  const W = (rows) => rows[0].length;
  const out = (rows) => E.array(rows);
  const flag = (ctx, args, i) => {
    if (!given(args, i)) return false;
    let d = fx.deref(ctx, args[i]);
    if (E.isArray(d)) d = d.rows[0][0];
    if (isErr(d)) return d;
    return E.toBool(d);
  };

  E.define('CHOOSECOLS', {
    min: 2, max: 255,
    impl(args, ctx) {
      const rows = rowsOf(ctx, args[0]);
      if (isErr(rows)) return rows;
      const idx = ints(ctx, args.slice(1));
      if (isErr(idx)) return idx;
      const w = W(rows);
      const cols = [];
      for (const i of idx) {
        if (i === 0 || Math.abs(i) > w) return err('#VALUE!');
        cols.push(i > 0 ? i - 1 : w + i);
      }
      return out(rows.map((row) => cols.map((c) => row[c])));
    }
  });

  E.define('CHOOSEROWS', {
    min: 2, max: 255,
    impl(args, ctx) {
      const rows = rowsOf(ctx, args[0]);
      if (isErr(rows)) return rows;
      const idx = ints(ctx, args.slice(1));
      if (isErr(idx)) return idx;
      const h = rows.length, res = [];
      for (const i of idx) {
        if (i === 0 || Math.abs(i) > h) return err('#VALUE!');
        res.push(rows[i > 0 ? i - 1 : h + i].slice());
      }
      return out(res);
    }
  });

  /* Диапазон [a,b) по счётчику n из длины len (n<0 — с конца). */
  const takeRange = (n, len) => (n >= 0 ? [0, Math.min(n, len)] : [Math.max(len + n, 0), len]);
  const dropRange = (n, len) => (n >= 0 ? [Math.min(n, len), len] : [0, Math.max(len + n, 0)]);

  function takeDrop(isTake) {
    const rng = isTake ? takeRange : dropRange;
    return {
      min: 2, max: 3,
      impl(args, ctx) {
        const rows = rowsOf(ctx, args[0]);
        if (isErr(rows)) return rows;
        let r0 = 0, r1 = rows.length, c0 = 0, c1 = W(rows);
        if (given(args, 1)) {
          const n = int(ctx, args[1]);
          if (isErr(n)) return n;
          if (isTake && n === 0) return err('#CALC!');
          [r0, r1] = rng(n, rows.length);
        }
        if (given(args, 2)) {
          const n = int(ctx, args[2]);
          if (isErr(n)) return n;
          if (isTake && n === 0) return err('#CALC!');
          [c0, c1] = rng(n, W(rows));
        }
        if (r1 <= r0 || c1 <= c0) return err('#CALC!');
        return out(rows.slice(r0, r1).map((row) => row.slice(c0, c1)));
      }
    };
  }
  E.define('TAKE', takeDrop(true));
  E.define('DROP', takeDrop(false));

  E.define('VSTACK', {
    min: 1, max: 254,
    impl(args, ctx) {
      const parts = [];
      for (const a of args) {
        const r = rowsOf(ctx, a);
        if (isErr(r)) { parts.push([[r]]); continue; }
        parts.push(r);
      }
      const w = Math.max(...parts.map(W));
      const res = [];
      for (const p of parts) for (const row of p) {
        const x = row.slice();
        while (x.length < w) x.push(err('#N/A'));
        res.push(x);
      }
      return out(res);
    }
  });

  E.define('HSTACK', {
    min: 1, max: 254,
    impl(args, ctx) {
      const parts = [];
      for (const a of args) {
        const r = rowsOf(ctx, a);
        parts.push(isErr(r) ? [[r]] : r);
      }
      const h = Math.max(...parts.map((p) => p.length));
      const res = [];
      for (let i = 0; i < h; i++) {
        const row = [];
        for (const p of parts) {
          if (i < p.length) row.push(...p[i]);
          else for (let k = 0; k < W(p); k++) row.push(err('#N/A'));
        }
        res.push(row);
      }
      return out(res);
    }
  });

  function flatten(isCol) {
    return {
      min: 1, max: 3,
      impl(args, ctx) {
        const rows = rowsOf(ctx, args[0]);
        if (isErr(rows)) return rows;
        let ign = 0;
        if (given(args, 1)) {
          ign = int(ctx, args[1]);
          if (isErr(ign)) return ign;
          if (ign < 0 || ign > 3) return err('#VALUE!');
        }
        const byCol = flag(ctx, args, 2);
        if (isErr(byCol)) return byCol;
        const items = [];
        const h = rows.length, w = W(rows);
        const push = (x) => {
          if ((ign === 1 || ign === 3) && x === BLANK) return;
          if ((ign === 2 || ign === 3) && isErr(x)) return;
          items.push(x);
        };
        if (byCol) for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) push(rows[r][c]);
        else for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) push(rows[r][c]);
        if (!items.length) return err('#CALC!');
        return out(isCol ? items.map((x) => [x]) : [items]);
      }
    };
  }
  E.define('TOCOL', flatten(true));
  E.define('TOROW', flatten(false));

  function wrap(byRows) {
    return {
      min: 2, max: 3,
      impl(args, ctx) {
        const rows = rowsOf(ctx, args[0]);
        if (isErr(rows)) return rows;
        if (rows.length > 1 && W(rows) > 1) return err('#VALUE!');
        const n = int(ctx, args[1]);
        if (isErr(n)) return n;
        if (n < 1) return err('#NUM!');
        const items = [].concat(...rows);
        const p = pad(ctx, args, 2);
        const groups = [];
        for (let i = 0; i < items.length; i += n) {
          const g = items.slice(i, i + n);
          while (g.length < n) g.push(p);
          groups.push(g);
        }
        if (byRows) return out(groups);
        return out(Array.from({ length: n }, (_, r) => groups.map((g) => g[r])));
      }
    };
  }
  E.define('WRAPROWS', wrap(true));
  E.define('WRAPCOLS', wrap(false));

  E.define('EXPAND', {
    min: 2, max: 4,
    impl(args, ctx) {
      const rows = rowsOf(ctx, args[0]);
      if (isErr(rows)) return rows;
      let nr = rows.length, nc = W(rows);
      if (given(args, 1)) { nr = int(ctx, args[1]); if (isErr(nr)) return nr; }
      if (given(args, 2)) { nc = int(ctx, args[2]); if (isErr(nc)) return nc; }
      if (nr < rows.length || nc < W(rows)) return err('#VALUE!');
      if (nr * nc > E.MAX_ARRAY) return err('#CALC!');
      const p = pad(ctx, args, 3);
      const res = [];
      for (let r = 0; r < nr; r++) {
        const row = [];
        for (let c = 0; c < nc; c++) row.push(r < rows.length && c < W(rows) ? rows[r][c] : p);
        res.push(row);
      }
      return out(res);
    }
  });

  /* TRANSPOSE(array): строки ↔ столбцы; пустые ячейки на листе дают 0 (как в Excel). */
  E.define('TRANSPOSE', {
    min: 1, max: 1,
    impl(args, ctx) {
      const rows = rowsOf(ctx, args[0]);
      if (isErr(rows)) return rows;
      return out(rows[0].map((_, c) => rows.map((row) => (row[c] === BLANK ? 0 : row[c]))));
    }
  });
})();
