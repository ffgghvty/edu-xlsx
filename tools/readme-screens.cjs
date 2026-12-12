// Скриншоты для README (этап 26): главная, урок, задание с мини-листом, «О программе».
// Интерфейс — на английском (README ×3 общие), окно 1280×800. Запуск вручную, не параллельно с UI-тестами:
//   node tools/readme-screens.cjs            → docs/screens/*.png
const path = require('path');
const SQL_NM = require('../tests/_pw.cjs'); // каталог node_modules с Playwright (см. tests/_pw.cjs)
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(SQL_NM, 'playwright'))); }
const URL = 'file://' + path.join(__dirname, '..', 'app', 'index.html');
const OUT = process.argv[2] || path.join(__dirname, '..', 'docs', 'screens');
const ONB = JSON.stringify({ version: 1, done: true, showWelcome: false, excel: { os: 'mac', uiLang: 'en' }, placement: null });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const shot = async (name, hash, dark, prep) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: dark ? 'dark' : 'light' });
    await ctx.addInitScript((o) => {
      localStorage.setItem('xl.onboarding', o);
      localStorage.setItem('xl.settings', JSON.stringify({ lang: 'en', platform: 'mac' }));
    }, ONB);
    const page = await ctx.newPage();
    await page.goto(URL + hash);
    await page.waitForSelector('body.ready');
    await page.waitForTimeout(300);
    if (prep) await prep(page);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    await ctx.close();
  };
  await shot('home', '#/', false);
  await shot('lesson', '#/l/l00-interface', true);
  await shot('task', '#/practice/m3-t01', false, async (page) => {
    await page.locator('td.xl-cell').first().waitFor();
  });
  await shot('about', '#/settings', false, async (page) => {
    await page.evaluate(() => { const a = document.getElementById('about'); if (a) a.scrollIntoView(); });
    await page.waitForTimeout(200);
  });
  await browser.close();
  console.log('readme-screens: home, lesson, task, about → ' + OUT);
})().catch((e) => { console.error(e); process.exit(1); });
