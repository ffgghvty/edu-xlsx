// Общая загрузка модулей приложения в изолированный контекст vm (без браузера).
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const APP = path.join(__dirname, '..', 'app');
const src = (f) => fs.readFileSync(path.join(APP, f), 'utf8');

function fakeLocalStorage(init) {
  const m = new Map(Object.entries(init || {}));
  return {
    get length() { return m.size; },
    key(i) { return [...m.keys()][i] ?? null; },
    getItem(k) { return m.has(k) ? m.get(k) : null; },
    setItem(k, v) { m.set(k, String(v)); },
    removeItem(k) { m.delete(k); }
  };
}

/* files — список скриптов относительно app/; keys — сохранённые ключи store без префикса: { progress: {...} }. */
function load(files, keys) {
  const local = {};
  Object.keys(keys || {}).forEach((k) => { local['xl.' + k] = JSON.stringify(keys[k]); });
  const ctx = { console, navigator: { platform: 'MacIntel', userAgent: '' }, localStorage: fakeLocalStorage(local),
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  ['js/app.js', 'js/core/util.js'].concat(I18N, files.filter((f) => !I18N.includes(f))).forEach((f) => vm.runInContext(src(f), ctx, { filename: f }));
  return { App: ctx.App, ctx, saved: (k) => JSON.parse(ctx.localStorage.getItem('xl.' + k)) };
}

const same = (assert, a, b, msg) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), msg);

async function run(label, tests) {
  let passed = 0;
  for (const [name, fn] of tests) {
    try { await fn(); passed++; } catch (e) { console.error('✗ ' + name + '\n  ' + String(e.stack || e).split('\n').slice(0, 5).join('\n  ')); }
  }
  console.log(`${label}: ${passed}/${tests.length} тестов пройдено`);
  process.exit(passed === tests.length ? 0 : 1);
}

/* Списки скриптов берём из app/index.html (порядок = порядок в браузере), а не вручную. */
const INDEX_SCRIPTS = [...src('index.html').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
const I18N = INDEX_SCRIPTS.filter((f) => f.startsWith('js/i18n/'));
const DATA = INDEX_SCRIPTS.filter((f) => f.startsWith('js/data/'));
const ENGINE = INDEX_SCRIPTS.filter((f) => f.startsWith('js/engine/'));
module.exports = { I18N, load, run, same, DATA, ENGINE, INDEX_SCRIPTS, src, APP };
