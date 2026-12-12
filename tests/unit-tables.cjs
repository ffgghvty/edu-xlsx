// Этап 8: таблицы книги и структурированные ссылки — API книги, разбор, refsOf/shift, проверка заданий с sheet.tables.
// Запуск: node tests/unit-tables.cjs
const assert = require('assert');
const { load, run, same } = require('./_harness.cjs');

const ENGINE = ['values', 'lexer', 'parser', 'evaluator', 'workbook', 'refs', 'functions/math', 'functions/statistical',
  'functions/logical', 'functions/text', 'functions/conditional', 'functions/lookup'].map((f) => 'js/engine/' + f + '.js');
const { App } = load(ENGINE.concat(['js/practice/checker.js']));
const E = App.engine, C = App.checker;
const P = (v) => E.toPlain(v);

const CELLS = { A1: 'Region', B1: 'Amount', A2: 'North', B2: 10, A3: 'South', B3: 20, A4: 'North', B4: 5, A5: 'East', B5: 7 };
const TASK = {
  id: 'unit-tbl-1', kind: 'formula', target: 'E2', solution: '=SUMIFS(Sales[Amount],Sales[Region],"North")',
  sheet: { cells: Object.assign({ D2: 'North' }, CELLS), tables: [{ name: 'Sales', ref: 'A1:B5' }], rows: 6, cols: 5 },
  variants: [{ A3: 'North', B2: 0 }, { B4: '' }]
};

