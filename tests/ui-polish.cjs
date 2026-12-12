// Браузерная проверка этапа 15: внешний вид (акцент/фон переживают F5, сброс) и шпаргалки (#/print, печать, сайдбар).
const path = require('path');
const SQL_NM = require('./_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { try { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); } catch { console.log('⚠ ПРОПУЩЕНО: Playwright не найден — браузерная проверка не выполнялась'); process.exit(0); } }
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
const URL = 'file://' + path.join(__dirname, '..', 'app', 'index.html');
const SHOTS = process.argv[2] || path.join(__dirname, 'screens');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const go = async (hash) => { await page.goto(URL + hash); await page.waitForSelector('body.ready'); await page.waitForTimeout(100); };
  const accent = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());

  // (1) внешний вид
  await go('#/settings');
  const base = await accent();
  await page.locator('#personalize [data-value="blue"]').click();
  await page.locator('#personalize [role="radiogroup"][aria-label="Фон"] [data-value="warm"]').click();
  const blue = await accent();
  check(blue !== base && blue === '#1f5fbf', '1: акцент применился сразу: ' + blue);
  check(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()) === '#faf6ef', '1: фон применился');
  await page.reload(); await page.waitForSelector('body.ready');
  check(await accent() === '#1f5fbf', '1: акцент пережил перезагрузку');
  await page.evaluate(() => App.theme.set('dark'));
  check(await accent() === '#6ea1ff', '1: тёмная тема — свой акцент');
  await page.evaluate(() => App.theme.set('light'));
  await page.locator('#pz-reset').click();
  check(await accent() === base, '1: «Сбросить внешний вид» вернул зелёный');
  check(await page.evaluate(() => JSON.stringify(App.personalize.get())) === '{}', '1: умолчания не хранятся');

  // (2) шпаргалки
  await go('#/ref');
  await page.locator('#sidebar').screenshot({ path: path.join(SHOTS, 'stage15-sidebar-after.png') });
  await page.locator('.nav-item[data-section="print"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('.sheet-cards');
  check(await page.locator('.nav-item[data-section="print"].active').count() === 1, '2: пункт «Шпаргалки» активен');
  check(await page.locator('.sheet-card').count() === 3, '2: три шпаргалки');
  await page.locator('.sheet-card[data-sheet="shortcuts"]').click();
  await page.waitForSelector('.sheet[data-sheet="shortcuts"]');
  check(await page.locator('.sheet-table tbody tr').count() > 10, '2: строки сочетаний');
  const k1 = await page.locator('.sheet-table kbd').first().textContent();
  await page.locator('#sheet-platform').click();
  const k2 = await page.locator('.sheet-table kbd').first().textContent();
  check(k1 !== k2, '2: платформа переключает сочетания: ' + k1 + ' / ' + k2);
  await go('#/print/functions');
  check(await page.locator('.sheet-fn').count() > 50, '2: функции выведены');
  check(await page.locator('.sheet-fn', { hasText: 'VLOOKUP' }).count() >= 1, '2: VLOOKUP в шпаргалке');
  await go('#/print/errors');
  check(await page.locator('.sheet-errors tbody tr').count() >= 5, '2: ошибки выведены');
  check(await page.locator('.sheet-errors .sheet-fn', { hasText: '#N/A' }).count() >= 1, '2: #N/A есть');
  await go('#/print/shortcuts');
  await page.screenshot({ path: path.join(SHOTS, 'stage15-cheatsheet.png') });
  await page.emulateMedia({ media: 'print' });
  check(await page.locator('#sidebar').isHidden(), '3: печать — сайдбар скрыт');
  check(await page.locator('.sheet-toolbar').isHidden(), '3: печать — панель кнопок скрыта');
  check(await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.sheet td')); return c.color === 'rgb(0, 0, 0)'; }), '3: печать — чёрный текст');
  check(await page.evaluate(() => getComputedStyle(document.querySelector('.content')).overflowY === 'visible'), '3: печать — без внутренней прокрутки');
  await page.emulateMedia({ media: 'screen' });
  // кнопка «Печать»: мост или window.print
  await page.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; }; });
  await page.locator('#sheet-print').click();
  check(await page.evaluate(() => window.__printed) === 1, '3: «Печать» вызывает window.print без моста');
  await page.evaluate(() => { App.files = App.files || {}; window.__bridge = 0; App.files.print = () => { window.__bridge++; return Promise.resolve({ ok: true }); }; });
  await page.locator('#sheet-print').click();
  check(await page.evaluate(() => window.__bridge) === 1, '3: «Печать» вызывает App.files.print');

  // (4) 880px без горизонтальной прокрутки
  await page.setViewportSize({ width: 880, height: 560 });
  for (const h of ['#/print', '#/print/functions', '#/settings']) {
    await go(h);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '4: ' + h + ' без горизонтальной прокрутки на 880px');
  }
  await browser.close();
  if (errors.length) fail.push('ошибки консоли: ' + errors.join('; '));
  if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
  console.log('ok, внешний вид и шпаргалки');
})().catch((e) => { console.error(e.message); process.exit(1); });
