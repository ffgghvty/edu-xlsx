/*
 * Движок формул — работа с текстом формулы (для мини-листа и проверки решений):
 *   App.engine.shift(formula, dRow, dCol) — сдвиг относительных ссылок как при копировании/протяжке
 *     ($ фиксирует; ссылка ушла за край листа → #REF! вместо неё, как в Excel).
 *   App.engine.refsOf(formula) → [{ sheet?, ref: 'B2:B5', start, end, r1, c1, r2, c2 }] — ссылки с позициями
 *     в тексте формулы (start/end — индексы в исходной строке, вместе с '='); A1:B5 — одна ссылка.
 *     Работает и на недописанной формуле (берёт то, что удалось прочитать).
 *     E2# (оператор разлива) — элемент со spill: true, ref 'E2#'; с opts.wb — r1…c2 = текущая область разлива якоря.
 *   App.engine.refsOf(formula, { wb, sheet, at }) — то же плюс структурированные ссылки (Sales[Amount], [@Qty]) и имена
 *     таблиц: элемент { structured: true, ref: 'B2:B8', text: 'Sales[Amount]', sheet, r1… } по реальному диапазону
 *     в книге wb (at — ячейка формулы, для @); без wb или при ошибке (#REF!) — r1…c2 = null, ref = текст ссылки.
 *   App.engine.functionsOf(formula) → ['SUM', …] — имена функций (верхний регистр, без повторов); встроенные — всегда
 *     (и имена без скобок: BYROW(…, SUM), LET(f, SUMIF, …)), кроме локальных имён LET/LAMBDA в своей области;
 *     вызовы локальных имён (f(5)) не входят, вызовы имён книги (MyFact(5)) — входят.
 */
