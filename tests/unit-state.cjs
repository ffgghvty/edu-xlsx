// Юнит-тесты состояния: реестры контента (курс, справочник, задания), глоссарий, целостность демо-данных.
const assert = require('assert');
const { load, run, same, DATA } = require('./_harness.cjs');
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('сохранённые id: модуль m00-start с уроками, статьи sum/sumifs/vlookup/err-na/sc-fill-down', () => {
  const { App } = load(DATA);
  assert.strictEqual(App.course.get('l00-interface').module, 'm00-start');
  assert.ok(App.course.get('l00-first-formula'));
  ['sum', 'sumifs', 'vlookup'].forEach((id) => assert.strictEqual(App.reference.get(id).kind, 'function', id));
  assert.strictEqual(App.reference.get('err-na').name, '#N/A');
  assert.strictEqual(App.reference.get('sc-fill-down').kind, 'shortcut');
  assert.ok(App.tasks.get('demo-sum-1'));
});
test('глоссарий: у каждого термина id, ru, en, short ≤ 200; исходные 6 на месте', () => {
  const { App } = load(DATA);
  ['absolute-reference', 'cell', 'formula', 'name-box', 'range', 'ribbon'].forEach((id) => assert.ok(App.glossary[id], id));
  Object.entries(App.glossary).forEach(([id, t]) => {
    assert.strictEqual(t.id, id);
    assert.ok(t.en && t.ru && t.short && t.short.length <= 200, id);
    assert.ok(/^[a-z0-9-]+$/.test(id));
  });
});
test('целостность: related ссылаются на существующие статьи, id уникальны, [[термины]] есть в глоссарии', () => {
  const { App } = load(DATA);
  const ids = new Set();
  App.reference.all().forEach((e) => {
    assert.ok(!ids.has(e.id), 'дубль ' + e.id); ids.add(e.id);
    (e.related || []).forEach((r) => assert.ok(App.reference.get(r), `${e.id} → ${r}`));
  });
  const texts = [];
  App.course.all().forEach((l) => texts.push(l.body, l.goal));
  App.reference.all().forEach((e) => texts.push(e.description, e.returns, e.summary, ...(e.args || []).map((a) => a.desc)));
  texts.filter(Boolean).forEach((t) => { for (const m of String(t).matchAll(/\[\[([a-z0-9-]+)(?:\|[^\]]*)?\]\]/g)) assert.ok(App.glossary[m[1]], 'нет термина ' + m[1]); });
});
test('дубли id не добавляются в реестры', () => {
  const { App } = load(DATA);
  const warn = console.warn; console.warn = () => {};
  App.tasks.add({ id: 'x', title: 'A' }); App.tasks.add({ id: 'x', title: 'B' });
  App.reference.category({ id: 'dup', title: 'D', entries: [{ id: 'sum', title: 'другая' }] });
  App.course.module({ id: 'dupm', number: 5, title: 'M', lessons: [{ id: 'l00-interface', title: 'дубль' }] });
  console.warn = warn;
  assert.strictEqual(App.tasks.all().filter((t) => t.id === 'x').length, 1);
  assert.strictEqual(App.tasks.get('x').title, 'A');
  assert.notStrictEqual(App.reference.get('sum').title, 'другая');
  assert.notStrictEqual(App.course.get('l00-interface').title, 'дубль');
});
test('задания: поиск по названию без ё/е, пустой запрос ничего не находит', () => {
  const { App } = load(DATA);
  App.tasks.add({ id: 't-yo', title: 'Ёжикизмеряющий всёвпорядке', level: 1 });
  assert.ok(App.tasks.search('еж', 1000).some((t) => t.id === 't-yo'));
  assert.ok(App.tasks.search('всев', 5).some((t) => t.id === 't-yo'));
  assert.strictEqual(App.tasks.search('', 5).length, 0);
});
run('unit-state', tests);
