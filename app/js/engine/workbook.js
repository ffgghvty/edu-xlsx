/*
 * Движок формул — книга: листы, ячейки, имена, пересчёт по требованию, циклические ссылки.
 *   const wb = App.engine.createWorkbook({ Sheet1: { A1: 1, A2: '=A1*2' }, Data: { … } });
 *   wb.set(sheet, 'A1', input)  — ввод как в Excel: '=…' формула, '12' число, 'TRUE' логическое, "'12" текст, '#N/A' ошибка
 *   wb.get(sheet, 'A1')         — значение после пересчёта (пусто — App.engine.BLANK)
 *   wb.evaluate('=SUM(A:A)', sheet = 'Sheet1') — формула вне ячеек (или { syntax: true, message })
 *   wb.defineName('Prices', 'Sheet1!B2:B9')    — имя (ссылка или формула)
 *   wb.defineName('Fact', '=LAMBDA(n, IF(n<=1, 1, n*Fact(n-1)))') — именованная LAMBDA: вызов =Fact(5), рекурсия
 *     ограничена E.MAX_LAMBDA_DEPTH (→ #NUM!); =Fact без вызова → #CALC!. wb.hasName(name) — имя книги или таблицы есть.
 *   createWorkbook(data, { names: [{ name, formula, sheet? }] }) — имена книги (formula: '=LAMBDA(…)' или 'Sheet1!A1:A5').
 *   wb.circular — адреса ячеек в циклических ссылках ('Sheet1!A1'); такие ячейки дают 0, как в Excel.
 *   createWorkbook(data, { now: Date | серийное }) — фиксированные «сейчас» для TODAY/NOW (тесты, проверка);
 *   createWorkbook(data, { random: () => [0, 1) }) — свой источник для RAND/RANDBETWEEN/RANDARRAY (тесты);
 *   без опции — текущее время машины, перечитывается при каждом пересчёте (wb.recalc() — пересчитать всё).
 *   wb.evaluate(formula, sheet, at) — at ('E3') — «ячейка формулы» для [@Col] и ссылок без имени таблицы.
 * Таблицы (Format as Table):
 *   wb.defineTable({ name: 'Sales', sheet: 'Sheet1', ref: 'A1:D8', totals: false }) — ref включает строку заголовков
 *     (первая) и, при totals: true, строку итогов (последняя); заголовки — значения ячеек первой строки.
 *     Имена таблиц и имён (defineName) — одно пространство без учёта регистра. createWorkbook(data, { tables: [...] }).
 *   wb.table(name) → { name, sheet, r1, c1, r2, c2, totals, dataR1, dataR2 } | null;  wb.tables(sheet?) → [таблицы];
 *   wb.tableAt(sheet, r, c) → таблица, в которую попадает ячейка; wb.tableColumns(t) → ['Region', 'Amount', …];
 *   wb.resolveStructured({ table, area, cols }, ctx) → ссылка { type: 'ref' } или ошибка (#REF! / #VALUE!).
 * Динамические массивы (разлив, этап 9):
 *   формула ячейки, вернувшая массив больше 1×1, — «якорь»: wb.get(якорь) — левый верхний элемент, wb.get соседних
 *   ячеек области — остальные элементы (пустое внутри массива → 0). Препятствие — любая непустая ячейка (ввод/формула)
 *   в области, область другого разлива (выигрывает формула, введённая раньше), пересечение с таблицей, край листа →
 *   якорь = #SPILL!, соседние пусты. Ячейки, читающие область, зависят от якоря (циклы — как обычно).
 *   wb.spillAt(sheet, 'E3') → { anchor: 'E2', sheet, r1, c1, r2, c2 } | null — область разлива, в которую попадает ячейка;
 *   wb.spills(sheet) → [такие области]; wb.spillBlocked(sheet, 'E2') → область, которую якорь хотел занять, | null;
 *   wb.spillRef(sheet, r, c) — значение E2# (ссылка на область; без разлива — #REF!, заблокирован — #SPILL!).
 */
