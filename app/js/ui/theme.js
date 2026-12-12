/*
 * Тема оформления: 'auto' (как в системе), 'light', 'dark'.
 * В режиме auto работает CSS-медиазапрос prefers-color-scheme, поэтому
 * приложение само переключается вместе с системой (день/ночь).
 * Хранение: App.util.store (ключ 'theme' внутри хранилища xl.*), как в SQL Library.
 */
(function () {
  const { store } = App.util;
  const MODES = ['auto', 'light', 'dark'];

  function apply(mode) {
    const root = document.documentElement;
    if (mode === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', mode);
    // Сообщаем нативной оболочке (если есть), чтобы заголовок окна тоже сменил тему.
    try {
      const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.app;
      if (h) h.postMessage({ op: 'appearance', mode });
      const inv = !h && App.util.tauriInvoke ? App.util.tauriInvoke() : null;
      if (inv) Promise.resolve(inv('set_theme', { mode })).catch(() => {});
    } catch (e) { /* ignore */ }
    document.querySelectorAll('[data-theme-btn]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-theme-btn') === mode);
    });
  }

  App.theme = {
    modes: MODES,
    get() { return store.get('theme', 'auto'); },
    set(mode) {
      if (!MODES.includes(mode)) mode = 'auto';
      store.set('theme', mode);
      apply(mode);
      if (App.util && App.util.bus) App.util.bus.emit('theme:change', mode);
    },
    init() { apply(App.theme.get()); }
  };
})();
