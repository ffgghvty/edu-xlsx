// Браузерная проверка режима экзамена (этап 14): старт → ответы → пометка → завершение → итог → история → F5.
// Свои фикстуры-вопросы (choice, multi, predict, formula) подменяют выбранные ids попытки.
const path = require('path');
const SQL_NM = require('./_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { try { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); } catch { console.log('⚠ ПРОПУЩЕНО: Playwright не найден — браузерная проверка не выполнялась'); process.exit(0); } }
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
const URL = 'file://' + path.join(__dirname, '..', 'app', 'index.html');
const SHOTS = process.argv[2] || path.join(__dirname, 'screens');

const FIXTURES = () => {
  const base = { level: 1, module: 17, lesson: 'l17-mo200', exam: 'MO-200', explain: 'Разбор: почему так.' };
  [
    { id: 'fxui-1', title: 'T1', kind: 'choice', prompt: 'Выберите **b**.', options: ['a', 'b', 'c'], answer: 1, domain: 'Домен А' },
    { id: 'fxui-2', title: 'T2', kind: 'multi', prompt: 'Выберите a и c.', options: ['a', 'b', 'c'], answer: [0, 2], domain: 'Домен А' },
    { id: 'fxui-3', title: 'T3', kind: 'predict', prompt: 'Что вернёт формула?', formula: '=2+3*4', domain: 'Домен Б' },
    { id: 'fxui-4', title: 'T4', kind: 'formula', prompt: 'В `B4` посчитайте сумму `B1:B3`.', sheet: { cells: { A1: 'x', B1: 1, B2: 2, B3: 3 }, cols: 3, rows: 5 },
      target: 'B4', solution: '=SUM(B1:B3)', variants: [{ B1: 10 }, { B2: null }], requireFormula: true, allow: null, forbid: [], hints: ['h'], domain: 'Домен Б' }
  ].forEach((t) => App.tasks.add(Object.assign({}, base, t)));
};

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript('document.addEventListener("DOMContentLoaded", ' + FIXTURES.toString() + ');'); // фикстуры живут и после F5
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const go = async (hash) => { await page.goto(URL + hash); await page.waitForSelector('body.ready'); await page.waitForTimeout(100); };
  const cell = (ref) => { const m = /^([A-Z]+)(\d+)$/.exec(ref); const c = m[1].charCodeAt(0) - 64; return page.locator(`td.xl-cell[data-r="${m[2]}"][data-c="${c}"]`); };

  // (1) выбор экзамена + сайдбар
  await go('#/exam');
  check(await page.locator('.nav-item[data-section="exam"].active').count() === 1, '1: пункт «Экзамен» в сайдбаре активен');
  check(await page.locator('.exam-start').count() === 1, '1: кнопка «Начать»');
  check(await page.locator('#exam-limit').inputValue() === '50', '1: время по умолчанию 50 минут');
  await page.locator('#sidebar').screenshot({ path: path.join(SHOTS, 'stage14-sidebar-after.png') });
  await page.screenshot({ path: path.join(SHOTS, 'stage14-exam-setup.png') });
  // без попытки #/exam/run возвращает на выбор
  await go('#/exam/run');
  check(location_ok(await page.evaluate(() => location.hash), '#/exam'), '1: #/exam/run без попытки → #/exam');

  // (2) попытка на фикстурах
  await go('#/exam');
  let started = await page.evaluate(() => {
    const bank = App.exam.bank('MO-200').length;
    const S = App.exam.start({ exam: 'MO-200', count: 1, limit: 50, seed: 1 });
    if (!S) { App.tasks.add; return { bank, S: false }; }
    S.ids = ['fxui-1', 'fxui-2', 'fxui-3', 'fxui-4']; S.idx = 0;
    return { bank, S: true };
  });
  check(started.S, '2: попытка создаётся');
  await page.evaluate(() => { location.hash = '#/exam/run'; });
  await page.waitForSelector('.exam-run');
  check((await page.locator('.exam-count').textContent()).trim() === '1 из 4', '2: счётчик «1 из 4»');
  check(await page.locator('.exam-timer').count() === 1 && /^\d+:\d\d$/.test((await page.locator('.exam-timer').textContent()).trim()), '2: таймер');
  check(await page.locator('.exam-timer').getAttribute('aria-live') === 'off', '2: таймер aria-live=off');
  check(await page.locator('.task-hints, .task-explain, .task-result, .btn-check:has-text("Проверить")').count() === 0, '2: подсказок, разбора и результата нет');
  check(await page.evaluate(() => document.activeElement && document.activeElement.tagName) === 'H2', '2: фокус на заголовке вопроса');
  await page.locator('input[type=radio][value="1"]').check(); // верный
  check(await page.locator('.exam-nav-btn.is-answered').count() === 1, '2: навигатор отмечает отвеченный');
  await page.locator('.exam-flag').click();
  check(await page.locator('.exam-nav-btn.is-flagged').count() === 1, '2: пометка «вернуться позже»');
  await page.locator('.exam-next').click();
  await page.locator('input[type=checkbox][value="0"]').check(); // multi — только a (неверно)
  await page.locator('.exam-next').click();
  await page.locator('#ans-fxui-3').fill('14');
  // F5 не теряет попытку
  await page.reload(); await page.waitForSelector('.exam-run');
  check((await page.locator('.exam-count').textContent()).trim() === '3 из 4', '2: после F5 тот же вопрос');
  check(await page.locator('#ans-fxui-3').inputValue() === '14', '2: после F5 ответ сохранён');
  await page.locator('.exam-prev').click();
  check(await page.locator('input[type=checkbox][value="0"]').isChecked(), '2: к предыдущему вопросу — выбор сохранён');
  await page.locator('.exam-next').click(); await page.locator('.exam-next').click();
  await cell('B4').click(); await page.keyboard.type('=SUM(B1:B3)'); await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Ответить' }).click();
  check(/сохранён/.test(await page.locator('.exam-saved').textContent()), '2: formula — «Ответ сохранён», верность не показана');
  check(await page.locator('.task-result').count() === 0, '2: результата проверки нет');
  await page.screenshot({ path: path.join(SHOTS, 'stage14-exam-run.png') });

  // (3) завершение с подтверждением
  await page.locator('.exam-finish').click();
  check(await page.locator('.exam-confirm').count() === 1, '3: подтверждение завершения');
  await page.locator('.exam-confirm-no').click();
  check(await page.locator('.exam-confirm').count() === 0, '3: «Вернуться» закрывает подтверждение');
  await page.locator('.exam-finish').click();
  await page.locator('.exam-confirm-yes').click();
  await page.waitForSelector('.exam-result');
  const verdict = (await page.locator('.exam-verdict').textContent());
  check(/750 \/ 1000/.test(verdict), '3: балл 750 (3 из 4: верны choice, predict, formula) — на экране: ' + verdict);
  check(/проходной балл набран/.test(verdict), '3: проходной 700 набран');
  check(await page.locator('.exam-domains tbody tr').count() === 2, '3: разбивка по двум разделам');
  check(await page.locator('.exam-review-item').count() === 4, '3: 4 вопроса в разборе');
  check(await page.locator('.exam-review-item.is-ok').count() === 3 && await page.locator('.exam-review-item.is-bad').count() === 1, '3: 3 верно, 1 неверно');
  await page.locator('.exam-review-item.is-bad summary').click();
  check(/Разбор: почему так/.test(await page.locator('.exam-review-item.is-bad').textContent()), '3: разбор показан после завершения');
  await page.screenshot({ path: path.join(SHOTS, 'stage14-exam-result.png') });
  const solved = await page.evaluate(() => App.progress.solvedCount() + ':' + App.progress.isSolved('fxui-1'));
  check(solved === '0:false', '3: решённые в экзамене задания не помечены решёнными (' + solved + ')');

  // (4) история, тёмная тема, F5 на итоге
  const hist = await page.evaluate(() => App.progress.exams());
  check(hist.length === 1 && hist[0].score === 750 && hist[0].total === 4 && hist[0].domains['Домен А'][1] === 2, '4: запись в xl.exams');
  check(await page.evaluate(() => JSON.parse(App.progress.exportState()).exams.length) === 1, '4: история попала в экспорт');
  await page.locator('.exam-again').click();
  await page.waitForSelector('.exam-history');
  check(await page.locator('.exam-hist-item').count() === 1, '4: история на странице выбора');
  check(await page.locator('.exam-resume').count() === 0, '4: незавершённой попытки нет');
  await page.evaluate(() => App.theme.set('dark')); await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, 'stage14-exam-setup-dark.png') });

  // (4b) незавершённая попытка: «Начать» спрашивает подтверждение; в sessionStorage нет ok; настройки очищают историю
  await page.evaluate(() => { App.exam._reset(); const S = App.exam.start({ exam: 'MO-200', count: 1, limit: 0, seed: 3 }); S.ids = ['fxui-1']; S.answers['fxui-1'] = { ok: true, answer: 1 }; App.exam.state(); });
  await page.evaluate(() => { location.hash = '#/exam/run'; }); await page.waitForSelector('.exam-run');
  await page.locator('input[type=radio][value="1"]').check();
  check(!/"ok"/.test(await page.evaluate(() => sessionStorage.getItem('xl.examRun'))), '4b: в sessionStorage нет ok');
  await go('#/exam');
  check(await page.locator('.exam-resume').count() === 1, '4b: есть блок «Продолжить»');
  let dialogs = 0; page.once('dialog', (d) => { dialogs++; d.dismiss(); });
  await page.locator('.exam-start').click();
  check(dialogs === 1 && await page.evaluate(() => location.hash) === '#/exam', '4b: «Начать» спрашивает подтверждение, отказ остаётся на выборе');
  await go('#/settings');
  await page.locator('#exams-reset').click(); await page.getByRole('button', { name: 'Да, очистить' }).click();
  check(await page.evaluate(() => App.progress.exams().length) === 0, '4b: настройки очищают историю экзаменов');

  // (5) таймер: время вышло → автозавершение
  await page.evaluate(() => { App.exam._reset(); const S = App.exam.start({ exam: 'MO-200', count: 1, limit: 1, seed: 2 }); S.ids = ['fxui-1', 'fxui-3']; S.endAt = Date.now() + 1500; location.hash = '#/exam/run'; });
  await page.waitForSelector('.exam-run');
  await page.waitForSelector('.exam-result', { timeout: 5000 });
  check(/Время вышло/.test(await page.locator('.doc-summary').textContent()), '5: автозавершение по таймеру');
  check(await page.evaluate(() => App.progress.exams().length) === 1, '5: попытка по таймеру записана в историю');

  await browser.close();
  if (errors.length) fail.push('ошибки консоли: ' + errors.join('; '));
  if (fail.length) { console.error(fail.map((f) => '✗ ' + f).join('\n')); process.exit(1); }
  console.log('ok, экзамен: выбор, прохождение, F5, итог, история, таймер работают из file://');
})().catch((e) => { console.error(e.message); process.exit(1); });
function location_ok(a, b) { return a === b; }
