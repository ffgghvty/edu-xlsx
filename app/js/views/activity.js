/* Активность (#/activity): ранг, очки, серия дней, календарь последних 12 недель, список решённых заданий. */
(function () {
  const { el } = App.util;
  const DAYS = 84;

  const stat = (label, value, cls) => el('div', { class: 'stat-card ' + (cls || '') }, [el('div', { class: 'stat-value' }, String(value)), el('div', { class: 'stat-label' }, label)]);
  const dayLevel = (d) => { const n = d.tasks + d.lessons; return n <= 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : 3; };

  function render(container) {
    if (App.views.task) App.views.task.cleanup();
    const P = App.progress;
    const rank = P.rank();
    const streak = P.streak();
    const days = P.activity(DAYS);
    const solved = P.solvedList();
    const goal = P.goalProgress();

    const calendar = el('ol', { class: 'activity-calendar', 'aria-label': App.t('activity.calendarAria') }, days.map((d) => {
      const lvl = dayLevel(d);
      const text = lvl ? App.t('activity.day', { day: d.day, tasks: d.tasks, lessons: d.lessons }) : App.t('activity.dayNone', { day: d.day });
      return el('li', { class: 'activity-day level-' + lvl, title: text }, el('span', { class: 'visually-hidden' }, text));
    }));

    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc activity-page' }, [
      el('div', { class: 'breadcrumb' }, [el('a', { href: '#/practice' }, App.t('viewsB.common.tasks')), el('span', { class: 'sep' }, '›'), el('span', null, App.t('viewsB.common.activity'))]),
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('viewsB.common.activity')),
        el('p', { class: 'doc-summary' }, rank.next ? App.t('activity.rankSummary', { rank: rank.title, need: rank.needText || '' }) : App.t('activity.rankMax', { rank: rank.title }))
      ]),
      el('div', { class: 'stat-grid' }, [
        stat(App.t('viewsB.common.rank'), rank.title, 'stat-rank'),
        stat(App.t('viewsB.common.points'), P.totalPoints(), 'stat-points'),
        stat(App.t('viewsB.common.streak'), streak.current, 'stat-streak'),
        stat(App.t('activity.best'), streak.best),
        stat(App.t('activity.solvedCount'), P.solvedCount()),
        stat(App.t('viewsB.common.review'), P.reviewCount())
      ]),
      el('div', { class: 'rank-progress' }, [
        el('progress', { max: '100', value: String(rank.pct || 0), 'aria-label': App.t('activity.rankProgressAria') }),
        el('span', { class: 'muted' }, rank.next ? App.t('activity.toRank', { rank: rank.next }) : App.t('activity.max'))
      ]),
      goal ? el('p', { class: 'activity-goal' }, [App.t('viewsB.common.goalLine', { items: goal.items.map((i) => `${i.label.toLowerCase()} ${i.have}/${i.need}`).join(', '), done: goal.done ? App.t('viewsB.common.goalDone') : '' }), el('a', { href: '#/goal' }, App.t('viewsB.common.change'))]) : el('p', { class: 'activity-goal' }, el('a', { href: '#/goal' }, App.t('viewsB.common.setGoal'))),
      el('section', { class: 'doc-section' }, [el('h2', null, App.t('activity.calendar')), calendar]),
      el('section', { class: 'doc-section' }, [
        el('h2', null, App.t('activity.solved', { n: solved.length })),
        solved.length ? el('ul', { class: 'solved-list' }, solved.map((s) => el('li', { class: 'solved-item' }, [
          el('a', { class: 'is-text', href: '#/practice/' + s.id }, s.title),
          el('span', { class: 'muted' }, ` · ${s.at} · +${s.points || 0}` + (s.revealed ? App.t('activity.withSolution') : s.hints ? App.t('activity.hints', { n: s.hints }) : ''))
        ]))) : el('p', { class: 'muted' }, App.t('activity.nothing'))
      ])
    ]));
  }

  App.views = App.views || {};
  App.views.activity = { render };
})();
