/* Общие утилиты. Всё приложение живёт в глобальном пространстве имён App. */
(function () {
  const App = (window.App = window.App || {});

  /* Оболочка Tauri (Windows и Linux, этап 25, desktop/src-tauri): window.__TAURI__.core.invoke(команда, аргументы)
     → Promise. null — не внутри Tauri. Команды: save_state, save_state_and_close, save_file, open_file, set_theme. */
  function tauriInvoke() {
    const t = window.__TAURI__;
    return t && t.core && typeof t.core.invoke === 'function' ? t.core.invoke.bind(t.core) : null;
  }

  App.util = {
    tauriInvoke,

    escapeHtml(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },

    /* Создание элемента: el('div', { class: 'x', onclick: fn }, [детиИлиТекст]) */
    el(tag, attrs, children) {
      const node = document.createElement(tag);
      if (attrs) {
        for (const [k, v] of Object.entries(attrs)) {
          if (v == null || v === false) continue;
          if (k === 'class') node.className = v;
          else if (k === 'html') node.innerHTML = v;
          else if (k === 'text') node.textContent = v;
          else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
          else node.setAttribute(k, v === true ? '' : v);
        }
      }
      (Array.isArray(children) ? children : children != null ? [children] : []).forEach((c) => {
        if (c == null || c === false) return;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
      return node;
    },

    /*
     * Хранилище настроек и прогресса.
     * Пишет в localStorage и — внутри macOS-приложения — дублирует всё в файл
     * ~/Library/Application Support/edu-xlsx Trainer/state.json (надёжнее, чем память WebKit);
     * в оболочке Tauri (Windows/Linux) — в state.json папки данных приложения (команда save_state).
     * При запуске нативная часть кладёт сохранённое состояние в window.__NATIVE_STATE__.
     *
     * В состоянии хранится метка __rev (время последнего сохранения). При загрузке
     * берётся целиком более свежий источник (файл или localStorage), а не смесь по ключам.
     * Прогресс ('progress') пишется в файл сразу, остальное — с задержкой.
     * App.util.store.flush() синхронно отправляет состояние в файл (Swift вызывает при ⌘Q).
     */
    store: (function () {
      const PREFIX = 'xl.';
      const REV = '__rev';
      const CORRUPT = '__corrupt.';
      const IMMEDIATE = { progress: true };
      const DEBOUNCE_MS = 400;

      let nativeRaw = window.__NATIVE_STATE__;
      if (typeof nativeRaw === 'string') { try { nativeRaw = JSON.parse(nativeRaw); } catch (e) { nativeRaw = null; } }
      const native = (nativeRaw && typeof nativeRaw === 'object' && !Array.isArray(nativeRaw)) ? nativeRaw : {};

      const local = {};
      let localOk = true;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(PREFIX)) {
            const name = k.slice(PREFIX.length);
            if (name.startsWith(CORRUPT)) continue; // сохранённые копии битых значений не загружаем
            const raw = localStorage.getItem(k);
            try { local[name] = JSON.parse(raw); }
            catch (e) {
              // Битый JSON не выбрасываем молча: копия в xl.__corrupt.<ключ>, чтобы прогресс можно было восстановить вручную.
              try { localStorage.setItem(PREFIX + CORRUPT + name, raw); } catch (e2) { /* ignore */ }
            }
          }
        }
      } catch (e) { localOk = false; /* localStorage недоступен — работаем из памяти */ }

      const revOf = (o) => (typeof o[REV] === 'number' && isFinite(o[REV]) ? o[REV] : null);
      const rn = revOf(native), rl = revOf(local);
      let state, source;
      if (rn == null && rl == null) {
        // Старый формат без меток: как раньше — файл важнее, localStorage дополняет.
        state = Object.assign({}, local, native);
        source = 'merge';
      } else if (rl == null || (rn != null && rn >= rl)) {
        state = Object.assign({}, native); source = 'native';
      } else {
        state = Object.assign({}, local); source = 'local';
      }

      /*
       * ЕДИНАЯ ТОЧКА МИГРАЦИИ И ПРОВЕРКИ состояния (BACKLOG, этап 4).
       * __v — версия формата хранилища. При загрузке выполняются шаги MIGRATIONS[v] для всех
       * версий от сохранённой до STATE_VERSION, затем — проверка типов известных ключей:
       * испорченное значение удаляется (приложение берёт значение по умолчанию), а не роняет интерфейс.
       * Неизвестные ключи не трогаем. Содержимое 'practice' проверяет progress.js (там своя версия v).
       */
      const VER = '__v';
      const STATE_VERSION = 1;
      /* MIGRATIONS[n] переводит состояние из версии n−1 в n. Пока пусто: формат только родился (версия 1).
         Чтобы сменить формат: STATE_VERSION + 1 и шаг сюда (id и ключи xl.* не переименовываем). */
      const MIGRATIONS = {};
      const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
      const isStr = (v) => typeof v === 'string';
      const isBool = (v) => typeof v === 'boolean';
      /* Валидатор возвращает исправленное значение или undefined (значение испорчено → удалить). */
      const ok = (test) => (v) => (test(v) ? v : undefined);
      const num = (v) => {
        const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
        return typeof n === 'number' && isFinite(n) ? n : undefined;
      };
      /* Чистый лист: плохие ячейки отбрасываются, а не весь лист; v > 1 (из будущего) не трогаем. */
      const sandboxCheck = (v) => {
        if (!isObj(v)) return undefined;
        if (typeof v.v === 'number' && v.v > 1) return v;
        if (!isObj(v.cells)) return undefined;
        const cells = {};
        let same = true;
        Object.keys(v.cells).forEach((k) => {
          if (/^[A-Z]{1,2}[1-9]\d*$/.test(k) && isStr(v.cells[k])) cells[k] = v.cells[k]; else same = false;
        });
        return same && v.v === 1 ? v : { v: 1, cells };
      };
      const SCHEMA = {
        theme: ok((v) => v === 'auto' || v === 'light' || v === 'dark'),
        collapsed: (v) => (Array.isArray(v) ? v.filter(isStr) : undefined),
        sidebarCollapsed: ok(isBool),
        lastRoute: ok((v) => isStr(v) && /^#\/[^\s]*$/.test(v)),
        settings: ok(isObj),   // { platform: 'mac'|'win', personalize: {...} } — см. App.util.settings
        progress: ok(isObj),   // подробную проверку делает practice/progress.js (там своя версия v)
        notes: ok(isObj),      // id → текст заметки
        drafts: ok(isObj),     // id задания → черновик формулы
        sandbox: sandboxCheck  // «Чистый лист»: { v: 1, cells: { A1: 'ввод', … } }
      };
      const validatorFor = (key) => SCHEMA[key] || null;
      /* Мигрировать и проверить объект состояния на месте. Возвращает true, если что-то поменялось. */
      function normalize(st) {
        let changed = false;
        const from = typeof st[VER] === 'number' && isFinite(st[VER]) ? st[VER] : 0;
        for (let v = from + 1; v <= STATE_VERSION; v++) {
          try { if (MIGRATIONS[v]) MIGRATIONS[v](st); } catch (e) { /* шаг не должен ронять запуск */ }
          changed = true;
        }
        if (st[VER] !== Math.max(from, STATE_VERSION)) { st[VER] = Math.max(from, STATE_VERSION); changed = true; }
        Object.keys(st).forEach((k) => {
          if (k === REV || k === VER) return;
          const check = validatorFor(k);
          if (!check) return;
          const fixed = st[k] === null || st[k] === undefined ? undefined : check(st[k]);
          if (fixed === undefined) { delete st[k]; changed = true; }
          else if (fixed !== st[k]) { st[k] = fixed; changed = true; }
        });
        if (st[REV] !== undefined && !(typeof st[REV] === 'number' && isFinite(st[REV]))) { delete st[REV]; changed = true; }
        return changed;
      }
      const normalized = normalize(state);

      function writeLocal(key, value) {
        if (!localOk) return;
        try {
          if (value === null || value === undefined) localStorage.removeItem(PREFIX + key);
          else localStorage.setItem(PREFIX + key, JSON.stringify(value));
        } catch (e) { /* ignore */ }
      }
      /* Привести localStorage в точное соответствие с выбранным состоянием. */
      function syncLocal() {
        if (!localOk) return;
        try {
          const drop = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith(PREFIX) && !k.startsWith(PREFIX + CORRUPT) && !(k.slice(PREFIX.length) in state)) drop.push(k);
          }
          drop.forEach((k) => localStorage.removeItem(k));
          Object.keys(state).forEach((k) => writeLocal(k, state[k]));
        } catch (e) { /* ignore */ }
      }
      if (source !== 'local' || normalized) syncLocal();

      let timer = null;
      function postNative() {
        try {
          const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.app;
          if (h) { h.postMessage({ op: 'saveState', json: JSON.stringify(state) }); return true; }
          const inv = tauriInvoke();
          if (inv) { Promise.resolve(inv('save_state', { json: JSON.stringify(state) })).catch(() => {}); return true; }
        } catch (e) { /* ignore */ }
        return false;
      }
      function flush() {
        if (timer) { clearTimeout(timer); timer = null; }
        postNative();
        return true;
      }
      function bumpRev() {
        const now = Date.now();
        const prev = revOf(state) || 0;
        state[REV] = now > prev ? now : prev + 1;
        writeLocal(REV, state[REV]);
      }
      window.addEventListener('beforeunload', () => { if (timer) flush(); });
      window.addEventListener('pagehide', () => { if (timer) flush(); });

      return {
        get(key, fallback) {
          return key in state && state[key] !== undefined ? state[key] : fallback;
        },
        set(key, value) {
          if (value === null || value === undefined) delete state[key]; else state[key] = value;
          writeLocal(key, value);
          bumpRev();
          if (IMMEDIATE[key]) flush();
          else if (!timer) timer = setTimeout(() => { timer = null; postNative(); }, DEBOUNCE_MS);
        },
        flush,
        /* Текущее состояние строкой JSON (Swift может сохранить его прямо из результата evaluateJavaScript). */
        snapshot() { return JSON.stringify(state); },
        keys() { return Object.keys(state).filter((k) => k !== REV && k !== VER); },
        _migrations: MIGRATIONS,
        /* Версия формата хранилища (см. normalize) — для тестов и отладки. */
        get version() { return state[VER]; },
        _normalize: normalize,
        /* Откуда взято состояние при запуске: 'native' | 'local' | 'merge' (для отладки и тестов). */
        get source() { return source; }
      };
    })(),

    isMac: /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),

    /* Настройки — один объект в ключе xl.settings: settings.get('platform', 'mac'), settings.set('platform', 'win'). */
    settings: {
      get(key, fallback) {
        const o = App.util.store.get('settings', null);
        return o && Object.prototype.hasOwnProperty.call(o, key) && o[key] !== undefined ? o[key] : fallback;
      },
      set(key, value) {
        const o = Object.assign({}, App.util.store.get('settings', null) || {});
        if (value === null || value === undefined) delete o[key]; else o[key] = value;
        App.util.store.set('settings', o);
      }
    },

    /* Система, для которой показываем горячие клавиши и пути интерфейса: 'mac' | 'win'. По умолчанию — как у браузера. */
    platform() {
      const p = App.util.settings.get('platform', null);
      return p === 'mac' || p === 'win' ? p : (App.util.isMac ? 'mac' : 'win');
    },

    /* Подпись сочетания клавиш: mod('↵') → «⌘↵» на Mac, «Ctrl+↵» в остальных системах. */
    mod(key) { return App.util.isMac ? '⌘' + key : 'Ctrl+' + key; },

    async copy(text) {
      try { await navigator.clipboard.writeText(text); return true; }
      catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e2) { /* ignore */ }
        ta.remove();
        return ok;
      }
    },

    /* Простой шина событий для связи модулей. */
    bus: (function () {
      const handlers = {};
      return {
        on(evt, fn) { (handlers[evt] = handlers[evt] || []).push(fn); },
        emit(evt, data) { (handlers[evt] || []).forEach((fn) => fn(data)); }
      };
    })()
  };
})();
