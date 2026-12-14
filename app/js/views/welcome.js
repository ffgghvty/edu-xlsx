/*
 * Приветствие и тест уровня (этап 17):
 *   #/welcome         — мастер: приветствие → язык → ваш Excel → выбор («новичок» или тест);
 *   #/welcome/test    — тест уровня (адаптивный, App.placement): вопрос N, «Не знаю», без подсказок и показа верности;
 *   #/welcome/result  — результат: уровень, карта блоков, точка старта, слабые темы;
 *   #/welcome/tips    — «Что умеет программа»: главные возможности и клавиши (после теста и после «Я новичок»).
 * Шаг мастера живёт в sessionStorage (xl.welcomeStep) — смена языка перезагружает страницу. Состояние теста — в
 * sessionStorage (xl.placementRun), чтобы F5 не терял попытку. Данные пишутся в xl.onboarding (App.onboarding).
 * Разметка — только классы welcome-* / placement-*; вид — в app.css.
 */
(function () {
  const { el } = App.util;
  const STEP_KEY = 'xl.welcomeStep';
  const RUN_KEY = 'xl.placementRun';
  const STEPS = ['hello', 'lang', 'excel', 'choice'];
  let q = null; // управление текущим вопросом теста (App.question.body)

  /* ---------- sessionStorage ---------- */
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* нет sessionStorage — шаг живёт в памяти */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  let stepMem = null;
  const getStep = () => { const s = ss.get(STEP_KEY) || stepMem; return STEPS.includes(s) ? s : 'hello'; };
  const setStep = (s) => { stepMem = s; ss.set(STEP_KEY, s); };
  let runMem = null;
  function loadRun() {
    try { const r = JSON.parse(ss.get(RUN_KEY) || 'null'); if (r && typeof r === 'object' && r.order && r.answers) return r; } catch (e) { /* битое — начнём заново */ }
    return runMem && runMem.order ? runMem : null;
  }
  function saveRun(S) { runMem = S; if (S) ss.set(RUN_KEY, JSON.stringify(S)); else ss.del(RUN_KEY); }

  function destroyQ() { if (q) { q.destroy(); q = null; } }
  window.addEventListener('hashchange', () => { if (!/^#\/welcome\/test/.test(location.hash)) destroyQ(); if (!/^#\/welcome\/?$/.test(location.hash)) stopDemo(); });

  /* Анимация мини-листа на шаге «приветствие»: набор формулы → результат и подсветка диапазона → пауза → цикл.
     Один таймер; останавливается при уходе со страницы, смене шага и скрытой вкладке; reduced-motion — статичный итог. */
  let demoTimer = null;
  function stopDemo() { if (demoTimer) { clearTimeout(demoTimer); demoTimer = null; } }
  function startDemo(box) {
    stopDemo();
    const fEl = box.querySelector('.welcome-demo-formula'), gEl = box.querySelector('.welcome-demo-grid');
    if (!fEl || !gEl) return;
    const FORMULA = '=SUM(B1:B3)', nums = [120, 80, 150], total = '350';
    gEl.textContent = '';
    const cells = {};
    ['', 'A', 'B'].forEach((h) => gEl.appendChild(el('span', { class: 'welcome-demo-cell is-head' }, h)));
    for (let r = 1; r <= 4; r++) {
      gEl.appendChild(el('span', { class: 'welcome-demo-cell is-head' }, String(r)));
      const a = el('span', { class: 'welcome-demo-cell' }, r < 4 ? 'Q' + r : '\u03A3');
      const b = el('span', { class: 'welcome-demo-cell is-num' }, r < 4 ? String(nums[r - 1]) : '');
      cells[r] = b; gEl.appendChild(a); gEl.appendChild(b);
    }
    const state = (typed, done) => {
      fEl.textContent = FORMULA.slice(0, typed);
      cells[4].textContent = done ? total : '';
      cells[4].classList.toggle('is-active', true);
      [1, 2, 3].forEach((r) => cells[r].classList.toggle('is-ref', done || typed === FORMULA.length));
      box.classList.toggle('is-typing', !done && typed < FORMULA.length);
    };
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { state(FORMULA.length, true); return; }
    let i = 0, phase = 'type';
    const tick = () => {
      demoTimer = null;
      if (!box.isConnected) return;
      if (document.hidden) { demoTimer = setTimeout(tick, 500); return; }
      if (phase === 'type') {
        state(i, false);
        if (i < FORMULA.length) { i++; demoTimer = setTimeout(tick, 90); } else { phase = 'show'; demoTimer = setTimeout(tick, 600); }
      } else if (phase === 'show') { state(FORMULA.length, true); phase = 'hold'; demoTimer = setTimeout(tick, 3000); }
      else { i = 0; phase = 'type'; demoTimer = setTimeout(tick, 400); }
    };
    tick();
  }

  const focusHeading = (box) => { const h = box.querySelector('h2, h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } };
  const mount = (c, nodes, cls) => { destroyQ(); stopDemo(); if (App.views.task && App.views.task.cleanup) App.views.task.cleanup(); c.innerHTML = ''; c.appendChild(el('div', { class: 'doc ' + cls }, nodes)); };
  const go = (hash) => { App.focusContentAfterRoute = true; if (location.hash === hash) App.route(); else location.hash = hash; };

  /* Группа переключателей (кнопки с aria-pressed): Tab/Enter; onPick(value) вызывается при выборе. */
  function toggleGroup(label, items, current, onPick, cls) {
    const btns = items.map(([v, title, lang]) => el('button', { type: 'button', class: 'btn btn-ghost welcome-opt', 'data-value': v, 'aria-pressed': String(v === current), lang: lang || null }, title));
    const paint = (val) => btns.forEach((b) => { const on = b.getAttribute('data-value') === val; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('is-selected', on); });
    btns.forEach((b) => b.addEventListener('click', () => { const v = b.getAttribute('data-value'); paint(v); onPick(v); }));
    paint(current);
    return el('div', { class: 'welcome-opts ' + (cls || ''), role: 'group', 'aria-label': label }, btns);
  }

  /* ---------- Мастер ---------- */
  function finishWelcome(patch) { return App.onboarding.save(Object.assign({ done: true }, patch || {})); }

  function renderWelcome(c, focus) {
    const step = getStep();
    const idx = STEPS.indexOf(step);
    const ob = App.onboarding.get();
    const nav = (back, nextBtn) => el('div', { class: 'hero-actions welcome-actions' }, [
      back ? el('button', { type: 'button', class: 'btn btn-ghost welcome-back', onclick: () => { setStep(STEPS[idx - 1]); renderWelcome(c, true); } }, App.t('onb.back')) : null,
      nextBtn
    ]);
    const next = (label) => el('button', { type: 'button', class: 'btn btn-primary welcome-next', onclick: () => { setStep(STEPS[idx + 1]); renderWelcome(c, true); } }, label || App.t('onb.next'));
    const head = (title) => [
      el('p', { class: 'muted welcome-step' }, App.t('onb.step', { i: idx + 1, n: STEPS.length })),
      el('h1', { class: 'doc-title is-text welcome-title' }, title)
    ];
    let nodes;

    if (step === 'hello') {
      nodes = [
        el('div', { class: 'welcome-logo' }, el('img', { class: 'welcome-logo-img', src: 'img/icon.svg', alt: App.t('onb.hello.logo'), width: '96', height: '96' })),
        ...head(App.t('onb.hello.title')),
        el('p', { class: 'doc-summary welcome-text' }, App.t('onb.hello.text')),
        el('div', { class: 'welcome-demo', role: 'img', 'aria-label': App.t('onb.hello.demo') }, [
          el('div', { class: 'welcome-demo-bar' }, [el('span', { class: 'welcome-demo-ref' }, 'B4'), el('span', { class: 'welcome-demo-fx' }, 'fx'), el('span', { class: 'welcome-demo-formula' })]),
          el('div', { class: 'welcome-demo-grid' })
        ]),
        nav(false, next(App.t('onb.hello.start'))),
        el('p', null, el('button', { type: 'button', class: 'btn btn-ghost btn-sm welcome-skip', onclick: () => { finishWelcome(App.onboarding.get().done ? {} : { showWelcome: true }); setStep('hello'); go('#/'); } }, App.t('onb.skipAll'))),
        el('p', { class: 'muted welcome-skip-hint' }, App.t('onb.skipHint'))
      ];
    } else if (step === 'lang') {
      const I = App.i18n;
      const grp = toggleGroup(App.t('onb.lang.group'), I.langs.map((l) => [l, I.LABELS[l], l]), I.lang(), (l) => { setStep('lang'); I.setLang(l); }, 'welcome-langs');
      nodes = [...head(App.t('onb.lang.title')), el('p', { class: 'welcome-text' }, App.t('onb.lang.hint')), grp, nav(true, next())];
    } else if (step === 'excel') {
      const ex = { os: ob.excel.os, uiLang: ob.excel.uiLang };
      const I = App.i18n;
      const saveEx = () => { App.onboarding.save({ excel: ex }); App.util.settings.set('platform', ex.os); };
      nodes = [
        ...head(App.t('onb.excel.title')),
        el('p', { class: 'welcome-text' }, App.t('onb.excel.hint')),
        el('h2', { class: 'welcome-h2' }, App.t('onb.excel.os')),
        toggleGroup(App.t('onb.excel.os'), [['mac', 'Mac'], ['win', 'Windows']], ex.os, (v) => { ex.os = v; saveEx(); }, 'welcome-os'),
        el('h2', { class: 'welcome-h2' }, App.t('onb.excel.uiLang')),
        el('p', { class: 'muted welcome-text' }, App.t('onb.excel.uiLangHint')),
        toggleGroup(App.t('onb.excel.uiLang'), I.langs.map((l) => [l, I.LABELS[l], l]), ex.uiLang, (v) => { ex.uiLang = v; saveEx(); }, 'welcome-uilang'),
        nav(true, el('button', { type: 'button', class: 'btn btn-primary welcome-next', onclick: () => { saveEx(); setStep('choice'); renderWelcome(c, true); } }, App.t('onb.next')))
      ];
    } else {
      nodes = [
        ...head(App.t('onb.choice.title')),
        el('div', { class: 'welcome-choices' }, [
          el('button', { type: 'button', class: 'btn btn-ghost welcome-choice welcome-novice', onclick: () => {
            finishWelcome({ showWelcome: false }); setStep('hello');
            go('#/welcome/tips');
          } }, [el('strong', null, App.t('onb.choice.novice')), el('span', { class: 'muted' }, App.t('onb.choice.noviceHint'))]),
          el('button', { type: 'button', class: 'btn btn-primary welcome-choice welcome-take-test', onclick: () => { setStep('hello'); saveRun(null); go('#/welcome/test'); } },
            [el('strong', null, App.t('onb.choice.test')), el('span', null, App.t('onb.choice.testHint'))])
        ]),
        nav(true, null)
      ];
    }
    mount(c, nodes, 'welcome-page welcome-step-' + step);
    if (step === 'hello') startDemo(c.querySelector('.welcome-demo'));
    if (focus) focusHeading(c);
  }

  /* ---------- Тест ---------- */
  function judge(task, answer) {
    try {
      if (task.kind === 'formula') return !!App.checker.check(task, answer || {}).ok;
      return !!App.checker.checkAnswer(task, answer).ok;
    } catch (e) { return false; }
  }

  function finishTest(c, S) {
    const r = App.placement.result(S);
    App.onboarding.save({ done: true, showWelcome: false, placement: { date: r.date, level: r.level, start: r.start, blocks: r.blocks, modules: r.modules, answers: r.answers, topics: r.topics } });
    saveRun(null);
    go('#/welcome/result');
  }

  function renderTest(c, focus) {
    let S = loadRun();
    if (!S) { S = App.placement.start(String(Date.now())); saveRun(S); }
    const task = App.placement.next(S);
    if (!task) return finishTest(c, S);
    const n = S.history.length + 1;
    let last; // { answer } — последний ответ из App.question.body; undefined — ответа нет
    const body = App.question.body(task, (ok, answer) => { last = answer === undefined ? undefined : { answer }; }, { noSubmit: true });
    const ctl = body[body.length - 1];
    const nodes = body.filter((x) => x && !x.mount);
    const status = el('p', { class: 'muted placement-status', role: 'status' });
    const submit = (ok) => { App.placement.answer(S, task.id, ok); saveRun(S); renderTest(c, true); };

    mount(c, [
      el('p', { class: 'muted placement-note' }, App.t('onb.test.intro')),
      el('h2', { class: 'placement-q-title' }, App.t('onb.test.q', { n })),
      el('div', { class: 'task-prompt prose placement-prompt', html: App.richtext.block(task.prompt || '', { hints: false }) }),
      task.kind === 'formula' ? el('p', { class: 'muted' }, App.t('onb.test.formulaHint')) : null,
      ...nodes,
      status,
      el('div', { class: 'task-actions placement-actions' }, [
        el('button', { type: 'button', class: 'btn btn-primary placement-answer', onclick: () => {
          // Формула — текущие ячейки мини-листа (своей кнопки «Сохранить» в тесте нет); остальное — последний ответ.
          const cur = task.kind === 'formula' ? (() => { const v = ctl.flush(); return v ? { answer: v } : undefined; })() : last;
          if (!cur || cur.answer === undefined) { status.textContent = App.t('onb.test.needAnswer'); return; }
          submit(judge(task, cur.answer));
        } }, App.t('onb.test.answer')),
        el('button', { type: 'button', class: 'btn btn-ghost placement-dontknow', onclick: () => submit(false) }, App.t('onb.test.dontKnow')),
        el('button', { type: 'button', class: 'btn btn-ghost btn-sm placement-exit', onclick: () => {
          if (!window.confirm(App.t('onb.test.exitConfirm'))) return;
          saveRun(null);
          go(App.onboarding.get().done ? '#/' : '#/welcome');
        } }, App.t('onb.test.exit'))
      ])
    ], 'welcome-page placement-page placement-kind-' + task.kind);
    q = ctl;
    ctl.mount();
    c.querySelector('.placement-page').setAttribute('data-qid', task.id);
    if (focus) focusHeading(c);
  }

  /* ---------- Результат ---------- */
  function renderResult(c) {
    const p = App.onboarding.get().placement;
    if (!p) { location.replace('#/welcome'); return; }
    const lesson = (p.start && App.course.get(p.start)) || App.course.first();
    const blockNodes = App.placement.BLOCKS.map((b) => {
      const st = p.blocks[b.id] || 'new';
      return el('li', { class: 'placement-block is-' + st, 'data-block': b.id }, [
        el('span', { class: 'placement-block-name' }, App.t('onb.block.' + b.id)),
        el('span', { class: 'placement-chip is-' + st }, App.t('onb.status.' + st)),
        el('span', { class: 'muted placement-block-modules' }, App.t('onb.result.modules', { list: b.modules.join(', ') }))
      ]);
    });
    const topics = p.topics || [];
    mount(c, [
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('onb.result.title')),
        el('p', { class: 'placement-level placement-level-' + p.level, role: 'status' }, App.t('onb.result.level', { level: App.t('onb.level.' + p.level) })),
        el('p', { class: 'doc-summary' }, App.t('onb.result.summary', { n: Object.keys(p.answers || {}).length, date: p.date || '' }))
      ]),
      el('section', { class: 'doc-section' }, [el('h2', null, App.t('onb.result.map')), el('ul', { class: 'placement-map' }, blockNodes)]),
      el('section', { class: 'doc-section placement-start' }, [
        el('h2', null, App.t('onb.result.start')),
        lesson ? el('p', null, el('a', { class: 'btn btn-ghost placement-start-btn', href: '#/l/' + lesson.id }, App.t('onb.result.startBtn', { lesson: lesson.title }))) : null
      ]),
      el('section', { class: 'doc-section placement-weak' }, [
        el('h2', null, App.t('onb.result.weak')),
        topics.length ? el('ul', { class: 'placement-topics' }, topics.map((t) => el('li', null, t))) : el('p', { class: 'muted' }, App.t('onb.result.weakNone'))
      ]),
      el('div', { class: 'hero-actions' }, [
        el('a', { class: 'btn btn-primary placement-tips', href: '#/welcome/tips' }, App.t('onb.result.tips')),
        el('a', { class: 'btn btn-ghost placement-home', href: '#/' }, App.t('onb.result.home')),
        el('a', { class: 'btn btn-ghost placement-retake', href: '#/welcome/test' }, App.t('onb.result.retake'))
      ])
    ], 'welcome-page placement-page placement-result');
    focusHeading(c);
  }

  /* ---------- «Что умеет программа» ---------- */
  function renderTips(c) {
    const { mod } = App.util;
    const p = App.onboarding.get().placement;
    const lesson = (p && p.start && App.course.get(p.start)) || App.course.first();
    const TIPS = [
      ['search', null, [mod('K')]],
      ['print', '#/print', [mod('P')]],
      ['practice', '#/practice', ['Enter', 'F2', 'Esc']],
      ['sandbox', '#/sandbox', []],
      ['map', '#/map', []],
      ['sidebar', null, [mod('B')]],
      ['settings', '#/settings', []]
    ];
    mount(c, [
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('onb.tips.title')),
        el('p', { class: 'doc-summary' }, App.t('onb.tips.summary'))
      ]),
      el('ul', { class: 'welcome-tips' }, TIPS.map(([id, href, keys]) => el('li', { class: 'welcome-tip', 'data-tip': id }, [
        el('h2', { class: 'welcome-tip-title' }, App.t('onb.tips.' + id)),
        keys.length ? el('p', { class: 'welcome-tip-keys' }, keys.map((k) => el('kbd', null, k))) : null,
        el('p', { class: 'welcome-tip-text' }, App.t('onb.tips.' + id + 'Text')),
        href ? el('a', { class: 'welcome-tip-link', href, 'aria-label': App.t('onb.tips.open') + ': ' + App.t('onb.tips.' + id) }, App.t('onb.tips.open')) : null
      ]))),
      el('div', { class: 'hero-actions' }, [
        lesson ? el('a', { class: 'btn btn-primary welcome-tips-start', href: '#/l/' + lesson.id }, App.t('onb.result.startBtn', { lesson: lesson.title })) : null,
        el('a', { class: 'btn btn-ghost welcome-tips-home', href: '#/' }, App.t('onb.result.home'))
      ])
    ], 'welcome-page welcome-tips-page');
    focusHeading(c);
  }

  function render(container, mode) {
    if (mode === 'tips') return renderTips(container);
    if (mode === 'test') return renderTest(container, !!App.focusContentAfterRoute);
    if (mode === 'result') return renderResult(container);
    renderWelcome(container, !!App.focusContentAfterRoute);
  }

  App.views = App.views || {};
  App.views.welcome = { render, STEPS };
})();
