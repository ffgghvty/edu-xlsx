/*
 * Страница задания (#/practice/<id>) и список заданий (#/practice).
 * Задание kind: 'formula' решается в мини-листе (App.grid) и проверяется App.checker на видимых данных и скрытых
 * вариантах. Черновик — JSON ввода ячеек target в App.progress.setDraft(id, …). Все значения — textContent / richtext.
 */
(function () {
  const { el } = App.util;
  const LEVEL_CLS = { 1: 'level-basic', 2: 'level-middle', 3: 'level-advanced' };
  let current = null; // { grid, onKey } — снимаем при уходе со страницы

  function cleanup() {
    if (!current) return;
    current.grid.destroy();
    document.removeEventListener('keydown', current.onKey, true);
    window.removeEventListener('hashchange', cleanup);
    current = null;
  }

  const levelBadge = (task) => el('span', { class: 'level ' + (LEVEL_CLS[task.level] || ''), title: App.t('viewsA.common.level') }, App.t('viewsA.common.levelBadge.' + task.level));
  const modKey = () => (App.util.isMac ? '⌘' : 'Ctrl+');

  /* «+15 (−25% за подсказку)» после первого решения; при повторном — короткая пометка; «в повторении» — по review. */
  function pointsTail(info) {
    if (!info) return '';
    const P = App.progress;
    let t = info.first ? ' ' + P.pointsLabel(info) : ' ' + App.t('task.alreadySolved');
    if (info.review) {
      if (info.review.added) t += ' ' + (info.review.reason ? App.t('task.reviewAddedReason', { reason: info.review.reason }) : App.t('task.reviewAdded'));
      else if (info.review.done) t += ' ' + App.t('task.reviewDone');
      else if (info.review.nextStep) t += ' ' + App.t('task.reviewNext', { step: info.review.nextStep });
    }
    return t;
  }

  /* Блок «что дальше» под решением: в сессии — кнопка сессии, иначе следующее задание списка. */
  function nextBlock(box, next, opts) {
    if (opts && opts.session) {
      box.appendChild(el('p', null, el('button', { class: 'btn btn-primary session-next', type: 'button', onclick: opts.session.onNext }, opts.session.isLast ? App.t('task.endSession') : App.t('task.nextInSession'))));
    } else if (next) box.appendChild(el('p', null, el('a', { class: 'btn btn-primary', href: '#/practice/' + next.id }, App.t('task.nextTask'))));
    else box.appendChild(el('p', null, el('a', { href: '#/practice' }, App.t('task.allTasks'))));
  }

  /* Строка с {name} → узлы: текст и подставленные элементы (порядок слов задаёт язык). */
  function templateNodes(str, map) {
    return String(str).split(/(\{\w+\})/).map((p) => { const m = /^\{(\w+)\}$/.exec(p); return m && map[m[1]] ? map[m[1]] : p; }).filter((p) => p !== '');
  }

  function readDraft(id) {
    try { const d = JSON.parse(App.progress.getDraft(id) || 'null'); return d && typeof d === 'object' && !Array.isArray(d) ? d : {}; }
    catch (e) { return {}; }
  }

  /* Массив-ответ predict → '{1,2;"a",TRUE}' (как массив-константа Excel). */
  function arrayText(rows) {
    const E = App.engine;
    const one = (x) => (x === null ? '0' : typeof x === 'number' ? E.numberToText(x) : typeof x === 'boolean' ? String(x).toUpperCase() :
      E.isErrorCode(x) ? x : '"' + String(x).replace(/"/g, '""') + '"');
    return '{' + rows.map((row) => row.map(one).join(',')).join(';') + '}';
  }

  function render(container, task, opts) {
    cleanup();
    if (task.kind !== 'formula') return renderOther(container, task, opts);
    const P = App.progress;
    const refs = App.checker.targetRefs(task.target);
    const targetSet = new Set(refs);
    const sheetCells = (task.sheet && task.sheet.cells) || {};
    const wb = App.checker.buildWorkbook(task.sheet);
    const draft = readDraft(task.id);
    refs.forEach((r) => { if (typeof draft[r] === 'string') wb.set('Sheet1', r, draft[r]); });

    const all = App.tasks.all();
    const next = all[all.indexOf(task) + 1];

    const result = el('div', { class: 'task-result', role: 'status', 'aria-live': 'polite' });
    result.hidden = true;
    const hintsList = el('ol', { class: 'task-hints' });
    const solutionBox = el('div', { class: 'task-solution' });
    const explainBox = el('div', { class: 'task-explain' });
    const btnCheck = el('button', { class: 'btn btn-check', type: 'button', title: App.t('task.checkTitle', { key: modKey() }) }, [App.t('viewsA.common.check') + ' ', el('kbd', null, modKey() + '↵')]);
    const btnHint = el('button', { class: 'btn btn-ghost', type: 'button' }, App.t('viewsA.common.hint'));
    const btnReveal = el('button', { class: 'btn btn-ghost', type: 'button' }, App.t('task.reveal'));
    const btnReset = el('button', { class: 'btn btn-ghost', type: 'button', title: App.t('task.resetTitle') }, App.t('task.reset'));
    const sheetBox = el('div', { class: 'task-sheet' });
    const solvedChip = el('span', { class: 'meta-chip ok' }, App.t('viewsA.common.solved'));

    function showResult(kind, text) {
      result.hidden = !text;
      result.className = 'task-result' + (kind ? ' is-' + kind : '');
      result.textContent = text || '';
    }

    function saveDraft() {
      const d = {};
      refs.forEach((r) => { const v = grid.getInput(r); if (v !== '') d[r] = v; });
      if (Object.keys(d).length) P.setDraft(task.id, JSON.stringify(d)); else P.clearDraft(task.id);
    }

    const grid = App.grid.create(sheetBox, {
      workbook: wb, sheet: 'Sheet1',
      rows: (task.sheet && task.sheet.rows) || 10, cols: (task.sheet && task.sheet.cols) || 6,
      target: task.target, label: App.t('task.sheetLabel'),
      editable: (r) => targetSet.has(r),
      onChange: () => { saveDraft(); showResult(null, ''); },
      onMessage: (text, kind) => showResult(kind === 'syntax' ? 'fail' : null, text)
    });
    grid.select(refs[0]);

    function updateHints() {
      const hints = task.hints || [];
      const n = Math.min(P.hintsUsed(task.id), hints.length);
      hintsList.textContent = '';
      hints.slice(0, n).forEach((h) => hintsList.appendChild(el('li', { html: App.richtext.inline(h) })));
      hintsList.hidden = n === 0;
      btnHint.disabled = n >= hints.length;
      btnHint.textContent = hints.length ? (n >= hints.length ? App.t('viewsA.common.hintsOut') : App.t('viewsA.common.hintN', { cur: n + 1, total: hints.length })) : App.t('viewsA.common.hintsNone');
    }
    function updateReveal() {
      const can = P.isSolved(task.id) || P.isRevealed(task.id) || P.hintsUsed(task.id) >= Math.min(3, (task.hints || []).length || 3) || P.attempts(task.id) >= 3;
      btnReveal.hidden = !can;
      solutionBox.textContent = '';
      solutionBox.hidden = !P.isRevealed(task.id);
      if (P.isRevealed(task.id)) {
        solutionBox.appendChild(el('p', null, [el('strong', null, App.t('task.solutionColon') + ' '), el('code', null, task.solution)]));
        if (task.spill) solutionBox.appendChild(el('p', { class: 'muted' }, App.t('task.spillNote', { ref: refs[0] })));
        if (refs.length > 1) solutionBox.appendChild(el('p', { class: 'muted' }, App.t('task.fillNote', { ref: refs[0], range: task.target.toUpperCase() })));
      }
    }
    function updateSolved() {
      const solved = P.isSolved(task.id);
      solvedChip.hidden = !solved;
      explainBox.textContent = '';
      explainBox.hidden = !solved;
      if (solved) {
        if (task.explain) explainBox.appendChild(el('div', { class: 'prose', html: App.richtext.block(task.explain) }));
        nextBlock(explainBox, next, opts);
      }
    }

    function check() {
      if (!grid.commitEdit()) return;
      const inputs = {};
      refs.forEach((r) => { inputs[r] = grid.getInput(r); });
      const res = App.checker.check(task, inputs);
      grid.clearMarks();
      if (res.cells && res.stage !== 'empty') {
        grid.markCells(res.cells.filter((c) => c.ok).map((c) => c.ref), 'ok');
        grid.markCells(res.cells.filter((c) => !c.ok).map((c) => c.ref), 'fail');
      }
      if (res.ok) {
        const info = P.markSolved(task);
        showResult('ok', res.message + pointsTail(info));
        if (opts && opts.session) opts.session.onSolved(task.id, info);
      } else {
        if (res.stage !== 'empty') P.recordAttempt(task.id);
        showResult('fail', res.message);
      }
      updateSolved();
      updateReveal();
    }

    btnCheck.addEventListener('click', check);
    btnHint.addEventListener('click', () => { P.openHint(task.id); updateHints(); updateReveal(); });
    btnReveal.addEventListener('click', () => { P.reveal(task.id); updateReveal(); });
    btnReset.addEventListener('click', () => {
      refs.forEach((r) => grid.setInput(r, Object.prototype.hasOwnProperty.call(sheetCells, r) ? sheetCells[r] : ''));
      P.clearDraft(task.id);
      grid.clearMarks();
      grid.select(refs[0]);
      showResult(null, '');
      grid.focus();
    });

    const page = el('div', { class: 'doc task-page' }, [
      el('div', { class: 'breadcrumb' }, [
        el('a', { href: '#/practice' }, App.t('viewsA.common.tasks')), el('span', { class: 'sep' }, '›'),
        el('span', { class: 'muted' }, App.t('viewsA.common.taskNum', { n: task.number, total: all.length }))
      ]),
      App.views.entry.untranslatedNote(task),
      el('header', { class: 'task-head' }, [
        el('h1', { class: 'doc-title is-text' }, task.title),
        levelBadge(task),
        solvedChip,
        App.views.bookmarkButton(task.id)
      ]),
      el('div', { class: 'task-prompt prose', html: App.richtext.block(task.prompt || '') }),
      sheetBox,
      el('div', { class: 'task-actions' }, [btnCheck, btnHint, btnReveal, btnReset]),
      result,
      hintsList,
      solutionBox,
      explainBox
    ]);
    container.innerHTML = '';
    container.appendChild(page);
    grid.refresh(); // лист уже в документе — пересчитать рамку выделения

    const onKey = (e) => {
      const mod = App.util.isMac ? e.metaKey : e.ctrlKey;
      if (mod && e.key === 'Enter' && page.isConnected) { e.preventDefault(); e.stopPropagation(); check(); }
    };
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('hashchange', cleanup);
    current = { grid, onKey };

    updateHints();
    updateReveal();
    updateSolved();
  }

  /* Задания видов choice / multi / predict / excel: выбор ответа или ввод значения; проверка — App.checker.checkAnswer. */
  function renderOther(container, task, opts) {
    const P = App.progress;
    const kind = task.kind;
    const all = App.tasks.all();
    const next = all[all.indexOf(task) + 1];
    const result = el('div', { class: 'task-result', role: 'status', 'aria-live': 'polite' });
    result.hidden = true;
    const hintsList = el('ol', { class: 'task-hints' });
    const solutionBox = el('div', { class: 'task-solution' });
    const explainBox = el('div', { class: 'task-explain' });
    const solvedChip = el('span', { class: 'meta-chip ok' }, App.t('viewsA.common.solved'));
    const btnCheck = el('button', { class: 'btn btn-check', type: 'button' }, App.t('viewsA.common.check'));
    const btnHint = el('button', { class: 'btn btn-ghost', type: 'button' }, App.t('viewsA.common.hint'));
    const btnReveal = el('button', { class: 'btn btn-ghost', type: 'button' }, App.t('task.revealAnswer'));
    const showResult = (k, text) => { result.hidden = !text; result.className = 'task-result' + (k ? ' is-' + k : ''); result.textContent = text || ''; };

    // --- поле ответа по виду ---
    const inputs = [];
    let answerBox, readAnswer, gridObj = null;
    const draftKey = (v) => P.setDraft(task.id, JSON.stringify(v));
    const draft = (() => { try { return JSON.parse(P.getDraft(task.id) || 'null'); } catch (e) { return null; } })();
    if (kind === 'choice' || kind === 'multi') {
      const multi = kind === 'multi';
      const name = 'opt-' + task.id;
      const saved = multi ? (Array.isArray(draft) ? draft : []) : (typeof draft === 'number' ? [draft] : []);
      const list = el('div', { class: 'task-options', role: multi ? 'group' : 'radiogroup', 'aria-label': App.t('viewsA.common.options') });
      (task.options || []).forEach((opt, i) => {
        const input = el('input', { type: multi ? 'checkbox' : 'radio', name, value: String(i) });
        if (saved.includes(i)) input.checked = true;
        input.addEventListener('change', () => { saveDraft(); showResult(null, ''); });
        inputs.push(input);
        list.appendChild(el('label', { class: 'task-option' }, [input, el('span', { html: App.richtext.inline(String(opt), { hints: false }) })]));
      });
      answerBox = list;
      const chosen = () => inputs.filter((i) => i.checked).map((i) => Number(i.value));
      readAnswer = () => (multi ? chosen() : (chosen()[0] != null ? chosen()[0] : null));
      var saveDraft = () => { const c = chosen(); if (c.length) draftKey(multi ? c : c[0]); else P.clearDraft(task.id); };
    } else {
      const input = el('input', { type: 'text', class: 'task-input', id: 'ans-' + task.id, autocomplete: 'off', spellcheck: 'false',
        placeholder: kind === 'excel' ? App.t('task.phExcel') : App.t('viewsA.common.whatReturns'), 'aria-label': App.t('viewsA.common.answer') });
      if (typeof draft === 'string') input.value = draft;
      input.addEventListener('input', () => { if (input.value) draftKey(input.value); else P.clearDraft(task.id); showResult(null, ''); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      inputs.push(input);
      const parts = [];
      if (kind === 'predict') {
        parts.push(el('p', null, [el('span', { class: 'muted' }, App.t('viewsA.common.formulaColon') + ' '), el('code', { class: 'task-formula' }, task.formula)]));
        const cells = (task.sheet && task.sheet.cells) || {};
        if (Object.keys(cells).length) {
          const sheetBox = el('div', { class: 'task-sheet' });
          parts.push(sheetBox);
          const wb = App.checker.buildWorkbook(task.sheet);
          gridObj = { sheetBox, wb };
        }
      } else {
        parts.push(el('p', { class: 'task-workbook' }, templateNodes(App.t('task.workbook'), {
          book: el('a', { href: '../datasets/' + task.workbook + '.xlsx', download: task.workbook + '.xlsx' }, task.workbook + '.xlsx'),
          dir: el('code', null, 'datasets/'), csv: el('code', null, 'datasets/' + task.workbook + '/')
        })));
      }
      parts.push(el('label', { class: 'task-input-label', for: 'ans-' + task.id }, App.t('viewsA.common.answerColon') + ' '), input);
      answerBox = el('div', { class: 'task-answer' }, parts);
      readAnswer = () => input.value;
    }

    function updateHints() {
      const hints = task.hints || [];
      const n = Math.min(P.hintsUsed(task.id), hints.length);
      hintsList.textContent = '';
      hints.slice(0, n).forEach((h) => hintsList.appendChild(el('li', { html: App.richtext.inline(h) })));
      hintsList.hidden = n === 0;
      btnHint.disabled = n >= hints.length;
      btnHint.textContent = hints.length ? (n >= hints.length ? App.t('viewsA.common.hintsOut') : App.t('viewsA.common.hintN', { cur: n + 1, total: hints.length })) : App.t('viewsA.common.hintsNone');
    }
    function answerText() {
      if (kind === 'choice') return String((task.options || [])[task.answer]);
      if (kind === 'multi') return (task.answer || []).map((i) => String((task.options || [])[i])).join('; ');
      const ev = App.checker.expectedValue(task);
      if (!ev.error && Array.isArray(ev.value)) return arrayText(ev.value);
      return ev.error ? ev.error : typeof ev.value === 'string' && !App.engine.isErrorCode(ev.value) ? '«' + ev.value + '»' : String(typeof ev.value === 'number' ? App.engine.numberToText(ev.value) : typeof ev.value === 'boolean' ? String(ev.value).toUpperCase() : ev.value);
    }
    function updateReveal() {
      const can = P.isSolved(task.id) || P.isRevealed(task.id) || P.hintsUsed(task.id) >= Math.min(3, (task.hints || []).length || 3) || P.attempts(task.id) >= 3;
      btnReveal.hidden = !can;
      solutionBox.textContent = '';
      solutionBox.hidden = !P.isRevealed(task.id);
      if (P.isRevealed(task.id)) {
        solutionBox.appendChild(el('p', null, [el('strong', null, App.t('viewsA.common.answerColon') + ' '), kind === 'excel' || kind === 'predict' ? el('code', null, answerText()) : el('span', { class: 'is-text' }, answerText())]));
        if (kind === 'excel' && task.refFormula) solutionBox.appendChild(el('p', { class: 'muted' }, [App.t('task.refFormula') + ' ', el('code', null, task.refFormula)]));
      }
    }
    function updateSolved() {
      const solved = P.isSolved(task.id);
      solvedChip.hidden = !solved;
      explainBox.textContent = '';
      explainBox.hidden = !solved;
      if (solved) {
        if (task.explain) explainBox.appendChild(el('div', { class: 'prose', html: App.richtext.block(task.explain) }));
        nextBlock(explainBox, next, opts);
      }
    }
    function check() {
      const res = App.checker.checkAnswer(task, readAnswer());
      if (res.ok) { const info = P.markSolved(task); showResult('ok', res.message + pointsTail(info)); if (opts && opts.session) opts.session.onSolved(task.id, info); }
      else { if (res.stage !== 'empty') P.recordAttempt(task.id); showResult('fail', res.message); }
      updateSolved(); updateReveal();
    }
    btnCheck.addEventListener('click', check);
    btnHint.addEventListener('click', () => { P.openHint(task.id); updateHints(); updateReveal(); });
    btnReveal.addEventListener('click', () => { P.reveal(task.id); updateReveal(); });

    const page = el('div', { class: 'doc task-page' }, [
      el('div', { class: 'breadcrumb' }, [el('a', { href: '#/practice' }, App.t('viewsA.common.tasks')), el('span', { class: 'sep' }, '›'), el('span', { class: 'muted' }, App.t('viewsA.common.taskNum', { n: task.number, total: all.length }))]),
      App.views.entry.untranslatedNote(task),
      el('header', { class: 'task-head' }, [el('h1', { class: 'doc-title is-text' }, task.title), levelBadge(task), solvedChip, App.views.bookmarkButton(task.id)]),
      el('div', { class: 'task-prompt prose', html: App.richtext.block(task.prompt || '') }),
      answerBox,
      el('div', { class: 'task-actions' }, [btnCheck, btnHint, btnReveal]),
      result, hintsList, solutionBox, explainBox
    ]);
    container.innerHTML = '';
    container.appendChild(page);
    if (gridObj) {
      const cells = task.sheet.cells;
      const g = App.grid.create(gridObj.sheetBox, { workbook: gridObj.wb, sheet: 'Sheet1', rows: task.sheet.rows || 8, cols: task.sheet.cols || 5,
        label: App.t('task.dataLabel'), editable: () => false });
      current = { grid: g, onKey: () => {} };
      document.addEventListener('keydown', current.onKey, true);
      window.addEventListener('hashchange', cleanup);
      g.refresh();
    }
    updateHints(); updateReveal(); updateSolved();
  }

  function renderList(container) {
    cleanup();
    const tasks = App.tasks.all();
    const P = App.progress;
    const solved = tasks.filter((t) => P.isSolved(t.id)).length;
    const list = el('div', { class: 'task-list' }, tasks.map((t) => {
      const done = P.isSolved(t.id);
      const started = !done && (P.getDraft(t.id) || P.attempts(t.id));
      return el('a', { class: 'task-row' + (done ? ' is-solved' : ''), href: '#/practice/' + t.id }, [
        el('span', { class: 'task-status ' + (done ? 'st-solved' : started ? 'st-started' : ''), title: done ? App.t('task.stSolved') : started ? App.t('task.stStarted') : App.t('task.stNew') }, done ? '✓' : started ? '•' : '○'),
        el('span', { class: 'task-num' }, '№' + t.number),
        el('span', { class: 'task-title' }, [el('span', { class: 'is-text' }, t.title)]),
        el('span', { class: 'task-topics' }, t.target ? App.t('task.answerIn', { ref: String(t.target).toUpperCase() }) : (['choice', 'multi', 'predict', 'excel'].includes(t.kind) ? App.t('task.kind.' + t.kind) : '')),
        levelBadge(t),
        el('span', { class: 'task-points' }, '')
      ]);
    }));
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc' }, [
      el('div', { class: 'breadcrumb' }, [el('span', null, App.t('viewsA.common.tasks'))]),
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('viewsA.common.tasks')),
        el('p', { class: 'doc-summary' }, tasks.length ? App.t('task.listSummary', { a: solved, b: tasks.length }) : App.t('task.none'))
      ]),
      tasks.length ? list : null
    ]));
  }

  App.views = App.views || {};
  App.views.task = { render, renderList, cleanup };
})();
