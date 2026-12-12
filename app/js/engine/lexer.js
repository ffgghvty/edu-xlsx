/*
 * Движок формул — лексер. Текст формулы (без ведущего '=') → токены:
 *   num, str, err, ref (ячейка / A:A / 1:1, с листом; E2# — spill: true), name, fn (имя перед '('), op, '(' ')' ',' ';' '{' '}', ws,
 *   sref — структурированная ссылка на таблицу: Sales[Amount], Sales[[#Headers],[Qty]:[Price]], [@Qty], Sales[@[Unit price]]
 *     → { t: 'sref', table: 'Sales' | null, area, cols: [from, to] | null } (см. parseStructured).
 * Ошибка лексики → исключение { syntax: true, message }.
 */
(function () {
  const E = window.App.engine;

  const syntax = (message) => { const e = new Error(message); e.syntax = true; throw e; };

  const RE_NUM = /^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/;
  const RE_COLS = /^(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})(?![A-Za-z0-9_.(!])/;
  const RE_ROWS = /^(\$?)(\d+):(\$?)(\d+)(?![\d.A-Za-z_(])/;
  const RE_CELL = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_.(!])/;
  const RE_NAME = /^[A-Za-z_\\][A-Za-z0-9_.\\]*/;
  const RE_SHEET = /^([A-Za-z_][A-Za-z0-9_.]*)!/;

  /* ---------- Структурированные ссылки ---------- */
  const SPECIALS = { '#all': 'all', '#data': 'data', '#headers': 'headers', '#totals': 'totals', '#this row': 'thisRow' };
  /* Допустимые сочетания спецэлементов (как в Excel); остальное Excel не даёт ввести. */
  const COMBOS = { 'all': 'all', 'data': 'data', 'headers': 'headers', 'totals': 'totals', 'thisRow': 'thisRow',
    'data+headers': 'headers+data', 'data+totals': 'data+totals' };

  /* s[i] === '[' → индекс за парной ']' (вложенные скобки, ' экранирует следующий символ). */
  function closeBracket(s, i) {
    let depth = 0;
    for (let j = i; j < s.length; j++) {
      const ch = s[j];
      if (ch === "'") { j++; continue; }
      if (ch === '[') depth++;
      else if (ch === ']') { depth--; if (!depth) return j + 1; }
    }
    syntax(App.t('engine.table.noBracket'));
    return -1;
  }
  const unescape = (s) => s.replace(/'(.)/g, '$1');

  /* Разделить по ',' верхнего уровня (вне [ ]). */
  function splitTop(s) {
    const parts = [];
    let depth = 0, from = 0;
    for (let j = 0; j < s.length; j++) {
      const ch = s[j];
      if (ch === "'") { j++; continue; }
      if (ch === '[') depth++;
      else if (ch === ']') depth--;
      else if (ch === ',' && !depth) { parts.push(s.slice(from, j)); from = j + 1; }
    }
    parts.push(s.slice(from));
    return parts;
  }

  /* '[Col]' → 'Col' (строго одна пара скобок вокруг). */
  function bracketed(s) {
    s = s.trim();
    if (s[0] !== '[' || closeBracket(s, 0) !== s.length) syntax(App.t('engine.table.badRef'));
    return s.slice(1, -1);
  }

  /* Элемент списка: '[#Headers]' | '[Col]' | '[Col1]:[Col3]' → { special } | { cols }. */
  function listItem(part) {
    part = part.trim();
    if (part[0] !== '[') syntax(App.t('engine.table.badRef'));
    const end = closeBracket(part, 0);
    const first = part.slice(1, end - 1);
    const rest = part.slice(end).trim();
    if (!rest) {
      const sp = first.trim().replace(/\s+/g, ' ').toLowerCase();
      if (sp[0] === '#') {
        if (!SPECIALS[sp]) syntax(App.t('engine.table.unknownItem', { item: first.trim() }));
        return { special: SPECIALS[sp] };
      }
      return { cols: [unescape(first), unescape(first)] };
    }
    if (rest[0] !== ':') syntax(App.t('engine.table.badRef'));
    const second = bracketed(rest.slice(1));
    if (first.trim()[0] === '#' || second.trim()[0] === '#') syntax(App.t('engine.table.badCols'));
    return { cols: [unescape(first), unescape(second)] };
  }

  /* Содержимое внешних скобок → { area, cols }. area: data | all | headers | totals | thisRow | headers+data | data+totals. */
  function parseStructured(inner) {
    const t = inner.trim();
    if (!t) return { area: 'data', cols: null };
    if (t[0] === '@') { // [@Col], [@[Col name]], [@[A]:[C]], [@]
      const rest = t.slice(1).trim();
      if (!rest) return { area: 'thisRow', cols: null };
      if (rest[0] === '[') {
        const it = listItem(rest);
        if (!it.cols) syntax(App.t('engine.table.badRef'));
        return { area: 'thisRow', cols: it.cols };
      }
      return { area: 'thisRow', cols: [unescape(rest), unescape(rest)] };
    }
    if (t[0] !== '[') { // простой элемент: [Col] или [#Totals]
      const sp = t.replace(/\s+/g, ' ').toLowerCase();
      if (sp[0] === '#') {
        if (!SPECIALS[sp]) syntax(App.t('engine.table.unknownItem', { item: t }));
        return { area: SPECIALS[sp], cols: null };
      }
      return { area: 'data', cols: [unescape(inner), unescape(inner)] };
    }
    const specials = [];
    let cols = null;
    splitTop(t).forEach((part) => {
      const it = listItem(part);
      if (it.special) { if (!specials.includes(it.special)) specials.push(it.special); }
      else if (cols) syntax(App.t('engine.table.oneCol'));
      else cols = it.cols;
    });
    let area = 'data';
    if (specials.length) {
      area = COMBOS[specials.slice().sort().join('+')];
      if (!area) syntax(App.t('engine.table.badCombo'));
    }
    return { area, cols };
  }

  /* src[i] === '[' — прочитать структурированную ссылку; table — имя перед скобкой или null. */
  function readStructured(src, i, table) {
    const end = closeBracket(src, i);
    const spec = parseStructured(src.slice(i + 1, end - 1));
    return { end, tok: { t: 'sref', table, area: spec.area, cols: spec.cols } };
  }
  E.parseStructured = parseStructured;

  function readRef(s, sheet) {
    let m;
    if ((m = RE_CELL.exec(s))) {
      const c = E.colToNum(m[2]), r = Number(m[4]);
      if (c <= E.MAX_COLS && r >= 1 && r <= E.MAX_ROWS) {
        // E2# — ссылка на область разлива якоря E2 ('#' не начало кода ошибки: за ним не буква)
        if (s[m[0].length] === '#' && !/[A-Za-z]/.test(s[m[0].length + 1] || '')) {
          return { len: m[0].length + 1, tok: { t: 'ref', sheet, r1: r, c1: c, r2: r, c2: c, spill: true, text: m[0] + '#' } };
        }
        return { len: m[0].length, tok: { t: 'ref', sheet, r1: r, c1: c, r2: r, c2: c, text: m[0] } };
      }
      return null;
    }
    if ((m = RE_COLS.exec(s))) {
      const c1 = E.colToNum(m[2]), c2 = E.colToNum(m[4]);
      if (c1 > E.MAX_COLS || c2 > E.MAX_COLS) return null;
      return { len: m[0].length, tok: { t: 'ref', sheet, r1: 1, c1: Math.min(c1, c2), r2: E.MAX_ROWS, c2: Math.max(c1, c2), whole: 'col', text: m[0] } };
    }
    if ((m = RE_ROWS.exec(s))) {
      const r1 = Number(m[2]), r2 = Number(m[4]);
      if (r1 < 1 || r2 < 1 || r1 > E.MAX_ROWS || r2 > E.MAX_ROWS) return null;
      return { len: m[0].length, tok: { t: 'ref', sheet, r1: Math.min(r1, r2), c1: 1, r2: Math.max(r1, r2), c2: E.MAX_COLS, whole: 'row', text: m[0] } };
    }
    return null;
  }

  /* opts.partial — при ошибке лексики вернуть уже прочитанные токены (для подсветки ссылок при наборе).
     У каждого токена start/end — позиции в src (для shift/refsOf). */
  E.tokenize = function (src, opts) {
    const toks = [];
    let i = 0;
    let at = 0;
    const mark = () => { const t = toks[toks.length - 1]; if (t && t.start === undefined) { t.start = at; t.end = i; } at = i; };
    try {
      lex();
    } catch (e) {
      if (!(opts && opts.partial && e && e.syntax)) throw e;
    }
    mark();
    return toks;

    function lex() {
    while (i < src.length) {
      mark();
      const ch = src[i];
      const rest = src.slice(i);
      let m;
      if (/\s/.test(ch)) {
        let j = i; while (j < src.length && /\s/.test(src[j])) j++;
        toks.push({ t: 'ws' }); i = j; continue;
      }
      if (ch === '"') {
        let j = i + 1, s = '';
        for (;;) {
          if (j >= src.length) syntax(App.t('engine.lex.openString'));
          if (src[j] === '"') { if (src[j + 1] === '"') { s += '"'; j += 2; continue; } break; }
          s += src[j++];
        }
        toks.push({ t: 'str', v: s }); i = j + 1; continue;
      }
      if (ch === '#') {
        const up = rest.toUpperCase();
        const code = E.ERRORS.find((c) => up.startsWith(c));
        if (!code) syntax(App.t('engine.lex.unknownError'));
        toks.push({ t: 'err', v: code }); i += code.length; continue;
      }
      if (ch === "'") { // 'My Sheet'!A1
        let j = i + 1, s = '';
        for (;;) {
          if (j >= src.length) syntax(App.t('engine.lex.openSheet'));
          if (src[j] === "'") { if (src[j + 1] === "'") { s += "'"; j += 2; continue; } break; }
          s += src[j++];
        }
        if (src[j + 1] !== '!') syntax(App.t('engine.lex.needBang'));
        const r = readRef(src.slice(j + 2), s);
        if (!r) syntax(App.t('engine.lex.badSheetRef'));
        toks.push(r.tok); i = j + 2 + r.len; continue;
      }
      if ((m = RE_SHEET.exec(rest))) { // Sheet1!A1
        const r = readRef(rest.slice(m[0].length), m[1]);
        if (!r) syntax(App.t('engine.lex.badSheetRef'));
        toks.push(r.tok); i += m[0].length + r.len; continue;
      }
      if (/[0-9$A-Za-z]/.test(ch)) {
        const r = readRef(rest, null);
        if (r) { toks.push(r.tok); i += r.len; continue; }
      }
      if ((m = RE_NUM.exec(rest))) {
        const v = Number(m[0]);
        if (!isFinite(v)) syntax(App.t('engine.lex.bigNumber')); // =1E309 Excel не принимает
        toks.push({ t: 'num', v }); i += m[0].length; continue;
      }
      if (ch === '[') { // [@Col], [Col] — без имени таблицы (внутри самой таблицы)
        const r = readStructured(src, i, null);
        toks.push(r.tok); i = r.end; continue;
      }
      if ((m = RE_NAME.exec(rest))) {
        const j = i + m[0].length;
        if (src[j] === '[') { const r = readStructured(src, j, m[0]); toks.push(r.tok); i = r.end; continue; }
        if (src[j] === '(') toks.push({ t: 'fn', v: m[0] });
        else toks.push({ t: 'name', v: m[0] });
        i = j; continue;
      }
      const two = rest.slice(0, 2);
      if (two === '<=' || two === '>=' || two === '<>') { toks.push({ t: 'op', v: two }); i += 2; continue; }
      if ('+-*/^&=<>%:'.includes(ch)) { toks.push({ t: 'op', v: ch }); i++; continue; }
      if ('(),;{}'.includes(ch)) { toks.push({ t: ch }); i++; continue; }
      syntax(App.t('engine.lex.badChar', { ch }));
    }
    }
  };
})();
