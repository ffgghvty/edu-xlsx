/*
 * Движок формул — поиск и ссылки: VLOOKUP, HLOOKUP, MATCH, INDEX, XLOOKUP, XMATCH, CHOOSE, ROW, COLUMN, ROWS,
 * COLUMNS, ADDRESS, OFFSET, INDIRECT.
 * Сравнение при поиске: без учёта регистра, текст ≠ число («5» не найдёт 5), пустая искомая — как 0,
 * пустые ячейки и ошибки в просматриваемом диапазоне не совпадают ни с чем.
 * Приблизительный поиск VLOOKUP/HLOOKUP/MATCH — двоичный, как в Excel (на неотсортированных данных результат
 * «странный» так же, как в Excel); среди равных возвращается последний.
 * INDEX, XLOOKUP, CHOOSE, OFFSET, INDIRECT возвращают ссылку, если вход — ссылка (работает INDEX(…):INDEX(…)).
 * ROW()/COLUMN() без аргумента — ячейка формулы (вершина стека вычисления книги); вне ячейки — как A1.
 * Нужен text.js (E.wildcardMatch).
 */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const err = E.err, isErr = E.isError, BLANK = E.BLANK;

  /* ---------- Форма и данные аргумента ---------- */
  /* Размеры «как написано»: A:A — 1048576 строк (для ROWS, проверок размеров, INDEX). */
  function rawDims(v) {
    if (E.isRef(v)) return [v.r2 - v.r1 + 1, v.c2 - v.c1 + 1];
    if (E.isArray(v)) return [v.rows.length, v.rows[0].length];
    return [1, 1];
  }
  /* Данные (целые столбцы обрезаны по занятой области; за её краем — пусто). */
  function grid(ctx, v) {
    const d = fx.deref(ctx, v);
    if (isErr(d) && E.isRef(v)) return d; // #CALC! — слишком большой диапазон
    return E.isArray(d) ? d.rows : [[d]];
  }
  const cellOf = (g, r, c) => (g[r] && g[r][c] !== undefined ? g[r][c] : BLANK);

  /* Часть аргумента: смещения с 0, h×w. Ссылка → ссылка, массив → массив (1×1 → значение). */
  function slice(src, r0, c0, h, w) {
    if (E.isRef(src)) {
      const ref = { type: 'ref', sheet: src.sheet, r1: src.r1 + r0, c1: src.c1 + c0, r2: src.r1 + r0 + h - 1, c2: src.c1 + c0 + w - 1 };
      if (src.whole === 'col' && r0 === 0 && h === src.r2 - src.r1 + 1) ref.whole = 'col';
      if (src.whole === 'row' && c0 === 0 && w === src.c2 - src.c1 + 1) ref.whole = 'row';
      return ref;
    }
    if (E.isArray(src)) {
      const rows = src.rows.slice(r0, r0 + h).map((row) => row.slice(c0, c0 + w));
      return rows.length === 1 && rows[0].length === 1 ? rows[0][0] : E.array(rows);
    }
    return src;
  }

  /* Значение → скаляр (диапазон/массив → первый элемент), для поэлементных вызовов. */
  function first(ctx, v) {
    v = fx.deref(ctx, v);
    return E.isArray(v) ? v.rows[0][0] : v;
  }
  /* Искомое значение (массив → поэлементно). */
  function eachLookup(ctx, lv, fn) {
    lv = fx.deref(ctx, lv);
    if (E.isArray(lv)) return E.array(lv.rows.map((row) => row.map((x) => first(ctx, fn(x)))));
    return fn(lv);
  }
  const prep = (x) => (x === BLANK ? 0 : x);

  /* Целое из аргумента (усечение), ошибка — как есть. */
  function intArg(ctx, v, def) {
    if (v === undefined) return def;
    v = first(ctx, v);
    if (v === BLANK && def !== undefined) return def;
    const n = E.toNumber(v);
    return isErr(n) ? n : Math.trunc(n);
  }
  const given = (args, i) => args.length > i && !(args.missing && args.missing[i]);

  /* ---------- Сравнение ---------- */
  const tp = (v) => (typeof v === 'number' ? 'n' : typeof v === 'string' ? 's' : typeof v === 'boolean' ? 'b' : null);
  const sameType = (y, x) => tp(y) !== null && tp(y) === tp(x);
  const hasWild = (s) => /[*?~]/.test(s);
  /* Точное совпадение кандидата y с искомым x. */
  function eq(x, y, wild) {
    if (!sameType(y, x)) return false;
    if (typeof x === 'string') return wild && hasWild(x) ? E.wildcardMatch(x, y) : E.compare(x, y) === 0;
    return x === y;
  }
  /* Порядок одинаковых типов. */
  function cmp(a, b) {
    if (typeof a === 'number') return a === b ? 0 : a < b ? -1 : 1;
    return E.compare(a, b);
  }

  /* Двоичный поиск как в Excel: последняя позиция, где значение ≤ x (desc: ≥ x); чужие типы пропускаются. */
  function bsearch(get, n, x, desc) {
    let lo = 0, hi = n - 1, best = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      let m = mid;
      while (m >= lo && !sameType(get(m), x)) m--;
      if (m < lo) { lo = mid + 1; continue; }
      const c = cmp(get(m), x);
      if (desc ? c >= 0 : c <= 0) { best = m; lo = mid + 1; } else hi = m - 1;
    }
    return best;
  }
  function linear(get, n, x, wild) {
    for (let i = 0; i < n; i++) if (eq(x, get(i), wild)) return i;
    return -1;
  }

  /* ---------- VLOOKUP / HLOOKUP ---------- */
  function vh(vertical) {
    return {
      min: 3, max: 4,
      impl(args, ctx) {
        const table = args[0 + 1];
        if (isErr(table)) return table;
        const g = grid(ctx, table);
        if (isErr(g)) return g;
        const [R, C] = rawDims(table);
        const k = intArg(ctx, args[2]);
        if (isErr(k)) return k;
        if (k < 1) return err('#VALUE!');
        if (k > (vertical ? C : R)) return err('#REF!');
        let approx = true;
        if (args.length > 3) {
          const b = E.toBool(first(ctx, args[3]));
          if (isErr(b)) return b;
          approx = b;
        }
        const n = vertical ? Math.min(R, g.length) : Math.min(C, g[0].length);
        const get = vertical ? (i) => cellOf(g, i, 0) : (i) => cellOf(g, 0, i);
        return eachLookup(ctx, args[0], (x) => {
          if (isErr(x)) return x;
          x = prep(x);
          const i = approx ? bsearch(get, n, x, false) : linear(get, n, x, true);
          if (i < 0) return err('#N/A');
          return vertical ? cellOf(g, i, k - 1) : cellOf(g, k - 1, i);
        });
      }
    };
  }
  E.define('VLOOKUP', vh(true));
  E.define('HLOOKUP', vh(false));

  /* Одномерный вектор поиска: { get, n } или null (двумерный). */
  function vector(ctx, v) {
    const g = grid(ctx, v);
    if (isErr(g)) return g;
    const [R, C] = rawDims(v);
    if (R !== 1 && C !== 1) return null;
    if (C === 1) return { get: (i) => cellOf(g, i, 0), n: Math.min(R, g.length), len: R, vertical: true };
    return { get: (i) => cellOf(g, 0, i), n: Math.min(C, g[0].length), len: C, vertical: false };
  }

  /* ---------- MATCH ---------- */
  E.define('MATCH', {
    min: 2, max: 3,
    impl(args, ctx) {
      if (isErr(args[1])) return args[1];
      const vec = vector(ctx, args[1]);
      if (isErr(vec)) return vec;
      let t = given(args, 2) ? intArg(ctx, args[2]) : 1;
      if (args.length > 2 && !given(args, 2)) t = 0; // MATCH(x, r, ) — пропущенный = 0
      if (isErr(t)) return t;
      t = t > 0 ? 1 : t < 0 ? -1 : 0;
      return eachLookup(ctx, args[0], (x) => {
        if (isErr(x)) return x;
        if (!vec) return err('#N/A');
        x = prep(x);
        const i = t === 0 ? linear(vec.get, vec.n, x, true) : bsearch(vec.get, vec.n, x, t < 0);
        return i < 0 ? err('#N/A') : i + 1;
      });
    }
  });

  /* ---------- XLOOKUP / XMATCH ---------- */
  /* Позиция (с 0) или -1. mode: 0 точно, -1 точно или меньше, 1 точно или больше, 2 подстановки; search: 1/-1/2/-2. */
  function xfind(vec, x, mode, search) {
    const n = vec.n;
    const rev = search === -1 || search === -2;
    let best = -1;
    for (let k = 0; k < n; k++) {
      const i = rev ? n - 1 - k : k;
      const y = vec.get(i);
      if (eq(x, y, mode === 2)) return i;
      if ((mode === -1 || mode === 1) && sameType(y, x)) {
        const c = cmp(y, x);
        if (mode === -1 ? c < 0 : c > 0) {
          if (best < 0 || (mode === -1 ? cmp(y, vec.get(best)) > 0 : cmp(y, vec.get(best)) < 0)) best = i;
        }
      }
    }
    // Пустые ячейки за краем занятой области: «точно или больше» для 0 не нужно — пусто не совпадает.
    return best;
  }
  function modes(ctx, args, mi) {
    const mode = given(args, mi) ? intArg(ctx, args[mi]) : 0;
    if (isErr(mode)) return mode;
    const search = given(args, mi + 1) ? intArg(ctx, args[mi + 1]) : 1;
    if (isErr(search)) return search;
    if (![0, -1, 1, 2].includes(mode) || ![1, -1, 2, -2].includes(search)) return err('#VALUE!');
    return { mode, search };
  }

  E.define('XLOOKUP', {
    min: 3, max: 6,
    impl(args, ctx) {
      const la = args[1], ra = args[2];
      if (isErr(la)) return la;
      if (isErr(ra)) return ra;
      const vec = vector(ctx, la);
      if (isErr(vec)) return vec;
      if (!vec) return err('#VALUE!');
      const [RR, RC] = rawDims(ra);
      if (vec.vertical ? RR !== vec.len : RC !== vec.len) return err('#VALUE!');
      const m = modes(ctx, args, 4);
      if (isErr(m)) return m;
      const pick = (i) => (vec.vertical ? slice(ra, i, 0, 1, RC) : slice(ra, 0, i, RR, 1));
      const notFound = () => (given(args, 3) ? args[3] : err('#N/A'));
      const lv = fx.deref(ctx, args[0]);
      if (!E.isArray(lv)) {
        if (isErr(lv)) return lv;
        const i = xfind(vec, prep(lv), m.mode, m.search);
        return i < 0 ? notFound() : pick(i);
      }
      return eachLookup(ctx, lv, (x) => {
        if (isErr(x)) return x;
        const i = xfind(vec, prep(x), m.mode, m.search);
        return i < 0 ? notFound() : pick(i);
      });
    }
  });

  E.define('XMATCH', {
    min: 2, max: 4,
    impl(args, ctx) {
      if (isErr(args[1])) return args[1];
      const vec = vector(ctx, args[1]);
      if (isErr(vec)) return vec;
      const m = modes(ctx, args, 2);
      if (isErr(m)) return m;
      return eachLookup(ctx, args[0], (x) => {
        if (isErr(x)) return x;
        if (!vec) return err('#VALUE!');
        const i = xfind(vec, prep(x), m.mode, m.search);
        return i < 0 ? err('#N/A') : i + 1;
      });
    }
  });

  /* ---------- INDEX ---------- */
  E.define('INDEX', {
    min: 2, max: 4,
    impl(args, ctx) {
      const src = args[0];
      if (isErr(src)) return src;
      if (given(args, 3)) {
        const a = intArg(ctx, args[3]);
        if (isErr(a)) return a;
        if (a !== 1) return err('#REF!');
      }
      const [R, C] = rawDims(src);
      const hasCol = given(args, 2);
      const one = (rv, cv) => {
        let rn = rv === BLANK ? 0 : E.toNumber(rv);
        if (isErr(rn)) return rn;
        let cn = 0;
        if (hasCol) { cn = cv === BLANK ? 0 : E.toNumber(cv); if (isErr(cn)) return cn; }
        rn = Math.trunc(rn); cn = Math.trunc(cn);
        if (rn < 0 || cn < 0) return err('#VALUE!');
        if (!hasCol) {
          if (R === 1 && C > 1) { cn = rn; rn = 1; } // одна строка: номер — это столбец
          else if (C === 1) cn = 1;
        }
        if (rn > R || cn > C) return err('#REF!');
        return slice(src, rn === 0 ? 0 : rn - 1, cn === 0 ? 0 : cn - 1, rn === 0 ? R : 1, cn === 0 ? C : 1);
      };
      const rv = args[1] === undefined ? BLANK : fx.deref(ctx, args[1]);
      const cv = hasCol ? fx.deref(ctx, args[2]) : BLANK;
      if (!E.isArray(rv) && !E.isArray(cv)) return one(rv, cv);
      return fx.lift([rv, cv], (r, c) => first(ctx, one(r, c)));
    }
  });

  /* ---------- CHOOSE ---------- */
  E.define('CHOOSE', {
    min: 2, max: 255,
    impl(args, ctx) {
      const n = args.length - 1;
      const choose = (iv) => {
        if (isErr(iv)) return iv;
        let i = E.toNumber(iv);
        if (isErr(i)) return i;
        i = Math.trunc(i);
        return i < 1 || i > n ? err('#VALUE!') : i;
      };
      const iv = fx.deref(ctx, args[0]);
      if (!E.isArray(iv)) {
        const i = choose(iv);
        return isErr(i) ? i : args[i];
      }
      const vals = args.slice(1).map((a) => fx.deref(ctx, a));
      return fx.lift([iv].concat(vals), function (x) {
        const i = choose(x);
        return isErr(i) ? i : arguments[i];
      });
    }
  });

  /* ---------- ROW / COLUMN / ROWS / COLUMNS ---------- */
  /* Ячейка формулы: вершина стека вычисления книги ('Sheet1!B3'); вне ячейки — A1. */
  function here(ctx) {
    const st = ctx.wb && ctx.wb._stack;
    const id = st && st.length ? st[st.length - 1] : null;
    const p = id ? E.parseA1(id.slice(id.lastIndexOf('!') + 1)) : null;
    return p || { r: 1, c: 1 };
  }
  function rowcol(isRow) {
    return {
      min: 0, max: 1,
      impl(args, ctx) {
        if (!args.length || (args.missing && args.missing[0])) { const h = here(ctx); return isRow ? h.r : h.c; }
        const v = args[0];
        if (isErr(v)) return v;
        if (!E.isRef(v)) return err('#VALUE!');
        const a = isRow ? v.r1 : v.c1, b = isRow ? v.r2 : v.c2;
        if (a === b) return a;
        if (b - a + 1 > E.MAX_ARRAY) return err('#CALC!');
        const list = [];
        for (let i = a; i <= b; i++) list.push(i);
        return E.array(isRow ? list.map((x) => [x]) : [list]);
      }
    };
  }
  E.define('ROW', rowcol(true));
  E.define('COLUMN', rowcol(false));
  E.define('ROWS', { min: 1, max: 1, impl(args) { return isErr(args[0]) ? args[0] : rawDims(args[0])[0]; } });
  E.define('COLUMNS', { min: 1, max: 1, impl(args) { return isErr(args[0]) ? args[0] : rawDims(args[0])[1]; } });

  /* ---------- ADDRESS ---------- */
  function quoteSheet(s) {
    if (s === '') return '';
    return /^[A-Za-z_][A-Za-z0-9_.]*$/.test(s) && !/^[A-Za-z]{1,3}\d+$/.test(s) && !/^R\d*C\d*$/i.test(s)
      ? s : "'" + s.replace(/'/g, "''") + "'";
  }
  E.define('ADDRESS', {
    min: 2, max: 5,
    impl(args, ctx) {
      const vals = [0, 1, 2, 3, 4].map((i) => (given(args, i) ? fx.deref(ctx, args[i]) : [undefined, undefined, 1, true, undefined][i]));
      return fx.lift(vals, (row, col, abs, a1, sheet) => {
        for (const v of [row, col, abs, a1, sheet]) if (isErr(v)) return v;
        let r = E.toNumber(row), c = E.toNumber(col), k = E.toNumber(abs);
        for (const v of [r, c, k]) if (isErr(v)) return v;
        r = Math.trunc(r); c = Math.trunc(c); k = Math.trunc(k);
        const style = E.toBool(a1);
        if (isErr(style)) return style;
        if (r < 1 || r > E.MAX_ROWS || c < 1 || c > E.MAX_COLS || k < 1 || k > 4) return err('#VALUE!');
        const absR = k === 1 || k === 2, absC = k === 1 || k === 3;
        const a = style
          ? (absC ? '$' : '') + E.numToCol(c) + (absR ? '$' : '') + r
          : 'R' + (absR ? r : '[' + r + ']') + 'C' + (absC ? c : '[' + c + ']');
        if (sheet === undefined) return a;
        const s = E.toText(sheet);
        return quoteSheet(s) + '!' + a;
      });
    }
  });

  /* ---------- OFFSET (волатильная) ---------- */
  E.define('OFFSET', {
    min: 3, max: 5, volatile: true,
    impl(args, ctx) {
      const ref = args[0];
      if (isErr(ref)) return ref;
      if (!E.isRef(ref)) return err('#VALUE!');
      const [R, C] = rawDims(ref);
      const dr = intArg(ctx, args[1], 0), dc = intArg(ctx, args[2], 0);
      if (isErr(dr)) return dr;
      if (isErr(dc)) return dc;
      const h = given(args, 3) ? intArg(ctx, args[3], R) : R;
      const w = given(args, 4) ? intArg(ctx, args[4], C) : C;
      if (isErr(h)) return h;
      if (isErr(w)) return w;
      if (h < 1 || w < 1) return err('#REF!');
      const r1 = ref.r1 + dr, c1 = ref.c1 + dc, r2 = r1 + h - 1, c2 = c1 + w - 1;
      if (r1 < 1 || c1 < 1 || r2 > E.MAX_ROWS || c2 > E.MAX_COLS) return err('#REF!');
      return { type: 'ref', sheet: ref.sheet, r1, c1, r2, c2 };
    }
  });

  /* ---------- INDIRECT (волатильная) ---------- */
  function r1c1(text, ctx) {
    let sheet = null, t = text;
    const bang = t.lastIndexOf('!');
    if (bang >= 0) {
      sheet = t.slice(0, bang); t = t.slice(bang + 1);
      if (/^'.*'$/.test(sheet)) sheet = sheet.slice(1, -1).replace(/''/g, "'");
    }
    const h = here(ctx);
    const part = (s, base) => {
      if (s === '' || s === undefined) return base;
      const m = /^\[(-?\d+)\]$/.exec(s);
      return m ? base + Number(m[1]) : Number(s);
    };
    const one = (s) => {
      const m = /^R(\[-?\d+\]|\d*)C(\[-?\d+\]|\d*)$/i.exec(s);
      return m ? { r: part(m[1], h.r), c: part(m[2], h.c) } : null;
    };
    const ps = t.split(':');
    if (ps.length > 2) return null;
    const a = one(ps[0]), b = ps.length === 2 ? one(ps[1]) : a;
    if (!a || !b) return null;
    const sh = sheet == null ? ctx.sheet : ctx.wb.resolveSheet(sheet);
    if (!sh) return null;
    const ref = { type: 'ref', sheet: sh, r1: Math.min(a.r, b.r), c1: Math.min(a.c, b.c), r2: Math.max(a.r, b.r), c2: Math.max(a.c, b.c) };
    if (ref.r1 < 1 || ref.c1 < 1 || ref.r2 > E.MAX_ROWS || ref.c2 > E.MAX_COLS) return null;
    return ref;
  }
  const REF_NODE = (n) => n.type === 'ref' || n.type === 'name' || (n.type === 'binary' && (n.op === ':' || n.op === ' ') && REF_NODE(n.left) && REF_NODE(n.right));
  E.define('INDIRECT', {
    min: 1, max: 2, volatile: true,
    impl(args, ctx) {
      let a1 = true;
      if (given(args, 1)) { a1 = E.toBool(first(ctx, args[1])); if (isErr(a1)) return a1; }
      return eachLookup(ctx, args[0], (v) => {
        if (isErr(v)) return v;
        const text = String(E.toText(v)).trim();
        if (!text) return err('#REF!');
        if (!a1) return r1c1(text, ctx) || err('#REF!');
        let ast;
        try { ast = E.parse('=' + text); } catch (e) { return err('#REF!'); }
        if (!ast || ast.syntax || !REF_NODE(ast)) return err('#REF!');
        const r = E.evaluate(ast, ctx);
        return E.isRef(r) ? r : err('#REF!');
      });
    }
  });
})();
