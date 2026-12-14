// Проверка конфигурации оболочки Tauri (этап 25) без сборки: tauri.conf.json разбирается, frontendDist указывает
// на app/ с index.html, все иконки на месте, имя файлов программы без точки (edu-xlsx, не edu.xlsx.exe — ROADMAP 11.4),
// команды Rust, которые вызывает JS, зарегистрированы в main.rs; версия одна в app.js, Tauri, Cargo и Info.plist,
// есть раздел в CHANGELOG и файлы лицензий (этап 26).
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', 'desktop', 'src-tauri');
const fail = [];
const check = (c, m) => { if (!c) fail.push(m); };
let conf = null;
try { conf = JSON.parse(fs.readFileSync(path.join(DIR, 'tauri.conf.json'), 'utf8')); } catch (e) { fail.push('tauri.conf.json: ' + e.message); }
if (conf) {
  const dist = path.resolve(DIR, conf.build.frontendDist);
  check(fs.existsSync(path.join(dist, 'index.html')), 'frontendDist без index.html: ' + dist);
  check(path.basename(dist) === 'app', 'frontendDist должен указывать на app/');
  check(!/\./.test(conf.productName) && !/\./.test(conf.mainBinaryName || ''), 'productName/mainBinaryName с точкой');
  check(conf.app.withGlobalTauri === true, 'нужен withGlobalTauri (window.__TAURI__ для моста)');
  check(conf.app.security && conf.app.security.csp, 'нет CSP');
  (conf.bundle.icon || []).forEach((f) => check(fs.existsSync(path.join(DIR, f)), 'нет иконки ' + f));
}
const main = fs.readFileSync(path.join(DIR, 'src', 'main.rs'), 'utf8');
const handler = (/generate_handler!\[([\s\S]*?)\]/.exec(main) || [])[1] || '';
const js = ['app/js/core/util.js', 'app/js/core/files.js', 'app/js/ui/theme.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n') + main;
const used = new Set([...js.matchAll(/inv(?:oke)?\('([a-z_]+)'/g)].map((m) => m[1]));
check(used.size >= 5, 'не нашлись вызовы команд Tauri в JS');
used.forEach((c) => check(new RegExp('\\b' + c + '\\b').test(handler), 'команда ' + c + ' не зарегистрирована в generate_handler!'));
check(fs.existsSync(path.join(__dirname, '..', '.github', 'workflows', 'desktop.yml')), 'нет .github/workflows/desktop.yml');
// Версия 1.0+ одна во всех оболочках и в приложении (App.version в app/js/app.js).
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const appVer = (/App\.version = '([\d.]+)'/.exec(read('app/js/app.js')) || [])[1];
const versions = {
  'tauri.conf.json': conf && conf.version,
  'Cargo.toml': (/^version = "([\d.]+)"/m.exec(read('desktop/src-tauri/Cargo.toml')) || [])[1],
  'Cargo.lock': (/name = "edu-xlsx"\nversion = "([\d.]+)"/.exec(read('desktop/src-tauri/Cargo.lock')) || [])[1],
  'macos/Info.plist': (/CFBundleShortVersionString<\/key>\s*<string>([\d.]+)</.exec(read('macos/Info.plist')) || [])[1]
};
check(/^\d+\.\d+\.\d+$/.test(appVer || ''), 'App.version не в формате X.Y.Z');
Object.entries(versions).forEach(([f, v]) => check(v === appVer, 'версия в ' + f + ' (' + v + ') ≠ App.version (' + appVer + ')'));
const changelog = fs.existsSync(path.join(ROOT, 'CHANGELOG.md')) ? read('CHANGELOG.md') : '';
check(changelog.includes('## [' + appVer + ']'), 'в CHANGELOG.md нет раздела ## [' + appVer + ']');
['LICENSE', 'LICENSE-CONTENT'].forEach((f) => check(fs.existsSync(path.join(ROOT, f)), 'нет файла ' + f));
// Сборка Mac (этап 29): задача mac в workflow, имя архива — то же, что обещают README.
const wf = read('.github/workflows/desktop.yml');
check(/^  mac:$/m.test(wf) && wf.includes('./build.sh --universal'), 'в desktop.yml нет задачи mac с ./build.sh --universal');
check(wf.includes('path: edu-xlsx-mac.zip'), 'в desktop.yml не выгружается edu-xlsx-mac.zip');
['README.md', 'README.en.md', 'README.pl.md'].forEach((f) => check(read(f).includes('edu-xlsx-mac.zip'), f + ': нет edu-xlsx-mac.zip'));
if (fail.length) { console.error('✗ ' + fail.join('\n✗ ')); process.exit(1); }
console.log('verify-desktop: конфигурация Tauri, иконки, команды (' + [...used].sort().join(', ') + '), версия ' + appVer + ' везде — ок');
