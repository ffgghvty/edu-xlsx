// Стресс хранилища и импорта: большой прогресс, граница 5 МБ, битые/чужие файлы. Прогресс не должен теряться.
// Запуск: node tests/stress-storage.cjs
const assert = require('assert');
const { load, run, DATA } = require('./_harness.cjs');
const FILES = DATA.concat(['js/practice/progress.js']);
const LIMIT = 5000;
const timed = (fn) => { const t = Date.now(); const r = fn(); assert.ok(Date.now() - t <= LIMIT, `слишком долго: ${Date.now() - t} мс`); return r; };
const MAX = 5 * 1024 * 1024;
const tests = [], test = (n, f) => tests.push([n, f]);
const withSome = (P) => { P.markSolved('s-keep-1'); P.markSolved('s-keep-2'); P.markViewed('l-keep'); };
const snap = (P) => P.exportState().replace(/"exportedAt": "[^"]*"/, '');

test('5000 решений, просмотров и повторений: сохранение → перезагрузка без потерь; одна отметка при таком размере быстрая', () => {
  const { App, saved } = load(FILES);
  const P = App.progress;
  for (let i = 0; i < 1500; i++) { P.markSolved('t' + i); P.markViewed('l' + i); } // по одной, как в жизни (save на каждую — O(n))
  const big = saved('progress');
  for (let i = 1500; i < 5000; i++) { big.solved['t' + i] = { at: '2026-01-01', attempts: 1, points: 10, base: 10, hints: 0, revealed: false }; big.viewed['l' + i] = '2026-01-01'; }
  const { App: A2 } = load(FILES, { progress: big });
  const P2 = A2.progress;
  const t = Date.now();
  P2.markSolved('new-task'); P2.markViewed('new-lesson');
  assert.ok(Date.now() - t <= 1000, `отметка при 5000 записях: ${Date.now() - t} мс`);
  const st = A2.util.store.get('progress', null);
  assert.strictEqual(Object.keys(st.solved).length, 5001);
  assert.strictEqual(Object.keys(st.viewed).length, 5001);
  const before = snap(P2);
  const { App: A3 } = load(FILES, { progress: st });
  assert.strictEqual(snap(A3.progress), before, 'состояние после перезагрузки отличается');
});
test('1000 отметок подряд не занимают минуты (save — O(n) на вызов, известное)', () => {
  const { App } = load(FILES);
  const t = Date.now();
  for (let i = 0; i < 1000; i++) App.progress.markSolved('t' + i);
  // запас под слабый Mac под нагрузкой полного прогона (3000 отметок там шли до 13 с)
  assert.ok(Date.now() - t <= 15000, `1000 отметок: ${Date.now() - t} мс`);
});
test('экспорт большого прогресса → импорт (replace и merge) в чистое приложение', () => {
  const a = load(FILES);
  for (let i = 0; i < 3000; i++) a.App.progress.markSolved('t' + i);
  const json = a.App.progress.exportState();
  assert.ok(json.length < MAX, 'экспорт 3000 решений должен помещаться в лимит импорта: ' + json.length);
  for (const mode of ['merge', 'replace']) {
    const b = load(FILES);
    const r = timed(() => b.App.progress.importState(json, { mode }));
    assert.ok(r.ok, mode + ': ' + JSON.stringify(r));
    assert.strictEqual(Object.keys(b.saved('progress').solved).length, 3000, mode);
  }
});
test('файл ровно 5 МБ и чуть меньше: принят или аккуратный отказ, прогресс цел', () => {
  const { App, saved } = load(FILES);
  const P = App.progress; withSome(P);
  const before = snap(P);
  const base = JSON.parse(P.exportState());
  const pad = (n) => { const o = Object.assign({}, base, { pad: '' }); const len = JSON.stringify(o).length; o.pad = 'x'.repeat(n - len); return JSON.stringify(o); };
  for (const size of [MAX - 1, MAX - 1000, MAX]) {
    const j = pad(size); assert.strictEqual(j.length, size);
    const r = P.importState(j, { mode: 'merge' });
    assert.ok(typeof r.ok === 'boolean');
    if (!r.ok) assert.ok(r.error && typeof r.error === 'string');
    assert.strictEqual(snap(P), before, `размер ${size}: прогресс изменился`);
  }
  assert.ok(saved('progress').solved['s-keep-1']);
});
test('больше 5 МБ — отказ с сообщением, прогресс цел', () => {
  const { App } = load(FILES);
  const P = App.progress; withSome(P);
  const before = snap(P);
  const base = JSON.parse(P.exportState());
  const o = Object.assign({}, base, { pad: 'x'.repeat(MAX) });
  for (const mode of ['merge', 'replace']) {
    const r = P.importState(JSON.stringify(o), { mode });
    assert.strictEqual(r.ok, false);
    assert.ok(r.error && r.error.length > 5 && !/^progress\./.test(r.error), 'сообщение: ' + r.error);
    assert.strictEqual(snap(P), before);
  }
});
const bad = {
  'пустая строка': '', 'пробелы': '   \n ', 'битый JSON': '{"app":"excel-library","version":1,"progress":{',
  'JSON-массив': '[]', 'null': 'null', 'число': '42', 'строка': '"hello"',
  'чужой APP_ID': JSON.stringify({ app: 'sql-library', version: 1, progress: { v: 2, solved: {} } }),
  'без app': JSON.stringify({ version: 1, progress: { v: 2 } }),
  'без progress': JSON.stringify({ app: 'excel-library', version: 1 }),
  'progress — строка': JSON.stringify({ app: 'excel-library', version: 1, progress: 'x' }),
  'версия из будущего': JSON.stringify({ app: 'excel-library', version: 99, progress: { v: 2 } }),
  'progress.v из будущего': JSON.stringify({ app: 'excel-library', version: 1, progress: { v: 99 } }),
  'бинарный мусор': '\u0000\u0001��{{{', 'HTML': '<html><body>404</body></html>'
};
for (const [name, text] of Object.entries(bad)) {
  test(`импорт «${name}»: сообщение, прогресс не затёрт`, () => {
    const { App, saved } = load(FILES);
    const P = App.progress; withSome(P);
    const before = snap(P), raw = JSON.stringify(saved('progress'));
    for (const opts of [{ mode: 'merge' }, { mode: 'replace' }, { dryRun: true }, undefined]) {
      const r = P.importState(text, opts);
      assert.strictEqual(r.ok, false, JSON.stringify(r).slice(0, 100));
      assert.ok(typeof r.error === 'string' && r.error.length > 5 && !/^[a-z]+\.[a-z.]+$/i.test(r.error), 'сообщение: ' + r.error);
      assert.strictEqual(snap(P), before);
    }
    assert.strictEqual(JSON.stringify(saved('progress')), raw, 'хранилище изменилось');
  });
}
test('«грязный» прогресс в валидном файле (мусорные типы, __proto__) не ломает и не затирает', () => {
  const { App } = load(FILES);
  const P = App.progress; withSome(P);
  const evil = '{"app":"excel-library","version":1,"progress":{"v":2,"solved":{"__proto__":{"at":"2026-01-01"},"a":null,"b":5,"constructor":{}},"viewed":[1,2],"review":"x","activity":{"zzz":{"tasks":"9e99"}}},"bookmarks":[1],"notes":{"n":{"x":1}},"settings":{"personalize":"x","platform":{}}}';
  let r;
  assert.doesNotThrow(() => { r = P.importState(evil, { mode: 'merge' }); });
  assert.ok(typeof r.ok === 'boolean');
  assert.ok(P.isSolved('s-keep-1'), 'прежнее решение потеряно');
  assert.strictEqual({}.polluted, undefined);
  assert.strictEqual(Object.prototype.at, undefined, 'загрязнение прототипа');
});
test('повреждённое значение xl.progress в localStorage не роняет запуск', () => {
  const { App } = load(FILES, { progress: 'мусор' });
  assert.strictEqual(App.progress.solvedCount(), 0);
  const { App: A2 } = load(FILES, { progress: { v: 2, solved: 'x', viewed: 7 } });
  assert.doesNotThrow(() => A2.progress.markSolved('t1'));
});
run('stress-storage', tests);
