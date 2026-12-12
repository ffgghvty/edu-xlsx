/* Страницы: статья справочника (#/e/<id>) и урок курса (#/l/<id>). Все значения — через textContent / richtext (экранирует). */
(function () {
  const { el } = App.util;
  const textCls = (title) => (/^[А-Яа-яЁё]/.test(title) ? ' is-text' : '');
  const KINDS = ['function', 'feature', 'ui', 'error', 'shortcut', 'concept'];

  function section(title, body, cls) {
    return el('section', { class: 'doc-section ' + (cls || '') }, [el('h2', null, title)].concat(body));
  }
  const prose = (text) => el('div', { class: 'prose', html: App.richtext.block(text) });

  function copyButton(text) {
    const btn = el('button', { class: 'btn btn-ghost btn-sm', type: 'button', title: App.t('entry.copyTitle') }, App.t('entry.copy'));
    btn.addEventListener('click', async () => {
      const ok = await App.util.copy(text);
      btn.textContent = App.t(ok ? 'entry.copied' : 'entry.copyFailed');
      setTimeout(() => { btn.textContent = App.t('entry.copy'); }, 1400);
    });
    return btn;
  }
  function codeBlock(code, actions) {
    return el('div', { class: 'code-block' }, [
      el('pre', null, el('code', null, code)),
      actions ? el('div', { class: 'code-actions' }, actions) : null
    ]);
  }

  /* Мини-таблица данных примера: массив строк → table (textContent). */
  function sheetTable(rows) {
    if (!Array.isArray(rows) || !rows.length) return null;
    const cols = Math.max(...rows.map((r) => (Array.isArray(r) ? r.length : 0)), 1);
    const head = el('tr', null, [el('th', { scope: 'col', 'aria-label': App.t('entry.rowAria') }, '')].concat(Array.from({ length: cols }, (_, i) => el('th', { scope: 'col' }, String.fromCharCode(65 + i)))));
    const body = rows.map((r, i) => el('tr', null, [el('th', { scope: 'row' }, String(i + 1))].concat(
      Array.from({ length: cols }, (_, j) => el('td', null, r && r[j] != null ? String(r[j]) : '')))));
    return el('table', { class: 'ex-sheet' }, [el('thead', null, head), el('tbody', null, body)]);
  }

  function example(ex) {
    const actions = [copyButton(ex.formula)];
    // Кнопка «Попробовать» — если функция есть в движке и мини-лист подключён (этап 3).
    if (ex.try && App.views.tryFormula) actions.unshift(el('button', { class: 'btn btn-sm', type: 'button', onclick: () => App.views.tryFormula(ex) }, App.t('entry.try')));
    return el('div', { class: 'example' }, [
      ex.title ? el('h3', null, ex.title) : null,
      sheetTable(ex.sheet),
      codeBlock(ex.formula, actions),
      ex.result != null ? el('p', { class: 'example-result' }, [el('strong', null, App.t('entry.result')), el('code', null, String(ex.result))]) : null,
      ex.explain ? el('p', { class: 'example-explain', html: App.richtext.inline(ex.explain) }) : null
    ]);
  }

  /* Сочетания клавиш: Mac и Windows рядом, выбранная система — первой. */
  function keysBlock(keys) {
    const rows = [['mac', 'Mac'], ['win', 'Windows']];
    if (App.util.platform() === 'win') rows.reverse();
    return el('dl', { class: 'hotkeys' }, rows.filter(([k]) => keys[k]).flatMap(([k, t]) => [el('dt', null, el('kbd', null, keys[k])), el('dd', null, t)]));
  }

  function chips(ids, get, href, label) {
    const items = ids.map(get).filter(Boolean);
    return items.length ? items.map((r) => el('a', { class: 'chip' + textCls(label(r)), href: href(r), title: r.summary || r.goal || null }, label(r))) : [];
  }

  /* Пометка «ещё не переведено» (этап 16): контент на выбранном языке отсутствует — показан русский. */
  function untranslatedNote(item) {
    return App.i18n && App.i18n.isUntranslated(item)
      ? el('p', { class: 'muted untranslated-note', role: 'note' }, App.t('i18n.untranslated')) : null;
  }

  function renderEntry(container, entry) {
    const ref = App.reference;
    const cat = ref.getCategory(entry.category);
    const all = ref.categories().flatMap((c) => c.entries);
    const gi = all.indexOf(entry);
    const prev = all[gi - 1], next = all[gi + 1];
    const parts = [];

    parts.push(el('div', { class: 'breadcrumb' }, [
      el('a', { href: '#/ref' }, App.t('viewsB.common.reference')), el('span', { class: 'sep' }, '›'),
      el('span', null, cat ? cat.title : ''), el('span', { class: 'sep' }, '›'),
      el('span', { class: 'muted' }, cat ? App.t('viewsB.common.of', { i: cat.entries.indexOf(entry) + 1, total: cat.entries.length }) : '')
    ]));
    if (untranslatedNote(entry)) parts.push(untranslatedNote(entry));
    parts.push(el('header', { class: 'doc-header' }, [
      el('div', { class: 'doc-title-row' }, [
        el('h1', { class: 'doc-title' + textCls(entry.title) }, entry.title),
        App.reference.localName(entry) ? el('span', { class: 'fn-ru' }, App.reference.localName(entry)) : null,
        el('span', { class: 'level level-basic', title: App.t('entry.typeTitle') }, App.t(KINDS.includes(entry.kind) ? 'entry.kind.' + entry.kind : 'entry.kind.article')),
        entry.since ? el('span', { class: 'level', title: App.t('entry.sinceTitle') }, entry.since) : null,
        App.views.bookmarkButton(entry.id),
        entry.platform ? el('span', { class: 'level level-advanced', title: App.t('viewsB.common.platformTitle') }, entry.platform === 'windows' ? App.t('viewsB.common.onlyWindows') : String(entry.platform)) : null
      ]),
      el('p', { class: 'doc-summary', html: App.richtext.inline(entry.summary || '') })
    ]));

    if (entry.syntax) parts.push(section(App.t('entry.syntax'), [codeBlock(entry.syntax, [copyButton(entry.syntax)])]));
    if (entry.keys) parts.push(section(App.t('entry.keys'), [keysBlock(entry.keys)]));
    if (entry.description) parts.push(section(App.t('entry.description'), [prose(entry.description)]));
    if (entry.args && entry.args.length) {
      parts.push(section(App.t('entry.args'), [el('dl', { class: 'params' }, entry.args.flatMap((a) => [
        el('dt', null, el('code', null, a.name)), el('dd', { html: App.richtext.inline(a.desc || '') })
      ]))]));
    }
    if (entry.returns) parts.push(section(App.t('entry.returns'), [prose(entry.returns)]));
    if (entry.examples && entry.examples.length) parts.push(section(App.t('entry.examples'), entry.examples.map(example)));
    if (entry.notes && entry.notes.length) {
      parts.push(el('aside', { class: 'callout callout-tip' }, [
        el('div', { class: 'callout-title' }, App.t('entry.notes')),
        el('ul', null, entry.notes.map((n) => el('li', { html: App.richtext.inline(n) })))
      ]));
    }
    const rel = chips(entry.related || [], (id) => ref.get(id), (r) => '#/e/' + r.id, (r) => r.title);
    if (rel.length) parts.push(section(App.t('entry.related'), [el('div', { class: 'chips' }, rel)]));

    parts.push(el('nav', { class: 'pager', 'aria-label': App.t('entry.pagerAria') }, [
      prev ? el('a', { class: 'pager-link prev', href: '#/e/' + prev.id }, [el('span', { class: 'pager-dir' }, App.t('viewsB.common.back')), el('span', { class: textCls(prev.title).trim() || null }, prev.title)]) : el('span'),
      next ? el('a', { class: 'pager-link next', href: '#/e/' + next.id }, [el('span', { class: 'pager-dir' }, App.t('viewsB.common.next')), el('span', { class: textCls(next.title).trim() || null }, next.title)]) : el('span')
    ]));

    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc' }, parts));
  }

  function renderLesson(container, lesson) {
    const course = App.course;
    const mod = course.getModule(lesson.module);
    const all = course.all();
    const gi = all.indexOf(lesson);
    const prev = all[gi - 1], next = all[gi + 1];
    const parts = [];

    parts.push(el('div', { class: 'breadcrumb' }, [
      el('a', { href: '#/course' }, App.t('viewsB.common.course')), el('span', { class: 'sep' }, '›'),
      el('span', null, mod ? `${mod.number != null ? mod.number + '. ' : ''}${mod.title}` : ''), el('span', { class: 'sep' }, '›'),
      el('span', { class: 'muted' }, mod ? App.t('viewsB.common.of', { i: mod.lessons.indexOf(lesson) + 1, total: mod.lessons.length }) : '')
    ]));
    if (untranslatedNote(lesson)) parts.push(untranslatedNote(lesson));
    parts.push(el('header', { class: 'doc-header' }, [
      el('div', { class: 'doc-title-row' }, [
        el('h1', { class: 'doc-title is-text' }, lesson.title),
        lesson.minutes ? el('span', { class: 'level level-basic', title: App.t('entry.lessonTime') }, App.t('entry.minutes', { n: lesson.minutes })) : null,
        lesson.platform === 'windows' ? el('span', { class: 'level level-advanced', title: App.t('viewsB.common.platformTitle') }, App.t('viewsB.common.onlyWindows')) : null,
        lesson.uiCheck ? el('span', { class: 'level', title: App.t('entry.uiCheckTitle') }, App.t('entry.uiCheck')) : null,
        App.views.bookmarkButton(lesson.id)
      ]),
      lesson.goal ? el('p', { class: 'doc-summary', html: App.richtext.inline(lesson.goal) }) : null
    ]));
    if (lesson.body) parts.push(section(App.t('entry.lesson'), [prose(lesson.body)]));
    if (lesson.steps && lesson.steps.length) {
      parts.push(section(App.t('entry.steps'), [el('ol', { class: 'steps' }, lesson.steps.map((s) => el('li', { html: App.richtext.inline(s) })))]));
    }
    const tasks = chips(lesson.practice || [], (id) => App.tasks.get(id), (t) => '#/practice/' + t.id, (t) => t.title);
    if (tasks.length) parts.push(section(App.t('entry.practice'), [el('div', { class: 'chips' }, tasks)]));

    const done = App.progress.isViewed(lesson.id);
    const toggle = el('button', {
      class: done ? 'btn btn-ghost' : 'btn btn-primary', type: 'button',
      onclick: () => { if (App.progress.isViewed(lesson.id)) App.progress.unmarkViewed(lesson.id); else App.progress.markViewed(lesson.id); renderLesson(container, lesson); const b = container.querySelector('.lesson-done'); if (b) b.focus(); }
    }, App.t(done ? 'entry.unmarkDone' : 'entry.markDone'));
    toggle.classList.add('lesson-done');
    parts.push(el('div', { class: 'hero-actions' }, toggle));

    parts.push(el('nav', { class: 'pager', 'aria-label': App.t('entry.lessonPagerAria') }, [
      prev ? el('a', { class: 'pager-link prev', href: '#/l/' + prev.id }, [el('span', { class: 'pager-dir' }, App.t('viewsB.common.back')), el('span', { class: 'is-text' }, prev.title)]) : el('span'),
      next ? el('a', { class: 'pager-link next', href: '#/l/' + next.id }, [el('span', { class: 'pager-dir' }, App.t('viewsB.common.next')), el('span', { class: 'is-text' }, next.title)]) : el('span')
    ]));

    container.innerHTML = '';
    container.appendChild(el('div', { class: 'doc' }, parts));
  }

  App.views = App.views || {};
  App.views.entry = { render: renderEntry, renderLesson, untranslatedNote };
})();
