/* Движок формул — функции Information: ISNUMBER, ISTEXT, ISBLANK, ISERROR, ISNA, ISLOGICAL, ISEVEN, ISODD, NA.
   IS-функции значение не приводят ("5" — текст, не число) и ошибок не возвращают; диапазон — поэлементно. */
(function () {
  const E = window.App.engine;
  const fx = E.fx;
  const isErr = E.isError;

  const test = (fn) => ({ min: 1, max: 1, impl: (args, ctx) => fx.scalar(args, ctx, (x) => fn(x)) });
  E.define('ISNUMBER', test((x) => typeof x === 'number'));
  E.define('ISTEXT', test((x) => typeof x === 'string'));
  E.define('ISBLANK', test((x) => x === E.BLANK));
  E.define('ISERROR', test((x) => isErr(x)));
  E.define('ISNA', test((x) => isErr(x) && x.code === '#N/A'));
  E.define('ISLOGICAL', test((x) => typeof x === 'boolean'));

  /* ISEVEN/ISODD: число (дробь отбрасывается), текст-число приводится, TRUE/FALSE → #VALUE!, пусто → 0. */
  const parity = (want) => ({
    min: 1, max: 1,
    impl: (args, ctx) => fx.scalar(args, ctx, (x) => {
      if (isErr(x)) return x;
      if (typeof x === 'boolean') return E.err('#VALUE!');
      const n = E.toNumber(x);
      if (isErr(n)) return n;
      return Math.abs(Math.trunc(n)) % 2 === want;
    })
  });
  E.define('ISEVEN', parity(0));
  E.define('ISODD', parity(1));

  E.define('NA', { min: 0, max: 0, impl: () => E.err('#N/A') });
})();
