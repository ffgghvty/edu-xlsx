/*
 * Подсказки у путей интерфейса {{…}} (этап 18, docs/STAGE18-CONTRACT.md, п. P2).
 * Сегмент пути, найденный в словаре App.uiTerms, richtext выводит как <button class="ui-term" data-ui="id">.
 * Наведение (~350 мс) или фокус с клавиатуры → карточка: en, вид, что это, где, отличие для платформы пользователя.
 * Щелчок / Enter по чипу — карточка сразу со схемой окна (App.excelMap) и закреплена. Кнопка «Показать, где это»
 * раскрывает схему с подсветкой места (если у термина есть region), ссылка ведёт на #/map.
 * Esc закрывает (фокус — на чип). Карточка одна; открытие закрывает карточку глоссария и наоборот.
 * role="dialog" без модальности и без ловушки фокуса. Все тексты — через textContent.
 *   App.uiHint.find(en) / osOf() / kindLabel(kind) — чистая часть (работает и в Node)
 *   App.uiHint.open(chip, { expand, pin }) / close(restoreFocus) / isOpen()
 */
window.App = window.App || {};
(function () {
  const OS = ['mac', 'win'];

  /* Платформа пользователя: «Ваш Excel» из приветствия (xl.onboarding), иначе настройка/платформа системы. */
  function osOf() {
    try {
      const o = App.onboarding && App.onboarding.get();
      if (o && o.excel && OS.includes(o.excel.os)) return o.excel.os;
    } catch (e) { /* без онбординга — ниже */ }
    try { if (App.util && App.util.platform) { const p = App.util.platform(); if (OS.includes(p)) return p; } } catch (e) { /* ignore */ }
    return 'mac';
  }
  const find = (en) => (App.uiTerms && en != null ? App.uiTerms.find(en) : null);
  const kindLabel = (kind) => App.t('uimap.kind.' + kind);
  const osName = (os) => App.t('uimap.os.' + os);

  App.uiHint = { find, osOf, kindLabel, osName };
  if (typeof document === 'undefined') return;

  const MARGIN = 8, GAP = 6, HOVER_DELAY = 350, LEAVE_DELAY = 300;
  let card = null, anchor = null, pinned = false, expanded = false, term = null;
  let restoring = false;
  let openTimer = 0, closeTimer = 0, hoverAnchor = null;

  const FOCUSABLE = 'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

  function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }
  function section(label, value) {
    if (value == null || String(value).trim() === '') return null;
    const w = node('div', 'gl-card-sec');
    w.appendChild(node('div', 'gl-card-label', label));
    w.appendChild(node('div', 'gl-card-val', value));
    return w;
  }

  function osSection(t) {
    const os = osOf();
    const other = os === 'mac' ? 'win' : 'mac';
    const wrap = node('div', 'ui-hint-os');
    if (t[os]) wrap.appendChild(section(App.t('uimap.hint.yourOs', { os: osName(os) }), t[os]));
    if (t[other]) {
      const d = node('details', 'ui-hint-other');
      d.appendChild(node('summary', null, App.t('uimap.hint.otherOs', { os: osName(other) })));
      d.appendChild(node('div', 'gl-card-val', t[other]));
      wrap.appendChild(d);
    }
    return wrap.childNodes.length ? wrap : null;
  }

  function renderMap(box) {
    box.textContent = '';
    if (!expanded || !term || !term.region || !App.excelMap) return;
    box.appendChild(App.excelMap.render({ os: osOf(), highlight: term.region, interactive: false, title: App.t('uimap.hint.mapTitle') }));
    const a = node('a', 'ui-hint-full', App.t('uimap.hint.fullMap'));
    a.href = '#/map';
    a.addEventListener('click', () => close(false));
    box.appendChild(a);
  }

  function build(t) {
    const c = node('div', 'gl-card ui-hint');
    c.id = 'ui-hint';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-labelledby', 'ui-hint-title');
    c.setAttribute('tabindex', '-1');
    c.dataset.ui = t.id;
    const head = node('div', 'gl-card-head');
    const h = node('h2', 'gl-card-title', t.en);
    h.id = 'ui-hint-title';
    head.appendChild(h);
    const x = node('button', 'gl-card-close', '×');
    x.type = 'button';
    x.setAttribute('aria-label', App.t('ui.close'));
    x.addEventListener('click', () => close(true));
    head.appendChild(x);
    c.appendChild(head);
    c.appendChild(node('div', 'ui-hint-kind', kindLabel(t.kind)));
    if (t.what) c.appendChild(node('p', 'gl-card-short', t.what));
    [section(App.t('uimap.hint.where'), t.where), osSection(t)].forEach((s) => { if (s) c.appendChild(s); });
    if (t.uiCheck) c.appendChild(node('p', 'ui-hint-unverified', App.t('uimap.hint.unverified')));
    if (t.region && App.excelMap) {
      const b = node('button', 'ui-hint-show', '');
      b.type = 'button';
      const box = node('div', 'ui-hint-map');
      const sync = () => {
        b.textContent = App.t(expanded ? 'uimap.hint.hide' : 'uimap.hint.show');
        b.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        c.classList.toggle('ui-hint--wide', expanded);
        renderMap(box);
        place();
      };
      b.addEventListener('click', () => { expanded = !expanded; pinned = pinned || expanded; sync(); });
      c.appendChild(b);
      c.appendChild(box);
      c._sync = sync;
    }
    c.addEventListener('keydown', onCardKey);
    c.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    c.addEventListener('mouseleave', () => scheduleClose());
    return c;
  }

  function place() {
    if (!card || !anchor) return;
    if (!anchor.isConnected) { close(false); return; }
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const avail = Math.max(160, vw - 2 * MARGIN);
    card.style.width = expanded ? Math.min(680, avail) + 'px' : '';
    card.style.maxWidth = Math.min(expanded ? 680 : 360, avail) + 'px';
    card.style.maxHeight = Math.max(120, vh - 2 * MARGIN) + 'px';
    const r = anchor.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    let top = r.bottom + GAP;
    if (top + h > vh - MARGIN) {
      const above = r.top - GAP - h;
      top = above >= MARGIN ? above : Math.max(MARGIN, vh - MARGIN - h);
    }
    const left = Math.min(Math.max(MARGIN, r.left), Math.max(MARGIN, vw - MARGIN - w));
    card.style.left = Math.round(left) + 'px';
    card.style.top = Math.round(top) + 'px';
  }

  function open(chip, opts) {
    opts = opts || {};
    const t = chip && chip.dataset && find_by_id(chip.dataset.ui);
    if (!t) return false;
    clearTimeout(openTimer); clearTimeout(closeTimer);
    if (card) { const a = anchor; discard(); if (a && a !== chip) a.removeAttribute('aria-expanded'); }
    if (App.glossaryUI && App.glossaryUI.close) App.glossaryUI.close(false);
    anchor = chip; term = t;
    pinned = !!opts.pin;
    expanded = !!opts.expand && !!t.region;
    card = build(t);
    card.style.visibility = 'hidden';
    document.body.appendChild(card);
    if (card._sync) card._sync(); else place();
    card.style.visibility = '';
    chip.setAttribute('aria-expanded', 'true');
    chip.setAttribute('aria-controls', 'ui-hint');
    if (opts.pin) card.focus({ preventScroll: true });
    return true;
  }
  function find_by_id(id) { return App.uiTerms && id ? App.uiTerms.get(id) : null; }

  function discard() {
    if (!card) return;
    card.remove();
    card = null;
  }
  function close(restoreFocus) {
    clearTimeout(openTimer); clearTimeout(closeTimer);
    if (!card) return;
    const a = anchor;
    discard();
    anchor = null; term = null; pinned = false; expanded = false;
    if (a) { a.setAttribute('aria-expanded', 'false'); a.removeAttribute('aria-controls'); }
    if (restoreFocus && a && a.isConnected) { restoring = true; a.focus({ preventScroll: true }); restoring = false; }
  }

  function scheduleClose() {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (!card || pinned) return;
      const f = document.activeElement;
      if (card.contains(f) || f === anchor) return; // фокус внутри — не закрываем
      close(false);
    }, LEAVE_DELAY);
  }

  /* Tab без ловушки: с последнего элемента карточки — к элементу после чипа, Shift+Tab с первого — на чип. */
  function neighbour(ref, dir) {
    const list = Array.from(document.querySelectorAll(FOCUSABLE))
      .filter((n) => !(card && card.contains(n)) && n.getClientRects().length && !n.closest('[hidden], [inert]'));
    const i = list.indexOf(ref);
    return i < 0 ? null : list[i + dir] || null;
  }
  function onCardKey(e) {
    if (e.key !== 'Tab' || !card) return;
    const items = Array.from(card.querySelectorAll(FOCUSABLE)).filter((n) => n.getClientRects().length);
    const first = items[0], last = items[items.length - 1], a = anchor;
    if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) {
      e.preventDefault(); close(true);
    } else if (!e.shiftKey && (document.activeElement === last || !items.length)) {
      e.preventDefault();
      const next = neighbour(a, 1);
      close(!next);
      if (next) next.focus();
    }
  }

  const chipOf = (t) => (t && t.closest ? t.closest('.ui-term') : null);

  document.addEventListener('mouseover', (e) => {
    const chip = chipOf(e.target);
    if (!chip) return;
    clearTimeout(closeTimer);
    if (card && anchor === chip) return;
    if (pinned) return; // закреплённую не подменяем наведением
    clearTimeout(openTimer);
    hoverAnchor = chip;
    openTimer = setTimeout(() => { if (hoverAnchor === chip && chip.isConnected) open(chip, {}); }, HOVER_DELAY);
  });
  document.addEventListener('mouseout', (e) => {
    const chip = chipOf(e.target);
    if (!chip || chip.contains(e.relatedTarget)) return;
    clearTimeout(openTimer); hoverAnchor = null;
    if (card && anchor === chip) scheduleClose();
  });

  document.addEventListener('focusin', (e) => {
    const chip = chipOf(e.target);
    if (chip) {
      let kbd = true;
      try { kbd = chip.matches(':focus-visible'); } catch (err) { /* старый движок — считаем клавиатурой */ }
      if (kbd && !restoring && !(card && anchor === chip) && !pinned) open(chip, {});
      return;
    }
    if (card && !card.contains(e.target) && e.target !== anchor) close(false);
  });
  document.addEventListener('focusout', (e) => {
    if (card && !pinned && e.target === anchor && !card.contains(e.relatedTarget)) scheduleClose();
  });

  document.addEventListener('click', (e) => {
    const chip = chipOf(e.target);
    if (chip) {
      e.preventDefault();
      if (card && anchor === chip && pinned) close(true);
      else open(chip, { expand: true, pin: true });
      return;
    }
    if (card && !card.contains(e.target)) close(false);
  });

  // Esc — в фазе захвата: закрывает карточку первой.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !card || e.isComposing) return;
    const inside = card.contains(document.activeElement) || document.activeElement === anchor;
    if (!pinned && !inside) { close(false); return; } // открыта наведением, фокус в другом месте — Esc не перехватываем
    e.preventDefault();
    e.stopPropagation();
    close(inside);
  }, true);

  window.addEventListener('resize', place);
  document.addEventListener('scroll', (e) => { if (card && !card.contains(e.target)) place(); }, true);
  window.addEventListener('hashchange', () => close(false));

  Object.assign(App.uiHint, { open, close, isOpen: () => !!card, card: () => card });
})();
