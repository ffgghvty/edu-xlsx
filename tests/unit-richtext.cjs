// Юнит-тесты richtext: `код`, **жирный**, списки, [[термины]], {{пути интерфейса}} и экранирование.
const assert = require('assert');
const { load, run, DATA } = require('./_harness.cjs');
const { App } = load(['js/data/glossary.js', 'js/core/richtext.js']);
const { App: AppU } = load(['js/data/glossary.js', 'js/data/ui-terms.js', 'js/core/richtext.js']);
const R = App.richtext;
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('{{путь}} → .ui-path с сегментами, без разделителя в разметке (рисует CSS)', () => {
  assert.strictEqual(R.inline('Нажмите {{Home > Conditional Formatting}}.'),
    'Нажмите <span class="ui-path"><span class="ui-path__seg">Home</span><span class="ui-path__seg">Conditional Formatting</span></span>.');
  assert.strictEqual(R.inline('{{Home › Fill › Down}}'),
    '<span class="ui-path"><span class="ui-path__seg">Home</span><span class="ui-path__seg">Fill</span><span class="ui-path__seg">Down</span></span>');
  assert.strictEqual(R.inline('{{Name Box}}'), '<span class="ui-path"><span class="ui-path__seg">Name Box</span></span>');
});
test('{{…}}: текст сегментов экранируется (XSS)', () => {
  const h = R.inline('{{<img src=x onerror=alert(1)> > "b"}}');
  assert.ok(!h.includes('<img'), h);
  assert.ok(h.includes('&lt;img'), h);
  assert.ok(h.includes('&quot;b&quot;'), h);
  assert.ok(!/onerror=alert\(1\)>/.test(h.replace(/&gt;/g, '')) || h.includes('&lt;img'));
});
test('{{…}} внутри `кода` не разбирается; пустой {{ }} остаётся текстом', () => {
  assert.strictEqual(R.inline('`{{Home}}`'), '<code>&#123;&#123;Home}}</code>');
  assert.strictEqual(R.inline('{{ > }}'), '{{ &gt; }}');
});
test('[[термин]] → кнопка глоссария, неизвестный — текст; подпись и экранирование', () => {
  assert.strictEqual(R.inline('[[range]]'), '<button type="button" class="gl-term" data-term="range" aria-haspopup="dialog">Диапазон</button>');
  assert.ok(R.inline('[[range|диапазона]]').includes('>диапазона<'));
  assert.strictEqual(R.inline('[[nope]]'), 'nope');
  assert.strictEqual(R.inline('[[nope|подпись]]'), 'подпись');
  assert.ok(R.inline('[[range|<b>]]').includes('&lt;b&gt;'));
});
test('жирный, код, абзацы и списки; HTML экранируется', () => {
  assert.strictEqual(R.inline('**a** `b<c>`'), '<strong>a</strong> <code>b&lt;c&gt;</code>');
  assert.strictEqual(R.block('один\n\n- x\n- {{Home}}'), '<p>один</p><ul><li>x</li><li><span class="ui-path"><span class="ui-path__seg">Home</span></span></li></ul>');
  assert.strictEqual(R.block(['a', 'b']), '<p>a</p><p>b</p>');
  assert.ok(!R.block('<script>alert(1)</script>').includes('<script'));
});
test('заголовки ## / ### и блоки кода ``` (содержимое только экранируется)', () => {
  assert.strictEqual(R.block('## Итог **x**\n### Шаг'), '<h3>Итог <strong>x</strong></h3><h4>Шаг</h4>');
  const html = R.block('текст\n```vba\nSub A()\n\n  Range("A1").Value = "<b>" & {{x}}\nEnd Sub\n```\nпосле');
  assert.strictEqual(html, '<p>текст</p><div class="code-block" data-lang="vba"><pre><code>Sub A()\n\n  Range(&quot;A1&quot;).Value = &quot;&lt;b&gt;&quot; &amp; {{x}}\nEnd Sub</code></pre></div><p>после</p>');
  assert.ok(R.block('```\nнезакрыт').includes('<pre><code>незакрыт</code></pre>'));
});
test('plain: убирает разметку терминов и путей', () => {
  assert.strictEqual(R.plain('[[range|диапазон]] и [[cell]] в {{Home > Fill}}'), 'диапазон и Ячейка в Home › Fill');
});
test('сегмент из словаря интерфейса → кнопка .ui-term, неизвестный и «…» — span; plain не меняется', () => {
  const h = AppU.richtext.inline('{{Home > Clipboard > Nonexistent Thing}}');
  assert.ok(h.includes('<button type="button" class="ui-path__seg ui-term" data-ui="home" aria-haspopup="dialog">Home</button>'), h);
  assert.ok(h.includes('data-ui="clipboard"'), h);
  assert.ok(h.includes('<span class="ui-path__seg">Nonexistent Thing</span>'), h);
  assert.ok(!/data-ui="[^"]*[^a-z0-9"-]/.test(h), h);
  assert.ok(AppU.richtext.inline('{{Home > Nonexistent…}}').includes('<span class="ui-path__seg">Nonexistent…</span>'));
  assert.strictEqual(AppU.richtext.plain('{{Home > Clipboard}}'), 'Home › Clipboard');
  assert.ok(!AppU.richtext.inline('{{<b> > Home}}').includes('<b>'));
});
test('hints: false — варианты ответов, экзамен, тест уровня: пути без подсказок', () => {
  const h = AppU.richtext.inline('{{View > Freeze Panes}}', { hints: false });
  assert.ok(!h.includes('ui-term') && !h.includes('data-ui'), h);
  assert.ok(h.includes('<span class="ui-path__seg">Freeze Panes</span>'), h);
  const b = AppU.richtext.block('- {{Home > Clipboard}}\n\n{{Formula Bar}}', { hints: false });
  assert.ok(!b.includes('data-ui'), b);
  assert.ok(AppU.richtext.block('{{Formula Bar}}').includes('data-ui="formula-bar"'));
});
test('```sheet — мини-лист: буквы, номера строк, результат, формула, подпись, экранирование', () => {
  const h = AppU.richtext.block('до\n```sheet\n# Было → стало\nТовар | Цена\nЧай | 120 | [=B2*2]\n<b> | [240]\n```\nпосле');
  assert.ok(h.startsWith('<p>до</p><figure class="sheet-sample">'), h);
  assert.ok(h.includes('<th scope="col">A</th><th scope="col">B</th><th scope="col">C</th></tr>'), h);
  assert.ok(h.includes('<th scope="row">3</th>'), h);
  assert.ok(h.includes('<td class="is-num">120</td>'), h);
  assert.ok(h.includes('<td class="is-result is-formula">=B2*2</td>'), h);
  assert.ok(h.includes('<td class="is-result is-num">240</td>'), h);
  assert.ok(h.includes('<figcaption>Было → стало</figcaption>'), h);
  assert.ok(!h.includes('<b>') && h.includes('&lt;b&gt;'), h);
  assert.ok(h.endsWith('</figure><p>после</p>'), h);
});
run('unit-richtext', tests);
