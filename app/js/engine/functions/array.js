/*
 * Движок формул — динамические массивы: FILTER, SORT, SORTBY, UNIQUE, SEQUENCE (этап 9).
 * Общие помощники для функций массивов (App.engine.arr):
 *   arr.grid(ctx, v) → строки [[…]] (ссылка → значения, скаляр → [[v]]) или ошибка (#CALC! — слишком большой диапазон);
 *   arr.dims(rows) → [R, C]; arr.result(rows) → E.array(rows), пустой результат → #CALC!;
 *   arr.transpose(rows); arr.int(ctx, v, def) → целое (усечение) | ошибка; arr.bool(ctx, v, def) → логическое | ошибка;
 *   arr.given(args, i) — аргумент передан и не пропущен; arr.sortCmp(a, b, desc) — порядок SORT (см. ниже);
 *   arr.key(v) — ключ равенства для UNIQUE (без учёта регистра).
 * Результат — E.array; книга сама разливает его (workbook.js), пустые элементы показываются как 0.
 */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const err = E.err, isErr = E.isError, BLANK = E.BLANK;

  function grid(ctx, v) {
    const d = fx.deref(ctx, v);
    if (isErr(d) && E.isRef(v)) return d;
    return E.isArray(d) ? d.rows : [[d]];
  }
  const dims = (rows) => [rows.length, rows.length ? rows[0].length : 0];
  const result = (rows) => (!rows.length || !rows[0].length ? err('#CALC!') : E.array(rows));
  const transpose = (rows) => (rows.length ? rows[0].map((_, c) => rows.map((row) => row[c])) : []);
  const given = (args, i) => args.length > i && !(args.missing && args.missing[i]);

  /* Скаляр из аргумента: массив/диапазон 1×1 → элемент, больше → #VALUE!. */
  function scalar(ctx, v) {
    const d = fx.deref(ctx, v);
    if (E.isArray(d)) return d.rows.length === 1 && d.rows[0].length === 1 ? d.rows[0][0] : err('#VALUE!');
    return d;
  }
  function int(ctx, v, def) {
    const x = scalar(ctx, v);
    if (isErr(x)) return x;
    if (x === BLANK) return def;
    const n = E.toNumber(x);
    return isErr(n) ? n : Math.trunc(n);
  }
  function bool(ctx, v, def) {
    const x = scalar(ctx, v);
    if (isErr(x)) return x;
    if (x === BLANK) return def;
    if (typeof x === 'string') { const n = E.textToNumber(x); if (n !== null) return n !== 0; }
    return E.toBool(x);
  }

  /* Порядок сортировки как в Excel: числа < текст (без регистра) < логические < ошибки; пустые — всегда последние
     (и при убывании). При убывании порядок типов обратный, кроме пустых. */
  const rank = (v) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : typeof v === 'boolean' ? 2 : isErr(v) ? 3 : 4);
  function sortCmp(a, b, desc) {
    const ra = rank(a), rb = rank(b);
    if (ra === 4 || rb === 4) return ra === rb ? 0 : ra === 4 ? 1 : -1;
    let c;
    if (ra !== rb) c = ra < rb ? -1 : 1;
    else if (ra === 3) c = 0;
    else c = E.compare(a, b);
    return desc ? -c : c;
  }

  /* Ключ равенства для UNIQUE: тип + значение; текст без учёта регистра; пусто — отдельное значение. */
  function key(v) {
    if (typeof v === 'number') return 'n' + E.round15(v);
    if (typeof v === 'string') return 't' + v.toLowerCase();
    if (typeof v === 'boolean') return 'b' + v;
    if (isErr(v)) return 'e' + v.code;
    return 'z';
  }

  E.arr = { grid, dims, result, transpose, given, scalar, int, bool, sortCmp, key };

  /* ---------- FILTER(array, include, [if_empty]) ---------- */
  E.define('FILTER', {
    min: 2, max: 3,
    impl(args, ctx) {
      const a = grid(ctx, args[0]);
      if (isErr(a)) return a;
      const inc = grid(ctx, args[1]);
      if (isErr(inc)) return inc;
      const [R, C] = dims(a), [iR, iC] = dims(inc);
      let byRow;
      if (iC === 1 && iR === R) byRow = true;
      else if (iR === 1 && iC === C) byRow = false;
      else return err('#VALUE!');
      const flags = [];
      for (const row of inc) for (const x of row) {
        if (isErr(x)) return x;
        let b;
        if (x === BLANK) b = false;
        else if (typeof x === 'string') return err('#VALUE!');
        else b = E.toBool(x);
        if (isErr(b)) return b;
        flags.push(b);
      }
      let out;
      if (byRow) out = a.filter((_, i) => flags[i]);
      else out = a.map((row) => row.filter((_, j) => flags[j]));
      if (!out.length || !out[0].length) {
        if (given(args, 2)) return fx.deref(ctx, args[2]);
        return err('#CALC!');
      }
      return E.array(out);
    }
  });

  /* ---------- SORT(array, [sort_index], [sort_order], [by_col]) ---------- */
  function intList(ctx, v, def) {
    if (v === undefined) return [def];
    const g = grid(ctx, v);
    if (isErr(g)) return g;
    if (g.length !== 1 && g[0].length !== 1) return err('#VALUE!');
    const out = [];
    for (const row of g) for (const x of row) {
      if (isErr(x)) return x;
      if (x === BLANK) { out.push(def); continue; }
      const n = E.toNumber(x);
      if (isErr(n)) return n;
      out.push(Math.trunc(n));
    }
    return out;
  }

  /* Стабильная сортировка индексов по ключам [{ get(i), desc }]. */
  function order(n, keys) {
    const idx = [];
    for (let i = 0; i < n; i++) idx.push(i);
    idx.sort((x, y) => {
      for (const k of keys) { const c = sortCmp(k.get(x), k.get(y), k.desc); if (c) return c; }
      return x - y;
    });
    return idx;
  }

  E.define('SORT', {
    min: 1, max: 4,
    impl(args, ctx) {
      let a = grid(ctx, args[0]);
      if (isErr(a)) return a;
      const byCol = given(args, 3) ? bool(ctx, args[3], false) : false;
      if (isErr(byCol)) return byCol;
      if (byCol) a = transpose(a);
      const ind = intList(ctx, given(args, 1) ? args[1] : undefined, 1);
      if (isErr(ind)) return ind;
      const ord = intList(ctx, given(args, 2) ? args[2] : undefined, 1);
      if (isErr(ord)) return ord;
      const width = a[0].length;
      if (ind.some((i) => i < 1 || i > width)) return err('#VALUE!');
      if (ord.some((o) => o !== 1 && o !== -1)) return err('#VALUE!');
      if (ord.length !== 1 && ord.length !== ind.length) return err('#VALUE!');
      const keys = ind.map((i, k) => ({ get: (r) => a[r][i - 1], desc: (ord.length === 1 ? ord[0] : ord[k]) === -1 }));
      const out = order(a.length, keys).map((r) => a[r]);
      return E.array(byCol ? transpose(out) : out);
    }
  });

  /* ---------- SORTBY(array, by_array1, [sort_order1], …) ---------- */
  E.define('SORTBY', {
    min: 2, max: 253,
    impl(args, ctx) {
      const a = grid(ctx, args[0]);
      if (isErr(a)) return a;
      const [R, C] = dims(a);
      let dir = null; // 'row' — сортируем строки (by — столбец), 'col' — столбцы (by — строка)
      const keys = [];
      for (let i = 1; i < args.length; i += 2) {
        if (!given(args, i)) return err('#VALUE!');
        const by = grid(ctx, args[i]);
        if (isErr(by)) return by;
        const [bR, bC] = dims(by);
        let d;
        if (bC === 1 && bR === R && (bR > 1 || C === 1 || R === 1)) d = 'row';
        else if (bR === 1 && bC === C) d = 'col';
        else return err('#VALUE!');
        if (bR === 1 && bC === 1 && dir) d = dir;
        if (dir && d !== dir) return err('#VALUE!');
        dir = d;
        let o = 1;
        if (given(args, i + 1)) {
          o = int(ctx, args[i + 1], 1);
          if (isErr(o)) return o;
          if (o !== 1 && o !== -1) return err('#VALUE!');
        }
        const vec = d === 'row' ? by.map((row) => row[0]) : by[0];
        keys.push({ get: (k) => vec[k], desc: o === -1 });
      }
      if (dir === 'row') return E.array(order(R, keys).map((r) => a[r]));
      const idx = order(C, keys);
      return E.array(a.map((row) => idx.map((j) => row[j])));
    }
  });

  /* ---------- UNIQUE(array, [by_col], [exactly_once]) ---------- */
  E.define('UNIQUE', {
    min: 1, max: 3,
    impl(args, ctx) {
      let a = grid(ctx, args[0]);
      if (isErr(a)) return a;
      const byCol = given(args, 1) ? bool(ctx, args[1], false) : false;
      if (isErr(byCol)) return byCol;
      const once = given(args, 2) ? bool(ctx, args[2], false) : false;
      if (isErr(once)) return once;
      if (byCol) a = transpose(a);
      const seen = new Map(); // ключ → { row, count }
      a.forEach((row) => {
        const k = row.map(key).join('\u0001');
        const e = seen.get(k);
        if (e) e.count++; else seen.set(k, { row, count: 1 });
      });
      const out = [...seen.values()].filter((e) => !once || e.count === 1).map((e) => e.row);
      if (!out.length) return err('#CALC!');
      return E.array(byCol ? transpose(out) : out);
    }
  });

  /* ---------- SEQUENCE(rows, [columns], [start], [step]) ---------- */
  E.define('SEQUENCE', {
    min: 1, max: 4,
    impl(args, ctx) {
      const num = (i, def) => {
        if (!given(args, i)) return def;
        const x = scalar(ctx, args[i]);
        if (isErr(x)) return x;
        if (x === BLANK) return def;
        return E.toNumber(x);
      };
      const rows = num(0, 1), cols = num(1, 1), start = num(2, 1), step = num(3, 1);
      for (const v of [rows, cols, start, step]) if (isErr(v)) return v;
      const R = Math.trunc(rows), C = Math.trunc(cols);
      if (R < 0 || C < 0) return err('#VALUE!');
      if (R === 0 || C === 0) return err('#CALC!');
      if (R * C > E.MAX_ARRAY) return err('#NUM!');
      const out = [];
      for (let r = 0; r < R; r++) {
        const row = [];
        for (let c = 0; c < C; c++) row.push(E.num(start + (r * C + c) * step));
        out.push(row);
      }
      return E.array(out);
    }
  });
})();
