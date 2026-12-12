// Проверка языков интерфейса (этап 16):
//  (а) у каждой зоны словари ru/en/pl с одинаковым набором ключей и одинаковыми подстановками {…};
//  (б) каждый App.t('…') с литералом и каждый data-i18n в index.html есть в русском словаре;
//  (в) нет зашитого русского: строковые литералы с кириллицей (вне комментариев и регулярных выражений)
//      в app/js/{app.js,core,ui,views,practice,engine} и в тексте/атрибутах app/index.html.
// VIEWS_STRICT = true: зашитая кириллица в views/ — ошибка (false — только замечание).
const VIEWS_STRICT = true;

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const APP = path.join(__dirname, '..', 'app');
const rel = (f) => path.relative(APP, f).split(path.sep).join('/');

/* Допустимая кириллица в коде — коротко и с причиной. Ключ — 'файл|литерал'. */
/* Одна буква кириллицы не считается — это клавиши русской раскладки (⌘K = «л», ⌘D = «в») и замена ё → е в поиске. */
const ALLOW = {
};

const errors = [];
const notes = [];
const err = (m) => errors.push(m);

/* ---------- (а) словари ---------- */
const LANGS = ['ru', 'en', 'pl'];
const I18N = path.join(APP, 'js', 'i18n');
function loadDict(file) {
  const out = {};
  const ctx = { App: { i18n: { add: (l, d) => Object.assign(out, d) } }, console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  return out;
}
const placeholders = (v) => {
  const s = v && typeof v === 'object' ? Object.values(v).join(' ') : String(v);
  return [...new Set((s.match(/\{(\w+)\}/g) || []))].sort().join(',');
};
const zones = new Set();
LANGS.forEach((l) => { if (fs.existsSync(path.join(I18N, l))) fs.readdirSync(path.join(I18N, l)).filter((f) => f.endsWith('.js')).forEach((f) => zones.add(f)); });
const ruKeys = new Set();
let keyCount = 0;
zones.forEach((zone) => {
  const d = {};
  LANGS.forEach((l) => {
    const f = path.join(I18N, l, zone);
    if (!fs.existsSync(f)) { err(`словарь ${l}/${zone} отсутствует`); d[l] = {}; return; }
    d[l] = loadDict(f);
  });
  Object.keys(d.ru).forEach((k) => ruKeys.add(k));
  keyCount += Object.keys(d.ru).length;
  const all = new Set(LANGS.flatMap((l) => Object.keys(d[l])));
  all.forEach((k) => {
    LANGS.forEach((l) => { if (!(k in d[l])) err(`${l}/${zone}: нет ключа ${k}`); });
    const ph = LANGS.filter((l) => k in d[l]).map((l) => placeholders(d[l][k]));
    if (new Set(ph).size > 1) err(`${zone}: ключ ${k} — разные подстановки в ru/en/pl (${ph.join(' | ')})`);
    LANGS.forEach((l) => {
      const v = d[l][k];
      if (v == null || (typeof v !== 'string' && typeof v !== 'object')) err(`${l}/${zone}: ${k} — значение не строка`);
      else if (typeof v === 'object' && v.other == null) err(`${l}/${zone}: ${k} — у формы множественного числа нет other`);
    });
  });
});

/* ---------- Разбор JS: литералы строк вне комментариев и регулярных выражений ---------- */
function scanJs(code) {
  const lits = [];   // { s, line }
  let i = 0, line = 1, prev = '';   // prev — последний значащий символ/слово (для отличия / деления от регулярки)
  const n = code.length;
  const regexOk = () => prev === '' || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || /^(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.test(prev);
  while (i < n) {
    const c = code[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && code[i + 1] === '/') { while (i < n && code[i] !== '\n') i++; continue; }
    if (c === '/' && code[i + 1] === '*') { const e = code.indexOf('*/', i + 2); const end = e < 0 ? n : e + 2; line += (code.slice(i, end).match(/\n/g) || []).length; i = end; continue; }
    if (c === '\'' || c === '"') {
      let j = i + 1, s = '';
      while (j < n && code[j] !== c) { if (code[j] === '\\') { s += code[j + 1]; j += 2; continue; } if (code[j] === '\n') break; s += code[j]; j++; }
      lits.push({ s, line }); i = j + 1; prev = 'str'; continue;
    }
    if (c === '`') {
      // Шаблон: статичные части проверяем; ${…} разбираем рекурсивно.
      let j = i + 1, s = '';
      const startLine = line;
      while (j < n && code[j] !== '`') {
        if (code[j] === '\\') { s += code[j + 1]; j += 2; continue; }
        if (code[j] === '$' && code[j + 1] === '{') {
          let depth = 1, k = j + 2;
          while (k < n && depth) { if (code[k] === '{') depth++; else if (code[k] === '}') depth--; if (depth) k++; }
          scanJs(code.slice(j + 2, k)).forEach((x) => lits.push({ s: x.s, line: line + x.line - 1 }));
          line += (code.slice(j, k).match(/\n/g) || []).length;
          s += ' ';
          j = k + 1; continue;
        }
        if (code[j] === '\n') line++;
        s += code[j]; j++;
      }
      lits.push({ s, line: startLine }); i = j + 1; prev = 'str'; continue;
    }
    if (c === '/' && regexOk()) {
      let j = i + 1, inClass = false;
      while (j < n && code[j] !== '\n') {
        if (code[j] === '\\') { j += 2; continue; }
        if (code[j] === '[') inClass = true; else if (code[j] === ']') inClass = false;
        else if (code[j] === '/' && !inClass) break;
        j++;
      }
      j++; while (/[a-z]/.test(code[j] || '')) j++;
      i = j; prev = 're'; continue;
    }
    if (/[\w$]/.test(c)) { let j = i; while (j < n && /[\w$]/.test(code[j])) j++; prev = code.slice(i, j); i = j; continue; }
    prev = c; i++;
  }
  return lits;
}

const CYR = /[А-Яа-яЁё]/;
function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) walk(p, out); else if (d.name.endsWith('.js')) out.push(p);
  });
  return out;
}
const files = [path.join(APP, 'js', 'app.js')];
['core', 'ui', 'views', 'practice', 'engine'].forEach((d) => walk(path.join(APP, 'js', d), files));

