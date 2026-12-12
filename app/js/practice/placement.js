/*
 * Тест уровня (этап 17) — чистая логика без DOM. Банк вопросов — App.placementBank (js/data/placement.js),
 * вопрос = задание (kind, prompt, options, answer, sheet, target, solution, variants…) + id, block 'b1'…'b8', level 1|2, topic.
 *
 *   App.placement.BLOCKS — [{ id: 'b1', modules: [0, 1, 2] }, …] (модуль 17 в тест не входит);
 *   start(seed, bank?) → state (сериализуемый JSON-объект: можно держать в sessionStorage);
 *   next(state) → вопрос банка или null (тест закончен);
 *   answer(state, qid, ok) → state (ответ принимается только на текущий вопрос; «Не знаю» = ok false);
 *   result(state) → { date, level, start, blocks, modules, answers, topics, know, asked } — для xl.onboarding.placement.
 *
 * Правила: блоки по порядку; в блоке 2 вопроса (level 1, затем level 2), при 1 из 2 — третий (другой level 1).
 * Верны оба или 2 из 3 → know, ровно 1 верный → weak, 0 → new. Две ошибки подряд → конец, неспрошенные блоки — new.
 * Внутри уровня порядок — App.progress.seededShuffle по seed попытки. Уровень — число know подряд с b1: 0–2 basic, 3–4 middle,
 * 5–6 advanced, 7–8 expert. Старт — первый урок первого модуля первого блока не know; все know → модуль 17.
 */
