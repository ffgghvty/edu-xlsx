// Юнит-тесты прогресса (practice/progress.js): решено/пройдено, черновики, очки и ранги, серия, повторение,
// цель, закладки, смешанная тренировка, рекомендация, миграция v1 → v2, экспорт/импорт.
const assert = require('assert');
const { load, run, same, DATA } = require('./_harness.cjs');
const FILES = DATA.concat(['js/practice/progress.js']);
const tests = [];
const test = (n, f) => tests.push([n, f]);
const withTask = (App) => { App.tasks.add({ id: 't1', title: 'Один', level: 1, hints: ['a', 'b', 'c', 'd'] }); App.tasks.add({ id: 't2', title: 'Два', level: 2 }); App.tasks.add({ id: 't3', title: 'Три', level: 3 }); };
const at = (P, y, m, d) => P._setClock(() => new Date(y, m - 1, d, 12));

/* ---------- База (этап 1) ---------- */
test('markSolved: первое решение first=true, повторно first=false; счётчик только по известным заданиям', () => {
  const { App, saved } = load(FILES);
  withTask(App);
  const P = App.progress;
  at(P, 2026, 11, 10);
  assert.strictEqual(P.markSolved('t1').first, true);
  assert.strictEqual(P.markSolved('t1').first, false);
  assert.strictEqual(P.isSolved('t1'), true);
  assert.strictEqual(P.isSolved('t2'), false);
  P.markSolved('ghost');
  assert.strictEqual(P.solvedCount(), 1, 'неизвестный id хранится, но не считается');
  assert.strictEqual(saved('progress').solved.t1.at, '2026-11-10');
  assert.strictEqual(saved('progress').v, 2);
});
test('markViewed / unmarkViewed: уроки', () => {
  const { App } = load(FILES);
  const P = App.progress;
  assert.strictEqual(P.viewedCount(), 0);
  assert.strictEqual(P.markViewed('l00-interface'), true);
  assert.strictEqual(P.markViewed('l00-interface'), false);
  assert.strictEqual(P.isViewed('l00-interface'), true);
  assert.strictEqual(P.viewedCount(), 1);
  assert.strictEqual(P.unmarkViewed('l00-interface'), true);
  assert.strictEqual(P.isViewed('l00-interface'), false);
  P.markViewed('l00-interface');
  assert.strictEqual(P.activityRange()[364].lessons, 1, 'повторная отметка урока активность не добавляет');
});
test('событие progress уходит в шину при изменении', () => {
  const { App } = load(FILES);
  let n = 0;
  App.util.bus.on('progress', () => n++);
  App.progress.markViewed('l00-first-formula');
  App.progress.markViewed('l00-first-formula');
  assert.strictEqual(n, 1);
  App.progress.toggleBookmark('l00-first-formula');
  App.progress.setGoal({ perDay: 3 });
  assert.strictEqual(n, 3);
});
test('попытки, подсказки, эталон; решение учитывает попытки', () => {
  const { App } = load(FILES);
  withTask(App);
  const P = App.progress;
  P.recordAttempt('t1'); P.recordAttempt('t1');
  P.openHint('t1');
  assert.strictEqual(P.attempts('t1'), 2);
  assert.strictEqual(P.hintsUsed('t1'), 1);
  assert.strictEqual(P.status('t1'), 'started');
  P.reveal('t1');
  assert.strictEqual(P.isRevealed('t1'), true);
  P.markSolved('t1');
  assert.strictEqual(P.snapshot().solved.t1.attempts, 3);
  assert.strictEqual(P.status('t1'), 'solved');
});
test('черновики и заметки: ключи xl.drafts / xl.notes, лимиты, пустое удаляет, reset их не трогает', () => {
  const { App, saved } = load(FILES);
  const P = App.progress;
  P.setDraft('t1', '=SUM(A1:A3)');
  same(assert, saved('drafts'), { t1: '=SUM(A1:A3)' });
  P.setDraft('t1', 'x'.repeat(25000));
  assert.strictEqual(P.getDraft('t1').length, 20000);
  P.setNote('t1', 'заметка');
  P.toggleBookmark('m4-t01');
  P.setGoal({ perDay: 2 });
  P.markSolved('t1');
  P.reset();
  assert.strictEqual(P.isSolved('t1'), false);
  assert.strictEqual(P.getNote('t1'), 'заметка');
  assert.strictEqual(P.getDraft('t1').length, 20000);
  assert.ok(P.isBookmarked('m4-t01') && P.goal(), 'закладки и цель переживают reset');
  P.clearDraft('t1');
  assert.strictEqual(saved('drafts'), null);
  P.setNote('t1', '   ');
  assert.strictEqual(P.getNote('t1'), '');
});
test('испорченный формат не роняет: мусор отбрасывается, битая запись решённого остаётся решённой', () => {
  const { App } = load(FILES, { progress: { v: 2, solved: { a: 5, b: { at: 'вчера', attempts: -3, points: 'x' }, c: null }, viewed: [1], attempts: { a: 'x', b: '4' }, hintsUsed: 7, revealed: { z: 1, y: 0 },
    review: { a: { step: 9, due: '2026-01-01' }, b: { step: 2, due: '2026-01-01', kind: '??' } }, activity: { 'плохо': 1, '2026-01-01': { tasks: 2 } }, bestRank: 99 } });
  const P = App.progress;
  assert.strictEqual(P.isSolved('a'), true);
  assert.strictEqual(P.isSolved('c'), false);
  same(assert, P.snapshot().solved.b, { at: null, attempts: 1 });
  assert.strictEqual(P.attempts('b'), 4);
  assert.strictEqual(P.isRevealed('z'), true);
  assert.strictEqual(P.isRevealed('y'), false);
  same(assert, P.snapshot().review, { b: { step: 2, due: '2026-01-01', kind: 'hints' } });
  same(assert, P.snapshot().activity, { '2026-01-01': { tasks: 2, lessons: 0 } });
  assert.strictEqual(P.snapshot().bestRank, P.RANKS.length - 1);
});
test('id вроде constructor / __proto__ не ломают прогресс', () => {
  const { App } = load(FILES);
  const P = App.progress;
  assert.strictEqual(P.isSolved('constructor'), false);
  assert.strictEqual(P.attempts('toString'), 0);
  assert.strictEqual(P.isViewed('__proto__'), false);
  assert.strictEqual(P.getDraft('constructor'), '');
  assert.strictEqual(P.isBookmarked('constructor'), false);
  assert.strictEqual(P.reviewInfo('constructor'), null);
});
test('версия: данные из более новой версии не понижаются', () => {
  const { App } = load(FILES, { progress: { v: 9, solved: { a: {} } } });
  assert.strictEqual(App.progress.snapshot().v, 9);
  assert.strictEqual(App.progress.VERSION, 2);
  assert.strictEqual(typeof App.progress._migrations[2], 'function');
});

