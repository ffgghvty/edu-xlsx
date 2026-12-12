// Этап 9: функции формы массива. Запуск: node tests/unit-array-shape.cjs
const assert = require('assert');
const { load, run, same } = require('./_harness.cjs');

const ENGINE = ['values', 'lexer', 'parser', 'evaluator', 'workbook', 'refs', 'functions/math', 'functions/statistical',
  'functions/logical', 'functions/text', 'functions/conditional', 'functions/lookup', 'functions/array-shape']
  .map((f) => 'js/engine/' + f + '.js');
const { App } = load(ENGINE);
const E = App.engine;
const wb = E.createWorkbook({ Sheet1: { A1: 1, B1: 2, C1: 3, A2: 4, B2: 5, C2: 6, A3: 7, B3: 8, C3: 9, E1: 'x', E3: 'z', E4: '=1/0' } });
const ev = (f) => E.toPlain(wb.evaluate(f));
const M = '{1,2,3;4,5,6;7,8,9}';

const cases = [
  ['CHOOSECOLS(A1:C3,1)', [[1], [4], [7]]],
  ['CHOOSECOLS(A1:C3,-1,1)', [[3, 1], [6, 4], [9, 7]]],
  ['CHOOSECOLS(A1:C3,{1,3})', [[1, 3], [4, 6], [7, 9]]],
  ['CHOOSECOLS(A1:C3,0)', '#VALUE!'],
  ['CHOOSECOLS(A1:C3,4)', '#VALUE!'],
  ['CHOOSECOLS(A1:C3,-4)', '#VALUE!'],
  ['CHOOSEROWS(' + M + ',2)', [[4, 5, 6]]],
  ['CHOOSEROWS(' + M + ',-1,1)', [[7, 8, 9], [1, 2, 3]]],
  ['CHOOSEROWS(' + M + ',1,1)', [[1, 2, 3], [1, 2, 3]]],
  ['CHOOSEROWS(' + M + ',0)', '#VALUE!'],
  ['CHOOSEROWS(' + M + ',4)', '#VALUE!'],
  ['TAKE(' + M + ',2)', [[1, 2, 3], [4, 5, 6]]],
  ['TAKE(' + M + ',-1)', [[7, 8, 9]]],
  ['TAKE(' + M + ',2,2)', [[1, 2], [4, 5]]],
  ['TAKE(' + M + ',,-1)', [[3], [6], [9]]],
  ['TAKE(' + M + ',-2,-2)', [[5, 6], [8, 9]]],
  ['TAKE(' + M + ',10)', [[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
  ['TAKE(' + M + ',0)', '#CALC!'],
  ['TAKE(A1:C3,1,1)', 1],
  ['DROP(' + M + ',1)', [[4, 5, 6], [7, 8, 9]]],
  ['DROP(' + M + ',-1)', [[1, 2, 3], [4, 5, 6]]],
  ['DROP(' + M + ',1,1)', [[5, 6], [8, 9]]],
  ['DROP(' + M + ',,-2)', [[1], [4], [7]]],
  ['DROP(' + M + ',0)', [[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
  ['DROP(' + M + ',3)', '#CALC!'],
  ['DROP(' + M + ',,5)', '#CALC!'],
  ['VSTACK({1,2},{3,4})', [[1, 2], [3, 4]]],
  ['VSTACK({1,2},{3})', [[1, 2], [3, '#N/A']]],
  ['VSTACK(1,2,3)', [[1], [2], [3]]],
  ['VSTACK(A1:B1,A2:B2)', [[1, 2], [4, 5]]],
  ['HSTACK({1;2},{3;4})', [[1, 3], [2, 4]]],
  ['HSTACK({1;2;3},{4;5})', [[1, 4], [2, 5], [3, '#N/A']]],
  ['HSTACK(1,"a")', [[1, 'a']]],
  ['TOCOL({1,2;3,4})', [[1], [2], [3], [4]]],
  ['TOCOL({1,2;3,4},0,TRUE)', [[1], [3], [2], [4]]],
  ['TOROW({1,2;3,4})', [[1, 2, 3, 4]]],
  ['TOROW({1,2;3,4},0,TRUE)', [[1, 3, 2, 4]]],
  ['TOCOL(E1:E4)', [['x'], [0], ['z'], ['#DIV/0!']]],
  ['TOCOL(E1:E4,1)', [['x'], ['z'], ['#DIV/0!']]],
  ['TOCOL(E1:E4,2)', [['x'], [0], ['z']]],
  ['TOCOL(E1:E4,3)', [['x'], ['z']]],
  ['TOCOL(E1:E4,4)', '#VALUE!'],
  ['TOROW(E2:E2,1)', '#CALC!'],
  ['WRAPROWS({1,2,3,4,5},2)', [[1, 2], [3, 4], [5, '#N/A']]],
  ['WRAPROWS({1,2,3,4,5},2,0)', [[1, 2], [3, 4], [5, 0]]],
  ['WRAPROWS({1;2;3;4},2)', [[1, 2], [3, 4]]],
  ['WRAPROWS({1,2;3,4},2)', '#VALUE!'],
  ['WRAPROWS({1,2,3},0)', '#NUM!'],
  ['WRAPCOLS({1,2,3,4,5},2)', [[1, 3, 5], [2, 4, '#N/A']]],
  ['WRAPCOLS({1,2,3,4,5},2,"")', [[1, 3, 5], [2, 4, '']]],
  ['WRAPCOLS({1,2,3},5,"-")', [[1], [2], [3], ['-'], ['-']]],
  ['EXPAND({1,2;3,4},3,3)', [[1, 2, '#N/A'], [3, 4, '#N/A'], ['#N/A', '#N/A', '#N/A']]],
  ['EXPAND({1,2;3,4},3,,0)', [[1, 2], [3, 4], [0, 0]]],
  ['EXPAND({1,2;3,4},,3,"x")', [[1, 2, 'x'], [3, 4, 'x']]],
  ['EXPAND({1,2;3,4},1,2)', '#VALUE!'],
  ['EXPAND({1,2;3,4},2,1)', '#VALUE!'],
  ['SUM(TAKE(A1:C3,2,2))', 12],
  ['ROWS(VSTACK(A1:C3,A1:C3))', 6],
  ['COLUMNS(HSTACK(A1:C3,A1:C3))', 6]
];

run('Функции формы массива', cases.map(([f, exp]) => [f, () => same(assert, ev('=' + f), exp, f)]));
