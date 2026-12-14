/*
 * Мини-лист Excel: ячейки A1, Name Box, строка формул, выделение, правка, протяжка, подсветка ссылок.
 *   const g = App.grid.create(container, { workbook, sheet: 'Sheet1', rows, cols, target, onChange(ref, input),
 *                                        editable(ref) → bool, onMessage(text, kind), label });
 *   g.getInput(ref), g.setInput(ref, input), g.select('B2' | 'B2:C4'), g.markCells(refs, 'ok'|'fail'), g.clearMarks(),
 *   g.commitEdit() → true (нет правки или сохранено) / false (ошибка в формуле), g.cancelEdit(), g.isEditing(),
 *   g.focus(), g.refresh(), g.destroy(), g.root.
 * Клавиши как в Excel: стрелки (⌘/Ctrl — к краю данных), Shift — диапазон, Enter/Shift+Enter, Tab/Shift+Tab, F2, Esc,
 * Delete/Backspace, ⌘/Ctrl+D и +R — заполнить вниз/вправо, ⌘/Ctrl+Z — отмена, ⌘/Ctrl+Shift+Z или Ctrl+Y — повтор,
 * ⌘/Ctrl+A — всё. Во время правки формулы после оператора, «(» или «,» клик/стрелки вставляют ссылку (режим Point).
 * Значения и формулы — только textContent / value. Классы — договор с дизайнером (docs/STAGE3-CONTRACT.md).
 * Таблицы книги (wb.defineTable) — классы ячеек (этап 8): xl-table (любая ячейка таблицы), xl-table-header,
 * xl-table-row-odd / xl-table-row-even (строки данных, первая — odd), xl-table-total, xl-table-edge (по периметру)
 * + xl-table-edge-t / -b / -l / -r (какая сторона на краю). Name Box: имя таблицы → выделяет её область данных.
 * Разлив (этап 9): xl-spill-anchor (ячейка формулы-якоря), xl-spill-cell (остальные ячейки области); когда активная
 * ячейка в области разлива — рамка по периметру области: xl-spill-edge + xl-spill-edge-top / -right / -bottom / -left;
 * активная ячейка с #SPILL! — та же рамка по области, которую формула хотела занять, + xl-spill-want (пунктир в Excel).
 * Строка формул в ячейке разлива (не якоре) показывает формулу якоря с классом is-ghost; ввод в такую ячейку разрешён
 * (становится препятствием → #SPILL!).
 */