/* ---------- Очки и ранги ---------- */
test('очки: база по уровню 10/20/40, −25 % за подсказку, не меньше четверти, эталон — 0', () => {
  const { App } = load(FILES);
  withTask(App);
  const P = App.progress;
  assert.strictEqual(P.scorePoints(40, 0, false), 40);
  assert.strictEqual(P.scorePoints(40, 1, false), 30);
  assert.strictEqual(P.scorePoints(40, 2, false), 20);
  assert.strictEqual(P.scorePoints(40, 3, false), 10);
  assert.strictEqual(P.scorePoints(40, 9, false), 10, 'не меньше четверти');
  assert.strictEqual(P.scorePoints(40, 0, true), 0);
  assert.strictEqual(P.potentialPoints('t3'), 40);
  P.openHint('t3');
  assert.strictEqual(P.potentialPoints('t3'), 30);
  const r = P.markSolved('t3');
  assert.strictEqual(r.points, 30); assert.strictEqual(r.base, 40); assert.strictEqual(r.reason, '−25% за подсказку');
  assert.strictEqual(P.pointsLabel(r), '+30 (−25% за подсказку)');
  P.openHint('t3'); P.reveal('t3');
  assert.strictEqual(P.potentialPoints('t3'), 30, 'после решения очки зафиксированы');
  assert.strictEqual(P.markSolved('t2').points, 20);
  P.reveal('t1');
  const r1 = P.markSolved('t1');
  assert.strictEqual(r1.points, 0); assert.strictEqual(r1.reason, 'открыто эталонное решение'); assert.strictEqual(r1.countsForStreak, false);
  assert.strictEqual(P.totalPoints(), 50);
});
test('подсказки сверх числа подсказок задания не штрафуют; task.points переопределяет базу', () => {
  const { App } = load(FILES);
  App.tasks.add({ id: 'h2', title: 'x', level: 1, hints: ['a'] });
  App.tasks.add({ id: 'p', title: 'y', level: 1, points: 15 });
  const P = App.progress;
  P.openHint('h2'); P.openHint('h2'); P.openHint('h2');
  assert.strictEqual(P.markSolved('h2').points, 8); // 10 × 0.75 = 7.5 → 8
  assert.strictEqual(P.markSolved({ id: 'p' }).points, 15);
});
test('ранги: от «Новичок» до «Гуру Excel», нужны и очки, и сложные задания; ранг не опускается', () => {
  const { App } = load(FILES);
  const P = App.progress;
  assert.strictEqual(P.RANKS[0].title, 'Новичок');
  assert.strictEqual(P.RANKS[P.RANKS.length - 1].title, 'Гуру Excel');
  assert.ok(P.RANKS.length >= 6 && P.RANKS.length <= 7);
  assert.strictEqual(P.rankFor({ points: 0, hard: 0 }).title, 'Новичок');
  assert.strictEqual(P.rankFor({ points: 50, hard: 0 }).title, 'Ученик');
  assert.strictEqual(P.rankFor({ points: 399, hard: 9 }).title, 'Пользователь');
  const r = P.rankFor({ points: 1000, hard: 1 });
  assert.strictEqual(r.title, 'Пользователь', 'без сложных выше не подняться');
  assert.strictEqual(r.needText, 'ещё 1 сложное задание');
  assert.strictEqual(P.rankFor({ points: 9999, hard: 99 }).title, 'Гуру Excel');
  assert.strictEqual(P.rankFor({ points: 9999, hard: 99 }).next, null);
  const kept = P.rankFor({ points: 0, hard: 0 }, 2);
  assert.strictEqual(kept.title, 'Пользователь'); assert.strictEqual(kept.kept, true);
  // реальные задания: 5 лёгких = 50 очков → «Ученик»
  App.tasks.all().filter((t) => t.level === 1).slice(0, 5).forEach((t) => P.markSolved(t.id));
  assert.strictEqual(P.rank().title, 'Ученик');
  assert.strictEqual(P.snapshot().bestRank, 1);
});

