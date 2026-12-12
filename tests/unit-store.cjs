// Юнит-тесты хранилища (App.util.store: префикс xl., версия, миграции) — без браузера.
// Запуск: node tests/unit-store.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
// Объекты из vm-контекста — другого «realm», поэтому сравниваем через JSON.
const same = (a, b, msg) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), msg);

const APP = path.join(__dirname, '..', 'app');
const src = (f) => fs.readFileSync(path.join(APP, f), 'utf8');

function fakeLocalStorage(init) {
  const m = new Map(Object.entries(init || {}));
  return {
    get length() { return m.size; },
    key(i) { return [...m.keys()][i] ?? null; },
    getItem(k) { return m.has(k) ? m.get(k) : null; },
    setItem(k, v) { m.set(k, String(v)); },
    removeItem(k) { m.delete(k); },
    _map: m
  };
}

/* Загрузить util.js в «окно» с заданным нативным состоянием и localStorage. */
function loadStore({ native, local, withNative = true }) {
  const posted = [];
  const timers = [];
  const ctx = {
    console,
    navigator: { platform: 'MacIntel', userAgent: '' },
    localStorage: fakeLocalStorage(local),
    setTimeout: (fn, ms) => { timers.push(fn); return timers.length; },
    clearTimeout: (id) => { if (id) timers[id - 1] = null; },
    addEventListener() {},
    __NATIVE_STATE__: native
  };
  ctx.window = ctx;
  if (withNative) ctx.webkit = { messageHandlers: { app: { postMessage: (m) => posted.push(JSON.parse(m.json)) } } };
  vm.createContext(ctx);
  vm.runInContext(src('js/core/util.js'), ctx, { filename: 'util.js' });
  const runTimers = () => { const t = timers.splice(0); t.forEach((f) => f && f()); };
  return { store: ctx.App.util.store, posted, runTimers, ls: ctx.localStorage };
}
const L = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => ['xl.' + k, JSON.stringify(v)]));

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('store: более свежий нативный файл побеждает целиком', () => {
  const { store, ls } = loadStore({
    native: { __rev: 200, progress: { solved: { a: 1 } }, theme: 'dark' },
    local: L({ __rev: 100, progress: { solved: { old: 1 } }, theme: 'light', lastRoute: '#/e/old' })
  });
  assert.strictEqual(store.source, 'native');
  same(store.get('progress'), { solved: { a: 1 } });
  assert.strictEqual(store.get('theme'), 'dark');
  assert.strictEqual(store.get('lastRoute', null), null, 'ключи из старого источника не подмешиваются');
  assert.strictEqual(ls.getItem('xl.lastRoute'), null, 'localStorage приведён к выбранному состоянию');
});
test('store: более свежий localStorage побеждает целиком', () => {
  const { store } = loadStore({
    native: { __rev: 100, progress: { solved: { old: 1 } }, theme: 'dark' },
    local: L({ __rev: 300, progress: { solved: { b: 1 } } })
  });
  assert.strictEqual(store.source, 'local');
  same(store.get('progress'), { solved: { b: 1 } });
  assert.strictEqual(store.get('theme', 'auto'), 'auto');
});
test('store: старый формат без __rev — слияние, файл важнее; строковый __NATIVE_STATE__', () => {
  const a = loadStore({ native: { theme: 'dark' }, local: L({ theme: 'light', lastRoute: '#/x' }) });
  assert.strictEqual(a.store.source, 'merge');
  assert.strictEqual(a.store.get('theme'), 'dark');
  assert.strictEqual(a.store.get('lastRoute'), '#/x');
  const b = loadStore({ native: '{"__rev":5,"theme":"dark"}', local: {} });
  assert.strictEqual(b.store.get('theme'), 'dark');
  const c = loadStore({ native: { theme: 'dark' }, local: L({ __rev: 1, theme: 'light' }) });
  assert.strictEqual(c.store.get('theme'), 'light', 'источник с меткой новее старого без метки');
});
test('store: progress пишется в файл сразу, остальное — с задержкой; flush()', () => {
  const { store, posted, runTimers } = loadStore({ native: {}, local: {} });
  store.set('theme', 'dark');
  assert.strictEqual(posted.length, 0);
  store.set('progress', { solved: { x: 1 } });
  assert.strictEqual(posted.length, 1);
  same(posted[0].progress, { solved: { x: 1 } });
  assert.strictEqual(posted[0].theme, 'dark');
  assert.ok(typeof posted[0].__rev === 'number');
  runTimers();
  assert.strictEqual(posted.length, 1, 'отложенная запись отменена после немедленной');
  store.set('lastRoute', '#/e/sum');
  assert.strictEqual(store.flush(), true);
  assert.strictEqual(posted.length, 2);
  assert.strictEqual(posted[1].lastRoute, '#/e/sum');
  assert.ok(posted[1].__rev > posted[0].__rev, '__rev растёт');
  store.set('theme', 'light');
  runTimers();
  assert.strictEqual(posted.length, 3);
  assert.ok(!store.keys().includes('__rev'));
  assert.strictEqual(JSON.parse(store.snapshot()).theme, 'light');
});
test('store: после сохранения новое состояние побеждает при следующем запуске', () => {
  const first = loadStore({ native: { __rev: 10, theme: 'dark' }, local: L({ __rev: 10, theme: 'dark' }) });
  first.store.set('theme', 'light');
  first.store.flush();
  const nativeSaved = first.posted.pop();
  // localStorage потерян (WebKit почистил) — берём файл
  const second = loadStore({ native: nativeSaved, local: {} });
  assert.strictEqual(second.store.get('theme'), 'light');
  // файл не успел записаться (старый), а localStorage свежий — берём localStorage
  const lsCopy = Object.fromEntries(first.ls._map);
  const third = loadStore({ native: { __rev: 10, theme: 'dark' }, local: lsCopy });
  assert.strictEqual(third.store.get('theme'), 'light');
});
test('store: без нативной части flush() всё равно возвращает true', () => {
  const { store } = loadStore({ native: undefined, local: {}, withNative: false });
  store.set('progress', { a: 1 });
  assert.strictEqual(store.flush(), true);
});


