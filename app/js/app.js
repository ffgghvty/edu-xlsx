/*
 * Точка входа: глобальное App, маршрутизация и горячие клавиши. Подключается ПЕРВЫМ скриптом (создаёт App),
 * а запуск (boot) идёт на DOMContentLoaded — когда все остальные скрипты уже загружены. Работает из file://.
 *
 * Маршруты (hash):
 *   #/            — главная            #/course — обзор курса        #/l/<id> — урок
 *   #/ref         — обзор справочника  #/e/<id> — статья справочника
 *   #/practice    — список заданий с фильтрами    #/practice/<id> — задание (мини-лист)   #/settings — настройки
 *   #/exam, #/exam/run — пробный экзамен MO-200 / MO-201
 *   #/welcome, #/welcome/test, #/welcome/result, #/welcome/tips — приветствие, тест уровня, результат, «Что умеет программа» (в lastRoute не пишутся)
 *   #/map — карта окна Excel (подсказки по интерфейсу)
 *   #/sandbox — чистый лист (свободные формулы, без проверки)
 *   #/print — шпаргалки для печати, #/print/<shortcuts|functions|errors>
 *   #/session/mixed, #/session/review — сессии    #/activity    #/goal    #/bookmarks
 * Последний открытый маршрут хранится в store 'lastRoute'.
 */
window.App = window.App || {};
App.version = '1.0.0';
App.NAME = 'edu.xlsx';

