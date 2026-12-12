// Проверка контента: уроки, задания, справочник, глоссарий. Сообщения — с id объекта и файлом-источником не указываем,
// но id вида m2-t05 / l02-… однозначно ведут к файлу модуля. Ошибки (✗) валят тест, предупреждения (!) — нет.
const { load, DATA, ENGINE } = require('./_harness.cjs');

const warnings = [];
const origWarn = console.warn;
console.warn = (...a) => { warnings.push(a.join(' ')); }; // «Duplicate … id» из реестров
// CONTENT_LANG=en|pl — те же проверки на переведённом контенте (накладки app/js/data/<lang>/, этапы 20–24).
const LANG = process.env.CONTENT_LANG || 'ru';
const { App } = load(ENGINE.concat(DATA, ['js/ui/excel-map.js', 'js/practice/checker.js']), LANG === 'ru' ? {} : { settings: { lang: LANG } });
console.warn = origWarn;
const overlayErrors = LANG === 'ru' ? [] : require('./_overlays.cjs').checkAndApply(App, LANG);
const E = App.engine, C = App.checker;

const errors = overlayErrors.filter((x) => x.err).map((x) => x.msg), notes = overlayErrors.filter((x) => !x.err).map((x) => x.msg);
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const note = (id, msg) => notes.push(`${id}: ${msg}`);
const asArray = (x) => (Array.isArray(x) ? x : []);

warnings.filter((w) => /Duplicate/.test(w)).forEach((w) => err('дубль id', w));

const lessons = App.course.all();
const tasks = App.tasks.all();
const refs = App.reference.all();
const glossary = App.glossary || {};

/* ---------- id и ссылки на глоссарий (по всем строкам контента) ---------- */
const seen = new Map();
function uniq(kind, ids) {
  ids.forEach((id) => { if (seen.has(kind + id)) err(id, 'повторяется id (' + kind + ')'); seen.set(kind + id, 1); });
}
const modIds = App.course.modules().map((m) => m.id);
uniq('модуль', modIds);
Object.entries(glossary).forEach(([id, t]) => {
  if (t.id !== id) err('глоссарий ' + id, 'поле id (' + t.id + ') не совпадает с ключом');
  ['en', 'ru', 'short'].forEach((f) => { if (!t[f]) err('глоссарий ' + id, 'нет поля ' + f); });
  if (t.short && t.short.length > 200) err('глоссарий ' + id, 'short длиннее 200 знаков');
});

/* ---------- словарь интерфейса ui-terms.js ---------- */
const UI = App.uiTerms;
const EM = App.excelMap;
if (!EM) err('excel-map', 'нет App.excelMap (app/js/ui/excel-map.js не подключён)');
const uiUsed = new Set();
if (!UI) err('ui-terms', 'нет App.uiTerms (app/js/data/ui-terms.js не подключён)');
else {
  UI.all().forEach((t) => {
    const tid = 'ui-terms ' + (t.id || t.en);
    if (!/^[a-z0-9-]+$/.test(t.id || '')) err(tid, 'id должен быть [a-z0-9-]+');
    if (!t.en || UI.norm(t.en) !== t.en) err(tid, 'en пустой или с пробелами/«…» по краям');
    if (!UI.KINDS.includes(t.kind)) err(tid, 'неизвестный kind «' + t.kind + '»');
    ['where', 'what'].forEach((f) => { if (!t[f]) err(tid, 'нет поля ' + f); });
    // Карта окна (этап 18): region — из App.excelMap.REGIONS; у каждой вкладки и группы он обязателен (кроме Power Query Editor).
    if (t.region != null && !(EM && Object.prototype.hasOwnProperty.call(EM.REGIONS, t.region))) err(tid, 'region «' + t.region + '» нет в App.excelMap.REGIONS');
    if ((t.kind === 'tab' || t.kind === 'group') && !t.region && !/^pq-/.test(t.id) && !/Power Query Editor/.test(t.where || '')) err(tid, 'у ' + t.kind + ' нет region (карта окна Excel)');
  });
}
/* Каждый сегмент {{A > B}} — в словаре; иначе ошибка, если у объекта нет uiCheck: true (тогда — замечание). */
function checkUiPath(id, owner, path) {
  if (!UI) return;
  UI.segments(path).forEach((seg) => {
    if (UI.has(seg)) { uiUsed.add(UI.find(seg).id); return; }
    if (owner && owner.uiCheck === true) note(id, 'нет в ui-terms «' + seg + '» (объект с uiCheck)');
    else err(id, 'нет в ui-terms «' + seg + '» (путь {{' + path + '}}) — добавьте в словарь или пометьте uiCheck: true');
  });
}

