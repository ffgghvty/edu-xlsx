// Этап 11: LET, LAMBDA, именованные LAMBDA, помощники — в книге (разлив, #CALC!, пересчёт), разбор, refsOf/functionsOf,
// проверка заданий с sheet.names. Значения функций — в tests/golden/lambda.json.
// Запуск: node tests/unit-lambda.cjs
const assert = require('assert');
const { load, run, same, ENGINE } = require('./_harness.cjs');

const { App } = load(ENGINE.concat(['js/practice/checker.js']));
const E = App.engine, C = App.checker;
const P = (v) => E.toPlain(v);
const mk = (cells, opts) => E.createWorkbook({ Sheet1: cells }, opts);
const g = (wb, ref) => P(wb.get('Sheet1', ref));
const FACT = { name: 'MyFact', formula: '=LAMBDA(n, IF(n<=1, 1, n*MyFact(n-1)))' };

const tests = [
  ['App.engine.has: новые функции', () => {
    ['LET', 'LAMBDA', 'MAP', 'REDUCE', 'SCAN', 'BYROW', 'BYCOL', 'MAKEARRAY', 'ISOMITTED'].forEach((f) => assert.ok(E.has(f), f));
  }],
  ['ячейка с LAMBDA без вызова → #CALC!, с вызовом — значение', () => {
    const wb = mk({ A1: '=LAMBDA(x,x)', A2: '=LAMBDA(x,x*2)(5)' });
    assert.strictEqual(g(wb, 'A1'), '#CALC!');
    assert.strictEqual(g(wb, 'A2'), 10);
  }],
  ['BYROW(A2:C4, LAMBDA(r, SUM(r))) разливается в книге', () => {
    const wb = mk({ A2: 1, B2: 2, C2: 3, A3: 4, B3: 5, C3: 6, A4: 7, B4: 8, C4: 9, E2: '=BYROW(A2:C4, LAMBDA(r, SUM(r)))' });
    same(assert, ['E2', 'E3', 'E4', 'E5'].map((r) => g(wb, r)), [6, 15, 24, null]);
    same(assert, wb.spillAt('Sheet1', 'E4'), { anchor: 'E2', sheet: 'Sheet1', r1: 2, c1: 5, r2: 4, c2: 5 });
  }],
  ['MAKEARRAY разливается, препятствие → #SPILL!', () => {
    const wb = mk({ A1: '=MAKEARRAY(2,2,LAMBDA(r,c,r*c))', B2: 'x' });
    assert.strictEqual(g(wb, 'A1'), '#SPILL!');
    wb.set('Sheet1', 'B2', '');
    same(assert, ['A1', 'B1', 'A2', 'B2'].map((r) => g(wb, r)), [1, 2, 2, 4]);
  }],
  ['именованная LAMBDA: вызов, рекурсия, пересчёт при смене ячейки, которую читает тело', () => {
    const wb = mk({ A1: 5, B1: '=MyFact(A1)', E1: 0.2, B2: '=Tax(100)' },
      { names: [FACT, { name: 'Tax', formula: '=LAMBDA(x, x*Sheet1!$E$1)' }] });
    assert.strictEqual(g(wb, 'B1'), 120);
    assert.strictEqual(g(wb, 'B2'), 20);
    wb.set('Sheet1', 'E1', 0.5);
    wb.set('Sheet1', 'A1', 4);
    assert.strictEqual(g(wb, 'B2'), 50);
    assert.strictEqual(g(wb, 'B1'), 24);
  }],
  ['defineName с LAMBDA после создания книги; имя без вызова → #CALC!', () => {
    const wb = mk({ A1: '=Twice(4)', A2: '=Twice' });
    assert.strictEqual(g(wb, 'A1'), '#NAME?');
    wb.defineName('Twice', '=LAMBDA(x, 2*x)');
    assert.strictEqual(g(wb, 'A1'), 8);
    assert.strictEqual(g(wb, 'A2'), '#CALC!');
  }],
  ['бесконечная рекурсия не роняет пересчёт (#NUM!), книга работает дальше', () => {
    const wb = mk({ A1: '=Loop(1)', A2: '=1+1' }, { names: [{ name: 'Loop', formula: '=LAMBDA(n, Loop(n+1))' }] });
    assert.strictEqual(g(wb, 'A1'), '#NUM!');
    assert.strictEqual(g(wb, 'A2'), 2);
    assert.strictEqual(wb._lambdaDepth || 0, 0);
  }],
  ['LET: значение-ссылка зависит от ячеек (пересчёт)', () => {
    const wb = mk({ A1: 1, A2: 2, B1: '=LET(r, A1:A2, SUM(r)*2)' });
    assert.strictEqual(g(wb, 'B1'), 6);
    wb.set('Sheet1', 'A2', 10);
    assert.strictEqual(g(wb, 'B1'), 22);
  }],
  ['разбор: синтаксические ошибки LET/LAMBDA, постфиксный вызов', () => {
    ['=LET(x,1)', '=LET(x,1,y,2)', '=LET(A1,1,A1)', '=LET(x1,1,x1)', '=LET(R1C1,1,2)', '=LAMBDA(A1,A1)', '=LAMBDA(1,2)', '=SUM(1)(2)']
      .forEach((f) => assert.ok(E.parse(f).syntax, f));
    const ast = E.parse('=LAMBDA(x,[y],x+y)(1)');
    assert.strictEqual(ast.type, 'call');
    same(assert, ast.callee.args.slice(0, 2), [{ type: 'param', name: 'x', optional: false }, { type: 'param', name: 'y', optional: true }]);
    assert.ok(!E.parse('=LET(f,LAMBDA(x,x+1),f(5))').syntax);
  }],
  ['функции-значения: isLambda, callLambda, lambdaArity, eta только в местах для функции', () => {
    const wb = mk({});
    const f = wb.evaluate('=LET(f, LAMBDA(a, [b], a+b), f)'); // finalize → #CALC!
    assert.strictEqual(P(f), '#CALC!');
    const ctx = { wb, sheet: 'Sheet1' };
    const lam = E.evaluate(E.parse('=LAMBDA(a, [b], a*10+b)'), ctx);
    assert.ok(E.isLambda(lam));
    same(assert, E.lambdaArity(lam), { min: 1, max: 2 });
    assert.strictEqual(E.callLambda(ctx, lam, [2, 3]), 23);
    assert.strictEqual(E.callLambda(ctx, lam, [2]), 20);
    assert.strictEqual(P(E.callLambda(ctx, lam, [])), '#VALUE!');
    const sum = { type: 'lambda', builtin: 'SUM' };
    assert.strictEqual(E.callLambda(ctx, sum, [E.array([[1, 2, 3]])]), 6);
    assert.strictEqual(P(wb.evaluate('=SUM')), '#NAME?');
    assert.strictEqual(P(wb.evaluate('=BYCOL({1,2;3,4}, SUM)')).join(), '4,6');
  }],
  ['refsOf: параметры и имена LET — не ссылки; functionsOf: без локальных имён, с eta', () => {
    const f = '=LET(rate, B1, f, LAMBDA(x, x*rate), f(A2) + SUM(C1:C3))';
    same(assert, E.refsOf(f).map((r) => r.ref), ['B1', 'A2', 'C1:C3']);
    same(assert, E.functionsOf(f), ['LET', 'LAMBDA', 'SUM']);
    same(assert, E.functionsOf('=BYROW(A1:C3, MAX)'), ['BYROW', 'MAX']);
    same(assert, E.functionsOf('=MyFact(3)'), ['MYFACT']);
    // обход allow/forbid: локальное имя в другой области, eta в значении LET и в аргументе вызова LAMBDA
    assert.ok(E.functionsOf('=LET(z,LAMBDA(sumif,0),SUMIF(A2:A9,">0"))').includes('SUMIF'));
    assert.ok(E.functionsOf('=LET(f,SUMIF,f(A2:A9,">0"))').includes('SUMIF'));
    assert.ok(E.functionsOf('=LAMBDA(g,g(A2:A9,">0"))(SUMIF)').includes('SUMIF'));
    assert.ok(!E.functionsOf('=LAMBDA(sumif,sumif+1)(2)').includes('SUMIF'));
  }],
  ['checker: задание с sheet.names проверяется на видимых и скрытых вариантах', () => {
    const task = { kind: 'formula', target: 'B2', solution: '=MyFact(A2)', autoVariant: false,
      sheet: { cells: { A1: 'n', A2: 5 }, names: [FACT] }, variants: [{ A2: 3 }] };
    const wb = C.buildWorkbook(task.sheet);
    assert.strictEqual(P(wb.evaluate('=MyFact(4)')), 24);
    assert.ok(C.check(task, { B2: '=MyFact(A2)' }).ok);
    assert.ok(C.check(task, { B2: '=PRODUCT(SEQUENCE(A2))' }).ok);
    const fit = C.check(task, { B2: '=A2*24' }); // подгонка под видимые данные
    assert.strictEqual(fit.ok, false);
    assert.strictEqual(fit.stage, 'hidden');
    const allow = C.check(Object.assign({}, task, { allow: [] }), { B2: '=MyFact(A2)' });
    assert.ok(allow.ok, 'вызов имени задания — не «лишняя функция»');
  }],
  ['LET: каждая пара — новый кадр; локальное не-LAMBDA имя не перекрывает встроенную функцию', () => {
    const wb = mk({});
    assert.strictEqual(P(wb.evaluate('=LET(x,5,f,LAMBDA(y,x+y),x,100,f(1))')), 6);
    assert.strictEqual(P(wb.evaluate('=LET(sum,5,SUM(sum,1))')), 6);
    assert.strictEqual(P(wb.evaluate('=LET(sum,LAMBDA(a,b,a*b),sum(2,3))')), 6);
  }],
  ['checker: require и forbidMessage', () => {
    const task = { kind: 'formula', target: 'B1', solution: '=LET(x,A1,x*2)', autoVariant: false, require: ['LET'],
      forbid: ['PRODUCT'], forbidMessage: 'Без PRODUCT.', sheet: { cells: { A1: 3 } } };
    assert.ok(C.check(task, { B1: '=LET(x,A1,x*2)' }).ok);
    const r = C.check(task, { B1: '=A1*2' });
    assert.strictEqual(r.stage, 'forbid');
    assert.ok(/LET/.test(r.message));
    assert.strictEqual(C.check(task, { B1: '=PRODUCT(A1,2)' }).message, 'Без PRODUCT.');
  }],
  ['checker: задание на BYROW со spill и eta', () => {
    const task = { kind: 'formula', target: 'E2', spill: true, solution: '=BYROW(A2:C4, LAMBDA(r, MAX(r)))',
      sheet: { cells: { A2: 1, B2: 5, C2: 3, A3: 9, B3: 2, C3: 4, A4: 0, B4: 7, C4: 7 } } };
    assert.ok(C.check(task, { E2: '=BYROW(A2:C4, MAX)' }).ok);
    assert.strictEqual(C.check(task, { E2: '=BYROW(A2:C4, MIN)' }).ok, false);
    assert.strictEqual(C.check(Object.assign({}, task, { forbid: ['MAX'] }), { E2: '=BYROW(A2:C4, MAX)' }).stage, 'forbid');
  }]
];

run('LET и LAMBDA', tests);
