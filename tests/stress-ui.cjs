// Стресс интерфейса: 60+ быстрых переходов по hash, переключение языков RU/EN/PL туда-обратно, узкое окно 360px.
// Условия: нет ошибок консоли, страница отвечает, прогресс цел. Запуск: node tests/stress-ui.cjs
const path = require('path');
const SQL_NM = require('./_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { try { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); } catch { console.log('⚠ ПРОПУЩЕНО: Playwright не найден — браузерная проверка не выполнялась'); process.exit(0); } }
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
const URL = 'file://' + path.join(__dirname, '..', 'app', 'index.html');
const PROGRESS = { v: 2, solved: { 'm0-t01': { at: '2026-11-20', attempts: 1, points: 10, base: 10, hints: 0, revealed: false } },
  viewed: { 'l00-interface': '2026-11-19' }, attempts: {}, hintsUsed: {}, revealed: {} };

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript((p) => { if (!localStorage.getItem('xl.progress')) localStorage.setItem('xl.progress', JSON.stringify(p)); }, PROGRESS);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
  await page.goto(URL + '#/');
  await page.waitForSelector('body.ready');
  const solved = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem('xl.progress') || 'null'); return s && s.solved && s.solved['m0-t01'] ? 1 : 0; });
  const alive = async (msg) => {
    const ok = await page.evaluate(() => !!document.querySelector('main, #app, .main') && document.body.innerText.trim().length > 20).catch(() => false);
    check(ok, msg + ': страница пуста или не отвечает');
    check((await solved()) === 1, msg + ': прогресс потерян');
  };

  // (1) 60+ быстрых переходов подряд
  const routes = ['#/', '#/course', '#/practice', '#/practice/m0-t01', '#/ref', '#/sandbox', '#/settings', '#/bookmarks', '#/activity', '#/exam', '#/goal',
    '#/map', '#/session', '#/l/l00-interface', '#/nonexistent/route', '#/practice/нет-такого', '#/ref/%E0%A4%A', '#/l/'];
  const t0 = Date.now();
  for (let i = 0; i < 72; i++) {
    const h = routes[i % routes.length];
    await page.evaluate((hh) => { location.hash = hh; }, h);
    if (i % 3 === 0) await page.waitForTimeout(10);
  }
  await page.waitForTimeout(400);
  await alive('1: после 72 переходов');
  check(Date.now() - t0 < 30000, '1: переходы заняли > 30 с');
  // назад/вперёд
  for (let i = 0; i < 15; i++) await page.goBack().catch(() => {});
  for (let i = 0; i < 15; i++) await page.goForward().catch(() => {});
  await page.waitForTimeout(300);
  await alive('1b: назад/вперёд');

  // (2) языки RU/EN/PL туда-обратно (быстро) на нескольких страницах
  // setLang перезагружает страницу — ждём каждую перезагрузку; хэш-переходы между сменами остаются быстрыми.
  const switchLang = async (l) => {
    await Promise.all([page.waitForNavigation({ waitUntil: 'load' }).catch(() => {}), page.evaluate((x) => App.i18n.setLang(x), l).catch(() => {})]);
    await page.waitForSelector('body.ready');
  };
  for (let round = 0; round < 3; round++) {
    for (const lang of ['en', 'pl', 'ru']) {
      await switchLang(lang);
      check(await page.evaluate(() => document.documentElement.lang) === lang, `2: язык ${lang} не применился`);
      for (const h of ['#/course', '#/ref', '#/practice/m0-t01', '#/settings']) await page.evaluate((hh) => { location.hash = hh; }, h);
      await page.waitForTimeout(60);
    }
  }
  await page.waitForTimeout(300);
  await alive('2: после смены языков');
  await switchLang('pl');
  await page.reload(); await page.waitForSelector('body.ready');
  check(await page.evaluate(() => document.documentElement.lang) === 'pl', '2b: язык pl не пережил перезагрузку');
  await alive('2b: после перезагрузки');
  await switchLang('ru');

  // (3) узкое окно 360px: нет горизонтальной прокрутки страницы, разделы открываются
  await page.setViewportSize({ width: 360, height: 640 });
  for (const h of ['#/', '#/course', '#/practice/m0-t01', '#/ref', '#/sandbox', '#/settings']) {
    await page.evaluate((hh) => { location.hash = hh; }, h);
    await page.waitForTimeout(150);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 4, `3: ${h}: горизонтальная прокрутка страницы на 360px (+${over}px)`);
  }
  await alive('3: окно 360px');
  await page.setViewportSize({ width: 880, height: 560 });
  await page.waitForTimeout(150);
  await alive('3b: 880×560');

  check(errors.length === 0, 'ошибки консоли: ' + errors.slice(0, 3).join(' | '));
  await browser.close();
  if (fail.length) { console.error('✗ stress-ui:\n  ' + fail.join('\n  ')); process.exit(1); }
  console.log('stress-ui: 72 перехода, 3 круга RU/EN/PL, 360px — ошибок консоли нет, прогресс цел');
})().catch((e) => { console.error('stress-ui упал:', e.message); process.exit(1); });
