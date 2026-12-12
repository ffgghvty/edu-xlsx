// Браузерная проверка этапа 7: очки с подсказкой и повторение, закладки, смешанная сессия,
// экспорт → сброс → импорт, открытие v1-прогресса. Ошибки консоли = падение.
const path = require('path');
const SQL_NM = require('./_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { try { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); } catch { console.log('⚠ ПРОПУЩЕНО: Playwright не найден — браузерная проверка не выполнялась'); process.exit(0); } }
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
const URL = 'file://' + path.join(__dirname, '..', 'app', 'index.html');
const V1 = { v: 1, solved: { 'm0-t01': { at: '2026-11-20', attempts: 2 }, 'm0-t03': { at: '2026-11-21', attempts: 1 } },
  viewed: { 'l00-interface': '2026-11-19' }, attempts: { 'm0-t01': 1 }, hintsUsed: { 'm0-t01': 1 }, revealed: {} };

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  const newPage = async (init) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    if (init) await ctx.addInitScript(init);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    return page;
  };
  const go = async (page, hash) => { await page.goto(URL + hash); await page.waitForSelector('body.ready'); await page.waitForTimeout(100); };

  // (1) подсказка → очки меньше базы → повторение
  let page = await newPage();
  await go(page, '#/practice/m0-t01');
  await page.getByRole('button', { name: /^Подсказка/ }).click();
  check(await page.evaluate(() => App.progress.hintsUsed('m0-t01')) === 1, '1: подсказка засчитана');
  check(await page.locator('.task-hints li').count() === 1, '1: подсказка показана');
  await page.locator('input[type=radio][value="1"]').check();
  await page.locator('.btn-check').click();
  const txt = await page.locator('.task-result').innerText();
  check(await page.locator('.task-result.is-ok').count() === 1, '1: ответ принят');
  const info = await page.evaluate(() => App.progress.solvedInfo('m0-t01'));
  check(info && info.base === 10 && info.points < info.base && info.hints === 1, '1: очки меньше базы (' + JSON.stringify(info) + ')');
  check(/−|-/.test(txt) && /подсказ/i.test(txt), '1: на экране пометка про подсказку: ' + txt.replace(/\n/g, ' '));
  check(/повторение/i.test(txt), '1: на экране «добавлено на повторение»');
  check(await page.evaluate(() => App.progress.reviewQueue(App.progress.addDays(App.progress.dayKey(), 400)).some((x) => x.id === 'm0-t01')) ||
        await page.evaluate(() => !!App.progress.reviewInfo('m0-t01')), '1: задание в очереди повторения');
  await go(page, '#/session/review');
  check(await page.locator('.session-page').count() === 1, '1: страница повторения открывается');

  // (2) закладки урока и задания
  await go(page, '#/l/l00-interface');
  await page.locator('.bookmark-btn').click();
  await go(page, '#/practice/m0-t02');
  await page.locator('.bookmark-btn').click();
  check(await page.locator('.bookmark-btn[aria-pressed="true"]').count() === 1, '2: кнопка закладки нажата');
  await go(page, '#/bookmarks');
  check(await page.locator('.bookmark-item a[href="#/l/l00-interface"]').count() === 1, '2: урок в закладках');
  check(await page.locator('.bookmark-item a[href="#/practice/m0-t02"]').count() === 1, '2: задание в закладках');
  await page.reload(); await page.waitForSelector('body.ready');
  check(await page.locator('.bookmark-item').count() === 2, '2: закладки переживают перезагрузку');

  // (4) экспорт → сброс → импорт (в той же вкладке: решено + закладки + заметка)
  await page.evaluate(() => { App.progress.setNote('m0-t01', 'моя заметка'); });
  const json = await page.evaluate(() => App.progress.exportState());
  await page.evaluate(() => App.progress.reset());
  check(await page.evaluate(() => App.progress.solvedCount() === 0), '4: reset очистил решённое');
  await page.context().close();
  page = await newPage();
  await go(page, '#/practice');
  check(await page.evaluate(() => App.progress.solvedCount() === 0 && App.progress.bookmarks().length === 0), '4: чистый профиль пуст');
  const imp = await page.evaluate((j) => App.progress.importState(j, { mode: 'merge' }), json);
  check(imp && imp.ok, '4: импорт ok: ' + JSON.stringify(imp));
  const after = await page.evaluate(() => ({ s: App.progress.isSolved('m0-t01'), p: App.progress.solvedInfo('m0-t01'), b: App.progress.bookmarks().slice().sort(), n: App.progress.getNote('m0-t01') }));
  check(after.s && after.p && after.p.points < after.p.base, '4: решённое и очки вернулись');
  check(after.b.length === 2 && after.b.includes('l00-interface') && after.b.includes('m0-t02'), '4: закладки вернулись');
  check(after.n === 'моя заметка', '4: заметка вернулась');
  check(await page.evaluate(() => !App.progress.importState('{не json', { mode: 'merge' }).ok), '4: битый файл отклонён');
  check(await page.evaluate(() => App.progress.isSolved('m0-t01')), '4: после битого файла прогресс цел');

  // (3) смешанная сессия: пропуск и решение до итога
  await page.evaluate(() => {
    App.progress.reset();
    // Смешанная сессия случайна (seed = время); тест решает только choice/multi/predict — гарантируем два choice
    // на позициях 2–3 (первое задание тест намеренно пропускает), чтобы сценарий не зависел от удачи.
    const orig = App.progress.mixed.bind(App.progress);
    App.progress.mixed = (o) => {
      const ids = orig(o);
      const ch = App.tasks.all().filter((t) => t.kind === 'choice' && !t.exam).slice(0, 2).map((t) => t.id);
      const rest = ids.filter((id) => !ch.includes(id));
      return [rest[0]].concat(ch, rest.slice(1)).filter(Boolean).slice(0, ids.length);
    };
  });
  await go(page, '#/session/mixed');
  check(await page.locator('.session-bar').count() === 1, '3: сессия открылась');
  const total = await page.evaluate(() => { const m = /из (\d+)/.exec(document.querySelector('.session-count').textContent); return m ? +m[1] : 0; });
  check(total >= 2, '3: в сессии ≥ 2 заданий (' + total + ')');
  let skipped = 0, solved = 0;
  for (let i = 0; i < total; i++) {
    const info3 = await page.evaluate(() => {
      const h = document.querySelector('.session-body h1'); const t = App.tasks.all().find((x) => x.title === (h && h.textContent));
      if (!t) return null;
      const e = t.kind === 'predict' ? App.checker.expectedValue(t) : null;
      return { kind: t.kind, answer: t.answer, value: e && !e.error ? e.value : undefined };
    });
    if ((solved > 0 || i > 0) && info3) {
      let filled = false;
      if (info3.kind === 'choice' || info3.kind === 'multi') {
        for (const a of [].concat(info3.answer)) await page.locator(`.session-body input[value="${a}"]`).check();
        filled = true;
      } else if (info3.kind === 'predict' && (typeof info3.value === 'number' || typeof info3.value === 'string')) {
        await page.locator('.session-body .task-input').fill(String(info3.value)); filled = true;
      }
      if (filled) {
        await page.locator('.session-body .btn-check').click();
        if (await page.locator('.session-body .task-result.is-ok').count()) {
          solved++;
          const nx = page.locator('.session-body').getByRole('button', { name: /Дальше|Итог|Завершить/ });
          if (await nx.count()) await nx.first().click(); else await page.locator('.session-skip').click();
          continue;
        }
      }
    }
    await page.locator('.session-skip').click(); skipped++;
  }
  check(await page.locator('.session-summary').count() === 1, '3: показан итог сессии');
  const sum = await page.locator('.session-summary .doc-summary').innerText();
  check(new RegExp('Решено в сессии: ' + solved + ' из ' + total).test(sum), '3: итог «решено ' + solved + ' из ' + total + '»: ' + sum);
  check(await page.locator('.session-result').count() === total, '3: в итоге строка на каждое задание');
  check(solved >= 1, '3: хотя бы одно задание решено в сессии (' + solved + ')');
  await page.context().close();

  // (5) v1-данные до загрузки
  const ctx5 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx5.addInitScript((v1) => { if (!localStorage.getItem('xl.progress')) localStorage.setItem('xl.progress', JSON.stringify(v1)); }, V1);
  page = await ctx5.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await go(page, '#/practice');
  const v1 = await page.evaluate(() => ({ a: App.progress.isSolved('m0-t01'), b: App.progress.isSolved('m0-t03'), v: App.progress.isViewed('l00-interface'),
    att: App.progress.attempts('m0-t01'), h: App.progress.hintsUsed('m0-t01'), pts: App.progress.totalPoints(), i: App.progress.solvedInfo('m0-t01'), ver: JSON.parse(localStorage.getItem('xl.progress')).v }));
  check(v1.a && v1.b && v1.v, '5: решённое и пройденные уроки на месте');
  check(v1.att === 1 && v1.h === 1, '5: попытки и подсказки на месте');
  check(v1.i && v1.i.base === 10 && v1.i.points === 8 && v1.pts === 18, '5: очки пересчитаны по правилам (' + JSON.stringify(v1.i) + ', всего ' + v1.pts + ')');
  check(v1.ver === 2, '5: прогресс мигрирован до v2');
  check(await page.locator('.task-row[href="#/practice/m0-t01"].is-solved').count() === 1, '5: список отмечает решённое');
  await page.reload(); await page.waitForSelector('body.ready');
  check(await page.evaluate(() => App.progress.solvedCount()) === 2, '5: после перезагрузки решённых 2');

  await browser.close();
  if (errors.length) fail.push('ошибки консоли: ' + errors.join('; '));
  if (fail.length) { console.error(fail.map((f) => '✗ ' + f).join('\n')); process.exit(1); }
  console.log('ok, очки, повторение, закладки, сессия, экспорт/импорт и v1 работают из file://');
})().catch((e) => { console.error(e.message); process.exit(1); });
