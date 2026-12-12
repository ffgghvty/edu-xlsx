/* Цель (#/goal): сколько заданий в день / в неделю, выполнение за сегодня и текущую неделю. */
(function () {
  const { el } = App.util;

  function render(container) {
    if (App.views.task) App.views.task.cleanup();
    const P = App.progress;
    const goal = P.goal() || {};
    const status = el('p', { class: 'settings-status', role: 'status', 'aria-live': 'polite' });
    const inputs = {};
    const fields = P.GOAL_FIELDS.map((f) => {
      const inp = el('input', { type: 'number', min: '0', max: String(f.max), step: '1', class: 'goal-input', id: 'goal-' + f.key, value: goal[f.key] ? String(goal[f.key]) : '' });
      inputs[f.key] = inp;
      return el('div', { class: 'goal-field' }, [el('label', { for: 'goal-' + f.key }, f.label), inp]);
    });
    function save(e) {
      e.preventDefault();
      const raw = {};
      P.GOAL_FIELDS.forEach((f) => { raw[f.key] = inputs[f.key].value.trim(); });
      const valid = P.validateGoal(raw);
      if (!valid) { status.textContent = App.t('goal.invalid'); status.className = 'settings-status is-error'; return; }
      P.setGoal(raw);
      draw(container, App.t('goal.saved'));
    }
    const form = el('form', { class: 'goal-form', onsubmit: save }, [
      el('div', { class: 'goal-fields' }, fields),
      el('div', { class: 'hero-actions' }, [
        el('button', { class: 'btn btn-primary', type: 'submit' }, App.t('goal.save')),
        P.goal() ? el('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { P.clearGoal(); draw(container, App.t('goal.cleared')); } }, App.t('goal.clear')) : null
      ]),
      status
    ]);
    const gp = P.goalProgress();
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc goal-page' }, [
      el('div', { class: 'breadcrumb' }, [el('a', { href: '#/practice' }, App.t('viewsA.common.tasks')), el('span', { class: 'sep' }, '›'), el('span', null, App.t('goal.title'))]),
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('goal.title')),
        el('p', { class: 'doc-summary' }, App.t('goal.summary'))
      ]),
      gp ? el('section', { class: 'doc-section goal-progress' }, [
        el('h2', null, gp.done ? App.t('goal.achieved') : App.t('goal.progress')),
        el('ul', { class: 'goal-items' }, gp.items.map((i) => el('li', { class: 'goal-item' + (i.done ? ' is-done' : '') }, [
          el('span', { class: 'goal-item-label' }, App.t('goal.item', { label: i.label, have: i.have, need: i.need }) + (i.done ? ' ✓' : '')),
          el('progress', { max: '100', value: String(i.pct), 'aria-label': i.label })
        ])))
      ]) : el('p', { class: 'muted' }, App.t('goal.none')),
      el('section', { class: 'doc-section' }, [el('h2', null, App.t('goal.setTitle')), form])
    ]));
  }

  function draw(container, message) {
    render(container);
    const st = container.querySelector('.settings-status');
    if (st && message) st.textContent = message;
    const h = container.querySelector('h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  App.views = App.views || {};
  App.views.goal = { render };
})();
