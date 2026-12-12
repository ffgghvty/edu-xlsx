/*
 * Движок формул — вычисление AST. Контекст ctx = { wb, sheet, r?, c? } (wb даёт значения ячеек, имена и таблицы;
 * r, c — ячейка формулы, нужна для [@Col] и ссылок на таблицу без её имени).
 * eval возвращает значение Excel или ссылку { type: 'ref' } — функции сами решают, разыменовывать ли её.
 * Помощники для функций (App.engine.fx): deref, lift (поэлементно по массивам), flatten (аргументы в стиле SUM).
 * Этап 11 — LET/LAMBDA: ctx.scope = { vars: Map(имя в нижнем регистре → значение), parent } — локальные имена
 *   (лексическая область; перекрывают имена книги). Значение-функция (E.isLambda):
 *   { type: 'lambda', params: ['x'], optional: [false], body, scope, sheet } — LAMBDA; { type: 'lambda', builtin: 'SUM' } —
 *   встроенная функция как значение (eta: BYROW(A1:C3, SUM)). Имя встроенной функции без скобок становится значением
 *   только в аргументах spec.lambdaArgs (индексы; -1 — последний), в аргументах вызова LAMBDA и в значениях LET;
 *   в остальных местах (=SUM) — #NAME?. Результат формулы-LAMBDA в ячейке — #CALC!.
 *   E.callLambda(ctx, f, args, missing?) — вызов (args — значения/ссылки; неверное число → #VALUE!;
 *   рекурсия глубже E.MAX_LAMBDA_DEPTH → #NUM!). E.lambdaArity(f) → { min, max }. E.OMITTED — значение
 *   неуказанного необязательного параметра (как имя читается пустым; ISOMITTED → TRUE).
 */
