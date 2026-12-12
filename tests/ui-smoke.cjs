// Браузерная проверка: app/index.html открывается из file:// без ошибок в консоли;
// этап 26: название edu.xlsx, блок «О программе» в Настройках (RU и EN).
// Playwright — из каталога в tests/_pw.cjs (без скачивания), браузер — установленный Google Chrome (channel: 'chrome').
const path = require('path');
const SQL_NM = require('./_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { try { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); } catch { console.log('пропуск: Playwright не найден'); process.exit(0); } }
const URL = 'file://' + path.join(__dirname, '..', 'app', 'index.html');
const ONB = (l) => JSON.stringify({ version: 1, done: true, showWelcome: false, excel: { os: 'mac', uiLang: l }, placement: null });
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  const watch = (page) => {
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  };
  const page = await browser.newPage();
  watch(page);
  await page.goto(URL);
  const ok = await page.evaluate(() => typeof window.App === 'object');
  check(ok, 'нет App');

  for (const lang of ['ru', 'en']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(([o, l]) => {
      localStorage.setItem('xl.onboarding', o);
      localStorage.setItem('xl.settings', JSON.stringify({ lang: l }));
    }, [ONB(lang), lang]);
    const p = await ctx.newPage();
    watch(p);
    await p.goto(URL + '#/settings');
    await p.waitForSelector('section#about', { timeout: 5000 }).catch(() => {});
    const about = await p.locator('section#about').count();
    check(about === 1, lang + ': нет section#about');
    if (about) {
      const txt = await p.locator('section#about').innerText();
      for (const s of ['1.0.0', 'MIT', 'Creative Commons BY-SA 4.0']) check(txt.includes(s), `${lang}: в #about нет «${s}»`);
      check(/BY-SA 4\.0/.test(txt), lang + ': в #about нет «BY-SA 4.0»');
      const h = (await p.locator('section#about h2').textContent()).trim();
      check(h === (lang === 'en' ? 'About' : 'О программе'), `${lang}: заголовок блока «${h}»`);
    }
    check((await p.title()).includes('edu.xlsx'), `${lang}: document.title без edu.xlsx: «${await p.title()}»`);
    const brand = (await p.locator('.brand-name').first().innerText()).trim();
    check(brand === 'edu.xlsx', `${lang}: .brand-name = «${brand}»`);
    await ctx.close();
  }
  await browser.close();
  if (errors.length) fail.push('ошибки консоли: ' + errors.join('; '));
  if (fail.length) { console.error('✗ ' + fail.join('\n✗ ')); process.exit(1); }
  console.log('ok, index.html открывается; edu.xlsx и «О программе» (RU/EN)');
})().catch(e => { console.error(e.message); process.exit(1); });
