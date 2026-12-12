/*
 * Мини-разметка для текстов уроков и справочника:
 *   `код`      → <code>
 *   **жирный** → <strong>
 *   строки, начинающиеся с "- ", собираются в список.
 *   [[id]] / [[id|подпись]] → кнопка термина глоссария (.gl-term), если id есть в App.glossary;
 *                             иначе — просто подпись текстом (id — строго [a-z0-9-]+).
 *   {{Home › Conditional Formatting}} → путь интерфейса Excel (.ui-path): сегменты .ui-path__seg;
 *                             разделитель «›» рисует CSS (.ui-path__seg + .ui-path__seg::before). Разделитель в тексте — «>» или «›».
 *                             {{Name Box}} — один сегмент. Текст сегментов экранируется.
 * Всё, что автор видит и пишет в Excel (вкладки, кнопки, диалоги), оформляется через {{…}} — см. docs/CONTENT-STYLE.md.
 *   ```sheet … ``` → мини-лист (.sheet-sample): строка блока = строка листа (1, 2, …), ячейки через «|», буквы
 *                             столбцов A, B, … и номера строк — автоматически. «[360]» — подсвеченная ячейка (результат),
 *                             ячейка с «=» — формула (моноширинно). «# Подпись» первой строкой — подпись под листом.
 * description может быть строкой (абзацы через пустую строку) или массивом абзацев.
 */
