// Браузерная проверка страницы «Чистый лист» #/sandbox (этап 19а): ввод и формулы, разлив, клавиши, сохранение,
// неизвестная функция → #NAME? и заметка, учебные данные, «Очистить», поиск ⌘K.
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
  let dialogs = [];
  page.on('dialog', (d) => { dialogs.push(d.message()); d.accept(); });
  const open = async (hash) => { await page.goto(URL + hash); await page.waitForSelector('body.ready'); await page.waitForTimeout(100); };
  const cell = (a) => page.locator('.xl-sheet td.xl-cell').nth(0).evaluate((_, a) => {
    const m = a.match(/^([A-Z]+)(\d+)$/); let c = 0; for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64;
    return document.querySelector(`.xl-sheet td[data-r="${m[2]}"][data-c="${c}"]`).textContent;
  }, a);
  const nb = () => page.locator('.xl-namebox').inputValue();
  const pick = async (a) => { await page.locator('.xl-namebox').fill(a); await page.keyboard.press('Enter'); };

  await open('#/sandbox');
  check(await page.locator('h1').textContent() === 'Чистый лист', '1: заголовок');
  check(await page.locator('.nav-item[data-section="sandbox"].active, .nav-item[data-section="sandbox"][aria-current]').count() >= 1, '1: пункт сайдбара активен');
  check(await page.locator('.xl-sheet').count() === 1, '1: лист создан');

  // ввод
  await page.locator('td.xl-cell[data-r="1"][data-c="1"]').click();
  await page.keyboard.type('5'); await page.keyboard.press('Enter');
  check(await nb() === 'A2', '2: Enter переходит вниз (A2), а не ' + await nb());
  await page.keyboard.type('7'); await page.keyboard.press('Enter');
  await page.keyboard.type('=SUM(A1:A2)'); await page.keyboard.press('Enter');
  check(await cell('A3') === '12', '2: A3 = 12, а не ' + await cell('A3'));
  await pick('C1');
  await page.keyboard.type('=SEQUENCE(3)'); await page.keyboard.press('Enter');
  check(await cell('C1') === '1' && await cell('C2') === '2' && await cell('C3') === '3', '3: разлив SEQUENCE(3) в C1:C3');
  check(await page.locator('.xl-spill-cell').count() >= 2, '3: ячейки разлива помечены');
  // стрелки, F2, Esc
  await pick('A1');
  await page.keyboard.press('ArrowRight');
  check(await nb() === 'B1', '4: стрелка вправо → B1');
  await pick('A3');
  await page.keyboard.press('F2');
  check(await page.locator('.xl-editor').isVisible(), '4: F2 открывает правку');
  await page.keyboard.type('9'); await page.keyboard.press('Escape');
  check(await cell('A3') === '12', '4: Esc отменяет правку');

  // сохранение
  await page.waitForTimeout(500);
  await open('#/sandbox');
  check(await cell('A3') === '12', '5: после перезагрузки A3 = 12, а не ' + await cell('A3'));
  check(await cell('C3') === '3', '5: разлив восстановлен');

  // неизвестная функция
  await pick('E1');
  await page.keyboard.type('=FOOBAR(1)'); await page.keyboard.press('Enter');
  check(await cell('E1') === '#NAME?', '6: =FOOBAR(1) → #NAME?, а не ' + await cell('E1'));
  const note = page.locator('.sandbox-note');
  check(await note.getAttribute('role') === 'status' && await note.getAttribute('aria-live') === 'polite', '6: заметка role=status, aria-live');
  check((await note.textContent()).includes('FOOBAR'), '6: заметка называет FOOBAR');
  await pick('E2');
  await page.keyboard.type('=SUM(1,2)'); await page.keyboard.press('Enter');
  await page.screenshot({ path: path.join(SHOTS, 'stage19a-sandbox-light.png') });

  // учебные данные (лист не пуст → подтверждение)
  dialogs = [];
  await page.locator('.sandbox-load').click();
  check(dialogs.length === 1 && dialogs[0].includes('заменят'), '7: подтверждение замены');
  check(await cell('A1') === 'OrderID' && await cell('H1') === 'Amount', '7: A1 = OrderID, H1 = Amount');
  check(await cell('A201') === '1200', '7: последняя строка Sales (A201 = 1200) на листе');
  check((await note.textContent()).trim() === '', '7: заметки о функциях нет');
  await open('#/sandbox');
  check(await cell('A1') === 'OrderID', '7: данные сохранились');

  // очистить
  dialogs = [];
  await page.locator('.sandbox-clear').click();
  check(dialogs.length === 1, '8: подтверждение очистки');
  check(await cell('A1') === '' && await cell('B2') === '', '8: лист пуст');
  const keep = await page.evaluate(() => localStorage.getItem('xl.sandbox'));
  check(keep === null, '8: xl.sandbox удалён, а не ' + keep);
  await open('#/sandbox');
  check(await cell('A1') === '', '8: после перезагрузки пусто');
  dialogs = [];
  await page.locator('.sandbox-clear').click();
  check(dialogs.length === 0, '8: пустой лист — без подтверждения');

  // поиск
  await open('#/');
  const mod = (await page.evaluate(() => App.util.isMac)) ? 'Meta' : 'Control';
  for (const q of ['чистый', 'лист', 'blank', 'sandbox', 'arkusz']) {
    await page.keyboard.press(mod + '+k');
    await page.keyboard.type(q);
    check(await page.locator('.tree-item.sandbox-hit').count() === 1, '9: поиск «' + q + '» находит «Чистый лист»');
    await page.keyboard.press('Escape');
    await page.locator('.search-input').fill('');
  }
  await page.keyboard.press(mod + '+k');
  await page.keyboard.type('чистый');
  await page.locator('.tree-item.sandbox-hit').click();
  await page.waitForSelector('.xl-sheet');
  check(page.url().endsWith('#/sandbox'), '9: клик по результату открывает #/sandbox');

  check(errors.length === 0, 'ошибки в консоли: ' + errors.slice(0, 3).join(' | '));
  await browser.close();
  if (fail.length) { console.log('✗ ПРОВАЛ (' + fail.length + '):\n  ' + fail.join('\n  ')); process.exit(1); }
  console.log('OK: чистый лист');
})();
