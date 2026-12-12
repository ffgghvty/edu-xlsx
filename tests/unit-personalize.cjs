// Персонализация (этап 15): validate, css, хранение, контраст каждой комбинации акцент × фон × тема.
const assert = require('assert');
const { load, run, same } = require('./_harness.cjs');
const { App, saved } = load(['js/core/personalize.js']);
const P = App.personalize;
const tests = [];
const test = (n, f) => tests.push([n, f]);

const BASE = {
  light: { '--bg': '#f7f9f6', '--bg-sidebar': '#eef2ed', '--bg-elev': '#ffffff', '--bg-code': '#f1f4ef', '--text': '#1c211d', '--text-2': '#4f5a52', '--text-3': '#667068',
    '--accent': '#217346', '--accent-hover': '#1a5c38', '--accent-text': '#ffffff', '--accent-text-strong': '#185a36', '--accent-soft': 'rgba(33,115,70,0.09)' },
  dark: { '--bg': '#1f2421', '--bg-sidebar': '#181c19', '--bg-elev': '#272d29', '--bg-code': '#171b18', '--text': '#e8ede9', '--text-2': '#b0bab2', '--text-3': '#929d95',
    '--accent': '#3fae6f', '--accent-hover': '#52c283', '--accent-text': '#0d1f15', '--accent-text-strong': '#6fd49b', '--accent-soft': 'rgba(63,174,111,0.15)' }
};
const parse = (c) => {
  let m = /^#([0-9a-f]{6})$/i.exec(c);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].substr(i, 2), 16)).concat(1);
  m = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(c);
  return [+m[1], +m[2], +m[3], +m[4]];
};
const over = (top, under) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1); };
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

test('validate: неизвестное отбрасывается, умолчания не хранятся, старый формат валиден', () => {
  same(assert, P.validate({ accent: 'green', bg: 'default' }), {});
  same(assert, P.validate({ accent: 'pink', bg: 'neon', size: 110 }), { size: 110 });
  same(assert, P.validate({ accent: 'blue', bg: 'warm', font: 'serif' }), { accent: 'blue', bg: 'warm', font: 'serif' });
  same(assert, P.validate({ size: 120, codeSize: 14 }), { size: 120, codeSize: 14 });
  same(assert, P.validate(null), {});
});
test('css: пусто по умолчанию; акцент и фон — обе темы', () => {
  assert.strictEqual(P.css({}), '');
  const c = P.css({ accent: 'blue', bg: 'cool' });
  assert.ok(c.includes(':root {') && c.includes('prefers-color-scheme: dark') && c.includes(':root[data-theme="dark"]'));
  assert.ok(c.includes('--accent: #1f5fbf') && c.includes('--accent: #6ea1ff') && c.includes('--bg: #f5f8fc') && c.includes('--bg: #1b212b'));
  assert.ok(!P.css({ size: 110 }).includes('--accent'));
});
test('set / reset: хранение и сброс', () => {
  P.set({ accent: 'teal', bg: 'warm' });
  same(assert, saved('settings').personalize, { accent: 'teal', bg: 'warm' });
  P.set({ accent: 'green' });
  same(assert, P.get(), { bg: 'warm' });
  P.reset();
  same(assert, P.get(), {});
});
test('контраст: все комбинации акцент × фон × тема', () => {
  const accents = [null].concat(Object.keys(P.PALETTE.accent));
  const bgs = [null].concat(Object.keys(P.PALETTE.bg));
  let n = 0;
  ['light', 'dark'].forEach((th) => accents.forEach((a) => bgs.forEach((b) => {
    const t = Object.assign({}, BASE[th], P.tokens(th, a, b));
    const C = (k) => parse(t[k]);
    const where = `${th}/${a || 'green'}/${b || 'default'}`;
    const ge = (x, y, min, what) => { const r = ratio(x, y); if (process.env.ALL) { if (r < min) console.log(`${where}: ${what} ${r.toFixed(2)}`); return; } assert.ok(r >= min, `${where}: ${what} ${r.toFixed(2)} < ${min}`); };
    const bgsAll = ['--bg', '--bg-sidebar', '--bg-elev', '--bg-code'];
    bgsAll.forEach((k) => ['--text', '--text-2', '--text-3'].forEach((tk) => ge(C(tk), C(k), 4.5, `${tk} на ${k}`)));
    ge(C('--accent-text'), C('--accent'), 4.5, 'текст на кнопке');
    ge(C('--accent-text'), C('--accent-hover'), 4.5, 'текст на кнопке (hover)');
    bgsAll.forEach((k) => {
      ge(C('--accent-text-strong'), C(k), 4.5, `акцентный текст на ${k}`);
      ge(C('--accent-text-strong'), over(C('--accent-soft'), C(k)), 4.5, `акцентный текст на soft/${k}`);
      ge(C('--accent'), C(k), 3, `акцент (рамка фокуса) на ${k}`);
    });
    n++;
  })));
  assert.strictEqual(n, 48);
});
run('unit-personalize', tests);
