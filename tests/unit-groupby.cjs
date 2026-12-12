// Этап 11: GROUPBY, PIVOTBY, PERCENTOF — в книге (разлив, пересчёт, #SPILL!), eta и LAMBDA, functionsOf, проверка заданий.
// Значения функций — в tests/golden/groupby.json.
// Запуск: node tests/unit-groupby.cjs
const assert = require('assert');
const { load, run, same, ENGINE } = require('./_harness.cjs');

const { App } = load(ENGINE.concat(['js/practice/checker.js']));
const E = App.engine, C = App.checker;
const P = (v) => E.toPlain(v);
const mk = (cells) => E.createWorkbook({ Sheet1: cells });
const g = (wb, ref) => P(wb.get('Sheet1', ref));
const DATA = { A1: 'Region', B1: 'Qty', A2: 'East', B2: 10, A3: 'West', B3: 5, A4: 'east', B4: 3, A5: 'North', B5: 6 };

const tests = [
  ['App.engine.has: GROUPBY, PIVOTBY, PERCENTOF', () => {
    ['GROUPBY', 'PIVOTBY', 'PERCENTOF'].forEach((f) => assert.ok(E.has(f), f));
  }],
  ['GROUPBY разливается и пересчитывается при смене данных', () => {
    const wb = mk(Object.assign({ D1: '=GROUPBY(A2:A5,B2:B5,SUM)' }, DATA));
    same(assert, ['D1', 'E1', 'D2', 'E2', 'D3', 'E3', 'D4', 'E4'].map((r) => g(wb, r)), ['East', 13, 'North', 6, 'West', 5, 'Total', 24]);
    same(assert, wb.spillAt('Sheet1', 'E4'), { anchor: 'D1', sheet: 'Sheet1', r1: 1, c1: 4, r2: 4, c2: 5 });
    wb.set('Sheet1', 'B3', 50);
    assert.strictEqual(g(wb, 'E3'), 50);
    assert.strictEqual(g(wb, 'E4'), 69);
    wb.set('Sheet1', 'A5', 'West'); // группа North исчезла — разлив сжался
    assert.strictEqual(g(wb, 'D3'), 'Total');
    assert.strictEqual(g(wb, 'D4'), null);
  }],
  ['препятствие в зоне разлива → #SPILL!', () => {
    const wb = mk(Object.assign({ D1: '=GROUPBY(A2:A5,B2:B5,SUM)', E3: 'x' }, DATA));
    assert.strictEqual(g(wb, 'D1'), '#SPILL!');
  }],
  ['PIVOTBY: кросс-таблица в книге, пустые пересечения и угол — пустые строки', () => {
    const wb = mk({ A1: 'a', B1: 'x', C1: 1, A2: 'a', B2: 'y', C2: 2, A3: 'b', B3: 'x', C3: 3, E1: '=PIVOTBY(A1:A3,B1:B3,C1:C3,SUM,0,0,,0)' });
    same(assert, [['E1', 'F1', 'G1'], ['E2', 'F2', 'G2'], ['E3', 'F3', 'G3']].map((r) => r.map((c) => g(wb, c))),
      [['', 'x', 'y'], ['a', 1, 2], ['b', 3, '']]);
  }],
  ['function: eta, LAMBDA, ссылка на LAMBDA через LET и имя книги', () => {
    const wb = E.createWorkbook({ Sheet1: DATA }, { names: [{ name: 'Spread', formula: '=LAMBDA(x, MAX(x)-MIN(x))' }] });
    same(assert, P(wb.evaluate('=GROUPBY(A2:A5,B2:B5,MAX,0,0)')), [['East', 10], ['North', 6], ['West', 5]]);
    same(assert, P(wb.evaluate('=LET(f, LAMBDA(x, SUM(x)/10), GROUPBY(A2:A5,B2:B5,f,0,0))')), [['East', 1.3], ['North', 0.6], ['West', 0.5]]);
    same(assert, P(wb.evaluate('=GROUPBY(A2:A5,B2:B5,Spread,0,0)')), [['East', 7], ['North', 0], ['West', 0]]);
    assert.strictEqual(P(wb.evaluate('=GROUPBY(A2:A5,B2:B5,NoSuch,0,0)')), '#NAME?');
  }],
  ['functionsOf: eta в GROUPBY считается функцией', () => {
    same(assert, E.functionsOf('=GROUPBY(A2:A5,B2:B5,PERCENTOF)'), ['GROUPBY', 'PERCENTOF']);
  }],
  ['checker: задание на GROUPBY со spill и скрытым вариантом', () => {
    const task = { kind: 'formula', target: 'D1', spill: true, solution: '=GROUPBY(A2:A5,B2:B5,SUM,0,0)', sheet: { cells: DATA },
      variants: [{ A3: 'East', B5: 0 }] };
    assert.ok(C.check(task, { D1: '=GROUPBY(A2:A5,B2:B5,SUM,0,0)' }).ok);
    assert.ok(C.check(task, { D1: '=GROUPBY(A2:A5,B2:B5,LAMBDA(v,SUM(v)),0,0)' }).ok);
    assert.strictEqual(C.check(task, { D1: '=GROUPBY(A2:A5,B2:B5,MAX,0,0)' }).ok, false);
  }]
];

run('GROUPBY и PIVOTBY', tests);
