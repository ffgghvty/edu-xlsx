// Золотые тесты движка формул: tests/golden/<group>.json (значения настоящего Excel).
// Запуск: node tests/golden.cjs [group]   (group — имя файла: operators, math, logical, text, date, info…)
// Поле случая "now": серийное «сейчас» для TODAY/NOW (createWorkbook(data, { now })).
// Поле "tables": [{ name, ref, totals?, sheet? }] — таблицы книги (createWorkbook(data, { tables })), лист по умолчанию Sheet1.
// Поле "names": [{ name, formula }] — имена книги (createWorkbook(data, { names })), в т. ч. именованные LAMBDA.
// Поле "at": 'E3' — ячейка, «в которой стоит» формула (для [@Col], [Col] без имени таблицы, #This Row).
// Ожидаемый массив — "expect": [[…],[…]] (результат-массив формулы; [[x]] равно скаляру x).
// Поле "optional": true — случай пропускается, если какой-то функции из формулы нет в движке (INDIRECT, OFFSET…).
const fs = require('fs');
const path = require('path');
const { load } = require('./_harness.cjs');

const ENGINE = ['js/engine/values.js', 'js/engine/lexer.js', 'js/engine/parser.js', 'js/engine/evaluator.js',
  'js/engine/workbook.js', 'js/engine/functions/math.js', 'js/engine/functions/statistical.js', 'js/engine/functions/logical.js',
  'js/engine/functions/text.js', 'js/engine/functions/date.js', 'js/engine/functions/info.js',
  'js/engine/functions/conditional.js', 'js/engine/functions/lookup.js', 'js/engine/functions/array.js',
  'js/engine/functions/array-shape.js', 'js/engine/functions/lambda.js',
  'js/engine/functions/groupby.js',
  'js/engine/functions/finance.js']
  .filter((f) => fs.existsSync(path.join(__dirname, '..', 'app', f)));
const { App } = load(ENGINE);
const E = App.engine;

const DIR = path.join(__dirname, 'golden');
const only = process.argv[2];
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json') && (!only || f === only + '.json')).sort();
if (!files.length) { console.error('нет файлов tests/golden/' + (only ? only + '.json' : '*.json')); process.exit(1); }

const show = (x) => JSON.stringify(x);
function close(got, exp) {
  // [[x]] в ожидании — результат 1×1, движок возвращает его скаляром x
  if (Array.isArray(exp) && exp.length === 1 && Array.isArray(exp[0]) && exp[0].length === 1 && !Array.isArray(got)) return close(got, exp[0][0]);
  if (typeof exp === 'number') return typeof got === 'number' && Math.abs(got - exp) <= 1e-9 * Math.max(1, Math.abs(exp));
  if (Array.isArray(exp)) {
    return Array.isArray(got) && got.length === exp.length &&
      exp.every((row, i) => Array.isArray(got[i]) && got[i].length === row.length && row.every((x, j) => close(got[i][j], x)));
  }
  return got === exp;
}

// Случаи verify: true (значение Excel не подтверждено) при расхождении — предупреждение ⚠, а не провал:
// их список уходит в FEEDBACK, автор проверяет в Excel и снимает verify.
let total = 0, passed = 0, verify = 0, warned = 0, skipped = 0;
const fnNames = (f) => [...String(f).matchAll(/([A-Za-z_][A-Za-z0-9_.]*)\s*\(/g)].map((m) => m[1]);
const ids = new Set();
const fails = [];
for (const f of files) {
  let cases;
  try { cases = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); }
  catch (e) { fails.push(`✗ ${f}: не читается JSON — ${e.message}`); total++; continue; }
  for (const c of cases) {
    if (c.optional && fnNames(c.formula).some((n) => !E.has(n))) { skipped++; ids.add(c.id); continue; }
    total++;
    if (c.verify) verify++;
    if (ids.has(c.id)) { fails.push(`✗ ${c.id}: повторяющийся id`); continue; }
    ids.add(c.id);
    let got;
    try {
      const data = Object.assign({ Sheet1: c.cells || {} }, c.sheets || {});
      const opts = {};
      if (c.now != null) opts.now = c.now;
      if (c.tables) opts.tables = c.tables;
      if (c.names) opts.names = c.names;
      const wb = E.createWorkbook(data, opts);
      const ast = E.parse(c.formula);
      if (ast.syntax) got = { syntax: true };
      else got = E.toPlain(wb.evaluate(c.formula, 'Sheet1', c.at));
    } catch (e) {
      got = 'исключение: ' + e.message;
    }
    const exp = c.expect;
    const ok = exp && typeof exp === 'object' && !Array.isArray(exp) && exp.syntax
      ? got && got.syntax === true
      : close(got, exp);
    if (ok) passed++;
    else if (c.verify) { warned++; fails.push(`⚠ ${c.id}: ${c.formula} → получено ${show(got)}, ожидалось ${show(exp)}  [verify]`); }
    else fails.push(`✗ ${c.id}: ${c.formula} → получено ${show(got)}, ожидалось ${show(exp)}`);
  }
}
fails.forEach((l) => console.log(l));
console.log(`Золотые (${files.map((f) => f.replace('.json', '')).join(', ')}): ${passed}/${total} пройдено` +
  (warned ? `, расхождений verify: ${warned}` : '') + `, verify всего: ${verify}` +
  (skipped ? `, пропущено optional: ${skipped}` : ''));
process.exit(passed + warned === total ? 0 : 1);
