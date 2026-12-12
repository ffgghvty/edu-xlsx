// Браузерная проверка поиска и каркаса: ⌘K → «ВПР» → Enter → статья VLOOKUP; клавиатура без ловушек;
// сайдбар с тремя разделами; чип пути {{…}} и всплывашка глоссария. Playwright — из SQL Library, браузер — установленный Chrome.
const path = require('path');
const SQL_NM = require('./_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { try { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); } catch { console.log('⚠ ПРОПУЩЕНО: Playwright не найден — браузерная проверка не выполнялась'); process.exit(0); } }
const shots = process.argv[2];
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('file://' + path.join(__dirname, '..', 'app', 'index.html'));
  await page.waitForSelector('body.ready');
  const mod = (await page.evaluate(() => App.util.isMac)) ? 'Meta' : 'Control';

  check((await page.locator('.nav-item').allTextContents()).map((t) => t.replace(/\d+\/\d+/, '').trim()).join('|') === 'Курс|Справочник|Задания|Экзамен|Шпаргалки|Карта окна Excel|Чистый лист', 'три раздела, «Экзамен» и «Шпаргалки», «Карта окна Excel», «Чистый лист» в сайдбаре');
  check(await page.locator('.tree-group').count() >= 1, 'дерево курса');

  // ⌘K → «ВПР» → Enter → статья VLOOKUP
  await page.locator('#content').focus().catch(() => {});
  await page.keyboard.press(mod + '+k');
  check(await page.evaluate(() => document.activeElement.classList.contains('search-input')), '⌘K фокусирует поиск');
  await page.keyboard.type('ВПР');
  check((await page.locator('.tree-item').first().getAttribute('href')) === '#/e/vlookup', 'ВПР: первый результат — VLOOKUP');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => location.hash === '#/e/vlookup' && document.querySelector('#content h1') && document.querySelector('#content h1').textContent === 'VLOOKUP');
  check((await page.locator('#content h1').innerText()).includes('VLOOKUP'), 'открылась статья VLOOKUP');
  check(await page.locator('#content .fn-ru').first().innerText() === 'ВПР', 'русское имя .fn-ru');
  check(await page.evaluate(() => document.activeElement && document.activeElement.tagName === 'H1'), 'после Enter фокус на заголовке страницы');
  check((await page.inputValue('.search-input')) === '', 'поле поиска очищено');

  // ↑/↓ и Esc: фокус возвращается
  await page.locator('#content a.chip').first().focus();
  await page.keyboard.press(mod + '+k');
  await page.keyboard.type('sum');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  check((await page.locator('.tree-item.kbd-focus').count()) === 1, '↓ выделяет результат');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Escape');
  check((await page.inputValue('.search-input')) === '', 'Esc очищает поиск');
  check(await page.evaluate(() => document.activeElement.classList.contains('chip')), 'Esc возвращает фокус на прежний элемент');

  // «Чистый лист» в результатах — последней строкой: «sheet» + Enter открывает статью, а не песочницу
  await page.keyboard.press(mod + '+k');
  await page.keyboard.type('sheet');
  check(await page.locator('.tree-item').first().getAttribute('href') !== '#/sandbox', 'sheet: первый результат — не «Чистый лист»');
  check(await page.locator('.tree-item').last().getAttribute('href') === '#/sandbox', 'sheet: «Чистый лист» — последней строкой');
  await page.keyboard.press('Escape');

  // Пустой результат
  await page.keyboard.press(mod + '+k');
  await page.keyboard.type('zzzqq');
  check((await page.locator('.tree-empty').count()) === 1, 'пустой результат — сообщение');
  await page.keyboard.press('Enter');
  check(await page.evaluate(() => location.hash === '#/e/vlookup'), 'Enter без результатов никуда не ведёт');
  await page.keyboard.press('Escape');

  // Нет ловушки фокуса: Tab из поля уходит дальше
  await page.keyboard.press(mod + '+k');
  await page.keyboard.press('Tab');
  check(await page.evaluate(() => !document.activeElement.classList.contains('search-input')), 'Tab выводит из поля поиска');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  check(await page.evaluate(() => !document.activeElement.classList.contains('search-input')), 'Shift+Tab выводит из поля поиска');

  // Русский запрос «сумм» → SUM и SUMIFS
  await page.keyboard.press(mod + '+k');
  await page.keyboard.type('сумм');
  const hrefs = await page.locator('.tree-item').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  check(hrefs.includes('#/e/sum') && hrefs.includes('#/e/sumifs'), '«сумм» находит SUM и SUMIFS');
  await page.keyboard.press('Escape');

  // Урок: чип пути, термин-всплывашка
  await page.goto('file://' + path.join(__dirname, '..', 'app', 'index.html') + '#/l/l00-interface');
  await page.waitForSelector('#content .ui-path');
  check(((await page.locator('#content .ui-path__seg').first().innerText()) || '').trim().length > 0, 'чип .ui-path с сегментом');
  await page.locator('#content .gl-term').first().click();
  check(await page.locator('#gl-card').count() === 1, 'карточка глоссария открылась');
  await page.keyboard.press('Escape');
  check(await page.locator('#gl-card').count() === 0, 'Esc закрывает карточку');
  if (shots) { require('fs').mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'stage1-lesson.png') }); }

  // Настройки, переключатель системы
  await page.goto('file://' + path.join(__dirname, '..', 'app', 'index.html') + '#/settings');
  await page.waitForSelector('.settings');
  await page.locator('[aria-label="Моя система"] [data-value="win"]').click();
  check(await page.evaluate(() => App.util.platform() === 'win' && JSON.parse(localStorage.getItem('xl.settings')).platform === 'win'), 'платформа сохраняется в xl.settings');

  // Сворачивание панели ⌘B
  await page.keyboard.press(mod + '+b');
  check(await page.evaluate(() => document.body.classList.contains('sidebar-collapsed')), '⌘B сворачивает панель');
  await page.keyboard.press(mod + '+k');
  check(await page.evaluate(() => !document.body.classList.contains('sidebar-collapsed')), '⌘K раскрывает панель');

  await browser.close();
  if (errors.length) fail.push('ошибки консоли: ' + errors.join('; '));
  if (fail.length) { console.error(fail.map((f) => '✗ ' + f).join('\n')); process.exit(1); }
  console.log('ok, поиск и каркас работают из file://');
})().catch((e) => { console.error(e.message); process.exit(1); });
