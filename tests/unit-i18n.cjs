// Юнит-тесты языков (app/js/i18n/i18n.js): App.t, подстановки, множественное число, запасной русский,
// выбор языка, накладки контента на фикстуре (накладка EN — только здесь, не в app), имена функций и поиск.
const assert = require('assert');
const { load, run, DATA } = require('./_harness.cjs');
const tests = [];
const test = (n, f) => tests.push([n, f]);
const withData = (keys) => load(DATA.concat(['js/ui/search.js']), keys);

test('по умолчанию русский; неизвестный язык в настройках → ru', () => {
  const { App } = load([]);
  assert.strictEqual(App.i18n.lang(), 'ru');
  assert.strictEqual(App.t('nav.course'), 'Курс');
  const bad = load([], { settings: { lang: 'de' } }).App;
  assert.strictEqual(bad.i18n.lang(), 'ru');
  assert.deepStrictEqual(Array.from(App.i18n.langs), ['ru', 'en', 'pl']);
  assert.strictEqual(App.i18n.LABELS.pl, 'Polski');
});

test('язык из xl.settings.lang; нет ключа в языке → русский; нет нигде → сам ключ и одно предупреждение', () => {
  const { App, ctx } = load([], { settings: { lang: 'en' } });
  assert.strictEqual(App.t('nav.course'), 'Course');
  App.i18n.add('ru', { 'test.onlyRu': 'Только русский' });
  assert.strictEqual(App.t('test.onlyRu'), 'Только русский');
  const warns = [];
  ctx.console = { warn: (m) => warns.push(m), log() {}, error() {} };
  // console внутри i18n.js — глобальный из контекста на момент вызова
  const k1 = App.t('test.nowhere'), k2 = App.t('test.nowhere');
  assert.strictEqual(k1, 'test.nowhere');
  assert.strictEqual(k2, 'test.nowhere');
  assert.ok(warns.length <= 1);
  assert.strictEqual(App.i18n.has('nav.course'), true);
  assert.strictEqual(App.i18n.has('test.onlyRu'), false);
});

test('подстановки {name}; отсутствующий параметр остаётся как есть', () => {
  const { App } = load([]);
  App.i18n.add('ru', { 'test.p': 'Лист {name}, ячейка {ref}' });
  assert.strictEqual(App.t('test.p', { name: 'Data', ref: 'B2' }), 'Лист Data, ячейка B2');
  assert.strictEqual(App.t('test.p', { name: 'Data' }), 'Лист Data, ячейка {ref}');
  assert.strictEqual(App.t('grid.sheet', { name: 'S1' }), 'Лист S1');
});

test('множественное число: ru (1/2/5/21/11), en (1/2), pl (1/2/5/22/25)', () => {
  const ru = load([]).App;
  assert.deepStrictEqual([1, 2, 5, 11, 21, 104].map((n) => ru.t('progress.points', { n })),
    ['1 очко', '2 очка', '5 очков', '11 очков', '21 очко', '104 очка']);
  const en = load([], { settings: { lang: 'en' } }).App;
  assert.deepStrictEqual([1, 2, 0].map((n) => en.t('progress.points', { n })), ['1 point', '2 points', '0 points']);
  const pl = load([], { settings: { lang: 'pl' } }).App;
  assert.deepStrictEqual([1, 2, 5, 22, 25].map((n) => pl.t('progress.points', { n })),
    ['1 punkt', '2 punkty', '5 punktów', '22 punkty', '25 punktów']);
});

test('setLang сохраняет в xl.settings.lang (не трогая прочие настройки); неизвестный язык — отказ', () => {
  const { App, saved } = load([], { settings: { platform: 'win' } });
  assert.strictEqual(App.i18n.setLang('xx'), false);
  assert.strictEqual(App.i18n.setLang('pl'), true);
  assert.strictEqual(saved('settings').lang, 'pl');
  assert.strictEqual(saved('settings').platform, 'win');
  assert.strictEqual(App.i18n.lang(), 'pl');
  assert.strictEqual(App.t('nav.settings'), 'Ustawienia');
});

