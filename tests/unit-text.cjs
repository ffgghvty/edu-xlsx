// Юнит-тесты функций текста (этап 5): подстановочные знаки без зависаний, форматы TEXT вне золотых.
// Запуск: node tests/unit-text.cjs
const assert = require('assert');
const { load, run } = require('./_harness.cjs');

const ENGINE = ['js/engine/values.js', 'js/engine/lexer.js', 'js/engine/parser.js', 'js/engine/evaluator.js',
  'js/engine/workbook.js', 'js/engine/functions/math.js', 'js/engine/functions/statistical.js',
  'js/engine/functions/logical.js', 'js/engine/functions/text.js'];
const E = load(ENGINE).App.engine;
const tv = (f, cells) => E.toPlain(E.createWorkbook({ Sheet1: cells || {} }).evaluate(f));

run('Движок: text', [
  ['SEARCH: подстановочные знаки', () => {
    assert.strictEqual(tv('=SEARCH("*b","aab")'), 1);
    assert.strictEqual(tv('=SEARCH("*b","aab",2)'), 2);
    assert.strictEqual(tv('=SEARCH("a?c","xxABC")'), 3);
    assert.strictEqual(tv('=SEARCH("b*d","abcd")'), 2);
    assert.strictEqual(tv('=SEARCH("~*","a*b")'), 2);
    assert.strictEqual(tv('=SEARCH("~?","a?b")'), 2);
    assert.strictEqual(tv('=SEARCH("x*","abc")'), '#VALUE!');
    assert.strictEqual(tv('=SEARCH("b*","abc")'), 2);
    assert.strictEqual(tv('=SEARCH("*","abc",3)'), 3);
  }],
  ['SEARCH без зависаний: 32767 символов < 50 мс', () => {
    const t0 = Date.now();
    assert.strictEqual(tv('=SEARCH("*a*a*b",REPT("a",32767))'), '#VALUE!');
    assert.strictEqual(tv('=SEARCH("a?a?a?b",REPT("a",32767))'), '#VALUE!');
    const ms = Date.now() - t0;
    assert.ok(ms < 50, 'SEARCH занял ' + ms + ' мс');
  }],
  ['E.wildcardMatch: полное совпадение без учёта регистра', () => {
    const m = E.wildcardMatch;
    assert.ok(m('a*', 'Apple') && m('*le', 'apple') && m('a?ple', 'APPLE') && m('*', '') && m('a*b*c', 'axxbyyc'));
    assert.ok(!m('a*', 'banana') && !m('a?', 'a') && !m('abc', 'abcd') && !m('a*b*c', 'axxbyy') && !m('ab*ba', 'aba'));
    assert.ok(m('~*x', '*X') && !m('~*x', 'ax'));
    const t0 = Date.now();
    assert.ok(!m('*a*a*a*b', 'a'.repeat(32767)));
    assert.ok(Date.now() - t0 < 50);
  }],
  ['TEXT: запятая-масштаб после дробной части', () => {
    assert.strictEqual(tv('=TEXT(12345,"0.0,")'), '12.3');
    assert.strictEqual(tv('=TEXT(1234567,"0.00,,")'), '1.23');
    assert.strictEqual(tv('=TEXT(1000000,"#,##0,")'), '1,000');
    assert.strictEqual(tv('=TEXT(1234567,"#,##0.0")'), '1,234,567.0');
  }],
]);