test('store: версия формата и миграции — __v записывается, шаги выполняются, мусор удаляется', () => {
  const a = loadStore({ native: undefined, local: L({ theme: 'dark', progress: 5, settings: [], notes: { a: 'x' }, collapsed: ['m1', 3] }), withNative: false });
  assert.strictEqual(a.store.version, 1);
  assert.strictEqual(a.store.get('theme'), 'dark');
  assert.strictEqual(a.store.get('progress', null), null, 'progress не объект — удалён');
  assert.strictEqual(a.store.get('settings', null), null);
  same(a.store.get('notes'), { a: 'x' });
  same(a.store.get('collapsed'), ['m1']);
  assert.strictEqual(a.ls.getItem('xl.__v'), '1');
  assert.strictEqual(a.store.keys().includes('__v'), false);
  // более новая версия не понижается
  const b = loadStore({ native: undefined, local: L({ __v: 7, theme: 'light' }), withNative: false });
  assert.strictEqual(b.store.version, 7);
  // шаг миграции выполняется: подменяем версию и таблицу миграций в исходнике
  const code = src('js/core/util.js').replace('STATE_VERSION = 1;', 'STATE_VERSION = 2;').replace('const MIGRATIONS = {};', 'const MIGRATIONS = { 2: (st) => { st.theme = "dark"; } };');
  const ctx = { console, navigator: { platform: 'MacIntel', userAgent: '' }, localStorage: fakeLocalStorage(L({ __v: 1, theme: 'light' })), setTimeout: () => 0, clearTimeout() {}, addEventListener() {} };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(code, ctx);
  assert.strictEqual(ctx.App.util.store.version, 2);
  assert.strictEqual(ctx.App.util.store.get('theme'), 'dark', 'шаг 1 → 2 выполнен');
});
test('store: ключи хранилища — с префиксом xl., чужие ключи не читаются', () => {
  const { store, ls } = loadStore({ native: undefined, local: { 'sqllib:theme': '"dark"', 'xl.theme': '"light"' }, withNative: false });
  assert.strictEqual(store.get('theme'), 'light');
  store.set('progress', { a: 1 });
  assert.strictEqual(ls.getItem('xl.progress'), '{"a":1}');
});
test('util.settings / platform: объект xl.settings, по умолчанию — по браузеру', () => {
  const { store } = loadStore({ native: undefined, local: {}, withNative: false });
  void store;
  const ctx = { console, navigator: { platform: 'Win32', userAgent: '' }, localStorage: fakeLocalStorage({}), setTimeout: () => 0, clearTimeout() {}, addEventListener() {} };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(src('js/core/util.js'), ctx);
  const u = ctx.App.util;
  assert.strictEqual(u.platform(), 'win');
  u.settings.set('platform', 'mac');
  assert.strictEqual(u.platform(), 'mac');
  assert.strictEqual(u.settings.get('nope', 5), 5);
  u.settings.set('platform', 'linux');
  assert.strictEqual(u.platform(), 'win', 'неизвестное значение → по браузеру');
  assert.strictEqual(JSON.parse(ctx.localStorage.getItem('xl.settings')).platform, 'linux');
});

