// Юнит-тесты теста уровня (этап 17): адаптивность, стоп после 2 ошибок, уровни, точка старта; банк вопросов — каждый
// вопрос решается своим эталоном через App.checker и не решается пустым ответом (пустой/отсутствующий банк — тоже ок).
const assert = require('assert');
const { load, run, same, DATA, ENGINE } = require('./_harness.cjs');
const FILES = ENGINE.concat(DATA, ['js/practice/progress.js', 'js/practice/checker.js', 'js/practice/placement.js']);
const tests = [];
const test = (n, f) => tests.push([n, f]);

/* Синтетический банк: по 6 вопросов на блок (3 × level 1, 3 × level 2). */
function fixture(perBlock) {
  const out = [];
  for (let b = 1; b <= 8; b++) for (let i = 1; i <= (perBlock == null ? 6 : perBlock); i++) {
    out.push({ id: `pq-b${b}-0${i}`, block: 'b' + b, level: i <= 3 ? 1 : 2, kind: 'choice', prompt: 'Q', options: ['a', 'b', 'c'], answer: 0, topic: 'T' + b + (i % 2) });
  }
  return out;
}
function setup(perBlock) {
  const { App } = load(FILES);
  App.placementBank = fixture(perBlock);
  return App;
}
/* Пройти тест: plan(block, k) → true/false для k-го вопроса блока (с 0). */
function play(App, plan, seed) {
  const P = App.placement;
  const s = P.start(seed == null ? 7 : seed);
  const seen = {};
  let q, guard = 0;
  while ((q = P.next(s)) && guard++ < 100) {
    const k = seen[q.block] || 0;
    seen[q.block] = k + 1;
    P.answer(s, q.id, plan(q.block, k));
  }
  return s;
}

