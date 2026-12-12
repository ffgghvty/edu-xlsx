/*
 * Общий рендер вопроса без подсказок и показа верности (этап 17): пробный экзамен (views/exam.js) и тест уровня.
 *   App.question.body(task, onAnswer, opts) → [node, …, { mount, destroy, flush }]
 *   - task — задание (kind 'choice' | 'multi' | 'predict' | 'formula');
 *   - onAnswer(ok, answer) — ответ изменился; answer === undefined — ответ стёрт (пустой);
 *   - opts.saved — сохранённый ответ (восстановить выбор / текст / формулы);
 *   - opts.onPending(ok, answer) — вызывается из flush(): введённая, но не отправленная формула (exam: при уходе с вопроса);
 *   - opts.noSubmit — у формулы не показывать свою кнопку «Сохранить» (тест уровня берёт ячейки через flush()).
 * flush() у формулы возвращает текущие ячейки { A1: '…' } или null, если все пусты (у остальных kind — undefined).
 * Последний элемент массива — объект управления (у него есть mount): mount() — после вставки узлов в DOM
 * (создаёт мини-лист), destroy() — снять мини-лист, flush() — сохранить неотправленную формулу через onPending.
 * Верность — App.checker (как в заданиях); пользователю она не показывается.
 */
(function () {
  const { el } = App.util;

  function body(task, onAnswer, opts) {
    const o = opts || {};
    const answer = typeof onAnswer === 'function' ? onAnswer : () => {};
    const id = task.id;
    const saved = o.saved;
    const kind = task.kind;
    let grid = null;
    const ctl = {
      mount() {},
      destroy() { if (grid) { try { grid.destroy(); } catch (e) { /* уже снят */ } grid = null; } },
      flush() {},
      grid: () => grid
    };
    const status = el('p', { class: 'muted exam-saved', role: 'status' });
    if (kind === 'choice' || kind === 'multi') {
      const multi = kind === 'multi';
      const inputs = [];
      const list = el('div', { class: 'task-options', role: multi ? 'group' : 'radiogroup', 'aria-label': App.t('viewsA.common.options') });
      (task.options || []).forEach((opt, i) => {
        const input = el('input', { type: multi ? 'checkbox' : 'radio', name: 'q-' + id, value: String(i) });
        if (multi ? Array.isArray(saved) && saved.includes(i) : saved === i) input.checked = true;
        input.addEventListener('change', () => {
          const chosen = inputs.filter((x) => x.checked).map((x) => Number(x.value));
          if (!chosen.length) return answer(false, undefined);
          const ans = multi ? chosen : chosen[0];
          answer(App.checker.checkAnswer(task, ans).ok, ans);
        });
        inputs.push(input);
        list.appendChild(el('label', { class: 'task-option' }, [input, el('span', { html: App.richtext.inline(String(opt), { hints: false }) })]));
      });
      return [multi ? el('p', { class: 'muted' }, App.t('exam.pickAll')) : null, list, ctl];
    }
    if (kind === 'predict') {
      const input = el('input', { type: 'text', class: 'task-input', id: 'ans-' + id, autocomplete: 'off', spellcheck: 'false', 'aria-label': App.t('viewsA.common.answer') });
      if (typeof saved === 'string') input.value = saved;
      input.addEventListener('input', () => {
        const v = input.value;
        if (!v.trim()) return answer(false, undefined);
        answer(App.checker.checkAnswer(task, v).ok, v);
      });
      const parts = [el('p', null, [el('span', { class: 'muted' }, App.t('viewsA.common.formulaColon') + ' '), el('code', { class: 'task-formula' }, task.formula)])];
      const cells = (task.sheet && task.sheet.cells) || {};
      let sheetBox = null;
      if (Object.keys(cells).length) { sheetBox = el('div', { class: 'task-sheet' }); parts.push(sheetBox); }
      parts.push(el('label', { class: 'task-input-label', for: 'ans-' + id }, App.t('viewsA.common.whatReturns') + ' '), input);
      const box = el('div', { class: 'task-answer' }, parts);
      ctl.mount = () => {
        if (!sheetBox) return;
        grid = App.grid.create(sheetBox, { workbook: App.checker.buildWorkbook(task.sheet), sheet: 'Sheet1', rows: task.sheet.rows || 8, cols: task.sheet.cols || 5, label: App.t('exam.dataLabel'), editable: () => false });
        grid.refresh();
      };
      return [box, ctl];
    }
    if (kind === 'formula') {
      const refs = App.checker.targetRefs(task.target);
      const targetSet = new Set(refs);
      const wb = App.checker.buildWorkbook(task.sheet);
      if (saved && typeof saved === 'object') refs.forEach((r) => { if (typeof saved[r] === 'string') wb.set('Sheet1', r, saved[r]); });
      const sheetBox = el('div', { class: 'task-sheet' });
      const btn = el('button', { class: 'btn btn-check', type: 'button' }, App.t('exam.submit'));
      const mark = (text) => { status.textContent = text; };
      if (saved) mark(App.t('exam.saved'));
      btn.addEventListener('click', () => {
        if (!grid || !grid.commitEdit()) return;
        const inputsNow = {};
        refs.forEach((r) => { inputsNow[r] = grid.getInput(r); });
        if (!refs.some((r) => inputsNow[r] !== '')) { answer(false, undefined); return mark(App.t('exam.cellEmpty')); }
        answer(App.checker.check(task, inputsNow).ok, inputsNow);
        mark(App.t('exam.saved'));
      });
      ctl.mount = () => {
        grid = App.grid.create(sheetBox, { workbook: wb, sheet: 'Sheet1', rows: (task.sheet && task.sheet.rows) || 10, cols: (task.sheet && task.sheet.cols) || 6,
          target: task.target, label: App.t('exam.sheetLabel'), editable: (r) => targetSet.has(r), onChange: () => mark(App.t('exam.changed')), onMessage: () => {} });
        grid.select(refs[0]); grid.refresh();
      };
      ctl.flush = () => {
        if (!grid) return null;
        grid.commitEdit();
        const cur = {};
        refs.forEach((r) => { cur[r] = grid.getInput(r); });
        if (!refs.some((r) => cur[r] !== '')) return null;
        if (typeof o.onPending === 'function') o.onPending(false, cur);
        return cur;
      };
      return [sheetBox, o.noSubmit ? null : el('div', { class: 'task-actions' }, [btn]), o.noSubmit ? null : status, ctl];
    }
    return [el('p', { class: 'muted' }, App.t('exam.unsupported')), ctl];
  }

  App.question = { body };
})();
