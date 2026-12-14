/*
 * Прогресс практики (этап 1 → этап 7, перенос из SQL Library practice/progress.js).
 *
 * Хранение (App.util.store, ключи xl.*; не переименовывать):
 *   'progress'  → v2 (см. sanitize): {
 *       v: 2,
 *       solved:   { id: { at, attempts, points, base, hints, revealed } }  — очки фиксируются при ПЕРВОМ решении,
 *       viewed:   { id: 'YYYY-MM-DD' }  lessonsEver: { id: true } (пройденные хоть раз — активность за урок один раз)
 *       attempts: { id: n } (неудачные проверки)  hintsUsed: { id: n }  revealed: { id: true },
 *       review:   { id: { step: 1|2|3, due: 'YYYY-MM-DD', kind: 'revealed'|'hints'|'attempts' } } — очередь повторения,
 *       activity: { 'YYYY-MM-DD': { tasks, lessons } } — засчитанные действия дня (серия дней, цель),
 *       bestRank: индекс лучшего достигнутого ранга (ранг не опускается) }
 *   'drafts' → { id: текст } (до 20000)   'notes' → { id: текст } (до 2000)
 *   'goal'   → { perDay?, perWeek?, createdAt } — цель: заданий в день / неделю
 *   'bookmarks' → { id: 'YYYY-MM-DD' } — закладки уроков, статей справочника и заданий
 *   'onboarding' — приветствие и тест уровня (core/onboarding.js); здесь — только экспорт / импорт
 *
 * Правила (как в SQL Library, адаптировано):
 * - очки = база по уровню (1 → 10, 2 → 20, 3 → 40; или task.points) × (1 − 25 % за подсказку), не меньше четверти;
 *   эталон смотрели до решения → 0 очков и день в серию не засчитывается;
 * - первое решение «трудное» (эталон / подсказки / ≥ 3 неудачных проверок) → в очередь повторения через 1 день;
 *   верное решение в срок двигает шаг (+3, затем +7 дней), после шага 3 — снято; неудача в срок → шаг 1, завтра;
 *   шаг повторения засчитывает день серии, очков не даёт;
 * - день серии: первое решение задания (без эталона), шаг повторения или впервые пройденный урок.
 * Миграция v1 → v2 — migrate1to2 (чистая функция): очки по тем же правилам (подсказки и эталон из v1),
 * активность — из дат решений и пройденных уроков; в повторение задним числом ничего не попадает.
 * Записи об id, которых нет в реестрах, сохраняются, но в счётчиках не участвуют.
 * Событие App.util.bus 'progress' — после любого изменения.
 */
