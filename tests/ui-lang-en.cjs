// Браузерная проверка английского контента (этап 20): язык EN из xl.settings → урок и задание модуля 4 по-английски,
// русский ответ «Да» не принимается, английский «Yes» — принимается (накладка strings); урок модуля 17 и статьи справочника — без пометки; ⌘K «division zero» → #DIV/0!; шпаргалка функций без кириллицы.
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
const cyr = /[А-Яа-яЁё]/;

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript((o) => {
    if (!localStorage.getItem('xl.onboarding')) localStorage.setItem('xl.onboarding', o);
    if (!localStorage.getItem('xl.settings')) localStorage.setItem('xl.settings', JSON.stringify({ lang: 'en' }));
  }, ONB);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const cell = (ref) => { const m = /^([A-Z]+)(\d+)$/.exec(ref); const c = m[1].charCodeAt(0) - 64; return page.locator(`td.xl-cell[data-r="${m[2]}"][data-c="${c}"]`); };
  const typeIn = async (ref, s) => { await cell(ref).click(); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  const result = async () => ((await page.locator('.task-result').isVisible()) ? await page.locator('.task-result').getAttribute('class') : '');

  // Урок модуля 4 — по-английски, без кириллицы в основном тексте.
  await page.goto(URL + '#/l/l04-if'); await page.waitForSelector('body.ready'); await page.waitForTimeout(150);
  check(await page.evaluate(() => document.documentElement.lang) === 'en', 'lang="en"');
  const lessonText = await page.locator('main').innerText();
  check(!cyr.test(lessonText), 'урок l04-if: есть кириллица: ' + (lessonText.match(/.{0,30}[А-Яа-яЁё].{0,30}/) || [''])[0]);
  await page.screenshot({ path: path.join(SHOTS, 'stage20-en-lesson.png') });

  // Задание m4-t01: подписи листа и тексты по-английски; «Да» — неверно, «Yes» — верно.
  await page.goto(URL + '#/practice/m4-t01'); await page.waitForSelector('.task-page .xl-grid'); await page.waitForTimeout(100);
  const taskText = await page.locator('.task-page').innerText();
  check(!cyr.test(taskText), 'задание m4-t01: есть кириллица: ' + (taskText.match(/.{0,30}[А-Яа-яЁё].{0,30}/) || [''])[0]);
  await typeIn('C2', '=IF(B2>=$F$1,"Да","Нет")');
  await cell('C2').click();
  await page.keyboard.press('Shift+ArrowDown'); await page.keyboard.press('Shift+ArrowDown'); await page.keyboard.press('Shift+ArrowDown'); await page.keyboard.press('Shift+ArrowDown');
  const fill = (await page.evaluate(() => App.util.isMac)) ? 'Meta+d' : 'Control+d';
  await page.keyboard.press(fill);
  await page.locator('.btn-check').click();
  check(!/is-ok/.test(await result()), 'm4-t01: русский ответ «Да» не должен проходить в EN');
  await typeIn('C2', '=IF(B2>=$F$1,"Yes","No")');
  await cell('C2').click();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press(fill);
  await page.locator('.btn-check').click();
  check(/is-ok/.test(await result()), 'm4-t01: ответ «Yes» должен проходить, класс: ' + await result());
  await page.screenshot({ path: path.join(SHOTS, 'stage20-en-task.png') });

  // Весь курс переведён (этап 21): урок модуля 17 — без пометки.
  const untr = await page.evaluate(() => App.t('i18n.untranslated'));
  await page.goto(URL + '#/l/' + await page.evaluate(() => App.course.getModule('m17-final').lessons[0].id)); await page.waitForSelector('body.ready'); await page.waitForTimeout(100);
  check(!(await page.locator('main').innerText()).includes(untr.slice(0, 20)), 'урок модуля 17: пометка «не переведено» не нужна');
  // Справочник переведён (этап 22): статей с пометкой нет; поиск ⌘K по-английски находит статью, она без пометки и без кириллицы.
  const refUntr = await page.evaluate(() => App.reference.all().filter((x) => x.untranslated).map((x) => x.id));
  check(!refUntr.length, 'справочник: не переведены статьи ' + refUntr.slice(0, 5).join(', '));
  await page.locator('#content').focus().catch(() => {});
  await page.keyboard.press(((await page.evaluate(() => App.util.isMac)) ? 'Meta' : 'Control') + '+k');
  await page.keyboard.type('division zero');
  await page.waitForSelector('.tree-item[href="#/e/err-div0"]', { timeout: 3000 }).catch(() => {});
  const hrefs = await page.locator('.tree-item').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
  check(hrefs.includes('#/e/err-div0'), '⌘K «division zero»: нет статьи #DIV/0! (' + hrefs.slice(0, 5).join(', ') + ')');
  await page.locator('.tree-item[href="#/e/err-div0"]').first().click().catch(() => {});
  await page.waitForFunction(() => location.hash === '#/e/err-div0', null, { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(100);
  check(await page.evaluate(() => location.hash) === '#/e/err-div0', 'клик по результату поиска не открыл статью err-div0');
  const refText = await page.locator('#content').innerText();
  check(!refText.includes(untr.slice(0, 20)), 'статья err-div0: пометка «не переведено» не нужна');
  check(!cyr.test(refText), 'статья err-div0: есть кириллица: ' + (refText.match(/.{0,30}[А-Яа-яЁё].{0,30}/) || [''])[0]);
  await page.goto(URL + '#/print/functions'); await page.waitForSelector('body.ready'); await page.waitForTimeout(150);
  const sheetText = await page.locator('#content').innerText();
  check(!cyr.test(sheetText), 'шпаргалка функций: есть кириллица: ' + (sheetText.match(/.{0,30}[А-Яа-яЁё].{0,30}/) || [''])[0]);

  check(!errors.length, 'ошибки в консоли: ' + errors.slice(0, 3).join(' | '));
  await browser.close();
  if (fail.length) { console.error('✗ ' + fail.join('\n✗ ')); process.exit(1); }
  console.log('ui-lang-en: урок и задание EN, «Yes» принимается, «Да» — нет, справочник и шпаргалка на EN — ок');
})().catch((e) => { console.error('✗ ' + e.message); process.exit(1); });
