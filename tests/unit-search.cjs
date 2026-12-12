// Юнит-тесты поиска (ui/search.js): RU / EN / русские имена функций / ё-е / синонимы / несколько слов.
const assert = require('assert');
const { load, run, same, DATA } = require('./_harness.cjs');
const { App } = load(DATA.concat(['js/ui/search.js']));
const ref = (q) => App.search.reference(q).map((e) => e.id);
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('ВПР → VLOOKUP первым; vlookup и «впр» в любом регистре', () => {
  assert.strictEqual(ref('ВПР')[0], 'vlookup');
  assert.strictEqual(ref('vlookup')[0], 'vlookup');
  assert.strictEqual(ref('vLoOkUp')[0], 'vlookup');
  assert.strictEqual(ref('впр')[0], 'vlookup');
});
test('«сумм» → SUM и SUMIFS (по русским именам СУММ / СУММЕСЛИМН)', () => {
  const r = ref('сумм');
  assert.ok(r.includes('sum') && r.includes('sumifs'), r.join());
  assert.strictEqual(r[0], 'sum');
  assert.strictEqual(ref('СУММЕСЛИМН')[0], 'sumifs');
});
test('английские имена и префиксы: sum → SUM первым, sumif → SUMIFS', () => {
  assert.strictEqual(ref('sum')[0], 'sum');
  assert.ok(ref('sumif').includes('sumifs'));
});
test('ё/е не различаются: «мёд» и «мед» ищут одно и то же (пример SUMIFS)', () => {
  App.reference.category({ id: 'yo', title: 'Тест', entries: [{ id: 'yo1', title: 'Ёлка', summary: 'тест', keywords: ['мёд'] }] });
  ['мёд', 'мед', 'елка'].forEach((q) => assert.ok(ref(q).includes('yo1'), q));
  same(assert, ref('мёд'), ref('мед'));
  assert.strictEqual(App.search.normalize('ЁЖ'), 'еж');
});
test('синонимы (keywords): «найти» → VLOOKUP, «н/д» → #N/A, «итого» → SUM', () => {
  assert.ok(ref('найти').includes('vlookup'));
  assert.strictEqual(ref('н/д')[0], 'err-na');
  assert.ok(ref('итого').includes('sum'));
});
test('ошибки по имени: #N/A и n/a; уроки по названию; несколько слов — все должны найтись', () => {
  assert.strictEqual(ref('#n/a')[0], 'err-na');
  assert.strictEqual(App.search.course('первая формула')[0].id, 'l00-first-formula'); // урок по названию — первым (в тексте других уроков слова тоже встречаются)
  assert.ok(App.search.course('лента').some((l) => l.id === 'l00-interface'));
  same(assert, ref('sum нетакого'), []);
});
test('query: пустой → null; несуществующее → пустые списки; горячая клавиша находится', () => {
  assert.strictEqual(App.search.query('   '), null);
  const r = App.search.query('zzzzqq');
  same(assert, [r.reference.length, r.course.length, r.tasks.length], [0, 0, 0]);
  assert.strictEqual(ref('fill down')[0], 'sc-fill-down');
  assert.strictEqual(ref('заполнить')[0], 'sc-fill-down');
});
run('unit-search', tests);
