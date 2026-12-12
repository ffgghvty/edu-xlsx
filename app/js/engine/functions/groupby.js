/*
 * Движок формул — GROUPBY, PIVOTBY и PERCENTOF (этап 11).
 * GROUPBY(row_fields, values, function, [field_headers], [total_depth], [sort_order], [filter_array], [field_relationship])
 * PIVOTBY(row_fields, col_fields, values, function, [field_headers], [row_total_depth], [row_sort_order],
 *         [col_total_depth], [col_sort_order], [filter_array], [relative_to])
 * function — значение-функция (E.isLambda: LAMBDA или eta SUM/AVERAGE/…); вызывается для каждого столбца values
 *   с массивом-столбцом значений группы. Функция с двумя обязательными параметрами (PERCENTOF, LAMBDA(x, all, …))
 *   получает вторым аргументом «всё»: в GROUPBY — все отобранные значения столбца, в PIVOTBY — по relative_to
 *   (0 итог столбца, 1 итог строки, 2 общий итог, 3 итог родителя по столбцам, 4 итог родителя по строкам).
 * Группы — без учёта регистра (подпись — первое встреченное написание); порядок по умолчанию — по возрастанию полей
 *   (числа < текст < логические < ошибки, пустые в конце — как SORT). Итоги считаются функцией по всем строкам группы
 *   (не суммой подытогов). Подпись общего итога — "Total"; пустые клетки подписей — "" (в Excel они пустые).
 * field_headers: пропущен — автоопределение (первый элемент values — текст, второй — число → есть шапка; шапка
 *   выводится, если уровней группировки больше одного); 0 нет, 1 есть/не выводить, 2 нет/сгенерировать, 3 есть/выводить.
 * total_depth: пропущен — общий итог и подытоги всех уровней; 0 нет; 1 общий; 2 + подытоги 1-го уровня; …;
 *   отрицательное — итоги над группами. field_relationship = 1 (таблица): сортировка плоская, подытогов нет.
 */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const A = E.arr;
  const err = E.err, isErr = E.isError, BLANK = E.BLANK;
  const NESTED = { nested: true };

  /* ---------- PERCENTOF(data_subset, data_all) = SUM(subset) / SUM(all) ---------- */
  E.define('PERCENTOF', {
    min: 2, max: 2,
    impl(args, ctx) {
      const sum = E.getFn('SUM');
      const a = sum.impl([args[0]], ctx);
      if (isErr(a)) return a;
      const b = sum.impl([args[1]], ctx);
      if (isErr(b)) return b;
      return b === 0 ? err('#DIV/0!') : a / b;
    }
  });

  /* ---------- Общие помощники ---------- */
  const key = A.key;
  const col = (rows, j, idx) => E.array(idx.map((i) => [rows[i][j]]));

  /* Результат функции для группы: скаляр; массив больше 1×1 → NESTED. */
  function one(ctx, v) {
    v = fx.deref(ctx, v);
    if (E.isArray(v)) return v.rows.length === 1 && v.rows[0].length === 1 ? one(ctx, v.rows[0][0]) : NESTED;
    if (v === E.OMITTED || v === BLANK) return 0;
    if (E.isLambda(v)) return err('#CALC!');
    return v;
  }

  /* Число параметров для вызова функции-аргумента: 1 или 2 (вторым — «всё»); ошибка — функция не подходит. */
  function fnArity(f) {
    if (isErr(f)) return f;
    if (!E.isLambda(f)) return err('#VALUE!');
    const a = E.lambdaArity(f);
    if (a.min <= 1 && a.max >= 1) return 1;
    if (a.min === 2) return 2;
    return err('#VALUE!');
  }

  /* Порядок сортировки: [{ col (с 0), desc }] из числа или массива чисел; 0 и пропуск — по умолчанию. */
  function sortSpec(ctx, v, ncols) {
    const d = fx.deref(ctx, v);
    const list = E.isArray(d) ? [].concat(...d.rows) : [d];
    const out = [];
    for (const x of list) {
      if (isErr(x)) return x;
      if (x === BLANK) continue;
      const n = E.toNumber(x);
      if (isErr(n)) return n;
      const k = Math.trunc(n);
      if (k === 0 || Math.abs(k) > ncols) return err('#VALUE!');
      out.push({ col: Math.abs(k) - 1, desc: k < 0 });
    }
    return out;
  }

  /* Отбор строк: null (все) или массив логических длиной n; ошибка — несовпадение размера или ошибка в элементе. */
  function filterMask(ctx, v, n, skip) {
    const rows = A.grid(ctx, v);
    if (isErr(rows)) return rows;
    if (rows.length > 1 && rows[0].length > 1) return err('#VALUE!');
    const flat = rows.length === 1 ? rows[0] : rows.map((r) => r[0]);
    if (flat.length === n + skip) return flat.slice(skip).map(toBool);
    return flat.length === n ? flat.map(toBool) : err('#VALUE!');
  }
  function toBool(x) {
    if (isErr(x)) return x;
    if (x === BLANK) return false;
    if (typeof x === 'string') { const n = E.textToNumber(x); return n !== null ? n !== 0 : err('#VALUE!'); }
    return E.toBool(x);
  }

  /* Шапка: hasHeaders, show, generate. */
  function headerMode(ctx, args, i, vals, levels) {
    if (!A.given(args, i)) {
      const auto = vals.length > 1 && typeof vals[0][0] === 'string' && typeof vals[1][0] === 'number';
      return { has: auto, show: auto && levels > 1, gen: false };
    }
    const m = A.int(ctx, args[i], 0);
    if (isErr(m)) return m;
    if (m < 0 || m > 3) return err('#VALUE!');
    return { has: m === 1 || m === 3, show: m >= 2, gen: m === 2 };
  }

  /* Глубина итогов: число (знак — сверху) или ошибка; пропуск → auto. */
  function depthArg(ctx, args, i, auto) {
    if (!A.given(args, i)) return auto;
    const d = A.int(ctx, args[i], auto);
    if (isErr(d)) return d;
    return d;
  }

  /* ---------- Дерево групп ---------- */
  /* keys[i] — массив значений полей строки i; idx — индексы отобранных строк. */
  function buildTree(keys, idx, L) {
    const root = { level: 0, path: [], idx: idx.slice(), children: [] };
    if (L === 0) return root;
    const split = (node) => {
      if (node.level === L) return;
      const m = new Map();
      for (const i of node.idx) {
        const v = keys[i][node.level], k = key(v);
        let ch = m.get(k);
        if (!ch) { ch = { level: node.level + 1, key: v, path: node.path.concat([v]), idx: [], children: [] }; m.set(k, ch); node.children.push(ch); }
        ch.idx.push(i);
      }
      node.children.forEach(split);
    };
    split(root);
    return root;
  }

  /* Сравнение двух узлов по спецификации: поле уровня → по ключу; столбец значений → по агрегату узла. */
  function makeCmp(spec, L, aggOf) {
    return (a, b, flat) => {
      for (const s of spec) {
        let c = 0;
        if (s.col < L) {
          if (flat || s.col === a.level - 1) c = A.sortCmp(a.path[s.col], b.path[s.col], s.desc);
        } else {
          c = A.sortCmp(aggOf(a, s.col - L), aggOf(b, s.col - L), s.desc);
        }
        if (c) return c;
      }
      if (flat) {
        for (let j = 0; j < L; j++) { const c = A.sortCmp(a.path[j], b.path[j], false); if (c) return c; }
        return 0;
      }
      return A.sortCmp(a.key, b.key, false);
    };
  }
  function sortTree(node, cmp) {
    node.children.sort((a, b) => cmp(a, b, false));
    node.children.forEach((ch) => sortTree(ch, cmp));
  }
  const leaves = (node) => (node.children.length ? [].concat(...node.children.map(leaves)) : [node]);

  /* Строки результата: [{ node, kind: 'leaf' | 'sub' | 'total' }] с учётом глубины итогов. */
  function layout(root, L, depth, table, cmp) {
    const top = depth < 0, d = Math.abs(depth);
    const out = [];
    if (table) {
      const ls = L ? leaves(root) : [];
      ls.sort((a, b) => cmp(a, b, true));
      ls.forEach((n) => out.push({ node: n, kind: 'leaf' }));
    } else {
      sortTree(root, cmp);
      const walk = (node) => {
        if (node.level === L) { out.push({ node, kind: 'leaf' }); return; }
        const sub = node.level > 0 && d >= node.level + 1;
        if (sub && top) out.push({ node, kind: 'sub' });
        node.children.forEach(walk);
        if (sub && !top) out.push({ node, kind: 'sub' });
      };
      if (L) walk(root);
    }
    if (d >= 1) { const t = { node: root, kind: 'total' }; if (top) out.unshift(t); else out.push(t); }
    return out;
  }

  /* Подписи строки результата для L полей. */
  function labels(entry, L) {
    const r = [];
    for (let j = 0; j < L; j++) {
      if (entry.kind === 'total') r.push(j === 0 ? 'Total' : '');
      else r.push(j < entry.node.path.length ? entry.node.path[j] : '');
    }
    return r;
  }

  /* Разбор входа: строки полей, значения, шапки. */
  function readInput(ctx, args, fieldIdx, valIdx, fnIdx, hdrIdx) {
    const fields = fieldIdx.map((i) => A.grid(ctx, args[i]));
    for (const f of fields) if (isErr(f)) return f;
    const vals = A.grid(ctx, args[valIdx]);
    if (isErr(vals)) return vals;
    const n = vals.length;
    if (fields.some((f) => f.length !== n)) return err('#VALUE!');
    const arity = fnArity(args[fnIdx]);
    if (isErr(arity)) return arity;
    const levels = fields.reduce((s, f) => s + f[0].length, 0);
    const hm = headerMode(ctx, args, hdrIdx, vals, levels);
    if (isErr(hm)) return hm;
    const skip = hm.has ? 1 : 0;
    if (n - skip < 1) return err('#CALC!');
    return { fields, vals, n, arity, hm, skip, f: args[fnIdx] };
  }

  /* Агрегат столбца j значений по индексам idx (allIdx — «всё» для функции с двумя параметрами). */
  function aggregator(ctx, inp) {
    const cache = new Map();
    return (idx, j, allIdx, cacheKey) => {
      const ck = cacheKey != null ? cacheKey + '|' + j : null;
      if (ck && cache.has(ck)) return cache.get(ck);
      const a = [col(inp.vals, j, idx)];
      if (inp.arity === 2) a.push(col(inp.vals, j, allIdx));
      const v = one(ctx, E.callLambda(ctx, inp.f, a));
      if (ck) cache.set(ck, v);
      return v;
    };
  }

  /* ---------- GROUPBY ---------- */
  E.define('GROUPBY', {
    min: 3, max: 8, lambdaArgs: [2],
    impl(args, ctx) {
      const inp = readInput(ctx, args, [0], 1, 2, 3);
      if (isErr(inp)) return inp;
      const { vals, hm, skip } = inp;
      const F = inp.fields[0], L = F[0].length, V = vals[0].length;
      const depth = depthArg(ctx, args, 4, L);
      if (isErr(depth)) return depth;
      let spec = [];
      if (A.given(args, 5)) { spec = sortSpec(ctx, args[5], L + V); if (isErr(spec)) return spec; }
      let mask = null;
      if (A.given(args, 6)) { mask = filterMask(ctx, args[6], inp.n - skip, skip); if (isErr(mask)) return mask; }
      const table = A.given(args, 7) ? A.int(ctx, args[7], 0) : 0;
      if (isErr(table)) return table;
      if (table !== 0 && table !== 1) return err('#VALUE!');
      if (table === 1 && Math.abs(depth) > 1 && L > 1 && A.given(args, 4)) return err('#VALUE!');

      const idx = [];
      for (let i = skip; i < inp.n; i++) {
        const m = mask ? mask[i - skip] : true;
        if (isErr(m)) return m;
        if (m) idx.push(i);
      }
      if (!idx.length) return err('#CALC!');
      const agg = aggregator(ctx, inp);
      const nodeAgg = (node, j) => agg(node.idx, j, idx, node.path.map(key).join('\u0001') + '#' + node.level);
      const root = buildTree(F, idx, L);
      const cmp = makeCmp(spec, L, nodeAgg);
      const rows = layout(root, L, table === 1 ? Math.sign(depth) * Math.min(1, Math.abs(depth)) : depth, table === 1, cmp);

      const out = [];
      if (hm.show) {
        const h = [];
        for (let j = 0; j < L; j++) h.push(hm.gen ? 'Row Field ' + (j + 1) : F[0][j]);
        for (let j = 0; j < V; j++) h.push(hm.gen ? (V > 1 ? 'Value ' + (j + 1) : 'Value') : vals[0][j]);
        out.push(h.map((x) => (x === BLANK ? '' : x)));
      }
      for (const e of rows) {
        const r = labels(e, L).map((x) => (x === BLANK ? '' : x));
        for (let j = 0; j < V; j++) {
          const v = nodeAgg(e.node, j);
          if (v === NESTED) return err('#CALC!');
          r.push(v);
        }
        out.push(r);
      }
      return A.result(out);
    }
  });

  /* ---------- PIVOTBY ---------- */
  E.define('PIVOTBY', {
    min: 4, max: 11, lambdaArgs: [3],
    impl(args, ctx) {
      const inp = readInput(ctx, args, [0, 1], 2, 3, 4);
      if (isErr(inp)) return inp;
      const { vals, hm, skip } = inp;
      const RF = inp.fields[0], CF = inp.fields[1];
      const RL = RF[0].length, CL = CF[0].length, V = vals[0].length;
      const rDepth = depthArg(ctx, args, 5, RL);
      if (isErr(rDepth)) return rDepth;
      const cDepth = depthArg(ctx, args, 7, CL);
      if (isErr(cDepth)) return cDepth;
      let rSpec = [], cSpec = [];
      if (A.given(args, 6)) { rSpec = sortSpec(ctx, args[6], RL + V); if (isErr(rSpec)) return rSpec; }
      if (A.given(args, 8)) { cSpec = sortSpec(ctx, args[8], CL + V); if (isErr(cSpec)) return cSpec; }
      let mask = null;
      if (A.given(args, 9)) { mask = filterMask(ctx, args[9], inp.n - skip, skip); if (isErr(mask)) return mask; }
      const rel = A.given(args, 10) ? A.int(ctx, args[10], 0) : 0;
      if (isErr(rel)) return rel;
      if (rel < 0 || rel > 4) return err('#VALUE!');

      const idx = [];
      for (let i = skip; i < inp.n; i++) {
        const m = mask ? mask[i - skip] : true;
        if (isErr(m)) return m;
        if (m) idx.push(i);
      }
      if (!idx.length) return err('#CALC!');
      const agg = aggregator(ctx, inp);
      const pk = (node) => node.path.map(key).join('\u0001') + '#' + node.level;
      const rRoot = buildTree(RF, idx, RL), cRoot = buildTree(CF, idx, CL);
      const parent = (node, root) => {
        if (!node.level) return node;
        let p = root;
        for (let l = 0; l < node.level - 1; l++) p = p.children.find((c) => key(c.key) === key(node.path[l]));
        return p;
      };
      // сортировка: по полю или по итогу узла (для строк — итог строки, для столбцов — итог столбца)
      const rCmp = makeCmp(rSpec, RL, (n, j) => agg(n.idx, j, idx, 'r' + pk(n)));
      const cCmp = makeCmp(cSpec, CL, (n, j) => agg(n.idx, j, idx, 'c' + pk(n)));
      const rows = layout(rRoot, RL, rDepth, false, rCmp);
      const cols = layout(cRoot, CL, cDepth, false, cCmp);
      const inter = (a, b) => { const s = new Set(b); return a.filter((i) => s.has(i)); };

      const out = [];
      const width = RL + cols.length * V;
      const showVals = V > 1;
      const hdrRows = CL + (showVals ? 1 : 0);
      for (let h = 0; h < hdrRows; h++) out.push(new Array(width).fill(''));
      if (hm.show) {
        for (let j = 0; j < RL; j++) out[hdrRows - 1][j] = hm.gen ? 'Row Field ' + (j + 1) : RF[0][j];
      }
      cols.forEach((ce, ci) => {
        const lab = labels(ce, CL);
        for (let v = 0; v < V; v++) {
          const x = RL + ci * V + v;
          for (let l = 0; l < CL; l++) out[l][x] = lab[l] === BLANK ? '' : lab[l];
          if (showVals) out[CL][x] = hm.has && !hm.gen ? vals[0][v] : 'Value ' + (v + 1);
        }
      });
      for (const re of rows) {
        const r = labels(re, RL).map((x) => (x === BLANK ? '' : x));
        for (const ce of cols) {
          const sub = inter(re.node.idx, ce.node.idx);
          for (let v = 0; v < V; v++) {
            if (!sub.length) { r.push(''); continue; }
            let all = idx;
            if (inp.arity === 2) {
              if (rel === 0) all = ce.node.idx;
              else if (rel === 1) all = re.node.idx;
              else if (rel === 3) all = inter(re.node.idx, parent(ce.node, cRoot).idx);
              else if (rel === 4) all = inter(parent(re.node, rRoot).idx, ce.node.idx);
            }
            const val = agg(sub, v, all, null);
            if (val === NESTED) return err('#CALC!');
            r.push(val);
          }
        }
        out.push(r);
      }
      return A.result(out);
    }
  });
})();