test('apply(): data-i18n → textContent, data-i18n-attr → атрибуты', () => {
  const { App } = load([], { settings: { lang: 'en' } });
  const node = (attrs) => ({ attrs: Object.assign({}, attrs), textContent: '', getAttribute(k) { return this.attrs[k]; }, setAttribute(k, v) { this.attrs[k] = v; } });
  const a = node({ 'data-i18n': 'nav.course' });
  const b = node({ 'data-i18n-attr': 'title:nav.settings; aria-label:ui.close' });
  App.i18n.apply({ querySelectorAll: (sel) => (sel === '[data-i18n]' ? [a] : [b]) });
  assert.strictEqual(a.textContent, 'Course');
  assert.strictEqual(b.attrs.title, 'Settings');
  assert.strictEqual(b.attrs['aria-label'], 'Close');
});

/* ---------- Накладки контента (фикстура) ---------- */
function fixture(App) {
  const lesson = App.course.get('l00-first-formula');
  const task = App.tasks.all()[0];
  const term = App.uiTerms.all()[0];
  const before = { lessonBody: lesson.body, taskSolution: task.solution, taskSheet: JSON.stringify(task.sheet), sumSyntax: App.reference.get('sumifs').syntax };
  App.i18n.content('en', {
    lessons: { 'l00-first-formula': { title: 'Your first formula', goal: 'Write =A1+B1', id: 'hacked', practice: ['nope'] } },
    tasks: { [task.id]: { title: 'Fixture task', prompt: 'Fixture prompt', solution: '=HACK()', sheet: { cells: {} } } },
    entries: { sumifs: { title: 'Conditional sum', summary: 'Adds cells that meet several conditions', syntax: 'HACK' } },
    glossary: { cell: { title: 'Cell', short: 'One box of the sheet' } },
    uiTerms: { [term.id]: { what: 'fixture description', en: 'HACKED' } }
  });
  App.i18n.applyContent();
  return { lesson, task, term, before };
}

test('накладка EN: текстовые поля поверх русских, структура (эталон, лист, id, синтаксис) не меняется', () => {
  const { App } = withData({ settings: { lang: 'en' } });
  const { lesson, task, term, before } = fixture(App);
  assert.strictEqual(lesson.title, 'Your first formula');
  assert.strictEqual(lesson.goal, 'Write =A1+B1');
  assert.strictEqual(lesson.body, before.lessonBody, 'body без перевода — русский');
  assert.strictEqual(lesson.id, 'l00-first-formula');
  assert.notDeepStrictEqual(Array.from(lesson.practice || []), ['nope']);
  assert.strictEqual(App.course.get('l00-first-formula'), lesson, 'тот же объект в реестре');
  assert.strictEqual(task.title, 'Fixture task');
  assert.strictEqual(task.prompt, 'Fixture prompt');
  assert.strictEqual(task.solution, before.taskSolution);
  assert.strictEqual(JSON.stringify(task.sheet), before.taskSheet);
  const sumifs = App.reference.get('sumifs');
  assert.strictEqual(sumifs.title, 'Conditional sum');
  assert.strictEqual(sumifs.syntax, before.sumSyntax);
  assert.strictEqual(App.glossary.cell.title, 'Cell');
  assert.strictEqual(App.glossary.cell.short, 'One box of the sheet');
  assert.strictEqual(term.what, 'fixture description');
  assert.notStrictEqual(term.en, 'HACKED');
});

test('флаг «не переведено»: есть накладка → false, нет → true; на русском флагов нет', () => {
  const { App } = withData({ settings: { lang: 'en' } });
  fixture(App);
  assert.strictEqual(App.i18n.isUntranslated(App.course.get('l00-first-formula')), false);
  assert.strictEqual(App.i18n.isUntranslated(App.reference.get('vlookup')), true);
  assert.strictEqual(App.i18n.isUntranslated(App.glossary.range), true);
  assert.ok(App.t('i18n.untranslated').length > 10);
  const ru = withData().App;
  ru.i18n.content('en', { lessons: { 'l00-first-formula': { title: 'X' } } });
  ru.i18n.applyContent();
  assert.notStrictEqual(ru.course.get('l00-first-formula').title, 'X');
  assert.strictEqual(ru.i18n.isUntranslated(ru.reference.get('vlookup')), false);
  assert.strictEqual(ru.tasks.LEVELS[1], 'лёгкое');
});

