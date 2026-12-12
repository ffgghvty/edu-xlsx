/*
 * Практика: список заданий с фильтрами (#/practice), закладки (#/bookmarks) и кнопка закладки (App.views.bookmarkButton).
 * Все значения — textContent (el). Фильтры живут в памяти до перезагрузки.
 */
(function () {
  const { el } = App.util;
  const KIND_KEYS = ['formula', 'predict', 'choice', 'multi', 'excel'];
  const kindTitle = (k) => App.t('practice.kind.' + k);
  const LEVEL_CLS = { 1: 'level-basic', 2: 'level-middle', 3: 'level-advanced' };
  const filters = { module: '', level: '', kind: '', unsolved: false, bookmarked: false, review: false };

  /* Кнопка-переключатель закладки для урока, статьи или задания. */
  function bookmarkButton(id) {
    const P = App.progress;
    const btn = el('button', { class: 'btn btn-ghost btn-sm bookmark-btn', type: 'button' });
    function paint() {
      const on = P.isBookmarked(id);
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('is-on', on);
      btn.textContent = (on ? '★' : '☆') + ' ' + App.t('practice.bookmark');
      btn.title = App.t(on ? 'practice.bookmarkRemoveTitle' : 'practice.bookmarkAddTitle');
    }
    btn.addEventListener('click', () => { P.toggleBookmark(id); paint(); });
    paint();
    return btn;
  }

  const moduleTitle = (num) => { const m = App.course.modules().find((x) => x.number === num); return m ? `${m.number}. ${m.title}` : App.t('practice.module', { n: num }); };

  function select(label, id, options, value, onPick) {
    const sel = el('select', { id, class: 'filter-select' }, options.map(([v, t]) => el('option', { value: v }, t)));
    sel.value = value;
    sel.addEventListener('change', () => onPick(sel.value));
    return el('label', { class: 'filter-field', for: id }, [el('span', { class: 'filter-label' }, label), sel]);
  }
  function check(label, id, value, onPick) {
    const inp = el('input', { type: 'checkbox', id });
    inp.checked = value;
    inp.addEventListener('change', () => onPick(inp.checked));
    return el('label', { class: 'filter-check', for: id }, [inp, el('span', null, label)]);
  }

  function taskRow(t) {
    const P = App.progress;
    const done = P.isSolved(t.id);
    const started = !done && (P.getDraft(t.id) || P.attempts(t.id));
    const rv = P.reviewInfo(t.id);
    return el('a', { class: 'task-row' + (done ? ' is-solved' : ''), href: '#/practice/' + t.id }, [
      el('span', { class: 'task-status ' + (done ? 'st-solved' : started ? 'st-started' : ''), title: App.t(done ? 'practice.status.solved' : started ? 'practice.status.started' : 'practice.status.new') }, done ? '✓' : started ? '•' : '○'),
      el('span', { class: 'task-num' }, '№' + t.number),
      el('span', { class: 'task-title' }, [el('span', { class: 'is-text' }, t.title)]),
      el('span', { class: 'task-topics' }, KIND_KEYS.includes(t.kind) ? kindTitle(t.kind) : ''),
      el('span', { class: 'level ' + (LEVEL_CLS[t.level] || ''), title: App.t('practice.levelTitle') }, App.t('practice.levelTask', { level: App.tasks.LEVELS[t.level] || '' })),
      rv && rv.isDue ? el('span', { class: 'task-review-chip', title: rv.reason || App.t('practice.repeatTitle') }, App.t('practice.repeatChip')) : null,
      P.isBookmarked(t.id) ? el('span', { class: 'task-bookmark-mark', title: App.t('practice.inBookmarks') }, '★') : null,
      el('span', { class: 'task-points' }, done ? '+' + (P.solvedInfo(t.id).points || 0) : '')
    ]);
  }

  function matches(t) {
    const P = App.progress;
    if (filters.module !== '' && String(t.module) !== filters.module) return false;
    if (filters.level !== '' && String(t.level) !== filters.level) return false;
    if (filters.kind !== '' && t.kind !== filters.kind) return false;
    if (filters.unsolved && P.isSolved(t.id)) return false;
    if (filters.bookmarked && !P.isBookmarked(t.id)) return false;
    if (filters.review) { const rv = P.reviewInfo(t.id); if (!rv || !rv.isDue) return false; }
    return true;
  }

  function render(container) {
    if (App.views.task) App.views.task.cleanup();
    const P = App.progress;
    const tasks = App.tasks.all();
    const listBox = el('div', { class: 'task-list-box' });
    const count = el('p', { class: 'filter-count', role: 'status', 'aria-live': 'polite' });

    function paintList() {
      const shown = tasks.filter(matches);
      listBox.textContent = '';
      count.textContent = App.t('practice.shown', { shown: shown.length, total: tasks.length });
      if (!shown.length) listBox.appendChild(el('p', { class: 'muted empty-note' }, App.t('practice.empty')));
      else listBox.appendChild(el('div', { class: 'task-list' }, shown.map(taskRow)));
    }
    const set = (k) => (v) => { filters[k] = v; paintList(); };

    const mods = Array.from(new Set(tasks.map((t) => t.module).filter((m) => m != null))).sort((a, b) => a - b);
    const reviewN = P.reviewCount();
    const bar = el('div', { class: 'filter-bar', role: 'group', 'aria-label': App.t('practice.filtersAria') }, [
      select(App.t('practice.filter.module'), 'f-module', [['', App.t('practice.filter.allModules')]].concat(mods.map((m) => [String(m), moduleTitle(m)])), filters.module, set('module')),
      select(App.t('practice.filter.level'), 'f-level', [['', App.t('practice.filter.any')], ['1', App.t('practice.filter.easy')], ['2', App.t('practice.filter.medium')], ['3', App.t('practice.filter.hard')]], filters.level, set('level')),
      select(App.t('practice.filter.kind'), 'f-kind', [['', App.t('practice.filter.any')]].concat(KIND_KEYS.map((k) => [k, kindTitle(k)])), filters.kind, set('kind')),
      check(App.t('practice.filter.unsolved'), 'f-unsolved', filters.unsolved, set('unsolved')),
      check(App.t('practice.filter.bookmarked'), 'f-bookmarked', filters.bookmarked, set('bookmarked')),
      check(App.t('practice.filter.review'), 'f-review', filters.review, set('review'))
    ]);

    const solved = P.solvedCount();
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc practice-page' }, [
      el('div', { class: 'breadcrumb' }, [el('span', null, App.t('viewsB.common.tasks'))]),
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('viewsB.common.tasks')),
        el('p', { class: 'doc-summary' }, tasks.length ? App.t('practice.summary', { solved, total: tasks.length }) : App.t('practice.none'))
      ]),
      el('div', { class: 'practice-actions' }, [
        el('a', { class: 'btn btn-primary', href: '#/session/mixed' }, App.t('viewsB.common.mixed')),
        el('a', { class: 'btn btn-ghost', href: '#/session/review' }, reviewN ? App.t('practice.reviewN', { n: reviewN }) : App.t('practice.reviewBtn')),
        el('a', { class: 'btn btn-ghost', href: '#/activity' }, App.t('viewsB.common.activity')),
        el('a', { class: 'btn btn-ghost', href: '#/goal' }, App.t('practice.goal')),
        el('a', { class: 'btn btn-ghost', href: '#/bookmarks' }, App.t('viewsB.common.bookmarks'))
      ]),
      tasks.length ? bar : null,
      tasks.length ? count : null,
      listBox
    ]));
    paintList();
  }

  /* Закладки: задания, уроки и статьи справочника. */
  function renderBookmarks(container) {
    if (App.views.task) App.views.task.cleanup();
    const P = App.progress;
    const groups = { task: [], lesson: [], reference: [] };
    P.bookmarks().forEach((id) => { const t = P.bookmarkType(id); if (groups[t]) groups[t].push(id); });
    const info = {
      task: { title: App.t('viewsB.common.tasks'), href: (id) => '#/practice/' + id, name: (id) => App.tasks.get(id).title },
      lesson: { title: App.t('viewsB.common.lessons'), href: (id) => '#/l/' + id, name: (id) => App.course.get(id).title },
      reference: { title: App.t('viewsB.common.reference'), href: (id) => '#/e/' + id, name: (id) => App.reference.get(id).title }
    };
    const sections = Object.keys(info).filter((k) => groups[k].length).map((k) => el('section', { class: 'doc-section bookmark-group' }, [
      el('h2', null, App.t('bookmarks.groupCount', { title: info[k].title, n: groups[k].length })),
      el('ul', { class: 'bookmark-list' }, groups[k].map((id) => el('li', { class: 'bookmark-item' }, [
        el('a', { class: 'is-text', href: info[k].href(id) }, info[k].name(id)),
        el('button', { class: 'btn btn-ghost btn-sm', type: 'button', 'aria-label': App.t('bookmarks.removeAria', { name: info[k].name(id) }), onclick: () => { P.toggleBookmark(id); renderBookmarks(container); const h = container.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } } }, App.t('bookmarks.remove'))
      ])))
    ]));
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc bookmarks-page' }, [
      el('div', { class: 'breadcrumb' }, [el('a', { href: '#/practice' }, App.t('viewsB.common.tasks')), el('span', { class: 'sep' }, '›'), el('span', null, App.t('viewsB.common.bookmarks'))]),
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('viewsB.common.bookmarks')),
        el('p', { class: 'doc-summary' }, App.t(sections.length ? 'bookmarks.summary' : 'bookmarks.emptySummary'))
      ])
    ].concat(sections)));
  }

  App.views = App.views || {};
  App.views.bookmarkButton = bookmarkButton;
  App.views.practice = { render, renderBookmarks, filters };
})();
