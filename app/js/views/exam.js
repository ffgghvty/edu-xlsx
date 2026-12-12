/*
 * Режим пробного экзамена (этап 14): #/exam — выбор и история попыток, #/exam/run — прохождение и итог.
 * Вопросы — обычные задания с полем exam: 'MO-200' | 'MO-201' (+ domain, explain). Во время экзамена подсказки, разбор и
 * результат проверки не показываются; ответ сохраняется, верность считается молча (App.checker). Очки практики не
 * начисляются, решённые в экзамене задания решёнными не помечаются. Итог пишется в xl.exams (App.progress.addExam).
 * Состояние попытки — в памяти и в sessionStorage (ключ xl.examRun), чтобы F5 не терял попытку.
 * Чистая логика (без DOM): App.exam.bank / pick / scoreOf / fmtTime.
 */
(function () {
  const { el } = App.util;
  const EXAMS = ['MO-200', 'MO-201'];
  const PASS = 700;
  const RUN_KEY = 'xl.examRun';
  const TITLES = { 'MO-200': 'MO-200 — Excel Associate', 'MO-201': 'MO-201 — Excel Expert' };
  let now = () => Date.now();
  let S = null;        // состояние попытки
  let timerId = null;
  let q = null;        // управление текущим вопросом (App.question.body): mount / destroy / flush
  let announced = {};  // какие объявления таймера уже сделаны
  let pending = null;  // сохраняет введённую, но не отправленную формулу текущего вопроса

  /* ---------- Чистая логика ---------- */
  const bank = (name) => App.tasks.all().filter((t) => t.exam === name);

  /* count: 0/null — все; не больше банка. Порядок зависит от seed. */
  function pick(name, count, seed) {
    const ids = bank(name).map((t) => t.id);
    const n = count > 0 ? Math.min(count, ids.length) : ids.length;
    return App.progress.seededShuffle(ids, 'exam:' + name + ':' + seed).slice(0, n);
  }

  /* answers: { id: { ok } } → { total, correct, score 0–1000, pct, passed, domains: { домен: [верно, всего] } } */
  function scoreOf(ids, answers) {
    const domains = {};
    let correct = 0;
    ids.forEach((id) => {
      const t = App.tasks.get(id);
      const ok = !!(answers[id] && answers[id].ok);
      if (ok) correct++;
      const d = (t && t.domain) || App.t('exam.domainOther');
      if (!domains[d]) domains[d] = [0, 0];
      domains[d][1]++;
      if (ok) domains[d][0]++;
    });
    const total = ids.length;
    const score = total ? Math.round((correct / total) * 1000) : 0;
    return { total, correct, score, pct: total ? Math.round((correct / total) * 100) : 0, passed: score >= PASS, domains };
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const p = (n) => String(n).padStart(2, '0');
    return (h ? h + ':' + p(m) : String(m)) + ':' + p(s);
  }
  const answered = (id) => !!(S.answers[id] && S.answers[id].answer !== undefined);
  const remaining = () => (S.endAt ? Math.ceil((S.endAt - now()) / 1000) : null);

  /* ---------- Состояние попытки ---------- */
  function persist() {
    try {
      if (!S || S.finished) sessionStorage.removeItem(RUN_KEY);
      else sessionStorage.setItem(RUN_KEY, JSON.stringify({ exam: S.exam, ids: S.ids, idx: S.idx, answers: Object.fromEntries(Object.keys(S.answers).map((k) => [k, { answer: S.answers[k].answer }])), flags: Array.from(S.flags), startedAt: S.startedAt, limit: S.limit, endAt: S.endAt, seed: S.seed }));
    } catch (e) { /* sessionStorage недоступен — попытка живёт в памяти */ }
  }
  function restore() {
    try {
      const r = JSON.parse(sessionStorage.getItem(RUN_KEY) || 'null');
      if (!r || EXAMS.indexOf(r.exam) < 0 || !Array.isArray(r.ids)) return null;
      const ids = r.ids.filter((id) => App.tasks.get(id) && App.tasks.get(id).exam === r.exam);
      if (!ids.length) return null;
      return { exam: r.exam, ids, idx: Math.min(Math.max(0, r.idx | 0), ids.length - 1), answers: r.answers && typeof r.answers === 'object' ? r.answers : {},
        flags: new Set((r.flags || []).filter((id) => ids.includes(id))), startedAt: +r.startedAt || now(), limit: +r.limit || 0, endAt: +r.endAt || 0, seed: r.seed, finished: false, result: null };
    } catch (e) { return null; }
  }

  function start(o) {
    const exam = EXAMS.indexOf(o && o.exam) >= 0 ? o.exam : 'MO-200';
    const seed = o && o.seed != null ? o.seed : now();
    const ids = pick(exam, o && o.count, seed);
    if (!ids.length) return null;
    const limit = o && o.limit > 0 ? o.limit : 0;
    S = { exam, ids, idx: 0, answers: {}, flags: new Set(), startedAt: now(), limit, endAt: limit ? now() + limit * 60000 : 0, seed, finished: false, result: null };
    announced = {};
    persist();
    return S;
  }

  /* Верность — по сохранённому ответу и текущему банку (в sessionStorage ok не хранится). */
  function judge(task, answer) {
    try {
      if (task.kind === 'formula') return !!App.checker.check(task, answer || {}).ok;
      return !!App.checker.checkAnswer(task, answer).ok;
    } catch (e) { return false; }
  }
  function finish(timeUp) {
    if (!S || S.finished) return;
    if (pending) pending();
    Object.keys(S.answers).forEach((id) => { const t = App.tasks.get(id); if (t) S.answers[id].ok = judge(t, S.answers[id].answer); });
    const sc = scoreOf(S.ids, S.answers);
    const seconds = Math.max(0, Math.round((now() - S.startedAt) / 1000));
    const rec = { id: 'x' + S.startedAt.toString(36) + Math.floor(Math.random() * 1296).toString(36), exam: S.exam, at: new Date(now()).toISOString(),
      total: sc.total, correct: sc.correct, score: sc.score, limit: S.limit, seconds, domains: sc.domains };
    App.progress.addExam(rec);
    S.finished = true;
    S.result = Object.assign({ timeUp: !!timeUp, seconds }, sc);
    stopTimer();
    persist();
  }

  /* ---------- Таймер ---------- */
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function announce(text) { const a = document.querySelector('.exam-announce'); if (a) a.textContent = text; }
  function tick() {
    if (!S || S.finished || !S.endAt) return;
    const left = remaining();
    const t = document.querySelector('.exam-timer');
    if (t) { t.textContent = fmtTime(left); t.classList.toggle('is-low', left <= 300); }
    if (left <= 300 && left > 60 && !announced[5]) { announced[5] = 1; announce(App.t('exam.left5')); }
    if (left <= 60 && left > 0 && !announced[1]) { announced[1] = 1; announce(App.t('exam.left1')); }
    if (left <= 0) { finish(true); const c = document.getElementById('content'); if (c && /^#\/exam\/run/.test(location.hash)) render(c, 'run'); }
  }
  function startTimer() { stopTimer(); if (S && !S.finished && S.endAt) timerId = setInterval(tick, 1000); }

  function destroyGrid() { pending = null; if (q) { q.destroy(); q = null; } }
  window.addEventListener('hashchange', () => { if (!/^#\/exam/.test(location.hash)) { stopTimer(); destroyGrid(); } });

  const focusHeading = (box) => { const h = box.querySelector('h2, h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } };
  const clearBox = (c) => { if (App.views.task) App.views.task.cleanup(); destroyGrid(); c.innerHTML = ''; };

  /* ---------- Экран выбора ---------- */
  function renderSetup(container) {
    clearBox(container);
    stopTimer();
    const P = App.progress;
    const resumable = S && !S.finished ? S : null;
    const exams = EXAMS.map((n) => ({ name: n, size: bank(n).length }));
    const first = exams.find((e) => e.size) || exams[0];
    const sel = { exam: first.name, count: 0, limit: 50 };

    const countSel = el('select', { id: 'exam-count', class: 'exam-select' });
    const fillCounts = () => {
      const size = exams.find((e) => e.name === sel.exam).size;
      countSel.textContent = '';
      countSel.appendChild(el('option', { value: '0' }, App.t('exam.all', { n: size })));
      [20, 30].filter((n) => n < size).forEach((n) => countSel.appendChild(el('option', { value: String(n) }, String(n))));
      sel.count = 0;
    };
    countSel.addEventListener('change', () => { sel.count = Number(countSel.value); });
    const timeSel = el('select', { id: 'exam-limit', class: 'exam-select' }, [[50, App.t('exam.limit50')], [30, App.t('exam.limit30')], [90, App.t('exam.limit90')], [0, App.t('exam.limit0')]].map(([v, t]) => el('option', { value: String(v) }, t)));
    timeSel.addEventListener('change', () => { sel.limit = Number(timeSel.value); });

    const startBtn = el('button', { class: 'btn btn-primary exam-start', type: 'button' }, App.t('exam.start'));
    const note = el('p', { class: 'muted exam-note', role: 'status' });
    const sync = () => {
      const size = exams.find((e) => e.name === sel.exam).size;
      startBtn.disabled = !size;
      note.textContent = size ? '' : App.t('exam.bankEmpty');
    };
    const radios = el('div', { class: 'exam-choices', role: 'radiogroup', 'aria-label': App.t('exam.exam') }, exams.map((e) => {
      const input = el('input', { type: 'radio', name: 'exam-name', value: e.name });
      input.checked = e.name === sel.exam;
      input.addEventListener('change', () => { sel.exam = e.name; fillCounts(); sync(); });
      return el('label', { class: 'task-option exam-choice' }, [input, el('span', null, [el('strong', null, e.name), ' · ' + TITLES[e.name].replace(e.name + ' — ', '') + ' · ' + App.t('exam.qAbbr', { n: e.size })])]);
    }));
    fillCounts(); sync();
    startBtn.addEventListener('click', () => {
      if (resumable && !window.confirm(App.t('exam.confirmRestart'))) return;
      if (!start(sel)) return;
      App.focusContentAfterRoute = true;
      location.hash = '#/exam/run';
    });

    const hist = P.exams();
    const histBox = hist.length ? el('div', { class: 'exam-history' }, hist.map((r) => {
      const d = new Date(r.at);
      const when = isNaN(d) ? '' : d.toLocaleString({ ru: 'ru-RU', en: 'en-GB', pl: 'pl-PL' }[App.i18n.lang()] || 'ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const doms = Object.keys(r.domains);
      return el('details', { class: 'exam-hist-item' }, [
        el('summary', null, [
          el('strong', null, r.exam), ' · ' + when + ' · ',
          el('span', { class: 'exam-score ' + (r.score >= PASS ? 'is-pass' : 'is-fail') }, r.score + ' / 1000'),
          ' · ' + App.t('viewsA.common.xOfY', { a: r.correct, b: r.total }) + ' · ' + fmtTime(r.seconds)
        ]),
        doms.length ? el('ul', { class: 'exam-hist-domains' }, doms.map((k) => el('li', null, k + ': ' + App.t('viewsA.common.xOfY', { a: r.domains[k][0], b: r.domains[k][1] })))) : null
      ]);
    })) : el('p', { class: 'muted' }, App.t('exam.noHistory'));

    container.appendChild(el('div', { class: 'doc exam-page' }, [
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('exam.title')),
        el('p', { class: 'doc-summary' }, App.t('exam.summary'))
      ]),
      resumable ? el('div', { class: 'exam-resume', role: 'status' }, [
        el('span', null, App.t('exam.resume', { exam: resumable.exam, a: resumable.ids.filter(answered).length, b: resumable.ids.length })),
        el('a', { class: 'btn btn-primary btn-sm', href: '#/exam/run' }, App.t('exam.continue')),
        el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { S = null; persist(); renderSetup(container); } }, App.t('exam.cancelAttempt'))
      ]) : null,
      el('fieldset', { class: 'exam-fieldset' }, [el('legend', null, App.t('exam.exam')), radios]),
      el('div', { class: 'exam-options' }, [
        el('label', { for: 'exam-count' }, App.t('exam.questions') + ' '), countSel,
        el('label', { for: 'exam-limit' }, App.t('exam.time') + ' '), timeSel
      ]),
      el('div', { class: 'hero-actions' }, [startBtn, el('a', { class: 'btn btn-ghost', href: '#/practice' }, App.t('viewsA.common.toTasks'))]),
      note,
      el('h2', { class: 'exam-h2' }, App.t('exam.history')),
      histBox
    ]));
  }

  /* ---------- Вопрос ---------- */
  function setAnswer(id, ok, answer) {
    if (answer === undefined) delete S.answers[id]; else S.answers[id] = { ok: !!ok, answer };
    persist();
    refreshNav();
  }

  /* Тело вопроса — общий рендер App.question.body (views/question.js); неотправленная формула сохраняется через flush. */
  function questionBody(task) {
    const id = task.id;
    const body = App.question.body(task, (ok, answer) => setAnswer(id, ok, answer), {
      saved: S.answers[id] ? S.answers[id].answer : undefined,
      onPending: (ok, answer) => { S.answers[id] = { ok: false, answer }; }
    });
    q = body[body.length - 1];
    pending = () => { if (q) q.flush(); };
    return body;
  }

  function navBtn(i) {
    const id = S.ids[i];
    const a = answered(id), f = S.flags.has(id);
    const b = el('button', { type: 'button', class: 'exam-nav-btn' + (a ? ' is-answered' : '') + (f ? ' is-flagged' : '') + (i === S.idx ? ' is-current' : ''),
      'aria-label': [App.t('viewsA.common.question', { n: i + 1 }), a ? App.t('exam.answeredYes') : App.t('exam.unanswered'), f ? App.t('exam.flagged') : null].filter(Boolean).join(', '), onclick: () => goTo(i) }, String(i + 1));
    if (i === S.idx) b.setAttribute('aria-current', 'true');
    return b;
  }
  function refreshNav() {
    const nav = document.querySelector('.exam-nav');
    if (nav) { nav.textContent = ''; S.ids.forEach((_, i) => nav.appendChild(navBtn(i))); }
    const pr = document.querySelector('.exam-bar .session-progress');
    if (pr) pr.value = S.ids.filter(answered).length;
  }
  function goTo(i) {
    S.idx = Math.max(0, Math.min(S.ids.length - 1, i));
    persist();
    const c = document.getElementById('content');
    renderRun(c, false);
  }

  function renderRun(container, confirming) {
    clearBox(container);
    const id = S.ids[S.idx];
    const task = App.tasks.get(id);
    const total = S.ids.length;
    const body = questionBody(task);
    const mounts = body.filter((x) => x && x.mount);
    const nodes = body.filter((x) => x && !x.mount);
    const flagged = S.flags.has(id);
    const left = remaining();

    const bar = el('div', { class: 'session-bar exam-bar' }, [
      el('strong', { class: 'exam-name' }, S.exam),
      el('span', { class: 'exam-count' }, App.t('viewsA.common.xOfY', { a: S.idx + 1, b: total })),
      el('progress', { class: 'session-progress', max: String(total), value: String(S.ids.filter(answered).length), 'aria-label': App.t('exam.answeredLabel') }),
      S.endAt ? el('span', { class: 'exam-timer' + (left <= 300 ? ' is-low' : ''), role: 'timer', 'aria-live': 'off', 'aria-label': App.t('exam.timeLeftLabel') }, fmtTime(left)) : el('span', { class: 'muted exam-timer-off' }, App.t('exam.noTimer')),
      el('button', { class: 'btn btn-ghost btn-sm exam-finish', type: 'button', onclick: () => { if (pending) pending(); renderRun(container, true); } }, App.t('exam.finishExam'))
    ]);
    const confirmBox = confirming ? el('div', { class: 'exam-confirm', role: 'alertdialog', 'aria-labelledby': 'exam-confirm-t' }, [
      el('p', { id: 'exam-confirm-t' }, App.t('exam.confirmFinish', { a: S.ids.filter(answered).length, b: total, f: S.flags.size })),
      el('div', { class: 'hero-actions' }, [
        el('button', { class: 'btn btn-primary exam-confirm-yes', type: 'button', onclick: () => { finish(false); renderResult(container); } }, App.t('viewsA.common.finish')),
        el('button', { class: 'btn btn-ghost exam-confirm-no', type: 'button', onclick: () => renderRun(container, false) }, App.t('exam.backToQuestions'))
      ])
    ]) : null;

    container.appendChild(el('div', { class: 'doc exam-page exam-run' }, [
      bar,
      el('div', { class: 'exam-announce visually-hidden', role: 'status', 'aria-live': 'polite' }),
      confirmBox,
      el('h2', { class: 'exam-q-title' }, App.t('viewsA.common.question', { n: S.idx + 1 })),
      el('div', { class: 'task-prompt prose', html: App.richtext.block(task.prompt || '', { hints: false }) }),
      ...nodes,
      el('div', { class: 'task-actions exam-actions' }, [
        el('button', { class: 'btn btn-ghost exam-prev', type: 'button', disabled: S.idx === 0, onclick: () => goTo(S.idx - 1) }, App.t('exam.prev')),
        el('button', { class: 'btn btn-ghost exam-flag', type: 'button', 'aria-pressed': String(flagged), onclick: (e) => {
          const on = !S.flags.has(id);
          if (on) S.flags.add(id); else S.flags.delete(id);
          persist(); refreshNav();
          e.currentTarget.setAttribute('aria-pressed', String(on));
          e.currentTarget.textContent = on ? App.t('exam.unflag') : App.t('exam.flag');
        } }, flagged ? App.t('exam.unflag') : App.t('exam.flag')),
        S.idx < total - 1 ? el('button', { class: 'btn btn-primary exam-next', type: 'button', onclick: () => goTo(S.idx + 1) }, App.t('exam.next'))
          : el('button', { class: 'btn btn-primary exam-next', type: 'button', onclick: () => { if (pending) pending(); renderRun(container, true); } }, App.t('exam.toFinish'))
      ]),
      el('nav', { class: 'exam-nav', 'aria-label': App.t('exam.navLabel') }, S.ids.map((_, i) => navBtn(i)))
    ]));
    mounts.forEach((x) => x.mount());
    startTimer();
    if (confirming) { const y = container.querySelector('.exam-confirm-yes'); if (y) y.focus(); }
    else focusHeading(container);
  }

  /* ---------- Итог ---------- */
  function userAnswerText(task, ans) {
    if (ans === undefined) return null;
    if (task.kind === 'choice') return String((task.options || [])[ans]);
    if (task.kind === 'multi') return (ans || []).map((i) => String((task.options || [])[i])).join('; ');
    if (task.kind === 'formula') return Object.keys(ans || {}).map((r) => r + ': ' + ans[r]).join('; ');
    return String(ans);
  }
  function correctText(task) {
    if (task.kind === 'choice') return String((task.options || [])[task.answer]);
    if (task.kind === 'multi') return (task.answer || []).map((i) => String((task.options || [])[i])).join('; ');
    if (task.kind === 'formula') return task.solution;
    const ev = App.checker.expectedValue(task);
    return ev.error ? ev.error : String(Array.isArray(ev.value) ? JSON.stringify(ev.value) : typeof ev.value === 'number' ? App.engine.numberToText(ev.value) : typeof ev.value === 'boolean' ? String(ev.value).toUpperCase() : ev.value);
  }

  function renderResult(container) {
    clearBox(container);
    const r = S.result;
    const doms = Object.keys(r.domains);
    const code = (t, mono) => el(mono ? 'code' : 'span', mono ? null : { class: 'is-text' }, t);
    container.appendChild(el('div', { class: 'doc exam-page exam-result' }, [
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('exam.resultTitle', { exam: S.exam })),
        el('p', { class: 'doc-summary' }, r.timeUp ? App.t('exam.timeUp') : App.t('exam.done'))
      ]),
      el('div', { class: 'exam-verdict ' + (r.passed ? 'is-pass' : 'is-fail'), role: 'status' }, [
        el('span', { class: 'exam-score-big' }, r.score + ' / 1000'),
        el('span', null, ' · ' + App.t('exam.verdict', { verdict: r.passed ? App.t('exam.passed') : App.t('exam.failed', { pass: PASS }), a: r.correct, b: r.total, pct: r.pct, time: fmtTime(r.seconds) }))
      ]),
      el('h2', { class: 'exam-h2' }, App.t('exam.byDomain')),
      el('table', { class: 'exam-domains' }, [
        el('thead', null, el('tr', null, [App.t('exam.colDomain'), App.t('exam.colCorrect'), '%'].map((h) => el('th', { scope: 'col' }, h)))),
        el('tbody', null, doms.map((k) => el('tr', null, [el('td', null, k), el('td', null, App.t('viewsA.common.xOfY', { a: r.domains[k][0], b: r.domains[k][1] })), el('td', null, Math.round((r.domains[k][0] / r.domains[k][1]) * 100) + '%')])))
      ]),
      el('h2', { class: 'exam-h2' }, App.t('exam.review')),
      el('div', { class: 'exam-review' }, S.ids.map((id, i) => {
        const t = App.tasks.get(id);
        const a = S.answers[id];
        const ok = !!(a && a.ok);
        const mine = userAnswerText(t, a ? a.answer : undefined);
        return el('details', { class: 'exam-review-item ' + (ok ? 'is-ok' : 'is-bad') }, [
          el('summary', null, [el('span', { class: 'exam-mark', 'aria-hidden': 'true' }, ok ? '✓' : '✗'), el('span', { class: 'visually-hidden' }, (ok ? App.t('exam.ok') : mine === null ? App.t('exam.unanswered') : App.t('exam.wrong')) + '. '),
            ' ' + App.t('viewsA.common.question', { n: i + 1 }) + (t.domain ? ' · ' + t.domain : ''), mine === null ? el('span', { class: 'muted' }, ' · ' + App.t('exam.unanswered')) : null]),
          el('div', { class: 'task-prompt prose', html: App.richtext.block(t.prompt || '') }),
          el('p', null, [el('strong', null, App.t('exam.yourAnswer') + ' '), mine === null ? el('span', { class: 'muted' }, App.t('exam.none')) : code(mine, t.kind === 'formula' || t.kind === 'predict')]),
          el('p', null, [el('strong', null, App.t('exam.colCorrect') + ': '), code(correctText(t), t.kind === 'formula' || t.kind === 'predict')]),
          t.explain ? el('div', { class: 'prose', html: App.richtext.block(t.explain) }) : null,
          el('p', null, el('a', { href: '#/practice/' + id }, App.t('exam.openAsTask')))
        ]);
      })),
      el('div', { class: 'hero-actions' }, [
        el('button', { class: 'btn btn-primary exam-again', type: 'button', onclick: () => { S = null; persist(); location.hash = '#/exam'; } }, App.t('exam.toSetup')),
        el('a', { class: 'btn btn-ghost', href: '#/practice' }, App.t('viewsA.common.toTasks'))
      ])
    ]));
    focusHeading(container);
  }

  /* ---------- Вход ---------- */
  function render(container, mode) {
    if (mode === 'run') {
      if (!S) S = restore();
      if (!S) { location.replace('#/exam'); return; }
      if (S.finished) return renderResult(container);
      if (S.endAt && remaining() <= 0) { finish(true); return renderResult(container); }
      announced = {};
      return renderRun(container, false);
    }
    if (!S) S = restore();
    renderSetup(container);
  }

  App.views = App.views || {};
  App.views.exam = { render };
  App.exam = { EXAMS, PASS, bank, pick, scoreOf, fmtTime, start, finish, state: () => S, _reset() { S = null; stopTimer(); }, _setNow(f) { now = f || (() => Date.now()); } };
})();
