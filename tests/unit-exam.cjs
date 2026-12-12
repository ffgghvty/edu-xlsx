// Юнит-тесты режима экзамена: выбор вопросов, подсчёт балла, история xl.exams, экспорт/импорт.
const assert = require('assert');
const { load, run, same, DATA } = require('./_harness.cjs');
const FILES = DATA.filter((f) => !/17-exam/.test(f)).concat(['js/practice/progress.js', 'js/practice/checker.js', 'js/views/exam.js']);
const test = (n, f) => tests.push([n, f]);
const tests = [];
const fixture = (App, n200, n201) => {
  const mk = (exam, i, domain) => ({ id: `fx${exam.slice(3)}-q${i}`, title: 'Q' + i, level: 1, kind: 'choice', prompt: 'Вопрос', options: ['a', 'b'], answer: 0, exam, domain, module: 17, lesson: 'l17-mo200', explain: 'Потому что.' });
  for (let i = 1; i <= n200; i++) App.tasks.add(mk('MO-200', i, i % 2 ? 'Домен А' : 'Домен Б'));
  for (let i = 1; i <= n201; i++) App.tasks.add(mk('MO-201', i, 'Домен В'));
};
const rec = (o) => Object.assign({ id: 'x1', exam: 'MO-200', at: '2026-12-01T10:00:00.000Z', total: 10, correct: 7, score: 700, limit: 50, seconds: 900, domains: { 'Домен А': [3, 5], 'Домен Б': [4, 5] } }, o);

test('bank / pick: фильтр по exam, размер ограничен банком, порядок зависит от seed', () => {
  const { App } = load(FILES); fixture(App, 8, 3);
  const E = App.exam;
  assert.strictEqual(E.bank('MO-200').length, 8);
  assert.strictEqual(E.bank('MO-201').length, 3);
  assert.strictEqual(E.pick('MO-200', 0, 1).length, 8);
  assert.strictEqual(E.pick('MO-200', 20, 1).length, 8);
  assert.strictEqual(E.pick('MO-200', 5, 1).length, 5);
  same(assert, E.pick('MO-200', 5, 1), E.pick('MO-200', 5, 1));
  assert.notStrictEqual(E.pick('MO-200', 8, 1).join(), E.pick('MO-200', 8, 2).join());
  assert.strictEqual(new Set(E.pick('MO-200', 8, 3)).size, 8);
  assert.strictEqual(E.pick('MO-201', 0, 1).every((id) => id.startsWith('fx201')), true);
});
test('scoreOf: балл 0–1000, проходной 700, разбивка по разделам', () => {
  const { App } = load(FILES); fixture(App, 10, 0);
  const ids = App.exam.bank('MO-200').map((t) => t.id);
  const ans = {}; ids.slice(0, 7).forEach((id) => { ans[id] = { ok: true }; }); ans[ids[8]] = { ok: false };
  const r = App.exam.scoreOf(ids, ans);
  assert.strictEqual(r.correct, 7); assert.strictEqual(r.score, 700); assert.strictEqual(r.pct, 70); assert.strictEqual(r.passed, true);
  assert.strictEqual(r.domains['Домен А'][1] + r.domains['Домен Б'][1], 10);
  assert.strictEqual(App.exam.scoreOf(ids, {}).score, 0);
  const r2 = App.exam.scoreOf(ids.slice(0, 3), { [ids[0]]: { ok: true }, [ids[1]]: { ok: true } });
  assert.strictEqual(r2.score, 667); assert.strictEqual(r2.passed, false);
  assert.strictEqual(App.exam.scoreOf([], {}).score, 0);
});
test('fmtTime', () => {
  const { App } = load(FILES);
  assert.strictEqual(App.exam.fmtTime(3000), '50:00'); assert.strictEqual(App.exam.fmtTime(59), '0:59');
  assert.strictEqual(App.exam.fmtTime(3725), '1:02:05'); assert.strictEqual(App.exam.fmtTime(-5), '0:00');
});
test('start / finish: попытка пишется в xl.exams, очки практики не начисляются', () => {
  const { App, saved } = load(FILES); fixture(App, 4, 0);
  let t = 1000000; App.exam._setNow(() => t);
  const S = App.exam.start({ exam: 'MO-200', count: 3, limit: 50, seed: 5 });
  assert.strictEqual(S.ids.length, 3); assert.strictEqual(S.endAt, t + 50 * 60000);
  S.answers[S.ids[0]] = { ok: true, answer: 0 }; S.answers[S.ids[1]] = { ok: false, answer: 1 };
  t += 120000; App.exam.finish(false);
  assert.strictEqual(S.finished, true); assert.strictEqual(S.result.seconds, 120);
  const h = saved('exams'); assert.strictEqual(h.length, 1);
  assert.strictEqual(h[0].correct, 1); assert.strictEqual(h[0].total, 3); assert.strictEqual(h[0].score, 333);
  assert.strictEqual(App.progress.solvedCount(), 0); assert.strictEqual(App.progress.isSolved(S.ids[0]), false);
  App.exam.finish(false); assert.strictEqual(saved('exams').length, 1, 'повторное завершение не дублирует');
  assert.strictEqual(App.exam.start({ exam: 'MO-201' }), null, 'пустой банк — попытку не начать');
  const none = App.exam.start({ exam: 'MO-200', limit: 0 }); assert.strictEqual(none.endAt, 0);
});
test('addExam: проверка записи, новые сверху, лимит 50, мусор отбрасывается', () => {
  const { App } = load(FILES);
  const P = App.progress;
  assert.strictEqual(P.addExam({ exam: 'MO-999', id: 'a', total: 1 }), null);
  assert.strictEqual(P.addExam({ exam: 'MO-200', id: 'a', total: 0 }), null);
  assert.strictEqual(P.addExam(null), null);
  P.addExam(rec({ id: 'a', at: '2026-12-01T10:00:00Z' })); P.addExam(rec({ id: 'b', at: '2026-12-02T10:00:00Z', score: 1500 }));
  same(assert, P.exams().map((r) => r.id), ['b', 'a']);
  assert.strictEqual(P.exams()[0].score, 700, 'балл считается из correct/total, а не из файла');
  for (let i = 0; i < 60; i++) P.addExam(rec({ id: 'n' + i, at: '2027-01-01T10:' + String(i % 60).padStart(2, '0') + ':00Z' }));
  assert.strictEqual(P.exams().length, 50);
  P.clearExams(); assert.strictEqual(P.exams().length, 0);
});
test('экспорт содержит exams; импорт: merge объединяет по id, replace заменяет, старый файл без exams не стирает историю', () => {
  const A = load(FILES); A.App.progress.addExam(rec({ id: 'a' }));
  const json = A.App.progress.exportState();
  assert.strictEqual(JSON.parse(json).exams.length, 1);
  const B = load(FILES); B.App.progress.addExam(rec({ id: 'b', at: '2026-12-03T10:00:00Z' }));
  assert.strictEqual(B.App.progress.importState(json).ok, true);
  same(assert, B.App.progress.exams().map((r) => r.id), ['b', 'a']);
  B.App.progress.importState(json); assert.strictEqual(B.App.progress.exams().length, 2, 'повторный импорт без дублей');
  assert.strictEqual(B.App.progress.importState(json, { mode: 'replace' }).ok, true);
  same(assert, B.App.progress.exams().map((r) => r.id), ['a']);
  const old = JSON.parse(json); delete old.exams;
  B.App.progress.importState(JSON.stringify(old), { mode: 'replace' });
  assert.strictEqual(B.App.progress.exams().length, 1, 'файл без exams историю не трогает');
  const bad = JSON.parse(json); bad.exams = [{ exam: 'X', id: 1 }, rec({ id: 'ok', total: 'abc' }), 'мусор'];
  assert.strictEqual(B.App.progress.importState(JSON.stringify(bad)).ok, true);
  assert.strictEqual(B.App.progress.exams().length, 1);
});