let hardcoded = 0, viewsHard = 0;
const usedKeys = new Map();   // key → файл
files.forEach((f) => {
  const r = rel(f);
  const code = fs.readFileSync(f, 'utf8');
  const isView = r.startsWith('js/views/');
  scanJs(code).forEach(({ s, line }) => {
    if (!CYR.test(s) || s.trim().length === 1 || ALLOW[r + '|' + s]) return;
    const msg = `${r}:${line} — зашитый русский: ${JSON.stringify(s.length > 60 ? s.slice(0, 57) + '…' : s)}`;
    if (isView && !VIEWS_STRICT) { notes.push(msg); viewsHard++; } else { err(msg); hardcoded++; }
  });
  for (const m of code.matchAll(/App\.t\(\s*(['"])([^'"]+)\1/g)) usedKeys.set(m[2], r);
});

/* ---------- index.html ---------- */
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
html.replace(/<[^>]*>/g, (tag) => {
  for (const m of tag.matchAll(/\s(title|aria-label|placeholder|alt|content)="([^"]*)"/g)) if (CYR.test(m[2])) err(`index.html — зашитый русский в атрибуте ${m[1]}: ${m[2]}`);
  for (const m of tag.matchAll(/data-i18n="([^"]+)"/g)) usedKeys.set(m[1], 'index.html');
  for (const m of tag.matchAll(/data-i18n-attr="([^"]+)"/g)) m[1].split(';').forEach((p) => { const k = p.split(':')[1]; if (k) usedKeys.set(k.trim(), 'index.html'); });
  return ' ';
}).split(/\s{2,}|\n/).forEach((txt) => { if (CYR.test(txt)) err(`index.html — зашитый русский текст: ${txt.trim()}`); });

/* ---------- (б) ключи из кода есть в ru ---------- */
usedKeys.forEach((file, k) => {
  if (ruKeys.has(k) || k.endsWith('.')) return;   // 'task.kind.' + x — составной ключ, проверить литералом нельзя
  const msg = `${file}: App.t('${k}') — нет ключа в ru`;
  if (file.startsWith('js/views/') && !VIEWS_STRICT) notes.push(msg); else err(msg);
});

notes.forEach((m) => console.log('  замечание: ' + m));
errors.forEach((m) => console.error('✗ ' + m));
const summary = `verify-i18n: зон ${zones.size}, ключей ${keyCount}, вызовов App.t ${usedKeys.size}, замечаний по views/ ${viewsHard}`;
if (errors.length) { console.error(`${summary} — ошибок: ${errors.length}`); process.exit(1); }
console.log(summary + ' — ошибок нет');
