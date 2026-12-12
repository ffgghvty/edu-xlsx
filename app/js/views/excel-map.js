/*
 * Страница «Карта окна Excel» #/map (этап 18): переключатель Mac / Windows, интерактивная схема (App.excelMap),
 * под ней — панель выбранного места: подпись, термины словаря с этим region (чипы-подсказки) и статьи справочника
 * «Интерфейс», где эти термины встречаются. Вывод — только el()/textContent.
 */
(function () {
  const { el } = App.util;
  const OS = ['mac', 'win'];
  let artCache = null;

  /* Статьи раздела «Интерфейс»: id термина → [статьи], где он есть в {{…}}. Считается один раз. */
  function articlesByTerm() {
    if (artCache) return artCache;
    const map = new Map();
    const cat = App.reference && App.reference.getCategory && App.reference.getCategory('interface');
    const U = App.uiTerms;
    if (cat && U) {
      cat.entries.forEach((e) => {
        const ids = new Set();
        const walk = (v) => {
          if (typeof v === 'string') {
            for (const m of v.matchAll(/\{\{([^{}\n]+)\}\}/g)) U.segments(m[1]).forEach((s) => { const t = U.find(s); if (t) ids.add(t.id); });
          } else if (Array.isArray(v)) v.forEach(walk);
          else if (v && typeof v === 'object') Object.values(v).forEach(walk);
        };
        walk(e);
        ids.forEach((id) => { if (!map.has(id)) map.set(id, []); map.get(id).push(e); });
      });
    }
    artCache = map;
    return map;
  }

  const chip = (t) => el('span', { class: 'ui-path' }, el('button', { type: 'button', class: 'ui-path__seg ui-term', 'data-ui': t.id, 'aria-haspopup': 'dialog' }, t.en));

  function render(container) {
    if (!App.excelMap) { // схема не загрузилась — страница не падает
      container.textContent = '';
      container.appendChild(el('h1', {}, App.t('uimap.title')));
      container.appendChild(el('p', {}, App.t('uimap.unavailable')));
      return;
    }
    const state = { os: App.uiHint ? App.uiHint.osOf() : 'mac', region: null };
    const mapBox = el('div', { class: 'xmap-box' });
    const panel = el('section', { class: 'xmap-panel', 'aria-live': 'polite' });
    const osBar = el('div', { class: 'xmap-os', role: 'group', 'aria-label': App.t('uimap.osGroup') });

    function drawOs() {
      osBar.textContent = '';
      OS.forEach((o) => osBar.appendChild(el('button', {
        type: 'button', class: 'chip xmap-os-btn' + (o === state.os ? ' is-on' : ''), 'data-os': o, 'aria-pressed': o === state.os ? 'true' : 'false',
        onclick: () => { if (state.os === o) return; state.os = o; drawOs(); drawMap(false); drawPanel(); }
      }, App.t('uimap.os.' + o))));
    }

    function drawMap(refocus) {
      mapBox.textContent = '';
      const svg = App.excelMap.render({
        os: state.os, highlight: state.region, interactive: true, title: App.t('uimap.mapAria', { os: App.t('uimap.os.' + state.os) }),
        onSelect: (id) => { state.region = id; drawMap(true); drawPanel(); }
      });
      mapBox.appendChild(svg);
      if (refocus && state.region) {
        const g = svg.querySelector('[data-region="' + state.region + '"]');
        if (g) g.focus({ preventScroll: true });
      }
    }

    function drawPanel() {
      panel.textContent = '';
      const id = state.region;
      if (!id) { panel.appendChild(el('p', { class: 'xmap-pick' }, App.t('uimap.pick'))); return; }
      const reg = App.excelMap.REGIONS[id];
      const label = reg ? reg.label : id;
      panel.appendChild(el('h2', { class: 'xmap-region' }, App.t('uimap.region', { label })));
      if (reg && reg.os && reg.os !== state.os) panel.appendChild(el('p', { class: 'xmap-note' }, App.t('uimap.noRegionOs', { os: App.t('uimap.os.' + state.os), label })));
      const terms = App.uiTerms.all().filter((t) => t.region === id);
      panel.appendChild(el('h3', null, App.t('uimap.terms')));
      if (!terms.length) panel.appendChild(el('p', { class: 'xmap-note' }, App.t('uimap.noTerms')));
      else panel.appendChild(el('ul', { class: 'xmap-terms' }, terms.map((t) => el('li', null, [chip(t), t.what ? el('span', { class: 'xmap-what' }, ' ' + t.what) : null]))));
      const arts = new Map();
      const by = articlesByTerm();
      terms.forEach((t) => (by.get(t.id) || []).forEach((e) => arts.set(e.id, e)));
      panel.appendChild(el('h3', null, App.t('uimap.articles')));
      if (!arts.size) panel.appendChild(el('p', { class: 'xmap-note' }, App.t('uimap.noArticles')));
      else panel.appendChild(el('ul', { class: 'xmap-articles' }, [...arts.values()].map((e) => el('li', null, el('a', { href: '#/e/' + encodeURIComponent(e.id) }, e.title)))));
    }

    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc xmap-page' }, [
      el('div', { class: 'breadcrumb' }, el('span', null, App.t('uimap.title'))),
      el('header', { class: 'doc-header' }, [el('h1', { class: 'doc-title is-text' }, App.t('uimap.title')), el('p', { class: 'doc-summary' }, App.t('uimap.intro'))]),
      osBar, mapBox, panel
    ]));
    drawOs(); drawMap(false); drawPanel();
  }

  App.views = App.views || {};
  App.views.excelMap = { render };
})();