/* ---------- Активность и серия ---------- */
test('серия дней: решения и уроки, сгорает только после пропущенного дня; лучшая серия', () => {
  const { App } = load(FILES);
  withTask(App);
  App.tasks.add({ id: 't4', title: 'x', level: 1 }); App.tasks.add({ id: 't5', title: 'x', level: 1 });
  const P = App.progress;
  at(P, 2026, 3, 1); P.markSolved('t1');
  at(P, 2026, 3, 2); P.markViewed('l00-interface');
  at(P, 2026, 3, 3); P.markSolved('t2');
  same(assert, P.streak(), { current: 3, best: 3, activeToday: true });
  at(P, 2026, 3, 4);
  assert.strictEqual(P.streak().current, 3, 'сегодня ещё не решали — серия не сгорела');
  at(P, 2026, 3, 6);
  assert.strictEqual(P.streak().current, 0);
  P.markSolved('t3');
  same(assert, P.streak(), { current: 1, best: 3, activeToday: true });
  P.markSolved('t3');
  assert.strictEqual(P.activityRange('2026-03-06', '2026-03-06')[0].tasks, 1, 'повторная сдача решённого не считается');
  P.reveal('t4'); P.markSolved('t4');
  at(P, 2026, 3, 7); P.reveal('t5'); P.markSolved('t5');
  assert.strictEqual(P.streak().activeToday, false, 'решение после эталона день не засчитывает');
  const range = P.activityRange('2026-03-01', '2026-03-07');
  assert.strictEqual(range.length, 7);
  same(assert, range[0], { day: '2026-03-01', active: true, tasks: 1, lessons: 0, solved: 1, points: 10 });
  same(assert, range[1], { day: '2026-03-02', active: true, tasks: 0, lessons: 1, solved: 0, points: 0 });
  assert.strictEqual(range[5].solved, 2);
  assert.strictEqual(P.activity(3).length, 3);
  assert.strictEqual(P.activityRange('2020-01-01', '2026-03-07').length, 1000, 'не больше 1000 дней');
});
test('solvedList: новые сначала, только известные задания', () => {
  const { App } = load(FILES);
  withTask(App);
  const P = App.progress;
  at(P, 2026, 3, 1); P.markSolved('t1');
  at(P, 2026, 3, 2); P.markSolved('t2'); P.markSolved('ghost');
  same(assert, P.solvedList().map((x) => x.id), ['t2', 't1']);
});

/* ---------- Повторение ---------- */
test('повторение: трудное решение → очередь через 1 день, шаги 1 → 3 → 7, после шага 3 — снято', () => {
  const { App } = load(FILES);
  withTask(App);
  const P = App.progress;
  at(P, 2026, 5, 1);
  P.markSolved('t2');
  assert.strictEqual(P.reviewInfo('t2'), null, 'лёгкое решение в повторение не идёт');
  P.openHint('t1');
  const r = P.markSolved('t1');
  same(assert, r.review, { step: 0, done: false, nextStep: 1, due: '2026-05-02', added: true, reason: 'открывали подсказки' });
  assert.strictEqual(P.reviewQueue().length, 0);
  assert.strictEqual(P.reviewUpcoming().length, 1);
  at(P, 2026, 5, 2);
  assert.strictEqual(P.reviewCount(), 1);
  same(assert, P.reviewQueue()[0], { id: 't1', due: '2026-05-02', step: 1, kind: 'hints', reason: 'открывали подсказки' });
  const s1 = P.markSolved('t1');
  assert.strictEqual(s1.points, 0); assert.strictEqual(s1.countsForStreak, true);
  same(assert, s1.review, { step: 1, done: false, nextStep: 2, due: '2026-05-05' });
  assert.strictEqual(P.activityRange('2026-05-02', '2026-05-02')[0].tasks, 1, 'шаг повторения засчитывает день');
  P.markSolved('t1');
  assert.strictEqual(P.reviewInfo('t1').step, 2, 'досрочное решение шаг не двигает');
  at(P, 2026, 5, 5); assert.strictEqual(P.markSolved('t1').review.due, '2026-05-12');
  at(P, 2026, 5, 12); assert.strictEqual(P.markSolved('t1').review.done, true);
  assert.strictEqual(P.reviewInfo('t1'), null);
});
test('повторение: эталон и ≥ 3 неудачных попыток; неудача в срок → шаг 1, завтра', () => {
  const { App } = load(FILES);
  withTask(App);
  const P = App.progress;
  at(P, 2026, 5, 1);
  P.recordAttempt('t2'); P.recordAttempt('t2');
  P.markSolved('t2');
  assert.strictEqual(P.reviewInfo('t2'), null, '2 неудачи — ещё не трудно');
  P.recordAttempt('t3'); P.recordAttempt('t3'); P.recordAttempt('t3');
  P.markSolved('t3');
  assert.strictEqual(P.reviewInfo('t3').kind, 'attempts');
  P.reveal('t1'); P.markSolved('t1');
  assert.strictEqual(P.reviewInfo('t1').kind, 'revealed');
  P.recordAttempt('t3');
  assert.strictEqual(P.reviewInfo('t3').due, '2026-05-02', 'неудача до срока не сбрасывает');
  at(P, 2026, 5, 2); P.markSolved('t3');
  at(P, 2026, 5, 5); P.recordAttempt('t3');
  same(assert, P.reviewInfo('t3'), { step: 1, due: '2026-05-06', kind: 'attempts', reason: '3 и больше неудачных попыток', isDue: false });
});