test('накладка другого языка не применяется; уровни заданий переведены', () => {
  const { App } = withData({ settings: { lang: 'pl' } });
  App.i18n.content('en', { lessons: { 'l00-first-formula': { title: 'EN only' } } });
  App.i18n.applyContent();
  assert.notStrictEqual(App.course.get('l00-first-formula').title, 'EN only');
  assert.strictEqual(App.i18n.isUntranslated(App.course.get('l00-first-formula')), true);
  assert.strictEqual(App.tasks.LEVELS[3], 'trudne');
});

/* ---------- Имена функций и поиск ---------- */
test('localName: ru → names.ru, en → нет подписи, pl без names.pl → нет подписи', () => {
  const ru = withData().App, en = withData({ settings: { lang: 'en' } }).App, pl = withData({ settings: { lang: 'pl' } }).App;
  assert.strictEqual(ru.reference.localName(ru.reference.get('sumifs')), 'СУММЕСЛИМН');
  assert.strictEqual(en.reference.localName(en.reference.get('sumifs')), null);
  assert.strictEqual(pl.reference.localName(pl.reference.get('sumifs')), null);
  assert.strictEqual(ru.reference.localName({ names: { ru: 'А', pl: 'B' } }, 'pl'), 'B');
  assert.ok(!ru.reference.all().some((e) => 'nameRu' in e), 'поле nameRu больше не используется');
});

test('поиск на любом языке: SUMIFS по «СУММЕСЛИМН» и по «sumifs»; по переведённому заголовку', () => {
  ['ru', 'en', 'pl'].forEach((lang) => {
    const { App } = withData({ settings: { lang } });
    assert.strictEqual(App.search.reference('СУММЕСЛИМН')[0].id, 'sumifs', lang);
    assert.strictEqual(App.search.reference('sumifs')[0].id, 'sumifs', lang);
  });
  const { App } = withData({ settings: { lang: 'en' } });
  fixture(App);
  assert.ok(App.search.reference('conditional sum').some((e) => e.id === 'sumifs'));
  assert.strictEqual(App.search.course('your first formula')[0].id, 'l00-first-formula');
});

test('накладка заданий: options только той же длины, sheetText только поверх текстовых ячеек', () => {
  const { App } = withData({ settings: { lang: 'en' } });
  const choice = App.tasks.all().find((t) => t.kind === 'choice' && Array.isArray(t.options));
  const other = App.tasks.all().find((t) => t.kind === 'choice' && t !== choice);
  const formula = App.tasks.all().find((t) => t.kind === 'formula' && t.sheet && Object.values(t.sheet.cells).some((v) => typeof v === 'string') && Object.values(t.sheet.cells).some((v) => typeof v === 'number'));
  const cells = formula.sheet.cells;
  const txt = Object.keys(cells).find((r) => typeof cells[r] === 'string' && cells[r][0] !== '=');
  const num = Object.keys(cells).find((r) => typeof cells[r] === 'number');
  const origOther = other.options.slice(), answer = choice.answer, origNum = cells[num];
  App.i18n.content('en', { tasks: {
    [choice.id]: { options: choice.options.map((o, i) => 'Option ' + i) },
    [other.id]: { options: ['too', 'short'] },
    [formula.id]: { sheetText: { [txt]: 'Header EN', [num]: 'HACK', ZZ99: 'new' } }
  } });
  App.i18n.applyContent();
  assert.strictEqual(choice.options[0], 'Option 0');
  assert.strictEqual(choice.answer, answer, 'answer не меняется');
  assert.strictEqual(JSON.stringify(other.options), JSON.stringify(origOther), 'другая длина — не накладывается');
  assert.strictEqual(formula.sheet.cells[txt], 'Header EN');
  assert.strictEqual(formula.sheet.cells[num], origNum, 'число не заменяется');
  assert.ok(!('ZZ99' in formula.sheet.cells), 'новых ячеек нет');
});

