/*
 * Поиск по курсу, справочнику и заданиям (без DOM — работает и в Node, см. tests/unit-search.cjs).
 * Ищет по title, name (EN), всем names.* (ru, pl), ключевым словам/синонимам, краткому описанию, синтаксису и тексту.
 * Регистр и «ё/е» не важны; запрос из нескольких слов — каждое слово должно найтись.
 *   App.search.normalize(s)
 *   App.search.query(q, { limit }) → { reference: [статьи], course: [уроки], tasks: [задания] } | null (пустой запрос)
 *   App.search.reference(q) / course(q) — отдельные списки, отсортированные по релевантности.
 * Интерфейс (поле в боковой панели, ⌘K/Ctrl+K) — js/ui/sidebar.js.
 */
(function () {
  const App = (window.App = window.App || {});

  const normalize = (s) => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е');
  const text = (v) => (Array.isArray(v) ? v.join(' ') : v == null ? '' : String(v));
  const plain = (s) => (App.richtext && App.richtext.plain ? App.richtext.plain(s) : s);

  /* Баллы токена t за поле f: точное совпадение / начало / вхождение. */
  function fieldScore(f, t, exact, start, inc) {
    if (!f) return 0;
    if (f === t) return exact;
    if (f.startsWith(t)) return start;
    if (f.includes(t)) return inc;
    return 0;
  }

  function scoreToken(item, t, isRef) {
    let best = 0;
    const names = isRef ? [item.name].concat(item.names ? Object.values(item.names) : []).map(normalize) : [];
    names.forEach((n) => { best = Math.max(best, fieldScore(n, t, 100, 60, 35)); });
    best = Math.max(best, fieldScore(normalize(item.title), t, 90, 50, 30));
    // Слова внутри названия («СУММ» в «Условная сумма»).
    if (!best && normalize(item.title).split(/[^\p{L}\p{N}#.]+/u).some((w) => w.startsWith(t))) best = 25;
    if (normalize(text(item.keywords)).includes(t) || normalize(text(item.synonyms)).includes(t)) best = Math.max(best, 20);
    if (!best && normalize(plain(text(item.summary || item.goal))).includes(t)) best = 10;
    if (!best && isRef && normalize(item.syntax).includes(t)) best = 5;
    if (!best && !/^\d+$/.test(t) && normalize(plain(text(item.description || item.body))).includes(t)) best = 2;
    return best;
  }

  function rank(items, q, isRef) {
    const tokens = normalize(q).trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    const out = [];
    items.forEach((item, i) => {
      let total = 0;
      for (const t of tokens) {
        const s = scoreToken(item, t, isRef);
        if (!s) { total = 0; break; }
        total += s;
      }
      if (total) out.push({ item, total, i });
    });
    return out.sort((a, b) => b.total - a.total || a.i - b.i).map((x) => x.item);
  }

  App.search = {
    normalize,
    reference(q) { return rank(App.reference ? App.reference.all() : [], q, true); },
    course(q) { return rank(App.course ? App.course.all() : [], q, false); },
    query(q, opts) {
      if (!normalize(q).trim()) return null;
      const limit = (opts && opts.limit) || 8;
      return {
        reference: App.search.reference(q),
        course: App.search.course(q),
        tasks: App.tasks && App.tasks.search ? App.tasks.search(q, limit) : []
      };
    }
  };
})();