test('cleanExam: score считается из correct/total; correct > total и __proto__ в domains отбрасываются', () => {
  const { App } = load(FILES);
  const P = App.progress;
  assert.strictEqual(P.addExam(rec({ id: 'z', total: 4, correct: 3, score: 1000 })).score, 750);
  assert.strictEqual(P.addExam(rec({ id: 'y', total: 4, correct: 5 })), null);
  const r = P.addExam(rec({ id: 'w', domains: JSON.parse('{"__proto__":[1,1],"constructor":[1,1],"Ок":[1,2]}') }));
  assert.deepStrictEqual(Object.keys(r.domains), ['Ок']);
  assert.strictEqual(Object.prototype.hasOwnProperty.call(r.domains, '__proto__'), false);
});
test('импорт: summary сообщает об изменении числа попыток', () => {
  const A = load(FILES); A.App.progress.addExam(rec({ id: 'a' })); A.App.progress.addExam(rec({ id: 'b' }));
  const B = load(FILES);
  assert.match(B.App.progress.importState(A.App.progress.exportState(), { dryRun: true }).summary.text, /\+2 попытки экзамена/);
  B.App.progress.importState(A.App.progress.exportState());
  const empty = JSON.parse(A.App.progress.exportState()); empty.exams = [];
  const r = B.App.progress.importState(JSON.stringify(empty), { mode: 'replace' });
  assert.match(r.summary.text, /−2 попытки экзамена/);
  assert.strictEqual(B.App.progress.exams().length, 0);
});

run('Экзамен', tests);
