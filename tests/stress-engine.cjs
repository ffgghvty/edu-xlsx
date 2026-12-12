// Стресс движка формул: большие диапазоны, разливы, длинные и вложенные формулы, циклы, огромные строки.
// Условие: не падать исключением JS, не зависать (≤ 5 с на случай), результат — значение или ошибка Excel.
// Запуск: node tests/stress-engine.cjs
const assert = require('assert');
const { load, run, ENGINE } = require('./_harness.cjs');
const { App } = load(ENGINE);
const E = App.engine;
const P = (v) => E.toPlain(v);
const LIMIT = 5000, T0 = Date.now();
const isErr = (x) => typeof x === 'string' && /^#/.test(x) || (x && typeof x === 'object' && !Array.isArray(x));
function timed(fn) {
  const t = Date.now();
  const r = fn();
  const dt = Date.now() - t;
  assert.ok(dt <= LIMIT, `слишком долго: ${dt} мс`);
  return r;
}
const mk = (cells) => E.createWorkbook({ Sheet1: cells });
const g = (wb, ref) => P(wb.get('Sheet1', ref));
const nest = (n) => 'IF(TRUE,'.repeat(n) + '1' + ',0)'.repeat(n);
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('SUM по A1:A100000 при 10 000 заполненных', () => {
  const c = {};
  for (let i = 1; i <= 10000; i++) c['A' + i] = i;
  c.B1 = '=SUM(A1:A100000)'; c.B2 = '=COUNT(A:A)'; c.B3 = '=AVERAGE(A1:A100000)';
  const wb = timed(() => mk(c));
  assert.strictEqual(timed(() => g(wb, 'B1')), 50005000);
  assert.strictEqual(g(wb, 'B2'), 10000);
  assert.strictEqual(g(wb, 'B3'), 5000.5);
});
test('построение книги из 20 000 констант ≤ 5 с (wb.set не должен быть O(n²))', () => {
  const c = {};
  for (let i = 1; i <= 20000; i++) c['A' + i] = i;
  timed(() => mk(c));
});
test('SUM по 1 048 576 строкам пустого листа', () => {
  const wb = mk({ A1: '=SUM(A1:A1048576)', A2: '=COUNTA(B:B)' });
  assert.ok(g(wb, 'A1') === 0 || isErr(g(wb, 'A1')));
});
test('SEQUENCE(1000,100): 100 000 ячеек, углы и сумма', () => {
  const wb = mk({ A1: '=SEQUENCE(1000,100)', DA1: '=SUM(A1#)' });
  timed(() => g(wb, 'A1'));
  assert.strictEqual(g(wb, 'CV1000'), 100000);
  assert.strictEqual(g(wb, 'A1000'), 99901);
  assert.strictEqual(g(wb, 'DA1'), 100000 * 100001 / 2);
});
test('SORT/FILTER/UNIQUE на 10 000 строк', () => {
  const c = {};
  for (let i = 1; i <= 10000; i++) { c['A' + i] = (i * 7919) % 1000; c['B' + i] = i; }
  c.D1 = '=SORT(A1:A10000)'; c.E1 = '=ROWS(UNIQUE(A1:A10000))'; c.F1 = '=ROWS(FILTER(A1:B10000,A1:A10000>500))';
  c.G1 = '=INDEX(SORTBY(B1:B10000,A1:A10000,-1),1)';
  const wb = mk(c); // время построения книги — в отдельном тесте ниже
  assert.strictEqual(timed(() => g(wb, 'D1')), 0);
  assert.strictEqual(g(wb, 'D10000'), 999);
  assert.strictEqual(g(wb, 'E1'), 1000);
  assert.strictEqual(g(wb, 'F1'), 4990);
  assert.ok(typeof g(wb, 'G1') === 'number');
});
test('длинная формула ~8000 символов (сотни слагаемых)', () => {
  const f = '=' + Array.from({ length: 1600 }, (_, i) => String(i % 10)).join('+');
  assert.ok(f.length >= 3000);
  const wb = timed(() => mk({ A1: f }));
  const v = timed(() => g(wb, 'A1'));
  assert.ok(v === 7200 || isErr(v), 'значение ' + v); // сумма цифр 0..9 ×160 = 7200
  const f2 = '=SUM(' + Array.from({ length: 1000 }, (_, i) => 'A' + (i + 1)).join(',') + ')';
  const wb2 = mk({ A1: 1, A2: 2, B1: f2 });
  assert.ok(g(wb2, 'B1') === 3 || isErr(g(wb2, 'B1')));
});
for (const n of [50, 200, 1000]) {
  test(`вложенные IF ×${n}: значение или ошибка, не исключение`, () => {
    const wb = timed(() => mk({ A1: '=' + nest(n) }));
    const v = timed(() => g(wb, 'A1'));
    assert.ok(v === 1 || isErr(v), 'получено ' + JSON.stringify(v));
    if (n === 50) assert.strictEqual(v, 1);
  });
  test(`скобки ×${n}`, () => {
    const wb = timed(() => mk({ A1: '=' + '('.repeat(n) + '1' + ')'.repeat(n) }));
    const v = g(wb, 'A1');
    assert.ok(v === 1 || isErr(v), 'получено ' + JSON.stringify(v));
    if (n <= 200) assert.strictEqual(v, 1);
  });
}
test('несбалансированные скобки/мусор — ошибка, не исключение', () => {
  const wb = mk({ A1: '=' + '('.repeat(500), A2: '=' + ')'.repeat(500), A3: '=1+', A4: '=SUM(', A5: '="abc' });
  ['A1', 'A2', 'A3', 'A4', 'A5'].forEach((r) => assert.ok(isErr(g(wb, r)), r + ' → ' + JSON.stringify(g(wb, r))));
});
test('циклы: A1=B1,B1=A1; самоссылка; через диапазон; без зависания', () => {
  const wb = timed(() => mk({ A1: '=B1', B1: '=A1', C1: '=C1', D1: '=SUM(D1:D3)', D2: 1, E1: '=SUM(F1:F3)', F2: '=E1+1', G1: '=1+1' }));
  // как в Excel: циклическая ячейка даёт 0 и попадает в wb.circular
  ['A1', 'B1', 'C1', 'D1', 'E1', 'F2'].forEach((r) => assert.strictEqual(timed(() => g(wb, r)), 0, r));
  ['A1', 'B1', 'C1', 'D1', 'E1', 'F2'].forEach((r) => assert.ok(wb.circular.some((x) => x.endsWith('!' + r)), r + ' не в wb.circular: ' + wb.circular));
  assert.strictEqual(g(wb, 'G1'), 2);
  wb.set('Sheet1', 'B1', '5');
  assert.strictEqual(g(wb, 'A1'), 5, 'после разрыва цикла значение восстановилось');
});
test('цикл через разлив/INDIRECT/OFFSET не виснет', () => {
  const wb = timed(() => mk({ A1: '=SEQUENCE(A2)', A2: '=ROWS(A1#)', B1: '=INDIRECT("B1")', C1: '=OFFSET(C1,0,0)' }));
  ['A1', 'A2', 'B1', 'C1'].forEach((r) => timed(() => g(wb, r)));
});
test('огромные строки: REPT 32767, больше лимита, LEN/CONCAT', () => {
  const wb = timed(() => mk({ A1: '=REPT("a",32767)', A2: '=LEN(A1)', A3: '=REPT("a",32768)', A4: '=LEN(REPT("ab",1000000))',
    A5: '=LEN(CONCAT(A1,A1))', A6: '=A1&A1', A7: '=LEN(REPT("a",100000000))', A8: '=REPT("a",-1)', A9: '=LEN(TEXTJOIN(",",TRUE,SEQUENCE(10000)))' }));
  assert.strictEqual(g(wb, 'A2'), 32767);
  assert.ok(isErr(g(wb, 'A3')), 'REPT>32767 → ошибка, а не ' + String(g(wb, 'A3')).slice(0, 20));
  assert.ok(isErr(g(wb, 'A4')));
  assert.ok(isErr(g(wb, 'A5')) || g(wb, 'A5') <= 32767, 'CONCAT длиннее лимита Excel → #VALUE!');
  assert.ok(isErr(g(wb, 'A6')) || String(g(wb, 'A6')).length <= 32767);
  assert.ok(isErr(g(wb, 'A7')));
  assert.ok(isErr(g(wb, 'A8')));
  const l = g(wb, 'A9'); assert.ok(isErr(l) || l > 0);
});
test('цепочка A2=A1+1 … A5000 и пересчёт при смене A1', () => {
  const c = { A1: 1 };
  for (let i = 2; i <= 5000; i++) c['A' + i] = `=A${i - 1}+1`;
  const wb = timed(() => mk(c));
  const v = timed(() => g(wb, 'A5000'));
  assert.ok(v === 5000 || isErr(v), 'получено ' + JSON.stringify(v));
  if (v === 5000) { wb.set('Sheet1', 'A1', '10'); assert.strictEqual(timed(() => g(wb, 'A5000')), 5009); }
});
test('разлив на занятую ячейку → #SPILL!, большая область', () => {
  const wb = timed(() => mk({ A1: '=SEQUENCE(1000,100)', CV500: 'x' }));
  assert.ok(isErr(g(wb, 'A1')), 'ожидали #SPILL!, получено ' + JSON.stringify(g(wb, 'A1')));
});
test('экстремальные числа и даты не бросают исключений', () => {
  const wb = mk({ A1: '=1E308*10', A2: '=-1E308*10', A3: '=10^400', A4: '=POWER(0,-1)', A5: '=FACT(1000)', A6: '=DATE(1899,12,31)', A7: '=DATE(10000,1,1)',
    A8: '=TEXT(1E300,"0")', A9: '=ROUND(1E15+0.5,0)', A10: '=SEQUENCE(1E9)', A11: '=SEQUENCE(1,1E9)', A12: '=MOD(1,0)', A13: '=RANDARRAY(1000,1000)' });
  for (let i = 1; i <= 13; i++) timed(() => g(wb, 'A' + i));
  ['A1', 'A2', 'A3', 'A4', 'A5', 'A7', 'A10', 'A11', 'A12'].forEach((r) => assert.ok(isErr(g(wb, r)), r + ' → ' + JSON.stringify(g(wb, r))));
});
test('весь файл ≤ 60 с', () => assert.ok(Date.now() - T0 <= 60000));
run('stress-engine', tests);
