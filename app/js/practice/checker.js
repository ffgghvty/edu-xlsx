/*
 * Проверка решений заданий kind: 'formula' — по результату, а не по тексту формулы.
 *   App.checker.check(task, inputs) → { ok, stage, cells?, message }
 *     inputs — ввод автора в ячейках target, как набрано: { B6: '=SUM(B2:B5)' }.
 *     stage — 'ok' | 'empty' | 'syntax' | 'notFormula' | 'notFilled' | 'unsupported' | 'forbid' | 'visible' | 'hidden'.
 *     Флаги задания: singleFormula (по умолчанию true для диапазона — каждая ячейка = протяжка первой),
 *     autoVariant (по умолчанию true — добавляется скрытый вариант со сдвигом всех чисел листа вне target).
 *     cells — [{ ref, got, expected, ok }] на видимых данных (значения в формате toPlain).
 * Порядок: пусто → синтаксис → константа при requireFormula → одна формула (протяжка) → allow/forbid → видимые данные → каждый скрытый вариант.
 * Эталон для первой ячейки target — task.solution, для остальных — сдвиг (App.engine.shift), как при протяжке.
 * Сравнение: числа с допуском |a−b| ≤ 1e-9·max(1,|b|), пусто в результате = 0, текст — точно.
 * Разлив (task.spill: true): target — одна ячейка-якорь; сравнивается весь массив разлива (размер и значения):
 *   результат ячейки — plain-массив [[…]] области разлива (wb.spillAt) или скаляр, если формула не разлилась.
 *   predict с массивом-эталоном: ответ вводится массивом-константой {1,2;3,4} (фигурные скобки можно опустить).
 *   App.checker.targetRefs(target) → ['C2', 'C3', …] (по строкам), App.checker.expectedFormula(task, ref).
 *   App.checker.buildWorkbook(sheet, cells?) — книга задания из task.sheet: { cells, tables: [{ name, ref, totals? }],
 *     names: [{ name: 'Fact', formula: '=LAMBDA(n, …)' }] } (имена книги — в т. ч. именованные LAMBDA; вызовы этих имён
 *     в ответе — не «неизвестные функции» и не входят в allow/forbid)
 *   Флаги функций: forbid (+ forbidMessage), allow, require: ['LET'] — каждая обязана быть в формуле (+ requireMessage).
 *     на листе Sheet1 (cells — замена sheet.cells, например с вариантом и ответом). Единственное место, где
 *     задания строят книгу (formula, variants, predict, мини-лист в views/task.js).
 */
