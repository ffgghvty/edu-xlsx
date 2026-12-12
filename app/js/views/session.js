/*
 * Сессия заданий: #/session/mixed (смешанная тренировка) и #/session/review (очередь повторения).
 * Состояние — в памяти: { kind, ids, idx, results, skipped, finished }. Само задание рисует App.views.task.render
 * с параметром session (кнопка «Дальше в сессии», учёт очков).
 */
(function () {
  const { el } = App.util;
  const KINDS = { mixed: 1, review: 1 };
  const title = (k) => App.t('session.title.' + k);
  let S = null;

  function start(kind) {
    const P = App.progress;
    let ids;
    if (kind === 'review') ids = P.reviewQueue().map((x) => x.id).filter((id) => App.tasks.get(id));
    else ids = P.mixed({ count: 10, seed: Date.now() }).filter((id) => App.tasks.get(id));
    S = { kind, ids, idx: 0, results: {}, skipped: new Set(), finished: false, pointsBefore: P.totalPoints(), rankBefore: P.rank().title };
  }

  function focusHeading(container) {
    const h = container.querySelector('h2, h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  function finish(container) { S.finished = true; render(container, S.kind, true); }

  function go(container, delta) {
    S.idx += delta;
    if (S.idx >= S.ids.length) return finish(container);
    paint(container);
    focusHeading(container.querySelector('.session-body') || container);
  }

  function paint(container) {
    const id = S.ids[S.idx];
    const task = App.tasks.get(id);
    const total = S.ids.length;
    const body = el('div', { class: 'session-body' });
    const bar = el('div', { class: 'session-bar' }, [
      el('strong', { class: 'session-title' }, title(S.kind)),
      el('span', { class: 'session-count', role: 'status' }, App.t('session.count', { cur: S.idx + 1, total })),
      el('progress', { class: 'session-progress', max: String(total), value: String(S.idx), 'aria-label': App.t('session.progressLabel') }),
      el('button', { class: 'btn btn-ghost btn-sm session-skip', type: 'button', onclick: () => { if (!S.results[id]) S.skipped.add(id); go(container, 1); } }, App.t('session.skip')),
      el('button', { class: 'btn btn-ghost btn-sm session-finish', type: 'button', onclick: () => finish(container) }, App.t('viewsA.common.finish'))
    ]);
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc session-page' }, [bar, body]));
    App.views.task.render(body, task, { session: {
      isLast: S.idx >= total - 1,
      onNext: () => go(container, 1),
      onSolved: (tid, info) => { if (!S.results[tid] || info.first) S.results[tid] = info; S.skipped.delete(tid); }
    } });
  }

  function summary(container) {
    const P = App.progress;
    const total = S.ids.length;
    const solvedHere = S.ids.filter((id) => S.results[id]);
    const gained = solvedHere.reduce((a, id) => a + ((S.results[id] && S.results[id].points) || 0), 0);
    const rank = P.rank();
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc session-page session-summary' }, [
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('session.summaryTitle', { title: title(S.kind).toLowerCase() })),
        el('p', { class: 'doc-summary' }, App.t('session.summary', { solved: solvedHere.length, total, skipped: S.skipped.size, gained }))
      ]),
      el('p', { class: 'session-rank' }, App.t('session.rank', { rank: rank.title, points: P.totalPoints() }) + (rank.title !== S.rankBefore ? App.t('session.rankWas', { was: S.rankBefore }) : '')),
      el('ul', { class: 'session-results' }, S.ids.map((id) => {
        const t = App.tasks.get(id);
        const info = S.results[id];
        return el('li', { class: 'session-result' + (info ? ' is-ok' : '') }, [
          el('span', { class: 'session-result-mark', 'aria-hidden': 'true' }, info ? '✓' : S.skipped.has(id) ? '→' : '○'),
          el('a', { class: 'is-text', href: '#/practice/' + id }, t.title),
          el('span', { class: 'muted' }, info ? (info.first ? ' · ' + P.pointsLabel(info) : ' · ' + App.t('session.again')) : S.skipped.has(id) ? ' · ' + App.t('session.skipped') : ' · ' + App.t('session.unsolved'))
        ]);
      })),
      el('div', { class: 'hero-actions' }, [
        el('button', { class: 'btn btn-primary', type: 'button', onclick: () => { start(S.kind); render(container, S.kind, true); } }, App.t('session.new')),
        el('a', { class: 'btn btn-ghost', href: '#/practice' }, App.t('viewsA.common.toTasks')),
        el('a', { class: 'btn btn-ghost', href: '#/activity' }, App.t('viewsA.common.activity'))
      ])
    ]));
    focusHeading(container);
  }

  function empty(container, kind) {
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc session-page' }, [
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, title(kind)),
        el('p', { class: 'doc-summary' }, kind === 'review' ? App.t('session.emptyReview') : App.t('session.emptyMixed'))
      ]),
      el('a', { class: 'btn btn-primary', href: '#/practice' }, App.t('viewsA.common.toTasks'))
    ]));
  }

  function render(container, kind, keep) {
    if (App.views.task) App.views.task.cleanup();
    if (!KINDS[kind]) kind = 'mixed';
    if (!keep && (!S || S.kind !== kind || S.finished)) start(kind);
    if (!S.ids.length) return empty(container, kind);
    if (S.finished) return summary(container);
    paint(container);
  }

  App.views = App.views || {};
  App.views.session = { render, start };
})();
