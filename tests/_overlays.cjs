// Сверка накладок перевода (app/js/data/<lang>/*.js) с русским контентом и их применение — для verify-content
// в режиме CONTENT_LANG=en|pl. Возвращает [{ err: true|false, msg }]: err — ошибка, иначе замечание.
//   - id накладки есть в русском контенте; поля — только App.i18n.TEXT_FIELDS[вид];
//   - массивы (hints, options, steps, keywords) той же длины; sheetText — только поверх текстовых ячеек листа;
//   - в переведённых полях нет кириллицы (en); пути {{…}} и термины [[id]] те же, что в русском (замечание);
//   - справочник (ref-NN-*.js): examples — по индексу, только поля EXAMPLE_FIELDS; keys — mac/win; keywords — любой длины;
//     для en — все категории и статьи переведены, в видимых полях статей после наложения нет кириллицы;
//   - охват: файл модуля mNN.js переводит модуль, все его уроки и задания; модуль без файла — ошибка (en, весь курс переведён), иначе замечание.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const APP = path.join(__dirname, '..', 'app');

function checkAndApply(App, lang) {
  const out = [];
  const err = (id, msg) => out.push({ err: true, msg: `${lang} ${id}: ${msg}` });
  const note = (id, msg) => out.push({ err: false, msg: `${lang} ${id}: ${msg}` });
  const FIELDS = App.i18n.TEXT_FIELDS;
  const files = (App.i18n.CONTENT_FILES[lang] || []).filter((f) => fs.existsSync(path.join(APP, f)));
  const missing = (App.i18n.CONTENT_FILES[lang] || []).filter((f) => !files.includes(f));
  if (missing.length) note('файлы', 'ещё нет: ' + missing.join(', '));

  // Русские объекты по видам (до наложения).
  const ru = {
    modules: new Map(App.course.modules().map((m) => [m.id, m])),
    lessons: new Map(App.course.all().map((l) => [l.id, l])),
    tasks: new Map(App.tasks.all().map((t) => [t.id, t])),
    categories: new Map(App.reference.categories().map((c) => [c.id, c])),
    entries: new Map(App.reference.all().map((e) => [e.id, e])),
    glossary: new Map(Object.keys(App.glossary || {}).map((k) => [k, App.glossary[k]])),
    uiTerms: new Map((App.uiTerms ? App.uiTerms.all() : []).map((t) => [t.id, t]))
  };
  const snap = (v) => JSON.parse(JSON.stringify(v === undefined ? null : v));
  const before = {};
  Object.keys(ru).forEach((k) => { before[k] = new Map(); ru[k].forEach((o, id) => before[k].set(id, snap(o))); });

  const cyr = /[А-Яа-яЁё]/;
  const pick = (re, v) => { const r = []; const walk = (x) => { if (typeof x === 'string') for (const m of x.matchAll(re)) r.push(m[1].trim()); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.values(x).forEach(walk); }; walk(v); return r.sort().join('|'); };
  const UIRE = /\{\{([^{}\n]+)\}\}/g, GLRE = /\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g;

  const byModule = new Map();
  files.forEach((f) => {
    const got = [];
    const ctx = { App: { i18n: { content: (l, ov) => got.push([l, ov]) } } };
    vm.createContext(ctx);
    try { vm.runInContext(fs.readFileSync(path.join(APP, f), 'utf8'), ctx, { filename: f }); } catch (e) { return err(f, 'не выполняется: ' + e.message); }
    if (!got.length) err(f, 'нет вызова App.i18n.content');
    got.forEach(([l, ov]) => {
      if (l !== lang) err(f, `язык накладки «${l}» вместо «${lang}»`);
      Object.keys(ov || {}).forEach((kind) => {
        if (!FIELDS[kind]) return err(f, 'неизвестный вид «' + kind + '»');
        Object.keys(ov[kind]).forEach((id) => {
          const tr = ov[kind][id], orig = before[kind].get(id);
          const oid = kind + ' ' + id;
          if (!orig) return err(oid, 'нет такого id в русском контенте');
          Object.keys(tr).forEach((fld) => {
            const v = tr[fld];
            if (!FIELDS[kind].includes(fld)) return err(oid, 'поле «' + fld + '» не переводится (структура)');
            if (fld === 'sheetText') {
              const cells = (orig.sheet && orig.sheet.cells) || {};
              Object.keys(v || {}).forEach((ref) => { if (typeof cells[ref] !== 'string' || cells[ref][0] === '=') err(oid, 'sheetText ' + ref + ': в листе нет текстовой ячейки'); if (String(v[ref])[0] === '=') err(oid, 'sheetText ' + ref + ': перевод начинается с «=»'); });
            } else if (fld === 'strings') {
              const all = JSON.stringify([orig.solution, orig.formula, orig.refFormula, orig.sheet, orig.variants]);
              Object.keys(v || {}).forEach((k) => { if (typeof v[k] !== 'string' || v[k][0] === '=') err(oid, 'strings «' + k + '»: перевод не строка или начинается с «=»'); else if (!all.includes(JSON.stringify(k).slice(1, -1))) err(oid, 'strings «' + k + '»: нет такой строки в эталоне, листе или вариантах'); });
            } else if (fld === 'examples') {
              if (!Array.isArray(v) || !Array.isArray(orig.examples) || v.length !== orig.examples.length) err(oid, 'examples: нужен массив той же длины, что в русском (' + (orig.examples || []).length + ')');
              else v.forEach((x, i) => Object.keys(x || {}).forEach((k) => { if (!App.i18n.EXAMPLE_FIELDS.includes(k)) err(oid, 'examples[' + i + '].' + k + ': поле не переводится'); }));
            } else if (fld === 'keys') {
              Object.keys(v || {}).forEach((k) => { if (k !== 'mac' && k !== 'win') err(oid, 'keys.' + k + ': переводятся только mac и win'); });
            } else if (orig[fld] == null) note(oid, 'поле «' + fld + '» есть в переводе, но не в русском');
            else if (Array.isArray(orig[fld]) !== Array.isArray(v)) err(oid, fld + ': тип не совпадает с русским');
            else if (Array.isArray(v) && fld !== 'keywords' && v.length !== orig[fld].length) err(oid, fld + ': длина ' + v.length + ', в русском ' + orig[fld].length);
            if (lang === 'en' && cyr.test(JSON.stringify(fld === 'strings' ? Object.values(v || {}) : v))) err(oid, fld + ': осталась кириллица');
            if (fld !== 'sheetText' && fld !== 'strings' && orig[fld] != null) {
              if (pick(UIRE, v) !== pick(UIRE, orig[fld])) note(oid, fld + ': пути {{…}} отличаются от русского');
              if (pick(GLRE, v) !== pick(GLRE, orig[fld])) note(oid, fld + ': термины [[…]] отличаются от русского');
            }
          });
        });
      });
      // Охват модуля собирается по всем файлам mNN.js и mNN-*.js (модуль 17 — три файла: уроки, MO-200, MO-201).
      const mm = /\/m(\d\d)(?:-[\w-]+)?\.js$/.exec(f);
      if (mm) {
        const n = Number(mm[1]);
        if (!byModule.has(n)) byModule.set(n, { files: [], ovs: [] });
        byModule.get(n).files.push(f); byModule.get(n).ovs.push(ov);
      }
    });
    got.forEach(([l, ov]) => { if (l === lang) App.i18n.content(lang, ov); });
  });
  byModule.forEach(({ files: fs2, ovs }, n) => {
    const fname = fs2.join(' + ');
    const has = (kind, id) => ovs.some((ov) => !!(ov && ov[kind] && ov[kind][id]));
    const mod = App.course.modules().find((m) => m.number === n);
    if (!mod) return err(fname, 'нет модуля ' + n);
    if (!has('modules', mod.id)) err(fname, 'нет перевода модуля ' + mod.id);
    mod.lessons.forEach((l) => { if (!has('lessons', l.id)) err(fname, 'нет перевода урока ' + l.id); });
    App.tasks.all().filter((t) => t.module === n).forEach((t) => { if (!has('tasks', t.id)) err(fname, 'нет перевода задания ' + t.id); });
  });
  // Весь курс на английском (этап 21): модуль без файла перевода — ошибка; для других языков — замечание.
  App.course.modules().forEach((m) => { if (!byModule.has(m.number)) (lang === 'en' ? err : note)('m' + String(m.number).padStart(2, '0') + '.js', 'модуль ' + m.id + ' не переведён'); });
  // Справочник (этап 22): файлы ref-NN-*.js; для en каждая категория и статья переведены, после наложения в видимых
  // полях статей нет кириллицы (names — локальные имена функций — не в счёт).
  const refFiles = files.filter((f) => /\/ref-[\w-]+\.js$/.test(f));
  if (lang === 'en' && (refFiles.length || (App.i18n.REF_FILES || []).length)) {
    const done = { categories: new Set(), entries: new Set() };
    refFiles.forEach((f) => {
      const ctx = { App: { i18n: { content: (l, ov) => ['categories', 'entries'].forEach((k) => Object.keys((ov && ov[k]) || {}).forEach((id) => done[k].add(id))) } } };
      vm.createContext(ctx);
      try { vm.runInContext(fs.readFileSync(path.join(APP, f), 'utf8'), ctx, { filename: f }); } catch (e) { /* уже отмечено выше */ }
    });
    const missC = [...ru.categories.keys()].filter((id) => !done.categories.has(id));
    const missE = [...ru.entries.keys()].filter((id) => !done.entries.has(id));
    if (missC.length) err('справочник', 'не переведены категории: ' + missC.join(', '));
    if (missE.length) err('справочник', 'не переведено статей: ' + missE.length + ' (' + missE.slice(0, 12).join(', ') + (missE.length > 12 ? ', …' : '') + ')');
  }
  App.i18n.applyContent(true);
  if (lang === 'en') {
    const shown = (e) => [e.title, e.summary, e.description, e.returns, e.notes, e.since, e.mac, e.win, e.keys, (e.args || []).map((a) => a && a.desc), (e.examples || []).map((x) => x && [x.title, x.explain, x.result, x.formula, x.sheet])];
    App.reference.all().forEach((e) => { const m = JSON.stringify(shown(e)).match(/.{0,25}[А-Яа-яЁё].{0,25}/); if (m) err('статья ' + e.id, 'после наложения осталась кириллица: …' + m[0] + '…'); });
    App.reference.categories().forEach((c) => { if (cyr.test(JSON.stringify([c.title, c.description]))) err('категория ' + c.id, 'после наложения осталась кириллица'); });
  }
  return out;
}

module.exports = { checkAndApply };