(function () {
  const { store, bus } = App.util;
  const KEY = 'progress';
  const GOAL_KEY = 'goal';
  const BM_KEY = 'bookmarks';
  const VERSION = 2;
  const DRAFT_MAX = 20000;
  const NOTE_MAX = 2000;
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const LEVEL_POINTS = { 1: 10, 2: 20, 3: 40 };
  const HINT_PENALTY = 0.25;
  const MIN_SHARE = 0.25;
  const INTERVALS = [1, 3, 7];
  const REVIEW_REASONS = { revealed: App.t('progress.reason.revealed'), hints: App.t('progress.reason.hints'), attempts: App.t('progress.reason.attempts') };
  const MIXED_KINDS = ['formula', 'predict', 'choice', 'multi'];

  /* Пороги: сейчас 107 заданий (32 лёгких, 57 средних, 18 сложных) = 2180 очков; курс будет расти.
     hard — решено сложных (level 3) с начисленными очками. */
  const RANKS = [
    { title: App.t('progress.rank.1'), points: 0, hard: 0 },
    { title: App.t('progress.rank.2'), points: 50, hard: 0 },
    { title: App.t('progress.rank.3'), points: 150, hard: 0 },
    { title: App.t('progress.rank.4'), points: 400, hard: 2 },
    { title: App.t('progress.rank.5'), points: 900, hard: 8 },
    { title: App.t('progress.rank.6'), points: 1800, hard: 20 },
    { title: App.t('progress.rank.7'), points: 3500, hard: 40 }
  ];

  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const own = (o, id) => (isObj(o) && Object.prototype.hasOwnProperty.call(o, id) ? o[id] : undefined);
  const has = (o, id) => Object.prototype.hasOwnProperty.call(o, id);
  function count(v, fallback) {
    const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
    return typeof n === 'number' && isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
  }
  function countMap(m) {
    const out = {};
    if (isObj(m)) Object.keys(m).forEach((id) => { const n = count(m[id], null); if (n != null) out[id] = n; });
    return out;
  }
  const day = (v) => (typeof v === 'string' && DAY_RE.test(v) ? v : null);
  function validDay(v) {
    if (!day(v)) return false;
    const [y, m, d] = v.split('-').map(Number);
    const x = new Date(y, m - 1, d);
    return x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d;
  }
  /* Русская форма множественного числа (оставлена для совместимости; для текста интерфейса — App.t с { n }). */
  const plural = (x, one, few, many) => {
    const a = Math.abs(x), m10 = a % 10, m100 = a % 100;
    return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? few : many;
  };
  const pointsText = (x) => App.t('progress.points', { n: x });

  /* ---------- Часы и даты ---------- */
  let clock = () => new Date();
  const pad = (n) => String(n).padStart(2, '0');
  function dayKey(d) { const x = d || clock(); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; }
  function addDays(key, delta) { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + delta)); }
  function dayNum(key) { const [y, m, d] = String(key).split('-').map(Number); return Math.round(new Date(y, m - 1, d).getTime() / 864e5); }
  /* Понедельник недели, в которую входит день. */
  function weekStart(key) { const [y, m, d] = key.split('-').map(Number); const wd = (new Date(y, m - 1, d).getDay() + 6) % 7; return addDays(key, -wd); }

  /* ---------- Задания и очки ---------- */
  const taskOf = (x) => (isObj(x) ? (App.tasks && App.tasks.get && App.tasks.get(x.id)) || x : (App.tasks && App.tasks.get && App.tasks.get(x)) || null);
  const taskKnown = (id) => !!(App.tasks && App.tasks.get && App.tasks.get(id));
  const lessonKnown = (id) => !!(App.course && App.course.get && App.course.get(id));
  const refKnown = (id) => !!(App.reference && App.reference.get && App.reference.get(id));
  function basePoints(task) {
    if (!task) return 0;
    const p = count(task.points, null);
    return p != null && p > 0 ? p : LEVEL_POINTS[task.level] || LEVEL_POINTS[1];
  }
  function scorePoints(base, hints, revealed) {
    if (revealed) return 0;
    return Math.round(base * Math.max(MIN_SHARE, 1 - HINT_PENALTY * (hints || 0)));
  }
  function penaltyReason(hints, revealed) {
    if (revealed) return App.t('progress.penalty.revealed');
    if (!hints) return '';
    const pct = Math.round(Math.min(1 - MIN_SHARE, HINT_PENALTY * hints) * 100);
    return hints === 1 ? App.t('progress.penalty.one', { pct }) : App.t('progress.penalty.many', { pct, n: hints });
  }
  /* Подсказки, которые идут в штраф: не больше, чем подсказок у задания. */
  function hintsFor(st, task, id) {
    const n = own(st.hintsUsed, id) || 0;
    const total = task && Array.isArray(task.hints) ? task.hints.length : null;
    return total == null ? n : Math.min(n, total);
  }

  /* Очки решённого: сохранённые или (для записи без очков — задание было неизвестно) посчитанные сейчас. */
  function pointsOf(st, id, task) {
    const r = own(st.solved, id);
    if (!r) return 0;
    if (r.points != null) return r.points;
    if (!task) return 0;
    const hints = r.hints != null ? hintsFor({ hintsUsed: { [id]: r.hints } }, task, id) : hintsFor(st, task, id);
    return scorePoints(basePoints(task), hints, r.revealed != null ? r.revealed : !!own(st.revealed, id));
  }
  /* Пересчитать очки по правилам: force — для всех известных (импорт: очкам из файла не верим, у неизвестных — снять);
     иначе — только записи без очков. → изменилось ли что-то. */
  function rescore(st, lookup, force) {
    let changed = false;
    Object.keys(st.solved).forEach((id) => {
      const r = st.solved[id], task = lookup(id);
      if (!task) { if (force && (r.points != null || r.base != null)) { delete r.points; delete r.base; changed = true; } return; }
      if (!force && r.points != null) return;
      const points = pointsOf(Object.assign({}, st, { solved: { [id]: Object.assign({}, r, { points: null }) } }), id, task);
      const base = basePoints(task);
      if (r.points !== points || r.base !== base) { r.points = points; r.base = base; changed = true; }
    });
    return changed;
  }

  /* ---------- Формат ---------- */
  function solvedRec(r) {
    const x = isObj(r) ? r : {};
    const rec = { at: day(x.at), attempts: Math.max(1, count(x.attempts, 1)) };
    if (x.points != null && count(x.points, null) != null) rec.points = count(x.points, 0); // нет очков → досчитаются, когда задание известно
    if (x.base != null) rec.base = count(x.base, 0);
    if (x.hints != null) rec.hints = count(x.hints, 0);
    if (x.revealed != null) rec.revealed = x.revealed === true;
    return rec;
  }
  function activityRec(r) {
    const x = isObj(r) ? r : {};
    return { tasks: count(x.tasks, 0), lessons: count(x.lessons, 0) };
  }
  function sanitize(s) {
    s = isObj(s) ? s : {};
    const solved = {};
    if (isObj(s.solved)) Object.keys(s.solved).forEach((id) => { if (s.solved[id]) solved[id] = solvedRec(s.solved[id]); });
    const viewed = {};
    if (isObj(s.viewed)) Object.keys(s.viewed).forEach((id) => { if (s.viewed[id] !== undefined && s.viewed[id] !== false) viewed[id] = day(s.viewed[id]); });
    const lessonsEver = {}; // уроки, пройденные хоть раз: активность за урок — только при первом в жизни прохождении
    if (isObj(s.lessonsEver)) Object.keys(s.lessonsEver).forEach((id) => { if (s.lessonsEver[id]) lessonsEver[id] = true; });
    Object.keys(viewed).forEach((id) => { lessonsEver[id] = true; });
    const revealed = {};
    if (isObj(s.revealed)) Object.keys(s.revealed).forEach((id) => { if (s.revealed[id]) revealed[id] = true; });
    const review = {};
    if (isObj(s.review)) Object.keys(s.review).forEach((id) => {
      const r = s.review[id];
      if (!isObj(r)) return;
      const step = count(r.step, 0);
      if (step < 1 || step > INTERVALS.length || !day(r.due)) return;
      review[id] = { step, due: r.due, kind: has(REVIEW_REASONS, r.kind) ? r.kind : 'hints' };
    });
    const activity = {};
    if (isObj(s.activity)) Object.keys(s.activity).forEach((d) => {
      if (!day(d)) return;
      const a = activityRec(s.activity[d]);
      if (a.tasks || a.lessons) activity[d] = a;
    });
    return {
      v: VERSION, solved, viewed, lessonsEver, attempts: countMap(s.attempts), hintsUsed: countMap(s.hintsUsed), revealed,
      review, activity, bestRank: Math.min(RANKS.length - 1, count(s.bestRank, 0))
    };
  }

  /* ---------- Ранги ---------- */
  function statsOf(st, lookup) {
    const find = lookup || ((id) => App.tasks && App.tasks.get && App.tasks.get(id));
    let points = 0, hard = 0;
    Object.keys(st.solved).forEach((id) => {
      const t = find(id);
      if (!t) return;
      const p = pointsOf(st, id, t);
      points += p;
      if (p > 0 && t.level === 3) hard++;
    });
    return { points, hard };
  }
  function rankIndex(s) {
    let idx = 0;
    RANKS.forEach((r, i) => { if (s.points >= r.points && s.hard >= r.hard) idx = i; });
    return idx;
  }
  function rankFor(s, floor) {
    const earned = rankIndex(s);
    const idx = Math.min(RANKS.length - 1, Math.max(earned, floor || 0));
    const cur = RANKS[idx], next = RANKS[idx + 1] || null;
    const need = next ? { points: Math.max(0, next.points - s.points), hard: Math.max(0, next.hard - s.hard) } : { points: 0, hard: 0 };
    const parts = [];
    if (need.hard) parts.push(App.t('progress.hardTasks', { n: need.hard }));
    if (need.points) parts.push(pointsText(need.points));
    let pct = 100;
    if (next) {
      const fr = ['points', 'hard'].filter((k) => next[k] > cur[k]).map((k) => Math.min(1, Math.max(0, (s[k] - cur[k]) / (next[k] - cur[k]))));
      pct = fr.length ? Math.round((fr.reduce((a, b) => a + b, 0) / fr.length) * 100) : 100;
    }
    return {
      title: cur.title, level: idx + 1, points: s.points, hard: s.hard,
      next: next ? next.title : null, need, needText: parts.length ? App.t('progress.need', { list: parts.join(App.t('progress.and')) }) : '', pct, kept: idx > earned
    };
  }

  /* ---------- Миграции ---------- */
  function bumpActivity(st, d, field) {
    if (!d) return;
    const a = st.activity[d] || (st.activity[d] = { tasks: 0, lessons: 0 });
    a[field]++;
  }
  /*
   * v1 → v2, чистая функция: raw — сохранённое состояние v1, baseOf(id) → { base, hints? } | null (из реестра заданий).
   * Возвращает новый объект v2; вход не меняется.
   */
  function migrate1to2(raw, lookup) {
    const st = sanitize(JSON.parse(JSON.stringify(isObj(raw) ? raw : {})));
    const find = typeof lookup === 'function' ? lookup : () => null;
    Object.keys(st.solved).forEach((id) => {
      const rec = st.solved[id];
      const task = find(id);
      const hints = hintsFor(st, task, id);
      const revealed = !!own(st.revealed, id);
      Object.assign(rec, { hints, revealed });
      delete rec.points; delete rec.base;
      if (task) { rec.base = basePoints(task); rec.points = scorePoints(rec.base, hints, revealed); } // неизвестное — досчитается позже
      if (!revealed) bumpActivity(st, rec.at, 'tasks');
    });
    Object.keys(st.viewed).forEach((id) => bumpActivity(st, st.viewed[id], 'lessons'));
    st.review = {};
    st.bestRank = Math.min(RANKS.length - 1, Math.max(st.bestRank, rankIndex(statsOf(st, (id) => find(id)))));
    st.v = 2;
    return st;
  }
  /* MIGRATIONS[n] переводит состояние из версии n−1 в n: (st, raw) → новое st. */
  const MIGRATIONS = {
    2: (st, raw) => migrate1to2(raw, taskOf)
  };
  function upgrade(raw) {
    let st = sanitize(raw);
    if (!isObj(raw)) return { st, migrated: false };
    const from = Math.max(1, count(raw.v, 1));
    let migrated = false;
    for (let v = from + 1; v <= VERSION; v++) if (MIGRATIONS[v]) { st = MIGRATIONS[v](st, raw); migrated = true; }
    if (from > VERSION) st.v = from; // данные из более новой версии: номер не понижаем
    return { st, migrated };
  }
  function load() {
    const { st, migrated } = upgrade(store.get(KEY, null));
    const filled = rescore(st, taskOf, false);
    if (migrated || filled) store.set(KEY, st);
    return st;
  }

  let state = load();
  const save = () => { store.set(KEY, state); bus.emit('progress'); };

  /* ---------- Черновики, заметки ---------- */
  function textMap(key) { const m = store.get(key, null); return isObj(m) ? m : {}; }
  function setText(key, id, text, max) {
    const m = Object.assign({}, textMap(key));
    const t = typeof text === 'string' ? text.slice(0, max) : '';
    if (t.trim()) m[id] = t; else delete m[id];
    store.set(key, Object.keys(m).length ? m : null);
  }
  function cleanTexts(m, max) {
    const out = {};
    if (isObj(m)) Object.keys(m).forEach((id) => { const t = m[id]; if (typeof t === 'string' && t.trim()) out[id] = t.slice(0, max); });
    return out;
  }

  /* ---------- Повторение ---------- */
  function hardKind(id, task) {
    if (own(state.revealed, id)) return 'revealed';
    if (hintsFor(state, task, id) > 0) return 'hints';
    if ((own(state.attempts, id) || 0) >= 3) return 'attempts';
    return null;
  }
  let orderCache = null;
  function orderOf(id) {
    if (!orderCache) { orderCache = new Map(); (App.tasks ? App.tasks.all() : []).forEach((t, i) => orderCache.set(t.id, i)); }
    return orderCache.has(id) ? orderCache.get(id) : Infinity;
  }
  function reviewItems(filter) {
    return Object.keys(state.review)
      .filter((id) => taskKnown(id) && filter(state.review[id]))
      .map((id) => { const r = state.review[id]; return { id, due: r.due, step: r.step, kind: r.kind, reason: REVIEW_REASONS[r.kind] }; })
      .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : orderOf(a.id) - orderOf(b.id)));
  }

  /* Детерминированное перемешивание (FNV-1a + mulberry32). */
  function seededShuffle(arr, seed) {
    const s = String(seed == null ? '' : seed);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    const rnd = () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  /* ---------- Цель ---------- */
  const GOAL_FIELDS = [
    { key: 'perDay', label: App.t('progress.goal.perDay'), max: 1000 },
    { key: 'perWeek', label: App.t('progress.goal.perWeek'), max: 7000 }
  ];
  function validateGoal(raw, fallbackCreated) {
    if (!isObj(raw)) return null;
    const g = {};
    for (const f of GOAL_FIELDS) {
      const v = raw[f.key];
      if (v === undefined || v === null || v === '') continue;
      const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
      if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > f.max) return null;
      if (n > 0) g[f.key] = n;
    }
    if (!Object.keys(g).length) return null;
    g.createdAt = validDay(raw.createdAt) ? raw.createdAt : fallbackCreated || null;
    return g;
  }

  /* ---------- Закладки ---------- */
  function bmMap() {
    const m = store.get(BM_KEY, null);
    const out = {};
    if (isObj(m)) Object.keys(m).forEach((id) => { if (id && m[id]) out[id] = day(m[id]) || '1970-01-01'; });
    return out;
  }
  function bookmarkType(id) {
    if (taskKnown(id)) return 'task';
    if (lessonKnown(id)) return 'lesson';
    if (refKnown(id)) return 'reference';
    return null;
  }

  /* ---------- История пробных экзаменов (xl.exams) ---------- */
  const EXAMS_KEY = 'exams';
  const EXAMS_MAX = 50;
  const EXAM_NAMES = ['MO-200', 'MO-201'];
  /* Запись: { id, exam, at (ISO), total, correct, score 0–1000, limit (минуты, 0 — без таймера), seconds, domains: { название: [верно, всего] } }. */
  function cleanExam(r) {
    if (!isObj(r) || EXAM_NAMES.indexOf(r.exam) < 0 || typeof r.id !== 'string' || !r.id || r.id.length > 60) return null;
    const total = count(r.total, 0), correct = count(r.correct, 0);
    if (!total || correct > total) return null;
    const domains = Object.create(null);
    if (isObj(r.domains)) Object.keys(r.domains).filter((k) => k !== '__proto__' && k !== 'constructor' && k !== 'prototype').slice(0, 12).forEach((k) => {
      const d = r.domains[k];
      if (Array.isArray(d) && k.length <= 120) { const t = count(d[1], 0); if (t) domains[k] = [Math.min(t, count(d[0], 0)), t]; }
    });
    return {
      id: r.id, exam: r.exam, at: typeof r.at === 'string' ? r.at.slice(0, 30) : '', total, correct,
      score: Math.round((correct / total) * 1000), limit: Math.min(600, count(r.limit, 0)), seconds: count(r.seconds, 0), domains: Object.assign({}, domains)
    };
  }
  function cleanExams(list) {
    const out = [], seen = new Set();
    (Array.isArray(list) ? list : []).forEach((r) => { const c = cleanExam(r); if (c && !seen.has(c.id)) { seen.add(c.id); out.push(c); } });
    return out;
  }
  const examsList = () => cleanExams(store.get(EXAMS_KEY, null));
  const sortExams = (l) => l.slice().sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)).slice(0, EXAMS_MAX);

  /* ---------- Экспорт / импорт ---------- */
  const APP_ID = 'edu-xlsx-trainer';
  const LEGACY_APP_IDS = ['excel-library']; // файлы экспорта до этапа 28 — принимаем
  const EXPORT_VERSION = 1;
  const MAX_IMPORT = 5 * 1024 * 1024;
  /* Ключи xl.settings, которые переносятся; значение проверяется. */
  const SETTINGS_KEYS = {
    platform: (v) => (v === 'mac' || v === 'win' ? v : undefined),
    personalize: (v) => (isObj(v) && App.personalize && App.personalize.validate ? App.personalize.validate(v) : undefined)
  };
  function cleanSettings(o) {
    const out = {};
    if (isObj(o)) Object.keys(SETTINGS_KEYS).forEach((k) => {
      if (o[k] === undefined) return;
      let v;
      try { v = SETTINGS_KEYS[k](o[k]); } catch (e) { v = undefined; }
      if (v !== undefined && !(isObj(v) && !Object.keys(v).length)) out[k] = v;
    });
    return out;
  }
  function mergeSolved(a, b) {
    if (!a) return Object.assign({}, b);
    if (!b) return a;
    const best = (b.points || 0) > (a.points || 0) ? b : a;
    const r = Object.assign({}, best);
    r.at = a.at && b.at ? (a.at < b.at ? a.at : b.at) : a.at || b.at || null;
    r.attempts = Math.max(a.attempts || 1, b.attempts || 1);
    return r;
  }
  function mergeNote(a, b) {
    if (!a) return b || '';
    if (!b || a === b || a.indexOf(b) >= 0) return a;
    if (b.indexOf(a) >= 0) return b;
    return (a + '\n\n' + b).slice(0, NOTE_MAX);
  }
  const minDay = (a, b) => (a && b ? (a < b ? a : b) : a || b || null);
  function mergeStates(local, inc) {
    const m = sanitize(JSON.parse(JSON.stringify(local)));
    m.v = local.v;
    Object.keys(inc.solved).forEach((id) => { m.solved[id] = mergeSolved(own(m.solved, id), inc.solved[id]); });
    Object.keys(inc.lessonsEver).forEach((id) => { m.lessonsEver[id] = true; });
    Object.keys(inc.viewed).forEach((id) => { m.viewed[id] = has(m.viewed, id) ? minDay(m.viewed[id], inc.viewed[id]) : inc.viewed[id]; });
    ['attempts', 'hintsUsed'].forEach((k) => Object.keys(inc[k]).forEach((id) => { m[k][id] = Math.max(own(m[k], id) || 0, inc[k][id]); }));
    Object.keys(inc.revealed).forEach((id) => { m.revealed[id] = true; });
    Object.keys(inc.review).forEach((id) => {
      const a = own(m.review, id), b = inc.review[id];
      if (!a || b.step > a.step || (b.step === a.step && b.due < a.due)) m.review[id] = Object.assign({}, b);
    });
    Object.keys(inc.activity).forEach((d) => {
      const a = own(m.activity, d) || { tasks: 0, lessons: 0 }, b = inc.activity[d];
      m.activity[d] = { tasks: Math.max(a.tasks, b.tasks), lessons: Math.max(a.lessons, b.lessons) };
    });
    m.bestRank = Math.min(RANKS.length - 1, Math.max(local.bestRank, rankIndex(statsOf(m)))); // bestRank из файла не берём
    return m;
  }
  function parseExport(json) {
    let data = json;
    if (typeof json === 'string') {
      if (json.length > MAX_IMPORT) return { ok: false, error: App.t('progress.import.tooBig') };
      try { data = JSON.parse(json); } catch (e) { return { ok: false, error: App.t('progress.import.notJson') }; }
    }
    if (!isObj(data)) return { ok: false, error: App.t('progress.import.notExport') };
    if (data.app !== APP_ID && !LEGACY_APP_IDS.includes(data.app)) return { ok: false, error: App.t('progress.import.otherApp') };
    if (count(data.version, 1) > EXPORT_VERSION) return { ok: false, error: App.t('progress.import.newer') };
    if (!isObj(data.progress)) return { ok: false, error: App.t('progress.import.noProgress') };
    if (count(data.progress.v, 1) > VERSION) return { ok: false, error: App.t('progress.import.progressNewer') };
    return { ok: true, data };
  }

  /* Записалось ли значение в localStorage (store.set глотает переполнение). Без localStorage — проверить нечем, считаем да. */
  function persisted(key, value) {
    let ls;
    try { ls = window.localStorage; if (!ls) return true; } catch (e) { return true; }
    try { return ls.getItem('xl.' + key) === (value == null ? null : JSON.stringify(value)); } catch (e) { return true; }
  }

  /* ---------- Публичный API ---------- */
  const Progress = {
    VERSION, RANKS, LEVEL_POINTS, HINT_PENALTY, MIN_SHARE, REVIEW_INTERVALS: INTERVALS, GOAL_FIELDS, APP_ID, EXPORT_VERSION, NOTE_MAX, DRAFT_MAX,
    dayKey, addDays, plural, pointsText, scorePoints, penaltyReason, seededShuffle,

    /* Решено / пройдено */
    isSolved(id) { return !!own(state.solved, id); },
    solvedCount() { return Object.keys(state.solved).filter(taskKnown).length; },
    solvedInfo(id) { const r = own(state.solved, id); return r ? Object.assign({}, r, r.points == null ? { points: pointsOf(state, id, taskOf(id)) } : null) : null; },
    status(id) { return own(state.solved, id) ? 'solved' : own(state.attempts, id) || own(state.hintsUsed, id) ? 'started' : 'new'; },
    /*
     * Отметить верное решение (id или объект задания) →
     * { first, points, base, hints, revealed, reason, countsForStreak, review: null | { added?, done, step, nextStep, due, reason? } }.
     */
    markSolved(x) {
      const task = taskOf(x);
      const id = isObj(x) ? x.id : x;
      if (!id) return null;
      const today = dayKey();
      const first = !own(state.solved, id);
      let review = null;
      const rv = !first && own(state.review, id);
      if (rv && rv.due <= today) {
        if (rv.step >= INTERVALS.length) { delete state.review[id]; review = { step: rv.step, done: true, nextStep: null, due: null }; }
        else {
          const nextStep = rv.step + 1, due = addDays(today, INTERVALS[nextStep - 1]);
          state.review[id] = { step: nextStep, due, kind: rv.kind };
          review = { step: rv.step, done: false, nextStep, due };
        }
      }
      if (!first) {
        if (review) bumpActivity(state, today, 'tasks');
        save();
        return { first: false, points: 0, base: 0, hints: 0, revealed: false, reason: '', countsForStreak: !!review, review };
      }
      const kind = hardKind(id, task);
      if (kind) {
        state.review[id] = { step: 1, due: addDays(today, INTERVALS[0]), kind };
        review = { step: 0, done: false, nextStep: 1, due: state.review[id].due, added: true, reason: REVIEW_REASONS[kind] };
      }
      const base = basePoints(task);
      const hints = hintsFor(state, task, id);
      const revealed = !!own(state.revealed, id);
      const points = scorePoints(base, hints, revealed);
      state.solved[id] = { at: today, attempts: (own(state.attempts, id) || 0) + 1, points, base, hints, revealed };
      if (!revealed) bumpActivity(state, today, 'tasks');
      const idx = rankIndex(statsOf(state));
      if (idx > state.bestRank) state.bestRank = idx;
      save();
      return { first: true, points, base, hints, revealed, reason: points < base ? penaltyReason(hints, revealed) : '', countsForStreak: !revealed, review };
    },
    /* «+15 (−25% за подсказку)». */
    pointsLabel(info) { return info ? '+' + (info.points || 0) + (info.reason ? ` (${info.reason})` : '') : ''; },
    /* Сколько очков даст задание сейчас (для решённого — сколько получено). */
    potentialPoints(x) {
      const task = taskOf(x);
      const id = isObj(x) ? x.id : x;
      const r = own(state.solved, id);
      if (r) return pointsOf(state, id, task);
      return scorePoints(basePoints(task), hintsFor(state, task, id), !!own(state.revealed, id));
    },
    isViewed(id) { return has(state.viewed, id); },
    viewedCount() { return Object.keys(state.viewed).filter(lessonKnown).length; },
    markViewed(id) {
      if (!id || has(state.viewed, id)) return false;
      state.viewed[id] = dayKey();
      if (!own(state.lessonsEver, id)) { state.lessonsEver[id] = true; bumpActivity(state, state.viewed[id], 'lessons'); }
      save();
      return true;
    },
    unmarkViewed(id) {
      if (!has(state.viewed, id)) return false;
      delete state.viewed[id];
      save();
      return true;
    },

    /* Попытки, подсказки, эталон */
    /* Неудачная проверка → число неудачных; если повторение уже пора делать — шаг 1, завтра. */
    recordAttempt(id) {
      state.attempts[id] = (own(state.attempts, id) || 0) + 1;
      const today = dayKey();
      const rv = own(state.review, id);
      if (rv && rv.due <= today) state.review[id] = { step: 1, due: addDays(today, 1), kind: rv.kind };
      save();
      return state.attempts[id];
    },
    attempts(id) { return own(state.attempts, id) || 0; },
    openHint(id) { state.hintsUsed[id] = (own(state.hintsUsed, id) || 0) + 1; save(); return state.hintsUsed[id]; },
    useHint(id) { return Progress.openHint(id); },
    hintsUsed(id) { return own(state.hintsUsed, id) || 0; },
    reveal(id) { state.revealed[id] = true; save(); },
    isRevealed(id) { return !!own(state.revealed, id); },

    /* Очки и ранги */
    totalPoints() { return statsOf(state).points; },
    rankStats() { return statsOf(state); },
    rankFor,
    rank() { return rankFor(statsOf(state), state.bestRank); },

    /* Активность и серия */
    streak() {
      const days = new Set(Object.keys(state.activity));
      const today = dayKey();
      let cursor = days.has(today) ? today : addDays(today, -1);
      let current = 0;
      while (days.has(cursor)) { current++; cursor = addDays(cursor, -1); }
      let best = 0, run = 0, prev = null;
      [...days].sort().forEach((d) => { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; });
      return { current, best, activeToday: days.has(today) };
    },
    /* [{ day, active, tasks, lessons, solved, points }] от старых к новым; по умолчанию год до сегодня, не больше 1000 дней.
       tasks/lessons — засчитанные действия дня; solved/points — первые решения в этот день и очки за них. */
    activityRange(fromDay, toDay) {
      let to = validDay(toDay) ? toDay : dayKey();
      let from = validDay(fromDay) ? fromDay : addDays(to, -364);
      if (from > to) { const t = from; from = to; to = t; }
      if (dayNum(to) - dayNum(from) > 999) from = addDays(to, -999);
      const solved = {}, points = {};
      Object.keys(state.solved).forEach((id) => {
        const r = state.solved[id];
        if (!r.at || !taskKnown(id)) return;
        solved[r.at] = (solved[r.at] || 0) + 1;
        points[r.at] = (points[r.at] || 0) + pointsOf(state, id, App.tasks.get(id));
      });
      const out = [];
      for (let d = from; d <= to; d = addDays(d, 1)) {
        const a = own(state.activity, d);
        out.push({ day: d, active: !!a, tasks: a ? a.tasks : 0, lessons: a ? a.lessons : 0, solved: solved[d] || 0, points: points[d] || 0 });
      }
      return out;
    },
    activity(n) { const to = dayKey(); return Progress.activityRange(addDays(to, -(Math.max(1, Math.floor(n) || 1) - 1)), to); },
    /* Решённые (только существующие), новые сначала: [{ id, title, module, level, kind, at, points, base, hints, revealed }]. */
    solvedList() {
      return Object.keys(state.solved).filter(taskKnown).map((id) => {
        const t = App.tasks.get(id), r = state.solved[id];
        return { id, title: t.title, module: t.module, level: t.level, kind: t.kind, at: r.at || null, points: pointsOf(state, id, t), base: r.base || basePoints(t), hints: r.hints || 0, revealed: r.revealed === true };
      }).sort((a, b) => {
        if (a.at !== b.at) { if (!a.at) return 1; if (!b.at) return -1; return a.at < b.at ? 1 : -1; }
        return orderOf(a.id) - orderOf(b.id);
      });
    },

    /* Повторение */
    reviewQueue(today) { const d = day(today) || dayKey(); return reviewItems((r) => r.due <= d); },
    reviewUpcoming() { const d = dayKey(); return reviewItems((r) => r.due > d); },
    reviewCount() { return Progress.reviewQueue().length; },
    reviewInfo(id) { const r = own(state.review, id); return r ? { step: r.step, due: r.due, kind: r.kind, reason: REVIEW_REASONS[r.kind], isDue: r.due <= dayKey() } : null; },

    /* Рекомендация «что дальше» по порядку курса: { type: 'lesson'|'task', id, title, moduleId, moduleTitle, reason } | null. */
    recommend() {
      const mods = App.course && App.course.modules ? App.course.modules() : [];
      const tasks = App.tasks ? App.tasks.all() : [];
      for (const m of mods) {
        const mt = tasks.filter((t) => t.module === m.number && !own(state.solved, t.id));
        const pick = (type, item, reason) => ({ type, id: item.id, title: item.title, moduleId: m.id, moduleTitle: m.title, reason });
        for (const l of m.lessons) {
          if (!has(state.viewed, l.id)) return pick('lesson', l, App.t('progress.rec.nextLesson'));
          const t = mt.find((x) => x.lesson === l.id);
          if (t) return pick('task', t, App.t('progress.rec.lessonTask', { title: l.title }));
        }
        if (mt.length) return pick('task', mt[0], App.t('progress.rec.moduleTask', { title: m.title }));
      }
      return null;
    },
    /* Смешанная тренировка: [taskId…] — задания kind formula/predict/choice/multi (без excel) из модулей курса
       (modules — номера или id модулей; по умолчанию все). Детерминировано по seed (по умолчанию — сегодняшняя дата). */
    mixed(opts) {
      const o = isObj(opts) ? opts : {};
      const size = Math.max(1, Math.floor(Number(o.count)) || 10);
      const mods = App.course && App.course.modules ? App.course.modules() : [];
      let nums = mods.map((m) => m.number);
      if (Array.isArray(o.modules) && o.modules.length) {
        const want = new Set(o.modules.map(String));
        nums = mods.filter((m) => want.has(String(m.number)) || want.has(String(m.id))).map((m) => m.number);
      }
      const pool = (App.tasks ? App.tasks.all() : []).filter((t) => MIXED_KINDS.includes(t.kind) && nums.includes(t.module));
      return seededShuffle(pool.map((t) => t.id), 'mixed:' + (o.seed == null ? dayKey() : o.seed)).slice(0, size);
    },

    /* Цель (xl.goal) */
    validateGoal(raw) { return validateGoal(raw, null); },
    goal() { return validateGoal(store.get(GOAL_KEY, null), null); },
    setGoal(obj) { const g = validateGoal(obj, dayKey()); if (!g) return null; store.set(GOAL_KEY, g); bus.emit('progress'); return g; },
    clearGoal() { store.set(GOAL_KEY, null); bus.emit('progress'); },
    /* { items: [{ key, label, have, need, pct, done }], done } | null; have — засчитанные задания за сегодня / эту неделю (с понедельника). */
    goalProgress() {
      const g = Progress.goal();
      if (!g) return null;
      const today = dayKey();
      const tasksOn = (d) => { const a = own(state.activity, d); return a ? a.tasks : 0; };
      let week = 0;
      for (let d = weekStart(today); d <= today; d = addDays(d, 1)) week += tasksOn(d);
      const have = { perDay: tasksOn(today), perWeek: week };
      const items = GOAL_FIELDS.filter((f) => g[f.key] > 0).map((f) => ({
        key: f.key, label: f.label, have: have[f.key], need: g[f.key],
        pct: Math.min(100, Math.floor((have[f.key] / g[f.key]) * 100)), done: have[f.key] >= g[f.key]
      }));
      return { items, done: items.every((x) => x.done) };
    },

    /* Закладки (xl.bookmarks) */
    isBookmarked(id) { return has(bmMap(), id); },
    toggleBookmark(id) {
      if (!id || typeof id !== 'string') return false;
      const m = bmMap();
      const on = !has(m, id);
      if (on) m[id] = dayKey(); else delete m[id];
      store.set(BM_KEY, Object.keys(m).length ? m : null);
      bus.emit('progress');
      return on;
    },
    /* Известные id в порядке добавления. */
    bookmarks() { return Object.keys(bmMap()).filter((id) => !!bookmarkType(id)); },
    bookmarkType,

    /* Черновики формул и заметки */
    getDraft(id) { const v = own(textMap('drafts'), id); return typeof v === 'string' ? v : ''; },
    setDraft(id, text) { setText('drafts', id, text, DRAFT_MAX); },
    clearDraft(id) { setText('drafts', id, '', DRAFT_MAX); },
    getNote(id) { const v = own(textMap('notes'), id); return typeof v === 'string' ? v : ''; },
    setNote(id, text) { setText('notes', id, text, NOTE_MAX); },

    /* Пробные экзамены: новые сверху; очки практики не начисляются */
    exams() { return sortExams(examsList()); },
    addExam(rec) {
      const c = cleanExam(rec);
      if (!c) return null;
      const list = examsList().filter((r) => r.id !== c.id);
      list.push(c);
      store.set(EXAMS_KEY, sortExams(list));
      bus.emit('progress');
      return c;
    },
    clearExams() { store.set(EXAMS_KEY, null); bus.emit('progress'); },

    /* Экспорт / импорт */
    exportFileName() { return `edu-xlsx-progress-${dayKey()}.json`; },
    exportState() {
      const out = {
        app: APP_ID, version: EXPORT_VERSION, exportedAt: clock().toISOString(),
        progress: JSON.parse(JSON.stringify(state)),
        bookmarks: bmMap(),
        notes: cleanTexts(textMap('notes'), NOTE_MAX),
        drafts: cleanTexts(textMap('drafts'), DRAFT_MAX),
        settings: cleanSettings(store.get('settings', null)),
        exams: examsList()
      };
      const goal = Progress.goal();
      if (goal) out.goal = goal;
      const onb = App.onboarding && store.get('onboarding', null) != null ? App.onboarding.clean(store.get('onboarding', null)) : null;
      if (onb) out.onboarding = onb;
      return JSON.stringify(out, null, 2);
    },
    /*
     * Импорт → { ok: true, summary, dryRun? } | { ok: false, error }.
     * opts.mode: 'merge' (по умолчанию: решённое объединяется с лучшим результатом, закладки — объединение,
     * заметки склеиваются, черновики/настройки/цель — только если своих нет) или 'replace' (всё из файла).
     * opts.dryRun — только посчитать summary.
     */
    importState(json, opts) {
      const parsed = parseExport(json);
      if (!parsed.ok) return parsed;
      const data = parsed.data;
      const replace = !!(opts && opts.mode === 'replace');
      const inc = upgrade(data.progress).st;
      rescore(inc, taskOf, true); // очкам из файла не верим
      const incBm = {};
      if (isObj(data.bookmarks)) Object.keys(data.bookmarks).forEach((id) => { if (id && data.bookmarks[id]) incBm[id] = day(data.bookmarks[id]) || dayKey(); });
      const incNotes = cleanTexts(data.notes, NOTE_MAX);
      const incDrafts = cleanTexts(data.drafts, DRAFT_MAX);
      const incSettings = cleanSettings(data.settings);
      const incGoal = validateGoal(data.goal, dayKey());
      const incExams = cleanExams(data.exams);
      // Приветствие и тест уровня (этап 17): replace — из файла (если есть), merge — своё; результата теста нет — берём из файла.
      const cleanOnb = (v) => (App.onboarding && v != null ? App.onboarding.clean(v) : null);
      const incOnb = cleanOnb(data.onboarding), curOnb = cleanOnb(store.get('onboarding', null));
      let onboarding = curOnb;
      if (replace) { if (incOnb) onboarding = incOnb; }
      else if (!curOnb || (!curOnb.done && incOnb && incOnb.done)) onboarding = incOnb; // приветствие ещё не пройдено — из файла
      else if (!curOnb.placement && incOnb && incOnb.placement) onboarding = Object.assign({}, curOnb, { placement: incOnb.placement, showWelcome: false });

      const curBm = bmMap(), curNotes = textMap('notes'), curDrafts = textMap('drafts');
      const curSettings = isObj(store.get('settings', null)) ? store.get('settings', null) : {};
      let next, bm, notes, drafts, settings, goal;
      if (replace) {
        next = inc; next.v = VERSION; next.bestRank = rankIndex(statsOf(next)); // bestRank из файла не берём
        bm = incBm; notes = incNotes; drafts = incDrafts;
        settings = Object.assign({}, curSettings, incSettings);
        goal = incGoal;
      } else {
        next = mergeStates(state, inc);
        bm = Object.assign({}, curBm);
        Object.keys(incBm).forEach((id) => { bm[id] = has(bm, id) ? minDay(bm[id], incBm[id]) : incBm[id]; });
        notes = Object.assign({}, curNotes);
        Object.keys(incNotes).forEach((id) => { const t = mergeNote(typeof own(notes, id) === 'string' ? notes[id] : '', incNotes[id]); if (t) notes[id] = t; });
        drafts = Object.assign({}, curDrafts);
        Object.keys(incDrafts).forEach((id) => { if (typeof own(drafts, id) !== 'string' || !drafts[id].trim()) drafts[id] = incDrafts[id]; });
        settings = Object.assign({}, curSettings);
        Object.keys(incSettings).forEach((k) => { if (settings[k] === undefined) settings[k] = incSettings[k]; });
        goal = Progress.goal() || incGoal;
      }

      const before = statsOf(state).points, after = statsOf(next).points;
      const solvedBefore = Object.keys(state.solved).filter(taskKnown).length;
      const solvedAfter = Object.keys(next.solved).filter(taskKnown).length;
      const bmBefore = Object.keys(curBm).filter((id) => bookmarkType(id)).length;
      const bmAfter = Object.keys(bm).filter((id) => bookmarkType(id)).length;
      const notesChanged = Object.keys(notes).filter((id) => notes[id] !== own(curNotes, id)).length;
      const goalChanged = JSON.stringify(goal || null) !== JSON.stringify(Progress.goal() || null);
      const curExams = examsList();
      const exams = replace && data.exams !== undefined ? sortExams(incExams) : sortExams(curExams.concat(incExams.filter((r) => !curExams.some((c) => c.id === r.id))));
      const parts = [];
      const diff = (n, key) => { if (n) parts.push((n > 0 ? '+' : '−') + App.t(key, { n: Math.abs(n) })); };
      diff(solvedAfter - solvedBefore, 'progress.diff.solved');
      if (after !== before) parts.push((after > before ? '+' : '−') + pointsText(Math.abs(after - before)));
      diff(bmAfter - bmBefore, 'progress.diff.bookmarks');
      if (notesChanged) parts.push(App.t('progress.diff.notes', { n: notesChanged }));
      diff(exams.length - curExams.length, 'progress.diff.exams');
      if (goalChanged) parts.push(App.t('progress.diff.goal'));
      const summary = {
        mode: replace ? 'replace' : 'merge',
        exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : null,
        solvedInFile: Object.keys(inc.solved).filter(taskKnown).length,
        solvedBefore, solvedAfter, pointsBefore: before, pointsAfter: after,
        bookmarksBefore: bmBefore, bookmarksAfter: bmAfter, notesChanged, goalChanged,
        text: parts.length ? App.t(replace ? 'progress.import.willChange' : 'progress.import.willAdd', { list: parts.join(', ') }) : App.t('progress.import.nothingNew')
      };
      if (opts && opts.dryRun) return { ok: true, summary, dryRun: true };

      const nextState = sanitize(next); nextState.v = next.v;
      // После импорта с прогрессом приветствие уже не нужно: done → true (этап 17).
      const nonEmpty = (o) => isObj(o) && Object.keys(o).length > 0;
      const hasProg = ['solved', 'attempts', 'viewed', 'lessonsEver'].some((k) => nonEmpty(nextState[k])) || nonEmpty(bm) || nonEmpty(notes) || nonEmpty(drafts) || !!goal || exams.length > 0;
      if (App.onboarding && hasProg && !(onboarding && onboarding.done === true)) onboarding = Object.assign(onboarding || App.onboarding.defaults(), { done: true, showWelcome: false });
      const rawOnb = store.get('onboarding', null);
      const onbNewer = isObj(rawOnb) && typeof rawOnb.version === 'number' && rawOnb.version > 1; // формат новее — не трогаем
      const writes = [[KEY, nextState], [EXAMS_KEY, exams.length ? exams : null], [BM_KEY, Object.keys(bm).length ? bm : null], ['notes', Object.keys(notes).length ? notes : null],
        ['drafts', Object.keys(drafts).length ? drafts : null], ['settings', Object.keys(settings).length ? settings : null], [GOAL_KEY, goal || null]];
      if (!onbNewer) writes.push(['onboarding', onboarding || null]);
      const prev = writes.map(([k]) => [k, store.get(k, null)]);
      writes.forEach(([k, v]) => store.set(k, v));
      if (!writes.every(([k, v]) => persisted(k, v))) {
        prev.forEach(([k, v]) => store.set(k, v)); // откат: прежние значения помещались
        return { ok: false, error: App.t('progress.import.noSpace') };
      }
      state = nextState;
      orderCache = null;
      try { if (App.personalize && App.personalize.apply) App.personalize.apply(); } catch (e) { /* оформление не мешает импорту */ }
      bus.emit('progress');
      return { ok: true, summary };
    },

    /* Сброс прогресса (заметки, черновики, закладки и цель — записи ученика, их не трогаем) */
    reset() { state = sanitize(null); save(); },
    snapshot() { return JSON.parse(JSON.stringify(state)); },
    _setClock(fn) { clock = fn || (() => new Date()); },
    _reload() { state = load(); orderCache = null; },
    _migrations: MIGRATIONS,
    _migrate1to2: migrate1to2,
    _mergeStates: mergeStates
  };
  App.progress = Progress;
})();
