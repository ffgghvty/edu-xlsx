/* Страница «Настройки»: система (Mac / Windows), тема, оформление текста, горячие клавиши, сброс прогресса, «О программе». */
(function () {
  const { el, mod } = App.util;

  /* Группа радиокнопок-сегментов: Tab — в группу, ←/→ — выбор. */
  function segment(label, items, current, onPick) {
    const buttons = items.map(([id, title]) => el('button', {
      type: 'button', role: 'radio', class: 'seg-btn', 'data-value': id,
      'aria-checked': String(id === current), tabindex: id === current ? '0' : '-1',
      onclick: () => pick(id)
    }, title));
    const seg = el('div', { class: 'dialect-seg', role: 'radiogroup', 'aria-label': label }, buttons);
    function pick(id) {
      buttons.forEach((b) => {
        const on = b.getAttribute('data-value') === id;
        b.setAttribute('aria-checked', String(on));
        b.classList.toggle('active', on);
        b.tabIndex = on ? 0 : -1;
      });
      onPick(id);
    }
    buttons.forEach((b) => b.classList.toggle('active', b.getAttribute('aria-checked') === 'true'));
    seg.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      let i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key in keys) i = (i + keys[e.key] + buttons.length) % buttons.length;
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = buttons.length - 1;
      else return;
      e.preventDefault();
      pick(buttons[i].getAttribute('data-value'));
      buttons[i].focus();
    });
    return seg;
  }

  function row(title, hint, control) {
    return el('div', { class: 'settings-row' }, [
      el('div', { class: 'settings-label' }, [el('div', { class: 'settings-title' }, title), hint ? el('div', { class: 'settings-hint' }, hint) : null]),
      el('div', { class: 'settings-control' }, control)
    ]);
  }

  function resetBlock() {
    const box = el('div', { class: 'settings-reset' });
    const status = el('p', { class: 'settings-status', role: 'status' });
    function idle(focus) {
      box.innerHTML = '';
      const btn = el('button', { type: 'button', class: 'btn btn-ghost btn-danger', onclick: ask }, App.t('settings.reset.title'));
      box.appendChild(btn);
      if (focus) btn.focus();
    }
    function ask() {
      status.textContent = '';
      box.innerHTML = '';
      const yes = el('button', { type: 'button', class: 'btn btn-danger-solid', onclick: () => {
        App.progress.reset();
        idle(true);
        status.textContent = App.t('settings.reset.done');
      } }, App.t('settings.reset.yes'));
      const no = el('button', { type: 'button', class: 'btn btn-ghost', onclick: () => idle(true) }, App.t('viewsA.common.cancel'));
      box.appendChild(el('div', { class: 'confirm-box', role: 'group', 'aria-label': App.t('settings.reset.aria') }, [
        el('p', { class: 'confirm-text' }, App.t('settings.reset.confirm')),
        el('div', { class: 'confirm-actions' }, [yes, no])
      ]));
      no.focus();
    }
    idle(false);
    return el('div', null, [box, status]);
  }

  function examsResetBlock() {
    const box = el('div', { class: 'settings-reset' });
    const status = el('p', { class: 'settings-status', role: 'status' });
    function idle(focus) {
      box.innerHTML = '';
      const n = App.progress.exams().length;
      const btn = el('button', { type: 'button', class: 'btn btn-ghost btn-danger', id: 'exams-reset', disabled: n ? null : true, onclick: ask }, App.t('settings.exams.title'));
      box.appendChild(btn);
      if (focus) btn.focus();
    }
    function ask() {
      status.textContent = '';
      box.innerHTML = '';
      const yes = el('button', { type: 'button', class: 'btn btn-danger-solid', onclick: () => { App.progress.clearExams(); idle(true); status.textContent = App.t('settings.exams.done'); } }, App.t('settings.exams.yes'));
      const no = el('button', { type: 'button', class: 'btn btn-ghost', onclick: () => idle(true) }, App.t('viewsA.common.cancel'));
      box.appendChild(el('div', { class: 'confirm-box', role: 'group', 'aria-label': App.t('settings.exams.aria') }, [
        el('p', { class: 'confirm-text' }, App.t('settings.exams.confirm', { n: App.progress.exams().length })),
        el('div', { class: 'confirm-actions' }, [yes, no])
      ]));
      no.focus();
    }
    idle(false);
    return el('div', null, [box, status]);
  }

  /* Экспорт и импорт прогресса: файл JSON; импорт — предпросмотр (dryRun), затем «Объединить» или «Заменить» с подтверждением. */
  function transferBlock() {
    const P = App.progress;
    const status = el('p', { class: 'settings-status', role: 'status', 'aria-live': 'polite' });
    const importBox = el('div', { class: 'import-box' });
    const say = (text, bad) => { status.textContent = text; status.className = 'settings-status' + (bad ? ' is-error' : ''); };

    async function doExport() {
      say('');
      const res = await App.files.saveText(P.exportFileName(), P.exportState());
      if (res.cancelled) say(App.t('settings.transfer.saveCancelled'));
      else if (res.ok && res.copied) say(res.message || App.t('settings.transfer.copied'));
      else if (res.ok) say(res.path ? App.t('settings.transfer.savedPath', { path: res.path }) : App.t('settings.transfer.savedDownloads'));
      else say(App.t('settings.transfer.saveFail', { error: res.error || App.t('viewsA.common.unknownError') }), true);
    }

    async function doImport() {
      say(''); importBox.textContent = '';
      const file = await App.files.openText();
      if (file.cancelled) return;
      if (!file.ok) return say(App.t('settings.transfer.openFail', { error: file.error || App.t('viewsA.common.unknownError') }), true);
      const preview = P.importState(file.text, { mode: 'merge', dryRun: true });
      if (!preview.ok) return say(App.t('settings.transfer.badFile', { error: preview.error }), true);
      const apply = (mode) => {
        const r = P.importState(file.text, { mode });
        importBox.textContent = '';
        if (r.ok && mode === 'replace') { if (App.theme) App.theme.init(); if (App.personalize) App.personalize.apply(); App.route(); const st = document.querySelector('.settings-status'); if (st) st.textContent = App.t('settings.transfer.done', { text: r.summary.text }); return; }
        if (r.ok) say(App.t('settings.transfer.done', { text: r.summary.text })); else say(App.t('settings.transfer.importFail', { error: r.error }), true);
        const b = document.getElementById('import-btn'); if (b) b.focus();
      };
      const cancel = () => { importBox.textContent = ''; say(App.t('settings.transfer.importCancelled')); const b = document.getElementById('import-btn'); if (b) b.focus(); };
      const confirmReplace = () => {
        importBox.textContent = '';
        const yes = el('button', { type: 'button', class: 'btn btn-danger-solid', onclick: () => apply('replace') }, App.t('settings.transfer.yesReplace'));
        const no = el('button', { type: 'button', class: 'btn btn-ghost', onclick: cancel }, App.t('viewsA.common.cancel'));
        importBox.appendChild(el('div', { class: 'confirm-box', role: 'group', 'aria-label': App.t('settings.transfer.replaceAria') }, [
          el('p', { class: 'confirm-text' }, App.t('settings.transfer.replaceConfirm', { name: file.name || App.t('settings.transfer.fileDefault') })),
          el('div', { class: 'confirm-actions' }, [yes, no])
        ]));
        no.focus();
      };
      const merge = el('button', { type: 'button', class: 'btn btn-primary', onclick: () => apply('merge') }, App.t('settings.transfer.merge'));
      importBox.appendChild(el('div', { class: 'import-preview', role: 'group', 'aria-label': App.t('settings.transfer.importAria') }, [
        el('p', null, App.t('settings.transfer.preview', { name: file.name || App.t('settings.transfer.fileDefault'), text: preview.summary.text })),
        el('div', { class: 'confirm-actions' }, [
          merge,
          el('button', { type: 'button', class: 'btn btn-ghost btn-danger', onclick: confirmReplace }, App.t('settings.transfer.replace')),
          el('button', { type: 'button', class: 'btn btn-ghost', onclick: cancel }, App.t('viewsA.common.cancel'))
        ])
      ]));
      merge.focus();
    }

    return el('div', { class: 'transfer' }, [
      el('div', { class: 'transfer-actions' }, [
        el('button', { type: 'button', class: 'btn btn-ghost', id: 'export-btn', onclick: doExport }, App.t('settings.transfer.export')),
        el('button', { type: 'button', class: 'btn btn-ghost', id: 'import-btn', onclick: doImport }, App.t('settings.transfer.import'))
      ]),
      importBox, status
    ]);
  }

  function personalizeSection() {
    const P = App.personalize;
    const cur = P.get();
    const seg = (label, field, def) => segment(label, P.PRESETS[field].map(([i, t]) => [String(i), t]), String(cur[field] === undefined ? def : cur[field]),
      (v) => P.set({ [field]: typeof P.PRESETS[field][0][0] === 'number' ? Number(v) : v }));
    /* Акцент: у кнопки цветная точка (цвет — светлой темы) и название; цвет не единственный признак. */
    const accentSeg = segment(App.t('settings.accent.title'), P.PRESETS.accent.map(([i, t]) => {
      const dot = el('span', { class: 'sw-dot', 'aria-hidden': 'true' });
      dot.style.background = i === 'green' ? '#217346' : P.PALETTE.accent[i].light['--accent'];
      return [i, [dot, t]];
    }), cur.accent || 'green', (v) => P.set({ accent: v }));
    accentSeg.classList.add('seg-wrap');
    const bgSeg = seg(App.t('settings.bg.title'), 'bg', 'default');
    bgSeg.classList.add('seg-wrap');
    return el('section', { class: 'doc-section', id: 'personalize' }, [
      el('h2', null, App.t('settings.look')),
      row(App.t('settings.accent.title'), App.t('settings.accent.hint'), accentSeg),
      row(App.t('settings.bg.title'), App.t('settings.bg.hint'), bgSeg),
      row(App.t('settings.size.title'), App.t('settings.size.hint'), seg(App.t('settings.size.title'), 'size', 100)),
      row(App.t('settings.font.title'), App.t('settings.font.hint'), seg(App.t('settings.font.title'), 'font', 'system')),
      row(App.t('settings.codeSize.title'), App.t('settings.codeSize.hint'), seg(App.t('settings.codeSize.aria'), 'codeSize', 13)),
      el('div', { class: 'pz-reset' }, el('button', { type: 'button', class: 'btn btn-ghost', id: 'pz-reset', onclick: () => { P.reset(); render(document.getElementById('content')); const b = document.getElementById('pz-reset'); if (b) b.focus(); } }, App.t('settings.lookReset')))
    ]);
  }

  /* Блок «Язык» (этап 16, зона P1): подписи языков — на своих языках; выбор сохраняется и перезагружает страницу. */
  function languageBlock() {
    const I = App.i18n;
    const seg = segment(App.t('settings.lang.aria'), I.langs.map((l) => [l, I.LABELS[l]]), I.lang(), (l) => I.setLang(l));
    seg.id = 'settings-lang-seg';
    seg.querySelectorAll('[data-value]').forEach((b) => b.setAttribute('lang', b.getAttribute('data-value')));
    return row(App.t('settings.lang.title'), App.t('settings.lang.hint'), seg);
  }

  /* Блок «Приветствие и тест» (этап 17): показ приветствия при запуске и повторный тест уровня. */
  function onboardingSection() {
    if (!App.onboarding) return null;
    const cb = el('input', { type: 'checkbox', id: 'settings-show-welcome', class: 'settings-show-welcome' });
    cb.checked = App.onboarding.needsWelcome();
    cb.addEventListener('change', () => App.onboarding.save(cb.checked ? { showWelcome: true } : { showWelcome: false, done: true }));
    const show = el('label', { class: 'task-option', for: 'settings-show-welcome' }, [cb, el('span', null, App.t('onb.settings.show'))]);
    return el('section', { class: 'doc-section', id: 'onboarding' }, [
      el('h2', null, App.t('onb.settings.title')),
      row(App.t('onb.settings.show'), App.t('onb.settings.showHint'), show),
      row(App.t('onb.settings.retake'), App.t('onb.settings.retakeHint'),
        el('a', { class: 'btn btn-ghost settings-retake', href: '#/welcome/test' }, App.t('onb.settings.retakeBtn'))),
      row(App.t('onb.tips.title'), App.t('onb.settings.tipsHint'),
        el('a', { class: 'btn btn-ghost settings-tips', href: '#/welcome/tips' }, App.t('onb.tips.open')))
    ]);
  }

  /* Блок «О программе»: название, версия, лицензии, офлайн, отказ от гарантий, «не связано с Microsoft». */
  function aboutSection() {
    return el('section', { class: 'doc-section about', id: 'about', 'aria-labelledby': 'about-title' }, [
      el('h2', { id: 'about-title' }, App.t('about.title')),
      el('p', { class: 'about-name' }, [el('strong', null, App.NAME || 'edu.xlsx'), ' · ', App.t('about.version', { v: App.version })]),
      el('p', null, App.t('about.what')),
      el('p', null, App.t('about.offline')),
      el('h3', null, App.t('about.license.title')),
      el('ul', { class: 'about-list' }, [
        el('li', null, App.t('about.license.code')),
        el('li', null, App.t('about.license.content'))
      ]),
      el('p', { class: 'settings-hint' }, App.t('about.license.files')),
      el('p', { class: 'settings-hint' }, App.t('about.disclaimer')),
      el('p', { class: 'settings-hint' }, App.t('about.trademark'))
    ]);
  }

  function render(container) {
    const keys = [
      [mod('K'), App.t('settings.hk.search')],
      [mod('B'), App.t('settings.hk.sidebar')],
      [mod('P'), App.t('settings.hk.print')],
      ['↑ ↓ Enter', App.t('settings.hk.results')],
      ['Esc', App.t('settings.hk.esc')]
    ];
    const themeSeg = App.theme && App.theme.get
      ? segment(App.t('settings.theme'), [['auto', App.t('settings.theme.auto')], ['light', App.t('settings.theme.light')], ['dark', App.t('settings.theme.dark')]], App.theme.get(), (m) => App.theme.set(m))
      : null;
    if (themeSeg) themeSeg.id = 'settings-theme-seg';

    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc settings' }, [
      el('header', { class: 'doc-header' }, [
        el('h1', { class: 'doc-title is-text' }, App.t('settings.title')),
        el('p', { class: 'doc-summary' }, App.t('settings.summary'))
      ]),
      el('section', { class: 'doc-section' }, [
        el('h2', null, App.t('settings.general')),
        App.i18n ? languageBlock() : null,
        row(App.t('settings.system.title'), App.t('settings.system.hint'),
          segment(App.t('settings.system.title'), [['mac', 'Mac'], ['win', 'Windows']], App.util.platform(), (p) => App.util.settings.set('platform', p))),
        themeSeg ? row(App.t('settings.theme'), null, themeSeg) : null
      ]),
      App.personalize ? personalizeSection() : null,
      onboardingSection(),
      el('section', { class: 'doc-section' }, [
        el('h2', null, App.t('settings.hotkeys')),
        el('dl', { class: 'hotkeys' }, keys.flatMap(([k, t]) => [el('dt', null, el('kbd', null, k)), el('dd', null, t)]))
      ]),
      el('section', { class: 'doc-section' }, [
        el('h2', null, App.t('settings.progress')),
        row(App.t('settings.transfer.title'), App.t('settings.transfer.hint'), transferBlock()),
        row(App.t('settings.reset.title'), App.t('settings.reset.hint'), resetBlock()),
        row(App.t('settings.exams.title'), App.t('settings.exams.hint'), examsResetBlock())
      ]),
      aboutSection()
    ]));
  }

  App.util.bus.on('theme:change', (mode) => {
    const seg = document.getElementById('settings-theme-seg');
    if (!seg) return;
    seg.querySelectorAll('[role="radio"]').forEach((b) => {
      const on = b.getAttribute('data-value') === mode;
      b.setAttribute('aria-checked', String(on));
      b.classList.toggle('active', on);
      b.tabIndex = on ? 0 : -1;
    });
  });

  App.views = App.views || {};
  App.views.settings = { render };
})();
