/*
 * Боковая панель: три раздела («Курс / Справочник / Задания»), поиск и дерево выбранного раздела.
 * Поиск (⌘K / Ctrl+K) — поле в панели; результаты заменяют дерево. ↑/↓ — по результатам, Enter — открыть,
 * Esc — очистить и вернуть фокус туда, где он был до ⌘K.
 */
(function () {
  const { el, store, mod } = App.util;

  const SECTIONS = [
    { id: 'course',    route: '#/course',   title: App.t('nav.course'), icon: 'course' },
    { id: 'reference', route: '#/ref',      title: App.t('nav.reference'), icon: 'book' },
    { id: 'practice',  route: '#/practice', title: App.t('nav.tasks'), icon: 'target' }
  ];

  const ICONS = {
    course: '<svg viewBox="0 0 16 16"><path d="M2 4.5 8 2l6 2.5L8 7 2 4.5z"/><path d="M4.5 6.5V10c0 .8 1.6 1.7 3.5 1.7s3.5-.9 3.5-1.7V6.5"/></svg>',
    book: '<svg viewBox="0 0 16 16"><path d="M3 2.5h7.5A2.5 2.5 0 0 1 13 5v8.5H5.5A2.5 2.5 0 0 1 3 11V2.5z"/><path d="M3 11a2.5 2.5 0 0 1 2.5-2.5H13"/></svg>',
    target: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2.5"/></svg>',
    exam: '<svg viewBox="0 0 16 16"><rect x="3" y="2" width="10" height="12.5" rx="1.5"/><path d="M5.5 6h5M5.5 8.5h5M5.5 11h3"/></svg>',
    print: '<svg viewBox="0 0 16 16"><path d="M4.5 6V2.5h7V6"/><rect x="2.5" y="6" width="11" height="5" rx="1.2"/><path d="M4.5 9.5h7v4h-7z"/></svg>',
    map: '<svg viewBox="0 0 16 16"><rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M2 5.5h12M5.5 5.5v8"/></svg>',
    sandbox: '<svg viewBox="0 0 16 16"><rect x="2.5" y="2.5" width="11" height="11" rx="1.5"/><path d="M8 5.5v5M5.5 8h5"/></svg>',
    search: '<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>',
    chevron: '<svg viewBox="0 0 16 16"><path d="M6 4l4 4-4 4"/></svg>',
    auto: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11a5.5 5.5 0 0 0 0-11z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/></svg>',
    gear: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.15 1.15M11.25 11.25l1.15 1.15M3.6 12.4l1.15-1.15M11.25 4.75l1.15-1.15"/><circle cx="8" cy="8" r="4.4"/></svg>',
    dark: '<svg viewBox="0 0 16 16"><path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5z"/></svg>'
  };

  let treeEl, searchInput, sectionsEl;
  let activeSection = 'course';
  let activeId = null;
  let markedSection = null; // раздел, отмеченный в списке (включая «Экзамен», у которого нет дерева)
  let returnFocus = null;
  const collapsed = new Set(store.get('collapsed', []));

  const icon = (name) => el('span', { class: 'icon', 'aria-hidden': 'true', html: ICONS[name] });
  const isViewed = (id) => !!(App.progress && App.progress.isViewed(id));
  const isSolved = (id) => !!(App.progress && App.progress.isSolved(id));
  /* Отметка прогресса: видимая ✓ + текст для скринридера. */
  const doneMark = () => [el('span', { class: 'tree-mark', 'aria-hidden': 'true' }, '✓ '), el('span', { class: 'visually-hidden' }, App.t('ui.tree.done'))];

  function lessonItem(lesson, showModule) {
    const done = isViewed(lesson.id);
    const mod_ = App.course.getModule(lesson.module);
    return el('a', {
      class: 'tree-item tree-item-lesson is-text' + (done ? ' is-done' : '') + (lesson.id === activeId ? ' active' : ''),
      href: '#/l/' + lesson.id, 'data-id': lesson.id,
      'aria-current': lesson.id === activeId ? 'page' : null,
      title: lesson.goal || lesson.title
    }, [
      el('span', { class: 'tree-item-title is-text' }, [].concat(done ? doneMark() : [], lesson.title)),
      showModule ? el('span', { class: 'tree-item-cat' }, App.t('ui.tree.lessonIn', { module: mod_ ? mod_.title : '' })) : null
    ]);
  }

  function entryItem(entry, showCategory) {
    const cat = App.reference.getCategory(entry.category);
    return el('a', {
      class: 'tree-item' + (entry.id === activeId ? ' active' : ''),
      href: '#/e/' + entry.id, 'data-id': entry.id,
      'aria-current': entry.id === activeId ? 'page' : null,
      title: entry.summary
    }, [
      el('span', { class: 'tree-item-title' + (/^[а-яё]/i.test(entry.title) ? ' is-text' : '') }, entry.title),
      App.reference.localName(entry) ? el('span', { class: 'fn-ru' }, App.reference.localName(entry)) : null,
      showCategory ? el('span', { class: 'tree-item-cat' }, cat ? cat.title : '') : null
    ]);
  }

  function taskItem(task) {
    const solved = isSolved(task.id);
    const lvl = App.tasks.LEVELS[task.level] || '';
    return el('a', {
      class: 'tree-item tree-item-task' + (solved ? ' is-solved' : '') + (task.id === activeId ? ' active' : ''),
      href: '#/practice/' + task.id, 'data-task-id': task.id,
      title: App.t('ui.tree.taskTitle', { level: lvl })
    }, [
      el('span', { class: 'tree-item-title is-text' }, [].concat(solved ? doneMark() : [], `№${task.number} ${task.title}`)),
      el('span', { class: 'tree-item-cat' }, App.t(solved ? 'ui.tree.taskSolved' : 'ui.tree.task', { level: lvl }))
    ]);
  }

  function group(id, title, count, items, isActiveInside) {
    const isCollapsed = collapsed.has(id) && !isActiveInside;
    const g = el('div', { class: 'tree-group' + (isCollapsed ? ' collapsed' : '') });
    const head = el('button', {
      class: 'tree-group-head', type: 'button', 'aria-expanded': String(!isCollapsed),
      onclick: () => {
        const now = !g.classList.contains('collapsed');
        g.classList.toggle('collapsed', now);
        head.setAttribute('aria-expanded', String(!now));
        if (now) collapsed.add(id); else collapsed.delete(id);
        store.set('collapsed', Array.from(collapsed));
      }
    }, [icon('chevron'), el('span', null, title), el('span', { class: 'tree-count' }, String(count))]);
    g.appendChild(head);
    g.appendChild(el('div', { class: 'tree-list' }, items));
    return g;
  }

  function renderSearch(q) {
    const r = App.search.query(q);
    // Страница «Чистый лист» — не в дереве, поэтому находится отдельной строкой-ссылкой в конце результатов
    // (Enter по-прежнему открывает лучший результат). Каждое слово запроса (≥ 3 букв) — начало ключевого слова.
    const words = App.search.normalize(q).trim().split(/\s+/).filter(Boolean);
    const kw = App.search.normalize(App.t('sandbox.keywords')).split(/\s+/);
    const pageHit = words.length > 0 && words.every((t) => t.length >= 3 && kw.some((w) => w.startsWith(t)));
    const total = r.course.length + r.reference.length + r.tasks.length + (pageHit ? 1 : 0);
    if (!total) {
      treeEl.appendChild(el('div', { class: 'tree-empty' }, App.t('ui.search.nothing')));
      return;
    }
    if (r.reference.length) {
      treeEl.appendChild(el('div', { class: 'tree-caption' }, App.t('nav.reference') + ': ' + r.reference.length));
      r.reference.forEach((e) => treeEl.appendChild(entryItem(e, true)));
    }
    if (r.course.length) {
      treeEl.appendChild(el('div', { class: 'tree-caption' }, App.t('nav.course') + ': ' + r.course.length));
      r.course.forEach((l) => treeEl.appendChild(lessonItem(l, true)));
    }
    if (r.tasks.length) {
      treeEl.appendChild(el('div', { class: 'tree-caption tree-caption-tasks' }, App.t('nav.tasks')));
      r.tasks.forEach((t) => treeEl.appendChild(taskItem(t)));
    }
    if (pageHit) {
      treeEl.appendChild(el('a', { class: 'tree-item sandbox-hit', href: '#/sandbox', onclick: () => clearSearch() }, App.t('sandbox.title')));
    }
  }

  function renderTree() {
    treeEl.innerHTML = '';
    const q = searchInput.value;
    if (q.trim()) { renderSearch(q); return; }

    if (activeSection === 'course') {
      App.course.modules().forEach((m) => {
        const items = m.lessons.map((l) => lessonItem(l, false));
        const g = group(m.id, `${m.number != null ? m.number + '. ' : ''}${m.title}`, m.lessons.length, items, m.lessons.some((l) => l.id === activeId));
        if (App.onboarding && App.onboarding.skippable(m.number)) { // модуль отмечен «знаю» в тесте уровня
          const head = g.querySelector('.tree-group-head');
          head.insertBefore(el('span', { class: 'route-skip-tag', title: App.t('onb.skippableTitle') }, App.t('onb.skippable')), head.querySelector('.tree-count'));
        }
        treeEl.appendChild(g);
      });
    } else if (activeSection === 'reference') {
      App.reference.categories().forEach((c) => {
        treeEl.appendChild(group(c.id, c.title, c.entries.length, c.entries.map((e) => entryItem(e, false)), c.entries.some((e) => e.id === activeId)));
      });
    } else {
      const tasks = App.tasks.all();
      if (!tasks.length) treeEl.appendChild(el('div', { class: 'tree-empty' }, App.t('ui.tree.noTasks')));
      else tasks.forEach((t) => treeEl.appendChild(taskItem(t)));
    }
  }

  /* section — 'course' | 'reference' | 'practice' | 'settings' | null; id — активный урок / статья / задание. */
  function setActive(section, id) {
    activeId = id || null;
    markedSection = section || null;
    const sec = SECTIONS.some((s) => s.id === section) ? section : null;
    if (sec && sec !== activeSection) { activeSection = sec; if (!searchInput.value.trim()) renderTree(); }
    const mark = (n, on) => { n.classList.toggle('active', on); if (on) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); };
    sectionsEl.querySelectorAll('.nav-item').forEach((n) => mark(n, n.getAttribute('data-section') === section));
    treeEl.querySelectorAll('.tree-item[data-id]').forEach((n) => mark(n, !!activeId && n.getAttribute('data-id') === activeId));
    const item = activeId && treeEl.querySelector(`.tree-item[data-id="${CSS.escape(activeId)}"]`);
    if (item) {
      const g = item.closest('.tree-group');
      if (g) { g.classList.remove('collapsed'); const h = g.querySelector('.tree-group-head'); if (h) h.setAttribute('aria-expanded', 'true'); }
      item.scrollIntoView({ block: 'nearest' });
    }
  }

  function moveSelection(delta) {
    const items = Array.from(treeEl.querySelectorAll('.tree-item'));
    if (!items.length) return;
    let idx = items.findIndex((i) => i.classList.contains('kbd-focus'));
    items.forEach((i) => i.classList.remove('kbd-focus'));
    idx = idx < 0 ? (delta > 0 ? 0 : items.length - 1) : Math.max(0, Math.min(items.length - 1, idx + delta));
    items[idx].classList.add('kbd-focus');
    if (!items[idx].id) items[idx].id = 'tree-opt-' + idx;
    searchInput.setAttribute('aria-activedescendant', items[idx].id);
    items[idx].scrollIntoView({ block: 'nearest' });
  }

  function clearSearch() { searchInput.value = ''; renderTree(); }

  function restoreFocus() {
    const f = returnFocus;
    returnFocus = null;
    if (f && f.isConnected && f !== searchInput) f.focus({ preventScroll: true });
    else searchInput.blur();
  }

  function init(mount) {
    sectionsEl = el('nav', { class: 'nav', 'aria-label': App.t('ui.nav.sections') }, SECTIONS.map((s) => el('a', {
      class: 'nav-item', href: s.route, 'data-section': s.id,
      onclick: (e) => { if (e.detail === 0) App.focusContentAfterRoute = true; if (searchInput.value) clearSearch(); }
    }, [icon(s.icon), el('span', null, s.title), el('span', { class: 'badge', 'data-badge': s.id, hidden: true }),
      s.id === 'practice' ? el('span', { class: 'badge badge-review', 'data-badge': 'review', hidden: true }) : null])));

    // Пробный экзамен — отдельная ссылка под разделами (дерево не меняет)
    sectionsEl.appendChild(el('a', { class: 'nav-item', href: '#/exam', 'data-section': 'exam',
      onclick: (e) => { if (e.detail === 0) App.focusContentAfterRoute = true; if (searchInput.value) clearSearch(); } },
    [icon('exam'), el('span', null, App.t('nav.exam'))]));
    // Шпаргалки для печати — ещё одна ссылка под разделами
    sectionsEl.appendChild(el('a', { class: 'nav-item', href: '#/print', 'data-section': 'print',
      onclick: (e) => { if (e.detail === 0) App.focusContentAfterRoute = true; if (searchInput.value) clearSearch(); } },
    [icon('print'), el('span', null, App.t('nav.print'))]));
    // Карта окна Excel (этап 18) — рядом со шпаргалками
    sectionsEl.appendChild(el('a', { class: 'nav-item', href: '#/map', 'data-section': 'map',
      onclick: (e) => { if (e.detail === 0) App.focusContentAfterRoute = true; if (searchInput.value) clearSearch(); } },
    [icon('map'), el('span', null, App.t('uimap.title'))]));
    // Чистый лист (этап 19а) — свободный мини-лист без проверки
    sectionsEl.appendChild(el('a', { class: 'nav-item', href: '#/sandbox', 'data-section': 'sandbox',
      onclick: (e) => { if (e.detail === 0) App.focusContentAfterRoute = true; if (searchInput.value) clearSearch(); } },
    [icon('sandbox'), el('span', null, App.t('sandbox.title'))]));

    searchInput = el('input', {
      type: 'search', class: 'search-input', placeholder: App.t('ui.search.placeholder'),
      'aria-label': App.t('ui.search.aria'), spellcheck: 'false', autocomplete: 'off'
    });
    searchInput.addEventListener('input', () => { searchInput.removeAttribute('aria-activedescendant'); renderTree(); });
    // Фокус ушёл из поиска (Tab, клик) — старая точка возврата больше не нужна.
    searchInput.addEventListener('blur', () => { returnFocus = null; searchInput.removeAttribute('aria-activedescendant'); });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); moveSelection(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveSelection(-1); }
      else if (e.key === 'Enter') {
        const target = treeEl.querySelector('.tree-item.kbd-focus') || treeEl.querySelector('.tree-item');
        if (target) {
          e.preventDefault();
          App.focusContentAfterRoute = true;
          const href = target.getAttribute('href');
          returnFocus = null;
          clearSearch();
          if (location.hash === href) { App.focusContentAfterRoute = false; searchInput.blur(); } else location.hash = href;
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        clearSearch();
        restoreFocus();
      }
    });

    treeEl = el('div', { class: 'tree', role: 'navigation', 'aria-label': App.t('ui.tree.aria') });

    const themeSwitch = el('div', { class: 'theme-switch', role: 'group', 'aria-label': App.t('ui.theme') },
      [['auto', App.t('ui.theme.auto')], ['light', App.t('ui.theme.light')], ['dark', App.t('ui.theme.dark')]].map(([m, t]) =>
        el('button', { class: 'theme-btn', type: 'button', 'data-theme-btn': m, title: t, 'aria-label': t, onclick: () => App.theme && App.theme.set(m) }, icon(m))));

    mount.appendChild(el('div', { class: 'brand' }, [
      el('div', { class: 'brand-logo', 'aria-hidden': 'true' }, 'XL'),
      el('div', null, [el('div', { class: 'brand-name' }, 'edu.xlsx'), el('div', { class: 'brand-sub' }, App.t('ui.brand.sub'))])
    ]));
    mount.appendChild(sectionsEl);
    mount.appendChild(el('div', { class: 'search' }, [icon('search'), searchInput, el('kbd', null, mod('K'))]));
    mount.appendChild(treeEl);
    mount.appendChild(el('div', { class: 'sidebar-footer' }, [
      el('span', { class: 'footer-note' }, App.t('ui.footer.entries', { n: App.reference.all().length }) + ' · ' + App.t('ui.footer.lessons', { n: App.course.all().length })),
      el('div', { class: 'footer-tools' }, [
        themeSwitch,
        el('a', { class: 'settings-link', href: '#/settings', 'data-section': 'settings', title: App.t('nav.settings'), 'aria-label': App.t('nav.settings') }, icon('gear'))
      ])
    ]));

    renderTree();
  }

  /* Счётчики у разделов и отметки ✓ в дереве после изменения прогресса. */
  function updateBadges() {
    if (!sectionsEl || !App.progress) return;
    const set = (id, text, title) => {
      const b = sectionsEl.querySelector(`[data-badge="${id}"]`);
      if (!b) return;
      b.hidden = false; b.textContent = text; b.title = title; b.classList.add('badge-muted');
    };
    const lessons = App.course.all();
    set('course', App.progress.viewedCount() + '/' + lessons.length, App.t('ui.badge.lessons'));
    set('practice', App.progress.solvedCount() + '/' + App.tasks.all().length, App.t('ui.badge.tasks'));
    const due = App.progress.reviewCount();
    const rb = sectionsEl.querySelector('[data-badge="review"]');
    if (rb) { rb.hidden = !due; rb.textContent = due ? App.t('ui.badge.review', { n: due }) : ''; rb.title = App.t('ui.badge.reviewTitle', { n: due }); }
    if (!searchInput.value.trim()) { renderTree(); setActive(markedSection && !SECTIONS.some((x) => x.id === markedSection) ? markedSection : activeSection, activeId); }
  }

  App.sidebar = {
    init, updateBadges, setActive, renderTree,
    focusSearch() {
      const a = document.activeElement;
      if (a && a !== searchInput && a !== document.body) returnFocus = a;
      searchInput.focus(); searchInput.select();
    }
  };
})();
