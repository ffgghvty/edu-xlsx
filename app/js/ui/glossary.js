/*
 * Всплывающее объяснение термина глоссария (этап 11, docs/STAGE11-CONTRACT.md, п. 5).
 * Термины в тексте размечает App.richtext.inline: <button class="gl-term" data-term="id">.
 * Клик / Enter / Space по термину — карточка рядом с ним: заголовок, англ. название (en), short, формула, пример, excel.
 * Закрытие: Esc (фокус — обратно на термин), клик вне карточки, повторный клик по термину.
 * Карточка одна, всегда в пределах окна. role="dialog" без модальности и без ловушки фокуса:
 * Tab с последнего элемента карточки уводит к элементу после термина, Shift+Tab с первого — на термин.
 * Все тексты — через textContent.
 *   App.glossaryUI.open(termButton) / close(restoreFocus) / isOpen()
 */
(function () {
  const MARGIN = 8;   // отступ от краёв окна
  const GAP = 6;      // зазор между термином и карточкой
  let card = null;    // открытая карточка
  let anchor = null;  // термин, к которому она привязана

  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

  function term(id) {
    const g = App.glossary;
    if (!g || typeof g !== 'object' || !Object.prototype.hasOwnProperty.call(g, id)) return null;
    return g[id] && typeof g[id] === 'object' ? g[id] : null;
  }

  function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }

  function section(label, value, mono) {
    if (value == null || String(value).trim() === '') return null;
    const wrap = node('div', 'gl-card-sec');
    wrap.appendChild(node('div', 'gl-card-label', label));
    wrap.appendChild(node('div', mono ? 'gl-card-val gl-card-mono' : 'gl-card-val', value));
    return wrap;
  }

  function build(id, t) {
    const c = node('div', 'gl-card');
    c.id = 'gl-card';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-labelledby', 'gl-card-title');
    c.setAttribute('tabindex', '-1');
    c.dataset.term = id;
    const head = node('div', 'gl-card-head');
    head.appendChild(node('h2', 'gl-card-title', t.title || t.ru || id)).id = 'gl-card-title';
    const x = node('button', 'gl-card-close', '×');
    x.type = 'button';
    x.setAttribute('aria-label', App.t('ui.close'));
    x.addEventListener('click', () => close(true));
    head.appendChild(x);
    c.appendChild(head);
    if (t.short) c.appendChild(node('p', 'gl-card-short', t.short));
    [section(App.t('ui.gl.en'), t.en, false), section(App.t('ui.gl.formula'), t.formula, true), section(App.t('ui.gl.example'), t.example, false), section(App.t('ui.gl.excel'), t.excel, false)]
      .forEach((s) => { if (s) c.appendChild(s); });
    c.addEventListener('keydown', onCardKey);
    return c;
  }

  /* Рядом с термином: снизу, если не влезает — сверху, иначе прижать к краю окна. */
  function place() {
    if (!card || !anchor) return;
    if (!anchor.isConnected) { close(false); return; }
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    card.style.maxWidth = Math.max(160, Math.min(360, vw - 2 * MARGIN)) + 'px';
    card.style.maxHeight = Math.max(120, vh - 2 * MARGIN) + 'px';
    const r = anchor.getBoundingClientRect();
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    let top = r.bottom + GAP;
    if (top + h > vh - MARGIN) {
      const above = r.top - GAP - h;
      top = above >= MARGIN ? above : Math.max(MARGIN, vh - MARGIN - h);
    }
    const left = Math.min(Math.max(MARGIN, r.left), Math.max(MARGIN, vw - MARGIN - w));
    card.style.left = Math.round(left) + 'px';
    card.style.top = Math.round(top) + 'px';
  }

  function open(btn) {
    const id = btn && btn.dataset && btn.dataset.term;
    const t = id && term(id);
    if (!t) return false;
    close(false);
    anchor = btn;
    card = build(id, t);
    card.style.visibility = 'hidden';
    document.body.appendChild(card);
    place();
    card.style.visibility = '';
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-controls', 'gl-card');
    card.focus({ preventScroll: true });
    return true;
  }

  function close(restoreFocus) {
    if (!card) return;
    const a = anchor;
    card.remove();
    card = null;
    anchor = null;
    if (a) { a.setAttribute('aria-expanded', 'false'); a.removeAttribute('aria-controls'); }
    if (restoreFocus && a && a.isConnected) a.focus({ preventScroll: true });
  }

  /* Следующий/предыдущий фокусируемый элемент документа относительно ref (вне карточки). */
  function neighbour(ref, dir) {
    const list = Array.from(document.querySelectorAll(FOCUSABLE))
      .filter((n) => !(card && card.contains(n)) && n.getClientRects().length && !n.closest('[hidden], [inert]'));
    const i = list.indexOf(ref);
    return i < 0 ? null : list[i + dir] || null;
  }

  function onCardKey(e) {
    if (e.key !== 'Tab' || !card) return;
    const items = Array.from(card.querySelectorAll(FOCUSABLE));
    const first = items[0];
    const last = items[items.length - 1];
    const a = anchor;
    if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) {
      e.preventDefault();
      close(true);
    } else if (!e.shiftKey && (document.activeElement === last || !items.length)) {
      e.preventDefault();
      const next = neighbour(a, 1);
      close(!next);
      if (next) next.focus();
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.gl-term');
    if (btn) {
      e.preventDefault();
      if (card && anchor === btn) close(true);
      else open(btn);
      return;
    }
    if (card && !card.contains(e.target)) close(false);
  });

  // Esc — в фазе захвата: карточка закрывается первой и не закрывает заодно панель чата и т. п.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !card || e.isComposing) return;
    e.preventDefault();
    e.stopPropagation();
    const inside = card.contains(document.activeElement) || document.activeElement === anchor;
    close(inside);
  }, true);

  // Фокус ушёл из карточки куда-то ещё (не на термин) — карточку закрываем.
  document.addEventListener('focusin', (e) => {
    if (card && !card.contains(e.target) && e.target !== anchor) close(false);
  });

  window.addEventListener('resize', place);
  document.addEventListener('scroll', (e) => { if (card && !card.contains(e.target)) place(); }, true);
  window.addEventListener('hashchange', () => close(false));

  App.glossaryUI = { open, close, isOpen: () => !!card };
})();
