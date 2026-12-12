/*
 * Языки интерфейса и контента (этап 16). Подключается сразу после core/util.js, затем словари i18n/<lang>/<zone>.js.
 *
 * Язык — xl.settings.lang: 'ru' | 'en' | 'pl'; нет значения или неизвестное → 'ru'.
 *
 * Строки интерфейса:
 *   App.t(key, params?)            — строка текущего языка. Ключи точечные, по месту: 'settings.lang.title'.
 *                                    Подстановки {name} из params; множественное число — значение-объект
 *                                    { one, few, many, other } и params.n (форма по Intl.PluralRules).
 *                                    Нет ключа в языке → русский; нет и там → сам ключ (+ console.warn один раз).
 *   App.i18n.add(lang, { 'a.b': 'строка', 'a.n': { one: '…', few: '…', many: '…', other: '…' } })
 *                                  — словарь ПЛОСКИЙ (ключ → строка | объект форм). Зоны: core, views-a, views-b;
 *                                    у каждой зоны три файла ru/en/pl с одинаковым набором ключей.
 *   App.i18n.lang() / setLang(l) / langs / LABELS / has(key, lang?) / apply(root)
 *     apply(root) — статичная разметка: data-i18n="key" → textContent; data-i18n-attr="title:key;aria-label:key2".
 *
 * Контент (уроки, модули, задания, справочник, глоссарий, ui-terms) — накладки по id, только текстовые поля:
 *   App.i18n.content(lang, { modules: { id: {…} }, lessons, tasks, entries, categories, glossary, uiTerms })
 *   App.i18n.applyContent()        — один раз при запуске (boot): переведённые поля поверх русских, на месте;
 *                                    у элемента без перевода (язык не ru) — item.untranslated = true.
 *   App.i18n.isUntranslated(item)  — для пометки App.t('i18n.untranslated').
 * Файлы накладок: app/js/data/<lang>/*.js — перечислены в CONTENT_FILES ниже и подключаются (document.write,
 * работает из file://) только для выбранного языка.
 */
