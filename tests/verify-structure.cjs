// Этап 0: каркас проекта на месте, нет внешних зависимостей в рантайме.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const need = [
  'app/index.html', 'app/js/app.js', 'app/js/engine/functions', 'app/js/ui', 'app/js/data/course',
  'app/js/data/tasks', 'app/js/data/reference', 'app/js/practice', 'app/js/views', 'app/css',
  'datasets', 'tools', 'tests/golden', '.gitignore', 'README.md', 'LICENSE', 'LICENSE-CONTENT',
];
const errors = need.filter(p => !fs.existsSync(path.join(root, p))).map(p => 'нет: ' + p);
const ignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
for (const l of ['node_modules/', 'tests/screens/', '.DS_Store', '.claude/settings.local.json', 'tests/.pw-path'])
  if (!ignore.split('\n').includes(l)) errors.push('.gitignore без ' + l);
// Офлайн: никаких http(s)-ресурсов в index.html.
const html = fs.readFileSync(path.join(root, 'app/index.html'), 'utf8');
if (/(src|href)\s*=\s*["']https?:/i.test(html)) errors.push('index.html ссылается на внешний ресурс');
// Каждый <script src> из index.html существует.
for (const m of html.matchAll(/<script src="([^"]+)"/g))
  if (!fs.existsSync(path.join(root, 'app', m[1]))) errors.push('index.html подключает отсутствующий скрипт: ' + m[1]);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`ok, ${need.length} путей`);
