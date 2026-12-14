// Совместимость со старыми системами: macOS 11 (WebKit Safari 14), WebKitGTK, WebView2. Без сборщика код идёт как есть,
// поэтому слишком новая возможность JS ломает весь файл, а новая функция CSS — всё правило. Ищем такие места в app/.
const fs = require('fs');
const path = require('path');
const APP = path.join(__dirname, '..', 'app');
const files = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name), ext) : e.name.endsWith(ext) ? [path.join(dir, e.name)] : []));
const JS = [ // [что, шаблон, с какой версии Safari]
  ['lookbehind в RegExp', /\(\?<[=!]/, '16.4'], ['structuredClone', /\bstructuredClone\(/, '15.4'], ['.at()', /\.at\(/, '15.4'],
  ['Object.hasOwn', /Object\.hasOwn\(/, '15.4'], ['findLast', /\.findLast(Index)?\(/, '15.4'], ['toSorted и др.', /\.to(Sorted|Reversed|Spliced)\(/, '16'],
  ['groupBy', /(Object|Map)\.groupBy\(/, '17.4'], ['crypto.randomUUID', /\.randomUUID\(/, '15.4'], ['static-блок класса', /\bstatic\s*\{/, '16.4'],
  ['requestIdleCallback', /\brequestIdleCallback\(/, 'нет'], ['showModal', /\.showModal\(/, '15.4'], ['RegExp /v', /\/[dgimsuy]*v[dgimsuy]*[;,).\s]*\.(test|exec)\(/, '17']
];
const fail = [];
files(path.join(APP, 'js'), '.js').forEach((f) => fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
  if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
  JS.forEach(([name, re, v]) => { if (re.test(line)) fail.push(`${path.relative(APP, f)}:${i + 1}: ${name} (Safari ${v})`); });
}));
// color-mix — Safari 16.2 / Chrome 111: перед ним в той же строке нужен запасной цвет для того же свойства (или общего: border для border-color).
files(path.join(APP, 'css'), '.css').forEach((f) => fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
  for (const m of line.matchAll(/([a-z-]+):[^;]*color-mix\(/g)) {
    if (!new RegExp('(^|[{;\\s])(' + m[1] + '|' + m[1].split('-')[0] + '):').test(line.slice(0, m.index))) fail.push(`${path.relative(APP, f)}:${i + 1}: color-mix без запасного «${m[1]}»`);
  }
}));
const plist = fs.readFileSync(path.join(__dirname, '..', 'macos', 'Info.plist'), 'utf8');
const min = (/LSMinimumSystemVersion<\/key>\s*<string>([\d.]+)</.exec(plist) || [])[1];
const built = (/MIN_MACOS="([\d.]+)"/.exec(fs.readFileSync(path.join(__dirname, '..', 'build.sh'), 'utf8')) || [])[1];
if (!min || min !== built) fail.push(`минимальная macOS: Info.plist ${min} ≠ build.sh ${built}`);
if (fail.length) { console.error('✗ ' + fail.join('\n✗ ')); process.exit(1); }
console.log('verify-compat: JS и CSS — от Safari 14 / Chrome 87, macOS от ' + min + ' — ок');