(function () {
  const { escapeHtml } = App.util;

  /* [[id]] или [[id|подпись]]. Подпись — без скобок и перевода строки. */
  const TERM = /\[\[([a-z0-9-]+)(?:\|([^\[\]|\n]+))?\]\]/g;
  /* {{путь}} — без фигурных скобок и перевода строки. */
  const UIPATH = /\{\{([^{}\n]+)\}\}/g;
  const SEP_RAW = /\s*[>›]\s*/;
  const SEP_ESC = /\s*(?:&gt;|›)\s*/; // в уже экранированном тексте «>» выглядит как &gt;

  function glossaryTerm(id) {
    const g = App.glossary;
    if (!g || typeof g !== 'object' || !Object.prototype.hasOwnProperty.call(g, id)) return null;
    const t = g[id];
    return t && typeof t === 'object' ? t : null;
  }

  /* Подпись термина: своя или title/ru из глоссария (а если термина нет — сам id). */
  function termLabel(id, label) {
    if (label != null && label.trim()) return label.trim();
    const t = glossaryTerm(id);
    return t && (t.title || t.ru) ? String(t.title || t.ru) : id;
  }

  /* Текст без разметки: «[[range|диапазон]]» → «диапазон», «{{Home > Fill}}» → «Home › Fill». Для мест, где текст выводится как есть. */
  function plain(text) {
    return String(text == null ? '' : text)
      .replace(TERM, (m, id, label) => termLabel(id, label))
      .replace(UIPATH, (m, path) => path.split(SEP_RAW).map((s) => s.trim()).filter(Boolean).join(' › '));
  }

  /* Сегмент пути: найденный в словаре интерфейса (App.uiTerms.find) → кнопка-подсказка, иначе обычный span.
     escaped — уже экранированный текст; для поиска его возвращаем к исходному виду. */
  function segHtml(escaped, hints) {
    const raw = escaped.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const U = App.uiTerms;
    const t = hints && U && !/…$/.test(raw) ? U.find(raw) : null;
    if (t && /^[a-z0-9-]+$/.test(t.id)) {
      return '<button type="button" class="ui-path__seg ui-term" data-ui="' + t.id + '" aria-haspopup="dialog">' + escaped + '</button>';
    }
    return '<span class="ui-path__seg">' + escaped + '</span>';
  }

  /* Путь интерфейса (уже экранированный текст) → HTML чипа. */
  function uiPathHtml(escaped, hints) {
    const segs = escaped.split(SEP_ESC).map((s) => s.trim()).filter(Boolean);
    if (!segs.length) return '';
    return '<span class="ui-path">' + segs.map((s) => segHtml(s, hints)).join('') + '</span>';
  }

  /* opts.hints === false — сегменты путей без подсказок (варианты ответов, экзамен, тест уровня: подсказка выдала бы ответ). */
  function inline(text, opts) {
    const hints = !(opts && opts.hints === false);
    // Сначала экранирование: подпись уже безопасна, id — только [a-z0-9-].
    // Разметка внутри `кода` не трогается.
    const html = escapeHtml(text)
      .replace(/`([^`]+)`/g, (m, code) => '<code>' + code.replace(/\[/g, '&#91;').replace(/\{/g, '&#123;').replace(/\*/g, '&#42;') + '</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(UIPATH, (m, path) => uiPathHtml(path, hints) || m);
    return html.replace(TERM, (m, id, label) => {
      // label уже экранирован вместе со всем текстом; title из глоссария экранируем здесь.
      const text = label != null && label.trim() ? label.trim() : escapeHtml(termLabel(id, null));
      if (!glossaryTerm(id)) return text;
      return '<button type="button" class="gl-term" data-term="' + id + '" aria-haspopup="dialog">' + text + '</button>';
    });
  }

  /* ```sheet: мини-лист «как в Excel». Только textContent-эквивалент: всё экранируется. */
  function sheetHtml(lines) {
    let caption = '';
    const rows = [];
    lines.forEach((l) => {
      if (!l.trim()) return;
      const c = /^\s*#\s+(.+)$/.exec(l);
      if (c && !rows.length && !caption) { caption = c[1].trim(); return; }
      rows.push(l.split('|').map((x) => x.trim()));
    });
    const cols = rows.reduce((m, r) => Math.max(m, r.length), 0);
    if (!cols) return '';
    const letter = (i) => (i >= 26 ? letter(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));
    let h = '<figure class="sheet-sample"><div class="sheet-sample__scroll"><table><thead><tr><th class="sheet-sample__corner" aria-hidden="true"></th>';
    for (let i = 0; i < cols; i++) h += '<th scope="col">' + letter(i) + '</th>';
    h += '</tr></thead><tbody>';
    rows.forEach((r, ri) => {
      h += '<tr><th scope="row">' + (ri + 1) + '</th>';
      for (let i = 0; i < cols; i++) {
        let v = r[i] == null ? '' : r[i];
        const cls = [];
        const hl = /^\[(.*)\]$/.exec(v);
        if (hl) { v = hl[1].trim(); cls.push('is-result'); }
        if (/^=/.test(v)) cls.push('is-formula');
        else if (/^-?\d[\d\s.,]*%?$/.test(v)) cls.push('is-num');
        h += '<td' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + '>' + escapeHtml(v) + '</td>';
      }
      h += '</tr>';
    });
    h += '</tbody></table></div>' + (caption ? '<figcaption>' + escapeHtml(caption) + '</figcaption>' : '') + '</figure>';
    return h;
  }

  /* Блоки: абзацы, списки "- ", заголовки "## " / "### " (→ h3 / h4), блоки кода ```lang … ``` (→ .code-block,
     содержимое только экранируется — без `кода`, **жирного**, [[терминов]] и {{путей}}). */
  function block(source, opts) {
    const text = Array.isArray(source) ? source.join('\n\n') : String(source || '');
    let html = '';
    let list = [];
    let code = null; // { lang, lines } внутри ```
    const flush = () => {
      if (list.length) html += '<ul>' + list.map((li) => '<li>' + inline(li, opts) + '</li>').join('') + '</ul>';
      list = [];
    };
    text.split('\n').forEach((line) => {
      const fence = /^\s*```\s*([A-Za-z0-9_-]*)\s*$/.exec(line);
      if (code) {
        if (fence && !fence[1] && code.lang === 'sheet') {
          html += sheetHtml(code.lines);
          code = null;
        } else if (fence && !fence[1]) {
          html += '<div class="code-block"' + (code.lang ? ' data-lang="' + escapeHtml(code.lang) + '"' : '') +
            '><pre><code>' + escapeHtml(code.lines.join('\n')) + '</code></pre></div>';
          code = null;
        } else code.lines.push(line);
        return;
      }
      if (fence) { flush(); code = { lang: fence[1], lines: [] }; return; }
      const h = /^\s*(#{2,3})\s+(.+)$/.exec(line);
      if (h) { flush(); const tag = h[1].length === 2 ? 'h3' : 'h4'; html += '<' + tag + '>' + inline(h[2], opts) + '</' + tag + '>'; return; }
      if (/^\s*- /.test(line)) list.push(line.replace(/^\s*- /, ''));
      else if (line.trim()) { flush(); html += '<p>' + inline(line, opts) + '</p>'; }
    });
    flush();
    if (code) html += '<div class="code-block"><pre><code>' + escapeHtml(code.lines.join('\n')) + '</code></pre></div>'; // незакрытый ```
    return html;
  }

  App.richtext = { inline, block, plain };
})();