(function () {
  const App = (window.App = window.App || {});
  const E = App.engine;

  function targetRefs(target) {
    const parts = String(target || '').toUpperCase().replace(/\$/g, '').split(':');
    const a = E.parseA1(parts[0]);
    if (!a) return [];
    const b = parts[1] ? E.parseA1(parts[1]) || a : a;
    const out = [];
    for (let r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) {
      for (let c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) out.push(E.addr(r, c));
    }
    return out;
  }

  function expectedFormula(task, ref) {
    const first = E.parseA1(targetRefs(task.target)[0]);
    const p = E.parseA1(ref);
    return E.shift(task.solution, p.r - first.r, p.c - first.c);
  }

  const plainCell = (v) => { const x = E.toPlain(v); return x === null ? 0 : x; };
  function same(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
    if (Array.isArray(a) || Array.isArray(b)) {
      return Array.isArray(a) && Array.isArray(b) && a.length === b.length &&
        a.every((row, i) => Array.isArray(row) && Array.isArray(b[i]) && row.length === b[i].length && row.every((x, j) => same(x, b[i][j])));
    }
    return a === b;
  }

  function buildWorkbook(sheet, cells) {
    const data = Object.assign({}, cells || (sheet && sheet.cells) || {});
    const tables = ((sheet && sheet.tables) || []).map((t) => Object.assign({ sheet: 'Sheet1' }, t));
    const names = ((sheet && sheet.names) || []).map((n) => Object.assign({ sheet: 'Sheet1' }, n));
    const opts = {};
    if (tables.length) opts.tables = tables;
    if (names.length) opts.names = names;
    return E.createWorkbook({ Sheet1: data }, tables.length || names.length ? opts : undefined);
  }

  /* Ячейки строк заголовков таблиц задания (их не меняет автоматический вариант — иначе пропадут имена столбцов). */
  function headerRefs(sheet) {
    const out = [];
    ((sheet && sheet.tables) || []).forEach((t) => {
      const parts = String(t.ref || '').toUpperCase().replace(/\$/g, '').split(':');
      const a = E.parseA1(parts[0]), b = E.parseA1(parts[1] || parts[0]);
      if (!a || !b) return;
      for (let c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) out.push(E.addr(Math.min(a.r, b.r), c));
    });
    return out;
  }

  /* Значение ячейки с учётом разлива: якорь → plain-массив всей области, иначе — plain-скаляр. */
  function spillValue(wb, ref) {
    const a = wb.spillAt('Sheet1', ref);
    if (!a || a.anchor !== ref) return plainCell(wb.get('Sheet1', ref));
    const rows = [];
    for (let r = a.r1; r <= a.r2; r++) {
      const row = [];
      for (let c = a.c1; c <= a.c2; c++) row.push(plainCell(wb.get('Sheet1', E.addr(r, c))));
      rows.push(row);
    }
    return rows;
  }
  const sizeOf = (x) => (Array.isArray(x) ? x.length + '×' + (x[0] ? x[0].length : 0) : '1×1');

  /* Лист задания + переопределения варианта + формулы в ячейках target → значения target. */
  function compute(task, overrides, formulas) {
    const cells = Object.assign({}, (task.sheet && task.sheet.cells) || {}, overrides || {});
    Object.keys(formulas).forEach((ref) => { cells[ref] = formulas[ref]; });
    const wb = buildWorkbook(task.sheet, cells);
    const out = {};
    Object.keys(formulas).forEach((ref) => { out[ref] = task.spill ? spillValue(wb, ref) : plainCell(wb.get('Sheet1', ref)); });
    Object.defineProperty(out, 'circular', { value: wb.circular.slice(), enumerable: false });
    return out;
  }

  /* Автоматический скрытый вариант: все числа листа вне ответа меняются (x·1.37+1) — ловит подгонку под любую строку. */
  function autoVariant(task, refs) {
    const cells = (task.sheet && task.sheet.cells) || {};
    const out = {};
    const skip = refs.concat(headerRefs(task.sheet));
    Object.keys(cells).forEach((ref) => {
      if (skip.includes(ref.toUpperCase())) return;
      const v = cells[ref];
      let n = null;
      if (typeof v === 'number') n = v;
      else if (typeof v === 'string' && !/^['=]/.test(v) && !E.isErrorCode(v.trim())) n = E.parseNumber(v);
      if (n !== null) out[ref] = Math.round((n * 1.37 + 1) * 100) / 100;
    });
    return out;
  }

  const isBlankInput = (s) => s == null || String(s).trim() === '';
  const show = (x) => (x === null ? App.t('checker.empty') : typeof x === 'string' && !E.isErrorCode(x) ? '«' + x + '»' : Array.isArray(x) ? App.t('checker.array') : typeof x === 'number' ? E.numberToText(x) : String(x).toUpperCase());

  function check(task, inputs) {
    inputs = inputs || {};
    const refs = targetRefs(task.target);
    const fail = (stage, message, extra) => Object.assign({ ok: false, stage, message }, extra || {});
    if (!refs.length || !task.solution) return fail('empty', App.t('checker.noTarget'));

    const empty = refs.filter((r) => isBlankInput(inputs[r]));
    if (empty.length) {
      return fail('empty', empty.length === refs.length
        ? (refs.length === 1 ? App.t('checker.enterOne', { ref: refs[0] }) : App.t('checker.enterMany', { refs: task.target.toUpperCase() }))
        : App.t('checker.fillAll', { refs: empty.join(', ') }), { cells: empty.map((ref) => ({ ref, got: null, expected: null, ok: false })) });
    }

    const texts = {};
    refs.forEach((r) => { texts[r] = String(inputs[r]).replace(/\s+$/, ''); }); // ведущий пробел — уже не формула, как в ячейке

    for (const r of refs) {
      if (texts[r][0] !== '=') continue;
      const ast = E.parse(texts[r]);
      if (ast.syntax) return fail('syntax', App.t('checker.syntax', { ref: r, message: ast.message }));
    }

    if (task.requireFormula !== false) {
      const consts = refs.filter((r) => texts[r][0] !== '=');
      if (consts.length) {
        return fail('notFormula', App.t('checker.notFormula', { refs: consts.join(', ') }));
      }
      const rwb = buildWorkbook(task.sheet);
      if (E.refsOf(task.solution, { wb: rwb }).length) {
        const noRefs = refs.filter((r) => !E.refsOf(texts[r], { wb: rwb, at: r }).length);
        if (noRefs.length) return fail('notFormula', App.t('checker.noRefs', { refs: noRefs.join(', ') }));
      }
    }

    // Одна формула на диапазон: каждая ячейка — протяжка первой (иначе «$ без $» прошёл бы ручным вводом).
    if (refs.length > 1 && task.singleFormula !== false) {
      const p0 = E.parseA1(refs[0]);
      const norm = (x) => String(x).replace(/\s+/g, '').toUpperCase();
      const bad = refs.slice(1).filter((r) => {
        const p = E.parseA1(r);
        return norm(texts[r]) !== norm(texts[refs[0]][0] === '=' ? E.shift(texts[refs[0]], p.r - p0.r, p.c - p0.c) : texts[refs[0]]);
      });
      if (bad.length) {
        return fail('notFilled', App.t('checker.notFilled', { refs: bad.slice(0, 3).join(', ') + (bad.length > 3 ? '…' : ''), first: refs[0] }), { cells: bad.map((ref) => ({ ref, got: null, expected: null, ok: false })) });
      }
    }

    const fns = [];
    const own = ((task.sheet && task.sheet.names) || []).map((n) => String(n.name).toUpperCase()); // именованные LAMBDA задания
    refs.forEach((r) => E.functionsOf(texts[r]).forEach((f) => { if (!fns.includes(f) && !own.includes(f)) fns.push(f); }));
    const up = (a) => (a || []).map((x) => String(x).toUpperCase());
    const unknown = fns.filter((f) => !E.has(f));
    if (unknown.length) return fail('unsupported', App.t('checker.unsupported', { fns: unknown.join(', ') }));
    const forbidden = fns.filter((f) => up(task.forbid).includes(f));
    if (forbidden.length) return fail('forbid', task.forbidMessage || App.t('checker.forbid', { fns: forbidden.join(', ') }));
    const missingReq = up(task.require).filter((f) => !fns.includes(f));
    if (missingReq.length) return fail('forbid', task.requireMessage || App.t('checker.require', { fns: missingReq.join(', ') }));
    if (Array.isArray(task.allow)) {
      const extra = fns.filter((f) => !up(task.allow).includes(f));
      if (extra.length) return fail('forbid', App.t('checker.allowOnly', { allowed: task.allow.length ? up(task.allow).join(', ') : App.t('checker.operatorsOnly'), extra: extra.join(', ') }));
    }

    const solution = {};
    refs.forEach((r) => { solution[r] = expectedFormula(task, r); });

    const got = compute(task, null, texts);
    const exp = compute(task, null, solution);
    const cells = refs.map((ref) => ({ ref, got: got[ref], expected: exp[ref], ok: same(got[ref], exp[ref]) }));
    const wrong = cells.filter((c) => !c.ok);
    const circ = got.circular.map((x) => x.replace(/^.*!/, '')).filter((x) => refs.includes(x));
    if (wrong.length && circ.length) {
      return fail('visible', App.t('checker.circular', { ref: circ[0] }), { cells });
    }
    if (wrong.length && task.spill && refs.length === 1) {
      const w = wrong[0];
      if (sizeOf(w.got) !== sizeOf(w.expected)) {
        const spillErr = w.got === '#SPILL!' ? App.t('checker.spillBlocked') : '';
        return fail('visible', App.t('checker.spillSize', { got: sizeOf(w.got) + spillErr, expected: sizeOf(w.expected) }), { cells });
      }
      if (Array.isArray(w.got)) {
        let at = '';
        w.got.some((row, i) => row.some((x, j) => { if (!same(x, w.expected[i][j])) { at = E.addr(E.parseA1(w.ref).r + i, E.parseA1(w.ref).c + j) + ': ' + App.t('checker.insteadOf', { got: show(x), expected: show(w.expected[i][j]) }); return true; } return false; }));
        return fail('visible', App.t('checker.spillValues', { size: sizeOf(w.got), at }), { cells });
      }
    }
    if (wrong.length) {
      const w = wrong[0];
      const msg = refs.length === 1
        ? App.t('checker.wrongOne', { got: show(w.got), expected: show(w.expected) })
        : App.t('checker.wrongMany', { n: refs.length, wrong: wrong.length, ref: w.ref, got: show(w.got), expected: show(w.expected) });
      return fail('visible', msg, { cells });
    }

    const variants = (Array.isArray(task.variants) ? task.variants : []).concat(task.autoVariant === false ? [] : [autoVariant(task, refs)]);
    for (let i = 0; i < variants.length; i++) {
      const g = compute(task, variants[i], texts);
      const x = compute(task, variants[i], solution);
      if (refs.some((r) => !same(g[r], x[r]))) {
        return fail('hidden', App.t('checker.hidden'));
      }
    }
    return { ok: true, stage: 'ok', cells, message: App.t('checker.ok') };
  }

  /* ---------- Другие виды заданий: choice / multi / predict / excel ---------- */
  const okRes = (message) => ({ ok: true, stage: 'ok', message });
  const badRes = (message, stage) => ({ ok: false, stage: stage || 'wrong', message });

  /* Эталонное значение predict (формула на листе задания) и excel (refFormula по App.datasets[workbook]) — plain-значение. */
  function expectedValue(task) {
    let wb, sheet = 'Sheet1';
    if (task.kind === 'excel') {
      const data = App.datasets && App.datasets[task.workbook];
      if (!data) return { error: App.t('checker.noWorkbook', { name: task.workbook }) };
      wb = E.createWorkbook(data);
      sheet = Object.keys(data)[0];
    } else {
      wb = buildWorkbook(task.sheet);
    }
    const f = task.kind === 'excel' ? task.refFormula : task.formula;
    const v = wb.evaluate(f, sheet);
    if (v && v.syntax) return { error: App.t('checker.badSolution', { message: v.message }) };
    const plain = E.toPlain(v);
    return { value: plain === null ? 0 : plain };
  }

  /* Ввод автора для predict → значение: число / TRUE|FALSE / код ошибки / текст (кавычки по краям снимаются). */
  function parseAnswer(text) {
    const t = String(text == null ? '' : text).trim();
    if (/^(true|false)$/i.test(t)) return t.toLowerCase() === 'true';
    if (E.isErrorCode(t)) return t.toUpperCase();
    const n = E.parseNumber(/^-?\d+,\d+$/.test(t) ? t.replace(',', '.') : t);
    if (n !== null) return n;
    const q = /^"(.*)"$/s.exec(t);
    return q ? q[1].replace(/""/g, '"').trim() : t;
  }

  function sameAnswer(got, exp, tol) {
    if (typeof exp === 'number') {
      return typeof got === 'number' && Math.abs(got - exp) <= (tol != null ? tol : 1e-9 * Math.max(1, Math.abs(exp)));
    }
    if (typeof exp === 'boolean') return got === exp;
    if (typeof exp === 'string' && E.isErrorCode(exp)) return typeof got === 'string' && got.toUpperCase() === exp.toUpperCase();
    if (typeof exp === 'string') return typeof got === 'string' && !E.isErrorCode(got) && got.trim().toLowerCase() === exp.trim().toLowerCase();
    return false;
  }

  /* answer: choice — индекс; multi — массив индексов; predict/excel — строка ввода. → { ok, stage, message } */
  function checkAnswer(task, answer) {
    const kind = task.kind;
    if (kind === 'choice') {
      if (answer == null || answer === '') return badRes(App.t('checker.choice.empty'), 'empty');
      return Number(answer) === task.answer ? okRes(App.t('checker.right')) : badRes(App.t('checker.choice.wrong'));
    }
    if (kind === 'multi') {
      const got = (Array.isArray(answer) ? answer : []).map(Number).sort((a, b) => a - b);
      if (!got.length) return badRes(App.t('checker.multi.empty'), 'empty');
      const exp = (task.answer || []).slice().sort((a, b) => a - b);
      if (got.length === exp.length && got.every((x, i) => x === exp[i])) return okRes(App.t('checker.multi.ok'));
      return badRes(got.length < exp.length || got.some((x) => !exp.includes(x)) ? App.t('checker.multi.partial') : App.t('checker.multi.extra'));
    }
    if (kind === 'predict' || kind === 'excel') {
      if (answer == null || String(answer).trim() === '') return badRes(App.t('checker.answer.empty'), 'empty');
      const exp = expectedValue(task);
      if (exp.error) return badRes(exp.error, 'broken');
      if (kind === 'predict' && Array.isArray(exp.value)) {
        let t = String(answer).trim();
        if (t[0] !== '{') t = '{' + t + '}';
        const ast = E.parse('=' + t);
        if (ast.syntax || ast.type !== 'array') return badRes(App.t('checker.predict.arrayFormat'), 'format');
        const got = E.toPlain(E.array(ast.rows.map((r) => r.slice())));
        if (sizeOf(got) !== sizeOf(exp.value)) return badRes(App.t('checker.predict.size', { got: sizeOf(got), expected: sizeOf(exp.value) }));
        const eq = got.every((row, i) => row.every((x, j) => sameAnswer(x, exp.value[i][j])));
        return eq ? okRes(App.t('checker.right')) : badRes(App.t('checker.predict.values'));
      }
      const got = parseAnswer(answer);
      if (kind === 'excel') {
        if (typeof got !== 'number') return badRes(App.t('checker.excel.number'), 'format');
        const tol = task.tolerance != null ? task.tolerance : 0.005;
        return sameAnswer(got, exp.value, tol) ? okRes(App.t('checker.excel.ok')) : badRes(App.t('checker.excel.wrong'));
      }
      return sameAnswer(got, exp.value) ? okRes(App.t('checker.right')) : badRes(App.t('checker.predict.wrong'));
    }
    return badRes(App.t('checker.unknownKind', { kind }), 'broken');
  }

  App.checker = { check, checkAnswer, expectedValue, parseAnswer, targetRefs, expectedFormula, same, autoVariant, buildWorkbook, spillValue, sizeOf };
})();