(function () {
  const BLOCKS = [
    { id: 'b1', modules: [0, 1, 2] },
    { id: 'b2', modules: [3, 4] },
    { id: 'b3', modules: [5, 6] },
    { id: 'b4', modules: [7, 8] },
    { id: 'b5', modules: [9, 10] },
    { id: 'b6', modules: [11] },
    { id: 'b7', modules: [12, 13] },
    { id: 'b8', modules: [14, 15, 16] }
  ];
  const FINAL_MODULE = 17;
  const LEVELS = ['basic', 'middle', 'advanced', 'expert'];
  const STATUSES = ['know', 'weak', 'new'];
  const PER_BLOCK = 2;
  const MAX_WRONG_STREAK = 2;

  const bankOf = (bank) => (Array.isArray(bank) ? bank : Array.isArray(App.placementBank) ? App.placementBank : [])
    .filter((q) => q && typeof q.id === 'string' && BLOCKS.some((b) => b.id === q.block));
  const questionById = (id) => bankOf(null).find((q) => q.id === id) || null;
  const pad2 = (n) => (n < 10 ? '0' : '') + n;
  const moduleKey = (n) => 'm' + pad2(n);

  function shuffle(ids, seed) {
    return App.progress && App.progress.seededShuffle ? App.progress.seededShuffle(ids, seed) : ids.slice();
  }

  /* Статус блока по ответам; null — нужен ещё вопрос. */
  function decide(asked, okCount, poolLeft) {
    const n = asked.length;
    if (n >= PER_BLOCK) {
      if (okCount === n) return 'know';
      if (n === PER_BLOCK && okCount === 0) return 'new';
      if (n === PER_BLOCK && okCount === 1 && poolLeft > 0) return null; // 1 из 2 → третий вопрос
      return okCount >= 2 ? 'know' : okCount === 1 ? 'weak' : 'new';
    }
    if (poolLeft > 0) return null;
    // Вопросов в банке меньше нормы — решаем по тому, что есть.
    if (!n || okCount === 0) return 'new';
    return okCount === n ? 'know' : 'weak';
  }

  const currentBlock = (state) => BLOCKS.find((b) => !state.blocks[b.id]) || null;
  const okIn = (state, b) => state.asked[b].filter((id) => state.answers[id] === true).length;
  const poolLeft = (state, b) => state.order[b].filter((id) => !(id in state.answers)).length;

  /* Закрыть решённые блоки (и блоки без вопросов) до первого, где нужен вопрос. */
  function advance(state) {
    for (const b of BLOCKS) {
      if (state.blocks[b.id]) continue;
      if (state.stopped) { state.blocks[b.id] = 'new'; continue; }
      const st = decide(state.asked[b.id], okIn(state, b.id), poolLeft(state, b.id));
      if (!st) break;
      state.blocks[b.id] = st;
    }
    state.done = !currentBlock(state);
    return state;
  }

  function start(seed, bank) {
    const s = seed == null ? String(Date.now()) : String(seed);
    const all = bankOf(bank);
    const state = { v: 1, seed: s, startedAt: new Date().toISOString(), order: {}, asked: {}, answers: {}, history: [], blocks: {}, wrongStreak: 0, stopped: false, done: false };
    BLOCKS.forEach((b) => {
      const inBlock = all.filter((q) => q.block === b.id);
      const lv = (n) => inBlock.filter((q) => (Number(q.level) === 2 ? 2 : 1) === n).map((q) => q.id);
      const l1 = shuffle(lv(1), 'placement:' + b.id + ':1:' + s), l2 = shuffle(lv(2), 'placement:' + b.id + ':2:' + s);
      // 1-й вопрос — level 1, 2-й — level 2, 3-й (при 1 из 2) — другой level 1, затем остальные.
      const head = [l1.shift(), l2.shift()].filter(Boolean);
      state.order[b.id] = head.concat(l1, l2);
      state.asked[b.id] = [];
    });
    return advance(state);
  }

  /* id текущего вопроса или null. */
  function currentId(state) {
    if (!state || state.done || state.stopped) return null;
    const b = currentBlock(state);
    if (!b) return null;
    return state.order[b.id].find((id) => !(id in state.answers)) || null;
  }

  function next(state, bank) {
    const id = currentId(state);
    if (!id) return null;
    return (Array.isArray(bank) ? bankOf(bank).find((q) => q.id === id) : questionById(id)) || null;
  }

  function answer(state, qid, ok) {
    const id = currentId(state);
    if (!id || id !== qid) return state; // не текущий вопрос (повторный клик, устаревшая кнопка) — игнор
    const b = currentBlock(state).id;
    state.answers[id] = ok === true;
    state.asked[b].push(id);
    state.history.push(id);
    state.wrongStreak = ok === true ? 0 : state.wrongStreak + 1;
    if (state.wrongStreak >= MAX_WRONG_STREAK) {
      // Текущий блок решаем по тому, что успели спросить; остальные — new.
      if (!state.blocks[b]) state.blocks[b] = decide(state.asked[b], okIn(state, b), 0);
      state.stopped = true;
    }
    return advance(state);
  }

  function levelOf(know) {
    return know <= 2 ? 'basic' : know <= 4 ? 'middle' : know <= 6 ? 'advanced' : 'expert';
  }

  /* Первый урок модуля n (или следующих модулей из списка). */
  function firstLesson(nums) {
    if (!App.course) return null;
    for (const n of nums) {
      const m = App.course.modules().find((x) => x.number === n);
      if (m && m.lessons.length) return m.lessons[0].id;
    }
    return null;
  }

  function result(state, bank) {
    const blocks = {};
    BLOCKS.forEach((b) => { blocks[b.id] = STATUSES.includes(state && state.blocks[b.id]) ? state.blocks[b.id] : 'new'; });
    let know = 0;
    for (const b of BLOCKS) { if (blocks[b.id] === 'know') know++; else break; }
    const modules = {};
    BLOCKS.forEach((b) => b.modules.forEach((n) => { modules[moduleKey(n)] = blocks[b.id]; }));
    const firstNot = BLOCKS.find((b) => blocks[b.id] !== 'know');
    const startLesson = firstNot ? firstLesson(firstNot.modules) : firstLesson([FINAL_MODULE]);
    const answers = Object.assign({}, (state && state.answers) || {});
    const all = bankOf(bank);
    const topics = [];
    Object.keys(answers).forEach((id) => {
      if (answers[id]) return;
      const q = all.find((x) => x.id === id);
      if (q && typeof q.topic === 'string' && q.topic && !topics.includes(q.topic)) topics.push(q.topic);
    });
    const date = App.progress && App.progress.dayKey ? App.progress.dayKey() : new Date().toISOString().slice(0, 10);
    return { date, level: levelOf(know), start: startLesson || (App.course && App.course.first() ? App.course.first().id : null),
      blocks, modules, answers, topics, know, asked: (state && state.history ? state.history.length : 0) };
  }

  App.placement = { BLOCKS, LEVELS, STATUSES, FINAL_MODULE, start, next, answer, result, currentId, levelOf, moduleKey, _decide: decide };
})();
