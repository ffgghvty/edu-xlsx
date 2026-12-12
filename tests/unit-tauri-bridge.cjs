// Юнит-тест моста оболочки Tauri (Windows/Linux, этап 25, desktop/src-tauri): App.util.tauriInvoke,
// сохранение состояния командой save_state, экспорт/импорт/печать через save_file / open_file / window.print().
const assert = require('assert');
const { load, run, same } = require('./_harness.cjs');
const FILES = ['js/core/util.js', 'js/core/files.js'];
const tests = [];
const test = (n, f) => tests.push([n, f]);

function fakeTauri(answers) {
  const calls = [];
  return { calls, __TAURI__: { core: { invoke: (cmd, args) => { calls.push([cmd, args === undefined ? null : args]); return Promise.resolve(answers && cmd in answers ? answers[cmd] : null); } } } };
}

test('вне Tauri tauriInvoke() — null; внутри — функция', () => {
  const { App, ctx } = load(FILES);
  assert.strictEqual(App.util.tauriInvoke(), null);
  ctx.__TAURI__ = fakeTauri().__TAURI__;
  assert.strictEqual(typeof App.util.tauriInvoke(), 'function');
});
test('store: прогресс сразу уходит в save_state строкой JSON', () => {
  const { App, ctx } = load(FILES);
  const t = fakeTauri();
  ctx.__TAURI__ = t.__TAURI__;
  App.util.store.set('progress', { v: 1, tasks: { 'm1-t01': { solved: true } } });
  assert.strictEqual(t.calls.length, 1);
  assert.strictEqual(t.calls[0][0], 'save_state');
  const saved = JSON.parse(t.calls[0][1].json);
  same(assert, saved.progress, { v: 1, tasks: { 'm1-t01': { solved: true } } });
});
test('store: оболочка macOS важнее Tauri', () => {
  const { App, ctx } = load(FILES);
  const t = fakeTauri(); const mac = [];
  ctx.__TAURI__ = t.__TAURI__;
  ctx.webkit = { messageHandlers: { app: { postMessage: (m) => mac.push(m) } } };
  App.util.store.flush();
  assert.strictEqual(mac.length, 1);
  assert.strictEqual(t.calls.length, 0);
});
test('store: отказ save_state не бросает исключений', async () => {
  const { App, ctx } = load(FILES);
  ctx.__TAURI__ = { core: { invoke: () => Promise.reject(new Error('диск занят')) } };
  assert.strictEqual(App.util.store.flush(), true);
  await new Promise((r) => setImmediate(r));
});
test('files: экспорт — save_file с именем и текстом', async () => {
  const { App, ctx } = load(FILES);
  const t = fakeTauri({ save_file: { ok: true, path: 'C:\\Users\\me\\progress.json' } });
  ctx.__TAURI__ = t.__TAURI__;
  assert.strictEqual(App.files.native, true);
  same(assert, await App.files.saveText('progress.json', '{"a":1}'), { ok: true, path: 'C:\\Users\\me\\progress.json' });
  same(assert, t.calls, [['save_file', { name: 'progress.json', text: '{"a":1}' }]]);
});
test('files: импорт — open_file; отмена и «слишком большой» нормализуются', async () => {
  const { App, ctx } = load(FILES);
  let t = fakeTauri({ open_file: { ok: true, text: '{"b":2}', name: 'p.json' } });
  ctx.__TAURI__ = t.__TAURI__;
  same(assert, await App.files.openText(), { ok: true, text: '{"b":2}', name: 'p.json' });
  same(assert, t.calls, [['open_file', null]]);
  ctx.__TAURI__ = fakeTauri({ open_file: { ok: false, cancelled: true } }).__TAURI__;
  same(assert, await App.files.openText(), { ok: false, cancelled: true });
  ctx.__TAURI__ = fakeTauri({ open_file: { ok: false, error: 'too big' } }).__TAURI__;
  const r = await App.files.openText();
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.error, App.t('core.files.tooBig'));
});
test('files: печать в Tauri — window.print(), команды Rust не нужны', async () => {
  const { App, ctx } = load(FILES);
  const t = fakeTauri(); let printed = 0;
  ctx.__TAURI__ = t.__TAURI__;
  ctx.print = () => { printed++; };
  same(assert, await App.files.print(), { ok: true, native: true });
  assert.strictEqual(printed, 1);
  assert.strictEqual(t.calls.length, 0);
});
run('unit-tauri-bridge', tests);