test('BLOCKS: 8 блоков, модули 0–16 ровно по разу, модуля 17 нет', () => {
  const App = setup();
  const B = App.placement.BLOCKS;
  assert.strictEqual(B.length, 8);
  same(assert, B.map((b) => b.id), ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8']);
  same(assert, B.flatMap((b) => b.modules), [...Array(17).keys()]);
});
test('всё верно: по 2 вопроса на блок, все know, expert, старт — модуль 17', () => {
  const App = setup();
  const s = play(App, () => true);
  assert.strictEqual(s.done, true);
  assert.strictEqual(s.history.length, 16);
  const r = App.placement.result(s);
  assert.ok(Object.values(r.blocks).every((x) => x === 'know'));
  assert.strictEqual(r.level, 'expert');
  assert.strictEqual(r.know, 8);
  const m17 = App.course.modules().find((m) => m.number === 17);
  assert.strictEqual(r.start, m17.lessons[0].id);
  assert.strictEqual(Object.keys(r.modules).length, 17);
  assert.strictEqual(r.modules.m00, 'know'); assert.strictEqual(r.modules.m16, 'know');
  assert.strictEqual(r.modules.m17, undefined);
  same(assert, r.topics, []);
});
test('1 из 2 → третий вопрос: 2 из 3 → know, 1 из 3 → weak', () => {
  const App = setup();
  // b1: верно, неверно, верно → know (3 вопроса); b2: неверно, верно, неверно → weak; дальше всё верно.
  const s = play(App, (b, k) => (b === 'b1' ? k !== 1 : b === 'b2' ? k === 1 : true));
  assert.strictEqual(s.asked.b1.length, 3);
  assert.strictEqual(s.asked.b2.length, 3);
  assert.strictEqual(s.asked.b3.length, 2);
  const r = App.placement.result(s);
  assert.strictEqual(r.blocks.b1, 'know');
  assert.strictEqual(r.blocks.b2, 'weak');
  assert.strictEqual(r.know, 1, 'know считаются подряд с b1');
  assert.strictEqual(r.level, 'basic');
  const m3 = App.course.modules().find((m) => m.number === 3);
  assert.strictEqual(r.start, m3.lessons[0].id, 'старт — первый урок первого модуля первого блока не know');
  assert.strictEqual(r.modules.m03, 'weak'); assert.strictEqual(r.modules.m04, 'weak');
});
test('две ошибки подряд — стоп, неспрошенные блоки new; «0 из 2» → new', () => {
  const App = setup();
  // b1, b2 — know; b3 — обе ошибки → new и стоп.
  const s = play(App, (b) => b === 'b1' || b === 'b2');
  assert.strictEqual(s.stopped, true); assert.strictEqual(s.done, true);
  assert.strictEqual(s.history.length, 6);
  assert.strictEqual(App.placement.next(s), null);
  const r = App.placement.result(s);
  same(assert, r.blocks, { b1: 'know', b2: 'know', b3: 'new', b4: 'new', b5: 'new', b6: 'new', b7: 'new', b8: 'new' });
  assert.strictEqual(r.level, 'basic');
  const m5 = App.course.modules().find((m) => m.number === 5);
  assert.strictEqual(r.start, m5.lessons[0].id);
  assert.strictEqual(r.topics.length > 0, true, 'слабые темы — из неверных ответов');
});
test('стоп через границу блоков: последняя ошибка блока + первая ошибка следующего', () => {
  const App = setup();
  // b1: неверно, верно, неверно → weak (ошибка в конце); b2: первая ошибка → стоп, b2 = new.
  const s = play(App, (b, k) => b === 'b1' && k === 1);
  assert.strictEqual(s.stopped, true);
  assert.strictEqual(s.history.length, 4);
  const r = App.placement.result(s);
  assert.strictEqual(r.blocks.b1, 'weak'); assert.strictEqual(r.blocks.b2, 'new');
  assert.strictEqual(r.know, 0);
  const m0 = App.course.modules().find((m) => m.number === 0);
  assert.strictEqual(r.start, m0.lessons[0].id);
});
test('ошибки не подряд — тест продолжается', () => {
  const App = setup();
  // В каждом блоке: неверно, верно, верно → know; ошибки разделены верными ответами.
  const s = play(App, (b, k) => k !== 0);
  assert.strictEqual(s.stopped, false);
  assert.strictEqual(s.history.length, 24);
  assert.strictEqual(App.placement.result(s).level, 'expert');
});
test('уровни: 0–2 basic, 3–4 middle, 5–6 advanced, 7–8 expert (know подряд с b1)', () => {
  const App = setup();
  const lv = (n) => App.placement.result(play(App, (b, k) => Number(b.slice(1)) <= n || k === 1)).level;
  // блоки > n: неверно, верно, неверно → weak (не стоп сразу: ошибки не подряд до третьего вопроса)
  assert.strictEqual(lv(0), 'basic'); assert.strictEqual(lv(2), 'basic');
  assert.strictEqual(lv(3), 'middle'); assert.strictEqual(lv(4), 'middle');
  assert.strictEqual(lv(5), 'advanced'); assert.strictEqual(lv(6), 'advanced');
  assert.strictEqual(lv(7), 'expert'); assert.strictEqual(lv(8), 'expert');
  const P = App.placement;
  same(assert, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(P.levelOf), ['basic', 'basic', 'basic', 'middle', 'middle', 'advanced', 'advanced', 'expert', 'expert']);
  // know не подряд не считается: b1 weak, остальные know → basic
  const r = P.result(play(App, (b, k) => b !== 'b1' || k === 1));
  assert.strictEqual(r.blocks.b2, 'know'); assert.strictEqual(r.level, 'basic');
});
test('порядок: 1-й level 1, 2-й level 2, 3-й другой level 1; зависит от seed и повторяем', () => {
  const App = setup();
  const P = App.placement;
  const a = P.start(1), b = P.start(1), c = P.start(2);
  same(assert, a.order, b.order);
  const bank = App.placementBank;
  P.BLOCKS.forEach((bl) => {
    const lv = a.order[bl.id].map((id) => bank.find((q) => q.id === id).level);
    same(assert, lv, [1, 2, 1, 1, 2, 2]);
  });
  assert.notStrictEqual(JSON.stringify(a.order), JSON.stringify(c.order));
  assert.strictEqual(P.next(a).id, a.order.b1[0]);
  // состояние сериализуется (sessionStorage) и продолжается после JSON
  P.answer(a, a.order.b1[0], true);
  const back = JSON.parse(JSON.stringify(a));
  assert.strictEqual(P.next(back).id, a.order.b1[1]);
});
test('вопрос level 2 реально задаётся в каждом блоке; know = верны L1 и L2', () => {
  const App = setup();
  const s = play(App, () => true);
  const lvOf = (id) => App.placementBank.find((q) => q.id === id).level;
  App.placement.BLOCKS.forEach((b) => same(assert, s.asked[b.id].map(lvOf), [1, 2], b.id));
  // L1 неверно, L2 верно, третий (level 1) верно → know (2 из 3)
  const s2 = play(App, (b, k) => k !== 0);
  same(assert, s2.asked.b1.map(lvOf), [1, 2, 1]);
  assert.strictEqual(s2.blocks.b1, 'know');
});
test('answer: только на текущий вопрос; повтор и чужой id игнорируются', () => {
  const App = setup();
  const P = App.placement;
  const s = P.start(3);
  const q1 = P.next(s).id;
  P.answer(s, 'pq-b5-01', true);
  assert.strictEqual(s.history.length, 0);
  P.answer(s, q1, false);
  P.answer(s, q1, true);
  assert.strictEqual(s.history.length, 1); assert.strictEqual(s.answers[q1], false);
  assert.strictEqual(s.wrongStreak, 1);
});
test('пустой / отсутствующий банк: тест сразу закончен, всё new, старт — первый урок курса', () => {
  const App = setup(0);
  const s = App.placement.start(1);
  assert.strictEqual(s.done, true); assert.strictEqual(App.placement.next(s), null);
  const r = App.placement.result(s);
  assert.ok(Object.values(r.blocks).every((x) => x === 'new'));
  assert.strictEqual(r.level, 'basic');
  assert.strictEqual(r.start, App.course.first().id);
  delete App.placementBank;
  assert.strictEqual(App.placement.start(1).done, true);
});
test('в блоке меньше вопросов, чем нужно: решаем по тому, что есть', () => {
  const App = setup(1);
  const s = play(App, (b) => b !== 'b2');
  const r = App.placement.result(s);
  assert.strictEqual(r.blocks.b1, 'know'); assert.strictEqual(r.blocks.b2, 'new');
  assert.strictEqual(s.history.length, 8);
});

/* ---------- Настоящий банк (app/js/data/placement.js), если он уже есть ---------- */
test('банк: формат, по блокам и уровням, id уникальны', () => {
  const { App } = load(FILES);
  const bank = Array.isArray(App.placementBank) ? App.placementBank : [];
  const ids = new Set();
  bank.forEach((q) => {
    assert.ok(q && /^pq-b[1-8]-\d{2}$/.test(q.id), 'id: ' + (q && q.id));
    assert.ok(!ids.has(q.id), 'повтор id ' + q.id); ids.add(q.id);
    assert.strictEqual(q.block, q.id.slice(3, 5), q.id + ': block совпадает с id');
    assert.ok(q.level === 1 || q.level === 2, q.id + ': level 1|2');
    assert.ok(['choice', 'multi', 'predict', 'formula'].includes(q.kind), q.id + ': kind ' + q.kind);
    assert.ok(typeof q.topic === 'string' && q.topic.trim(), q.id + ': topic');
    assert.ok(typeof q.prompt === 'string' && q.prompt.trim(), q.id + ': prompt');
    assert.ok(!(App.tasks && App.tasks.get && App.tasks.get(q.id)), q.id + ': не входит в App.tasks');
  });
});
test('банк: каждый вопрос решается эталоном через checker и не решается пустым ответом', () => {
  const { App } = load(FILES);
  const bank = Array.isArray(App.placementBank) ? App.placementBank : [];
  const C = App.checker, E = App.engine;
  const fails = [];
  bank.forEach((q) => {
    try {
      let good, empty;
      if (q.kind === 'choice' || q.kind === 'multi') {
        good = C.checkAnswer(q, q.answer).ok;
        empty = C.checkAnswer(q, q.kind === 'multi' ? [] : null).ok;
      } else if (q.kind === 'predict') {
        const ev = C.expectedValue(q);
        if (ev.error) { fails.push(q.id + ': ' + ev.error); return; }
        const v = ev.value;
        const text = Array.isArray(v) ? '{' + v.map((r) => r.map((x) => (typeof x === 'string' ? JSON.stringify(x) : String(x))).join(',')).join(';') + '}'
          : typeof v === 'number' ? E.numberToText(v) : String(v);
        good = C.checkAnswer(q, text).ok;
        empty = C.checkAnswer(q, '').ok;
      } else {
        const refs = C.targetRefs(q.target);
        const sol = {}, blank = {};
        refs.forEach((r) => { sol[r] = C.expectedFormula(q, r); blank[r] = ''; });
        const res = C.check(q, sol);
        good = res.ok;
        if (!good) fails.push(q.id + ': эталон не прошёл — ' + res.message);
        empty = C.check(q, blank).ok;
        if (!Array.isArray(q.variants) || !q.variants.length) fails.push(q.id + ': у formula нужны variants');
      }
      if (!good && q.kind !== 'formula') fails.push(q.id + ': эталон не проходит проверку');
      if (empty) fails.push(q.id + ': пустой ответ засчитан');
    } catch (e) { fails.push(q.id + ': проверка упала — ' + e.message); }
  });
  assert.deepStrictEqual(fails, []);
});

run('Тест уровня', tests);