/* ---------- Цель ---------- */
test('цель xl.goal: заданий в день / неделю (с понедельника), мусор — нет цели', () => {
  const { App, saved } = load(FILES);
  withTask(App);
  const P = App.progress;
  at(P, 2026, 6, 1); // понедельник
  assert.strictEqual(P.setGoal({ perDay: 0 }), null);
  assert.strictEqual(P.setGoal({ perDay: 1.5 }), null);
  assert.strictEqual(P.setGoal({ perDay: 'x' }), null);
  same(assert, P.setGoal({ perDay: '2', perWeek: 5 }), { perDay: 2, perWeek: 5, createdAt: '2026-06-01' });
  same(assert, saved('goal'), { perDay: 2, perWeek: 5, createdAt: '2026-06-01' });
  at(P, 2026, 5, 31); P.markSolved('t3'); // воскресенье — прошлая неделя
  at(P, 2026, 6, 1); P.markSolved('t1');
  at(P, 2026, 6, 3); P.markSolved('t2');
  const g = P.goalProgress();
  same(assert, g.items.map((x) => [x.key, x.have, x.need, x.pct, x.done]), [['perDay', 1, 2, 50, false], ['perWeek', 2, 5, 40, false]]);
  assert.strictEqual(g.done, false);
  P.clearGoal();
  assert.strictEqual(P.goal(), null); assert.strictEqual(P.goalProgress(), null);
});

/* ---------- Закладки ---------- */
test('закладки xl.bookmarks: { id: день }, toggle, только известные id (уроки, статьи, задания)', () => {
  const { App, saved } = load(FILES);
  const P = App.progress;
  at(P, 2026, 7, 1);
  const ref = App.reference.all()[0].id;
  assert.strictEqual(P.toggleBookmark('l00-interface'), true);
  assert.strictEqual(P.toggleBookmark('m4-t01'), true);
  assert.strictEqual(P.toggleBookmark(ref), true);
  assert.strictEqual(P.toggleBookmark('ghost'), true);
  same(assert, saved('bookmarks'), { 'l00-interface': '2026-07-01', 'm4-t01': '2026-07-01', [ref]: '2026-07-01', ghost: '2026-07-01' });
  same(assert, P.bookmarks(), ['l00-interface', 'm4-t01', ref]);
  assert.strictEqual(P.bookmarkType('m4-t01'), 'task'); assert.strictEqual(P.bookmarkType('l00-interface'), 'lesson'); assert.strictEqual(P.bookmarkType(ref), 'reference');
  assert.strictEqual(P.isBookmarked('m4-t01'), true);
  assert.strictEqual(P.toggleBookmark('m4-t01'), false);
  assert.strictEqual(P.isBookmarked('m4-t01'), false);
});