(function () {
  const E = window.App.engine;

  const key = (r, c) => r + ',' + c;

  /* Ввод пользователя → { value } или { formula, ast }. */
  function parseInput(input) {
    if (input === null || input === undefined || input === E.BLANK) return { value: E.BLANK };
    if (typeof input === 'number') return { value: E.num(input) };
    if (typeof input === 'boolean') return { value: input };
    if (typeof input === 'object') return { value: input.type ? input : E.BLANK };
    const s = String(input);
    if (s === '') return { value: E.BLANK };
    if (s[0] === "'") return { value: s.slice(1) };
    if (s[0] === '=' && s.length > 1) return { formula: s, ast: E.parse(s) };
    if (E.isErrorCode(s.trim())) return { value: E.err(s.trim().toUpperCase()) };
    const u = s.trim().toUpperCase();
    if (u === 'TRUE' || u === 'FALSE') return { value: u === 'TRUE' };
    const n = E.parseNumber(s);
    if (n !== null) return { value: n };
    const d = E.parseDateText(s); // "3/15/2025", "2025-03-15", "14:30" — дата/время, как при вводе в Excel
    if (d !== null) return { value: d };
    return { value: s };
  }

  /* Есть ли в AST вызов функции name (для SUBTOTAL: ячейки с SUBTOTAL не входят в другие SUBTOTAL). */
  function hasFn(ast, name) {
    let found = false;
    (function walk(n) {
      if (found || !n || typeof n !== 'object') return;
      if (n.type === 'fn' && n.name === name) { found = true; return; }
      if (Array.isArray(n.args)) n.args.forEach(walk);
      walk(n.expr); walk(n.arg); walk(n.left); walk(n.right); walk(n.callee);
    })(ast);
    return found;
  }

  /* Может ли формула вернуть массив (кандидат в якорь разлива). Грубо, но без ложных «нет»: функции-агрегаты
     возвращают скаляр, остальные функции, диапазоны и имена — возможно, массив. Только отсев кандидатов: после
     вычисления якорем считается лишь ячейка, чей результат действительно массив. */
  const SCALAR_FNS = new Set(['SUM', 'AVERAGE', 'COUNT', 'COUNTA', 'COUNTBLANK', 'MIN', 'MAX', 'PRODUCT', 'SUMPRODUCT',
    'MEDIAN', 'AND', 'OR', 'XOR', 'CONCAT', 'CONCATENATE', 'TEXTJOIN', 'ROWS', 'COLUMNS', 'SUBTOTAL', 'AVERAGEA', 'MINA',
    'MAXA', 'STDEV', 'STDEV.S', 'STDEV.P', 'VAR', 'VAR.S', 'VAR.P', 'MODE', 'MODE.SNGL', 'ISREF', 'AREAS']);
  function mayArray(n) {
    if (!n || typeof n !== 'object') return false;
    switch (n.type) {
      case 'num': case 'str': case 'bool': case 'err': case 'missing': return false;
      case 'ref': return !!(n.spill || n.whole || n.r1 !== n.r2 || n.c1 !== n.c2);
      case 'array': return n.rows.length > 1 || n.rows[0].length > 1;
      case 'paren': return mayArray(n.expr);
      case 'unary': case 'postfix': return mayArray(n.arg);
      case 'binary': return n.op === ':' || n.op === ' ' || mayArray(n.left) || mayArray(n.right);
      case 'fn':
        return !SCALAR_FNS.has(n.name); // любая другая функция может вернуть массив (VSTACK(1,2), SEQUENCE(3)…)
    }
    return true; // name, sref и прочее — может быть диапазоном
  }

  function Workbook(opts) {
    this.fixedNow = null; // серийное или null
    if (opts && typeof opts.random === 'function') this.random = opts.random; // RAND и др.: свой источник (тесты)
    if (opts && opts.now != null) {
      const n = opts.now;
      this.fixedNow = typeof n === 'number' ? n : E.jsDateToSerial(n instanceof Date ? n : new Date(n));
    }
    this._now = null;
    this.sheetsMap = new Map(); // lower → { name, cells: Map(key → cell), rows, cols }
    this.names = new Map();     // lower → { name, ast, sheet }
    this.tablesMap = new Map(); // lower → { name, sheet, r1, c1, r2, c2, totals, dataR1, dataR2 }
    this.circular = [];
    this._stack = [];
    this._inCycle = new Set();
    this._depth = 0;
    this._seq = 0; // порядок ввода формул: при споре двух разливов за ячейку выигрывает введённая раньше
    this._probeBase = null; // глубина стека, с которой идёт «проба» якоря (см. _probe)
  }

  Workbook.prototype.addSheet = function (name) {
    const k = String(name).toLowerCase();
    if (!this.sheetsMap.has(k)) this.sheetsMap.set(k, { name: String(name), cells: new Map() });
    return this.sheetsMap.get(k).name;
  };
  Workbook.prototype.sheets = function () { return [...this.sheetsMap.values()].map((s) => s.name); };
  Workbook.prototype.resolveSheet = function (name) {
    const s = this.sheetsMap.get(String(name).toLowerCase());
    return s ? s.name : null;
  };
  Workbook.prototype._sheet = function (name) {
    const s = this.sheetsMap.get(String(name).toLowerCase());
    if (!s) throw new Error(App.t('engine.wb.noSheet', { name }));
    return s;
  };

  /* Сбрасываем только ячейки-формулы: их набор ведёт set() (этап 27 — раньше обход всех ячеек делал
     построение большого листа квадратичным). */
  Workbook.prototype._invalidate = function () {
    (this._fcells || []).forEach((cell) => {
      cell.done = false; cell.value = undefined; cell.result = null; cell.spill = null; cell.want = null; cell.isArr = false;
      cell.skipped = null; cell.blockedBy = null;
    });
    this.circular = [];
    this._now = null;
  };

  /* «Сейчас» для TODAY/NOW — одно значение на весь пересчёт. */
  Workbook.prototype.now = function () {
    if (this.fixedNow != null) return this.fixedNow;
    if (this._now == null) this._now = E.jsDateToSerial(new Date());
    return this._now;
  };
  /* Полный пересчёт (волатильные TODAY/NOW получают новое время). */
  Workbook.prototype.recalc = function () { this._invalidate(); };

  Workbook.prototype.set = function (sheet, ref, input) {
    const s = this._sheet(sheet);
    const p = E.parseA1(ref);
    if (!p) throw new Error(App.t('engine.wb.badAddr', { ref }));
    const cell = parseInput(input);
    if (cell.ast && cell.ast.syntax) { cell.syntaxError = cell.ast.message; cell.ast = null; cell.value = E.err('#NAME?'); }
    if (cell.ast && hasFn(cell.ast, 'SUBTOTAL')) cell.subtotal = true;
    if (cell.ast) { cell.seq = ++this._seq; cell.mayArray = mayArray(cell.ast); }
    const k = key(p.r, p.c);
    const fcells = this._fcells || (this._fcells = new Set());
    const prev = s.cells.get(k);
    if (prev) fcells.delete(prev);
    if (cell.value === E.BLANK && !cell.ast) s.cells.delete(k);
    else { s.cells.set(k, cell); if (cell.ast) fcells.add(cell); }
    s._used = null;
    s._formulas = null;
    this._invalidate();
    return cell.syntaxError ? { syntax: true, message: cell.syntaxError } : true;
  };

  Workbook.prototype.getInput = function (sheet, ref) {
    const p = E.parseA1(ref);
    const cell = p && this._sheet(sheet).cells.get(key(p.r, p.c));
    if (!cell) return '';
    if (cell.formula) return cell.formula;
    const v = cell.value;
    // Апостроф, если при повторном вводе текст понялся бы иначе (формула, число, логическое, ошибка).
    if (typeof v === 'string') return /^[=+\-']/.test(v) || parseInput(v).value !== v ? "'" + v : v;
    return E.isError(v) ? v.code : E.toText(v);
  };

  Workbook.prototype.get = function (sheet, ref) {
    const p = E.parseA1(ref);
    if (!p) throw new Error(App.t('engine.wb.badAddr', { ref }));
    return this.valueAt(this.resolveSheet(sheet) || sheet, p.r, p.c);
  };

  /* Занятая область листа: максимальные строка и столбец непустых ячеек. */
  Workbook.prototype.usedRange = function (sheet) {
    const s = this._sheet(sheet);
    if (!s._used) {
      let rows = 0, cols = 0;
      s.cells.forEach((_, k) => { const [r, c] = k.split(',').map(Number); if (r > rows) rows = r; if (c > cols) cols = c; });
      s._used = { rows, cols };
    }
    let { rows, cols } = s._used;
    this._anchors(s).forEach((f) => { // области разлива тоже «заняты» (A:A видит разлитые значения)
      if (!this._probe(s, f)) return;
      const a = f.cell.spill;
      if (a) { if (a.r2 > rows) rows = a.r2; if (a.c2 > cols) cols = a.c2; }
    });
    return rows === s._used.rows && cols === s._used.cols ? s._used : { rows, cols };
  };

  /* ---------- Разлив ---------- */
  /* Формулы листа, которые могут вернуть массив: [{ r, c, cell }]. */
  Workbook.prototype._anchors = function (s) {
    if (!s._formulas) {
      s._formulas = [];
      s.cells.forEach((cell, k) => {
        if (!cell.ast || !cell.mayArray) return;
        const [r, c] = k.split(',').map(Number);
        s._formulas.push({ r, c, cell });
      });
    }
    return s._formulas;
  };

  /* Проба кандидата в якоря: вычислить его, если он не зависит от ячеек, которые сейчас вычисляются.
     Если вычисление упирается в ячейку ниже по стеку (вызывающую), проба прерывается (PROBE) без следа в circular:
     кандидат пока считается «не разливается сюда», а точка запоминается в cell.skipped — если потом его разлив
     накроет её, это настоящий цикл (_place). Ячейки, досчитанные внутри пробы, от прерывания не зависят и остаются
     в кэше; повторная проба того же кандидата, пока блокирующая ячейка занята, не запускается (без квадратичности). */
  Workbook.prototype._probe = function (s, f) {
    const cell = f.cell;
    if (cell.done) return true;
    if (cell.busy || (cell.blockedBy && cell.blockedBy.busy)) return false;
    if (!this._stack.length) { this.valueAt(s.name, f.r, f.c); return true; }
    const base = this._probeBase;
    this._probeBase = this._stack.length;
    try { this.valueAt(s.name, f.r, f.c); cell.blockedBy = null; return true; }
    catch (e) { if (!e || !e.probeAbort) throw e; cell.blockedBy = e.cell; return false; }
    finally { this._probeBase = base; }
  };

  /* Якорь, чей разлив покрывает пустую ячейку (r, c), или null. */
  Workbook.prototype._owner = function (s, r, c) {
    for (const f of this._anchors(s)) {
      if (f.r > r || f.c > c || (f.r === r && f.c === c)) continue;
      if (f.cell.done && !f.cell.spill) continue;
      if (!this._probe(s, f)) { (f.cell.skipped || (f.cell.skipped = [])).push([r, c]); continue; }
      const a = f.cell.spill;
      if (a && r <= a.r2 && c <= a.c2) return f;
    }
    return null;
  };

  /* Массив arr (больше 1×1) из якоря (r, c): занять область или #SPILL!. cell.done уже true. */
  Workbook.prototype._place = function (s, r, c, cell, arr) {
    const R = arr.rows.length, C = arr.rows[0].length;
    const area = { r1: r, c1: c, r2: r + R - 1, c2: c + C - 1 };
    cell.result = arr;
    cell.want = area;
    cell.value = arr.rows[0][0];
    let blocked = area.r2 > E.MAX_ROWS || area.c2 > E.MAX_COLS;
    if (!blocked) {
      for (const k of s.cells.keys()) {
        const [rr, cc] = k.split(',').map(Number);
        if (rr >= area.r1 && rr <= area.r2 && cc >= area.c1 && cc <= area.c2 && !(rr === r && cc === c)) { blocked = true; break; }
      }
    }
    if (!blocked) {
      blocked = this.tables(s.name).some((t) => area.r1 <= t.r2 && t.r1 <= area.r2 && area.c1 <= t.c2 && t.c1 <= area.c2);
    }
    if (!blocked) {
      cell.spill = area; // временно: формулы, вычисляемые ниже, уже видят этот разлив
      for (const f of this._anchors(s)) {
        if (f.cell === cell || f.cell.seq > cell.seq || f.r > area.r2 || f.c > area.c2) continue;
        if (!this._probe(s, f)) continue;
        const b = f.cell.spill;
        if (b && b !== area && area.r1 <= b.r2 && b.r1 <= area.r2 && area.c1 <= b.c2 && b.c1 <= area.c2) { blocked = true; break; }
      }
    }
    if (blocked) { cell.spill = null; cell.value = E.err('#SPILL!'); return; }
    // Формула (прямо или через другие ячейки) читала свою же область разлива — циклическая ссылка, как в Excel.
    if ((cell.skipped || []).some(([rr, cc]) => rr >= area.r1 && rr <= area.r2 && cc >= area.c1 && cc <= area.c2)) {
      cell.spill = null; cell.want = null; cell.value = 0;
      const id = s.name + '!' + E.addr(r, c);
      if (!this.circular.includes(id)) this.circular.push(id);
      return;
    }
    cell.spill = area;
  };

  const areaInfo = (sheet, a) => ({ anchor: E.addr(a.r1, a.c1), sheet, r1: a.r1, c1: a.c1, r2: a.r2, c2: a.c2 });

  Workbook.prototype.spillAt = function (sheet, ref) {
    const p = E.parseA1(String(ref).replace(/\$/g, ''));
    if (!p) return null;
    const s = this._sheet(sheet);
    const cell = s.cells.get(key(p.r, p.c));
    if (cell) {
      if (!cell.ast) return null;
      this.valueAt(s.name, p.r, p.c);
      return cell.spill ? areaInfo(s.name, cell.spill) : null;
    }
    const f = this._owner(s, p.r, p.c);
    return f ? areaInfo(s.name, f.cell.spill) : null;
  };

  Workbook.prototype.spills = function (sheet) {
    const s = this._sheet(sheet);
    const out = [];
    this._anchors(s).forEach((f) => {
      this.valueAt(s.name, f.r, f.c);
      if (f.cell.spill) out.push(areaInfo(s.name, f.cell.spill));
    });
    return out.sort((a, b) => a.r1 - b.r1 || a.c1 - b.c1);
  };

  Workbook.prototype.spillBlocked = function (sheet, ref) {
    const p = E.parseA1(String(ref).replace(/\$/g, ''));
    const s = this._sheet(sheet);
    const cell = p && s.cells.get(key(p.r, p.c));
    if (!cell || !cell.ast) return null;
    this.valueAt(s.name, p.r, p.c);
    return !cell.spill && cell.want ? areaInfo(s.name, cell.want) : null;
  };

  /* Значение E2#: ссылка на текущую область разлива. Формула без массива (или не формула) — #REF!,
     заблокированный разлив — #SPILL!, массив 1×1 — сама ячейка. */
  Workbook.prototype.spillRef = function (sheet, r, c) {
    const s = this._sheet(sheet);
    const cell = s.cells.get(key(r, c));
    if (!cell || !cell.ast) return E.err('#REF!');
    this.valueAt(s.name, r, c);
    if (cell.spill) return { type: 'ref', sheet: s.name, r1: cell.spill.r1, c1: cell.spill.c1, r2: cell.spill.r2, c2: cell.spill.c2 };
    if (cell.want) return E.err('#SPILL!');
    if (cell.isArr) return { type: 'ref', sheet: s.name, r1: r, c1: c, r2: r, c2: c };
    return E.err('#REF!');
  };

  Workbook.prototype.valueAt = function (sheet, r, c) {
    const s = this._sheet(sheet);
    const cell = s.cells.get(key(r, c));
    if (!cell) {
      const f = this._owner(s, r, c);
      return f ? f.cell.result.rows[r - f.r][c - f.c] : E.BLANK;
    }
    if (!cell.ast) return cell.value;
    if (cell.done) return cell.value;
    const id = s.name + '!' + E.addr(r, c);
    if (cell.busy) { // цикл: все ячейки от первой встречи до текущей — в цикле
      const i = this._stack.indexOf(id);
      if (this._probeBase != null && i >= 0 && i < this._probeBase) throw { probeAbort: true, cell }; // см. _probe
      this._stack.slice(i < 0 ? 0 : i).forEach((x) => this._inCycle.add(x));
      return 0;
    }
    if (this._depth > 400) return E.err('#CALC!'); // защита от слишком длинных цепочек ссылок
    cell.busy = true;
    this._stack.push(id);
    this._depth++;
    let v;
    try {
      const ctx = { wb: this, sheet: s.name, r, c };
      v = E.fx.deref(ctx, E.evaluate(cell.ast, ctx));
      cell.isArr = E.isArray(v);
      v = E.finalize(ctx, v);
    } catch (e) {
      if (!(e instanceof RangeError)) throw e;
      v = E.err('#CALC!'); // переполнение стека — не роняем пересчёт
    } finally {
      this._depth--;
      this._stack.pop();
      cell.busy = false;
    }
    if (this._inCycle.has(id)) {
      v = 0;
      this._inCycle.delete(id);
      if (!this.circular.includes(id)) this.circular.push(id);
    }
    cell.value = v;
    cell.done = true;
    if (E.isArray(v)) this._place(s, r, c, cell, v);
    return cell.value;
  };

  /* Формула вне ячеек: значение (пусто → 0) или { syntax: true, message }. */
  Workbook.prototype.evaluate = function (formula, sheet, at) {
    const ast = typeof formula === 'string' ? E.parse(formula) : formula;
    if (ast.syntax) return ast;
    const ctx = { wb: this, sheet: this.resolveSheet(sheet || 'Sheet1') || this.addSheet(sheet || 'Sheet1') };
    const p = at ? E.parseA1(String(at).replace(/\$/g, '')) : null;
    if (p) { ctx.r = p.r; ctx.c = p.c; }
    try { return E.finalize(ctx, E.evaluate(ast, ctx)); }
    catch (e) { if (e instanceof RangeError) return E.err('#CALC!'); throw e; }
  };

  const validName = (name) => /^[A-Za-z_\\][A-Za-z0-9_.\\]*$/.test(name) && !/^(TRUE|FALSE)$/i.test(name) &&
    !/^[A-Za-z]{1,3}\d+$/.test(name) && !/^R\d*C\d*$/i.test(name);

  Workbook.prototype.defineName = function (name, ref, sheet) {
    if (!validName(name)) throw new Error(App.t('engine.wb.badName', { name }));
    if (this.tablesMap.has(name.toLowerCase())) throw new Error(App.t('engine.wb.nameTakenByTable', { name }));
    const ast = E.parse(String(ref));
    if (ast.syntax) throw new Error(App.t('engine.wb.badNameRef', { name, message: ast.message }));
    this.names.set(name.toLowerCase(), { name, ast, sheet: sheet || this.sheets()[0] || 'Sheet1' });
    this._invalidate();
  };

  Workbook.prototype.hasName = function (name) {
    const lower = String(name).toLowerCase();
    return this.names.has(lower) || this.tablesMap.has(lower);
  };

  Workbook.prototype.evalName = function (name, ctx) {
    const lower = String(name).toLowerCase();
    if (this.tablesMap.has(lower)) return this.resolveStructured({ table: name, area: 'data', cols: null }, ctx); // Sales = Sales[]
    const def = this.names.get(lower);
    if (!def) return E.err('#NAME?');
    if (def.busy) return E.err('#NAME?');
    def.busy = true;
    try { return E.evaluate(def.ast, { wb: this, sheet: this.resolveSheet(def.sheet) || ctx.sheet, r: ctx.r, c: ctx.c }); }
    finally { def.busy = false; }
  };

  /* ---------- Таблицы ---------- */
  Workbook.prototype.defineTable = function (spec) {
    const name = String((spec && spec.name) || '');
    if (!validName(name)) throw new Error(App.t('engine.wb.badTableName', { name }));
    const lower = name.toLowerCase();
    if (this.names.has(lower) || this.tablesMap.has(lower)) throw new Error(App.t('engine.wb.nameTaken', { name }));
    const sheet = this.resolveSheet(spec.sheet || 'Sheet1') || this.addSheet(spec.sheet || 'Sheet1');
    const parts = String(spec.ref || '').replace(/\$/g, '').split(':');
    const a = E.parseA1(parts[0]), b = parts[1] ? E.parseA1(parts[1]) : null;
    if (!a || !b) throw new Error(App.t('engine.wb.badTableRange', { name, ref: spec.ref }));
    const r1 = Math.min(a.r, b.r), r2 = Math.max(a.r, b.r), c1 = Math.min(a.c, b.c), c2 = Math.max(a.c, b.c);
    const totals = !!spec.totals;
    const dataR1 = r1 + 1, dataR2 = r2 - (totals ? 1 : 0);
    if (dataR2 < dataR1) throw new Error(App.t('engine.wb.noDataRows', { name, ref: spec.ref }));
    const clash = [...this.tablesMap.values()].find((t) => t.sheet === sheet && r1 <= t.r2 && t.r1 <= r2 && c1 <= t.c2 && t.c1 <= c2);
    if (clash) throw new Error(App.t('engine.wb.overlap', { name, other: clash.name }));
    const t = { name, sheet, r1, c1, r2, c2, totals, dataR1, dataR2 };
    this.tablesMap.set(lower, t);
    this._invalidate();
    return t;
  };
  Workbook.prototype.table = function (name) { return this.tablesMap.get(String(name).toLowerCase()) || null; };
  Workbook.prototype.tables = function (sheet) {
    const all = [...this.tablesMap.values()];
    if (sheet == null) return all;
    const sh = this.resolveSheet(sheet);
    return all.filter((t) => t.sheet === sh);
  };
  Workbook.prototype.tableAt = function (sheet, r, c) {
    const sh = this.resolveSheet(sheet);
    return [...this.tablesMap.values()].find((t) => t.sheet === sh && r >= t.r1 && r <= t.r2 && c >= t.c1 && c <= t.c2) || null;
  };
  /* Имена столбцов — текст ячеек строки заголовков; пустой заголовок — ColumnN, как в Excel. */
  Workbook.prototype.tableColumns = function (t) {
    const out = [];
    for (let c = t.c1; c <= t.c2; c++) {
      const v = this.valueAt(t.sheet, t.r1, c);
      out.push(v === E.BLANK || v === '' ? 'Column' + (c - t.c1 + 1) : E.isError(v) ? v.code : E.toText(v));
    }
    return out;
  };

  /* Структурированная ссылка → обычная ссылка-диапазон.
     Неизвестная таблица/столбец, #Totals без строки итогов, [Col] вне таблицы → #REF! (настоящий Excel такую
     формулу ввести не даст — сообщит об ошибке; в движке она просто вычисляется в #REF!).
     #This Row / @ — строка ячейки формулы; вне строк данных таблицы → #VALUE!. */
  Workbook.prototype.resolveStructured = function (node, ctx) {
    let t;
    if (node.table == null) t = ctx.r != null ? this.tableAt(ctx.sheet, ctx.r, ctx.c) : null;
    else t = this.table(node.table);
    if (!t) return E.err('#REF!');
    let c1 = t.c1, c2 = t.c2;
    if (node.cols) {
      const names = this.tableColumns(t).map((x) => x.toLowerCase());
      const find = (n) => {
        let i = names.indexOf(String(n).toLowerCase());
        if (i < 0) i = names.indexOf(String(n).trim().toLowerCase());
        return i;
      };
      const i = find(node.cols[0]), j = find(node.cols[1]);
      if (i < 0 || j < 0) return E.err('#REF!');
      c1 = t.c1 + Math.min(i, j); c2 = t.c1 + Math.max(i, j);
    }
    let r1, r2;
    switch (node.area) {
      case 'all': r1 = t.r1; r2 = t.r2; break;
      case 'headers': r1 = r2 = t.r1; break;
      case 'totals': if (!t.totals) return E.err('#REF!'); r1 = r2 = t.r2; break;
      case 'headers+data': r1 = t.r1; r2 = t.dataR2; break;
      case 'data+totals': r1 = t.dataR1; r2 = t.r2; break;
      case 'thisRow':
        if (ctx.r == null || ctx.r < t.dataR1 || ctx.r > t.dataR2) return E.err('#VALUE!');
        r1 = r2 = ctx.r; break;
      default: r1 = t.dataR1; r2 = t.dataR2;
    }
    return { type: 'ref', sheet: t.sheet, r1, c1, r2, c2 };
  };

  /* Ячейка содержит формулу с SUBTOTAL (такие ячейки SUBTOTAL пропускает). */
  Workbook.prototype.isSubtotalCell = function (sheet, r, c) {
    const s = this.sheetsMap.get(String(sheet).toLowerCase());
    const cell = s && s.cells.get(key(r, c));
    return !!(cell && cell.subtotal);
  };

  /* data: { Sheet1: { A1: …, … }, Data: { … } } — значения как ввод в ячейку. */
  E.createWorkbook = function (data, opts) {
    const wb = new Workbook(opts);
    const sheets = data && Object.keys(data).length ? data : { Sheet1: {} };
    Object.keys(sheets).forEach((name) => wb.addSheet(name));
    if (!wb.resolveSheet('Sheet1') && !data) wb.addSheet('Sheet1');
    Object.keys(sheets).forEach((name) => {
      const cells = sheets[name] || {};
      Object.keys(cells).forEach((ref) => wb.set(name, ref, cells[ref]));
    });
    ((opts && opts.tables) || []).forEach((t) => wb.defineTable(t));
    ((opts && opts.names) || []).forEach((n) => wb.defineName(n.name, n.formula != null ? n.formula : n.ref, n.sheet));
    return wb;
  };
  E.Workbook = Workbook;
})();
