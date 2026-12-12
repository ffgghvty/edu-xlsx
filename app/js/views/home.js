/* Стартовая страница и обзоры разделов: «Курс» (#/course), «Справочник» (#/ref), «Задания» (#/practice). */
(function () {
  const { el, mod } = App.util;

  function mount(container, nodes) {
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc home' }, nodes));
  }

  /* Блок «Ваш прогресс»: ранг, очки, серия, повторение, цель, «продолжить». */
  function progressBlock() {
    const P = App.progress;
    const rank = P.rank();
    const streak = P.streak();
    const due = P.reviewCount();
    const goal = P.goalProgress();
    const rec = P.recommend();
    const stat = (label, value, cls) => el('div', { class: 'stat-card ' + (cls || '') }, [el('div', { class: 'stat-value' }, String(value)), el('div', { class: 'stat-label' }, label)]);
    return el('section', { class: 'doc-section home-progress' }, [
      el('h2', null, App.t('home.progress')),
      el('div', { class: 'stat-grid' }, [
        stat(App.t('viewsB.common.rank'), rank.title, 'stat-rank'),
        stat(App.t('viewsB.common.points'), P.totalPoints(), 'stat-points'),
        stat(App.t('viewsB.common.streak'), streak.current, 'stat-streak')
      ]),
      el('ul', { class: 'home-today' }, [
        el('li', { class: 'home-review' }, due
          ? [App.t('home.reviewDue', { n: due }), el('a', { class: 'btn btn-primary btn-sm', href: '#/session/review' }, App.t('home.reviewBtn'))]
          : App.t('home.reviewNone')),
        el('li', { class: 'home-goal' }, goal
          ? [App.t('viewsB.common.goalLine', { items: goal.items.map((i) => `${i.label.toLowerCase()} ${i.have}/${i.need}`).join(', '), done: goal.done ? App.t('viewsB.common.goalDone') : '' }), el('a', { href: '#/goal' }, App.t('viewsB.common.change'))]
          : [el('a', { href: '#/goal' }, App.t('viewsB.common.setGoal')), App.t('home.setGoalHint')]),
        rec ? el('li', { class: 'home-continue' }, [
          App.t('home.continue'),
          el('a', { class: 'is-text', href: (rec.type === 'lesson' ? '#/l/' : '#/practice/') + rec.id }, rec.title),
          el('span', { class: 'muted' }, ' — ' + rec.reason)
        ]) : null
      ]),
      el('div', { class: 'hero-actions' }, [
        el('a', { class: 'btn btn-ghost', href: '#/session/mixed' }, App.t('viewsB.common.mixed')),
        el('a', { class: 'btn btn-ghost', href: '#/activity' }, App.t('viewsB.common.activity')),
        el('a', { class: 'btn btn-ghost', href: '#/bookmarks' }, App.t('viewsB.common.bookmarks'))
      ])
    ]);
  }

  /* Блок «Ваш маршрут» по результату теста уровня (xl.onboarding.placement); без теста — не показывается. */
  function routeBlock() {
    const p = App.onboarding && App.onboarding.get().placement;
    if (!p) return null;
    const lesson = (p.start && App.course.get(p.start)) || null;
    const skip = App.course.modules().filter((m) => App.onboarding.skippable(m.number));
    return el('section', { class: 'doc-section route-block' }, [
      el('h2', null, App.t('onb.route.title')),
      el('p', { class: 'route-level placement-level-' + p.level }, App.t('onb.route.level', { level: App.t('onb.level.' + p.level) })),
      lesson ? el('p', { class: 'route-start' }, [App.t('onb.route.start') + ' ', el('a', { class: 'is-text', href: '#/l/' + lesson.id }, lesson.title)]) : null,
      skip.length ? el('p', { class: 'route-skip' }, App.t('onb.route.skip', { list: skip.map((m) => (m.number != null ? m.number + '. ' : '') + m.title).join(', ') })) : null,
      el('p', { class: 'muted route-date' }, [p.date ? App.t('onb.route.date', { date: p.date }) + ' · ' : '', el('a', { class: 'route-retake', href: '#/welcome/test' }, App.t('onb.route.retake'))])
    ]);
  }

  function render(container) {
    const lessons = App.course.all();
    const entries = App.reference.all();
    const first = App.course.first();
    mount(container, [
      el('header', { class: 'home-hero' }, [
        el('h1', null, 'edu.xlsx'),
        el('p', { class: 'doc-summary' }, App.t('home.heroSummary')),
        el('div', { class: 'hero-actions' }, [
          first ? el('a', { class: 'btn btn-primary', href: '#/l/' + first.id }, App.t('home.startCourse')) : null,
          el('a', { class: 'btn btn-ghost', href: '#/ref' }, App.t('home.openReference'))
        ])
      ]),
      routeBlock(),
      progressBlock(),
      el('section', { class: 'doc-section' }, [
        el('h2', null, App.t('home.sections')),
        el('div', { class: 'cat-grid' }, [
          el('a', { class: 'cat-card', href: '#/course' }, [el('div', { class: 'cat-card-title' }, App.t('viewsB.common.course')), el('div', { class: 'cat-card-desc' }, App.t('home.cardCourseDesc')), el('div', { class: 'cat-card-items' }, App.t('home.cardCourseItems', { n: lessons.length }))]),
          el('a', { class: 'cat-card', href: '#/ref' }, [el('div', { class: 'cat-card-title' }, App.t('viewsB.common.reference')), el('div', { class: 'cat-card-desc' }, App.t('home.cardRefDesc')), el('div', { class: 'cat-card-items' }, App.t('home.cardRefItems', { n: entries.length }))]),
          el('a', { class: 'cat-card', href: '#/practice' }, [el('div', { class: 'cat-card-title' }, App.t('viewsB.common.tasks')), el('div', { class: 'cat-card-desc' }, App.t('home.cardTasksDesc')), el('div', { class: 'cat-card-items' }, App.t('home.cardTasksItems', { n: App.tasks.all().length }))])
        ])
      ]),
      el('section', { class: 'doc-section' }, [
        el('h2', null, App.t('home.howto')),
        el('ul', { class: 'howto' }, [
          el('li', null, [App.t('home.howtoSearch'), el('kbd', null, mod('K')), App.t('home.howtoSearchTail')]),
          el('li', null, [App.t('home.howtoSidebar'), el('kbd', null, mod('B')), '.']),
          el('li', null, App.t('home.howtoPlatform'))
        ])
      ])
    ]);
  }

  function renderCourse(container) {
    const done = (l) => App.progress.isViewed(l.id);
    mount(container, [
      el('div', { class: 'breadcrumb' }, [el('span', null, App.t('viewsB.common.course'))]),
      el('header', { class: 'doc-header' }, [el('h1', { class: 'doc-title is-text' }, App.t('viewsB.common.course')), el('p', { class: 'doc-summary' }, App.t('home.courseDone', { done: App.progress.viewedCount(), total: App.course.all().length }))]),
      el('div', { class: 'cat-grid' }, App.course.modules().map((m) => el('section', { class: 'cat-card' }, [
        el('div', { class: 'cat-card-title' }, [`${m.number != null ? m.number + '. ' : ''}${m.title}`, App.onboarding && App.onboarding.skippable(m.number) ? el('span', { class: 'route-skip-tag', title: App.t('onb.skippableTitle') }, ' · ' + App.t('onb.skippable')) : null]),
        el('div', { class: 'cat-card-desc' }, m.summary || ''),
        el('ul', { class: 'howto' }, m.lessons.map((l) => el('li', null, el('a', { href: '#/l/' + l.id }, (done(l) ? '✓ ' : '') + l.title))))
      ])))
    ]);
  }

  function renderReference(container) {
    const cats = App.reference.categories();
    mount(container, [
      el('div', { class: 'breadcrumb' }, [el('span', null, App.t('viewsB.common.reference'))]),
      el('header', { class: 'doc-header' }, [el('h1', { class: 'doc-title is-text' }, App.t('viewsB.common.reference')), el('p', { class: 'doc-summary' }, App.t('home.refSummary', { articles: App.t('home.articles', { n: App.reference.all().length }), cats: App.t('home.categories', { n: cats.length }) }))]),
      el('p', { class: 'doc-summary xmap-reflink' }, [App.t('uimap.refLead') + ' ', el('a', { href: '#/map' }, App.t('uimap.refLink'))]),
      el('div', { class: 'cat-grid' }, cats.map((c) => el('a', { class: 'cat-card', href: c.entries.length ? '#/e/' + c.entries[0].id : '#/ref' }, [
        el('div', { class: 'cat-card-title' }, c.title),
        el('div', { class: 'cat-card-desc' }, c.description || ''),
        el('div', { class: 'cat-card-items' }, c.entries.slice(0, 6).map((e) => e.title).join(' · ') + (c.entries.length > 6 ? ' …' : ''))
      ])))
    ]);
  }

  App.views = App.views || {};
  App.views.home = { render, renderCourse, renderReference };
})();
