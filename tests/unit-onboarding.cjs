// Юнит-тесты xl.onboarding (этап 17): значения по умолчанию, валидация, миграция (с прогрессом → done),
// needsWelcome, skippable, экспорт/импорт прогресса с onboarding.
const assert = require('assert');
const { load, run, same, DATA } = require('./_harness.cjs');
const FILES = DATA.concat(['js/core/onboarding.js', 'js/practice/progress.js']);
const tests = [];
const test = (n, f) => tests.push([n, f]);

const PLACEMENT = { date: '2026-12-04', level: 'middle', start: 'l07-sumifs', blocks: { b1: 'know', b2: 'know', b3: 'know', b4: 'weak', b5: 'new', b6: 'new', b7: 'new', b8: 'new' },
  modules: { m00: 'know', m01: 'know', m02: 'know', m03: 'know', m04: 'know', m05: 'know', m06: 'know', m07: 'weak', m08: 'weak' }, answers: { 'pq-b1-01': true, 'pq-b4-02': false }, topics: ['SUMIFS'] };

test('первый запуск: ключа и прогресса нет → приветствие, ключ не пишется', () => {
  const { App, saved } = load(FILES);
  const o = App.onboarding.get();
  assert.strictEqual(o.version, 1); assert.strictEqual(o.done, false); assert.strictEqual(o.placement, null);
  assert.ok(['mac', 'win'].includes(o.excel.os)); assert.strictEqual(o.excel.uiLang, 'en');
  assert.strictEqual(App.onboarding.needsWelcome(), true);
  assert.strictEqual(saved('onboarding'), null);
  assert.strictEqual(load(FILES, { lastRoute: '#/' }).App.onboarding.needsWelcome(), true, 'lastRoute #/ — не прогресс');
  assert.strictEqual(load(FILES, { lastRoute: '#/welcome/test' }).App.onboarding.needsWelcome(), true, 'маршрут мастера — не прогресс');
  assert.strictEqual(load(FILES, { progress: { v: 2, solved: {}, attempts: {} } }).App.onboarding.needsWelcome(), true, 'пустой прогресс');
});
test('миграция: есть прогресс → done, без приветствия, ключ записан', () => {
  const cases = [
    { progress: { v: 2, solved: { 'm4-t01': { at: '2026-11-01', attempts: 1 } } } },
    { progress: { v: 2, solved: {}, attempts: { 'm4-t01': 2 } } },
    { goal: { perDay: 3, createdAt: '2026-11-01' } },
    { exams: [{ id: 'x1', exam: 'MO-200' }] },
    { lastRoute: '#/l/l04-if' },
    { progress: { v: 2, solved: {}, viewed: { 'l04-if': '2026-11-01' } } },
    { progress: { v: 2, solved: {}, lessonsEver: { 'l04-if': true } } },
    { bookmarks: { 'l04-if': '2026-11-01' } },
    { notes: { 'l04-if': 'заметка' } },
    { drafts: { 'm4-t01': '=1' } }
  ];
  cases.forEach((keys) => {
    const { App, saved } = load(FILES, keys);
    assert.strictEqual(App.onboarding.needsWelcome(), false, JSON.stringify(keys));
    const s = saved('onboarding');
    assert.strictEqual(s.done, true); assert.strictEqual(s.showWelcome, false); assert.strictEqual(s.version, 1);
  });
  // существующий ключ миграция не перезаписывает
  const { App } = load(FILES, { onboarding: { version: 1, done: false, showWelcome: false, excel: { os: 'win', uiLang: 'pl' }, placement: null }, lastRoute: '#/l/l04-if' });
  const o = App.onboarding.migrate();
  assert.strictEqual(o.done, false); assert.strictEqual(o.excel.os, 'win'); assert.strictEqual(o.excel.uiLang, 'pl');
});
test('save: слияние, excel по полям, валидация, needsWelcome по done/showWelcome', () => {
  const { App, saved } = load(FILES);
  const O = App.onboarding;
  O.save({ excel: { os: 'win' } });
  assert.strictEqual(saved('onboarding').excel.os, 'win'); assert.strictEqual(saved('onboarding').excel.uiLang, 'en');
  O.save({ excel: { uiLang: 'ru' } });
  same(assert, saved('onboarding').excel, { os: 'win', uiLang: 'ru' });
  O.save({ done: true });
  assert.strictEqual(O.needsWelcome(), true, 'пропуск приветствия его не выключает (этап 29)');
  O.save({ showWelcome: false, placement: PLACEMENT });
  assert.strictEqual(O.needsWelcome(), false);
  same(assert, saved('onboarding').placement, PLACEMENT);
  O.save({ showWelcome: true });
  assert.strictEqual(O.needsWelcome(), true);
  O.save({ showWelcome: false, excel: { os: 'linux', uiLang: 'de' }, done: 'yes' });
  const s = saved('onboarding');
  same(assert, s.excel, { os: 'win', uiLang: 'ru' }, 'неверные значения excel — прежние/по умолчанию');
  assert.strictEqual(s.done, false, 'done — только true');
  O.save({ placement: null });
  assert.strictEqual(saved('onboarding').placement, null);
});
test('clean: мусор отбрасывается', () => {
  const { App } = load(FILES);
  const c = App.onboarding.clean;
  assert.strictEqual(c(null), null); assert.strictEqual(c([]), null); assert.strictEqual(c('x'), null);
  assert.strictEqual(c({ version: 99, done: true }), null, 'формат новее');
  const bad = c({ done: true, placement: { level: 'guru', blocks: { b1: 'know' } } });
  assert.strictEqual(bad.done, true); assert.strictEqual(bad.placement, null);
  const p = c({ placement: Object.assign({}, PLACEMENT, { blocks: { b1: 'know', b9: 'know', b2: 'maybe' }, modules: { m04: 'know', x: 'know', m4: 'new' }, answers: { a: true, b: 'yes' }, start: 42, topics: ['A', 5, ''] }) }).placement;
  same(assert, p.blocks, { b1: 'know' }); same(assert, p.modules, { m04: 'know' }); same(assert, p.answers, { a: true });
  assert.strictEqual(p.start, null); same(assert, p.topics, ['A']);
  // испорченный ключ в хранилище → значения по умолчанию
  assert.strictEqual(load(FILES, { onboarding: 'oops' }).App.onboarding.get().done, false);
});
test('ключ новее приложения (version > 1) не перезаписывается ни migrate, ни save, ни импортом', () => {
  const newer = { version: 2, done: true, whatever: 1 };
  const { App, saved } = load(FILES, { onboarding: newer, progress: { v: 2, solved: { 'm4-t01': { at: '2026-11-01', attempts: 1 } } } });
  assert.strictEqual(App.onboarding.get().done, false, 'в памяти — умолчания');
  same(assert, saved('onboarding'), newer);
  App.onboarding.save({ done: true });
  same(assert, saved('onboarding'), newer);
  const json = load(FILES, { onboarding: { version: 1, done: true, showWelcome: false, excel: { os: 'mac', uiLang: 'en' }, placement: null } }).App.progress.exportState();
  App.progress.importState(json, { mode: 'replace' });
  same(assert, saved('onboarding'), newer);
});
test('импорт с прогрессом: done не true → done true', () => {
  const src = load(FILES, { progress: { v: 2, solved: { 'm4-t01': { at: '2026-11-01', attempts: 1 } } } });
  const json = src.App.progress.exportState();
  const mid = { version: 1, done: false, showWelcome: false, excel: { os: 'win', uiLang: 'pl' }, placement: null };
  const { App, saved } = load(FILES, { onboarding: mid });
  assert.strictEqual(App.progress.importState(json).ok, true);
  assert.strictEqual(saved('onboarding').done, true); assert.strictEqual(saved('onboarding').excel.uiLang, 'pl');
  assert.strictEqual(App.onboarding.needsWelcome(), false);
  // без ключа — тоже done
  const b = load(FILES); b.App.progress.importState(json);
  assert.strictEqual(b.saved('onboarding').done, true);
  assert.strictEqual(b.App.onboarding.needsWelcome(), false, 'после импорта прогресса приветствие не нужно');
});
test('skippable: модули блоков know; число и id модуля', () => {
  const { App } = load(FILES, { onboarding: { version: 1, done: true, showWelcome: false, excel: { os: 'mac', uiLang: 'en' }, placement: PLACEMENT } });
  const S = App.onboarding.skippable;
  assert.strictEqual(S(0), true); assert.strictEqual(S(4), true); assert.strictEqual(S('m04-logic'), true);
  assert.strictEqual(S(7), false, 'weak'); assert.strictEqual(S(9), false, 'нет в карте'); assert.strictEqual(S(17), false);
  assert.strictEqual(S(null), false); assert.strictEqual(S('abc'), false);
  assert.strictEqual(load(FILES).App.onboarding.skippable(0), false, 'теста не было');
});
test('экспорт/импорт: onboarding в файле; replace берёт из файла, merge — своё, результат теста — из файла, если своего нет', () => {
  const full = { version: 1, done: true, showWelcome: false, excel: { os: 'win', uiLang: 'ru' }, placement: PLACEMENT };
  const src = load(FILES, { onboarding: full, progress: { v: 2, solved: {} } });
  const json = src.App.progress.exportState();
  same(assert, JSON.parse(json).onboarding, full);
  assert.strictEqual(JSON.parse(load(FILES).App.progress.exportState()).onboarding, undefined, 'ключа нет — в экспорт не идёт');

  // merge в чистое приложение → из файла
  const a = load(FILES);
  assert.strictEqual(a.App.progress.importState(json).ok, true);
  same(assert, a.saved('onboarding'), full);
  assert.strictEqual(a.App.onboarding.needsWelcome(), false);

  // merge сразу после первого запуска (умолчания уже записаны) → из файла
  const a2 = load(FILES); a2.App.onboarding.save({});
  a2.App.progress.importState(json);
  same(assert, a2.saved('onboarding'), full);

  // merge: своё сохраняется, но результата теста нет — берём из файла
  const mine = { version: 1, done: true, showWelcome: true, excel: { os: 'mac', uiLang: 'en' }, placement: null };
  const b = load(FILES, { onboarding: mine });
  b.App.progress.importState(json);
  const sb = b.saved('onboarding');
  assert.strictEqual(sb.showWelcome, false, 'результат теста получен — приветствие выключено'); assert.strictEqual(sb.excel.os, 'mac'); same(assert, sb.placement, PLACEMENT);

  // replace: всё из файла
  const c = load(FILES, { onboarding: mine });
  c.App.progress.importState(json, { mode: 'replace' });
  same(assert, c.saved('onboarding'), full);

  // мусор в файле не ломает импорт и не портит своё
  const bad = JSON.parse(json); bad.onboarding = { version: 5 };
  const d = load(FILES, { onboarding: mine });
  assert.strictEqual(d.App.progress.importState(JSON.stringify(bad), { mode: 'replace' }).ok, true);
  same(assert, d.saved('onboarding'), mine);
});

run('Приветствие: xl.onboarding', tests);