(function () {
  const App = (window.App = window.App || {});
  const LANGS = ['ru', 'en', 'pl'];
  /* Подписи языков — каждая на своём языке (не переводятся). */
  const LABELS = { ru: 'Русский', en: 'English', pl: 'Polski' };
  /* Файлы накладок контента по языкам (пути относительно app/). Пополняются на этапах перевода 20–24. */
  /* Файлы справочника (data/reference/NN-*.js): накладка на языке — data/<lang>/ref-NN-*.js (этап 22);
     10-functions — три файла: math / statistical / logical + information. */
  const REF_FILES = ['10-functions', '10-functions-2', '10-functions-3', '11-text', '12-date', '14-lookup', '15-tables', '16-dynamic', '17-pivots', '18-lambda',
    '19-finance', '20-errors', '21-power-query', '22-data-model', '23-automation', '30-interface', '40-shortcuts'];
  const CONTENT_FILES = {
    ru: [],
    en: ['js/data/en/glossary.js', 'js/data/en/ui-terms.js']
      .concat(Array.from({ length: 18 }, (_, n) => 'js/data/en/m' + String(n).padStart(2, '0') + '.js'), ['js/data/en/m17-mo200.js', 'js/data/en/m17-mo201.js'],
        REF_FILES.map((f) => 'js/data/en/ref-' + f + '.js')),
    pl: []
  };

  const dicts = { ru: {}, en: {}, pl: {} };
  const warned = new Set();
  const overlays = { ru: [], en: [], pl: [] };
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  function lang() {
    let l = null;
    try { l = App.util && App.util.settings ? App.util.settings.get('lang', null) : null; } catch (e) { l = null; }
    return LANGS.includes(l) ? l : 'ru';
  }

  function add(l, dict) {
    if (!LANGS.includes(l) || !dict || typeof dict !== 'object') return;
    Object.keys(dict).forEach((k) => { dicts[l][k] = dict[k]; });
  }

  function has(key, l) { return own(dicts[l || lang()] || {}, key); }

  const pluralCache = {};
  function pluralForm(l, n) {
    try {
      if (!pluralCache[l]) pluralCache[l] = new Intl.PluralRules(l);
      return pluralCache[l].select(n);
    } catch (e) { return n === 1 ? 'one' : 'other'; }
  }

  function format(s, params) {
    if (!params) return s;
    return s.replace(/\{(\w+)\}/g, (m, name) => (own(params, name) && params[name] != null ? String(params[name]) : m));
  }

  function t(key, params) {
    const cur = lang();
    let l = cur;
    let v = own(dicts[cur], key) ? dicts[cur][key] : undefined;
    if (v === undefined && own(dicts.ru, key)) { v = dicts.ru[key]; l = 'ru'; }
    if (v === undefined) {
      if (!warned.has(key)) { warned.add(key); if (typeof console !== 'undefined') console.warn('i18n: нет ключа ' + key); }
      return key;
    }
    if (v && typeof v === 'object') {
      const n = params && typeof params.n === 'number' ? params.n : Number(params && params.n);
      const form = isFinite(n) ? pluralForm(l, Math.abs(n)) : 'other';
      v = v[form] != null ? v[form] : v.other != null ? v.other : v.many != null ? v.many : Object.values(v)[0];
    }
    return format(String(v), params);
  }

  function setLang(l) {
    if (!LANGS.includes(l) || l === lang()) return false;
    App.util.settings.set('lang', l);
    if (App.util.store.flush) App.util.store.flush();
    // Перезагрузка: словари контента подключаются только для выбранного языка, все модули перерисуются с нуля.
    if (typeof location !== 'undefined' && location.reload) location.reload();
    return true;
  }

  function apply(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t(node.getAttribute('data-i18n')); });
    root.querySelectorAll('[data-i18n-attr]').forEach((node) => {
      node.getAttribute('data-i18n-attr').split(';').forEach((pair) => {
        const i = pair.indexOf(':');
        if (i > 0) node.setAttribute(pair.slice(0, i).trim(), t(pair.slice(i + 1).trim()));
      });
    });
  }

  /* ---------- Накладки контента ---------- */
  /* Только текстовые поля: структура заданий (лист, эталон, варианты), id, ссылки — не накладываются. */
  const TEXT_FIELDS = {
    modules: ['title', 'summary', 'description'],
    lessons: ['title', 'goal', 'body', 'steps', 'summary'],
    categories: ['title', 'description'],
    entries: ['title', 'summary', 'description', 'returns', 'notes', 'keywords', 'args', 'examples', 'keys', 'since', 'mac', 'win'],
    tasks: ['title', 'prompt', 'hint', 'hints', 'explain', 'explanation', 'summary', 'goal', 'question', 'steps', 'answerHint', 'forbidMessage', 'requireMessage', 'options', 'sheetText', 'strings'],
    glossary: ['title', 'short', 'example'],
    uiTerms: ['where', 'what', 'mac', 'win']
  };

  const EXAMPLE_FIELDS = ['title', 'explain', 'result', 'formula', 'sheet'];

  function content(l, overlay) {
    if (!LANGS.includes(l) || !overlay || typeof overlay !== 'object') return;
    overlays[l].push(overlay);
  }

  /* Наложить переведённые поля на объект на месте. args — массив: накладываются только описания по индексу. */
  function mergeInto(item, tr, fields) {
    fields.forEach((f) => {
      if (!own(tr, f) || tr[f] == null) return;
      if (f === 'options') {
        // Варианты ответа: только той же длины (answer — индекс, порядок не меняется).
        if (Array.isArray(item.options) && Array.isArray(tr.options) && tr.options.length === item.options.length) item.options = tr.options.slice();
      } else if (f === 'strings') {
        applyStrings(item, tr.strings);
      } else if (f === 'sheetText') {
        // Подписи мини-листа: только поверх текстовых ячеек исходного sheet.cells (числа и формулы не трогаем).
        const cells = item.sheet && item.sheet.cells;
        if (!cells || typeof tr.sheetText !== 'object') return;
        const next = Object.assign({}, cells);
        Object.keys(tr.sheetText).forEach((ref) => {
          if (typeof cells[ref] === 'string' && cells[ref][0] !== '=' && typeof tr.sheetText[ref] === 'string' && tr.sheetText[ref][0] !== '=') next[ref] = tr.sheetText[ref];
        });
        item.sheet = Object.assign({}, item.sheet, { cells: next });
      } else if (f === 'examples') {
        // Примеры статьи: по индексу; формула и лист — только если в них есть текст на языке (verify-content пересчитает).
        if (Array.isArray(item.examples) && Array.isArray(tr.examples) && tr.examples.length === item.examples.length) {
          item.examples = item.examples.map((x, i) => (tr.examples[i] && x && typeof x === 'object' ? Object.assign({}, x, pick(tr.examples[i], EXAMPLE_FIELDS)) : x));
        }
      } else if (f === 'keys') {
        if (item.keys && typeof item.keys === 'object' && typeof tr.keys === 'object') item.keys = Object.assign({}, item.keys, pick(tr.keys, ['mac', 'win']));
      } else if (f === 'args' && Array.isArray(item.args) && Array.isArray(tr.args)) {
        item.args = item.args.map((a, i) => (tr.args[i] && a && typeof a === 'object' ? Object.assign({}, a, pick(tr.args[i], ['desc', 'description', 'text'])) : a));
      } else item[f] = tr[f];
    });
  }
  /* strings: { 'Да': 'Yes' } — строки-ответы задания на языке перевода. Заменяются целиком: строковые литералы "…"
     в solution / formula / refFormula / names[].formula и в формулах ячеек, текстовые значения ячеек листа и
     скрытых вариантов. Так эталон и ответ ученика говорят на одном языке, а проверка по результату не меняется. */
  function applyStrings(item, map) {
    if (!map || typeof map !== 'object') return;
    const has = (v) => typeof v === 'string' && own(map, v) && typeof map[v] === 'string' && map[v][0] !== '=';
    const inFormula = (f) => (typeof f === 'string' && f[0] === '=' ? f.replace(/"((?:[^"]|"")*)"/g, (m, body) => {
      const txt = body.replace(/""/g, '"');
      return has(txt) ? '"' + map[txt].replace(/"/g, '""') + '"' : m;
    }) : f);
    const cell = (v) => (typeof v === 'string' ? (v[0] === '=' ? inFormula(v) : has(v) ? map[v] : v) : v);
    const cellsMap = (c) => { const r = {}; Object.keys(c).forEach((k) => { r[k] = cell(c[k]); }); return r; };
    ['solution', 'formula', 'refFormula'].forEach((k) => { if (typeof item[k] === 'string') item[k] = inFormula(item[k]); });
    if (item.sheet && item.sheet.cells) {
      const sh = Object.assign({}, item.sheet, { cells: cellsMap(item.sheet.cells) });
      if (Array.isArray(sh.names)) sh.names = sh.names.map((n) => (n && typeof n.formula === 'string' ? Object.assign({}, n, { formula: inFormula(n.formula) }) : n));
      item.sheet = sh;
    }
    if (Array.isArray(item.variants)) item.variants = item.variants.map((v) => (v && typeof v === 'object' ? cellsMap(v) : v));
  }
  const pick = (o, keys) => { const r = {}; keys.forEach((k) => { if (o && own(o, k)) r[k] = o[k]; }); return r; };

  /* Собрать все объекты контента по видам (то, что уже зарегистрировано в реестрах). */
  function collect() {
    const out = { modules: [], lessons: [], categories: [], entries: [], tasks: [], glossary: [], uiTerms: [] };
    if (App.course) { out.modules = App.course.modules(); out.lessons = App.course.all(); }
    if (App.reference) { out.categories = App.reference.categories(); out.entries = App.reference.all(); }
    if (App.tasks) out.tasks = App.tasks.all();
    if (App.glossary) out.glossary = Object.keys(App.glossary).map((k) => App.glossary[k]).filter((g) => g && typeof g === 'object');
    if (App.uiTerms && App.uiTerms.all) out.uiTerms = App.uiTerms.all();
    return out;
  }

  let applied = false;
  function applyContent(force) {
    if (applied && !force) return;
    applied = true;
    const l = lang();
    // Подписи уровней заданий (App.tasks.LEVELS — общий объект данных, его читают панель и страницы практики).
    if (App.tasks && App.tasks.LEVELS) [1, 2, 3].forEach((n) => { if (has('core.level.' + n, l) || has('core.level.' + n, 'ru')) App.tasks.LEVELS[n] = t('core.level.' + n); });
    if (l === 'ru') return;
    const merged = {};
    overlays[l].forEach((ov) => Object.keys(TEXT_FIELDS).forEach((kind) => {
      if (!ov[kind]) return;
      merged[kind] = merged[kind] || {};
      Object.keys(ov[kind]).forEach((id) => { merged[kind][id] = Object.assign(merged[kind][id] || {}, ov[kind][id]); });
    }));
    const all = collect();
    Object.keys(TEXT_FIELDS).forEach((kind) => {
      const tr = merged[kind] || {};
      all[kind].forEach((item) => {
        if (!item || !item.id) return;
        if (own(tr, item.id)) { mergeInto(item, tr[item.id], TEXT_FIELDS[kind]); item.untranslated = false; }
        else item.untranslated = true;
      });
    });
  }

  App.i18n = {
    langs: LANGS.slice(),
    LABELS,
    CONTENT_FILES,
    REF_FILES,
    TEXT_FIELDS,
    EXAMPLE_FIELDS,
    lang, setLang, add, has, apply,
    content, applyContent,
    isUntranslated: (item) => !!(item && item.untranslated),
    /* Для тестов: словарь языка (копия). */
    dict: (l) => Object.assign({}, dicts[l] || {})
  };
  App.t = t;

  if (typeof document !== 'undefined' && document.documentElement) {
    const l = lang();
    document.documentElement.lang = l;
    // Накладки контента выбранного языка — синхронно, до данных и boot (document.write работает из file://).
    if (document.readyState === 'loading' && document.write) {
      (CONTENT_FILES[l] || []).forEach((f) => document.write('<script src="' + App.util.escapeHtml(f) + '"><\/script>'));
    }
  }
})();
