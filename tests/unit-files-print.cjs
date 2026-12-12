// Юнит-тест печати (core/files.js, этап 15): App.files.print() выбирает мост — оболочка macOS
// (webkit.messageHandlers.files / FilesBridge, { op: 'print' }) или window.print() в браузере — и не бросает ошибок.
const assert = require('assert');
const { load, run, same } = require('./_harness.cjs');
const FILES = ['js/core/util.js', 'js/core/files.js'];
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('браузер: вызывает window.print() ровно один раз', async () => {
  const { App, ctx } = load(FILES);
  let calls = 0;
  ctx.print = () => { calls++; };
  same(assert, await App.files.print(), { ok: true, native: false });
  assert.strictEqual(calls, 1);
});
test('браузер: window.print нет или он бросает — ответ { ok:false }, без исключения', async () => {
  const { App, ctx } = load(FILES);
  ctx.print = undefined;
  assert.strictEqual((await App.files.print()).ok, false);
  ctx.print = () => { throw new Error('нет принтера'); };
  same(assert, await App.files.print(), { ok: false, error: 'нет принтера' });
});
test('FilesBridge: отправляет { op:"print" }, window.print не трогает', async () => {
  const { App, ctx } = load(FILES);
  const sent = [];
  let printed = 0;
  ctx.print = () => { printed++; };
  ctx.FilesBridge = async (m) => { sent.push(m); return { ok: true }; };
  same(assert, await App.files.print(), { ok: true, native: true });
  same(assert, sent, [{ op: 'print' }]);
  assert.strictEqual(printed, 0);
});
test('FilesBridge: отмена, ошибка, исключение и пустой ответ нормализуются', async () => {
  const { App, ctx } = load(FILES);
  ctx.FilesBridge = async () => ({ ok: false, error: 'cancelled' });
  same(assert, await App.files.print(), { ok: false, native: true, cancelled: true });
  ctx.FilesBridge = async () => ({ ok: false, error: 'Окно выбора файла уже открыто' });
  same(assert, await App.files.print(), { ok: false, native: true, error: 'Окно выбора файла уже открыто' });
  ctx.FilesBridge = async () => { throw new Error('сбой'); };
  same(assert, await App.files.print(), { ok: false, native: true, error: 'сбой' });
  ctx.FilesBridge = async () => undefined;
  same(assert, await App.files.print(), { ok: true, native: true });
});
test('оболочка macOS: webkit.messageHandlers.files важнее FilesBridge', async () => {
  const { App, ctx } = load(FILES);
  const sent = [];
  ctx.webkit = { messageHandlers: { files: { postMessage: (m) => { sent.push(m); return Promise.resolve({ ok: true }); } } } };
  ctx.FilesBridge = async () => { throw new Error('не должен вызываться'); };
  same(assert, await App.files.print(), { ok: true, native: true });
  same(assert, sent, [{ op: 'print' }]);
});
run('unit-files-print', tests);
