// Этап 9: разлив динамических массивов — книга (якорь, #SPILL!, E2#, зависимости), refsOf/shift, проверка заданий spill.
// Запуск: node tests/unit-spill.cjs
const assert = require('assert');
const { load, run, same } = require('./_harness.cjs');

const ENGINE = ['values', 'lexer', 'parser', 'evaluator', 'workbook', 'refs', 'functions/math', 'functions/statistical',
  'functions/logical', 'functions/text', 'functions/conditional', 'functions/lookup', 'functions/array', 'functions/array-shape'].map((f) => 'js/engine/' + f + '.js');
const { App } = load(ENGINE.concat(['js/practice/checker.js']));
const E = App.engine, C = App.checker;
const P = (v) => E.toPlain(v);
const mk = (cells, opts) => E.createWorkbook({ Sheet1: cells }, opts);
const g = (wb, ref) => P(wb.get('Sheet1', ref));
const col = (wb, refs) => refs.split(',').map((r) => g(wb, r));

const DATA = { A1: 'Name', B1: 'Score', A2: 'Ann', B2: 70, A3: 'Bob', B3: 40, A4: 'Cat', B4: 90, A5: 'Dan', B5: 55 };

const tests = [
  ['SEQUENCE разливается вниз: якорь и соседние', () => {
    const wb = mk({ A1: '=SEQUENCE(3)' });
    same(assert, col(wb, 'A1,A2,A3,A4'), [1, 2, 3, null]);
  }],
  ['двумерный разлив', () => {
    const wb = mk({ B2: '=SEQUENCE(2,3)' });
    same(assert, col(wb, 'B2,C2,D2,B3,D3,E2,B4'), [1, 2, 3, 4, 6, null, null]);
  }],
  ['getInput соседних ячеек пуст, якоря — формула', () => {
    const wb = mk({ A1: '=SEQUENCE(3)' });
    assert.strictEqual(wb.getInput('Sheet1', 'A2'), '');
    assert.strictEqual(wb.getInput('Sheet1', 'A1'), '=SEQUENCE(3)');
  }],
  ['spillAt: якорь и ячейка области, вне — null', () => {
    const wb = mk({ C3: '=SEQUENCE(2,2)' });
    same(assert, wb.spillAt('Sheet1', 'D4'), { anchor: 'C3', sheet: 'Sheet1', r1: 3, c1: 3, r2: 4, c2: 4 });
    assert.strictEqual(wb.spillAt('Sheet1', 'C3').anchor, 'C3');
    assert.strictEqual(wb.spillAt('Sheet1', 'E3'), null);
    assert.strictEqual(wb.spillAt('Sheet1', 'A1'), null);
  }],
  ['spills: список областей', () => {
    const wb = mk({ A1: '=SEQUENCE(2)', C1: '=SEQUENCE(1,2)', E1: '=1+1' });
    same(assert, wb.spills('Sheet1').map((a) => a.anchor), ['A1', 'C1']);
  }],
  ['массив 1×1 — скаляр, не разлив', () => {
    const wb = mk({ A1: '=SEQUENCE(1)' });
    assert.strictEqual(g(wb, 'A1'), 1);
    assert.strictEqual(wb.spillAt('Sheet1', 'A1'), null);
  }],
  ['#SPILL! от значения в области; соседние пусты', () => {
    const wb = mk({ A1: '=SEQUENCE(3)', A3: 'x' });
    same(assert, col(wb, 'A1,A2,A3'), ['#SPILL!', null, 'x']);
    assert.strictEqual(wb.spillAt('Sheet1', 'A2'), null);
    same(assert, wb.spillBlocked('Sheet1', 'A1'), { anchor: 'A1', sheet: 'Sheet1', r1: 1, c1: 1, r2: 3, c2: 1 });
  }],
  ['#SPILL! от формулы в области (даже ="")', () => {
    const wb = mk({ A1: '=SEQUENCE(3)', A2: '=""' });
    assert.strictEqual(g(wb, 'A1'), '#SPILL!');
  }],
  ['снятие препятствия возвращает разлив', () => {
    const wb = mk({ A1: '=SEQUENCE(3)', A3: 'x' });
    assert.strictEqual(g(wb, 'A1'), '#SPILL!');
    wb.set('Sheet1', 'A3', '');
    same(assert, col(wb, 'A1,A2,A3'), [1, 2, 3]);
  }],
  ['ввод в ячейку разлива = препятствие', () => {
    const wb = mk({ A1: '=SEQUENCE(3)' });
    assert.strictEqual(g(wb, 'A2'), 2);
    wb.set('Sheet1', 'A2', '5');
    same(assert, col(wb, 'A1,A2,A3'), ['#SPILL!', 5, null]);
  }],
  ['два разлива за одну ячейку: выигрывает введённый раньше', () => {
    const wb = mk({ C1: '=SEQUENCE(3)', A2: '=SEQUENCE(1,3)' }); // C2 — общая
    same(assert, col(wb, 'C1,C2,C3,A2,B2'), [1, 2, 3, '#SPILL!', null]);
    const wb2 = mk({ A2: '=SEQUENCE(1,3)', C1: '=SEQUENCE(3)' });
    same(assert, col(wb2, 'A2,B2,C2,C1,C3'), [1, 2, 3, '#SPILL!', null]);
  }],
  ['#SPILL! внутри таблицы; рядом с таблицей — разлив', () => {
    const wb = mk({ A1: 'H', A2: 1, A3: 2, B1: 'G', C1: '=SEQUENCE(2,2)' }, { tables: [{ name: 'T', ref: 'A1:B3' }] });
    assert.strictEqual(g(wb, 'C1'), 1);
    wb.set('Sheet1', 'B2', '=SEQUENCE(2)');
    assert.strictEqual(g(wb, 'B2'), '#SPILL!');
    wb.set('Sheet1', 'A4', '=SEQUENCE(1,3)'); // под таблицей
    assert.strictEqual(g(wb, 'C4'), 3);
  }],
  ['разлив пересекает таблицу сбоку → #SPILL!', () => {
    const wb = mk({ C1: 'H', C2: 1, A2: '=SEQUENCE(1,3)' }, { tables: [{ name: 'T', ref: 'C1:C2' }] });
    assert.strictEqual(g(wb, 'A2'), '#SPILL!');
  }],
  ['край листа → #SPILL!', () => {
    const wb = mk({ A1048575: '=SEQUENCE(3)', XFC1: '=SEQUENCE(1,5)' });
    assert.strictEqual(g(wb, 'A1048575'), '#SPILL!');
    assert.strictEqual(g(wb, 'XFC1'), '#SPILL!');
  }],
  ['оператор #: SUM(E2#), ROWS(E2#)', () => {
    const wb = mk({ E2: '=SEQUENCE(4)', G1: '=SUM(E2#)', G2: '=ROWS(E2#)' });
    same(assert, col(wb, 'G1,G2'), [10, 4]);
  }],
  ['# на листе: Sheet1!E2#', () => {
    const wb = E.createWorkbook({ Sheet1: { E2: '=SEQUENCE(3)' }, Data: { A1: '=SUM(Sheet1!E2#)' } });
    assert.strictEqual(P(wb.get('Data', 'A1')), 6);
  }],
  ['# без разлива → #REF!, заблокированный → #SPILL!', () => {
    const wb = mk({ A1: 5, B1: '=1+1', C1: '=SEQUENCE(2)', C2: 'x' });
    assert.strictEqual(P(wb.evaluate('=SUM(A1#)')), '#REF!');
    assert.strictEqual(P(wb.evaluate('=SUM(B1#)')), '#REF!');
    assert.strictEqual(P(wb.evaluate('=SUM(D9#)')), '#REF!');
    assert.strictEqual(P(wb.evaluate('=SUM(C1#)')), '#SPILL!');
  }],
  ['# следует за размером разлива', () => {
    const wb = mk(Object.assign({ D1: '=FILTER(A2:A5,B2:B5>50)', F1: '=ROWS(D1#)' }, DATA));
    assert.strictEqual(g(wb, 'F1'), 3);
    wb.set('Sheet1', 'B3', '99');
    assert.strictEqual(g(wb, 'F1'), 4);
  }],
  ['=D1# разливается копией', () => {
    const wb = mk({ A1: '=SEQUENCE(2)', C1: '=A1#*10' });
    same(assert, col(wb, 'C1,C2,C3'), [10, 20, null]);
  }],
  ['зависимость от разлива: ссылка на ячейку области и на диапазон', () => {
    const wb = mk({ A1: '=SEQUENCE(3)', B1: '=A3*2', B2: '=SUM(A1:A3)', B3: '=SUM(A:A)' });
    same(assert, col(wb, 'B1,B2,B3'), [6, 6, 6]);
    wb.set('Sheet1', 'A1', '=SEQUENCE(3,1,10)');
    same(assert, col(wb, 'B1,B2,B3'), [24, 33, 33]);
  }],
  ['формула выше-левее пустой ячейки не даёт ложного цикла', () => {
    const wb = mk({ A1: '=B5+1', B2: '=A1*2' });
    same(assert, col(wb, 'A1,B2'), [1, 2]);
    assert.strictEqual(wb.circular.length, 0);
    const wb2 = mk({ A1: '=SUM(B2:B5)', B2: 3, C1: '=A1+1' });
    same(assert, col(wb2, 'A1,C1'), [3, 4]);
    assert.strictEqual(wb2.circular.length, 0);
  }],
  ['цикл через #: формула в ячейке разлива ссылается на якорь', () => {
    const wb = mk({ A1: '=SEQUENCE(2)+B1', B1: '=SUM(A1#)' });
    assert.ok(wb.circular.length >= 0); // не падает
    g(wb, 'A1');
    assert.ok(wb.circular.length > 0);
  }],
  ['поэлементно: =A2:A5*B2:B5 разливается, SUM — число', () => {
    const wb = mk({ A2: 1, A3: 2, A4: 3, A5: 4, B2: 10, B3: 10, B4: 10, B5: 10, D2: '=A2:A5*B2:B5', E2: '=SUM(A2:A5*B2:B5)' });
    same(assert, col(wb, 'D2,D3,D4,D5,E2'), [10, 20, 30, 40, 100]);
  }],
  ['пустая ячейка в массиве → 0 в разливе', () => {
    const wb = mk({ A1: 1, A3: 3, C1: '=A1:A3' });
    same(assert, col(wb, 'C1,C2,C3'), [1, 0, 3]);
  }],
  ['FILTER без совпадений → #CALC!, if_empty', () => {
    const wb = mk(Object.assign({ D1: '=FILTER(A2:A5,B2:B5>100)', E1: '=FILTER(A2:A5,B2:B5>100,"нет")' }, DATA));
    same(assert, col(wb, 'D1,E1'), ['#CALC!', 'нет']);
  }],
  ['FILTER двух столбцов разливается 3×2', () => {
    const wb = mk(Object.assign({ D1: '=FILTER(A2:B5,B2:B5>50)' }, DATA));
    same(assert, col(wb, 'D1,E1,D2,E2,D3,E3,D4'), ['Ann', 70, 'Cat', 90, 'Dan', 55, null]);
  }],
  ['лексер/парсер: E2# и $E$2#, не путает с ошибками', () => {
    const ast = E.parse('=SUM($E$2#)');
    assert.ok(!ast.syntax);
    assert.strictEqual(ast.args[0].spill, true);
    assert.ok(!E.parse('=A1+#N/A').syntax);
    assert.ok(E.parse('=SUM(E2#)').args[0].spill);
  }],
  ['shift: E2# сдвигается как ссылка, $ фиксирует', () => {
    assert.strictEqual(E.shift('=SUM(E2#)', 1, 1), '=SUM(F3#)');
    assert.strictEqual(E.shift('=SUM($E$2#)+E2#', 2, 0), '=SUM($E$2#)+E4#');
    assert.strictEqual(E.shift('=Sheet1!E2#', 1, 0), '=Sheet1!E3#');
  }],
  ['refsOf: E2# — область разлива с wb, без wb — якорь', () => {
    const wb = mk({ E2: '=SEQUENCE(3,2)' });
    const [x] = E.refsOf('=SUM(E2#)', { wb, sheet: 'Sheet1' });
    same(assert, [x.ref, x.spill, x.r1, x.c1, x.r2, x.c2, x.start, x.end], ['E2#', true, 2, 5, 4, 6, 5, 8]);
    const [y] = E.refsOf('=SUM(E2#)');
    same(assert, [y.r1, y.r2], [2, 2]);
  }],
  ['functionsOf со ссылкой E2#', () => {
    same(assert, E.functionsOf('=SORT(UNIQUE(A2#))'), ['SORT', 'UNIQUE']);
  }],
  ['evaluate вне ячеек возвращает массив', () => {
    const wb = mk(DATA);
    same(assert, P(wb.evaluate('=SORT(B2:B5)')), [[40], [55], [70], [90]]);
  }],
  ['SORT по убыванию по 2-му столбцу, разлив', () => {
    const wb = mk(Object.assign({ D1: '=SORT(A2:B5,2,-1)' }, DATA));
    same(assert, col(wb, 'D1,D2,D3,D4,E1'), ['Cat', 'Ann', 'Dan', 'Bob', 90]);
  }],
  ['UNIQUE без регистра, первое написание', () => {
    const wb = mk({ A1: 'a', A2: 'B', A3: 'A', A4: 'b', A5: 'c', C1: '=UNIQUE(A1:A5)', D1: '=UNIQUE(A1:A5,,TRUE)' });
    same(assert, col(wb, 'C1,C2,C3,C4,D1,D2'), ['a', 'B', 'c', null, 'c', null]);
  }],
  ['пересчёт после правки данных обновляет размер разлива', () => {
    const wb = mk({ A1: 'x', A2: 'y', C1: '=UNIQUE(A1:A3)' });
    same(assert, col(wb, 'C1,C2,C3'), ['x', 'y', 0]);
    wb.set('Sheet1', 'A3', 'x');
    same(assert, col(wb, 'C1,C2,C3'), ['x', 'y', null]);
  }],
  ['checker: spill-задание с FILTER проходит', () => {
    const task = { id: 'u-sp-1', kind: 'formula', target: 'D2', spill: true, solution: '=FILTER(A2:B9,B2:B9>50)',
      sheet: { cells: { A1: 'Name', B1: 'Score', A2: 'Ann', B2: 70, A3: 'Bob', B3: 40, A4: 'Cat', B4: 90, A5: 'Dan', B5: 55,
        A6: 'Eve', B6: 20, A7: 'Fay', B7: 61, A8: 'Gus', B8: 50, A9: 'Hal', B9: 80 } },
      variants: [{ B3: 51, B8: 51 }, { B2: 1, B4: 1, B5: 1, B7: 1, B9: 1 }] };
    const res = C.check(task, { D2: '=FILTER(A2:B9,B2:B9>50)' });
    assert.ok(res.ok, res.message);
    same(assert, res.cells[0].got, [['Ann', 70], ['Cat', 90], ['Dan', 55], ['Fay', 61], ['Hal', 80]]);
    // эквивалентная формула
    assert.ok(C.check(task, { D2: '=FILTER(A2:B9,B2:B9>=51)' }).ok);
    // подогнанный массив-константа — notFormula / hidden
    const fake = C.check(Object.assign({}, task, { requireFormula: false }), { D2: '={"Ann",70;"Cat",90;"Dan",55;"Fay",61;"Hal",80}' });
    assert.ok(!fake.ok);
    assert.strictEqual(fake.stage, 'hidden');
    // подгонка формулой под видимые данные: >54 видно так же, но на варианте с 51 — нет
    const fit = C.check(task, { D2: '=FILTER(A2:B9,B2:B9>54)' });
    assert.strictEqual(fit.stage, 'hidden');
  }],
  ['checker: разный размер — сообщение «3×1, ожидается …»', () => {
    const task = { id: 'u-sp-2', kind: 'formula', target: 'D2', spill: true, solution: '=FILTER(A2:A5,B2:B5>50)', sheet: { cells: DATA } };
    const res = C.check(task, { D2: '=FILTER(A2:A5,B2:B5>60)' });
    assert.strictEqual(res.stage, 'visible');
    assert.ok(/2×1, ожидается 3×1/.test(res.message), res.message);
    const res2 = C.check(task, { D2: '=FILTER(B2:B5,B2:B5>50)' });
    assert.ok(/значения отличаются/.test(res2.message), res2.message);
  }],
  ['checker: #SPILL! от данных листа в области — сообщение', () => {
    const task = { id: 'u-sp-3', kind: 'formula', target: 'D2', spill: true, solution: '=FILTER(A2:A5,B2:B5>50)', sheet: { cells: DATA } };
    const res = C.check(task, { D2: '=A2:A5' });
    assert.strictEqual(res.stage, 'visible');
    assert.ok(/4×1/.test(res.message));
  }],
  ['checker: predict с массивом', () => {
    const task = { id: 'u-sp-4', kind: 'predict', formula: '=SEQUENCE(2,2)', sheet: { cells: {} } };
    assert.ok(C.checkAnswer(task, '{1,2;3,4}').ok);
    assert.ok(C.checkAnswer(task, '1,2;3,4').ok);
    assert.ok(!C.checkAnswer(task, '{1,2,3,4}').ok);
    assert.strictEqual(C.checkAnswer(task, 'abc(').stage, 'format');
  }],
  ['SORTBY и SORT(UNIQUE(FILTER())) разливаются', () => {
    const wb = mk(Object.assign({ D1: '=SORTBY(A2:A5,B2:B5,-1)', E1: '=SORT(UNIQUE(FILTER(A2:A5,B2:B5>50)),,-1)' }, DATA));
    same(assert, col(wb, 'D1,D2,D3,D4,E1,E2,E3,E4'), ['Cat', 'Ann', 'Dan', 'Bob', 'Dan', 'Cat', 'Ann', null]);
  }],
  ['SUM(A:A) рядом с формулой без ложного цикла; A:A видит разлив', () => {
    const wb = mk({ A1: '=SEQUENCE(4)', C1: '=SUM(A:A)', D1: '=C1/2' });
    same(assert, col(wb, 'C1,D1'), [10, 5]);
    assert.strictEqual(wb.circular.length, 0);
  }],
  ['ревью 1: доля от итога по целому столбцу — без ложного цикла', () => {
    const wb = mk({ B1: 'v', B2: 10, B3: 20, B4: 30, B5: 40, G1: '=SUM(B:B)', G2: '=B2:B5/G1' });
    same(assert, col(wb, 'G1,G2,G5'), [100, 0.1, 0.4]);
    same(assert, wb.circular, []);
  }],
  ['ревью 2: пустая ячейка ниже-правее якоря-кандидата, зависящего от читающей — без ложного цикла', () => {
    const wb = mk({ A2: 'x', A3: 'y', C2: '=IF(F2="",0,F2)', C3: '=IF(F3="",0,F3)', B1: '=SUM(C2:C3)', A1: '=B1+SEQUENCE(1,1)' });
    same(assert, col(wb, 'A1,B1,C2'), [1, 0, 0]);
    same(assert, wb.circular, []);
    const wb2 = mk({ A1: '=SUMIF(C1:C3,">0")', C1: '=B5', C2: 1 });
    same(assert, col(wb2, 'A1,C1'), [1, 0]);
    same(assert, wb2.circular, []);
  }],
  ['ревью 2: настоящий цикл через область разлива ловится', () => {
    const wb = mk({ A1: '=SEQUENCE(3)+B1', B1: '=A2' }); // B1 читает A2 — область разлива A1, а A1 зависит от B1
    g(wb, 'B1'); g(wb, 'A1');
    assert.ok(wb.circular.includes('Sheet1!A1'), JSON.stringify(wb.circular));
    const wb2 = mk({ A1: '=SEQUENCE(3)+B1', B1: '=A2' });
    assert.strictEqual(g(wb2, 'A1'), 0);
    assert.ok(wb2.circular.includes('Sheet1!A1'));
  }],
  ['ревью 3: VSTACK(1,2) и HSTACK(A1,B1) разливаются', () => {
    const wb = E.createWorkbook({ Sheet1: { A1: '=VSTACK(1,2)', C1: 5, D1: 6, C3: '=HSTACK(C1,D1)' } });
    if (!E.has('VSTACK')) return; // array-shape.js не загружен в этом тесте
    same(assert, col(wb, 'A1,A2,C3,D3'), [1, 2, 5, 6]);
  }],
  ['ревью 4: формула читает свою область разлива → цикл, 0', () => {
    const wb = mk({ A1: '=SEQUENCE(3)+A2' });
    same(assert, col(wb, 'A1,A2'), [0, null]);
    same(assert, wb.circular, ['Sheet1!A1']);
    const wb2 = mk({ A1: '=SEQUENCE(3)*SUM(A1:A3)' }); // через диапазон
    assert.strictEqual(g(wb2, 'A1'), 0);
    assert.ok(wb2.circular.length > 0);
  }],
  ['spillValue: скаляр без разлива', () => {
    const wb = mk({ A1: '=1+1' });
    assert.strictEqual(C.spillValue(wb, 'A1'), 2);
    same(assert, C.sizeOf([[1], [2]]), '2×1');
  }]
];

run('Разлив (spill)', tests);