/* ---------- Смешанная тренировка, рекомендация ---------- */
test('mixed: детерминировано по seed, без excel-заданий, фильтр модулей, решённые тоже входят', () => {
  const { App } = load(FILES);
  const P = App.progress;
  const a = P.mixed({ count: 10, seed: 's1' });
  assert.strictEqual(a.length, 10);
  same(assert, P.mixed({ count: 10, seed: 's1' }), a);
  assert.notDeepStrictEqual(P.mixed({ count: 10, seed: 's2' }), a);
  const all = P.mixed({ count: 1000, seed: 'x' });
  assert.ok(all.every((id) => ['formula', 'predict', 'choice', 'multi'].includes(App.tasks.get(id).kind)));
  assert.ok(!all.some((id) => App.tasks.get(id).kind === 'excel'));
  assert.strictEqual(new Set(all).size, all.length);
  const m4 = P.mixed({ modules: [4], count: 1000, seed: 'x' });
  assert.ok(m4.length > 3 && m4.every((id) => App.tasks.get(id).module === 4));
  same(assert, P.mixed({ modules: ['m04-logic-unknown'], count: 5 }), []);
  P.markSolved(m4[0]);
  assert.ok(P.mixed({ modules: [4], count: 1000, seed: 'x' }).includes(m4[0]));
  same(assert, [...P.seededShuffle([1, 2, 3, 4, 5], 'a')].sort(), [1, 2, 3, 4, 5]);
});
test('recommend: следующий непройденный урок, затем нерешённые задания к нему, потом дальше по курсу', () => {
  const { App } = load(FILES);
  const P = App.progress;
  const m0 = App.course.modules()[0];
  const l0 = m0.lessons[0];
  let r = P.recommend();
  assert.strictEqual(r.type, 'lesson'); assert.strictEqual(r.id, l0.id); assert.strictEqual(r.moduleId, m0.id);
  P.markViewed(l0.id);
  const t0 = App.tasks.all().filter((t) => t.module === m0.number && t.lesson === l0.id);
  r = P.recommend();
  if (t0.length) { assert.strictEqual(r.type, 'task'); assert.strictEqual(r.id, t0[0].id); t0.forEach((t) => P.markSolved(t.id)); r = P.recommend(); }
  assert.strictEqual(r.type, 'lesson'); assert.strictEqual(r.id, m0.lessons[1].id);
  App.course.all().forEach((l) => P.markViewed(l.id));
  App.tasks.all().forEach((t) => P.markSolved(t.id));
  assert.strictEqual(P.recommend(), null);
});

/* ---------- Миграция v1 → v2 ---------- */
// Снимок настоящего xl.progress v1 (формат этапов 1–6): решено/пройдено/попытки/подсказки/эталон.
const V1 = {
  v: 1,
  solved: { 'm4-t01': { at: '2026-11-20', attempts: 1 }, 'm4-t02': { at: '2026-11-20', attempts: 3 }, 'm2-t09': { at: '2026-11-21', attempts: 2 }, 'm4-t06': { at: '2026-11-22', attempts: 1 }, 'old-removed': { at: '2026-11-01', attempts: 1 } },
  viewed: { 'l00-interface': '2026-11-19', 'l04-if': '2026-11-20', 'l00-save': null },
  attempts: { 'm4-t02': 2, 'm2-t09': 1, 'm4-t11': 4 },
  hintsUsed: { 'm4-t02': 1, 'm2-t09': 2, 'm4-t11': 1 },
  revealed: { 'm4-t06': true, 'm4-t11': true }
};
test('миграция v1 → v2: всё старое сохраняется, очки по правилам, активность из дат, повторение пустое', () => {
  const { App, saved } = load(FILES, { progress: V1, drafts: { 'm4-t11': '{"C2":"=IF("}' }, notes: { 'm4-t01': 'заметка' } });
  const P = App.progress;
  const st = P.snapshot();
  assert.strictEqual(st.v, 2);
  assert.strictEqual(saved('progress').v, 2, 'мигрированное состояние сохранено');
  ['m4-t01', 'm4-t02', 'm2-t09', 'm4-t06', 'old-removed'].forEach((id) => assert.ok(P.isSolved(id), id));
  same(assert, st.viewed, V1.viewed);
  same(assert, st.attempts, V1.attempts);
  same(assert, st.hintsUsed, V1.hintsUsed);
  same(assert, st.revealed, V1.revealed);
  same(assert, st.solved['m4-t01'], { at: '2026-11-20', attempts: 1, points: 10, base: 10, hints: 0, revealed: false });
  same(assert, st.solved['m4-t02'], { at: '2026-11-20', attempts: 3, points: 8, base: 10, hints: 1, revealed: false });
  same(assert, st.solved['m2-t09'], { at: '2026-11-21', attempts: 2, points: 20, base: 40, hints: 2, revealed: false });
  same(assert, st.solved['m4-t06'], { at: '2026-11-22', attempts: 1, points: 0, base: 40, hints: 0, revealed: true });
  same(assert, st.activity, { '2026-11-01': { tasks: 1, lessons: 0 }, '2026-11-19': { tasks: 0, lessons: 1 }, '2026-11-20': { tasks: 2, lessons: 1 }, '2026-11-21': { tasks: 1, lessons: 0 } });
  same(assert, st.review, {});
  assert.strictEqual(P.totalPoints(), 38, 'удалённое задание не считается');
  assert.strictEqual(P.getDraft('m4-t11'), '{"C2":"=IF("}');
  assert.strictEqual(P.getNote('m4-t01'), 'заметка');
  assert.strictEqual(P.isRevealed('m4-t11'), true);
  assert.strictEqual(P.attempts('m4-t11'), 4);
  // после миграции всё работает: нерешённое с эталоном → 0 очков и в повторение
  at(P, 2026, 11, 28);
  const r = P.markSolved('m4-t11');
  assert.strictEqual(r.points, 0); assert.strictEqual(r.review.reason, 'смотрели эталон');
});
test('migrate1to2 — чистая функция: вход не меняется, результат зависит только от данных и реестра', () => {
  const { App } = load(FILES);
  const raw = JSON.parse(JSON.stringify(V1));
  const look = (id) => App.tasks.get(id) || null;
  const a = App.progress._migrate1to2(raw, look);
  same(assert, raw, V1, 'вход не тронут');
  same(assert, App.progress._migrate1to2(raw, look), a);
  const noReg = App.progress._migrate1to2(raw, () => null);
  assert.strictEqual('points' in noReg.solved['m2-t09'], false, 'без реестра очки не записываются (досчитаются позже)');
  same(assert, App.progress._migrate1to2({ solved: { a: true } }, () => null).solved.a, { at: null, attempts: 1, hints: 0, revealed: false });
  // формат без поля v (самый ранний) — тоже v1
  const { App: B } = load(FILES, { progress: { solved: { 'm4-t01': { at: '2026-11-20', attempts: 1 } } } });
  assert.strictEqual(B.progress.snapshot().solved['m4-t01'].points, 10);
});

