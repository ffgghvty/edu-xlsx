/*
 * Шпаргалки для печати: #/print (список) и #/print/<id> (сама шпаргалка): shortcuts, functions, errors.
 * Данные — из справочника (App.reference); вывод — только el()/textContent и richtext (он экранирует).
 * Кнопка «Печать»: App.files.print() (оболочка macOS), иначе window.print(). Вёрстка печати — @media print в app.css.
 */
(function () {
  const { el } = App.util;
  const rich = (t) => App.richtext.inline(t || '');

  /* Подписи — геттеры: язык берётся в момент показа. */
  const sheetDef = (id) => ({ id, get title() { return App.t('cheatsheet.sheet.' + id); }, get desc() { return App.t('cheatsheet.sheet.' + id + 'Desc'); } });
  const SHEETS = [sheetDef('shortcuts'), sheetDef('functions'), sheetDef('errors')];

  function doPrint() {
    const status = document.getElementById('sheet-status');
    if (status) status.textContent = '';
    if (App.files && App.files.print) {
      Promise.resolve(App.files.print()).then((r) => {
        if (status && r && !r.ok && !r.cancelled) status.textContent = App.t('cheatsheet.printFail', { error: r.error || App.t('cheatsheet.unknownError') });
      }).catch(() => {});
    } else window.print();
  }

  const entriesOf = (cat, kind) => cat.entries.filter((e) => e.kind === kind);
  const table = (head, rows, cls) => el('table', { class: 'sheet-table' + (cls ? ' ' + cls : '') }, [
    el('thead', null, el('tr', null, head.map((h) => el('th', { scope: 'col' }, h)))),
    el('tbody', null, rows)
  ]);

  function shortcutsSheet(platform) {
    const cats = App.reference.categories().map((c) => [c, entriesOf(c, 'shortcut')]).filter((x) => x[1].length);
    return cats.map(([c, list]) => el('section', { class: 'sheet-sec' }, [
      el('h2', null, c.title),
      table([App.t('cheatsheet.colAction'), platform === 'mac' ? 'Mac' : 'Windows'], list.map((e) => {
        const k = e.keys && (e.keys[platform] || e.keys.mac || e.keys.win);
        return el('tr', null, [
          el('td', null, [el('span', { class: 'sheet-name' }, e.title), e.name && e.name !== e.title ? el('span', { class: 'fn-ru no-paren' }, ' ' + e.name) : null]),
          el('td', null, k ? el('kbd', null, k) : '—')
        ]);
      }))
    ]));
  }

  function functionsSheet() {
    const cats = App.reference.categories().map((c) => [c, entriesOf(c, 'function')]).filter((x) => x[1].length);
    return cats.map(([c, list]) => el('section', { class: 'sheet-sec' }, [
      el('h2', null, c.title),
      table([App.t('cheatsheet.colFunction'), App.t('cheatsheet.colSyntax')], list.map((e) => el('tr', null, [
        el('td', null, [el('code', { class: 'sheet-fn' }, e.name), App.reference.localName(e) ? el('div', { class: 'fn-ru no-paren' }, App.reference.localName(e)) : null]),
        el('td', null, [e.syntax ? el('code', { class: 'sheet-syn' }, e.syntax) : null, el('div', { class: 'sheet-sum', html: rich(e.summary) })])
      ])))
    ]));
  }

  function errorsSheet() {
    const list = [];
    App.reference.categories().forEach((c) => entriesOf(c, 'error').forEach((e) => list.push(e)));
    return [el('section', { class: 'sheet-sec' }, [
      table([App.t('cheatsheet.colCode'), App.t('cheatsheet.colCause'), App.t('cheatsheet.colFix')], list.map((e) => el('tr', null, [
        el('td', null, el('code', { class: 'sheet-fn' }, e.name)),
        el('td', { html: rich(e.summary) }),
        el('td', null, (e.notes && e.notes.length) ? el('ul', null, e.notes.map((n) => el('li', { html: rich(n) }))) : '—')
      ])), 'sheet-errors')
    ])];
  }

  function renderList(container) {
    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc print-index' }, [
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('cheatsheet.title')),
        el('p', { class: 'doc-summary' }, App.t('cheatsheet.summary')),
        el('p', { class: 'muted sheet-key' }, [App.t('cheatsheet.printHow') + ' ', el('kbd', null, App.util.mod('P'))])
      ]),
      el('ul', { class: 'sheet-cards' }, SHEETS.map((s) => el('li', null,
        el('a', { class: 'sheet-card', href: '#/print/' + s.id, 'data-sheet': s.id }, [
          el('span', { class: 'sheet-card-title is-text' }, s.title),
          el('span', { class: 'sheet-card-desc' }, s.desc)
        ]))))
    ]));
  }

  function renderSheet(container, id) {
    const def = SHEETS.find((s) => s.id === id);
    const platform = App.util.platform();
    container.innerHTML = '';
    const bar = el('div', { class: 'sheet-toolbar' }, [
      el('a', { class: 'btn btn-ghost', href: '#/print' }, App.t('cheatsheet.allSheets')),
      id === 'shortcuts' ? el('button', { type: 'button', class: 'btn btn-ghost', id: 'sheet-platform', onclick: () => {
        App.util.settings.set('platform', platform === 'mac' ? 'win' : 'mac');
        renderSheet(container, id);
        const b = document.getElementById('sheet-platform'); if (b) b.focus();
      } }, App.t(platform === 'mac' ? 'cheatsheet.showWin' : 'cheatsheet.showMac')) : null,
      el('button', { type: 'button', class: 'btn btn-primary', id: 'sheet-print', onclick: doPrint }, App.t('cheatsheet.print')),
      el('span', { class: 'sheet-key muted' }, [App.t('cheatsheet.printKey') + ' ', el('kbd', null, App.util.mod('P'))]),
      el('p', { class: 'sheet-status settings-status', id: 'sheet-status', role: 'status', 'aria-live': 'polite' })
    ]);
    const body = id === 'shortcuts' ? shortcutsSheet(platform) : id === 'functions' ? functionsSheet() : errorsSheet();
    const sub = id === 'shortcuts' ? App.t('cheatsheet.system', { os: platform === 'mac' ? 'Mac' : 'Windows' }) : App.t('cheatsheet.source');
    container.appendChild(el('div', { class: 'doc print-doc' }, [
      bar,
      el('article', { class: 'sheet', 'data-sheet': id }, [
        el('header', { class: 'sheet-head' }, [el('h1', { class: 'is-text' }, def.title), el('p', { class: 'muted' }, sub)]),
        el('div', { class: 'sheet-cols' }, body)
      ])
    ]));
  }

  function render(container, id) {
    if (id && SHEETS.some((s) => s.id === id)) renderSheet(container, id); else renderList(container);
  }

  App.views = App.views || {};
  App.views.cheatsheet = { render, SHEETS };
})();