function scanStrings(id, obj) {
  const walk = (v) => {
    if (typeof v === 'string') {
      for (const m of v.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) if (!glossary[m[1]]) err(id, 'нет термина глоссария «' + m[1] + '»');
      for (const m of v.matchAll(/\{\{([^{}\n]+)\}\}/g)) checkUiPath(id, obj, m[1]);
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(obj);
}

/* ---------- уроки ---------- */
App.course.modules().forEach((m) => { if (!m.title) err(m.id, 'у модуля нет title'); });
lessons.forEach((l) => {
  scanStrings(l.id, l);
  if (!l.title) err(l.id, 'нет title');
  if (!l.body) note(l.id, 'нет body');
  asArray(l.practice).forEach((tid) => { if (!App.tasks.get(tid)) err(l.id, 'practice → нет задания ' + tid); });
});
uniq('урок', lessons.map((l) => l.id));

/* ---------- задания ---------- */
const KINDS = ['formula', 'choice', 'multi', 'predict', 'excel'];
uniq('задание', tasks.map((t) => t.id));

function fnsOk(id, text, where, own) {
  let fns = [];
  try { fns = E.functionsOf(text); } catch (e) { err(id, where + ': не разбирается (' + e.message + ')'); return; }
  fns.filter((f) => !E.has(f) && !(own || []).includes(f)).forEach((f) => err(id, where + ': функции ' + f + ' нет в движке'));
}

function checkFormula(t) {
  const id = t.id;
  const refsT = C.targetRefs(t.target);
  if (!refsT.length) return err(id, 'target «' + t.target + '» не разобран');
  if (!t.solution || t.solution[0] !== '=') return err(id, 'solution должен начинаться с «=»');
  const ast = E.parse(t.solution);
  if (ast.syntax) return err(id, 'solution не разбирается: ' + ast.message);
  fnsOk(id, t.solution, 'solution', ((t.sheet && t.sheet.names) || []).map((n) => String(n.name).toUpperCase()));
  const cells = (t.sheet && t.sheet.cells) || {};
  Object.entries(cells).forEach(([ref, v]) => { if (typeof v === 'string' && v[0] === '=') fnsOk(id, v, 'ячейка ' + ref); });
  if (!t.sheet || !t.sheet.cells) err(id, 'нет sheet.cells');

  // эталон проходит проверку
  const inputs = {};
  refsT.forEach((r) => { inputs[r] = C.expectedFormula(t, r); });
  const ok = C.check(t, inputs);
  if (!ok.ok) err(id, 'эталонное решение не проходит проверку (' + ok.stage + '): ' + ok.message);

  // константа-ответ не проходит
  const sheetWb = (over, formulas) => {
    const c = Object.assign({}, cells, over || {}, formulas || {});
    return C.buildWorkbook(t.sheet, c);
  };
  const val = (wb, r) => { const x = E.toPlain(wb.get('Sheet1', r)); return x === null ? 0 : x; };
  const base = sheetWb(null, inputs);
  const consts = {};
  refsT.forEach((r) => { const v = val(base, r); consts[r] = typeof v === 'string' ? v : typeof v === 'boolean' ? String(v) : String(v); });
  const bad = C.check(Object.assign({}, t, { requireFormula: false }), consts);
  if (bad.ok) err(id, 'константа-ответ проходит проверку: варианты не ловят подгонку');
  const bad2 = C.check(t, consts);
  if (bad2.ok) err(id, 'константа проходит проверку даже при requireFormula');

  // каждая строка target меняется хотя бы одним вариантом
  const variants = asArray(t.variants).concat(t.autoVariant === false ? [] : [C.autoVariant(t, refsT)]);
  if (t.autoVariant === false && !asArray(t.variants).length) err(id, 'autoVariant: false без своих variants');
  // для spill-заданий сравниваем всю область разлива, а не только якорь (у GROUPBY/PIVOTBY якорь — подпись или пустой угол)
  const area = (wb, r) => {
    const s = t.spill && wb.spillAt && wb.spillAt('Sheet1', r);
    if (!s) return null;
    const out = [];
    for (let rr = s.r1; rr <= s.r2; rr++) for (let cc = s.c1; cc <= s.c2; cc++) out.push(E.toPlain(wb.valueAt('Sheet1', rr, cc)));
    return JSON.stringify(out);
  };
  refsT.forEach((r) => {
    const b = val(base, r), ba = area(base, r);
    const changed = variants.some((v) => {
      const w = sheetWb(v, inputs);
      if (ba !== null) return area(w, r) !== ba;
      return !C.same(val(w, r), b);
    });
    if (!changed) err(id, 'ячейка ' + r + ' не меняется ни одним вариантом — скрытые данные её не проверяют');
  });
  if (!asArray(t.variants).length) note(id, 'нет своих variants (только автовариант)');
}

tasks.forEach((t) => {
  const id = t.id;
  scanStrings(id, t);
  if (!KINDS.includes(t.kind)) return err(id, 'неизвестный kind «' + t.kind + '»');
  if (!/^(m\d+-t\d+|ex\d+-q\d+|demo-[\w-]+)$/.test(id)) err(id, 'id должен быть вида m<N>-t<NN> или ex<NNN>-q<NN>');
  if (!t.title) err(id, 'нет title');
  if (!t.prompt) err(id, 'нет prompt');
  if (![1, 2, 3].includes(t.level)) err(id, 'level должен быть 1–3');
  if (typeof t.module !== 'number') note(id, 'module не число');
  if (!t.explain) note(id, 'нет explain');
  if (!Array.isArray(t.hints) || !t.hints.length) err(id, 'нет hints'); else if (t.hints.length !== 3) note(id, 'hints: ' + t.hints.length + ' вместо 3');
  if (t.lesson) {
    const l = App.course.get(t.lesson);
    if (!l) err(id, 'lesson → нет урока ' + t.lesson);
    else if (!asArray(l.practice).includes(id)) note(id, 'урок ' + t.lesson + ' не перечисляет задание в practice');
  }
  try {
    if (t.kind === 'formula') checkFormula(t);
    else if (t.kind === 'choice' || t.kind === 'multi') {
      const n = asArray(t.options).length;
      if (n < 2 || n > 5) err(id, 'options: нужно 3–5, сейчас ' + n); else if (n < 3) note(id, 'options < 3');
      const ans = t.kind === 'multi' ? t.answer : [t.answer];
      if (!Array.isArray(ans) || !ans.length) err(id, 'answer: ' + (t.kind === 'multi' ? 'нужен массив индексов' : 'нужен индекс'));
      else {
        ans.forEach((a) => { if (!Number.isInteger(a) || a < 0 || a >= n) err(id, 'answer: индекс ' + a + ' вне 0…' + (n - 1)); });
        if (new Set(ans).size !== ans.length) err(id, 'answer: повторы индексов');
        if (t.kind === 'choice' && Array.isArray(t.answer)) err(id, 'choice: answer должен быть числом');
      }
      if (new Set(asArray(t.options).map(String)).size !== n) err(id, 'options: одинаковые варианты');
    } else if (t.kind === 'predict') {
      if (!t.formula || t.formula[0] !== '=') return err(id, 'formula должна начинаться с «=»');
      const ast = E.parse(t.formula);
      if (ast.syntax) return err(id, 'formula не разбирается: ' + ast.message);
      fnsOk(id, t.formula, 'formula');
      const ev = C.expectedValue(t);
      if (ev.error) err(id, ev.error);
      else if (!C.checkAnswer(t, Array.isArray(ev.value) ? '{' + ev.value.map((r) => r.map((x) => (typeof x === 'string' ? JSON.stringify(x) : String(x))).join(',')).join(';') + '}' : typeof ev.value === 'number' ? E.numberToText(ev.value) : String(ev.value)).ok) err(id, 'эталон predict не проходит проверку собственным значением');
      Object.entries((t.sheet && t.sheet.cells) || {}).forEach(([ref, v]) => { if (typeof v === 'string' && v[0] === '=') fnsOk(id, v, 'ячейка ' + ref); });
    } else if (t.kind === 'excel') {
      if (!App.datasets || !App.datasets[t.workbook]) return err(id, 'нет книги workbook «' + t.workbook + '» в App.datasets');
      if (!t.refFormula || t.refFormula[0] !== '=') return err(id, 'refFormula должна начинаться с «=»');
      const ev = C.expectedValue(t);
      if (ev.error) err(id, ev.error);
      else if (typeof ev.value !== 'number') err(id, 'refFormula вернула не число: ' + ev.value);
      else if (!C.checkAnswer(t, String(ev.value)).ok) err(id, 'эталон excel не проходит проверку собственным значением');
      if (!/округл|знак|round|целого|целое|до |decimal|whole number|integer|digit/i.test(t.prompt || '')) note(id, 'в prompt не видно указания, как округлить');
    }
  } catch (e) { err(id, 'проверка упала: ' + e.message); }
});

/* ---------- справочник ---------- */
uniq('статья', refs.map((e) => e.id));
refs.forEach((e) => {
  scanStrings(e.id, e);
  asArray(e.related).forEach((r) => { if (!App.reference.get(r)) err(e.id, 'related → нет статьи ' + r); });
  if (e.kind === 'function') {
    const has = E.has(e.name || e.id);
    if (!!e.engine !== has) err(e.id, 'engine: ' + !!e.engine + ', а App.engine.has(' + (e.name || e.id) + ') = ' + has);
    if (e.id !== String(e.name || '').toLowerCase()) err(e.id, 'id статьи функции должен быть именем в нижнем регистре (' + String(e.name).toLowerCase() + ')');
    if (!e.names || !e.names.ru) err(e.id, 'нет names.ru');
    if ('nameRu' in e) err(e.id, 'устаревшее поле nameRu — используйте names.ru');
  }
  asArray(e.examples).forEach((x, i) => {
    if (!e.engine || !x.formula) return;
    if (x.result == null || x.result === '' || x.result === '—') return err(e.id, `пример ${i + 1}: у engine:true нет result`);
    const cells = {};
    asArray(x.sheet).forEach((row, r) => asArray(row).forEach((v, c) => { if (v !== null && v !== undefined && v !== '') cells[E.addr(r + 1, c + 1)] = v; }));
    let v;
    try { v = E.toPlain(E.createWorkbook({ Sheet1: cells }, x.tables ? { tables: x.tables } : undefined).evaluate(x.formula, 'Sheet1')); } catch (ex) { return err(e.id, `пример ${i + 1}: ${ex.message}`); }
    if (v && v.syntax) return err(e.id, `пример ${i + 1}: формула не разбирается`);
    const want = String(x.result).trim();
    const got = v === null ? '' : typeof v === 'number' ? E.numberToText(v) : typeof v === 'boolean' ? String(v).toUpperCase() : Array.isArray(v) ? null : String(v);
    if (got === null) return;
    const wn = E.parseNumber(want);
    const match = typeof v === 'number' && wn !== null ? Math.abs(v - wn) <= 1e-9 * Math.max(1, Math.abs(wn)) : want.replace(/^"(.*)"$/, '$1').toLowerCase() === got.toLowerCase();
    if (!match) err(e.id, `пример ${i + 1} ${x.formula}: движок даёт «${got}», в статье «${want}»`);
  });
});

/* ---------- глоссарий: пути интерфейса; сводка словаря ---------- */
Object.entries(glossary).forEach(([id, t]) => scanStrings('глоссарий ' + id, t));
/* Пути {{…}} в сообщениях из кода (проверка решений, интерфейс) — тоже из словаря. */
{
  const fs = require('fs'), path = require('path');
  ['js/practice', 'js/ui', 'js/pages'].forEach((dir) => {
    const abs = path.join(__dirname, '..', 'app', dir);
    if (!fs.existsSync(abs)) return;
    fs.readdirSync(abs).filter((f) => f.endsWith('.js')).forEach((f) => {
      for (const m of fs.readFileSync(path.join(abs, f), 'utf8').matchAll(/\{\{([^{}\n]+)\}\}/g)) checkUiPath(dir + '/' + f, null, m[1]);
    });
  });
}
if (UI) {
  const unused = UI.all().filter((t) => !uiUsed.has(t.id)).map((t) => t.en);
  if (unused.length) note('ui-terms', 'не встречаются в контенте (' + unused.length + '): ' + unused.slice(0, 15).join(', ') + (unused.length > 15 ? ', …' : ''));
}

/* Банк теста уровня: без сравнений с SQL (этап 16 убрал их из всего контента). */
{
  const fs = require('fs'), path = require('path');
  const bankFile = path.join(__dirname, '..', 'app', 'js', 'data', 'placement.js');
  if (fs.existsSync(bankFile) && /\bSQL\b|\bJOIN\b|\bSELECT\b/.test(fs.readFileSync(bankFile, 'utf8'))) err('placement', 'в банке теста уровня есть SQL (SQL / JOIN / SELECT)');
}

if (notes.length) console.log('замечания (не ошибки):\n  ! ' + notes.join('\n  ! '));
if (errors.length) { console.error('✗ ' + errors.length + ' ошибок контента:\n  ✗ ' + errors.join('\n  ✗ ')); process.exit(1); }
console.log(`verify-content${LANG === 'ru' ? '' : ' [' + LANG + ']'}: ${lessons.length} уроков, ${tasks.length} заданий, ${refs.length} статей, ${Object.keys(glossary).length} терминов, ${UI ? UI.all().length : 0} элементов интерфейса (uiCheck: ${UI ? UI.all().filter((t) => t.uiCheck).length : 0}) — ошибок нет`);