(function () {
  if (typeof document === 'undefined') return;

  const T = (key) => App.t(key) + ' — edu.xlsx';
  const dec = (s) => { try { return decodeURIComponent(s); } catch (e) { return s; } };

  /* После перехода с клавиатуры (поиск, раздел панели) — фокус на заголовок страницы. */
  function focusContentIfAsked(content) {
    if (!App.focusContentAfterRoute) return;
    App.focusContentAfterRoute = false;
    setTimeout(() => {
      const h = content.querySelector('h1, h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }, 0);
  }

  function route() {
    const { store } = App.util;
    const content = document.getElementById('content');
    const hash = location.hash || '#/';
    let m;
    let title = 'edu.xlsx';
    const V = App.views;

    if ((m = hash.match(/^#\/e\/(.+)$/)) && App.reference.get(dec(m[1]))) {
      const entry = App.reference.get(dec(m[1]));
      V.entry.render(content, entry);
      App.sidebar.setActive('reference', entry.id);
      title = entry.title + ' — edu.xlsx';
    } else if ((m = hash.match(/^#\/l\/(.+)$/)) && App.course.get(dec(m[1]))) {
      const lesson = App.course.get(dec(m[1]));
      V.entry.renderLesson(content, lesson);
      App.sidebar.setActive('course', lesson.id);
      title = lesson.title + ' — edu.xlsx';
    } else if (hash === '#/course') {
      V.home.renderCourse(content);
      App.sidebar.setActive('course');
      title = T('nav.course');
    } else if (hash === '#/ref') {
      V.home.renderReference(content);
      App.sidebar.setActive('reference');
      title = T('nav.reference');
    } else if ((m = hash.match(/^#\/practice\/(.+)$/)) && App.tasks.get(dec(m[1]))) {
      const task = App.tasks.get(dec(m[1]));
      V.task.render(content, task);
      App.sidebar.setActive('practice', task.id);
      title = task.title + ' — edu.xlsx';
    } else if (/^#\/practice(\/|$)/.test(hash)) {
      V.practice.render(content);
      App.sidebar.setActive('practice');
      title = T('nav.tasks');
    } else if ((m = hash.match(/^#\/session\/(mixed|review)$/))) {
      V.session.render(content, m[1]);
      App.sidebar.setActive('practice');
      title = T(m[1] === 'review' ? 'nav.review' : 'nav.mixed');
    } else if (hash === '#/exam' || hash === '#/exam/run') {
      V.exam.render(content, hash === '#/exam/run' ? 'run' : 'setup');
      App.sidebar.setActive('exam');
      title = T('nav.mockExam');
    } else if ((m = hash.match(/^#\/print(?:\/([\w-]+))?$/))) {
      V.cheatsheet.render(content, m[1]);
      App.sidebar.setActive('print');
      title = T('nav.print');
    } else if (hash === '#/map') {
      V.excelMap.render(content);
      App.sidebar.setActive('map');
      title = T('uimap.title');
    } else if (hash === '#/sandbox') {
      V.sandbox.render(content);
      App.sidebar.setActive('sandbox');
      title = T('sandbox.title');
    } else if (hash === '#/activity') {
      V.activity.render(content);
      App.sidebar.setActive('practice');
      title = T('nav.activity');
    } else if (hash === '#/goal') {
      V.goal.render(content);
      App.sidebar.setActive('practice');
      title = T('nav.goal');
    } else if (hash === '#/bookmarks') {
      V.practice.renderBookmarks(content);
      App.sidebar.setActive('practice');
      title = T('nav.bookmarks');
    } else if ((m = hash.match(/^#\/welcome(?:\/(test|result|tips))?$/))) {
      V.welcome.render(content, m[1] || 'intro');
      App.sidebar.setActive(null);
      title = T(m[1] === 'tips' ? 'onb.tips.title' : 'onb.title');
    } else if (hash === '#/settings') {
      V.settings.render(content);
      App.sidebar.setActive('settings');
      title = T('nav.settings');
    } else {
      V.home.render(content);
      App.sidebar.setActive(null);
    }
    const gear = document.querySelector('.settings-link');
    if (gear) {
      const on = hash === '#/settings';
      gear.classList.toggle('active', on);
      if (on) gear.setAttribute('aria-current', 'page'); else gear.removeAttribute('aria-current');
    }
    if (!/^#\/welcome(\/|$)/.test(hash)) store.set('lastRoute', hash); // приветствие — не прогресс
    document.title = title;
    content.scrollTop = 0;
    focusContentIfAsked(content);
  }

  function initShortcuts() {
    document.addEventListener('keydown', (e) => {
      // На Mac Ctrl+K — системное сочетание редактирования текста, поэтому только ⌘.
      const mod = App.util.isMac ? e.metaKey : e.ctrlKey;
      if (!mod || e.altKey || e.shiftKey) return;
      const k = e.key.toLowerCase();
      if (k === 'k' || k === 'л') { e.preventDefault(); App.sidebar.focusSearch(); }
      // Печать: в браузере и на Mac это делает система, в оболочке Tauri (WebKitGTK) — сами.
      else if ((k === 'p' || k === 'з') && App.util.tauriInvoke && App.util.tauriInvoke()) { e.preventDefault(); if (!e.repeat) App.files.print(); }
    });
  }

  function boot() {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.app) {
      document.documentElement.classList.add('native-mac');
    }
    // Переводы контента (накладки data/<lang>/) — до первой отрисовки; статичные надписи index.html — data-i18n.
    App.i18n.applyContent();
    App.i18n.apply(document);
    if (App.theme && App.theme.init) App.theme.init();
    if (App.personalize) App.personalize.apply();
    App.sidebar.init(document.getElementById('sidebar'));
    if (App.theme && App.theme.init) App.theme.init(); // повторно: отметить кнопки темы в панели
    App.layout.init();
    initShortcuts();
    window.addEventListener('hashchange', route);
    // Миграция xl.onboarding — до первого route(): иначе lastRoute первого запуска сойдёт за «есть прогресс».
    if (App.onboarding) {
      App.onboarding.migrate();
      // Первый запуск — сразу записать умолчания: иначе уход из приветствия через боковую панель сойдёт за «есть прогресс».
      if (App.util.store.get('onboarding', null) == null) App.onboarding.save({});
    }
    const welcome = !!(App.onboarding && App.onboarding.needsWelcome());
    if (welcome && (!location.hash || location.hash === '#/' || location.hash === '#')) {
      try { history.replaceState(null, '', '#/welcome'); } catch (e) { location.hash = '#/welcome'; }
    } else if (!location.hash) {
      const last = App.util.store.get('lastRoute', null);
      if (typeof last === 'string' && /^#\/[^\s]*$/.test(last) && last !== '#/') {
        try { history.replaceState(null, '', last); } catch (e) { /* неверный адрес — остаёмся на главной */ }
      }
    }
    route();
    App.util.bus.on('progress', () => App.sidebar.updateBadges());
    App.util.bus.on('onboarding', () => App.sidebar.updateBadges()); // метки «можно пропустить» в дереве курса
    App.sidebar.updateBadges();
    document.body.classList.add('ready');
  }

  App.route = route;
  document.addEventListener('DOMContentLoaded', boot);
})();
