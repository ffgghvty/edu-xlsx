/*
 * Раскладка окна: боковую панель можно свернуть вручную (кнопка в логотипе или ⌘B / Ctrl+B), выбор запоминается
 * (store 'sidebarCollapsed'). При ⌘K / Ctrl+K свёрнутая панель раскрывается, чтобы поиск работал как всегда.
 * Кнопка «Показать панель» — плавающая, в правом верхнем/левом углу основной области (стили — .float-btn).
 */
(function () {
  const { el, store, mod } = App.util;

  const SIDEBAR_ICON = '<svg viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="10" rx="2"/><path d="M6.5 3v10"/></svg>';
  let sidebarBtn, expandBtn;
  const body = () => document.body;

  function setSidebar(collapsed, persist) {
    const wasInside = document.getElementById('sidebar').contains(document.activeElement);
    body().classList.toggle('sidebar-collapsed', collapsed);
    sidebarBtn.setAttribute('aria-expanded', String(!collapsed));
    expandBtn.setAttribute('aria-expanded', String(!collapsed));
    if (persist) store.set('sidebarCollapsed', collapsed);
    if (collapsed && wasInside) expandBtn.focus();
  }
  function toggleSidebar() {
    const now = !body().classList.contains('sidebar-collapsed');
    const fromExpandBtn = document.activeElement === expandBtn;
    setSidebar(now, true);
    if (!now && fromExpandBtn) sidebarBtn.focus();
  }

  function init() {
    const main = document.getElementById('main');
    const brand = document.querySelector('#sidebar .brand');

    sidebarBtn = el('button', {
      class: 'btn btn-icon sidebar-toggle', type: 'button', 'aria-controls': 'sidebar', 'aria-expanded': 'true',
      title: App.t('ui.sidebar.collapse') + ' (' + mod('B') + ')', 'aria-label': App.t('ui.sidebar.collapse'), onclick: toggleSidebar
    }, el('span', { class: 'icon', 'aria-hidden': 'true', html: SIDEBAR_ICON }));
    if (brand) brand.appendChild(sidebarBtn);

    expandBtn = el('button', {
      class: 'btn btn-icon float-btn sidebar-expand', type: 'button', 'aria-controls': 'sidebar', 'aria-expanded': 'false',
      title: App.t('ui.sidebar.expand') + ' (' + mod('B') + ')', 'aria-label': App.t('ui.sidebar.expand'), onclick: toggleSidebar
    }, el('span', { class: 'icon', 'aria-hidden': 'true', html: SIDEBAR_ICON }));
    main.appendChild(expandBtn);

    setSidebar(store.get('sidebarCollapsed', false) === true, false);

    window.addEventListener('keydown', (e) => {
      if (!(App.util.isMac ? e.metaKey : e.ctrlKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if ((k === 'b' || k === 'и') && !e.shiftKey) { e.preventDefault(); toggleSidebar(); }
      else if ((k === 'k' || k === 'л') && body().classList.contains('sidebar-collapsed')) setSidebar(false, true);
    }, true);
  }

  App.layout = { init, toggleSidebar };
})();