/* ---------- Экспорт / импорт ---------- */
function filled() {
  const env = load(FILES, { settings: { platform: 'win', junk: 1 } });
  const P = env.App.progress;
  at(P, 2026, 8, 3);
  P.openHint('m4-t02'); P.markSolved('m4-t02');
  P.markSolved('m2-t09');
  P.markViewed('l04-if');
  P.toggleBookmark('l04-if');
  P.setNote('m4-t02', 'про скидку');
  P.setDraft('m4-t11', '{"C2":"=IFNA("}');
  P.setGoal({ perWeek: 10 });
  return env;
}
test('экспорт: app, version, progress, goal, bookmarks, notes, drafts, settings (только наши ключи)', () => {
  const { App } = filled();
  const d = JSON.parse(App.progress.exportState());
  assert.strictEqual(d.app, 'edu-xlsx-trainer'); assert.strictEqual(d.version, 1);
  assert.strictEqual(d.progress.v, 2);
  assert.ok(d.progress.solved['m4-t02'] && d.progress.review['m4-t02']);
  same(assert, d.goal, { perWeek: 10, createdAt: '2026-08-03' });
  same(assert, d.bookmarks, { 'l04-if': '2026-08-03' });
  same(assert, d.notes, { 'm4-t02': 'про скидку' });
  same(assert, d.drafts, { 'm4-t11': '{"C2":"=IFNA("}' });
  same(assert, d.settings, { platform: 'win' });
  assert.strictEqual(App.progress.exportFileName(), 'edu-xlsx-progress-2026-08-03.json');
});
test('экспорт → импорт на чистом профиле (merge) восстанавливает решённое, закладки, заметки, цель, черновики', () => {
  const json = filled().App.progress.exportState();
  const { App, saved } = load(FILES);
  const P = App.progress;
  let n = 0; App.util.bus.on('progress', () => n++);
  const dry = P.importState(json, { dryRun: true });
  assert.ok(dry.ok && dry.dryRun); assert.strictEqual(P.isSolved('m4-t02'), false, 'dryRun ничего не меняет');
  assert.strictEqual(dry.summary.solvedAfter, 2);
  assert.ok(/Добавится: \+2 решённых задания, \+48 очков, \+1 закладка, 1 заметка, цель\./.test(dry.summary.text), dry.summary.text);
  const r = P.importState(json);
  assert.ok(r.ok); assert.strictEqual(n, 1);
  assert.ok(P.isSolved('m4-t02') && P.isSolved('m2-t09') && P.isViewed('l04-if'));
  assert.strictEqual(P.totalPoints(), 48);
  assert.strictEqual(P.reviewInfo('m4-t02').step, 1);
  same(assert, P.bookmarks(), ['l04-if']);
  assert.strictEqual(P.getNote('m4-t02'), 'про скидку');
  assert.strictEqual(P.getDraft('m4-t11'), '{"C2":"=IFNA("}');
  same(assert, P.goal(), { perWeek: 10, createdAt: '2026-08-03' });
  same(assert, saved('settings'), { platform: 'win' });
  assert.ok(P.importState(json).summary.text.startsWith('Новых данных нет'), 'повторный импорт ничего не добавляет');
});
test('импорт merge: лучший результат, ранняя дата, своё не перезаписывается, заметки склеиваются', () => {
  const json = filled().App.progress.exportState();
  const { App, saved } = load(FILES, { settings: { platform: 'mac' } });
  const P = App.progress;
  at(P, 2026, 8, 1);
  P.markSolved('m4-t02');           // здесь без подсказки — 10 очков, раньше
  at(P, 2026, 8, 10);
  P.setNote('m4-t02', 'своя заметка');
  P.setDraft('m4-t11', 'мой черновик');
  P.setGoal({ perDay: 1 });
  P.toggleBookmark('m4-t01');
  P.importState(json, { mode: 'merge' });
  same(assert, P.solvedInfo('m4-t02'), { at: '2026-08-01', attempts: 1, points: 10, base: 10, hints: 0, revealed: false });
  assert.strictEqual(P.getNote('m4-t02'), 'своя заметка\n\nпро скидку');
  assert.strictEqual(P.getDraft('m4-t11'), 'мой черновик');
  assert.strictEqual(P.goal().perDay, 1);
  same(assert, saved('settings'), { platform: 'mac' });
  same(assert, P.bookmarks(), ['m4-t01', 'l04-if']);
  assert.ok(P.snapshot().activity['2026-08-01'] && P.snapshot().activity['2026-08-03']);
});
test('импорт replace: всё из файла, своё прогресс-состояние заменяется', () => {
  const json = filled().App.progress.exportState();
  const { App, saved } = load(FILES, { settings: { platform: 'mac', other: 1 } });
  const P = App.progress;
  P.markSolved('m4-t01');
  P.setNote('m4-t01', 'уйдёт');
  P.toggleBookmark('m4-t01');
  P.setGoal({ perDay: 1 });
  const r = P.importState(json, { mode: 'replace' });
  assert.ok(r.ok); assert.strictEqual(r.summary.mode, 'replace');
  assert.strictEqual(P.isSolved('m4-t01'), false);
  assert.ok(P.isSolved('m4-t02'));
  assert.strictEqual(P.getNote('m4-t01'), '');
  same(assert, P.bookmarks(), ['l04-if']);
  same(assert, P.goal(), { perWeek: 10, createdAt: '2026-08-03' });
  same(assert, saved('settings'), { platform: 'win', other: 1 });
});
test('импорт: битый / чужой / слишком большой / более новой версии файл — понятная ошибка, ничего не меняется', () => {
  const { App } = load(FILES);
  const P = App.progress;
  P.markSolved('m4-t01');
  const before = JSON.stringify(P.snapshot());
  const bad = [
    ['{не json', /не JSON/],
    ['[1,2]', /не похож/],
    [JSON.stringify({ app: 'sql-library', version: 1, practice: {} }), /не edu.xlsx/],
    [JSON.stringify({ app: 'excel-library', version: 2, progress: {} }), /более новой версией/],
    [JSON.stringify({ app: 'excel-library', version: 1 }), /нет данных о прогрессе/],
    ['"' + 'x'.repeat(5 * 1024 * 1024 + 1) + '"', /больше 5 МБ/]
  ];
  bad.forEach(([s, re]) => { const r = P.importState(s); assert.strictEqual(r.ok, false); assert.ok(re.test(r.error), r.error); });
  assert.strictEqual(JSON.stringify(P.snapshot()), before);
  // мусор внутри правильного файла отбрасывается, не роняет
  const r = P.importState(JSON.stringify({ app: 'excel-library', version: 1, progress: { solved: 7, review: 'x' }, bookmarks: [1], notes: { a: 5 }, drafts: null, settings: { platform: 'linux' }, goal: { perDay: -1 } }));
  assert.ok(r.ok);
  assert.ok(P.isSolved('m4-t01'));
});
/* ---------- Ревью P1: защита от накрутки и потерь ---------- */
const exportWith = (progress, extra) => JSON.stringify(Object.assign({ app: 'excel-library', version: 1, progress }, extra || {}));
test('импорт не верит очкам и bestRank из файла: пересчёт по правилам (merge и replace)', () => {
  const fake = { v: 2, solved: { 'm4-t01': { at: '2026-08-01', attempts: 1, points: 999999, base: 999999, hints: 0, revealed: false },
    'm4-t02': { at: '2026-08-01', attempts: 1, points: 500, hints: 1, revealed: false }, ghost: { at: '2026-08-01', points: 777 } }, bestRank: 6 };
  for (const mode of ['merge', 'replace']) {
    const { App } = load(FILES);
    const P = App.progress;
    assert.ok(P.importState(exportWith(fake), { mode }).ok);
    assert.strictEqual(P.solvedInfo('m4-t01').points, 10, mode);
    assert.strictEqual(P.solvedInfo('m4-t02').points, 8, mode);
    assert.strictEqual('points' in P.snapshot().solved.ghost, false, 'у неизвестного очки из файла сняты');
    assert.strictEqual(P.totalPoints(), 18);
    assert.strictEqual(P.rank().title, 'Новичок', mode);
    assert.strictEqual(P.snapshot().bestRank, 0, mode);
  }
});
test('импорт: прогресс более новой версии отвергается (merge и replace), v не портится', () => {
  const { App } = load(FILES);
  const P = App.progress;
  for (const mode of ['merge', 'replace']) {
    const r = P.importState(exportWith({ v: 99, solved: { 'm4-t01': {} } }), { mode });
    assert.strictEqual(r.ok, false); assert.ok(/более новой версией/.test(r.error));
  }
  assert.strictEqual(P.snapshot().v, 2);
  assert.ok(P.importState(exportWith({ v: 1, solved: { 'm4-t01': { at: '2026-08-01', attempts: 1 } } }), { mode: 'replace' }).ok);
  assert.strictEqual(P.snapshot().v, 2);
  assert.strictEqual(P.solvedInfo('m4-t01').points, 10, 'v1 в файле мигрирует');
});
test('серию не накрутить: снять/поставить отметку урока на другой день активности не даёт', () => {
  const { App, saved } = load(FILES);
  const P = App.progress;
  at(P, 2026, 9, 1); P.markViewed('l00-interface');
  at(P, 2026, 9, 2); P.unmarkViewed('l00-interface'); P.markViewed('l00-interface');
  at(P, 2026, 9, 3); P.unmarkViewed('l00-interface'); P.markViewed('l00-interface');
  same(assert, Object.keys(P.snapshot().activity), ['2026-09-01']);
  assert.strictEqual(P.streak().current, 0);
  assert.strictEqual(saved('progress').lessonsEver['l00-interface'], true);
  // «когда-либо пройденные» переживают снятие отметки и перезагрузку
  P.unmarkViewed('l00-interface'); P._reload(); P.markViewed('l00-interface');
  same(assert, Object.keys(P.snapshot().activity), ['2026-09-01']);
});
test('миграция с неизвестным заданием: очки не теряются, досчитываются, когда задание известно', () => {
  const v1 = { v: 1, solved: { 'later-task': { at: '2026-11-20', attempts: 1 } }, hintsUsed: { 'later-task': 1 } };
  const { App, saved } = load(FILES, { progress: v1 });
  const P = App.progress;
  assert.strictEqual('points' in saved('progress').solved['later-task'], false, 'нули не записаны');
  assert.strictEqual(P.totalPoints(), 0);
  App.tasks.add({ id: 'later-task', title: 'Позже', level: 2 });
  assert.strictEqual(P.totalPoints(), 15, 'лениво при чтении: 20 × 0.75');
  assert.strictEqual(P.solvedInfo('later-task').points, 15);
  assert.strictEqual(P.potentialPoints('later-task'), 15);
  assert.strictEqual(P.solvedList()[0].points, 15);
  P._reload();
  same(assert, saved('progress').solved['later-task'], { at: '2026-11-20', attempts: 1, points: 15, base: 20, hints: 1, revealed: false }, 'при загрузке с известным заданием — записано');
});
test('импорт: переполнение хранилища → откат всех ключей и ok:false', () => {
  const json = filled().App.progress.exportState();
  const { App, ctx, saved } = load(FILES, { notes: { a: 'моя' } });
  const P = App.progress;
  P.markSolved('m4-t01');
  const before = { progress: saved('progress'), notes: saved('notes'), bookmarks: saved('bookmarks'), goal: saved('goal') };
  const set = ctx.localStorage.setItem.bind(ctx.localStorage);
  ctx.localStorage.setItem = (k, v) => { if (k === 'xl.drafts') throw new Error('QuotaExceededError'); set(k, v); };
  const r = P.importState(json);
  assert.strictEqual(r.ok, false); assert.ok(/не хватает места/.test(r.error), r.error);
  same(assert, { progress: saved('progress'), notes: saved('notes'), bookmarks: saved('bookmarks'), goal: saved('goal') }, before);
  assert.strictEqual(P.isSolved('m4-t02'), false);
  assert.strictEqual(P.getNote('m4-t02'), '');
  assert.strictEqual(P.goal(), null);
  ctx.localStorage.setItem = set;
  assert.ok(P.importState(json).ok, 'после освобождения места импорт проходит');
});
test('files.js: мост и запасной путь браузера (FilesBridge для тестов)', async () => {
  const { App, ctx } = load(FILES.concat(['js/core/files.js']));
  assert.strictEqual(App.files.native, false);
  assert.strictEqual(App.files.MAX_BYTES, 5 * 1024 * 1024);
  const sent = [];
  ctx.FilesBridge = async (m) => { sent.push(m); return m.op === 'save' ? { ok: true, path: '/x.json' } : { ok: true, text: '{}', name: 'a.json' }; };
  assert.strictEqual(App.files.native, true);
  same(assert, await App.files.saveText('a/b.json', 'T'), { ok: true, path: '/x.json' });
  assert.strictEqual(sent[0].name, 'a-b.json');
  same(assert, await App.files.openText(), { ok: true, text: '{}', name: 'a.json' });
  ctx.FilesBridge = async () => ({ ok: false, error: 'cancelled' });
  same(assert, await App.files.openText(), { ok: false, cancelled: true });
  ctx.FilesBridge = async () => ({ ok: true, text: 'x'.repeat(5 * 1024 * 1024 + 1) });
  assert.ok(/5 МБ/.test((await App.files.openText()).error));
});
run('unit-progress', tests);
