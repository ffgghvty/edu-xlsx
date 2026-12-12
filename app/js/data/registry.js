/*
 * Реестры контента: курс (App.course) и справочник (App.reference). Форматы — docs/ROADMAP.md §3.
 *
 * Курс: файл js/data/course/NN-имя.js вызывает App.course.module({ id, number, title, level, summary, lessons: [...] }).
 *   Урок: { id, title, minutes, goal, body, steps?, practice?: [taskId], checkedIn?, uiCheck?, platform?: 'windows' }.
 *   URL урока — #/l/<id>.
 * Справочник: файл js/data/reference/NN-имя.js вызывает App.reference.category({ id, title, order, description, entries: [...] }).
 *   Статья: { id, kind: 'function'|'feature'|'ui'|'error'|'shortcut'|'concept', name (EN), names?: { ru, pl }, title (RU), summary,
 *   syntax?, args?, returns?, description, examples?, notes?, related?, keywords?, since?, platform?, engine: true|false }.
 *   URL статьи — #/e/<id>.
 * id модулей, уроков и статей не переименовываем (на них держится прогресс и закладки).
 */
(function () {
  const App = (window.App = window.App || {});
  const warn = (...a) => { if (typeof console !== 'undefined') console.warn(...a); };

  /* ---------- Курс ---------- */
  const modules = [];
  const lessons = new Map();
  App.course = {
    module(def) {
      const mod = Object.assign({}, def, { lessons: [] });
      (def.lessons || []).forEach((l) => {
        const lesson = Object.assign({ practice: [] }, l, { module: mod.id });
        if (lessons.has(lesson.id)) { warn('Duplicate lesson id:', lesson.id); return; }
        lessons.set(lesson.id, lesson);
        mod.lessons.push(lesson);
      });
      modules.push(mod);
      modules.sort((a, b) => (a.number || 0) - (b.number || 0));
    },
    modules() { return modules; },
    getModule(id) { return modules.find((m) => m.id === id); },
    get(id) { return lessons.get(id); },
    all() { return modules.flatMap((m) => m.lessons); },
    first() { const m = modules.find((x) => x.lessons.length); return m ? m.lessons[0] : undefined; }
  };

  /* ---------- Справочник ---------- */
  const categories = [];
  const entries = new Map();
  App.reference = {
    category(def) {
      const cat = Object.assign({}, def, { entries: [] });
      (def.entries || []).forEach((e) => {
        const entry = Object.assign({ examples: [], notes: [], related: [], keywords: [], args: [], engine: false }, e, { category: cat.id });
        if (entries.has(entry.id)) { warn('Duplicate entry id:', entry.id); return; }
        entries.set(entry.id, entry);
        cat.entries.push(entry);
      });
      categories.push(cat);
      categories.sort((a, b) => (a.order || 0) - (b.order || 0));
    },
    categories() { return categories; },
    get(id) { return entries.get(id); },
    getCategory(id) { return categories.find((c) => c.id === id); },
    all() { return Array.from(entries.values()); },
    first() { const c = categories.find((x) => x.entries.length); return c ? c.entries[0] : undefined; },
    /* Подпись под именем функции на текущем языке: names[lang]; для en и при отсутствии перевода — null. */
    localName(entry, lang) {
      const l = lang || (App.i18n ? App.i18n.lang() : 'ru');
      if (!entry || !entry.names || l === 'en') return null;
      return entry.names[l] || null;
    }
    // Поиск — App.search (js/ui/search.js).
  };
})();