test('накладка заданий: strings переводит строки-ответы в эталоне, листе и вариантах', () => {
  const { App } = withData({ settings: { lang: 'en' } });
  const t = App.tasks.all().find((x) => x.kind === 'formula' && /"[А-Яа-яЁё]/.test(x.solution || ''));
  assert.ok(t, 'есть задание с русской строкой в эталоне');
  const lit = /"([^"]*[А-Яа-яЁё][^"]*)"/.exec(t.solution)[1];
  App.i18n.content('en', { tasks: { [t.id]: { strings: { [lit]: 'EN-' + lit.length } } } });
  App.i18n.applyContent();
  assert.ok(t.solution.includes('"EN-' + lit.length + '"'), 'литерал заменён в solution');
  assert.ok(!t.solution.includes('"' + lit + '"'));
  // Ячейки листа, варианты, имена, кавычки "" в литерале; перевод на «=» — не применяется; повторный applyContent(true) стабилен.
  App.tasks.addAll([{ id: 'm99-t99', kind: 'formula', title: 'x', prompt: 'x', level: 1, module: 99, hints: [],
    sheet: { cells: { A1: 'Да', A2: '=IF(B1,"Да","Нет ""x""")', A3: 5 }, names: [{ name: 'N', formula: '="Да"' }] }, variants: [{ A1: 'Нет' }], target: 'B1', solution: '=A1' }]);
  const fake = App.tasks.get('m99-t99');
  App.i18n.content('en', { tasks: { 'm99-t99': { strings: { 'Да': 'Yes', 'Нет "x"': 'No "x"', 'Нет': '=HACK()' } } } });
  App.i18n.applyContent(true);
  assert.strictEqual(fake.sheet.cells.A1, 'Yes');
  assert.strictEqual(fake.sheet.cells.A2, '=IF(B1,"Yes","No ""x""")');
  assert.strictEqual(fake.sheet.cells.A3, 5);
  assert.strictEqual(fake.sheet.names[0].formula, '="Yes"');
  assert.strictEqual(fake.variants[0].A1, 'Нет', 'перевод на «=» не применяется');
  const once = t.solution; App.i18n.applyContent(true); assert.strictEqual(t.solution, once, 'повторное применение стабильно');
});

test('накладка справочника: examples по индексу (только EXAMPLE_FIELDS), keys — mac/win, since', () => {
  const { App } = withData({ settings: { lang: 'en' } });
  const e = App.reference.get('sumif');
  const ex0 = JSON.stringify(e.examples[0]);
  const n = e.examples.length;
  App.i18n.content('en', { entries: { sumif: { examples: [{ explain: 'EN explain', formula: '=SUMIF(A1:A4,"Honey",B1:B4)', try: false, engine: 'HACK' }].concat(Array(n - 1).fill(null)), since: 'All versions' } } });
  const sc = App.reference.all().find((x) => x.keys && x.keys.mac && x.keys.win);
  App.i18n.content('en', { entries: { [sc.id]: { keys: { mac: 'EN mac', extra: 'HACK' } } } });
  App.i18n.applyContent();
  assert.strictEqual(e.examples.length, n);
  assert.strictEqual(e.examples[0].explain, 'EN explain');
  assert.strictEqual(e.examples[0].formula, '=SUMIF(A1:A4,"Honey",B1:B4)');
  assert.strictEqual(e.examples[0].try, JSON.parse(ex0).try, 'try — не переводится');
  assert.ok(!('engine' in e.examples[0]) || e.examples[0].engine !== 'HACK');
  if (n > 1) assert.ok(e.examples[1].explain && /[А-Яа-яЁё]/.test(e.examples[1].explain), 'null по индексу — пример без изменений');
  assert.strictEqual(e.since, 'All versions');
  assert.strictEqual(sc.keys.mac, 'EN mac');
  assert.ok(sc.keys.win && sc.keys.win !== 'HACK' && !('extra' in sc.keys));
});

run('unit-i18n', tests);
