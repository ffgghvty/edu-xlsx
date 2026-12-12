/* Движок формул — функции Logical: IF, IFS, SWITCH, AND, OR, NOT, XOR, IFERROR, IFNA, TRUE, FALSE. */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const isErr = E.isError;

  /* Логические значения аргументов AND/OR/XOR: в ссылках/массивах текст и пустые пропускаются,
     прямые аргументы приводятся ("TRUE" → TRUE, "abc" → #VALUE!). Нет ни одного значения → #VALUE!. */
  function bools(args, ctx) {
    const out = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (E.isRef(a) || E.isArray(a)) {
        let e = null;
        fx.eachValue(ctx, a, (x) => {
          if (isErr(x)) { e = x; return false; }
          if (typeof x === 'boolean') out.push(x);
          else if (typeof x === 'number') out.push(x !== 0);
          return true;
        });
        if (e) return e;
      } else {
        if (isErr(a)) return a;
        const b = E.toBool(a); // пропущенный аргумент (пусто) → FALSE
        if (isErr(b)) return b;
        out.push(b);
      }
    }
    return out.length ? out : E.err('#VALUE!');
  }
  const logic = (fn) => (args, ctx) => { const b = bools(args, ctx); return isErr(b) ? b : fn(b); };

  E.define('AND', { min: 1, max: 255, impl: logic((b) => b.every(Boolean)) });
  E.define('OR', { min: 1, max: 255, impl: logic((b) => b.some(Boolean)) });
  E.define('XOR', { min: 1, max: 254, impl: logic((b) => b.filter(Boolean).length % 2 === 1) });

  E.define('NOT', {
    min: 1, max: 1,
    impl: (args, ctx) => fx.scalar(args, ctx, (x) => {
      if (isErr(x)) return x;
      const b = E.toBool(x);
      return isErr(b) ? b : !b;
    })
  });

  E.define('TRUE', { min: 0, max: 0, impl: () => true });
  E.define('FALSE', { min: 0, max: 0, impl: () => false });

  /* Значение ветки: пропущенный аргумент → 0 (IF(TRUE,,1) = 0). */
  const branch = (thunk) => (thunk.missing ? 0 : thunk());

  /* IF(logical_test, [value_if_true], [value_if_false]) — ленивая; массив-условие → поэлементно. */
  E.define('IF', {
    min: 2, max: 3, lazy: true,
    impl(args, ctx) {
      const cond = fx.deref(ctx, args[0]());
      const pick = (c, t, f) => {
        if (isErr(c)) return c;
        const b = E.toBool(c);
        if (isErr(b)) return b;
        return b ? t() : f();
      };
      const ifTrue = () => branch(args[1]);
      const ifFalse = () => (args.length > 2 ? branch(args[2]) : false);
      if (!E.isArray(cond)) return pick(cond, ifTrue, ifFalse);
      const t = fx.deref(ctx, ifTrue());
      const f = fx.deref(ctx, ifFalse());
      return fx.lift([cond, t, f], (c, x, y) => pick(c, () => x, () => y));
    }
  });

  /* IFS(test1, value1, …) — ленивая: первое TRUE-условие; ни одного → #N/A; нечётное число аргументов → #N/A
     (в Excel такую формулу нельзя ввести). Условие-массив → вычисляем всё и выбираем поэлементно. */
  function ifsPick(vals) {
    for (let i = 0; i + 1 < vals.length; i += 2) {
      const c = vals[i];
      if (isErr(c)) return c;
      const b = E.toBool(c);
      if (isErr(b)) return b;
      if (b) return vals[i + 1];
    }
    return E.err('#N/A');
  }
  E.define('IFS', {
    min: 2, max: 254, lazy: true, evenArgs: true, // evenArgs — для парсера: нечётное число → синтаксическая ошибка
    impl(args, ctx) {
      if (args.length % 2) return E.err('#N/A');
      for (let i = 0; i < args.length; i += 2) {
        const c = fx.deref(ctx, branch(args[i]));
        if (E.isArray(c)) {
          const all = args.map((a) => fx.deref(ctx, branch(a)));
          return fx.lift(all, (...v) => ifsPick(v));
        }
        if (isErr(c)) return c;
        const b = E.toBool(c);
        if (isErr(b)) return b;
        if (b) return branch(args[i + 1]);
      }
      return E.err('#N/A');
    }
  });

  /* SWITCH(expression, value1, result1, …, [default]) — ленивая; совпадение — как оператор «=» без приведения
     типов ("1" ≠ 1, регистр не важен); нет совпадения и default → #N/A. */
  function switchPick(x, vals) {
    if (isErr(x)) return x;
    const n = vals.length;
    for (let i = 0; i + 1 < n; i += 2) {
      const v = vals[i];
      if (isErr(v)) return v;
      if (E.compare(x, v) === 0) return vals[i + 1];
    }
    return n % 2 ? vals[n - 1] : E.err('#N/A');
  }
  E.define('SWITCH', {
    min: 3, max: 254, lazy: true,
    impl(args, ctx) {
      const x = fx.deref(ctx, branch(args[0]));
      const rest = args.slice(1);
      if (E.isArray(x)) {
        const vals = rest.map((a) => fx.deref(ctx, branch(a)));
        return fx.lift([x].concat(vals), (y, ...v) => switchPick(y, v));
      }
      if (isErr(x)) return x;
      for (let i = 0; i + 1 < rest.length; i += 2) {
        const v = fx.deref(ctx, branch(rest[i]));
        if (isErr(v)) return v;
        if (!E.isArray(v) && E.compare(x, v) === 0) return branch(rest[i + 1]);
      }
      return rest.length % 2 ? branch(rest[rest.length - 1]) : E.err('#N/A');
    }
  });

  function catcher(test) {
    return {
      min: 2, max: 2, lazy: true,
      impl(args, ctx) {
        const v = fx.deref(ctx, args[0]());
        if (E.isArray(v)) {
          const alt = fx.deref(ctx, branch(args[1]));
          return fx.lift([v, alt], (x, y) => (test(x) ? y : x));
        }
        return test(v) ? branch(args[1]) : v;
      }
    };
  }
  E.define('IFERROR', catcher((x) => isErr(x)));
  E.define('IFNA', catcher((x) => isErr(x) && x.code === '#N/A'));
})();
