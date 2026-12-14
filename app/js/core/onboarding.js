/*
 * Приветствие и результат теста уровня (этап 17) — ключ хранилища xl.onboarding (старые xl.* не трогаем):
 *   { version: 1, done: bool, showWelcome: bool, excel: { os: 'mac'|'win', uiLang: 'en'|'ru'|'pl' },
 *     placement: null | { date, level, start: '<lessonId>', blocks: { b1: 'know'|'weak'|'new', … },
 *                         modules: { m04: 'know'|'weak'|'new', … }, answers: { <qid>: bool }, topics?: [строки] } }
 *
 *   App.onboarding.get()            → проверенный объект (ключа нет → migrate());
 *   App.onboarding.save(patch)      → слить patch (excel — по полям), проверить, записать; вернуть сохранённое;
 *   App.onboarding.needsWelcome()   → done не true или showWelcome (по умолчанию включено; выключается после теста,
 *                                     выбора «Я новичок» или галочкой в Настройках — этап 29);
 *   App.onboarding.migrate()        → ключа нет, но есть прогресс (решённые/попытки в xl.progress, xl.goal, xl.exams,
 *                                     xl.lastRoute не '#/' и не '#/welcome…',
 *                                     xl.bookmarks / xl.notes / xl.drafts, просмотренные уроки) → записать { done: true, showWelcome: false };
 *                                     ключ новее (version > 1) не перезаписывается; вызывать ДО того, как роутер запишет lastRoute первого запуска;
 *   App.onboarding.skippable(n)     → модуль n (число или id 'm04-logic') отмечен know в результате теста;
 *   App.onboarding.clean(v)         → проверенный объект или null (для импорта прогресса).
 */
(function () {
  const { store } = App.util;
  const KEY = 'onboarding';
  const VERSION = 1;
  const OS = ['mac', 'win'];
  const UI_LANGS = ['en', 'ru', 'pl'];
  const LEVELS = ['basic', 'middle', 'advanced', 'expert'];
  const STATUSES = ['know', 'weak', 'new'];
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const isStr = (v) => typeof v === 'string';
  const MAX_STR = 200;

  function defaults() {
    const os = App.util.platform ? App.util.platform() : (App.util.isMac ? 'mac' : 'win');
    return { version: VERSION, done: false, showWelcome: true, excel: { os, uiLang: 'en' }, placement: null };
  }

  function cleanStatusMap(v, keyRe) {
    const out = {};
    if (!isObj(v)) return out;
    Object.keys(v).forEach((k) => { if (keyRe.test(k) && STATUSES.includes(v[k])) out[k] = v[k]; });
    return out;
  }

  function cleanPlacement(p) {
    if (!isObj(p)) return null;
    if (!LEVELS.includes(p.level)) return null;
    const blocks = cleanStatusMap(p.blocks, /^b[1-8]$/);
    if (!Object.keys(blocks).length) return null;
    const answers = {};
    if (isObj(p.answers)) Object.keys(p.answers).forEach((k) => { if (k.length <= MAX_STR && typeof p.answers[k] === 'boolean') answers[k] = p.answers[k]; });
    const out = {
      date: isStr(p.date) && /^\d{4}-\d{2}-\d{2}/.test(p.date) ? p.date.slice(0, 10) : null,
      level: p.level,
      start: isStr(p.start) && p.start.length <= MAX_STR ? p.start : null,
      blocks,
      modules: cleanStatusMap(p.modules, /^m\d{2}$/),
      answers
    };
    if (Array.isArray(p.topics)) out.topics = p.topics.filter((t) => isStr(t) && t && t.length <= MAX_STR).slice(0, 50);
    return out;
  }

  /* Проверенный объект или null (значение не похоже на onboarding). */
  function clean(v) {
    if (!isObj(v)) return null;
    if (typeof v.version === 'number' && v.version > VERSION) return null; // формат новее приложения — не трогаем
    const d = defaults();
    const ex = isObj(v.excel) ? v.excel : {};
    return {
      version: VERSION,
      done: v.done === true,
      showWelcome: v.showWelcome === true,
      excel: { os: OS.includes(ex.os) ? ex.os : d.excel.os, uiLang: UI_LANGS.includes(ex.uiLang) ? ex.uiLang : d.excel.uiLang },
      placement: cleanPlacement(v.placement)
    };
  }

  function hasProgress() {
    const p = store.get('progress', null);
    const nonEmpty = (o) => isObj(o) && Object.keys(o).length > 0;
    if (isObj(p) && ['solved', 'attempts', 'viewed', 'lessonsEver', 'hintsUsed', 'revealed', 'review'].some((k) => nonEmpty(p[k]))) return true;
    if (['bookmarks', 'notes', 'drafts'].some((k) => nonEmpty(store.get(k, null)))) return true;
    if (isObj(store.get('goal', null))) return true;
    const ex = store.get('exams', null);
    if (Array.isArray(ex) && ex.length) return true;
    const last = store.get('lastRoute', null);
    if (isStr(last) && last !== '#/' && last !== '#' && last !== '' && !/^#\/welcome(\/|$)/.test(last)) return true;
    return false;
  }

  function migrate() {
    const raw = store.get(KEY, null);
    if (raw != null) {
      const c = clean(raw);
      if (c) return c;
      if (isNewer(raw)) return defaults(); // формат новее приложения — не перезаписываем, умолчания только в памяти
    }
    if (hasProgress()) {
      const o = Object.assign(defaults(), { done: true, showWelcome: false });
      store.set(KEY, o);
      return o;
    }
    return defaults();
  }

  function get() { return migrate(); }
  const isNewer = (v) => isObj(v) && typeof v.version === 'number' && v.version > VERSION;

  function save(patch) {
    const cur = get();
    const p = isObj(patch) ? patch : {};
    const ex = isObj(p.excel) ? p.excel : {};
    const excel = { os: OS.includes(ex.os) ? ex.os : cur.excel.os, uiLang: UI_LANGS.includes(ex.uiLang) ? ex.uiLang : cur.excel.uiLang }; // неверное — прежнее
    const merged = Object.assign({}, cur, p, { excel });
    if (p.placement === null) merged.placement = null;
    const next = clean(merged) || cur;
    if (isNewer(store.get(KEY, null))) return next; // не затираем формат новее приложения
    store.set(KEY, next);
    if (App.util.bus) App.util.bus.emit('onboarding', next);
    return next;
  }

  function needsWelcome() {
    const o = get();
    return o.done !== true || o.showWelcome === true;
  }

  function moduleNumber(m) {
    if (typeof m === 'number' && isFinite(m)) return Math.trunc(m);
    if (isStr(m)) { const r = /^m?(\d{1,2})/.exec(m); if (r) return Number(r[1]); }
    return null;
  }

  function skippable(m) {
    const n = moduleNumber(m);
    if (n == null) return false;
    const p = get().placement;
    return !!(p && p.modules[(n < 10 ? 'm0' : 'm') + n] === 'know');
  }

  App.onboarding = { KEY, VERSION, get, save, needsWelcome, migrate, skippable, clean, hasProgress, defaults };
})();
