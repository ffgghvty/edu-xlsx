/*
 * Движок формул — LET, LAMBDA и помощники (этап 11): LET, LAMBDA, ISOMITTED, MAP, REDUCE, SCAN, BYROW, BYCOL, MAKEARRAY.
 * Ядро (области имён, вызов значения-функции, eta, #CALC! для LAMBDA в ячейке) — в evaluator.js:
 *   E.isLambda(v), E.callLambda(ctx, f, args, missing?), E.lambdaArity(f), E.evalFnArg(node, ctx), E.OMITTED.
 * Особые функции (spec.special(node, ctx)) получают узлы AST: имена LET и параметры LAMBDA не вычисляются.
 * spec.parseArgs(args, syntax) — проверка при разборе: имена → узлы { type: 'param', name, optional }.
 * Функция-аргумент помощников (spec.lambdaArgs) — LAMBDA или имя встроенной функции (BYROW(A1:C3, SUM)).
 * Элементы диапазона передаются в LAMBDA ссылками (строка BYROW — ссылка на строку), элементы массива — значениями.
 * Ошибки: функция-аргумент не функция или с неподходящим числом параметров → #VALUE!; LAMBDA помощника вернула
 * массив на элемент (MAP, SCAN, BYROW, BYCOL, MAKEARRAY) → #CALC! на весь результат; MAKEARRAY с размером < 1 → #VALUE!.
 */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const err = E.err, isErr = E.isError, BLANK = E.BLANK;

  /* ---------- Имена: проверки при разборе ---------- */
  /* Имя LET / параметр LAMBDA: как имя книги (буква, _ или \ в начале), не TRUE/FALSE, не похоже на ссылку A1/R1C1
     (A1, x1 лексер и так читает как ссылку). */
  const okName = (n) => /^[A-Za-z_\\][A-Za-z0-9_.\\]*$/.test(n) && !/^[A-Za-z]{1,3}\d+$/.test(n) && !/^R\d*C\d*$/i.test(n);

  function letArgs(args, syntax) {
    for (let i = 0; i < args.length - 1; i += 2) {
      const a = args[i];
      if (a.type !== 'name' || !okName(a.name)) syntax(App.t('engine.let.name'));
      args[i] = { type: 'param', name: a.name };
    }
  }

  function lambdaArgs(args, syntax) {
    const seen = new Set();
    for (let i = 0; i < args.length - 1; i++) {
      const a = args[i];
      let name, optional = false;
      if (a.type === 'name') name = a.name;
      else if (a.type === 'sref' && a.table == null && a.area === 'data' && a.cols && a.cols[0] === a.cols[1]) {
        name = a.cols[0].trim(); optional = true; // [x] — необязательный параметр
      } else syntax(App.t('engine.lambda.param'));
      if (!okName(name) || name.includes('.')) syntax(App.t('engine.lambda.badParam', { name }));
      const k = name.toLowerCase();
      if (seen.has(k)) syntax(App.t('engine.lambda.dupParam', { name }));
      seen.add(k);
      args[i] = { type: 'param', name, optional };
    }
  }

  /* ---------- LET, LAMBDA, ISOMITTED ---------- */
  E.define('LET', {
    min: 3, max: 253, oddArgs: true, parseArgs: letArgs,
    special(node, ctx) {
      const args = node.args;
      let inner = ctx;
      for (let i = 0; i < args.length - 1; i += 2) { // каждая пара — новый кадр: замыкания видят имена на момент создания
        if (args[i].type !== 'param') return err('#VALUE!');
        const v = E.evalFnArg(args[i + 1], inner); // значение может быть ссылкой или LAMBDA
        inner = Object.assign({}, inner, { scope: { vars: new Map([[args[i].name.toLowerCase(), v]]), parent: inner.scope } });
      }
      return E.evaluate(args[args.length - 1], inner);
    },
    impl: () => err('#VALUE!')
  });

  E.define('LAMBDA', {
    min: 1, max: 254, parseArgs: lambdaArgs,
    special(node, ctx) {
      const ps = node.args.slice(0, -1);
      if (ps.some((p) => p.type !== 'param')) return err('#VALUE!');
      return { type: 'lambda', params: ps.map((p) => p.name.toLowerCase()), optional: ps.map((p) => !!p.optional),
        body: node.args[node.args.length - 1], scope: ctx.scope || null, sheet: ctx.sheet };
    },
    impl: () => err('#VALUE!')
  });

  E.define('ISOMITTED', {
    min: 1, max: 1,
    special(node, ctx) {
      const a = node.args[0];
      if (a.type !== 'name' || !ctx.scope) return false;
      return E.lookupLocal(ctx, a.name) === E.OMITTED;
    },
    impl: () => false
  });

  /* ---------- Помощники ---------- */
  const NESTED = { nested: true };

  /* Источник элементов: { R, C, cell(r, c), row(r), col(c) } или ошибка. Диапазон — ссылки, массив — значения. */
  function source(ctx, v) {
    if (E.isRef(v)) {
      let { r1, c1, r2, c2 } = v;
      if (v.whole) {
        const u = ctx.wb.usedRange(v.sheet);
        if (v.whole === 'col') r2 = Math.max(1, u.rows); else c2 = Math.max(1, u.cols);
      }
      const R = r2 - r1 + 1, C = c2 - c1 + 1;
      if (R * C > E.MAX_ARRAY) return err('#CALC!');
      const ref = (a, b, c, d) => ({ type: 'ref', sheet: v.sheet, r1: a, c1: b, r2: c, c2: d });
      return { R, C,
        cell: (r, c) => ref(r1 + r, c1 + c, r1 + r, c1 + c),
        row: (r) => ref(r1 + r, c1, r1 + r, c2),
        col: (c) => ref(r1, c1 + c, r2, c1 + c) };
    }
    const d = fx.deref(ctx, v);
    const rows = E.isArray(d) ? d.rows : [[d === E.OMITTED ? BLANK : d]];
    return { R: rows.length, C: rows[0].length,
      cell: (r, c) => rows[r][c],
      row: (r) => E.array([rows[r].slice()]),
      col: (c) => E.array(rows.map((x) => [x[c]])) };
  }

  /* Результат LAMBDA для одного элемента: скаляр; массив больше 1×1 → NESTED. */
  function one(ctx, v) {
    v = fx.deref(ctx, v);
    if (E.isArray(v)) return v.rows.length === 1 && v.rows[0].length === 1 ? v.rows[0][0] : NESTED;
    return v === E.OMITTED ? BLANK : v;
  }

  /* Функция-аргумент для n аргументов: null (годится) или ошибка. */
  function checkFn(f, n) {
    if (isErr(f)) return f;
    if (!E.isLambda(f)) return err('#VALUE!');
    const a = E.lambdaArity(f);
    return n < a.min || n > a.max ? err('#VALUE!') : null;
  }

  function intArg(ctx, v) {
    let x = fx.deref(ctx, v);
    if (E.isArray(x)) x = x.rows.length === 1 && x.rows[0].length === 1 ? x.rows[0][0] : err('#VALUE!');
    if (isErr(x)) return x;
    const n = E.toNumber(x);
    return isErr(n) ? n : Math.trunc(n);
  }

  const build = (R, C, fn) => {
    const rows = [];
    for (let r = 0; r < R; r++) {
      const row = [];
      for (let c = 0; c < C; c++) {
        const v = fn(r, c);
        if (v === NESTED) return err('#CALC!');
        row.push(v);
      }
      rows.push(row);
    }
    return E.array(rows);
  };

  /* MAP(array1, [array2, …], lambda): массивы разного размера — как поэлементные операции (1×N растягивается,
     вне меньшего массива — #N/A). */
  E.define('MAP', {
    min: 2, max: 254, lambdaArgs: [-1],
    impl(args, ctx) {
      const f = args[args.length - 1];
      const arrays = args.slice(0, -1);
      const bad = checkFn(f, arrays.length);
      if (bad) return bad;
      const src = [];
      for (const a of arrays) { const s = source(ctx, a); if (isErr(s)) return s; src.push(s); }
      const R = Math.max(...src.map((s) => s.R)), C = Math.max(...src.map((s) => s.C));
      if (R * C > E.MAX_ARRAY) return err('#CALC!');
      const at = (s, r, c) => {
        const rr = s.R === 1 ? 0 : r, cc = s.C === 1 ? 0 : c;
        return rr >= s.R || cc >= s.C ? err('#N/A') : s.cell(rr, cc);
      };
      return build(R, C, (r, c) => one(ctx, E.callLambda(ctx, f, src.map((s) => at(s, r, c)))));
    }
  });

  /* REDUCE([initial_value], array, lambda(accumulator, value)) и SCAN — то же с промежуточными значениями.
     Без initial_value аккумулятор начинается пустым (в арифметике — 0). Итог REDUCE может быть массивом. */
  function accumulate(args, ctx) {
    const n = args.length;
    const f = args[n - 1];
    const bad = checkFn(f, 2);
    if (bad) return { error: bad };
    const s = source(ctx, args[n - 2]);
    if (isErr(s)) return { error: s };
    let acc = n === 3 && !(args.missing && args.missing[0]) ? fx.deref(ctx, args[0]) : BLANK;
    return { f, s, acc };
  }

  E.define('REDUCE', {
    min: 2, max: 3, lambdaArgs: [-1],
    impl(args, ctx) {
      const st = accumulate(args, ctx);
      if (st.error) return st.error;
      let acc = st.acc;
      for (let r = 0; r < st.s.R; r++) {
        for (let c = 0; c < st.s.C; c++) {
          acc = fx.deref(ctx, E.callLambda(ctx, st.f, [acc, st.s.cell(r, c)]));
          if (acc === E.OMITTED) acc = BLANK;
        }
      }
      return acc;
    }
  });

  E.define('SCAN', {
    min: 2, max: 3, lambdaArgs: [-1],
    impl(args, ctx) {
      const st = accumulate(args, ctx);
      if (st.error) return st.error;
      let acc = st.acc;
      return build(st.s.R, st.s.C, (r, c) => {
        acc = fx.deref(ctx, E.callLambda(ctx, st.f, [acc, st.s.cell(r, c)]));
        if (acc === E.OMITTED) acc = BLANK;
        return one(ctx, acc);
      });
    }
  });

  /* BYROW(array, lambda(row)) → столбец, BYCOL(array, lambda(col)) → строка; LAMBDA вернула массив → #CALC!. */
  const by = (isRow) => ({
    min: 2, max: 2, lambdaArgs: [1],
    impl(args, ctx) {
      const f = args[1];
      const bad = checkFn(f, 1);
      if (bad) return bad;
      const s = source(ctx, args[0]);
      if (isErr(s)) return s;
      return isRow
        ? build(s.R, 1, (r) => one(ctx, E.callLambda(ctx, f, [s.row(r)])))
        : build(1, s.C, (_, c) => one(ctx, E.callLambda(ctx, f, [s.col(c)])));
    }
  });
  E.define('BYROW', by(true));
  E.define('BYCOL', by(false));

  /* MAKEARRAY(rows, cols, lambda(row, col)) — номера строки и столбца с 1. */
  E.define('MAKEARRAY', {
    min: 3, max: 3, lambdaArgs: [2],
    impl(args, ctx) {
      const R = intArg(ctx, args[0]);
      if (isErr(R)) return R;
      const C = intArg(ctx, args[1]);
      if (isErr(C)) return C;
      if (R < 1 || C < 1) return err('#VALUE!');
      if (R * C > E.MAX_ARRAY) return err('#CALC!');
      const bad = checkFn(args[2], 2);
      if (bad) return bad;
      return build(R, C, (r, c) => one(ctx, E.callLambda(ctx, args[2], [r + 1, c + 1])));
    }
  });
})();
