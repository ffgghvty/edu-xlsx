// Где искать Playwright, если он не установлен в проект (рантайм приложения его не использует — только UI-тесты).
// Порядок: переменная PW_NODE_MODULES → путь из локального файла tests/.pw-path (в .gitignore) → ''.
const fs = require('fs');
const path = require('path');
let dir = process.env.PW_NODE_MODULES || '';
if (!dir) { try { dir = fs.readFileSync(path.join(__dirname, '.pw-path'), 'utf8').trim(); } catch { dir = ''; } }
module.exports = dir;
