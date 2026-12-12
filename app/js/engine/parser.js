/*
 * Движок формул — разбор (Pratt). App.engine.parse(formula) → AST или { syntax: true, message }.
 * Узлы AST: num, str, bool, err, ref {sheet,r1,c1,r2,c2,whole,spill} (spill — E2#), name, fn {name,args}, missing,
 *   unary {op,arg}, postfix {op:'%',arg}, binary {op,left,right} (op ':' и ' ' — диапазон и пересечение),
 *   array {rows}, sref {table, area, cols} — структурированная ссылка на таблицу (Sales[Amount], [@Qty]),
 *   call {callee, args} — вызов значения-функции: LAMBDA(x, x*2)(5), LET(…)(…), (выражение)(…) (этап 11),
 *   param {name, optional} — имя LET / параметр LAMBDA (проверяет spec.parseArgs функции, см. functions/lambda.js).
 * Имя + '(' — узел fn и для имён, которых нет среди встроенных функций (имя книги или LET/LAMBDA: Fact(5), f(2)).
 * Приоритет Excel (слабее → сильнее): сравнения < & < + - < * / < ^ < % < унарный ± < ' ' < ':'.
 */
(function () {
  const E = window.App.engine;

  const syntax = (message) => { const e = new Error(message); e.syntax = true; throw e; };

  const BIN = { '=': 1, '<>': 1, '<': 1, '>': 1, '<=': 1, '>=': 1, '&': 2, '+': 3, '-': 3, '*': 4, '/': 4, '^': 5, ' ': 8, ':': 9 };
  const CONST = new Set(['num', 'str', 'bool', 'err', 'array']);
  const BP_PERCENT = 6;
  const BP_UNARY = 7;

  const ENDS = new Set(['ref', 'sref', 'name', 'num', 'str', 'err', ')', '}']);
  const STARTS = new Set(['ref', 'sref', 'name', 'fn', 'num', 'str', 'err', '(', '{']);

  /* Пробел между двумя операндами — оператор пересечения, остальные пробелы выбрасываем. */
  function prepare(toks) {
    const out = [];
    toks.forEach((t, i) => {
      if (t.t !== 'ws') { out.push(t); return; }
      const prev = out[out.length - 1], next = toks[i + 1];
      if (prev && next && ENDS.has(prev.t) && STARTS.has(next.t)) out.push({ t: 'op', v: ' ' });
    });
    return out;
  }

  /* Ограничения от зависания: вложенность функций — 64 уровня (как в Excel), общая вложенность
     (скобки, унарные знаки, функции) — 256, длина формулы — 8192 символа (как в Excel). */
  const MAX_FN_DEPTH = 64;
  const MAX_DEPTH = 256;
  const MAX_LEN = 8192;

  function Parser(toks) { this.toks = toks; this.i = 0; this.depth = 0; this.fnDepth = 0; }
  Parser.prototype.peek = function () { return this.toks[this.i]; };
  Parser.prototype.next = function () { return this.toks[this.i++]; };
  Parser.prototype.expect = function (t) {
    const tok = this.next();
    if (!tok || tok.t !== t) syntax(App.t('engine.parse.expected', { t }));
    return tok;
  };

  Parser.prototype.expr = function (minBp) {
    let left = this.prefix();
    for (;;) {
      const tok = this.peek();
      if (!tok || tok.t !== 'op') break;
      if (tok.v === '%') {
        if (BP_PERCENT < minBp) break;
        this.next();
        left = { type: 'postfix', op: '%', arg: left };
        continue;
      }
      const bp = BIN[tok.v];
      if (bp === undefined || bp < minBp) break;
      this.next();
      const right = this.expr(bp + 1); // все бинарные операторы Excel левоассоциативны (2^3^2 = 64)
      left = combine(tok.v, left, right);
    }
    return left;
  };

  /* A1:B5 из двух ссылок-ячеек — сразу один узел-диапазон. */
  function combine(op, left, right) {
    if (op === ':' && left.type === 'ref' && right.type === 'ref' && !left.whole && !right.whole && !left.spill && !right.spill &&
        (right.sheet == null || (left.sheet || '').toLowerCase() === right.sheet.toLowerCase())) {
      return { type: 'ref', sheet: left.sheet, r1: Math.min(left.r1, right.r1), c1: Math.min(left.c1, right.c1),
        r2: Math.max(left.r2, right.r2), c2: Math.max(left.c2, right.c2) };
    }
    return { type: 'binary', op, left, right };
  }

  /* После каких узлов '(' — вызов результата: LAMBDA(…)(…), имя книги/LET (не встроенная функция), функции,
     которые могут вернуть LAMBDA (IF(…)(…)), повторный вызов f(1)(2) и скобки (выражение)(…). */
  const CALLABLE = new Set(['LAMBDA', 'LET', 'IF', 'IFS', 'IFERROR', 'IFNA', 'CHOOSE', 'SWITCH']);
  const callable = (n) => n.type === 'call' || n.type === 'paren' ||
    (n.type === 'fn' && (CALLABLE.has(n.name) || !E.getFn(n.name)));

  Parser.prototype.prefix = function () {
    if (++this.depth > MAX_DEPTH) syntax(App.t('engine.parse.deep'));
    try {
      let n = this.prefix1();
      while (this.peek() && this.peek().t === '(' && callable(n)) {
        this.next();
        n = { type: 'call', callee: n, args: this.argList() };
      }
      return n;
    } finally { this.depth--; }
  };

  Parser.prototype.prefix1 = function () {
    const tok = this.next();
    if (!tok) syntax(App.t('engine.parse.unexpectedEnd'));
    switch (tok.t) {
      case 'num': return { type: 'num', value: tok.v };
      case 'str': return { type: 'str', value: tok.v };
      case 'err': return { type: 'err', code: tok.v };
      case 'ref': {
        const n = { type: 'ref', sheet: tok.sheet, r1: tok.r1, c1: tok.c1, r2: tok.r2, c2: tok.c2 };
        if (tok.whole) n.whole = tok.whole;
        if (tok.spill) n.spill = true;
        return n;
      }
      case 'sref': return { type: 'sref', table: tok.table, area: tok.area, cols: tok.cols };
      case 'name': {
        const u = tok.v.toUpperCase();
        if (u === 'TRUE' || u === 'FALSE') return { type: 'bool', value: u === 'TRUE' };
        return { type: 'name', name: tok.v };
      }
      case 'fn': return this.call(tok.v);
      case '(': {
        const e = this.expr(0);
        this.expect(')');
        return { type: 'paren', expr: e };
      }
      case '{': return this.arrayConst();
      case 'op':
        if (tok.v === '-' || tok.v === '+') return { type: 'unary', op: tok.v, arg: this.expr(BP_UNARY) };
        syntax(App.t('engine.parse.extraOp', { op: tok.v }));
      // fallthrough
      default: syntax(App.t('engine.parse.unexpected'));
    }
    return null;
  };

  Parser.prototype.call = function (name) {
    if (++this.fnDepth > MAX_FN_DEPTH) syntax(App.t('engine.parse.fnDepth'));
    try { return this.call1(name); } finally { this.fnDepth--; }
  };

  /* Аргументы после '(' до ')' включительно; пустой аргумент — узел missing.
     Разделитель — ',' или ';' (в русском и польском Excel аргументы пишут через ';'; внутри {…} ';' — по-прежнему строки). */
  Parser.prototype.argList = function () {
    const args = [];
    if (this.peek() && this.peek().t === ')') { this.next(); }
    else {
      for (;;) {
        const t = this.peek();
        if (t && (t.t === ',' || t.t === ';' || t.t === ')')) args.push({ type: 'missing' });
        else args.push(this.expr(0));
        const sep = this.next();
        if (!sep) syntax(App.t('engine.parse.noParen'));
        if (sep.t === ')') break;
        if (sep.t !== ',' && sep.t !== ';') syntax(App.t('engine.parse.commaOrParen'));
      }
    }
    return args;
  };

  Parser.prototype.call1 = function (name) {
    this.expect('(');
    const args = this.argList();
    const fn = E.getFn(name);
    if (fn && (args.length < fn.min || args.length > fn.max)) {
      syntax(args.length < fn.min ? "You've entered too few arguments for this function." : "You've entered too many arguments for this function.");
    }
    if (fn && fn.evenArgs && args.length % 2) syntax("You've entered too few arguments for this function.");
    if (fn && fn.oddArgs && !(args.length % 2)) syntax("You've entered too few arguments for this function.");
    // Аргумент, где Excel ждёт только ссылку (COUNTBLANK(range)), а введена константа — формулу нельзя ввести.
    if (fn && (fn.refArgs || fn.refArgsFrom != null)) {
      args.forEach((a, i) => {
        const need = fn.refArgs ? fn.refArgs.includes(i) : i >= fn.refArgsFrom;
        if (need && CONST.has(a.type)) syntax(App.t('engine.parse.needRef'));
      });
    }
    if (fn && fn.parseArgs) fn.parseArgs(args, syntax); // LET/LAMBDA: имена и параметры → узлы param
    return { type: 'fn', name: name.toUpperCase(), args };
  };

  /* {1,2;3,4}: только константы (числа с ±, текст, TRUE/FALSE, ошибки), строки одной длины. */
  Parser.prototype.arrayConst = function () {
    const rows = [[]];
    for (;;) {
      let tok = this.next();
      if (!tok) syntax(App.t('engine.parse.noBrace'));
      let sign = 1;
      while (tok && tok.t === 'op' && (tok.v === '-' || tok.v === '+')) { if (tok.v === '-') sign = -sign; tok = this.next(); }
      let v;
      if (!tok) syntax(App.t('engine.parse.noBrace'));
      if (tok.t === 'num') v = sign * tok.v;
      else if (sign !== 1 || (tok.t !== 'str' && tok.t !== 'err' && tok.t !== 'name')) syntax(App.t('engine.parse.arrayConst'));
      else if (tok.t === 'str') v = tok.v;
      else if (tok.t === 'err') v = E.err(tok.v);
      else {
        const u = tok.v.toUpperCase();
        if (u !== 'TRUE' && u !== 'FALSE') syntax(App.t('engine.parse.arrayConst'));
        v = u === 'TRUE';
      }
      if (tok.t === 'num' && this.peek() && this.peek().t === 'op' && this.peek().v === '%') { this.next(); v /= 100; }
      rows[rows.length - 1].push(v);
      const sep = this.next();
      if (!sep) syntax(App.t('engine.parse.noBrace'));
      if (sep.t === '}') break;
      if (sep.t === ';') rows.push([]);
      else if (sep.t !== ',') syntax(App.t('engine.parse.arraySep'));
    }
    if (rows.some((r) => r.length !== rows[0].length)) syntax(App.t('engine.parse.arrayRows'));
    return { type: 'array', rows };
  };

  E.parse = function (formula) {
    let src = String(formula == null ? '' : formula);
    if (src[0] === '=') src = src.slice(1);
    try {
      if (src.length > MAX_LEN) syntax(App.t('engine.parse.tooLong'));
      const toks = prepare(E.tokenize(src));
      if (!toks.length) syntax(App.t('engine.parse.empty'));
      const p = new Parser(toks);
      const ast = p.expr(0);
      if (p.i < toks.length) syntax(App.t('engine.parse.trailing'));
      return ast;
    } catch (e) {
      if (e && e.syntax) return { syntax: true, message: "There's a problem with this formula. " + e.message };
      if (e instanceof RangeError) return { syntax: true, message: App.t('engine.parse.tooComplex') };
      throw e;
    }
  };
})();
