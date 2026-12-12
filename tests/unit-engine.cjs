// Юнит-тесты движка формул: разбор, AST, книга, ввод, циклы, имена, листы (то, что неудобно в золотых JSON).
// Запуск: node tests/unit-engine.cjs
const assert = require('assert');
const { load, run, same } = require('./_harness.cjs');

const ENGINE = ['js/engine/values.js', 'js/engine/lexer.js', 'js/engine/parser.js', 'js/engine/evaluator.js',
  'js/engine/workbook.js', 'js/engine/functions/math.js', 'js/engine/functions/statistical.js', 'js/engine/functions/logical.js'];
const { App } = load(ENGINE);
const E = App.engine;
const P = (v) => E.toPlain(v);
const ev = (f, cells) => P(E.createWorkbook({ Sheet1: cells || {} }).evaluate(f));
const V1 = ['SUM', 'PRODUCT', 'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'ABS', 'INT', 'MOD', 'POWER', 'SQRT', 'AVERAGE', 'COUNT',
  'COUNTA', 'COUNTBLANK', 'MIN', 'MAX', 'MEDIAN', 'IF', 'AND', 'OR', 'NOT', 'XOR', 'IFERROR', 'IFNA', 'TRUE', 'FALSE'];

run('Движок: юнит', [
  ['реестр: все функции v1 на месте (26 имён: 10 math, 7 statistical, 9 logical)', () => {
    V1.forEach((n) => assert.ok(E.has(n), n));
    assert.ok(E.has('sum') && E.has('Sum') && !E.has('XLOOKUP'));
  }],
  ['AST: приоритет -2^2 и 1+2*3', () => {
    const a = E.parse('=-2^2');
    assert.strictEqual(a.type, 'binary'); assert.strictEqual(a.op, '^');
    assert.strictEqual(a.left.type, 'unary');
    const b = E.parse('=1+2*3');
    assert.strictEqual(b.op, '+'); assert.strictEqual(b.right.op, '*');
    assert.strictEqual(ev('=2^3^2'), 64);
    assert.strictEqual(ev('=1+2&3'), '33');
    assert.strictEqual(ev('=2*-3^2'), 18);
  }],
  ['AST: ссылки, диапазоны, листы, массивы', () => {
    same(assert, E.parse('=$B$2:A1'), { type: 'ref', sheet: null, r1: 1, c1: 1, r2: 2, c2: 2 });
    same(assert, E.parse("='My Sheet'!A1:B2"), { type: 'ref', sheet: 'My Sheet', r1: 1, c1: 1, r2: 2, c2: 2 });
    assert.strictEqual(E.parse('=A:B').whole, 'col');
    assert.strictEqual(E.parse('=2:3').whole, 'row');
    same(assert, E.parse('={1,-2;"a",TRUE}').rows, [[1, -2], ['a', true]]);
    assert.strictEqual(E.parse('=sum(1)').name, 'SUM');
    assert.strictEqual(E.parse('=Prices').type, 'name');
    assert.strictEqual(E.parse('=XFE1').type, 'name'); // за пределами листа — это имя, не ссылка
  }],
  ['синтаксические ошибки', () => {
    ['=', '=1+', '=(1', '=1)', '=SUM(', '=SUM()', '=ROUND(1)', '=ABS(1,2)', '={1,2;3}', '={A1}', '="abc', '=1 +* 2',
      '=COUNTBLANK(5)', '=IF(TRUE)', '=TRUE(1)', '=#FOO'].forEach((f) => {
      const r = E.parse(f);
      assert.ok(r.syntax, f + ' должна быть синтаксической ошибкой');
      assert.ok(/problem with this formula/.test(r.message));
    });
    assert.ok(!E.parse('=FOO(1)').syntax, 'неизвестная функция разбирается');
    assert.strictEqual(ev('=FOO(1)'), '#NAME?');
    assert.strictEqual(ev('=nosuchname'), '#NAME?');
  }],
  ['ввод в ячейку как в Excel', () => {
    const wb = E.createWorkbook({ Sheet1: { A1: '12', A2: "'12", A3: 'true', A4: '#N/A', A5: '1,000', A6: '50%', A7: 'abc', A8: '', A9: null } });
    assert.strictEqual(P(wb.get('Sheet1', 'A1')), 12);
    assert.strictEqual(P(wb.get('Sheet1', 'A2')), '12');
    assert.strictEqual(P(wb.get('Sheet1', 'A3')), true);
    assert.strictEqual(P(wb.get('Sheet1', 'A4')), '#N/A');
    assert.strictEqual(P(wb.get('Sheet1', 'A5')), 1000);
    assert.strictEqual(P(wb.get('Sheet1', 'A6')), 0.5);
    assert.strictEqual(P(wb.get('Sheet1', 'A7')), 'abc');
    assert.strictEqual(wb.get('Sheet1', 'A8'), E.BLANK);
    assert.strictEqual(wb.getInput('Sheet1', 'A2'), "'12");
    assert.strictEqual(wb.getInput('Sheet1', 'A1'), '12');
  }],
  ['пересчёт после set, формула в ячейке, пусто → 0', () => {
    const wb = E.createWorkbook({ Sheet1: { A1: 2, A2: '=A1*3', A3: '=A9' } });
    assert.strictEqual(P(wb.get('Sheet1', 'A2')), 6);
    wb.set('Sheet1', 'A1', '5');
    assert.strictEqual(P(wb.get('Sheet1', 'A2')), 15);
    assert.strictEqual(P(wb.get('Sheet1', 'A3')), 0);
    assert.strictEqual(wb.getInput('Sheet1', 'A2'), '=A1*3');
    const bad = wb.set('Sheet1', 'B1', '=1+');
    assert.ok(bad.syntax);
  }],
  ['циклические ссылки → 0 и wb.circular', () => {
    const wb = E.createWorkbook({ Sheet1: { A1: '=B1+1', B1: '=A1+1', C1: '=A1+10', D1: '=D1' } });
    assert.strictEqual(P(wb.get('Sheet1', 'C1')), 10);
    assert.strictEqual(P(wb.get('Sheet1', 'A1')), 0);
    assert.strictEqual(P(wb.get('Sheet1', 'D1')), 0);
    same(assert, wb.circular.slice().sort(), ['Sheet1!A1', 'Sheet1!B1', 'Sheet1!D1']);
    wb.set('Sheet1', 'B1', 1);
    assert.strictEqual(P(wb.get('Sheet1', 'A1')), 2);
    same(assert, wb.circular, []);
  }],
  ['листы: Data!A1, кавычки, регистр, несуществующий лист → #REF!', () => {
    const wb = E.createWorkbook({ Sheet1: { A1: 1 }, Data: { A1: 5, A2: 6 }, 'My Sheet': { B2: 7 } });
    assert.strictEqual(P(wb.evaluate('=Data!A1+data!A2')), 11);
    assert.strictEqual(P(wb.evaluate("='My Sheet'!B2*2")), 14);
    assert.strictEqual(P(wb.evaluate('=SUM(Data!A1:A2)')), 11);
    assert.strictEqual(P(wb.evaluate('=Nope!A1')), '#REF!');
    assert.strictEqual(P(wb.evaluate('=A1', 'Data')), 5);
  }],
  ['имена: defineName, регистр, формула-имя', () => {
    const wb = E.createWorkbook({ Sheet1: { B1: 10, B2: 20, B3: 30 } });
    wb.defineName('Prices', 'Sheet1!B1:B3');
    wb.defineName('Rate', '=0.1');
    assert.strictEqual(P(wb.evaluate('=SUM(prices)*Rate')), 6);
    wb.set('Sheet1', 'C1', '=MAX(Prices)');
    assert.strictEqual(P(wb.get('Sheet1', 'C1')), 30);
    assert.throws(() => wb.defineName('A1', 'B1'));
  }],
  ['целые столбцы и строки — в пределах занятой области', () => {
    const wb = E.createWorkbook({ Sheet1: { A1: 1, A2: 2, A5: 3, B1: 10, C1: 'x' } });
    assert.strictEqual(P(wb.evaluate('=SUM(A:A)')), 6);
    assert.strictEqual(P(wb.evaluate('=SUM(1:1)')), 11);
    assert.strictEqual(P(wb.evaluate('=COUNTBLANK(A:A)')), 2);
  }],
  ['массивы: поэлементно, broadcast, результат-массив', () => {
    const cells = { A1: 1, A2: 2, A3: 3 };
    same(assert, ev('=A1:A3*2', cells), [[2], [4], [6]]);
    same(assert, ev('={1,2}+{10;20}'), [[11, 12], [21, 22]]);
    same(assert, ev('={1,2,3}+{1,2}'), [[2, 4, '#N/A']]);
    same(assert, ev('=IF(A1:A3>1,"y","n")', cells), [['n'], ['y'], ['y']]);
    same(assert, ev('=ROUND({1.25,2.5},0)'), [[1, 3]]);
    same(assert, ev('=IFERROR(1/{1,0},"x")'), [[1, 'x']]);
    same(assert, ev('=A1:A2', { A1: 1 }), [[1], [0]]);
    assert.strictEqual(ev('=SUM(A1:A3*A1:A3)', cells), 14);
  }],
  ['пересечение (пробел) и #NULL!', () => {
    const cells = { A1: 1, B1: 2, A2: 3, B2: 4 };
    assert.strictEqual(ev('=A1:B2 B1:B2', cells) && P(E.createWorkbook({ Sheet1: cells }).evaluate('=SUM(A1:B2 B1:B2)')), 6);
    assert.strictEqual(ev('=A1 B2', cells), '#NULL!');
    assert.strictEqual(ev('= 1 + 2 '), 3);
  }],
  ['текст чисел: 15 значащих цифр, экспонента', () => {
    assert.strictEqual(E.numberToText(1 / 3), '0.333333333333333');
    assert.strictEqual(E.numberToText(0.1 + 0.2), '0.3');
    assert.strictEqual(E.numberToText(1e20), '1E+20');
    assert.strictEqual(E.numberToText(123456789012345680), '1.23456789012346E+17');
    assert.strictEqual(E.numberToText(-1.5), '-1.5');
    assert.strictEqual(E.numberToText(1e-10), '1E-10');
  }],
  ['ROUND с десятичной коррекцией, сравнение 15 цифр', () => {
    assert.strictEqual(ev('=ROUND(2.675,2)'), 2.68);
    assert.strictEqual(ev('=ROUND(1.005,2)'), 1.01);
    assert.strictEqual(ev('=ROUND(-2.5,0)'), -3);
    assert.strictEqual(ev('=ROUND(1234.5,-2)'), 1200);
    assert.strictEqual(ev('=ROUNDUP(0.1+0.2,1)'), 0.3);
    assert.strictEqual(ev('=0.1+0.2=0.3'), true);
  }],
  ['toPlain / fromPlain', () => {
    same(assert, P(E.fromPlain([[1, '#N/A'], [null, 'a']])), [[1, '#N/A'], [null, 'a']]);
    assert.strictEqual(E.isError(E.fromPlain('#div/0!')), true);
    assert.strictEqual(P(E.err('#NUM!')), '#NUM!');
    same(assert, P(E.parse('=1+')), { syntax: true });
  }],
  ['ограничения: огромный массив → #CALC!', () => {
    const wb = E.createWorkbook({ Sheet1: { A1: 1 } });
    assert.strictEqual(P(wb.evaluate('=SUM(A1:XFD1048576)')), '#CALC!');
  }],
  ['define: новая функция подключается и проверяет арность', () => {
    const { App: A2 } = load(ENGINE);
    A2.engine.define('TWICE', { min: 1, max: 1, impl: (args, ctx) => A2.engine.fx.numeric((x) => x * 2)(args, ctx) });
    assert.strictEqual(A2.engine.toPlain(A2.engine.createWorkbook().evaluate('=TWICE(4)')), 8);
    assert.ok(A2.engine.parse('=TWICE()').syntax);
  }],
  ['ревью 1: длинные цепочки и глубокая вложенность не роняют движок', () => {
    const cells = { A1: 1 };
    for (let r = 2; r <= 3000; r++) cells['A' + r] = '=A' + (r - 1) + '+1';
    const wb = E.createWorkbook({ Sheet1: cells });
    const v = P(wb.get('Sheet1', 'A3000'));
    assert.ok(v === '#CALC!' || v === 3000, 'получено ' + v);
    assert.strictEqual(P(wb.get('Sheet1', 'A300')), 300);
    assert.ok(E.parse('=' + '('.repeat(5000) + '1' + ')'.repeat(5000)).syntax);
    assert.ok(E.parse('=' + '-'.repeat(20000) + '1').syntax);
    assert.ok(E.parse('=' + 'ABS('.repeat(65) + '1' + ')'.repeat(65)).syntax, '65 уровней функций');
    assert.strictEqual(ev('=' + 'ABS('.repeat(64) + '-1' + ')'.repeat(64)), 1);
    assert.strictEqual(ev('=' + '('.repeat(100) + '2' + ')'.repeat(100)), 2);
    assert.ok(E.parse('=1' + '+1'.repeat(5000)).syntax, 'длиннее 8192 символов');
    assert.strictEqual(ev('=1' + '+1'.repeat(4000)), 4001);
  }],
  ['ревью 2: =1E309 не вводится', () => {
    assert.ok(E.parse('=1E309').syntax);
    assert.strictEqual(ev('=1E308'), 1e308);
  }],
  ['ревью 4: ROUND малых чисел и больших num_digits', () => {
    assert.strictEqual(ev('=ROUND(1E-20,20)'), 1e-20);
    assert.strictEqual(ev('=ROUND(1.23456E-20,22)'), 1.23e-20);
    assert.strictEqual(ev('=ROUND(2.5,100)'), 2.5);
    assert.strictEqual(ev('=ROUNDDOWN(1/3,20)'), E.round15(1 / 3));
    assert.strictEqual(ev('=ROUND(123.456,-400)'), 0);
  }],
  ['ревью 5: getInput сохраняет апостроф, когда он нужен', () => {
    const wb = E.createWorkbook({ Sheet1: { A1: "'=1+1", A2: "'TRUE", A3: "'#N/A", A4: "'-5", A5: "'+x", A6: "''x", A7: "' 12 ", A8: "'abc", A9: "'50%" } });
    const want = { A1: "'=1+1", A2: "'TRUE", A3: "'#N/A", A4: "'-5", A5: "'+x", A6: "''x", A7: "' 12 ", A8: 'abc', A9: "'50%" };
    Object.keys(want).forEach((k) => {
      assert.strictEqual(wb.getInput('Sheet1', k), want[k], k);
      const wb2 = E.createWorkbook({ Sheet1: { A1: wb.getInput('Sheet1', k) } });
      assert.strictEqual(P(wb2.get('Sheet1', 'A1')), P(wb.get('Sheet1', k)), 'повторный ввод ' + k);
    });
  }],
  ['ревью 6: сравнение текста — без регистра, по алфавиту, с диакритикой', () => {
    assert.strictEqual(ev('="a"<"B"'), true);
    assert.strictEqual(ev('="ABC"="abc"'), true);
    assert.strictEqual(ev('="apple"<"Banana"'), true);
    assert.strictEqual(ev('="é"="e"'), false);
    assert.strictEqual(ev('="Zebra">"apple"'), true);
  }],
  // ---------- date (этап 5, A2): система 1900, текст-даты, now, IFS/SWITCH, info ----------
  ['date: помощники системы 1900', () => {
    const D = load(ENGINE.concat(['js/engine/functions/date.js', 'js/engine/functions/info.js'])).App.engine;
    assert.strictEqual(D.dateToSerial(2025, 3, 15), 45731);
    assert.strictEqual(D.dateToSerial(1900, 2, 29), 60);
    assert.strictEqual(D.dateToSerial(1900, 3, 1), 61);
    assert.strictEqual(D.dateToSerial(2025, 13, 1), D.dateToSerial(2026, 1, 1));
    assert.strictEqual(D.dateToSerial(2025, 3, 0), D.dateToSerial(2025, 2, 28));
    same(assert, D.serialToDate(60), { y: 1900, m: 2, d: 29 });
    same(assert, D.serialToDate(59), { y: 1900, m: 2, d: 28 });
    same(assert, D.serialToDate(45731.9), { y: 2025, m: 3, d: 15 });
    assert.strictEqual(D.serialToDate(-1), null);
    ['2025-03-15', '3/15/2025', '15-Mar-2025', 'Mar 15, 2025', '15 March 2025'].forEach((t) => assert.strictEqual(D.parseDateText(t), 45731, t));
    assert.strictEqual(D.parseDateText('14:30'), 14.5 / 24);
    assert.strictEqual(D.parseDateText('2:30 PM'), 14.5 / 24);
    assert.strictEqual(D.parseDateText('2/29/2025'), null);
    assert.strictEqual(D.parseDateText('abc'), null);
  }],
  ['date: текст-дата в арифметике, TODAY/NOW из опции now', () => {
    const D = load(ENGINE.concat(['js/engine/functions/date.js'])).App.engine;
    const ev2 = (f, opts) => D.toPlain(D.createWorkbook({ Sheet1: {} }, opts).evaluate(f));
    assert.strictEqual(ev2('="2025-03-15"+0'), 45731);
    assert.strictEqual(ev2('=YEAR("3/15/2025")'), 2025);
    assert.strictEqual(ev2('=TODAY()', { now: 45731.5 }), 45731);
    assert.strictEqual(ev2('=NOW()', { now: 45731.5 }), 45731.5);
    assert.strictEqual(ev2('=TODAY()', { now: new Date(2025, 2, 15, 12, 0) }), 45731);
    assert.ok(D.getFn('NOW').volatile && D.getFn('TODAY').volatile);
    const live = ev2('=NOW()');
    assert.ok(live > 45000 && live < 2958466);
    const wb = D.createWorkbook({ Sheet1: { A1: '=NOW()' } });
    wb.get('Sheet1', 'A1'); wb.recalc();
    assert.strictEqual(typeof D.toPlain(wb.get('Sheet1', 'A1')), 'number');
  }],
  ['date: IFS/SWITCH лениво, IS-функции без приведения', () => {
    const D = load(ENGINE.concat(['js/engine/functions/info.js'])).App.engine;
    const ev2 = (f, cells) => D.toPlain(D.createWorkbook({ Sheet1: cells || {} }).evaluate(f));
    assert.strictEqual(ev2('=IFS(FALSE,1/0,TRUE,2)'), 2);
    assert.strictEqual(ev2('=IFS(TRUE,1,1/0,2)'), 1);
    assert.strictEqual(ev2('=IFS(FALSE,1)'), '#N/A');
    same(assert, ev2('=IFS(A1:A2>1,"big",TRUE,"small")', { A1: 1, A2: 5 }), [['small'], ['big']]);
    assert.strictEqual(ev2('=SWITCH(2,1,"a",2,"b")'), 'b');
    assert.strictEqual(ev2('=SWITCH("X","x","low","def")'), 'low');
    assert.strictEqual(ev2('=SWITCH("1",1,"num","def")'), 'def');
    assert.strictEqual(ev2('=SWITCH(3,1,"a")'), '#N/A');
    assert.strictEqual(ev2('=ISNUMBER("5")'), false);
    assert.strictEqual(ev2('=ISBLANK(A1)'), true);
    assert.strictEqual(ev2('=ISEVEN(TRUE)'), '#VALUE!');
  }],
  ['conditional: критерии E.makeCriterion', () => {
    const D = load(ENGINE.concat(['js/engine/functions/text.js', 'js/engine/functions/conditional.js'])).App.engine;
    const t = (c, v) => D.makeCriterion(c)(v);
    assert.ok(t(5, 5) && t(5, '5') && t('5', 5) && t('=5', '5') && !t(5, true) && !t(5, D.BLANK));
    assert.ok(t('>5', 6) && !t('>5', '6') && !t('>5', 5) && t('>=5', 5) && t('<5', -1) && t('<=5', 5));
    assert.ok(t('<>5', 4) && t('<>5', D.BLANK) && t('<>5', 'x') && !t('<>5', 5));
    assert.ok(t('APPLE', 'apple') && !t('apple', 'apples') && t('ap*', 'Apple pie') && t('?ear', 'pear') && !t('?ear', 'ear'));
    assert.ok(t('~*', '*') && !t('~*', 'a') && t('<>a*', 'banana') && !t('<>a*', 'ant'));
    assert.ok(t('<>', 'x') && t('<>', 0) && t('<>', '') && !t('<>', D.BLANK));
    assert.ok(t('=', D.BLANK) && !t('=', '') && t('', D.BLANK) && t('', '') && !t('', 0));
    assert.ok(t(D.BLANK, 0) && !t(D.BLANK, D.BLANK));
    assert.ok(t('>b', 'c') && !t('>b', 'a') && !t('>b', 5));
    assert.ok(t('>=2025-01-01', 45658) && !t('>=2025-01-01', 45657));
    assert.ok(t(true, true) && t('TRUE', true) && !t(true, 1) && t('<>FALSE', true));
    assert.ok(t('#N/A', D.err('#N/A')) && !t('#N/A', D.err('#DIV/0!')) && t(D.err('#DIV/0!'), D.err('#DIV/0!')));
    assert.ok(!t('>5', D.err('#N/A')) && !t('x', D.err('#N/A')));
  }],
  ['conditional: COUNTIF(S), SUMIF(S), AVERAGEIF(S), MAXIFS, MINIFS, SUMPRODUCT', () => {
    const D = load(ENGINE.concat(['js/engine/functions/text.js', 'js/engine/functions/conditional.js'])).App.engine;
    const cells = { A1: 'apple', A2: 'Pear', A3: 'apple', A4: 'plum', A5: null,
      B1: 10, B2: 20, B3: 30, B4: 'x', B5: 50, C1: 1, C2: 2, C3: 3, C4: 4, C5: 5, D1: '>15', E1: '=1/0' };
    const ev2 = (f) => D.toPlain(D.createWorkbook({ Sheet1: cells }).evaluate(f));
    assert.strictEqual(ev2('=COUNTIF(A1:A5,"apple")'), 2);
    assert.strictEqual(ev2('=COUNTIF(A1:A5,"p*")'), 2);
    assert.strictEqual(ev2('=COUNTIF(A1:A5,"")'), 1);
    assert.strictEqual(ev2('=COUNTIF(B1:B5,D1)'), 3);
    assert.strictEqual(ev2('=COUNTIF(B1:B5,">"&C2*10)'), 2);
    same(assert, ev2('=COUNTIF({1,2},1)'), { syntax: true }); // как Excel: формулу не ввести
    assert.strictEqual(ev2('=COUNTIF(IF(TRUE,{1,2}),1)'), '#VALUE!');
    same(assert, ev2('=COUNTIF(A1:A5,{"apple","plum"})'), [[2, 1]]);
    assert.strictEqual(ev2('=COUNTIFS(A1:A5,"apple",B1:B5,">15")'), 1);
    assert.strictEqual(ev2('=COUNTIFS(A1:A5,"apple",B1:B4,">15")'), '#VALUE!');
    assert.strictEqual(ev2('=SUMIF(A1:A5,"apple",B1:B5)'), 40);
    assert.strictEqual(ev2('=SUMIF(A1:A5,"apple",B1)'), 40); // sum_range растягивается до размера range
    assert.strictEqual(ev2('=SUMIF(B1:B5,">15")'), 100);
    assert.strictEqual(ev2('=SUMIF(A1:A5,"nope",B1:B5)'), 0);
    assert.strictEqual(ev2('=SUMIF(C1:C2,1,E1:E2)'), '#DIV/0!');
    assert.strictEqual(ev2('=SUMIF(C1:C2,2,E1:E2)'), 0);
    assert.strictEqual(ev2('=SUMIFS(B1:B5,A1:A5,"apple",C1:C5,">1")'), 30);
    assert.strictEqual(ev2('=SUMIFS(B1:B5,A1:A4,"apple")'), '#VALUE!');
    assert.strictEqual(ev2('=AVERAGEIF(A1:A5,"apple",B1:B5)'), 20);
    assert.strictEqual(ev2('=AVERAGEIF(A1:A5,"plum",B1:B5)'), '#DIV/0!');
    assert.strictEqual(ev2('=AVERAGEIFS(C1:C5,B1:B5,">=20")'), 10 / 3);
    assert.strictEqual(ev2('=MAXIFS(B1:B5,A1:A5,"apple")'), 30);
    assert.strictEqual(ev2('=MINIFS(B1:B5,A1:A5,"apple")'), 10);
    assert.strictEqual(ev2('=MAXIFS(B1:B5,A1:A5,"kiwi")'), 0);
    assert.strictEqual(ev2('=SUMPRODUCT(B1:B5,C1:C5)'), 390);
    assert.strictEqual(ev2('=SUMPRODUCT((A1:A5="apple")*C1:C5)'), 4);
    assert.strictEqual(ev2('=SUMPRODUCT((A1:A5="apple")*B1:B5)'), '#VALUE!'); // 0*"x" — ошибка, как в Excel
    assert.strictEqual(ev2('=SUMPRODUCT(B1:B5,C1:C4)'), '#VALUE!');
    assert.strictEqual(ev2('=SUMPRODUCT(C1:C2,E1:E2)'), '#DIV/0!');
    assert.strictEqual(ev2('=SUMPRODUCT({1,2,3})'), 6);
  }],
  // ---- lookup ----
  ['lookup: ссылки на выходе, ROW()/COLUMN() ячейки формулы, пропущенные аргументы', () => {
    const L = load(ENGINE.concat(['js/engine/functions/text.js', 'js/engine/functions/info.js', 'js/engine/functions/lookup.js'])).App.engine;
    const cells = { A1: 'apple', A2: 'Pear', A3: 'plum', B1: 10, B2: 20, B3: 30, C1: 1, C2: 2, C3: 3 };
    const ev3 = (f, c) => L.toPlain(L.createWorkbook({ Sheet1: c || cells }).evaluate(f));
    assert.strictEqual(ev3('=SUM(INDEX(B1:B3,2):INDEX(B1:B3,3))'), 50);
    assert.strictEqual(ev3('=SUM(XLOOKUP("pear",A1:A3,B1:C3))'), 22);
    assert.strictEqual(ev3('=SUM(CHOOSE(2,B1:B3,C1:C3))'), 6);
    assert.strictEqual(ev3('=SUM(OFFSET(A1,1,1,2,2))'), 55);
    assert.strictEqual(ev3('=SUM(INDIRECT("B1:B"&3))'), 60);
    assert.strictEqual(ev3('=INDIRECT("R2C2",FALSE)'), 20);
    assert.strictEqual(ev3('=INDIRECT("1+1")'), '#REF!');
    same(assert, ev3('=INDEX(A1:C3,,2)'), [[10], [20], [30]]);
    assert.strictEqual(ev3('=VLOOKUP("p*",A1:B3,2,)'), 20);
    assert.strictEqual(ev3('=VLOOKUP("pear",A1:B3,3,FALSE)'), '#REF!');
    assert.strictEqual(ev3('=MATCH(25,B1:B3)'), 2);
    assert.strictEqual(ev3('=ROWS(A:A)'), 1048576);
    assert.strictEqual(ev3('=ADDRESS(2,3,4,TRUE,"My Sheet")'), "'My Sheet'!C2");
    const wb = L.createWorkbook({ Sheet1: { D5: '=ROW()*100+COLUMN()', E1: '=D5' } });
    assert.strictEqual(L.toPlain(wb.get('Sheet1', 'E1')), 504);
    assert.strictEqual(L.toPlain(wb.get('Sheet1', 'D5')), 504);
  }],
  ['conditional: целые столбцы, чётность аргументов, скорость, #CALC!', () => {
    const D = load(ENGINE.concat(['js/engine/functions/text.js', 'js/engine/functions/conditional.js'])).App.engine;
    const cells = { A1: 'a', A2: 'b', A3: 'a', B1: 1, B2: 2, B3: 3, C1: 'x' };
    const ev2 = (f, c) => D.toPlain(D.createWorkbook({ Sheet1: c || cells }).evaluate(f));
    assert.strictEqual(ev2('=COUNTIF(A:A,"")'), 1048576 - 3);
    assert.strictEqual(ev2('=COUNTIF(A:A,"<>")'), 3);
    assert.strictEqual(ev2('=COUNTIFS(A:A,"",B:B,"")'), 1048576 - 3);
    assert.strictEqual(ev2('=SUMIF(A:A,"a",B:B)'), 4);
    assert.strictEqual(ev2('=SUMIF(A:A,"a",B1)'), 4);
    assert.strictEqual(ev2('=SUMIFS(B:B,A:A,"a")'), 4);
    assert.strictEqual(ev2('=SUMIFS(B:B,A1:A3,"a")'), '#VALUE!');
    assert.strictEqual(ev2('=COUNTIFS(A:A,"a",B1:B3,">0")'), '#VALUE!');
    assert.strictEqual(ev2('=COUNTIF(1:1,"")'), 16384 - 3);
    same(assert, ev2('=SUMIFS(B1:B3,A1:A3)'), { syntax: true });
    same(assert, ev2('=MAXIFS(B1:B3,A1:A3,"a",B1:B3)'), { syntax: true });
    same(assert, ev2('=COUNTIFS(A1:A3)'), { syntax: true });
    const big = {};
    for (let r = 1; r <= 2000; r++) big['B' + r] = 'w' + (r % 50) + 'x';
    const t0 = Date.now();
    assert.strictEqual(ev2('=SUM(COUNTIF(B1:B2000,"*"&B1:B2000))', big), 80000);
    assert.ok(Date.now() - t0 < 1500, 'COUNTIF 2000×2000: ' + (Date.now() - t0) + ' мс');
    const huge = {};
    for (let r = 1; r <= 8000; r++) huge['A' + r] = r;
    assert.strictEqual(ev2('=SUM(COUNTIF(A1:A8000,A1:A8000))', huge), '#CALC!');
  }],
  ['RAND, RANDBETWEEN, RANDARRAY: диапазоны, форма, источник случайности книги', () => {
    const seq = (xs) => { let i = 0; return () => xs[i++ % xs.length]; };
    const wb = (f, xs) => P(E.createWorkbook({ Sheet1: {} }, { random: seq(xs) }).evaluate(f));
    assert.strictEqual(wb('=RAND()', [0.25]), 0.25);
    assert.strictEqual(wb('=RANDBETWEEN(1,6)', [0]), 1);
    assert.strictEqual(wb('=RANDBETWEEN(1,6)', [0.999999]), 6);
    assert.strictEqual(wb('=RANDBETWEEN(-3,-1)', [0.5]), -2);
    same(assert, wb('=RANDARRAY(2,2)', [0, 0.5, 0.25, 0.75]), [[0, 0.5], [0.25, 0.75]]);
    same(assert, wb('=RANDARRAY(1,3,10,20)', [0, 0.5, 0.1]), [[10, 15, 11]]);
    same(assert, wb('=RANDARRAY(1,3,1,3,TRUE)', [0, 0.5, 0.99]), [[1, 2, 3]]);
    for (let i = 0; i < 200; i++) { // настоящий Math.random: всегда в границах
      const x = ev('=RANDBETWEEN(1,6)');
      assert.ok(Number.isInteger(x) && x >= 1 && x <= 6, String(x));
      const r = ev('=RAND()');
      assert.ok(r >= 0 && r < 1);
    }
    assert.ok(E.getFn('RAND').volatile && E.getFn('RANDBETWEEN').volatile && E.getFn('RANDARRAY').volatile);
  }],
  ['«;» как разделитель аргументов (русский / польский Excel); внутри {…} «;» — строки', () => {
    assert.strictEqual(ev('=SUM(1;2;3)'), 6);
    assert.strictEqual(ev('=IF(TRUE;"да";"нет")'), 'да');
    assert.strictEqual(ev('=ROUND(2.345;2)'), 2.35);
    assert.strictEqual(ev('=SUM(1,2;3)'), 6, 'смешанные разделители тоже принимаются');
    assert.strictEqual(ev('=IF(FALSE;1;)'), 0, 'пропущенный аргумент после «;»');
    assert.strictEqual(ev('=SUM(A1:A3;A1)', { A1: 1, A2: 2, A3: 3 }), 7);
    same(assert, ev('={1,2;3,4}'), [[1, 2], [3, 4]]);
    same(assert, ev('=SUM({1,2;3,4};10)'), 20);
    assert.ok(E.parse('=1;2').syntax, '«;» вне скобок функции — ошибка');
  }],
]);
