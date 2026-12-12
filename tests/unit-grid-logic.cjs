// Этап 3: логика без браузера — shift / refsOf / functionsOf движка, App.checker, демо-задания.
const assert = require('assert');
const { load, run, same } = require('./_harness.cjs');

const ENGINE = ['values', 'lexer', 'parser', 'evaluator', 'workbook', 'refs', 'functions/math', 'functions/statistical', 'functions/logical']
  .map((f) => 'js/engine/' + f + '.js');
const { App } = load(ENGINE.concat(['js/data/tasks/registry.js', 'js/data/tasks/00-demo.js', 'js/practice/checker.js']));
const E = App.engine, C = App.checker;

const sumTask = App.tasks.get('demo-sum-1');
const fillTask = App.tasks.get('demo-fill-1');
const absTask = App.tasks.get('demo-abs-1');
const fillInputs = (f) => Object.fromEntries(['C2', 'C3', 'C4', 'C5', 'C6'].map((r, i) => [r, typeof f === 'function' ? f(i + 2) : f]));

run('Мини-лист: логика и проверка', [
  ['shift: относительные, смешанные, абсолютные', () => {
    assert.strictEqual(E.shift('=SUM(B2:B5)*$C$1+A$1+$A1', 1, 1), '=SUM(C3:C6)*$C$1+B$1+$A2');
    assert.strictEqual(E.shift('=B2/$B$7', 3, 0), '=B5/$B$7');
    assert.strictEqual(E.shift('=b2*1.2', 1, 0), '=B3*1.2');
  }],
  ['shift: строки, листы, столбцы и строки целиком не ломаются', () => {
    assert.strictEqual(E.shift('=A1&"A1"', 1, 0), '=A2&"A1"');
    assert.strictEqual(E.shift("='My Sheet'!A1+Data!$B2", 2, 1), "='My Sheet'!B3+Data!$B4");
    assert.strictEqual(E.shift('=SUM(A:A)+SUM(1:1)', 1, 1), '=SUM(B:B)+SUM(2:2)');
    assert.strictEqual(E.shift('=LOG10(A1)', 0, 0), '=LOG10(A1)');
    assert.strictEqual(E.shift('120', 5, 5), '120');
  }],
  ['shift: выход за лист → #REF!', () => {
    assert.strictEqual(E.shift('=A1+B2', -1, 0), '=#REF!+B1');
    assert.strictEqual(E.shift('=SUM(A1:B2)', 0, -1), '=SUM(#REF!)');
    assert.strictEqual(E.shift('=$A1', 0, -1), '=$A1');
    assert.ok(!E.parse(E.shift('=A1+B2', -1, 0)).syntax);
  }],
  ['refsOf: позиции, диапазоны, листы, недописанная формула', () => {
    const f = '=SUM(B2:$B$5, C1) + Data!A1';
    const r = E.refsOf(f);
    same(assert, r.map((x) => x.ref), ['B2:B5', 'C1', 'A1']);
    assert.strictEqual(f.slice(r[0].start, r[0].end), 'B2:$B$5');
    assert.strictEqual(f.slice(r[2].start, r[2].end), 'Data!A1');
    assert.strictEqual(r[2].sheet, 'Data');
    same(assert, [r[0].r1, r[0].c1, r[0].r2, r[0].c2], [2, 2, 5, 2]);
    same(assert, E.refsOf('=SUM(B2:B5, "abc').map((x) => x.ref), ['B2:B5']);
    same(assert, E.refsOf('=SUM(B2:').map((x) => x.ref), ['B2']);
    assert.strictEqual(E.refsOf('B2').length, 0);
  }],
  ['functionsOf: имена из AST без повторов, верхний регистр', () => {
    same(assert, E.functionsOf('=IF(sum(A1:A2)>1, ROUND(SUM(1),0), max(1))'), ['IF', 'SUM', 'ROUND', 'MAX']);
    same(assert, E.functionsOf('=SUM(A1'), ['SUM']);
    same(assert, E.functionsOf('=A1+"SUM(x)"'), []);
    same(assert, E.functionsOf('SUM(A1)'), []);
  }],
  ['checker: верная формула проходит (в т. ч. другой записью)', () => {
    for (const f of ['=SUM(B2:B5)', '=sum(b2:b5)', '=B2+B3+B4+B5', '=SUM(B2,B3,B4,B5)', '=SUM(B5:B2) ']) {
      const res = C.check(sumTask, { B6: f });
      assert.ok(res.ok, f + ': ' + res.message);
      assert.strictEqual(res.stage, 'ok');
    }
  }],
  ['checker: пусто, синтаксис', () => {
    assert.strictEqual(C.check(sumTask, {}).stage, 'empty');
    assert.strictEqual(C.check(sumTask, { B6: '  ' }).stage, 'empty');
    assert.strictEqual(C.check(sumTask, { B6: '=SUM(B2:B5' }).stage, 'syntax');
  }],
  ['checker: подогнанная константа и формула без ссылок', () => {
    const r1 = C.check(sumTask, { B6: '695' });
    assert.strictEqual(r1.stage, 'notFormula');
    assert.strictEqual(C.check(sumTask, { B6: '=695' }).stage, 'notFormula');
    assert.strictEqual(C.check(Object.assign({}, sumTask, { requireFormula: false }), { B6: '695' }).stage, 'hidden', 'без requireFormula константу ловят варианты');
  }],
  ['checker: число в формуле ловят скрытые варианты', () => {
    const res = C.check(sumTask, { B6: '=B2+340+B4+B5' });
    assert.strictEqual(res.stage, 'hidden');
    assert.ok(!/340|1000|75/.test(res.message), 'сообщение не раскрывает скрытые данные');
    assert.strictEqual(res.cells, undefined);
  }],
  ['checker: ссылка не на тот диапазон', () => {
    const res = C.check(sumTask, { B6: '=SUM(B2:B4)' });
    assert.strictEqual(res.stage, 'visible');
    same(assert, res.cells, [{ ref: 'B6', got: 545, expected: 695, ok: false }]);
    assert.strictEqual(C.check(sumTask, { B6: '=SUM(B1:B5)' }).stage, 'ok', 'заголовок-текст SUM пропускает');
    const circ = C.check(sumTask, { B6: '=SUM(B2:B6)' });
    assert.strictEqual(circ.stage, 'visible');
    assert.ok(/Циклическая/.test(circ.message));
  }],
  ['checker: forbid и allow', () => {
    const res = C.check(absTask, fillInputs((r) => `=B${r}/SUM($B$2:$B$6)`));
    assert.strictEqual(res.stage, 'forbid');
    assert.ok(/SUM/.test(res.message));
    const allowT = Object.assign({}, sumTask, { allow: [] });
    assert.strictEqual(C.check(allowT, { B6: '=SUM(B2:B5)' }).stage, 'forbid');
    assert.strictEqual(C.check(allowT, { B6: '=B2+B3+B4+B5' }).stage, 'ok');
  }],
  ['checker: протяжка C2:C6 — эталон сдвигается', () => {
    assert.strictEqual(C.expectedFormula(fillTask, 'C4'), '=B4*1.2');
    same(assert, C.targetRefs('C2:C6'), ['C2', 'C3', 'C4', 'C5', 'C6']);
    assert.ok(C.check(fillTask, fillInputs((r) => `=B${r}*1.2`)).ok);
    assert.ok(C.check(fillTask, fillInputs((r) => `=1.2*$B${r}`)).ok);
    const half = fillInputs((r) => `=B${r}*1.2`); delete half.C6;
    assert.strictEqual(C.check(fillTask, half).stage, 'empty');
    const same2 = C.check(fillTask, fillInputs('=B2*1.2')); // забыли протянуть: везде B2
    assert.strictEqual(same2.stage, 'notFilled');
    same(assert, same2.cells.filter((c) => !c.ok).map((c) => c.ref), ['C3', 'C4', 'C5', 'C6']);
  }],
  ['checker: $ в задании с итогом', () => {
    assert.ok(C.check(absTask, fillInputs((r) => `=B${r}/$B$7`)).ok);
    assert.ok(C.check(absTask, fillInputs((r) => `=B${r}/B$7`)).ok);
    const rel = C.check(absTask, fillInputs((r) => `=B${r}/B${r + 5}`)); // протянули без $
    assert.strictEqual(rel.stage, 'visible');
    assert.strictEqual(rel.cells[1].got, '#DIV/0!');
    const num = C.check(absTask, fillInputs((r) => `=B${r}/1500`));
    assert.strictEqual(num.stage, 'hidden');
  }],
  ['ревью 2: автовариант ловит подгонку одной строки протяжки', () => {
    const inp = fillInputs((r) => `=B${r}*1.2`);
    inp.C5 = '=B5*0+180';
    const res = C.check(Object.assign({}, fillTask, { singleFormula: false }), inp);
    assert.strictEqual(res.stage, 'hidden');
    const av = C.autoVariant(fillTask, C.targetRefs(fillTask.target));
    assert.strictEqual(av.B5, Math.round((150 * 1.37 + 1) * 100) / 100);
    assert.ok(!('A2' in av) && !('C2' in av), 'текст и ячейки ответа не трогаются');
    const off = Object.assign({}, fillTask, { singleFormula: false, autoVariant: false, variants: [] });
    assert.strictEqual(C.check(off, inp).stage, 'ok', 'autoVariant: false — без автоварианта');
    for (const t of [fillTask, absTask]) { // каждая строка target меняется хотя бы в одном ручном варианте
      C.targetRefs(t.target).forEach((r) => {
        const src = 'B' + r.slice(1);
        assert.ok(t.variants.some((v) => src in v), t.id + ': ни один вариант не меняет ' + src);
      });
    }
  }],
  ['ревью 3: одна формула на диапазон (singleFormula)', () => {
    const res = C.check(absTask, fillInputs((r) => `=B${r}/B7`));
    assert.strictEqual(res.stage, 'notFilled');
    assert.ok(/протяните/.test(res.message));
    assert.ok(C.check(absTask, fillInputs((r) => `= b${r} / $B$7`)).ok, 'регистр и пробелы не важны');
    assert.strictEqual(C.check(Object.assign({}, absTask, { singleFormula: false }), fillInputs((r) => `=B${r}/B7`)).stage, 'ok');
  }],
  ['ревью 4: ведущий пробел — константа, хвостовые пробелы обрезаются', () => {
    assert.strictEqual(C.check(sumTask, { B6: ' =SUM(B2:B5)' }).stage, 'notFormula');
    assert.ok(C.check(sumTask, { B6: '=SUM(B2:B5)  ' }).ok);
  }],
  ['демо-задания: эталоны проходят свою проверку, функции есть в движке', () => {
    for (const t of App.tasks.all().filter((x) => x.kind === 'formula')) {
      const inputs = Object.fromEntries(C.targetRefs(t.target).map((r) => [r, C.expectedFormula(t, r)]));
      const res = C.check(t, inputs);
      assert.ok(res.ok, t.id + ': ' + res.message);
      E.functionsOf(t.solution).forEach((f) => assert.ok(E.has(f), t.id + ': нет функции ' + f));
      assert.ok(Array.isArray(t.variants) && t.variants.length >= 1, t.id + ': нужны скрытые варианты');
      assert.strictEqual((t.hints || []).length, 3, t.id + ': три подсказки');
    }
  }]
]);