test('store: битый JSON сохраняется в xl.__corrupt.<ключ>, приложение не падает', () => {
  const { store, ls } = loadStore({ withNative: false, local: { 'xl.progress': '{bad', 'xl.theme': '"dark"' } });
  assert.strictEqual(store.get('progress', null), null);
  assert.strictEqual(store.get('theme', null), 'dark');
  assert.strictEqual(ls.getItem('xl.__corrupt.progress'), '{bad', 'копия битого значения сохранена');
});

test('store: lastRoute — только адрес вида #/…', () => {
  const bad = loadStore({ withNative: false, local: L({ lastRoute: 'http://evil.example/' }) });
  assert.strictEqual(bad.store.get('lastRoute', null), null);
  const good = loadStore({ withNative: false, local: L({ lastRoute: '#/e/fn-vlookup' }) });
  assert.strictEqual(good.store.get('lastRoute', null), '#/e/fn-vlookup');
});

test('store: sandbox — плохие ячейки отбрасываются, v > 1 не трогаем, мусор удаляется', () => {
  const a = loadStore({ native: undefined, withNative: false, local: L({ sandbox: { v: 1, cells: { A1: 'x', B2: '=SUM(A1:A3)', a1: 'y', C0: 'z', D4: 5, ZZZ1: 'q' } } }) });
  same(a.store.get('sandbox'), { v: 1, cells: { A1: 'x', B2: '=SUM(A1:A3)' } });
  const b = loadStore({ native: undefined, withNative: false, local: L({ sandbox: { v: 2, cells: 5, extra: true } }) });
  same(b.store.get('sandbox'), { v: 2, cells: 5, extra: true });
  const c = loadStore({ native: undefined, withNative: false, local: L({ sandbox: 'мусор' }) });
  assert.strictEqual(c.store.get('sandbox', null), null);
  const d = loadStore({ native: undefined, withNative: false, local: L({ sandbox: { v: 1, cells: 'x' } }) });
  assert.strictEqual(d.store.get('sandbox', null), null);
});

(async () => {
  let passed = 0;
  for (const [name, fn] of tests) {
    try { await fn(); passed++; } catch (e) { console.log('✗ ' + name + '\n   ' + String(e.stack || e).split('\n').slice(0, 10).join('\n   ')); process.exitCode = 1; }
  }
  console.log(process.exitCode ? 'ПРОВАЛ' : `OK (${passed} тестов)`);
})();
