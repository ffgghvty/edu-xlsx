/*
 * Реестр заданий (этап 1 — пустой, наполняется на этапах 3–4).
 * Файлы js/data/tasks/<номер>-<тема>.js вызывают App.tasks.add(task) / App.tasks.addAll([...]).
 * Формат задания — docs/ROADMAP.md §3: { id, title, kind: 'formula'|'excel'|'choice'|…, level: 1|2|3, module?, … }.
 * id заданий не переименовываем: на них держится прогресс (xl.progress).
 */
(function () {
  const App = (window.App = window.App || {});
  const list = [];
  const byId = new Map();
  const LEVELS = { 1: 'лёгкое', 2: 'среднее', 3: 'сложное' };

  const norm = (s) => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е');

  App.tasks = {
    LEVELS,
    add(task) {
      if (!task || !task.id) return;
      if (byId.has(task.id)) { if (typeof console !== 'undefined') console.warn('Duplicate task id:', task.id); return; }
      const t = Object.assign({ number: list.length + 1 }, task);
      byId.set(t.id, t);
      list.push(t);
    },
    addAll(arr) { (arr || []).forEach((t) => App.tasks.add(t)); },
    all() { return list.slice(); },
    get(id) { return byId.get(id); },
    /* Простой поиск по названию и id для боковой панели (не больше n результатов). */
    search(query, n) {
      const q = norm(query).trim();
      if (!q) return [];
      return list.filter((t) => norm(t.title).includes(q) || norm(t.id).includes(q)).slice(0, n || 8);
    }
  };
})();