(function () {
  const E = window.App.engine;

  /* Токены с позициями относительно исходной строки formula. */
  function tokens(formula) {
    const s = String(formula == null ? '' : formula);
    const off = s[0] === '=' ? 1 : 0;
    let toks;
    try { toks = E.tokenize(s.slice(off), { partial: true }); } catch (e) { toks = []; }
    toks.forEach((t) => { if (t.start !== undefined) { t.start += off; t.end += off; } });
    return { s, toks };
  }

  /* Группы ссылок: одиночная ячейка/столбцы/строки или пара ячеек «A1:B5» (без пробелов вокруг ':'). */
  function refGroups(toks) {
    const out = [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t.t !== 'ref') continue;
      const op = toks[i + 1], t2 = toks[i + 2];
      if (!t.whole && !t.spill && op && op.t === 'op' && op.v === ':' && t2 && t2.t === 'ref' && !t2.whole && !t2.spill && t2.sheet == null &&
          op.start === t.end && t2.start === op.end) {
        out.push({ parts: [t, t2], start: t.start, end: t2.end });
        i += 2;
      } else out.push({ parts: [t], start: t.start, end: t.end });
    }
    return out;
  }

  /* Сдвиг текста одной ссылки ('$B2', 'A:$C', '3:4'); null — вышла за пределы листа. */
  function shiftRefText(text, dr, dc) {
    if (text[text.length - 1] === '#') { // E2# сдвигается как E2
      const moved = shiftRefText(text.slice(0, -1), dr, dc);
      return moved == null ? null : moved + '#';
    }
    let m;
    const col = (abs, letters) => {
      if (abs) return abs + letters.toUpperCase();
      const n = E.colToNum(letters) + dc;
      return n < 1 || n > E.MAX_COLS ? null : E.numToCol(n);
    };
    const row = (abs, digits) => {
      if (abs) return abs + digits;
      const n = Number(digits) + dr;
      return n < 1 || n > E.MAX_ROWS ? null : String(n);
    };
    if ((m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/.exec(text))) {
      const c = col(m[1], m[2]), r = row(m[3], m[4]);
      return c == null || r == null ? null : c + r;
    }
    if ((m = /^(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})$/.exec(text))) {
      const a = col(m[1], m[2]), b = col(m[3], m[4]);
      return a == null || b == null ? null : a + ':' + b;
    }
    if ((m = /^(\$?)(\d+):(\$?)(\d+)$/.exec(text))) {
      const a = row(m[1], m[2]), b = row(m[3], m[4]);
      return a == null || b == null ? null : a + ':' + b;
    }
    return text;
  }

  E.shift = function (formula, dRow, dCol) {
    const { s, toks } = tokens(formula);
    if (s[0] !== '=' || (!dRow && !dCol)) return s;
    let out = '', pos = 0;
    refGroups(toks).forEach((g) => {
      const texts = [];
      let bad = false;
      g.parts.forEach((t, i) => {
        const raw = s.slice(t.start, t.end);
        const prefix = raw.slice(0, raw.length - t.text.length); // 'Sheet2!' или "'My Sheet'!"
        const moved = shiftRefText(t.text, dRow || 0, dCol || 0);
        if (moved == null) bad = true;
        texts.push((i === 0 ? prefix : '') + moved);
      });
      out += s.slice(pos, g.start) + (bad ? '#REF!' : texts.join(':'));
      pos = g.end;
    });
    return out + s.slice(pos);
  };

  E.refsOf = function (formula, opts) {
    const { s, toks } = tokens(formula);
    if (s[0] !== '=') return [];
    const plain = refGroups(toks).map((g) => {
      const a = g.parts[0], b = g.parts[g.parts.length - 1];
      const r1 = Math.min(a.r1, b.r1), c1 = Math.min(a.c1, b.c1), r2 = Math.max(a.r2, b.r2), c2 = Math.max(a.c2, b.c2);
      const text = g.parts.map((t) => t.text.replace(/\$/g, '').toUpperCase()).join(':');
      const item = { ref: text, start: g.start, end: g.end, r1, c1, r2, c2 };
      if (a.sheet != null) item.sheet = a.sheet;
      if (a.spill) {
        item.spill = true;
        const wb = opts && opts.wb;
        const sh = wb && (a.sheet != null ? wb.resolveSheet(a.sheet) : (opts.sheet && wb.resolveSheet(opts.sheet)) || wb.sheets()[0]);
        let area = null;
        try { area = sh && wb.spillAt ? wb.spillAt(sh, E.addr(a.r1, a.c1)) : null; } catch (e) { area = null; }
        if (area && area.anchor === E.addr(a.r1, a.c1)) Object.assign(item, { r1: area.r1, c1: area.c1, r2: area.r2, c2: area.c2 });
      }
      return item;
    });
    const wb = opts && opts.wb;
    const structured = [];
    toks.forEach((t, i) => {
      const isTableName = t.t === 'name' && wb && wb.table && wb.table(t.v) && !(toks[i + 1] && toks[i + 1].t === '(');
      if (t.t !== 'sref' && !isTableName) return;
      const text = s.slice(t.start, t.end);
      const item = { structured: true, ref: text, text, start: t.start, end: t.end, r1: null, c1: null, r2: null, c2: null };
      if (wb) {
        const sheet = (opts.sheet && wb.resolveSheet(opts.sheet)) || wb.sheets()[0];
        const ctx = { wb, sheet };
        const p = opts.at ? E.parseA1(String(opts.at).replace(/\$/g, '')) : null;
        if (p) { ctx.r = p.r; ctx.c = p.c; }
        let v = null;
        try { v = wb.resolveStructured(t.t === 'sref' ? t : { table: t.v, area: 'data', cols: null }, ctx); } catch (e) { v = null; }
        if (E.isRef(v)) {
          Object.assign(item, { r1: v.r1, c1: v.c1, r2: v.r2, c2: v.c2, sheet: v.sheet,
            ref: E.addr(v.r1, v.c1) + (v.r1 === v.r2 && v.c1 === v.c2 ? '' : ':' + E.addr(v.r2, v.c2)) });
        }
      }
      structured.push(item);
    });
    return structured.length ? plain.concat(structured).sort((a, b) => a.start - b.start) : plain;
  };

  E.functionsOf = function (formula) {
    const s = String(formula == null ? '' : formula);
    if (s[0] !== '=') return [];
    const names = [];
    const add = (n) => { const u = String(n).toUpperCase(); if (!names.includes(u)) names.push(u); };
    const ast = E.parse(s);
    if (!ast.syntax) {
      // Встроенная функция считается всегда: узел fn с её именем и любое имя (eta: BYROW(…, MAX), LET(f, SUMIF, …),
      // LAMBDA(g, …)(SUMIF)), если оно не локальное имя LET/LAMBDA в своей области. Вызов локального имени f(5) — не функция.
      const walk = (n, bound) => {
        if (!n || typeof n !== 'object') return;
        if (n.type === 'name') { const u = n.name.toUpperCase(); if (E.has(u) && !bound.has(u)) add(u); return; }
        if (n.type === 'fn') {
          if (E.has(n.name) || !bound.has(n.name)) add(n.name);
          if (n.name === 'LET' || n.name === 'LAMBDA') {
            let inner = new Set(bound);
            n.args.forEach((a, i) => {
              if (a && a.type === 'param') { inner = new Set(inner); inner.add(a.name.toUpperCase()); }
              else walk(a, inner);
            });
            return;
          }
        }
        if (Array.isArray(n.args)) n.args.forEach((a) => walk(a, bound));
        ['expr', 'arg', 'left', 'right', 'callee'].forEach((k) => walk(n[k], bound));
      };
      walk(ast, new Set());
      return names;
    }
    tokens(s).toks.forEach((t) => { if (t.t === 'fn') add(t.v); });
    return names;
  };
})();