(function () {
  const App = (window.App = window.App || {});
  const E = App.engine;
  const { el } = App.util;
  const UNDO_MAX = 100;
  const POINT_AFTER = '=(,+-*/^&<>:;';
  let seq = 0;

  function display(v) {
    if (E.isArray(v)) v = v.rows[0][0];
    if (v === E.BLANK || v == null) return { text: '', type: '' };
    if (E.isError(v)) return { text: v.code, type: 'is-error' };
    if (typeof v === 'number') return { text: E.numberToText(v), type: 'is-num' };
    if (typeof v === 'boolean') return { text: v ? 'TRUE' : 'FALSE', type: 'is-bool' };
    return { text: String(v), type: 'is-text' };
  }

  function parseRange(s) {
    const m = /^\s*\$?([A-Za-z]{1,3})\$?(\d+)(?::\$?([A-Za-z]{1,3})\$?(\d+))?\s*$/.exec(String(s || ''));
    if (!m) return null;
    const a = { r: Number(m[2]), c: E.colToNum(m[1]) };
    const b = m[3] ? { r: Number(m[4]), c: E.colToNum(m[3]) } : a;
    return { r1: Math.min(a.r, b.r), c1: Math.min(a.c, b.c), r2: Math.max(a.r, b.r), c2: Math.max(a.c, b.c), a, b };
  }

  function create(container, opts) {
    opts = opts || {};
    const wb = opts.workbook || E.createWorkbook({ Sheet1: {} });
    const sheet = opts.sheet || 'Sheet1';
    const ROWS = Math.max(1, Math.min(opts.rows || 10, 300));
    const COLS = Math.max(1, Math.min(opts.cols || 6, 52));
    const uid = 'xlg' + (++seq) + '-';
    const targetSet = new Set();
    const tr = opts.target ? parseRange(opts.target) : null;
    if (tr) for (let r = tr.r1; r <= tr.r2; r++) for (let c = tr.c1; c <= tr.c2; c++) targetSet.add(E.addr(r, c));
    const canEdit = (ref) => (opts.editable ? !!opts.editable(ref) : true);
    const say = (text, kind) => { if (opts.onMessage) opts.onMessage(text, kind || 'info'); };
    const changed = (ref, input) => { if (opts.onChange) opts.onChange(ref, input); };

    let act = { r: 1, c: 1 };
    let ext = { r: 1, c: 1 };
    let edit = null; // { text, orig, mode: 'enter'|'edit', src: 'cell'|'bar', point: { start, end, anchor, ext } | null }
    let drag = null; // { kind: 'select'|'point'|'fill', … }
    const undo = [], redo = [];
    const marks = new Map();

    /* ---------- Разметка ---------- */
    const namebox = el('input', { class: 'xl-namebox', type: 'text', 'aria-label': 'Name Box', spellcheck: 'false', autocomplete: 'off' });
    const fx = el('span', { class: 'xl-fx', 'aria-hidden': 'true' }, 'fx');
    const bar = el('input', { class: 'xl-formula', type: 'text', 'aria-label': 'Formula Bar', spellcheck: 'false', autocomplete: 'off' });
    const headRow = el('tr', null, [el('th', { class: 'xl-corner', scope: 'col', 'aria-label': App.t('grid.selectAll') })]);
    const colHeads = [];
    for (let c = 1; c <= COLS; c++) { const th = el('th', { class: 'xl-colhead', scope: 'col' }, E.numToCol(c)); colHeads.push(th); headRow.appendChild(th); }
    const tbody = el('tbody');
    const rowHeads = [];
    const tds = []; // tds[r][c]
    for (let r = 1; r <= ROWS; r++) {
      const th = el('th', { class: 'xl-rowhead', scope: 'row' }, String(r));
      rowHeads.push(th);
      const row = el('tr', null, [th]);
      tds[r] = [];
      for (let c = 1; c <= COLS; c++) {
        const td = el('td', { class: 'xl-cell', role: 'gridcell', id: uid + E.addr(r, c), 'data-r': String(r), 'data-c': String(c) });
        tds[r][c] = td;
        row.appendChild(td);
      }
      tbody.appendChild(row);
    }
    const table = el('table', { class: 'xl-grid', role: 'grid', tabindex: '0', 'aria-label': opts.label || App.t('grid.sheet', { name: sheet }),
      'aria-rowcount': String(ROWS + 1), 'aria-colcount': String(COLS + 1) }, [el('thead', null, headRow), tbody]);
    const selbox = el('div', { class: 'xl-selbox', 'aria-hidden': 'true' });
    const handle = el('div', { class: 'xl-fill-handle', 'aria-hidden': 'true', title: App.t('grid.fillHandle') });
    const editor = el('input', { class: 'xl-editor', type: 'text', tabindex: '-1', spellcheck: 'false', autocomplete: 'off', 'aria-label': App.t('grid.editor') });
    editor.hidden = true;
    const scroll = el('div', { class: 'xl-scroll' }, [table, selbox, handle, editor]);
    if (!scroll.style.position) scroll.style.position = 'relative'; // оверлеи позиционируются внутри
    const root = el('div', { class: 'xl-sheet' }, [el('div', { class: 'xl-fbar' }, [namebox, fx, bar]), scroll]);
    container.appendChild(root);
    let refboxes = [];

    /* ---------- Геометрия ---------- */
    const clampR = (r) => Math.max(1, Math.min(ROWS, r));
    const clampC = (c) => Math.max(1, Math.min(COLS, c));
    const range = () => ({ r1: Math.min(act.r, ext.r), c1: Math.min(act.c, ext.c), r2: Math.max(act.r, ext.r), c2: Math.max(act.c, ext.c) });
    const ref = (p) => E.addr(p.r, p.c);
    const rangeText = (g) => (g.r1 === g.r2 && g.c1 === g.c2 ? E.addr(g.r1, g.c1) : E.addr(g.r1, g.c1) + ':' + E.addr(g.r2, g.c2));
    function box(g) {
      const a = tds[g.r1][g.c1].getBoundingClientRect(), b = tds[g.r2][g.c2].getBoundingClientRect();
      const s = scroll.getBoundingClientRect();
      const left = a.left - s.left + scroll.scrollLeft - scroll.clientLeft;
      const top = a.top - s.top + scroll.scrollTop - scroll.clientTop;
      return { left, top, width: b.right - a.left, height: b.bottom - a.top };
    }
    function place(node, b) {
      node.style.left = b.left + 'px'; node.style.top = b.top + 'px';
      node.style.width = b.width + 'px'; node.style.height = b.height + 'px';
    }
    function cellAt(target) {
      const td = target && target.closest ? target.closest('td.xl-cell') : null;
      return td && table.contains(td) ? { r: Number(td.dataset.r), c: Number(td.dataset.c) } : null;
    }

    /* ---------- Отрисовка ---------- */
    /* Классы ячейки таблицы ('' — вне таблиц). */
    function tableClass(r, c) {
      const t = wb.tableAt ? wb.tableAt(sheet, r, c) : null;
      if (!t) return '';
      let k = ' xl-table';
      if (r === t.r1) k += ' xl-table-header';
      else if (t.totals && r === t.r2) k += ' xl-table-total';
      else k += (r - t.dataR1) % 2 ? ' xl-table-row-even' : ' xl-table-row-odd';
      const edges = (r === t.r1 ? ' xl-table-edge-t' : '') + (r === t.r2 ? ' xl-table-edge-b' : '') +
        (c === t.c1 ? ' xl-table-edge-l' : '') + (c === t.c2 ? ' xl-table-edge-r' : '');
      return edges ? k + ' xl-table-edge' + edges : k;
    }

    /* Классы разлива ячейки по списку областей ('' — вне разлива). */
    function spillClass(spills, r, c) {
      const a = spills.find((x) => r >= x.r1 && r <= x.r2 && c >= x.c1 && c <= x.c2);
      if (!a) return '';
      return r === a.r1 && c === a.c1 ? ' xl-spill-anchor' : ' xl-spill-cell';
    }
    const SPILL_EDGES = ['xl-spill-edge', 'xl-spill-edge-top', 'xl-spill-edge-right', 'xl-spill-edge-bottom', 'xl-spill-edge-left', 'xl-spill-want'];

    const shown = []; // shown[r][c] = { cls, label } — что уже записано в ячейку, чтобы не трогать DOM зря
    let painted = []; // области, раскрашенные прошлым renderSelection

    function renderCells() {
      const spills = wb.spills ? wb.spills(sheet) : [];
      const emptyText = App.t('grid.cell.empty');
      for (let r = 1; r <= ROWS; r++) for (let c = 1; c <= COLS; c++) {
        const a = E.addr(r, c);
        const td = tds[r][c];
        const d = display(wb.get(sheet, a));
        const input = wb.getInput(sheet, a);
        if (td.textContent !== d.text) td.textContent = d.text;
        const was = (shown[r] || (shown[r] = []))[c] || (shown[r][c] = {});
        const label = a + (d.text ? ': ' + d.text : emptyText) + (input[0] === '=' ? App.t('grid.cell.formula', { formula: input }) : '');
        if (was.label !== label) { was.label = label; td.setAttribute('aria-label', label); }
        const cls = 'xl-cell' + tableClass(r, c) + spillClass(spills, r, c) + (d.type ? ' ' + d.type : '') + (input[0] === '=' ? ' is-formula' : '') +
          (targetSet.has(a) ? ' is-target' : '') + (marks.has(a) ? ' is-' + marks.get(a) : '');
        if (was.cls !== cls) { was.cls = cls; td.className = cls; } // классы выделения вернёт renderSelection ниже
      }
      renderSelection(false);
    }

    function renderSelection(scrollTo) {
      const g = range();
      const sa = wb.spillAt ? wb.spillAt(sheet, ref(act)) : null;
      const want = !sa && wb.spillBlocked ? wb.spillBlocked(sheet, ref(act)) : null;
      const area = sa || want;
      // Только прежние и новые области: у остальных ячеек классов выделения нет.
      const areas = area ? [g, { r1: area.r1, c1: area.c1, r2: Math.min(area.r2, ROWS), c2: Math.min(area.c2, COLS) }] : [g];
      const dirty = painted.concat(areas);
      painted = areas;
      dirty.forEach((x) => { for (let r = x.r1; r <= x.r2; r++) for (let c = x.c1; c <= x.c2; c++) {
        const td = tds[r][c];
        const isAct = r === act.r && c === act.c;
        const inR = r >= g.r1 && r <= g.r2 && c >= g.c1 && c <= g.c2;
        td.classList.toggle('is-active', isAct);
        td.classList.toggle('is-inrange', inR && !isAct);
        const inA = area && r >= area.r1 && r <= area.r2 && c >= area.c1 && c <= area.c2;
        const top = inA && r === area.r1, bottom = inA && r === area.r2, left = inA && c === area.c1, right = inA && c === area.c2;
        const flags = [top || bottom || left || right, top, right, bottom, left, !!want && inA && (top || bottom || left || right)];
        SPILL_EDGES.forEach((k, i) => td.classList.toggle(k, !!flags[i]));
        if (inR) td.setAttribute('aria-selected', 'true'); else td.removeAttribute('aria-selected');
      } });
      colHeads.forEach((th, i) => th.classList.toggle('is-hl', i + 1 >= g.c1 && i + 1 <= g.c2));
      rowHeads.forEach((th, i) => th.classList.toggle('is-hl', i + 1 >= g.r1 && i + 1 <= g.r2));
      table.setAttribute('aria-activedescendant', uid + ref(act));
      const b = box(g);
      place(selbox, b);
      handle.style.left = (b.left + b.width - 5) + 'px';
      handle.style.top = (b.top + b.height - 5) + 'px';
      handle.hidden = !!edit;
      if (document.activeElement !== namebox) namebox.value = ref(act);
      if (!edit) {
        const input = wb.getInput(sheet, ref(act));
        const ghost = input === '' && sa && sa.anchor !== ref(act); // ячейка разлива: формула якоря серым, как в Excel
        bar.value = ghost ? wb.getInput(sheet, sa.anchor) : input;
        bar.classList.toggle('is-ghost', !!ghost);
        bar.readOnly = !canEdit(ref(act));
      } else bar.classList.remove('is-ghost');
      if (scrollTo) tds[ext.r][ext.c].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    function renderRefs() {
      refboxes.forEach((n) => n.remove());
      refboxes = [];
      if (!edit || edit.text[0] !== '=') return;
      const sh = sheet.toLowerCase();
      E.refsOf(edit.text, { wb, sheet, at: ref(act) }).forEach((x, i) => {
        if (x.r1 == null) return; // структурированная ссылка, которую не удалось разрешить
        if (x.sheet != null && String(x.sheet).toLowerCase() !== sh) return;
        if (x.r1 > ROWS || x.c1 > COLS) return;
        const n = el('div', { class: 'xl-refbox ref-' + ((i % 6) + 1), 'aria-hidden': 'true' });
        place(n, box({ r1: x.r1, c1: x.c1, r2: Math.min(x.r2, ROWS), c2: Math.min(x.c2, COLS) }));
        scroll.appendChild(n);
        refboxes.push(n);
      });
    }

    function placeEditor() {
      const b = box({ r1: act.r, c1: act.c, r2: act.r, c2: act.c });
      const w = Math.max(b.width, Math.min(scroll.scrollWidth - b.left, 12 + edit.text.length * 8));
      place(editor, { left: b.left, top: b.top, width: w, height: b.height });
    }

    /* ---------- Выделение ---------- */
    function selectCell(r, c, extend, scrollTo) {
      r = clampR(r); c = clampC(c);
      if (extend) ext = { r, c }; else { act = { r, c }; ext = { r, c }; }
      renderSelection(scrollTo !== false);
    }

    const blankAt = (r, c) => wb.getInput(sheet, E.addr(r, c)) === '';
    /* ⌘/Ctrl+стрелка: к краю блока данных, как в Excel (в пределах мини-листа). */
    function jump(from, dr, dc) {
      let { r, c } = from;
      const inside = (rr, cc) => rr >= 1 && rr <= ROWS && cc >= 1 && cc <= COLS;
      if (!inside(r + dr, c + dc)) return { r, c };
      if (!blankAt(r, c) && !blankAt(r + dr, c + dc)) {
        while (inside(r + dr, c + dc) && !blankAt(r + dr, c + dc)) { r += dr; c += dc; }
        return { r, c };
      }
      r += dr; c += dc;
      while (inside(r + dr, c + dc) && blankAt(r, c)) { r += dr; c += dc; }
      return { r, c };
    }

    /* ---------- Изменения ячеек с отменой ---------- */
    function apply(changes, record) {
      changes.forEach((x) => { wb.set(sheet, x.ref, x.after); });
      if (record !== false && changes.length) {
        undo.push(changes);
        if (undo.length > UNDO_MAX) undo.shift();
        redo.length = 0;
      }
      if (changes.length) marks.clear();
      renderCells();
      changes.forEach((x) => changed(x.ref, x.after));
    }
    function lockedMsg(refs) {
      say((opts.target ? App.t('grid.locked.target', { target: String(opts.target).toUpperCase() }) : App.t('grid.locked')) +
        (refs && refs.length ? ' (' + refs.slice(0, 3).join(', ') + (refs.length > 3 ? '…' : '') + ')' : ''), 'locked');
    }
    function setMany(list) { // [{ ref, input }]
      const locked = list.filter((x) => !canEdit(x.ref)).map((x) => x.ref);
      if (locked.length) { lockedMsg(locked); return false; }
      const changes = list.map((x) => ({ ref: x.ref, before: wb.getInput(sheet, x.ref), after: x.input == null ? '' : String(x.input) }))
        .filter((x) => x.before !== x.after);
      apply(changes);
      return true;
    }
    function undoStep(from, to, key) {
      const step = from.pop();
      if (!step) return;
      to.push(step);
      apply(step.map((x) => ({ ref: x.ref, before: x.after, after: x[key] })), false);
      const ps = step.map((x) => E.parseA1(x.ref));
      act = { r: Math.min(...ps.map((p) => p.r)), c: Math.min(...ps.map((p) => p.c)) };
      ext = { r: Math.max(...ps.map((p) => p.r)), c: Math.max(...ps.map((p) => p.c)) };
      act = { r: clampR(act.r), c: clampC(act.c) }; ext = { r: clampR(ext.r), c: clampC(ext.c) };
      renderSelection(true);
    }

    /* Заполнение dest из src повтором с шагом размера src; формулы сдвигаются как при копировании. */
    function fill(src, dest) {
      const h = src.r2 - src.r1 + 1, w = src.c2 - src.c1 + 1;
      const mod = (x, n) => ((x % n) + n) % n;
      const list = [];
      for (let r = dest.r1; r <= dest.r2; r++) for (let c = dest.c1; c <= dest.c2; c++) {
        if (r >= src.r1 && r <= src.r2 && c >= src.c1 && c <= src.c2) continue;
        const sr = src.r1 + mod(r - src.r1, h), sc = src.c1 + mod(c - src.c1, w);
        const input = wb.getInput(sheet, E.addr(sr, sc));
        list.push({ ref: E.addr(r, c), input: input[0] === '=' ? E.shift(input, r - sr, c - sc) : input });
      }
      return setMany(list);
    }
    function fillDown() {
      const g = range();
      if (g.r1 === g.r2) { if (g.r1 > 1) fill({ r1: g.r1 - 1, c1: g.c1, r2: g.r1 - 1, c2: g.c2 }, g); }
      else fill({ r1: g.r1, c1: g.c1, r2: g.r1, c2: g.c2 }, g);
    }
    function fillRight() {
      const g = range();
      if (g.c1 === g.c2) { if (g.c1 > 1) fill({ r1: g.r1, c1: g.c1 - 1, r2: g.r2, c2: g.c1 - 1 }, g); }
      else fill({ r1: g.r1, c1: g.c1, r2: g.r2, c2: g.c1 }, g);
    }
    function clearSelection() {
      const g = range();
      const list = [];
      for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) list.push({ ref: E.addr(r, c), input: '' });
      setMany(list);
    }

    /* ---------- Правка ---------- */
    const edInput = () => (edit && edit.src === 'bar' ? bar : editor);
    function startEdit(text, mode, src) {
      const a = ref(act);
      if (!canEdit(a)) { lockedMsg([a]); return false; }
      const orig = wb.getInput(sheet, a);
      edit = { text: text == null ? orig : text, orig, mode, src: src || 'cell', point: null };
      ext = { r: act.r, c: act.c };
      renderSelection(true);
      editor.value = edit.text;
      bar.value = edit.text;
      editor.hidden = false;
      placeEditor();
      renderRefs();
      const inp = edInput();
      if (document.activeElement !== inp) inp.focus({ preventScroll: true });
      const end = inp.value.length;
      try { inp.setSelectionRange(end, end); } catch (e) { /* не все поля */ }
      return true;
    }
    function endEdit(refocus) {
      edit = null;
      editor.hidden = true;
      renderRefs();
      renderSelection(false);
      if (refocus !== false) table.focus({ preventScroll: true });
    }
    function commit(refocus) {
      if (!edit) return true;
      const a = ref(act);
      const text = edit.text;
      if (text !== edit.orig) {
        const res = wb.set(sheet, a, text);
        if (res && res.syntax) {
          wb.set(sheet, a, edit.orig);
          say(res.message, 'syntax');
          const inp = edInput();
          if (refocus !== false) inp.focus({ preventScroll: true });
          return false;
        }
        wb.set(sheet, a, edit.orig);
        apply([{ ref: a, before: edit.orig, after: text }]);
      }
      endEdit(refocus);
      return true;
    }
    function cancel() { if (edit) endEdit(true); }

    function onEditInput(e) {
      if (!edit) return;
      edit.text = e.target.value;
      edit.point = null;
      if (e.target === editor) bar.value = edit.text; else editor.value = edit.text;
      placeEditor();
      renderRefs();
    }

    function canPoint() {
      if (!edit || edit.text[0] !== '=') return false;
      const inp = edInput();
      const p = inp.selectionStart, q = inp.selectionEnd;
      if (p == null || p !== q) return false;
      if (edit.point && p === edit.point.end) return true;
      const before = edit.text.slice(0, p).replace(/\s+$/, '');
      return before.length > 0 && POINT_AFTER.includes(before[before.length - 1]);
    }
    function pointTo(anchor, to) {
      const inp = edInput();
      const g = { r1: Math.min(anchor.r, to.r), c1: Math.min(anchor.c, to.c), r2: Math.max(anchor.r, to.r), c2: Math.max(anchor.c, to.c) };
      const txt = rangeText(g);
      let start, end;
      if (edit.point) { start = edit.point.start; end = edit.point.end; }
      else { start = end = inp.selectionStart; }
      edit.text = edit.text.slice(0, start) + txt + edit.text.slice(end);
      edit.point = { start, end: start + txt.length, anchor, ext: to };
      editor.value = edit.text; bar.value = edit.text;
      inp.setSelectionRange(start + txt.length, start + txt.length);
      placeEditor();
      renderRefs();
      tds[to.r][to.c].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    /* ---------- Уход фокуса из листа (Tab с края, Esc вне правки) ---------- */
    function focusOut(back) {
      const all = Array.from(document.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter((n) => !root.contains(n) && !n.hidden && n.offsetParent !== null);
      const pos = (n) => root.compareDocumentPosition(n);
      const next = back ? all.filter((n) => pos(n) & Node.DOCUMENT_POSITION_PRECEDING).pop()
        : all.find((n) => pos(n) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (next) next.focus(); else table.blur();
    }

    /* ---------- Клавиатура: лист без правки ---------- */
    const isMod = (e) => (App.util.isMac ? e.metaKey || e.ctrlKey : e.ctrlKey);
    function onGridKey(e) {
      if (edit) return;
      const k = e.key;
      const mod = isMod(e);
      const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (arrows[k]) {
        e.preventDefault();
        const [dr, dc] = arrows[k];
        const from = e.shiftKey ? ext : act;
        const to = mod ? jump(from, dr, dc) : { r: from.r + dr, c: from.c + dc };
        selectCell(to.r, to.c, e.shiftKey);
        return;
      }
      if (k === 'Enter' && !mod && !e.altKey) { e.preventDefault(); selectCell(act.r + (e.shiftKey ? -1 : 1), act.c); return; }
      if (k === 'Tab' && !mod) {
        const c = act.c + (e.shiftKey ? -1 : 1);
        if (c < 1 || c > COLS) { e.preventDefault(); focusOut(e.shiftKey); return; }
        e.preventDefault(); selectCell(act.r, c); return;
      }
      if (k === 'Home' && !mod) { e.preventDefault(); selectCell(act.r, 1, e.shiftKey); return; }
      if (k === 'Home' && mod) { e.preventDefault(); selectCell(1, 1, e.shiftKey); return; }
      if (k === 'F2') { e.preventDefault(); startEdit(null, 'edit'); return; }
      if (k === 'Escape') { e.preventDefault(); focusOut(false); return; }
      if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); clearSelection(); return; }
      if (mod && !e.altKey) {
        const lk = k.toLowerCase();
        if (lk === 'd' || lk === 'в') { e.preventDefault(); fillDown(); return; }
        if (lk === 'r' || lk === 'к') { e.preventDefault(); fillRight(); return; }
        if ((lk === 'z' || lk === 'я') && !e.shiftKey) { e.preventDefault(); undoStep(undo, redo, 'before'); return; }
        if (((lk === 'z' || lk === 'я') && e.shiftKey) || lk === 'y' || lk === 'н') { e.preventDefault(); undoStep(redo, undo, 'after'); return; }
        if (lk === 'a' || lk === 'ф') { e.preventDefault(); act = { r: 1, c: 1 }; ext = { r: ROWS, c: COLS }; renderSelection(false); return; }
        return; // ⌘/Ctrl+Enter и прочее — странице
      }
      if (k.length === 1 && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        startEdit(k, 'enter');
      }
    }

    /* ---------- Клавиатура: правка (в ячейке или в строке формул) ---------- */
    function onEditKey(e) {
      if (!edit) return;
      const k = e.key;
      if (e.isComposing) return;
      if (k === 'Enter' && !e.altKey && !isMod(e)) {
        e.preventDefault();
        if (commit()) selectCell(act.r + (e.shiftKey ? -1 : 1), act.c);
        return;
      }
      if (k === 'Tab') {
        e.preventDefault();
        const c = act.c + (e.shiftKey ? -1 : 1);
        if (!commit()) return;
        if (c < 1 || c > COLS) focusOut(e.shiftKey); else selectCell(act.r, c);
        return;
      }
      if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); return; }
      if (k === 'F2') { e.preventDefault(); edit.mode = edit.mode === 'edit' ? 'enter' : 'edit'; edit.point = null; return; }
      const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (arrows[k] && edit.mode === 'enter' && edit.src === 'cell') {
        e.preventDefault();
        const [dr, dc] = arrows[k];
        if (canPoint()) {
          const base = edit.point ? edit.point.ext : act;
          const to = { r: clampR(base.r + dr), c: clampC(base.c + dc) };
          pointTo(e.shiftKey && edit.point ? edit.point.anchor : to, to);
          return;
        }
        if (commit()) selectCell(act.r + dr, act.c + dc);
      }
    }

    function onEditBlur(e) {
      if (!edit) return;
      const to = e.relatedTarget;
      if (to === editor || to === bar) return;
      setTimeout(() => {
        if (!edit || document.activeElement === editor || document.activeElement === bar) return;
        if (!commit(false)) endEdit(false); // формула с ошибкой: правку отменяем, сообщение уже показано
      }, 0);
    }

    /* ---------- Мышь ---------- */
    function onPointerDown(e) {
      if (e.button !== 0) return;
      if (e.target === handle) {
        e.preventDefault();
        if (edit && !commit()) return;
        drag = { kind: 'fill', src: range(), dest: range() };
        return;
      }
      const p = cellAt(e.target);
      if (!p) return;
      e.preventDefault();
      if (edit && canPoint()) {
        const anchor = e.shiftKey && edit.point ? edit.point.anchor : p;
        pointTo(anchor, p);
        drag = { kind: 'point', anchor };
        return;
      }
      if (edit) {
        if (p.r === act.r && p.c === act.c) return;
        if (!commit()) return;
      }
      table.focus({ preventScroll: true });
      selectCell(p.r, p.c, e.shiftKey, false);
      drag = { kind: 'select' };
    }
    function onPointerMove(e) {
      if (!drag) return;
      const p = cellAt(document.elementFromPoint(e.clientX, e.clientY));
      if (!p) return;
      if (drag.kind === 'select') { if (p.r !== ext.r || p.c !== ext.c) selectCell(p.r, p.c, true, false); }
      else if (drag.kind === 'point') { if (edit && edit.point && (p.r !== edit.point.ext.r || p.c !== edit.point.ext.c)) pointTo(drag.anchor, p); }
      else if (drag.kind === 'fill') {
        const s = drag.src;
        const down = p.r > s.r2 ? p.r - s.r2 : p.r < s.r1 ? p.r - s.r1 : 0;
        const right = p.c > s.c2 ? p.c - s.c2 : p.c < s.c1 ? p.c - s.c1 : 0;
        const d = Object.assign({}, s);
        if (Math.abs(down) >= Math.abs(right) && down) { if (down > 0) d.r2 = p.r; else d.r1 = p.r; }
        else if (right) { if (right > 0) d.c2 = p.c; else d.c1 = p.c; }
        drag.dest = d;
        place(selbox, box(d));
      }
    }
    function onPointerUp() {
      if (!drag) return;
      const d = drag;
      drag = null;
      if (d.kind === 'fill') {
        const s = d.src, t = d.dest;
        const grew = t.r1 !== s.r1 || t.r2 !== s.r2 || t.c1 !== s.c1 || t.c2 !== s.c2;
        if (grew && fill(s, t)) { act = { r: t.r1, c: t.c1 }; ext = { r: t.r2, c: t.c2 }; }
        renderSelection(false);
        table.focus({ preventScroll: true });
      }
    }
    function onDblClick(e) {
      const p = cellAt(e.target);
      if (!p || edit) return;
      selectCell(p.r, p.c, false, false);
      startEdit(null, 'edit');
    }

    /* ---------- Name Box и строка формул ---------- */
    function onNameKey(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        let g = parseRange(namebox.value);
        const t = !g && wb.table ? wb.table(namebox.value.trim()) : null;
        if (t && t.sheet.toLowerCase() === sheet.toLowerCase()) {
          g = { r1: t.dataR1, c1: t.c1, r2: t.dataR2, c2: t.c2, a: { r: t.dataR1, c: t.c1 }, b: { r: t.dataR2, c: t.c2 } };
        }
        if (!g || g.r2 > ROWS || g.c2 > COLS) { say(App.t('grid.badRef'), 'namebox'); namebox.value = ref(act); namebox.select(); return; }
        act = { r: g.a.r, c: g.a.c }; ext = { r: g.b.r, c: g.b.c };
        table.focus({ preventScroll: true });
        renderSelection(true);
      } else if (e.key === 'Escape') { e.preventDefault(); namebox.value = ref(act); table.focus({ preventScroll: true }); }
    }
    function onBarFocus() {
      if (edit) { if (edit.src === 'cell') edit.src = 'bar'; return; }
      if (!canEdit(ref(act))) return;
      startEdit(null, 'edit', 'bar');
    }
    function onEditorFocus() { if (edit) edit.src = 'cell'; }

    /* ---------- Подписки ---------- */
    table.addEventListener('keydown', onGridKey);
    editor.addEventListener('keydown', onEditKey);
    bar.addEventListener('keydown', onEditKey);
    editor.addEventListener('input', onEditInput);
    bar.addEventListener('input', onEditInput);
    editor.addEventListener('blur', onEditBlur);
    bar.addEventListener('blur', onEditBlur);
    editor.addEventListener('focus', onEditorFocus);
    bar.addEventListener('focus', onBarFocus);
    bar.addEventListener('mousedown', (e) => { if (bar.readOnly) { e.preventDefault(); lockedMsg([ref(act)]); } });
    namebox.addEventListener('keydown', onNameKey);
    namebox.addEventListener('focus', () => namebox.select());
    namebox.addEventListener('blur', () => { namebox.value = ref(act); });
    scroll.addEventListener('pointerdown', onPointerDown);
    scroll.addEventListener('dblclick', onDblClick);
    headRow.firstChild.addEventListener('click', () => { if (edit && !commit()) return; act = { r: 1, c: 1 }; ext = { r: ROWS, c: COLS }; renderSelection(false); table.focus({ preventScroll: true }); });
    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
    const onResize = () => { renderSelection(false); if (edit) { placeEditor(); renderRefs(); } };
    window.addEventListener('resize', onResize);
    // Контейнер может быть ещё не в документе или поменять размер (шрифты, панель) — пересчитать оверлеи.
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(onResize) : null;
    if (ro) ro.observe(table);

    renderCells();

    return {
      root,
      getInput: (a) => wb.getInput(sheet, String(a).toUpperCase()),
      setInput(a, input) {
        a = String(a).toUpperCase();
        if (edit && a === ref(act)) endEdit(false);
        wb.set(sheet, a, input == null ? '' : input);
        marks.clear();
        renderCells();
      },
      select(s) {
        const g = parseRange(s);
        if (!g) return;
        if (edit) endEdit(false);
        act = { r: clampR(g.a.r), c: clampC(g.a.c) }; ext = { r: clampR(g.b.r), c: clampC(g.b.c) };
        renderSelection(false);
      },
      markCells(refs, kind) { (refs || []).forEach((a) => marks.set(String(a).toUpperCase(), kind === 'ok' ? 'ok' : 'fail')); renderCells(); },
      clearMarks() { marks.clear(); renderCells(); },
      commitEdit: () => commit(),
      cancelEdit: cancel,
      isEditing: () => !!edit,
      focus: () => table.focus({ preventScroll: true }),
      refresh: renderCells,
      destroy() {
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('resize', onResize);
        if (ro) ro.disconnect();
        root.remove();
      }
    };
  }

  App.grid = { create, display, parseRange };
})();
