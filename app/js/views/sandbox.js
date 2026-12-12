/*
 * Страница «Чистый лист» #/sandbox (этап 19а): большой пустой лист на App.grid, без задания и проверки.
 * Содержимое — в xl.sandbox: { v: 1, cells: { A1: 'ввод как набрал пользователь', … } } (только непустые).
 * Заметка под листом: функции из формул листа, которых нет в движке (E.functionsOf + E.has), и сообщения грида.
 * Вывод — только el()/textContent.
 */
(function () {
  const { el, store } = App.util;
  const E = App.engine;
  const KEY = 'sandbox';
  const ROWS = 250, COLS = 26; // Sales — 201 строка, помещается целиком (потолок App.grid — 300)
  const ADDR = /^[A-Z]{1,2}[1-9]\d*$/;

  function loadCells() {
    const s = store.get(KEY, null);
    const out = {};
    if (s && typeof s.v === 'number' && s.v > 1) return null; // формат из новой версии — не читаем и не перезаписываем
    if (s && s.cells && typeof s.cells === 'object') {
      Object.keys(s.cells).forEach((k) => { if (ADDR.test(k) && typeof s.cells[k] === 'string' && s.cells[k] !== '') out[k] = s.cells[k]; });
    }
    return out;
  }

  function render(container) {
    container.textContent = '';
    let cells = loadCells();
    const future = cells === null; // xl.sandbox новее этой версии: лист пустой и не сохраняется
    if (future) cells = {};
    let grid = null, msg = '', pending = false;
    const holder = el('div', { class: 'sandbox-sheet' });
    const note = el('div', { class: 'sandbox-note', role: 'status', 'aria-live': 'polite' });

    function save() {
      if (future) return;
      const keys = Object.keys(cells);
      store.set(KEY, keys.length ? { v: 1, cells } : null);
    }

    /* Имена функций из формул листа, которых нет в движке (и это не имя книги). */
    function missing() {
      const out = [];
      Object.keys(cells).forEach((k) => {
        const v = cells[k];
        if (v[0] !== '=') return;
        let fns = [];
        try { fns = E.functionsOf(v); } catch (e) { fns = []; }
        fns.forEach((f) => { if (!E.has(f) && !out.includes(f)) out.push(f); });
      });
      return out;
    }

    function drawNote() {
      note.textContent = '';
      if (msg) note.appendChild(el('p', { class: 'sandbox-msg' }, msg));
      const miss = missing();
      miss.forEach((name) => {
        const p = el('p', { class: 'sandbox-missing' }, App.t('sandbox.missing', { name }));
        const art = App.reference && App.reference.all().find((a) => a.name && String(a.name).toUpperCase() === name);
        if (art) {
          p.appendChild(document.createTextNode(' '));
          p.appendChild(el('a', { href: '#/e/' + art.id, class: 'sandbox-article' }, App.t('sandbox.article')));
        }
        note.appendChild(p);
      });
    }

    function mount() {
      if (grid) grid.destroy();
      holder.textContent = '';
      const wb = E.createWorkbook({ Sheet1: {} });
      Object.keys(cells).forEach((k) => { try { wb.set('Sheet1', k, cells[k]); } catch (e) { /* битая ячейка не роняет страницу */ } });
      grid = App.grid.create(holder, {
        workbook: wb, sheet: 'Sheet1', rows: ROWS, cols: COLS, label: App.t('sandbox.gridLabel'),
        onChange(ref, input) {
          msg = '';
          if (input === '' || input == null) delete cells[ref]; else cells[ref] = String(input);
          // Грид зовёт onChange на каждую ячейку (протяжка, Delete по диапазону) — сохраняем один раз за пачку.
          if (!pending) { pending = true; queueMicrotask(() => { pending = false; save(); drawNote(); }); }
        },
        onMessage(text) { msg = text; drawNote(); }
      });
      drawNote();
    }

    function confirmThen(key, fn) {
      if (Object.keys(cells).length && !window.confirm(App.t(key))) return;
      fn();
      grid.focus();
    }

    function clearAll() {
      cells = {};
      msg = '';
      save();
      mount();
    }

    function loadData() {
      const src = App.datasets && App.datasets.shop && App.datasets.shop.Sales;
      if (!src) return;
      cells = {};
      Object.keys(src).forEach((k) => { if (Number(k.replace(/^[A-Z]+/, '')) <= ROWS) cells[k] = String(src[k]); });
      msg = '';
      save();
      mount();
    }

    container.appendChild(el('h1', {}, App.t('sandbox.title')));
    container.appendChild(el('p', { class: 'sandbox-intro' }, App.t('sandbox.intro')));
    container.appendChild(el('div', { class: 'sandbox-bar' }, [
      el('button', { type: 'button', class: 'btn sandbox-clear', onclick: () => confirmThen('sandbox.confirmClear', clearAll) }, App.t('sandbox.clear')),
      el('button', { type: 'button', class: 'btn sandbox-load', onclick: () => confirmThen('sandbox.confirmLoad', loadData) }, App.t('sandbox.loadData'))
    ]));
    container.appendChild(holder);
    container.appendChild(note);
    mount();
  }

  App.views = App.views || {};
  App.views.sandbox = { render };
})();
