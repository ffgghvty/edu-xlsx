/*
 * Карта окна Excel (этап 18, docs/STAGE18-CONTRACT.md): своя SVG-схема окна, Mac и Windows.
 *   App.excelMap.REGIONS            — { id: { label, os? } } общий словарь регионов (id не переименовывать)
 *   App.excelMap.regionsFor(os)     — id регионов, которые есть на схеме платформы
 *   App.excelMap.render({ os, highlight, interactive, onSelect, title }) → <svg>
 * SVG строится через createElementNS + textContent. Подписи на схеме — английские, как в Excel.
 * Стили — css/excel-map.css (только токены темы).
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 960, H = 600;

  const REGIONS = {
    'menu-bar':        { label: 'Menu bar', os: 'mac' },
    'title-bar':       { label: 'Title bar' },
    'quick-access':    { label: 'Quick Access Toolbar' },
    'search-box':      { label: 'Search' },
    'tab-file':        { label: 'File' },
    'tab-home':        { label: 'Home' },
    'tab-insert':      { label: 'Insert' },
    'tab-draw':        { label: 'Draw' },
    'tab-page-layout': { label: 'Page Layout' },
    'tab-formulas':    { label: 'Formulas' },
    'tab-data':        { label: 'Data' },
    'tab-review':      { label: 'Review' },
    'tab-view':        { label: 'View' },
    'tab-automate':    { label: 'Automate' },
    'tab-developer':   { label: 'Developer' },
    'tab-help':        { label: 'Help', os: 'win' },
    'tab-power-pivot': { label: 'Power Pivot', os: 'win' },
    'tab-contextual':  { label: 'Contextual tabs' },
    'grp-clipboard':   { label: 'Clipboard' },
    'grp-font':        { label: 'Font' },
    'grp-alignment':   { label: 'Alignment' },
    'grp-number':      { label: 'Number' },
    'grp-styles':      { label: 'Styles' },
    'grp-cells':       { label: 'Cells' },
    'grp-editing':     { label: 'Editing' },
    'ribbon':          { label: 'Ribbon' },
    'name-box':        { label: 'Name Box' },
    'fx-button':       { label: 'Insert Function' },
    'formula-bar':     { label: 'Formula Bar' },
    'select-all':      { label: 'Select All' },
    'column-headers':  { label: 'Column headers' },
    'row-headers':     { label: 'Row headers' },
    'grid':            { label: 'Worksheet grid' },
    'active-cell':     { label: 'Active cell' },
    'fill-handle':     { label: 'Fill Handle' },
    'sheet-tabs':      { label: 'Sheet tabs' },
    'new-sheet':       { label: 'New sheet' },
    'status-bar':      { label: 'Status Bar' },
    'view-buttons':    { label: 'View buttons' },
    'zoom':            { label: 'Zoom' },
    'task-pane':       { label: 'Task pane' },
  };

  function regionsFor(os) {
    const p = os === 'win' ? 'win' : 'mac';
    return Object.keys(REGIONS).filter((id) => !REGIONS[id].os || REGIONS[id].os === p);
  }

  function el(parent, name, attrs, text) {
    const n = document.createElementNS(NS, name);
    if (attrs) for (const k in attrs) n.setAttribute(k, String(attrs[k]));
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  const rect = (p, x, y, w, h, cls, rx) => el(p, 'rect', { x, y, width: w, height: h, class: cls, rx: rx || 0 });
  const line = (p, x1, y1, x2, y2, cls) => el(p, 'line', { x1, y1, x2, y2, class: cls });
  function txt(p, x, y, s, cls, anchor, fs) {
    return el(p, 'text', { x, y, class: 'xm-t ' + (cls || ''), 'text-anchor': anchor || 'start', 'font-size': fs || 16 }, s);
  }

  // Какой регион подсветить, если нужного нет на платформе (или null).
  function resolve(id, os) {
    const r = REGIONS[id];
    if (!r) return null;
    if (r.os && r.os !== os) return null;
    return id;
  }

  let uid = 0;

  function render(opts) {
    opts = opts || {};
    const os = opts.os === 'win' ? 'win' : 'mac';
    const mac = os === 'mac';
    const interactive = !!opts.interactive;
    const hl = opts.highlight ? resolve(opts.highlight, os) : null;
    const onSelect = typeof opts.onSelect === 'function' ? opts.onSelect : null;
    const title = opts.title || 'Excel window';

    const svg = el(null, 'svg', {
      class: 'xm-svg xm-' + os + (interactive ? ' xm-interactive' : ''),
      viewBox: '0 0 ' + W + ' ' + H, width: '100%', preserveAspectRatio: 'xMidYMin meet',
      role: interactive ? 'group' : 'img',
    });
    const label = title + (hl ? ': ' + REGIONS[hl].label : '');
    svg.setAttribute('aria-label', label);
    el(svg, 'title', null, label);

    const clipId = 'xm-clip-' + (++uid);
    const defs = el(svg, 'defs');
    const cp = el(defs, 'clipPath', { id: clipId });
    rect(cp, 0, 0, W, H, '', 10);
    const root = el(svg, 'g', { 'clip-path': 'url(#' + clipId + ')' });
    rect(root, 0, 0, W, H, 'xm-win');

    const boxes = {};
    function reg(id, x, y, w, h, draw) {
      const g = el(root, 'g', { class: 'xm-region' + (id === hl ? ' xm-hl' : ''), 'data-region': id });
      rect(g, x, y, w, h, 'xm-hit');
      boxes[id] = { x, y, w, h };
      if (draw) draw(g);
      if (interactive) {
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', REGIONS[id].label);
        if (hl) g.setAttribute('aria-pressed', id === hl ? 'true' : 'false');
        g.addEventListener('click', () => { if (onSelect) onSelect(id); });
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (onSelect) onSelect(id); }
        });
      }
      return g;
    }

    // ---- вертикальная раскладка ----
    const oy = mac ? 26 : 0;
    const titleY = oy, titleH = 38;
    const tabsY = titleY + titleH, tabsH = 28;
    const ribY = tabsY + tabsH, ribH = 96;
    const fY = ribY + ribH + 6, fH = 28;
    const gridTop = fY + fH + 4;
    const rowsN = Math.floor((538 - (gridTop + 24)) / 26);
    const GX = 40, GW = 700;           // сетка: заголовок строк 0..40, столбцы 40..740
    const rowsTop = gridTop + 24, rowsH = rowsN * 26;
    const sheetY = 541, sheetH = 28;
    const statY = 573, statH = 26;

    // ---- строка меню (Mac) ----
    if (mac) {
      let fileBox = null;
      reg('menu-bar', 0, 0, W, 26, (g) => {
        rect(g, 0, 0, W, 26, 'xm-bar');
        line(g, 0, 26, W, 26, 'xm-line');
        let x = 14;
        ['Excel', 'File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Data', 'Window', 'Help'].forEach((s, i) => {
          const w = s.length * 8.8;
          txt(g, x, 18, s, i === 0 ? 'xm-bold' : 'xm-t2', 'start');
          if (s === 'File') fileBox = { x: x - 8, w: w + 16 };
          x += w + 22;
        });
      });
      reg('tab-file', fileBox.x, 0, fileBox.w, 26);
    }

    // ---- заголовок окна ----
    reg('title-bar', 0, titleY, W, titleH, (g) => {
      rect(g, 0, titleY, W, titleH, 'xm-bar');
      txt(g, 480, titleY + 25, mac ? 'Book1' : 'Book1 – Excel', 'xm-t2', 'middle');
      if (mac) {
        [['xm-dot-r', 18], ['xm-dot-y', 38], ['xm-dot-g', 58]].forEach((d) =>
          el(g, 'circle', { cx: d[1], cy: titleY + 19, r: 6.5, class: 'xm-dot ' + d[0] }));
      } else {
        const bx = 822;
        line(g, bx + 17, titleY + 19, bx + 29, titleY + 19, 'xm-ico');
        rect(g, bx + 63, titleY + 13, 12, 12, 'xm-ico-o', 1);
        line(g, bx + 109, titleY + 13, bx + 121, titleY + 25, 'xm-ico');
        line(g, bx + 121, titleY + 13, bx + 109, titleY + 25, 'xm-ico');
      }
    });

    // Quick Access Toolbar + AutoSave
    const qx = mac ? 78 : 10;
    reg('quick-access', qx, titleY + 4, 214, 30, (g) => {
      txt(g, qx + 4, titleY + 25, 'AutoSave', 'xm-t2');
      rect(g, qx + 82, titleY + 11, 34, 16, 'xm-toggle', 8);
      el(g, 'circle', { cx: qx + 90, cy: titleY + 19, r: 5.5, class: 'xm-knob' });
      [132, 160, 188].forEach((dx, i) => {
        rect(g, qx + dx, titleY + 11, 16, 16, 'xm-ico-o', i === 0 ? 3 : 8);
      });
    });

    // Search
    const sx = mac ? 690 : 580, sw = mac ? 260 : 230;
    reg('search-box', sx, titleY + 5, sw, 28, (g) => {
      rect(g, sx, titleY + 5, sw, 28, 'xm-field', 6);
      el(g, 'circle', { cx: sx + 18, cy: titleY + 18, r: 6, class: 'xm-ico-o' });
      line(g, sx + 22, titleY + 22, sx + 27, titleY + 27, 'xm-ico');
      txt(g, sx + 38, titleY + 25, 'Search', 'xm-t2');
    });

    // ---- вкладки ленты ----
    const tabs = [];
    if (!mac) tabs.push(['tab-file', 'File']);
    tabs.push(['tab-home', 'Home'], ['tab-insert', 'Insert'], ['tab-draw', 'Draw'], ['tab-page-layout', 'Page Layout'],
      ['tab-formulas', 'Formulas'], ['tab-data', 'Data'], ['tab-review', 'Review'], ['tab-view', 'View'],
      ['tab-automate', 'Automate'], ['tab-developer', 'Developer']);
    if (!mac) tabs.push(['tab-help', 'Help'], ['tab-power-pivot', 'Power Pivot']);
    const chars = tabs.reduce((n, t) => n + t[1].length, 0);
    const PAD = 7, CTX = 104;
    const tfs = Math.min(16, Math.floor(((W - 20 - tabs.length * 2 * PAD - CTX - 8) / (chars * 0.55)) * 10) / 10);
    // фон строки вкладок
    const tabBg = el(root, 'g', { class: 'xm-static' });
    rect(tabBg, 0, tabsY, W, tabsH, 'xm-bar');
    let tx = 10;
    tabs.forEach((t) => {
      const w = Math.round(t[1].length * 0.55 * tfs + 2 * PAD);
      const active = t[0] === 'tab-home';
      reg(t[0], tx, tabsY, w, tabsH, (g) => {
        if (active) {
          rect(g, tx, tabsY + 2, w, tabsH - 2, 'xm-tab-active', 4);
          rect(g, tx + 6, tabsY + tabsH - 4, w - 12, 3, 'xm-tab-bar', 1);
        }
        txt(g, tx + w / 2, tabsY + 19, t[1], active ? 'xm-bold xm-acc' : 'xm-t2', 'middle', tfs);
      });
      tx += w;
    });
    reg('tab-contextual', tx + 8, tabsY + 3, CTX, tabsH - 4, (g) => {
      rect(g, tx + 8, tabsY + 3, CTX, tabsH - 4, 'xm-dash', 5);
      txt(g, tx + 8 + CTX / 2, tabsY + 20, 'Contextual', 'xm-t2', 'middle', Math.min(tfs, 15));
    });

    // ---- лента (Home) ----
    reg('ribbon', 0, ribY, W, ribH, (g) => {
      rect(g, 0, ribY, W, ribH, 'xm-ribbon');
      line(g, 0, ribY, W, ribY, 'xm-line');
      line(g, 0, ribY + ribH, W, ribY + ribH, 'xm-line');
    });
    const groups = [['grp-clipboard', 'Clipboard', 100], ['grp-font', 'Font', 170], ['grp-alignment', 'Alignment', 150],
      ['grp-number', 'Number', 120], ['grp-styles', 'Styles', 150], ['grp-cells', 'Cells', 100], ['grp-editing', 'Editing', 110]];
    let gx = 10;
    groups.forEach((gr, i) => {
      const gw = gr[2];
      reg(gr[0], gx, ribY + 4, gw, ribH - 8, (g) => {
        rect(g, gx, ribY + 4, gw, ribH - 8, 'xm-group', 6);
        const iy = ribY + 12;
        if (i === 1 || i === 2 || i === 3) {            // узкие строки кнопок
          [0, 1, 2].forEach((r) => rect(g, gx + 10, iy + r * 17, gw - 20, 12, 'xm-icon', 3));
        } else {
          const n = Math.max(1, Math.floor((gw - 12) / 44));
          for (let k = 0; k < n; k++) rect(g, gx + 10 + k * 44, iy, 34, 44, 'xm-icon', 6);
        }
        txt(g, gx + gw / 2, ribY + ribH - 12, gr[1], 'xm-t2', 'middle');
      });
      gx += gw + 6;
    });

    // ---- Name Box, fx, строка формул ----
    reg('name-box', 10, fY, 120, fH, (g) => {
      rect(g, 10, fY, 120, fH, 'xm-field', 4);
      txt(g, 20, fY + 20, 'B2', 'xm-t');
      el(g, 'path', { d: 'M110 ' + (fY + 11) + ' l5 6 l5 -6', class: 'xm-chev' });
    });
    reg('fx-button', 136, fY, 38, fH, (g) => {
      rect(g, 136, fY, 38, fH, 'xm-field', 4);
      txt(g, 155, fY + 20, 'fx', 'xm-t xm-ital', 'middle');
    });
    reg('formula-bar', 180, fY, W - 190, fH, (g) => {
      rect(g, 180, fY, W - 190, fH, 'xm-field', 4);
      txt(g, 192, fY + 20, '=SUM(A1:A5)', 'xm-t xm-mono', 'start', 15);
      el(g, 'path', { d: 'M' + (W - 30) + ' ' + (fY + 11) + ' l5 6 l5 -6', class: 'xm-chev' });
    });

    // ---- сетка ----
    reg('grid', GX, rowsTop, GW, rowsH, (g) => {
      rect(g, GX, rowsTop, GW, rowsH, 'xm-cells');
      for (let c = 1; c <= 7; c++) line(g, GX + c * 100, rowsTop, GX + c * 100, rowsTop + rowsH, 'xm-gl');
      for (let r = 1; r <= rowsN; r++) line(g, GX, rowsTop + r * 26, GX + GW, rowsTop + r * 26, 'xm-gl');
    });
    reg('select-all', 0, gridTop, GX, 24, (g) => {
      rect(g, 0, gridTop, GX, 24, 'xm-head');
      el(g, 'path', { d: 'M30 ' + (gridTop + 8) + ' L30 ' + (gridTop + 19) + ' L19 ' + (gridTop + 19) + ' Z', class: 'xm-tri' });
    });
    reg('column-headers', GX, gridTop, GW, 24, (g) => {
      'ABCDEFG'.split('').forEach((c, i) => {
        rect(g, GX + i * 100, gridTop, 100, 24, i === 1 ? 'xm-head xm-head-hl' : 'xm-head');
        txt(g, GX + i * 100 + 50, gridTop + 18, c, i === 1 ? 'xm-hh' : 'xm-hd', 'middle');
      });
    });
    reg('row-headers', 0, rowsTop, GX, rowsH, (g) => {
      for (let r = 0; r < rowsN; r++) {
        rect(g, 0, rowsTop + r * 26, GX, 26, r === 1 ? 'xm-head xm-head-hl' : 'xm-head');
        txt(g, GX / 2, rowsTop + r * 26 + 19, String(r + 1), r === 1 ? 'xm-hh' : 'xm-hd', 'middle');
      }
    });
    const acx = GX + 100, acy = rowsTop + 26;
    reg('active-cell', acx, acy, 100, 26, (g) => {
      rect(g, acx, acy, 100, 26, 'xm-active');
      txt(g, acx + 92, acy + 19, '42', 'xm-t', 'end');
    });
    reg('fill-handle', acx + 94, acy + 20, 12, 12, (g) => {
      rect(g, acx + 96, acy + 22, 8, 8, 'xm-fh');
    });

    // ---- боковая панель ----
    reg('task-pane', 748, gridTop, W - 748 - 8, 24 + rowsH, (g) => {
      rect(g, 748, gridTop, W - 748 - 8, 24 + rowsH, 'xm-dash xm-pane', 6);
      txt(g, 748 + (W - 756) / 2, gridTop + 12 + (24 + rowsH) / 2 - 8, 'Task pane', 'xm-t2', 'middle');
      txt(g, 748 + (W - 756) / 2, gridTop + 12 + (24 + rowsH) / 2 + 12, '(optional)', 'xm-t2', 'middle');
    });

    // ---- листы ----
    reg('sheet-tabs', 10, sheetY, 210, sheetH, (g) => {
      rect(g, 10, sheetY, 210, sheetH, 'xm-bar');
      rect(g, 14, sheetY, 92, sheetH - 3, 'xm-sheet-active', 4);
      rect(g, 14, sheetY + sheetH - 4, 92, 3, 'xm-tab-bar', 1);
      txt(g, 60, sheetY + 19, 'Sheet1', 'xm-bold xm-acc', 'middle');
      txt(g, 163, sheetY + 19, 'Sheet2', 'xm-t2', 'middle');
    });
    reg('new-sheet', 226, sheetY + 2, 32, sheetH - 4, (g) => {
      el(g, 'circle', { cx: 242, cy: sheetY + sheetH / 2, r: 11, class: 'xm-field' });
      line(g, 236, sheetY + sheetH / 2, 248, sheetY + sheetH / 2, 'xm-ico');
      line(g, 242, sheetY + sheetH / 2 - 6, 242, sheetY + sheetH / 2 + 6, 'xm-ico');
    });

    // ---- строка состояния ----
    reg('status-bar', 0, statY, W, statH, (g) => {
      rect(g, 0, statY, W, statH, 'xm-bar');
      line(g, 0, statY, W, statY, 'xm-line');
      txt(g, 12, statY + 18, 'Ready', 'xm-t2');
    });
    reg('view-buttons', 700, statY + 2, 108, statH - 4, (g) => {
      [0, 1, 2].forEach((i) => rect(g, 706 + i * 34, statY + 6, 26, 14, i === 0 ? 'xm-view xm-view-on' : 'xm-view', 3));
    });
    reg('zoom', 822, statY + 2, 130, statH - 4, (g) => {
      line(g, 828, statY + 13, 880, statY + 13, 'xm-ico');
      el(g, 'circle', { cx: 854, cy: statY + 13, r: 5, class: 'xm-knob xm-knob-solid' });
      txt(g, 948, statY + 18, '100%', 'xm-t2', 'end');
    });

    // ---- подсветка и выноска ----
    if (hl) {
      const b = boxes[hl], P = 3;
      const ov = el(root, 'g', { class: 'xm-callout', 'aria-hidden': 'true' });
      rect(ov, b.x - P, b.y - P, b.w + 2 * P, b.h + 2 * P, 'xm-hl-box', 5);
      const lbl = REGIONS[hl].label;
      const pw = Math.round(lbl.length * 8.8 + 24), ph = 30;
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      const big = b.w > 300 && b.h > 150;
      const tall = b.h > 150 && b.w <= 300;
      let px, py, ax1, ay1, ax2, ay2;
      if (big) {
        px = cx - pw / 2; py = cy - ph / 2;
      } else if (tall) {
        const right = b.x + b.w + 50 + pw <= W - 8;
        px = right ? b.x + b.w + 50 : b.x - 50 - pw;
        py = cy - ph / 2;
        ax1 = right ? px : px + pw; ay1 = cy;
        ax2 = right ? b.x + b.w + P + 2 : b.x - P - 2; ay2 = cy;
      } else {
        px = Math.max(8, Math.min(W - 8 - pw, cx - pw / 2));
        const above = cy >= 330;
        py = above ? Math.min(cy - 90, 330) : Math.max(cy + 80, 400);
        if (above && cy - 90 < 300) py = 300;
        const tx2 = Math.max(b.x, Math.min(b.x + b.w, px + pw / 2));
        ax1 = px + pw / 2; ay1 = above ? py + ph : py;
        ax2 = tx2; ay2 = above ? b.y - P - 2 : b.y + b.h + P + 2;
      }
      if (ax1 != null) {
        line(ov, ax1, ay1, ax2, ay2, 'xm-arrow');
        const ang = Math.atan2(ay2 - ay1, ax2 - ax1), L = 13, S = 0.45;
        el(ov, 'polygon', {
          class: 'xm-arrowhead',
          points: [ax2, ay2, ax2 - L * Math.cos(ang - S), ay2 - L * Math.sin(ang - S), ax2 - L * Math.cos(ang + S), ay2 - L * Math.sin(ang + S)].join(','),
        });
      }
      rect(ov, px, py, pw, ph, 'xm-pill', 15);
      txt(ov, px + pw / 2, py + 20, lbl, 'xm-pill-t', 'middle');
    }

    return svg;
  }

  App.excelMap = { REGIONS, regionsFor, render };
})();
