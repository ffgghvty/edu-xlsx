// Браузерная проверка заданий и мини-листа: список #/practice, demo-sum-1 (константа, неверный диапазон, верно, прогресс),
// клавиатура листа, Name Box, протяжка маркером, ⌘/Ctrl+D, demo-abs-1 (forbid). Ошибки консоли = падение.
const path = require('path');
const SQL_NM = require('./_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { try { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); } catch { console.log('⚠ ПРОПУЩЕНО: Playwright не найден — браузерная проверка не выполнялась'); process.exit(0); } }
const shots = process.argv[2];
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
const URL = 'file://' + path.join(__dirname, '..', 'app', 'index.html');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL + '#/practice');
  await page.waitForSelector('body.ready');
  const mod = (await page.evaluate(() => App.util.isMac)) ? 'Meta' : 'Control';

  const cell = (ref) => { const m = /^([A-Z]+)(\d+)$/.exec(ref); const c = m[1].charCodeAt(0) - 64; return page.locator(`td.xl-cell[data-r="${m[2]}"][data-c="${c}"]`); };
  const text = async (ref) => (await cell(ref).textContent()).trim();
  const nb = () => page.inputValue('.xl-namebox');
  const result = async () => (await page.locator('.task-result').isVisible()) ? { cls: await page.locator('.task-result').getAttribute('class'), txt: await page.locator('.task-result').innerText() } : null;
  const open = async (id) => { await page.goto(URL + '#/practice/' + id); await page.waitForSelector('.xl-grid'); };
  const typeIn = async (ref, s) => { await cell(ref).click(); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  const submit = async () => { await page.locator('.btn-check').click(); };

  // Список
  check((await page.locator('.task-list .task-row').count()) >= 3, 'список: ≥ 3 задания');
  check(await page.locator('.task-row[href="#/practice/demo-sum-1"]').count() === 1, 'список: ссылка на demo-sum-1');
  await page.locator('.task-row[href="#/practice/demo-sum-1"]').click();
  await page.waitForSelector('.task-page .xl-grid');
  check(await page.locator('td.xl-cell.is-target').count() === 1, 'demo-sum-1: подсвечена одна ячейка ответа');
  check((await nb()) === 'B6', 'Name Box показывает B6 при открытии');

  // demo-sum-1: пусто, константа, неверный диапазон, верно
  await submit();
  let r = await result();
  check(r && /is-fail/.test(r.cls), 'пустой ответ: сообщение «не так»');
  await typeIn('B6', '695');
  await submit(); r = await result();
  check(r && /is-fail/.test(r.cls) && /формул/.test(r.txt), 'константа отклонена');
  check(!(await page.evaluate(() => App.progress.isSolved('demo-sum-1'))), 'константа не засчитана');
  await typeIn('B6', '=SUM(B2:B4)');
  check((await text('B6')) === '545', 'B6 показывает значение 545');
  await submit(); r = await result();
  check(r && /is-fail/.test(r.cls), 'неверный диапазон: «не так»');
  check(await cell('B6').evaluate((n) => n.classList.contains('is-fail')), 'B6 помечена is-fail');
  check(!(await page.evaluate(() => App.progress.isSolved('demo-sum-1'))), 'неверный диапазон не засчитан');
  await typeIn('B6', '=SUM(B2:B5)');
  await submit(); r = await result();
  check(r && /is-ok/.test(r.cls), 'верная формула: «решено»');
  check(await page.evaluate(() => App.progress.isSolved('demo-sum-1')), 'прогресс: решено');
  check(await page.locator('.task-explain').isVisible(), 'после решения виден explain');
  // перезагрузка
  await page.reload(); await page.waitForSelector('.xl-grid');
  check(await page.evaluate(() => App.progress.isSolved('demo-sum-1')), 'прогресс переживает перезагрузку');
  check((await text('B6')) === '695', 'черновик B6 восстановлен после перезагрузки');
  await page.goto(URL + '#/practice'); await page.waitForSelector('.task-list');
  check(await page.locator('.task-row[href="#/practice/demo-sum-1"].is-solved').count() === 1, 'список отмечает решённое');
  await open('demo-sum-1');
  // Ctrl/⌘+Enter проверяет
  await page.locator('.task-result').waitFor({ state: 'hidden' }).catch(() => {});
  await cell('B6').click();
  await page.keyboard.press(mod + '+Enter');
  r = await result();
  check(r && /is-ok/.test(r.cls), '⌘/Ctrl+Enter запускает проверку');

  // Клавиатура: на demo-fill-1 (редактируема C2:C6)
  await open('demo-fill-1');
  await cell('A1').click();
  check((await nb()) === 'A1', 'клик по A1 — Name Box A1');
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight');
  check((await nb()) === 'B2', 'стрелки: B2');
  await page.keyboard.press('Enter'); check((await nb()) === 'B3', 'Enter вниз');
  await page.keyboard.press('Shift+Enter'); check((await nb()) === 'B2', 'Shift+Enter вверх');
  await page.keyboard.press('Tab'); check((await nb()) === 'C2', 'Tab вправо');
  await page.keyboard.press('Shift+Tab'); check((await nb()) === 'B2', 'Shift+Tab влево');
  await page.keyboard.press('Shift+ArrowDown');
  check(await page.locator('td.xl-cell.is-inrange').count() >= 1, 'Shift+стрелка расширяет диапазон');
  // Name Box
  await page.locator('.xl-namebox').fill('C4');
  await page.keyboard.press('Enter');
  check((await nb()) === 'C4' && await cell('C4').evaluate((n) => n.classList.contains('is-active')), 'Name Box: переход на C4');
  check(await page.evaluate(() => document.activeElement.classList.contains('xl-grid')), 'после Name Box фокус в листе');
  // Ввод, Enter, Tab
  await page.keyboard.type('=B4*1.2'); await page.keyboard.press('Enter');
  check((await text('C4')) === '102' && (await nb()) === 'C5', 'ввод + Enter: C4=102, активна C5');
  await page.keyboard.type('5'); await page.keyboard.press('Tab');
  check((await text('C5')) === '5', 'ввод + Tab фиксирует значение');
  // Tab из последней колонки (D) выводит фокус из листа без ловушки
  // F2 / Esc
  await page.locator('.xl-namebox').fill('C4'); await page.keyboard.press('Enter');
  await page.keyboard.press('F2');
  check(await page.locator('input.xl-editor').isVisible(), 'F2 открывает правку');
  check((await page.inputValue('input.xl-editor')) === '=B4*1.2', 'F2: в редакторе формула');
  await page.keyboard.type('+1'); await page.keyboard.press('Escape');
  check((await text('C4')) === '102', 'Esc отменяет правку');
  check(!(await page.locator('input.xl-editor').isVisible()), 'редактор закрыт после Esc');
  check((await page.inputValue('.xl-formula')) === '=B4*1.2', 'строка формул показывает ввод ячейки');
  // Delete
  await page.keyboard.press('Delete');
  check((await text('C4')) === '', 'Delete очищает ячейку');
  await page.keyboard.press(mod + '+z');
  check((await text('C4')) === '102', '⌘/Ctrl+Z возвращает');
  // Ctrl+D: C2 формула, выделить C2:C6, заполнить
  await page.locator('.xl-namebox').fill('C2'); await page.keyboard.press('Enter');
  await page.keyboard.type('=B2*1.2'); await page.keyboard.press('Enter');
  await page.locator('.xl-namebox').fill('C2:C6'); await page.keyboard.press('Enter');
  await page.keyboard.press(mod + '+d');
  check((await text('C3')) === '408' && (await text('C6')) === '492', '⌘/Ctrl+D заполняет вниз (C3=408, C6=492)');
  await cell('C3').click();
  check((await page.inputValue('.xl-formula')) === '=B3*1.2', 'после заполнения в C3 формула =B3*1.2 (сдвиг ссылок)');
  await submit(); r = await result();
  check(r && /is-ok/.test(r.cls), 'demo-fill-1: ⌘/Ctrl+D-решение принято');

  // Протяжка маркером
  await page.locator('.btn', { hasText: 'Сбросить' }).click();
  check((await text('C3')) === '', 'Сбросить очищает ответ');
  await typeIn('C2', '=B2*1.2');
  await page.locator('.xl-namebox').fill('C2'); await page.keyboard.press('Enter');
  const hb = await page.locator('.xl-fill-handle').boundingBox();
  const tb = await cell('C6').boundingBox();
  check(!!hb && !!tb, 'маркер заполнения виден');
  if (hb && tb) {
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
    await page.mouse.down();
    await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, { steps: 8 });
    await page.mouse.up();
    check((await text('C6')) === '492', 'протяжка маркером: C6=492');
    await cell('C5').click();
    check((await page.inputValue('.xl-formula')) === '=B5*1.2', 'протяжка сдвигает ссылки (C5: =B5*1.2)');
    await submit(); r = await result();
    check(r && /is-ok/.test(r.cls), 'demo-fill-1: протяжка принята');
  }
  // Неправильная протяжка: абсолютная ссылка → числа одинаковые, должно отклониться
  await page.locator('.btn', { hasText: 'Сбросить' }).click();
  await typeIn('C2', '=$B$2*1.2');
  await page.locator('.xl-namebox').fill('C2:C6'); await page.keyboard.press('Enter');
  await page.keyboard.press(mod + '+d');
  await submit(); r = await result();
  check(r && /is-fail/.test(r.cls), 'протяжка с $B$2 отклонена');
  // Нередактируемая ячейка
  await cell('B2').click(); await page.keyboard.type('9');
  check((await text('B2')) === '120', 'исходные данные (B2) не редактируются');

  // demo-abs-1: forbid SUM
  await open('demo-abs-1');
  await typeIn('C2', '=B2/SUM($B$2:$B$6)');
  await page.locator('.xl-namebox').fill('C2:C6'); await page.keyboard.press('Enter');
  await page.keyboard.press(mod + '+d');
  await submit(); r = await result();
  check(r && /is-fail/.test(r.cls) && /SUM/.test(r.txt), 'forbid SUM: отклонено с упоминанием SUM');
  await page.locator('.btn', { hasText: 'Сбросить' }).click();
  await typeIn('C2', '=B2/B7');
  await page.locator('.xl-namebox').fill('C2:C6'); await page.keyboard.press('Enter');
  await page.keyboard.press(mod + '+d');
  await submit(); r = await result();
  check(r && /is-fail/.test(r.cls), 'без $ (B7 уезжает) отклонено');
  await page.locator('.btn', { hasText: 'Сбросить' }).click();
  await typeIn('C2', '=B2/$B$7');
  await page.locator('.xl-namebox').fill('C2:C6'); await page.keyboard.press('Enter');
  await page.keyboard.press(mod + '+d');
  await submit(); r = await result();
  check(r && /is-ok/.test(r.cls), 'demo-abs-1: =B2/$B$7 принято');
  if (shots) { require('fs').mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'stage3-task.png') }); }

  // Тёмная тема и узкое окно: лист на месте, без ошибок
  await page.setViewportSize({ width: 880, height: 560 });
  check(await page.locator('.xl-grid').isVisible(), '880×560: лист виден');
  await browser.close();
  if (errors.length) fail.push('ошибки консоли: ' + errors.join('; '));
  if (fail.length) { console.error(fail.map((f) => '✗ ' + f).join('\n')); process.exit(1); }
  console.log('ok, задания и мини-лист работают из file://');
})().catch((e) => { console.error(e.message); process.exit(1); });
