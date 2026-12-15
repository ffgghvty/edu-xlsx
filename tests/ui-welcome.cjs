// Браузерная проверка приветствия и теста уровня (этап 17): чистое хранилище → #/welcome → мастер → тест → результат →
// «Ваш маршрут» на главной → перезагрузка без приветствия; хранилище с прогрессом без xl.onboarding → приветствия нет.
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
  const mk = async (init) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    if (init) await ctx.addInitScript(init);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    return page;
  };
  const open = async (page, hash) => { await page.goto(URL + (hash || '')); await page.waitForSelector('body.ready'); await page.waitForTimeout(100); };
  const hashOf = (page) => page.evaluate(() => location.hash);

  // (1) чистое хранилище → приветствие
  let page = await mk();
  await open(page, '');
  check(await hashOf(page) === '#/welcome', '1: чистый запуск → #/welcome, а не ' + await hashOf(page));
  check(await page.locator('.welcome-step-hello').count() === 1, '1: шаг «приветствие»');
  check(await page.locator('.welcome-logo-img').count() === 1, '1: логотип');
  check(await page.locator('.welcome-demo').count() === 1, '1: место под анимацию');
  check(await page.evaluate(() => !!document.querySelector('link[rel="icon"]')), '1: favicon');
  check(await page.locator('#sidebar .nav-item').count() > 0, '1: сайдбар остаётся');
  check(await page.evaluate(() => (localStorage.getItem('xl.lastRoute') || '').indexOf('welcome') < 0), '1: #/welcome не пишется в lastRoute');
  await page.screenshot({ path: path.join(SHOTS, 'stage17-welcome-hello.png') });

  // (2) мастер: шаг переживает перезагрузку
  await page.locator('.welcome-next').click();
  check(await page.locator('.welcome-step-lang').count() === 1, '2: шаг «язык»');
  check(await page.evaluate(() => document.activeElement && document.activeElement.tagName === 'H1'), '2: фокус на заголовке шага');
  await page.locator('.welcome-next').click();
  check(await page.locator('.welcome-step-excel').count() === 1, '2: шаг «ваш Excel»');
  await page.reload(); await page.waitForSelector('body.ready');
  check(await page.locator('.welcome-step-excel').count() === 1, '2: шаг после перезагрузки сохранён (xl.welcomeStep)');
  await page.locator('.welcome-os button[data-value="win"]').click();
  await page.locator('.welcome-uilang button[data-value="ru"]').click();
  check(await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('xl.onboarding')); return o.excel.os === 'win' && o.excel.uiLang === 'ru'; }), '2: Excel сохранён в xl.onboarding');
  await page.locator('.welcome-next').click();
  check(await page.locator('.welcome-take-test').count() === 1 && await page.locator('.welcome-novice').count() === 1, '2: выбор «новичок» / «тест»');
  await page.locator('.welcome-take-test').click();
  await page.waitForSelector('.placement-page');
  check(await hashOf(page) === '#/welcome/test', '2: → #/welcome/test');

  // (3) тест: вопрос 1, пустой «Ответить», «Не знаю» → вопрос 2, без подсказок
  check((await page.locator('.placement-q-title').textContent()).trim() === 'Вопрос 1', '3: «Вопрос 1»');
  check(await page.locator('.task-hint, .hint, .task-result, .task-feedback').count() === 0, '3: нет подсказок и верности');
  await page.locator('.placement-answer').click();
  const needMsg = (await page.locator('.placement-status').textContent()).trim();
  check(needMsg.length > 0, '3: пустой ответ → сообщение');
  const firstQ = await page.locator('.placement-page').getAttribute('data-qid');
  await page.locator('.placement-dontknow').click();
  check((await page.locator('.placement-q-title').textContent()).trim() === 'Вопрос 2', '3: после «Не знаю» — «Вопрос 2»');
  check(await page.locator('.placement-page').getAttribute('data-qid') !== firstQ, '3: другой вопрос');
  // F5 не теряет попытку
  await page.reload(); await page.waitForSelector('.placement-page');
  check((await page.locator('.placement-q-title').textContent()).trim() === 'Вопрос 2', '3: F5 — попытка сохранена');
  // выход из теста (confirm отклоняем, затем принимаем)
  page.once('dialog', (d) => d.dismiss());
  await page.locator('.placement-exit').click();
  check(await page.locator('.placement-page').count() === 1 && await hashOf(page) === '#/welcome/test', '3: выход отклонён — остаёмся');
  await page.screenshot({ path: path.join(SHOTS, 'stage17-test-question.png') });

  // (4) проходим тест: верно на choice/multi, остальное — «Не знаю»; до результата
  let guard = 0;
  while (await page.locator('.placement-page:not(.placement-result)').count() && guard++ < 60) {
    const qid = await page.locator('.placement-page').getAttribute('data-qid');
    const info = await page.evaluate((id) => { const t = App.placementBank.find((x) => x.id === id); return { kind: t.kind, answer: t.answer }; }, qid);
    let answered = false;
    if (info.kind === 'choice') { await page.locator(`input[type=radio][value="${info.answer}"]`).check(); answered = true; }
    else if (info.kind === 'multi') { for (const i of info.answer) await page.locator(`input[type=checkbox][value="${i}"]`).check(); answered = true; }
    if (answered) await page.locator('.placement-answer').click(); else await page.locator('.placement-dontknow').click();
    await page.waitForTimeout(30);
  }
  await page.waitForSelector('.placement-result');
  check(await hashOf(page) === '#/welcome/result', '4: → #/welcome/result');
  check(await page.locator('.placement-level').count() === 1, '4: уровень');
  check(await page.locator('.placement-block').count() === 8, '4: карта из 8 блоков');
  check(await page.locator('.placement-start-btn').count() === 1, '4: кнопка «Начать с …»');
  check(await page.locator('.placement-home').count() === 1, '4: «На главную»');
  const ob = await page.evaluate(() => JSON.parse(localStorage.getItem('xl.onboarding')));
  check(ob.done === true && ob.placement && ob.placement.start && Object.keys(ob.placement.blocks).length === 8, '4: placement и done сохранены');
  check(await page.evaluate(() => !sessionStorage.getItem('xl.placementRun')), '4: состояние теста очищено');
  await page.screenshot({ path: path.join(SHOTS, 'stage17-result.png') });

  // (5) главная: «Ваш маршрут»; перезагрузка — без приветствия
  check(await page.locator('.placement-tips').count() === 1, '4: после теста — «Что умеет программа»');
  await page.locator('.placement-home').click();
  await page.waitForSelector('.home');
  check(await page.locator('.route-block').count() === 1, '5: «Ваш маршрут» на главной');
  check(await page.locator('.route-retake').count() === 1, '5: «Пройти тест заново»');
  await open(page, '');
  check(await page.locator('.welcome-page').count() === 0 && await hashOf(page) !== '#/welcome', '5: второй запуск — без приветствия');
  const skipTags = await page.locator('#sidebar .route-skip-tag').count();
  const knowN = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('xl.onboarding')).placement.modules).filter((v) => v === 'know').length);
  check(skipTags === knowN, `5: метки «можно пропустить» в сайдбаре (${skipTags} из ${knowN})`);

  // (6) настройки: переключатель приветствия и повтор теста
  await open(page, '#/settings');
  check(await page.locator('#onboarding').count() === 1 && await page.locator('.settings-retake').count() === 1, '6: блок «Приветствие и тест»');
  await page.locator('#settings-show-welcome').check();
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('xl.onboarding')).showWelcome === true), '6: showWelcome сохранён');
  await open(page, '');
  check(await hashOf(page) === '#/welcome', '6: showWelcome → приветствие при запуске');
  await open(page, '#/settings');
  await page.locator('#settings-show-welcome').uncheck();
  await page.locator('.settings-retake').click();
  await page.waitForSelector('.placement-page');
  check(await hashOf(page) === '#/welcome/test', '6: «Пройти тест заново» → тест');

  // (7) «Я новичок» → первый урок, done: true
  page = await mk();
  await open(page, '');
  await page.evaluate(() => sessionStorage.setItem('xl.welcomeStep', 'choice'));
  await page.reload(); await page.waitForSelector('.welcome-novice');
  await page.locator('.welcome-novice').click();
  await page.waitForTimeout(150);
  check(await hashOf(page) === '#/welcome/tips', '7: «новичок» → «Что умеет программа»');
  check(await page.locator('.welcome-tip').count() === 6, '7: шесть карточек возможностей');
  check(/^(⌘|Ctrl\+)P$/.test((await page.locator('[data-tip="print"] kbd').textContent()).trim()), '7: у печати подписано сочетание ⌘P / Ctrl+P');
  await page.screenshot({ path: path.join(SHOTS, 'stage29-tips.png'), fullPage: true });
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('xl.onboarding')).done === true), '7: done: true');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('xl.onboarding')).showWelcome === false), '7: приветствие выключено');
  await page.locator('.welcome-tips-start').click();
  await page.waitForTimeout(150);
  check(/^#\/l\//.test(await hashOf(page)), '7: «Что умеет программа» → первый урок');

  // (7а) «Пропустить приветствие» → при следующем запуске оно снова; галочка в Настройках выключает
  page = await mk();
  await open(page, '');
  await page.locator('.welcome-skip').click();
  await page.waitForSelector('.home');
  await open(page, '');
  check(await hashOf(page) === '#/welcome', '7а: после «Пропустить» приветствие появляется снова');
  await open(page, '#/settings');
  check(await page.locator('#settings-show-welcome').isChecked(), '7а: галочка включена по умолчанию');
  await page.locator('#settings-show-welcome').uncheck();
  await open(page, '');
  check(await hashOf(page) !== '#/welcome', '7а: галочка снята — приветствия нет');

  // (7б) ушли из приветствия через боковую панель → при следующем запуске оно снова
  page = await mk();
  await open(page, '');
  await page.evaluate(() => { location.hash = '#/l/' + App.course.first().id; });
  await page.waitForTimeout(150);
  await open(page, '');
  check(await hashOf(page) === '#/welcome', '7б: уход через панель не выключает приветствие');

  // (8) хранилище с прогрессом без xl.onboarding → без приветствия (миграция)
  page = await mk(() => { if (!localStorage.getItem('xl.lastRoute') && !localStorage.getItem('xl.onboarding')) localStorage.setItem('xl.goal', JSON.stringify({ lessons: 3 })); });
  await open(page, '');
  check(await page.locator('.welcome-page').count() === 0 && await hashOf(page) !== '#/welcome', '8: с прогрессом — приветствие не всплывает');
  check(await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('xl.onboarding') || 'null'); return !!o && o.done === true; }), '8: миграция записала done: true');

  await browser.close();
  if (errors.length) fail.push('ошибки консоли: ' + errors.slice(0, 3).join('; '));
  if (fail.length) { console.error('ui-welcome ✗\n  ' + fail.join('\n  ')); process.exit(1); }
  console.log('ui-welcome: приветствие, тест, результат, маршрут, настройки — ок');
})().catch((e) => { console.error(e.message); process.exit(1); });
