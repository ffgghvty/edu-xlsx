// Юнит-тесты чистой части App.uiHint (поиск термина, выбор платформы) и словаря uimap (этап 18).
const assert = require('assert');
const { load, run, DATA } = require('./_harness.cjs');
const files = ['js/data/ui-terms.js', 'js/core/onboarding.js', 'js/ui/ui-hint.js'];
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('find: по en без «…», с пробелами; неизвестное и пустое → null', () => {
  const { App } = load(files);
  assert.strictEqual(App.uiHint.find('Formulas').id, 'formulas');
  assert.strictEqual(App.uiHint.find('  Home ').id, 'home');
  assert.strictEqual(App.uiHint.find('Nothing Here Xyz'), null);
  assert.strictEqual(App.uiHint.find(null), null);
});
test('osOf: из xl.onboarding.excel.os, иначе платформа системы', () => {
  assert.strictEqual(load(files, { onboarding: { version: 1, done: true, showWelcome: false, excel: { os: 'win', uiLang: 'en' }, placement: null } }).App.uiHint.osOf(), 'win');
  assert.strictEqual(load(files, { onboarding: { version: 1, done: true, showWelcome: false, excel: { os: 'mac', uiLang: 'en' }, placement: null } }).App.uiHint.osOf(), 'mac');
  assert.ok(['mac', 'win'].includes(load(files).App.uiHint.osOf()));
});
test('kindLabel: есть строка для каждого вида словаря', () => {
  const { App } = load(files);
  App.uiTerms.KINDS.forEach((k) => assert.ok(App.uiHint.kindLabel(k) && !/^uimap\./.test(App.uiHint.kindLabel(k)), 'нет uimap.kind.' + k));
});
run('unit-uihint', tests);
