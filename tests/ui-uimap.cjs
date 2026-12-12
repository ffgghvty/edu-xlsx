// Браузерная проверка подсказок по интерфейсу и страницы «Карта окна Excel» (этап 18):
// наведение → карточка; Tab-фокус → карточка; Esc закрывает, фокус на чипе; «Показать, где это» → svg с подсветкой;
// щелчок по чипу → закреплённая карточка со схемой; #/map → щелчок по региону → список терминов; с клавиатуры; сайдбар.
const path = require('path');
const SQL_NM = require('./_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { try { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); } catch { console.log('⚠ ПРОПУЩЕНО: Playwright не найден — браузерная проверка не выполнялась'); process.exit(0); } }
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
const URL = 'file://' + path.join(__dirname, '..', 'app', 'index.html');
const SHOTS = process.argv[2] || path.join(__dirname, 'screens');
const ONB = JSON.stringify({ version: 1, done: true, showWelcome: false, excel: { os: 'mac', uiLang: 'en' }, placement: null });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript((o) => { if (!localStorage.getItem('xl.onboarding')) localStorage.setItem('xl.onboarding', o); }, ONB);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const open = async (hash) => { await page.goto(URL + hash); await page.waitForSelector('body.ready'); await page.waitForTimeout(100); };
  const cardCount = () => page.locator('#ui-hint').count();

  // (1) чип-кнопка в тексте урока; наведение → карточка (не сразу, а после задержки)
  await open('#/l/l00-interface');
  const chip = page.locator('#content button.ui-term').first();
  check(await chip.count() === 1, '1: в уроке есть чип-кнопка .ui-term');
  const id = await chip.getAttribute('data-ui');
  const en = (await chip.textContent()).trim();
  await chip.hover();
  check(await cardCount() === 0, '1: сразу после наведения карточки ещё нет (задержка)');
  await page.waitForSelector('#ui-hint', { timeout: 2000 });
  check(await page.locator('#ui-hint .gl-card-title').textContent() === en, '1: заголовок карточки = en чипа');
  check(await page.locator('#ui-hint').getAttribute('role') === 'dialog', '1: role=dialog');
  check(await page.locator('#ui-hint .ui-hint-kind').count() === 1 && await page.locator('#ui-hint .gl-card-short').count() === 1, '1: вид и «что это»');
  check(await page.locator('#ui-hint svg').count() === 0, '1: при наведении схема свёрнута');
  // уход мыши закрывает
  await page.mouse.move(5, 5);
  await page.waitForFunction(() => !document.getElementById('ui-hint'), null, { timeout: 2000 });
  check(true, '');

  // (2) «Показать, где это» → svg с подсветкой
  await chip.hover();
  await page.waitForSelector('#ui-hint');
  await page.locator('#ui-hint').hover();
  const showBtn = page.locator('#ui-hint .ui-hint-show');
  check(await showBtn.count() === 1, '2: кнопка «Показать, где это» (у термина есть region)');
  await showBtn.click();
  check(await page.locator('#ui-hint svg .xm-hl').count() >= 1, '2: на схеме есть подсвеченный регион');
  check(await page.locator('#ui-hint a[href="#/map"]').count() === 1, '2: ссылка «Вся карта окна»');
  const w = await page.locator('#ui-hint').evaluate((n) => n.getBoundingClientRect().width);
  check(w > 400 && w <= 680.5, '2: ширина раскрытой карточки ≤ 680, а не ' + w);
  await page.screenshot({ path: path.join(SHOTS, 'stage18-hint.png') });
  await page.keyboard.press('Escape');
  check(await cardCount() === 0, '2: Esc закрывает');

  // (3) Tab-фокус → карточка; Esc → закрыта, фокус на чипе
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.mouse.move(5, 5);
  await chip.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await page.waitForSelector('#ui-hint', { timeout: 2000 });
  check(await page.evaluate((x) => document.activeElement && document.activeElement.dataset.ui === x, id), '3: после Tab фокус на чипе');
  await page.keyboard.press('Escape');
  check(await cardCount() === 0, '3: Esc закрывает карточку');
  check(await page.evaluate((x) => document.activeElement && document.activeElement.dataset.ui === x, id), '3: фокус остался на чипе');

  // (4) Enter по чипу → закреплённая карточка со схемой, фокус в карточке; Esc → фокус на чипе
  await page.keyboard.press('Enter');
  await page.waitForSelector('#ui-hint svg');
  check(await page.evaluate(() => document.getElementById('ui-hint').contains(document.activeElement)), '4: фокус в карточке');
  await page.mouse.move(5, 5);
  await page.waitForTimeout(500);
  check(await cardCount() === 1, '4: закреплённая карточка не закрывается уходом мыши');
  await page.keyboard.press('Escape');
  check(await cardCount() === 0 && await page.evaluate((x) => document.activeElement.dataset.ui === x, id), '4: Esc → закрыта, фокус на чипе');

  // (5) глоссарий и подсказка закрывают друг друга
  await open('#/l/l00-interface');
  const gl = page.locator('#content .gl-term').first();
  if (await gl.count()) {
    await page.locator('#content button.ui-term').first().click();
    await page.waitForSelector('#ui-hint');
    await gl.click();
    check(await cardCount() === 0 && await page.locator('#gl-card').count() === 1, '5: глоссарий закрывает подсказку');
    await page.locator('#content button.ui-term').first().click();
    check(await cardCount() === 1 && await page.locator('#gl-card').count() === 0, '5: подсказка закрывает глоссарий');
    await page.keyboard.press('Escape');
  }

  // (6) #/map: пункт сайдбара, переключатель платформы, щелчок по региону → термины
  await open('#/home-stub'.replace('#/home-stub', '#/'));
  const nav = page.locator('#sidebar .nav-item[data-section="map"]');
  check(await nav.count() === 1, '6: пункт «Карта окна Excel» в сайдбаре');
  await page.screenshot({ path: path.join(SHOTS, 'stage18-sidebar-after.png'), clip: { x: 0, y: 0, width: 320, height: 800 } });
  await page.evaluate(() => document.querySelector('#sidebar .nav-item[data-section="map"]').remove());
  await page.screenshot({ path: path.join(SHOTS, 'stage18-sidebar-before.png'), clip: { x: 0, y: 0, width: 320, height: 800 } });
  await open('#/map');
  check(await page.locator('.xmap-page svg [data-region]').count() > 20, '6: карта интерактивна');
  check(await page.locator('.xmap-os-btn[aria-pressed="true"]').getAttribute('data-os') === 'mac', '6: платформа по умолчанию — из онбординга (mac)');
  check(await page.locator('.xmap-panel .xmap-pick').count() === 1, '6: до выбора — подсказка «выберите место»');
  await page.locator('.xmap-page [data-region="tab-formulas"]').click();
  check(await page.locator('.xmap-terms li .ui-term').count() >= 3, '6: у вкладки Formulas есть термины');
  check(await page.evaluate(() => document.activeElement && document.activeElement.dataset.region === 'tab-formulas'), '6: фокус вернулся на регион после перерисовки');
  check(await page.locator('.xmap-page svg [data-region="tab-formulas"].xm-hl').count() === 1, '6: регион подсвечен');
  await page.screenshot({ path: path.join(SHOTS, 'stage18-mappage.png') });
  await page.locator('.xmap-os-btn[data-os="win"]').click();
  check(await page.locator('.xmap-page svg.xm-win').count() === 1, '6: переключение на Windows');
  // клавиатура: Enter по другому региону
  await page.locator('.xmap-page [data-region="tab-data"]').focus();
  await page.keyboard.press('Enter');
  const rt = await page.locator('.xmap-region').textContent(); check(rt === 'Место: Data', '6: Enter по региону с клавиатуры: ' + rt);
  // чип в панели → подсказка
  await page.locator('.xmap-terms .ui-term').first().click();
  check(await cardCount() === 1, '6: чип в панели открывает подсказку');
  await page.keyboard.press('Escape');

  // (7) обзор справочника ведёт на карту
  await open('#/ref');
  check(await page.locator('a[href="#/map"]').count() >= 1, '7: на обзоре справочника есть ссылка на карту');

  // (8) тёмная тема: подсказка открывается без ошибок
  await open('#/l/l00-interface');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await page.locator('#content button.ui-term').first().click();
  await page.waitForSelector('#ui-hint svg');

  await browser.close();
  if (errors.length) fail.push('ошибки консоли: ' + errors.slice(0, 3).join('; '));
  const bad = fail.filter(Boolean);
  if (bad.length) { console.error('ui-uimap ✗\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('ui-uimap: подсказки, схема, карта окна — ок');
})().catch((e) => { console.error(e.message); process.exit(1); });