run('Таблицы и структурированные ссылки', [
  ['defineTable: область, заголовки, итоги, поиск таблиц', () => {
    const wb = E.createWorkbook({ Sheet1: CELLS }, { tables: [{ name: 'Sales', ref: 'A1:B5' }] });
    const t = wb.table('sales');
    same(assert, [t.name, t.sheet, t.r1, t.c1, t.r2, t.c2, t.dataR1, t.dataR2, t.totals], ['Sales', 'Sheet1', 1, 1, 5, 2, 2, 5, false]);
    same(assert, wb.tableColumns(t), ['Region', 'Amount']);
    assert.strictEqual(wb.tableAt('Sheet1', 3, 2), t);
    assert.strictEqual(wb.tableAt('Sheet1', 6, 2), null);
    assert.strictEqual(wb.tables('Sheet1').length, 1);
    const t2 = wb.defineTable({ name: 'Tot', ref: 'D1:D4', totals: true });
    assert.strictEqual(t2.dataR2, 3);
    same(assert, wb.tableColumns(t2), ['Column1']);
  }],
  ['defineTable: ошибки — имя, пересечение, общее пространство с defineName, нет данных', () => {
    const wb = E.createWorkbook({ Sheet1: CELLS });
    wb.defineName('Rate', '=0.2');
    assert.throws(() => wb.defineTable({ name: 'rate', ref: 'D1:D3' }), /занято/);
    assert.throws(() => wb.defineTable({ name: 'B2', ref: 'D1:D3' }), /Недопустимое/);
    assert.throws(() => wb.defineTable({ name: 'My Table', ref: 'D1:D3' }), /Недопустимое/);
    assert.throws(() => wb.defineTable({ name: 'X', ref: 'D1' }), /Неверный диапазон/);
    assert.throws(() => wb.defineTable({ name: 'X', ref: 'D1:D2', totals: true }), /нет строк данных/);
    wb.defineTable({ name: 'Sales', ref: 'A1:B5' });
    assert.throws(() => wb.defineTable({ name: 'Other', ref: 'B2:C3' }), /пересекается/);
    assert.throws(() => wb.defineName('SALES', '=A1'), /занято/);
  }],
  ['разбор: AST sref и формы синтаксиса', () => {
    same(assert, E.parse('=Sales[Amount]'), { type: 'sref', table: 'Sales', area: 'data', cols: ['Amount', 'Amount'] });
    same(assert, E.parse('=[@[Unit price]]'), { type: 'sref', table: null, area: 'thisRow', cols: ['Unit price', 'Unit price'] });
    same(assert, E.parse('=T[@]'), { type: 'sref', table: 'T', area: 'thisRow', cols: null });
    same(assert, E.parse('=T[[#Data],[#Headers],[A]:[C]]').area, 'headers+data');
    same(assert, E.parse("=T[It''s]").cols, ["It's", "It's"]);
    same(assert, E.parse("=T['#N]").cols, ['#N', '#N']);
    assert.strictEqual(E.parse('=T[[#This  Row],[A]]').area, 'thisRow');
    ['=T[#Bad]', '=T[A', '=T[[A],[B]]', '=T[[#All],[#Totals]]', '=T[[#Headers]:[A]]'].forEach((f) => assert.ok(E.parse(f).syntax, f));
    // пересечение со структурированной ссылкой: пробел — оператор
    assert.strictEqual(E.parse('=T[A] T[@]').op, ' ');
  }],
  ['вычисление: ячейки с формулами таблицы, имя таблицы, итоги, пересчёт', () => {
    const wb = E.createWorkbook({ Sheet1: Object.assign({ C1: 'Double', C2: '=[@Amount]*2', C3: '=[@Amount]*2', C4: '=[@Amount]*2', C5: '=[@Amount]*2',
      A6: 'Total', B6: '=SUBTOTAL(109,[Amount])', C6: '=SUBTOTAL(109,[Double])', E1: '=SUM(Sales[Double])', E2: '=Sales[@Region]' }, CELLS) },
    { tables: [{ name: 'Sales', ref: 'A1:C6', totals: true }] });
    assert.strictEqual(P(wb.get('Sheet1', 'C3')), 40);
    assert.strictEqual(P(wb.get('Sheet1', 'B6')), 42);
    assert.strictEqual(P(wb.get('Sheet1', 'C6')), 84);
    assert.strictEqual(P(wb.get('Sheet1', 'E1')), 84);
    assert.strictEqual(P(wb.get('Sheet1', 'E2')), 'North');
    wb.set('Sheet1', 'B2', 100);
    assert.strictEqual(P(wb.get('Sheet1', 'C6')), 264);
    wb.set('Sheet1', 'B1', 'Sum'); // переименование заголовка — ссылки на старое имя → #REF!
    assert.strictEqual(P(wb.get('Sheet1', 'B6')), '#REF!');
    assert.ok(wb.isSubtotalCell('Sheet1', 6, 3) && !wb.isSubtotalCell('Sheet1', 2, 3));
    assert.strictEqual(P(wb.evaluate('=Sales[@Region]', 'Sheet1')), '#VALUE!'); // без ячейки формулы
  }],
  ['refsOf: структурированные ссылки по реальному диапазону; shift их не трогает', () => {
    const wb = E.createWorkbook({ Sheet1: CELLS }, { tables: [{ name: 'Sales', ref: 'A1:B5' }] });
    const f = '=SUMIFS(Sales[Amount],Sales[Region],D2)+SUM(Sales)+[@Amount]';
    const r = E.refsOf(f, { wb, sheet: 'Sheet1', at: 'B3' });
    same(assert, r.map((x) => x.ref), ['B2:B5', 'A2:A5', 'D2', 'A2:B5', 'B3']);
    assert.strictEqual(r[0].text, 'Sales[Amount]');
    assert.strictEqual(f.slice(r[1].start, r[1].end), 'Sales[Region]');
    // без книги — ссылки есть, но без координат
    const r2 = E.refsOf('=SUM(Sales[Amount])');
    assert.strictEqual(r2.length, 1); assert.strictEqual(r2[0].r1, null);
    // недописанная формула
    same(assert, E.refsOf('=SUM(Sales[Amount],Sales[Reg', { wb }).map((x) => x.ref), ['B2:B5']);
    assert.strictEqual(E.shift('=SUM(Sales[Amount])+[@Amount]*B2', 1, 1), '=SUM(Sales[Amount])+[@Amount]*C3');
    same(assert, E.functionsOf('=SUM(Sales[Amount])'), ['SUM']);
  }],
  ['SUBTOTAL: реестр, refArgsFrom, вложенные итоги', () => {
    assert.ok(E.has('SUBTOTAL'));
    assert.ok(E.parse('=SUBTOTAL(9,A1,2)').syntax);
    assert.ok(!E.parse('=SUBTOTAL(A1,A1:A3)').syntax);
    const wb = E.createWorkbook({ Sheet1: { A1: 1, A2: 2, A3: '=SUBTOTAL(9,A1:A2)', A4: '=SUBTOTAL(9,A1:A3)*1' } });
    assert.strictEqual(P(wb.get('Sheet1', 'A4')), 3);
    assert.strictEqual(P(wb.evaluate('=SUBTOTAL({9,2},A1:A4)')).length, 1);
  }],
  ['checker: задание с sheet.tables — верная формула проходит скрытые варианты, подгонка — нет', () => {
    assert.strictEqual(C.check(TASK, { E2: '=SUMIFS(Sales[Amount],Sales[Region],"North")' }).ok, true);
    assert.strictEqual(C.check(TASK, { E2: '=SUMIFS(Sales[Amount],Sales[Region],D2)' }).ok, true);
    assert.strictEqual(C.check(TASK, { E2: '=SUMIFS(B2:B5,A2:A5,"North")' }).ok, true);
    assert.strictEqual(C.check(TASK, { E2: '=sumifs(sales[amount],SALES[region],"north")' }).ok, true);
    const fit = C.check(TASK, { E2: '=Sales[[#Headers],[Amount]]&""' });
    assert.strictEqual(fit.ok, false);
    assert.strictEqual(C.check(TASK, { E2: '=B2+B4' }).stage, 'hidden');
    assert.strictEqual(C.check(TASK, { E2: '=15' }).stage, 'notFormula');
    // только имя таблицы — тоже ссылка (не «нет ни одной ссылки»)
    assert.notStrictEqual(C.check(TASK, { E2: '=SUM(Sales)' }).stage, 'notFormula');
  }],
  ['checker: вычисляемый столбец [@…], автовариант не трогает заголовки', () => {
    const task = { id: 'unit-tbl-2', kind: 'formula', target: 'C2:C5', solution: '=[@Amount]*2',
      sheet: { cells: Object.assign({ C1: 'Double' }, CELLS, { B1: 2024 }), tables: [{ name: 'Sales', ref: 'A1:C5' }] } };
    task.sheet.cells.B1 = '2024'; // числовой заголовок: автовариант не должен его менять
    task.solution = "=[@[2024]]*2";
    const inputs = Object.fromEntries(['C2', 'C3', 'C4', 'C5'].map((r) => [r, '=[@[2024]]*2']));
    assert.strictEqual(C.check(task, inputs).ok, true);
    assert.ok(!('B1' in C.autoVariant(task, C.targetRefs(task.target))));
    const bad = Object.fromEntries(['C2', 'C3', 'C4', 'C5'].map((r) => [r, '=20']));
    assert.strictEqual(C.check(task, bad).ok, false);
  }],
  ['buildWorkbook и predict с таблицами', () => {
    const wb = C.buildWorkbook(TASK.sheet);
    assert.ok(wb.table('Sales'));
    assert.strictEqual(P(wb.evaluate('=ROWS(Sales[#All])')), 5);
    const wb2 = C.buildWorkbook(TASK.sheet, { A1: 'Region', B1: 'Amount', B2: 1 });
    assert.strictEqual(P(wb2.evaluate('=SUM(Sales[Amount])')), 1);
    const pr = { id: 'unit-tbl-3', kind: 'predict', formula: '=SUM(Sales[Amount])', sheet: TASK.sheet };
    same(assert, C.expectedValue(pr), { value: 42 });
    assert.strictEqual(C.checkAnswer(pr, '42').ok, true);
    // задание без таблиц — как раньше
    assert.strictEqual(P(C.buildWorkbook({ cells: { A1: 3 } }).evaluate('=A1*2')), 6);
    assert.strictEqual(P(C.buildWorkbook(undefined).evaluate('=1')), 1);
  }]
]);