(function () {
  const E = window.App.engine;
  const err = E.err, isErr = E.isError, BLANK = E.BLANK;

  /* ---------- LET/LAMBDA: области имён и значения-функции ---------- */
  const OMITTED = Object.freeze({ type: 'omitted' });
  E.OMITTED = OMITTED;
  E.MAX_LAMBDA_DEPTH = 1024;
  E.isLambda = (v) => !!v && typeof v === 'object' && v.type === 'lambda';

  /* Локальное имя (LET / параметр LAMBDA) → значение или undefined. */
  function lookup(ctx, name) {
    const k = String(name).toLowerCase();
    for (let s = ctx.scope; s; s = s.parent) if (s.vars.has(k)) return s.vars.get(k);
    return undefined;
  }
  E.lookupLocal = lookup;

  /* Аргумент, где ждут функцию: имя встроенной функции без скобок (не перекрытое локальным именем или именем книги)
     → значение-функция (eta), иначе — обычное вычисление. */
  function fnArg(node, ctx) {
    if (node.type === 'name' && lookup(ctx, node.name) === undefined && !(ctx.wb.hasName && ctx.wb.hasName(node.name))) {
      const spec = E.getFn(node.name);
      if (spec && !spec.special) return { type: 'lambda', builtin: spec.name };
    }
    return evaluate(node, ctx);
  }
  E.evalFnArg = fnArg;

  function lambdaArity(f) {
    if (f.builtin) { const s = E.getFn(f.builtin); return { min: s.min, max: s.max }; }
    let min = 0;
    f.params.forEach((_, i) => { if (!f.optional[i]) min = i + 1; });
    return { min, max: f.params.length };
  }
  E.lambdaArity = lambdaArity;

  function callLambda(ctx, f, args, missing) {
    if (!E.isLambda(f)) return isErr(f) ? f : err('#VALUE!');
    const wb = ctx.wb;
    const depth = wb._lambdaDepth || 0;
    if (depth >= E.MAX_LAMBDA_DEPTH) return err('#NUM!');
    let run;
    if (f.builtin) {
      const spec = E.getFn(f.builtin);
      if (args.length < spec.min || args.length > spec.max) return err('#VALUE!');
      let a;
      if (spec.lazy) a = args.map((v, i) => { const t = () => v; t.missing = !!(missing && missing[i]); return t; });
      else { a = args.slice(); a.missing = args.map((_, i) => !!(missing && missing[i])); }
      run = () => spec.impl(a, ctx);
    } else {
      if (args.length > f.params.length) return err('#VALUE!');
      const vars = new Map();
      for (let i = 0; i < f.params.length; i++) {
        if (i >= args.length && !f.optional[i]) return err('#VALUE!');
        vars.set(f.params[i], i >= args.length || (missing && missing[i]) ? OMITTED : args[i]);
      }
      const inner = { wb, sheet: f.sheet, r: ctx.r, c: ctx.c, scope: { vars, parent: f.scope } };
      run = () => evaluate(f.body, inner);
    }
    wb._lambdaDepth = depth + 1;
    try {
      const v = run();
      return v === undefined ? err('#VALUE!') : v;
    } catch (e) {
      if (e instanceof RangeError) return err('#NUM!'); // слишком глубокая рекурсия — как предел Excel
      throw e;
    } finally { wb._lambdaDepth = depth; }
  }
  E.callLambda = callLambda;

  /* Вызов значения-функции из формулы: узлы аргументов → значения (имя функции без скобок — eta). */
  function callValue(ctx, f, argNodes) {
    if (isErr(f)) return f;
    if (!E.isLambda(f)) return err('#VALUE!');
    const args = argNodes.map((a) => fnArg(a, ctx));
    return callLambda(ctx, f, args, argNodes.map((a) => a.type === 'missing'));
  }

  /* ---------- Ссылки ---------- */
  function sheetOf(ctx, name) {
    if (name == null) return ctx.sheet;
    return ctx.wb.resolveSheet(name); // null — нет такого листа
  }

  /* Целые столбцы/строки — в пределах занятой области листа. */
  function bounds(ctx, ref) {
    let { r1, c1, r2, c2 } = ref;
    if (ref.whole) {
      const used = ctx.wb.usedRange(ref.sheet);
      if (ref.whole === 'col') r2 = Math.max(1, used.rows);
      else c2 = Math.max(1, used.cols);
    }
    return { r1, c1, r2, c2 };
  }

  function cellValue(ctx, ref, r, c) { return ctx.wb.valueAt(ref.sheet, r, c); }

  /* Ссылка → значение: одна ячейка — скаляр, диапазон — массив. */
  function deref(ctx, v) {
    if (!E.isRef(v)) return v;
    const b = bounds(ctx, v);
    if (b.r1 === b.r2 && b.c1 === b.c2) return cellValue(ctx, v, b.r1, b.c1);
    const n = (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1);
    if (n > E.MAX_ARRAY) return err('#CALC!');
    const rows = [];
    for (let r = b.r1; r <= b.r2; r++) {
      const row = [];
      for (let c = b.c1; c <= b.c2; c++) row.push(cellValue(ctx, v, r, c));
      rows.push(row);
    }
    return E.array(rows);
  }

  /* Все значения ссылки/массива по строкам (с пустыми). */
  function eachValue(ctx, v, fn) {
    if (E.isRef(v)) {
      const b = bounds(ctx, v);
      if ((b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1) > E.MAX_ARRAY) { fn(err('#CALC!')); return; }
      for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) if (fn(cellValue(ctx, v, r, c)) === false) return;
    } else if (E.isArray(v)) {
      for (const row of v.rows) for (const x of row) if (fn(x) === false) return;
    } else fn(v);
  }

  /* ---------- Поэлементные операции (broadcast как в Excel) ---------- */
  const dims = (v) => (E.isArray(v) ? [v.rows.length, v.rows[0].length] : [1, 1]);
  function at(v, r, c) {
    if (!E.isArray(v)) return v;
    const R = v.rows.length, C = v.rows[0].length;
    const rr = R === 1 ? 0 : r, cc = C === 1 ? 0 : c;
    if (rr >= R || cc >= C) return err('#N/A');
    return v.rows[rr][cc];
  }
  /* fn(...скаляры) применяется поэлементно, если среди values есть массив. */
  function lift(values, fn) {
    if (!values.some(E.isArray)) return fn.apply(null, values);
    let R = 1, C = 1;
    values.forEach((v) => { const [r, c] = dims(v); R = Math.max(R, r); C = Math.max(C, c); });
    if (R * C > E.MAX_ARRAY) return err('#CALC!');
    const rows = [];
    for (let r = 0; r < R; r++) {
      const row = [];
      for (let c = 0; c < C; c++) row.push(fn.apply(null, values.map((v) => at(v, r, c))));
      rows.push(row);
    }
    return E.array(rows);
  }

  /* ---------- Операторы над скалярами ---------- */
  function arith(op, a, b) {
    if (isErr(a)) return a;
    if (isErr(b)) return b;
    const x = E.toNumber(a); if (isErr(x)) return x;
    const y = E.toNumber(b); if (isErr(y)) return y;
    switch (op) {
      case '+': return E.num(x + y);
      case '-': return E.num(x - y);
      case '*': return E.num(x * y);
      case '/': return y === 0 ? err('#DIV/0!') : E.num(x / y);
      case '^': return power(x, y);
    }
    return err('#VALUE!');
  }
  function power(x, y) {
    if (x === 0 && y === 0) return err('#NUM!');
    if (x === 0 && y < 0) return err('#DIV/0!');
    if (x < 0 && !Number.isInteger(y)) return err('#NUM!');
    return E.num(Math.pow(x, y));
  }
  E.power = power;

  function compareOp(op, a, b) {
    if (isErr(a)) return a;
    if (isErr(b)) return b;
    const c = E.compare(a, b);
    switch (op) {
      case '=': return c === 0;
      case '<>': return c !== 0;
      case '<': return c < 0;
      case '>': return c > 0;
      case '<=': return c <= 0;
      case '>=': return c >= 0;
    }
    return err('#VALUE!');
  }

  function concat(a, b) {
    if (isErr(a)) return a;
    if (isErr(b)) return b;
    const s = E.toText(a) + E.toText(b);
    return s.length > 32767 ? err('#VALUE!') : s; // предел длины текста в ячейке Excel
  }

  /* ---------- Вычисление узлов ---------- */
  function evaluate(node, ctx) {
    switch (node.type) {
      case 'num': return node.value;
      case 'str': return node.value;
      case 'bool': return node.value;
      case 'err': return err(node.code);
      case 'missing': return BLANK;
      case 'paren': return evaluate(node.expr, ctx);
      case 'array': return E.array(node.rows.map((r) => r.slice()));
      case 'ref': {
        const sh = sheetOf(ctx, node.sheet);
        if (!sh) return err('#REF!');
        if (node.spill) return ctx.wb.spillRef ? ctx.wb.spillRef(sh, node.r1, node.c1) : err('#REF!');
        return { type: 'ref', sheet: sh, r1: node.r1, c1: node.c1, r2: node.r2, c2: node.c2, whole: node.whole };
      }
      case 'name': {
        const local = ctx.scope ? lookup(ctx, node.name) : undefined;
        if (local !== undefined) return local === OMITTED ? BLANK : local;
        return ctx.wb.evalName(node.name, ctx);
      }
      case 'param': return err('#VALUE!');
      case 'call': return callValue(ctx, evaluate(node.callee, ctx), node.args);
      case 'sref': return ctx.wb.resolveStructured(node, ctx);
      case 'unary': {
        const v = deref(ctx, evaluate(node.arg, ctx));
        if (node.op === '+') return v;
        return lift([v], (x) => {
          if (isErr(x)) return x;
          const n = E.toNumber(x);
          return isErr(n) ? n : E.num(-n);
        });
      }
      case 'postfix': {
        const v = deref(ctx, evaluate(node.arg, ctx));
        return lift([v], (x) => {
          if (isErr(x)) return x;
          const n = E.toNumber(x);
          return isErr(n) ? n : E.num(n / 100);
        });
      }
      case 'binary': return binary(node, ctx);
      case 'fn': return call(node, ctx);
    }
    return err('#VALUE!');
  }

  function binary(node, ctx) {
    const op = node.op;
    if (op === ':' || op === ' ') {
      const a = evaluate(node.left, ctx), b = evaluate(node.right, ctx);
      if (isErr(a)) return a;
      if (isErr(b)) return b;
      if (!E.isRef(a) || !E.isRef(b) || a.sheet !== b.sheet) return err('#VALUE!');
      const A = bounds(ctx, a), B = bounds(ctx, b);
      if (op === ':') {
        return { type: 'ref', sheet: a.sheet, r1: Math.min(A.r1, B.r1), c1: Math.min(A.c1, B.c1),
          r2: Math.max(A.r2, B.r2), c2: Math.max(A.c2, B.c2) };
      }
      const r1 = Math.max(A.r1, B.r1), c1 = Math.max(A.c1, B.c1), r2 = Math.min(A.r2, B.r2), c2 = Math.min(A.c2, B.c2);
      if (r1 > r2 || c1 > c2) return err('#NULL!');
      return { type: 'ref', sheet: a.sheet, r1, c1, r2, c2 };
    }
    // Левая цепочка 1+1+1+… считается циклом, а не рекурсией (формула до 8192 символов не переполнит стек).
    const chain = [];
    let n = node;
    while (n.type === 'binary' && n.op !== ':' && n.op !== ' ') { chain.push(n); n = n.left; }
    let acc = deref(ctx, evaluate(n, ctx));
    for (let i = chain.length - 1; i >= 0; i--) acc = apply(chain[i].op, acc, deref(ctx, evaluate(chain[i].right, ctx)));
    return acc;
  }
  function apply(op, a, b) {
    if (op === '&') return lift([a, b], concat);
    if (BINCMP[op]) return lift([a, b], (x, y) => compareOp(op, x, y));
    return lift([a, b], (x, y) => arith(op, x, y));
  }
  const BINCMP = { '=': 1, '<>': 1, '<': 1, '>': 1, '<=': 1, '>=': 1 };

  /* Аргумент i из n — место для функции-значения (spec.lambdaArgs: индексы, отрицательные — с конца). */
  const isFnPos = (fn, i, n) => !!fn.lambdaArgs && fn.lambdaArgs.some((k) => (k < 0 ? n + k : k) === i);

  function call(node, ctx) {
    const fn = E.getFn(node.name);
    if (ctx.scope) { // локальное имя LET/LAMBDA, вызванное как функция: f(5); не LAMBDA и есть встроенная — встроенная
      const local = lookup(ctx, node.name);
      if (local !== undefined && (E.isLambda(local) || !fn)) return callValue(ctx, local === OMITTED ? BLANK : local, node.args);
    }
    if (!fn) { // имя книги, равное LAMBDA: =Fact(5)
      if (ctx.wb.hasName && ctx.wb.hasName(node.name)) return callValue(ctx, ctx.wb.evalName(node.name, ctx), node.args);
      return err('#NAME?');
    }
    if (node.args.length < fn.min || node.args.length > fn.max) return err('#VALUE!');
    if (fn.special) return fn.special(node, ctx);
    const n = node.args.length;
    let args;
    if (fn.lazy) {
      args = node.args.map((a, i) => {
        const thunk = isFnPos(fn, i, n) ? () => fnArg(a, ctx) : () => evaluate(a, ctx);
        thunk.missing = a.type === 'missing';
        thunk.node = a;
        return thunk;
      });
    } else {
      args = node.args.map((a, i) => (isFnPos(fn, i, n) ? fnArg(a, ctx) : evaluate(a, ctx)));
      args.missing = node.args.map((a) => a.type === 'missing');
    }
    const res = fn.impl(args, ctx);
    return res === undefined ? err('#VALUE!') : res;
  }

  /* Результат формулы для ячейки: ссылка → значение, пусто → 0 (в т. ч. внутри массива). */
  /* LAMBDA без вызова (значение-функция) в ячейке — #CALC!, как в Excel. */
  function finalize(ctx, v) {
    v = deref(ctx, v);
    if (v === BLANK || v === OMITTED) return 0;
    if (E.isLambda(v)) return err('#CALC!');
    if (E.isArray(v)) {
      if (v.rows.length === 1 && v.rows[0].length === 1) return finalize(ctx, v.rows[0][0]);
      return E.array(v.rows.map((r) => r.map((x) => (x === BLANK || x === OMITTED ? 0 : E.isLambda(x) ? err('#CALC!') : x))));
    }
    return v;
  }

  E.evaluate = evaluate;
  E.finalize = finalize;
  E.evalScoped = (node, ctx, vars) => evaluate(node, Object.assign({}, ctx, { scope: { vars, parent: ctx.scope } }));

  /* ---------- Помощники для функций ---------- */
  E.fx = {
    deref,
    eachValue,
    /* Ячейки ссылки по строкам: fn(value, r, c, sheet); false — стоп. */
    eachCell(ctx, ref, fn) {
      const b = bounds(ctx, ref);
      if ((b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1) > E.MAX_ARRAY) { fn(err('#CALC!'), 0, 0, ref.sheet); return; }
      for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) if (fn(cellValue(ctx, ref, r, c), r, c, ref.sheet) === false) return;
    },
    lift,
    /* Скалярная функция с поэлементным применением к массивам/диапазонам: args → deref → lift. */
    scalar(args, ctx, fn) { return lift(args.map((a) => deref(ctx, a)), fn); },
    /* Аргументы в стиле SUM: из ссылок и массивов берутся только числа (ошибки — наружу), прямые
       аргументы приводятся (TRUE → 1, "3" → 3, "abc" → #VALUE!). Возвращает массив чисел или ошибку. */
    numbers(args, ctx, opts) {
      const out = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (E.isRef(a) || E.isArray(a)) {
          let e = null;
          eachValue(ctx, a, (x) => {
            if (isErr(x)) { e = x; return false; }
            if (typeof x === 'number') out.push(x);
            return true;
          });
          if (e) return e;
        } else {
          if (isErr(a)) return a;
          if (a === BLANK) { if (!(opts && opts.skipMissing)) out.push(0); continue; } // пропущенный аргумент SUM(1,) = 0
          const n = E.toNumber(a);
          if (isErr(n)) return n;
          out.push(n);
        }
      }
      return out;
    }
  };
})();
