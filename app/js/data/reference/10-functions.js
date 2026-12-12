/* Справочник «Функции»: Math & trig, Statistical, Logical, Lookup & reference. id статьи = имя функции в нижнем регистре. */
App.reference.category({
  id: 'math',
  title: 'Математические функции',
  order: 10,
  description: 'Суммы, округление, арифметика.',
  entries: [
    {
      id: 'sum', kind: 'function', name: 'SUM', names: { ru: 'СУММ' }, title: 'SUM',
      summary: 'Складывает числа из аргументов и диапазонов.',
      syntax: 'SUM(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Первое число или [[range|диапазон]] для сложения.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число — сумма аргументов. Текст и логические значения внутри диапазонов пропускаются.',
      description: 'Самая частая функция Excel. Быстро вставить: {{Home › AutoSum}}.',
      examples: [
        { formula: '=SUM(A1:A3)', sheet: [[1], [2], [3]], result: '6', explain: 'Складываются три ячейки.' },
        { formula: '=SUM(A1:A3)', sheet: [[1], ['n/a'], [3]], result: '4', explain: 'Текст в диапазоне пропущен.' }
      ],
      notes: ['Число, записанное текстом внутри диапазона, не складывается; прямым аргументом `"3"` — приводится к числу.', 'Ошибка в любой ячейке диапазона даёт ту же ошибку.'],
      related: ['sumif', 'sumifs', 'average', 'product'], keywords: ['сумма', 'сложить', 'итого'], engine: true
    },
    {
      id: 'sumif', kind: 'function', name: 'SUMIF', names: { ru: 'СУММЕСЛИ' }, title: 'SUMIF',
      summary: 'Складывает ячейки, подходящие под одно условие.',
      syntax: 'SUMIF(range, criteria, [sum_range])',
      args: [{ name: 'range', desc: 'Где проверять условие.' }, { name: 'criteria', desc: 'Условие: число, текст, ссылка на ячейку или выражение вроде `">10"`.' }, { name: 'sum_range', desc: 'Необязательно: что складывать, если не сам `range`. Размер берётся от левой верхней ячейки.' }],
      returns: 'Число — сумма подходящих ячеек.',
      description: 'Версия `SUMIFS` с одним условием. В `SUMIF` диапазон суммирования идёт **последним**, в `SUMIFS` — первым. Критерии: `5` или `"мёд"` — равно (без учёта регистра); `">10"`, `"<=5"`, `"<>0"` — сравнение; `"<>"` — непустые; `""` — пустые; `"м*"`, `"?ёд"` — подстановки (`*` — любая цепочка, `?` — один символ). Условие по ячейке: `">"&D1`. Условие по дате: `">="&DATE(2025,3,1)`.',
      examples: [
        { formula: '=SUMIF(A1:A3,">1")', sheet: [[1], [5], [2]], result: '7', explain: 'Складываются сами значения больше 1: 5 и 2.' },
        { formula: '=SUMIF(A1:A4,"Мёд",B1:B4)', sheet: [['Мёд', 10], ['Чай', 20], ['мёд', 30], ['Кофе', 5]], result: '40', explain: 'Регистр не важен: «Мёд» и «мёд».' },
        { formula: '=SUMIF(A1:A4,"м*",B1:B4)', sheet: [['Мёд', 10], ['Чай', 20], ['Мак', 30], ['Кофе', 5]], result: '40', explain: 'Подстановка `*`: всё, что начинается на «м».' },
        { formula: '=SUMIF(A1:A3,">"&C1)', sheet: [[1, '', 2], [5], [3]], result: '8', explain: 'Порог берётся из ячейки C1 (2): складываются 5 и 3.' }
      ],
      notes: ['Число, записанное текстом, в `range` условием `">1"` не сравнивается как число и не попадёт в сумму.', 'Нет подходящих — результат `0`, не ошибка.'],
      related: ['sumifs', 'sum', 'countif', 'averageif'], keywords: ['сумма по условию', 'sumif', 'суммировать если', 'критерий'], engine: true
    },
    {
      id: 'sumifs', kind: 'function', name: 'SUMIFS', names: { ru: 'СУММЕСЛИМН' }, title: 'SUMIFS',
      summary: 'Складывает ячейки, подходящие под несколько условий сразу.',
      syntax: 'SUMIFS(sum_range, criteria_range1, criteria1, [criteria_range2, criteria2], …)',
      args: [{ name: 'sum_range', desc: 'Что складывать.' }, { name: 'criteria_range1', desc: 'Где проверять первое условие.' }, { name: 'criteria1', desc: 'Условие: число, текст, ссылка или выражение вроде `">10"`.' }, { name: 'criteria_range2, criteria2, …', desc: 'Необязательно: следующие пары. Все условия связаны через **И**.' }],
      returns: 'Число — сумма строк, где выполнены все условия.',
      description: 'Сумма с несколькими условиями «И». Все диапазоны должны быть **одного размера**, иначе `#VALUE!`. Критерии те же, что у `SUMIF`: `">10"`, `"<>"`, `"м*"`, `">="&D1`, даты через `">="&DATE(…)`. Условие `ИЛИ` на одном поле — сумма двух `SUMIFS` или `SUMPRODUCT`.',
      examples: [
        { formula: '=SUMIFS(B1:B4,A1:A4,"Мёд")', sheet: [['Мёд', 10], ['Чай', 20], ['Мёд', 30], ['Кофе', 5]], result: '40', explain: 'Сумма по строкам, где в A стоит «Мёд».' },
        { formula: '=SUMIFS(C1:C4,A1:A4,"Мёд",B1:B4,">=2")', sheet: [['Мёд', 1, 10], ['Мёд', 2, 20], ['Чай', 3, 30], ['Мёд', 3, 40]], result: '60', explain: 'Два условия вместе: «Мёд» и B ≥ 2 — строки 2 и 4.' },
        { formula: '=SUMIFS(B1:B3,A1:A3,"<>")', sheet: [['x', 1], [], ['y', 3]], result: '4', explain: '`"<>"` — только непустые ячейки в A.' }
      ],
      notes: ['Порядок аргументов отличается от `SUMIF`: диапазон суммы — первый.', 'Диапазоны разного размера — `#VALUE!`.'],
      related: ['sum', 'sumif', 'countifs', 'averageifs', 'sumproduct'], keywords: ['условие', 'сумма по условию', 'sumifs', 'несколько условий'], engine: true
    },
    {
      id: 'product', kind: 'function', name: 'PRODUCT', names: { ru: 'ПРОИЗВЕД' }, title: 'PRODUCT',
      summary: 'Перемножает числа из аргументов и диапазонов.',
      syntax: 'PRODUCT(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Первое число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число — произведение. Текст и пустые ячейки в диапазонах пропускаются.',
      description: 'Как `SUM`, но умножает. Удобно для цепочек коэффициентов.',
      examples: [{ formula: '=PRODUCT(A1:A3)', sheet: [[2], [3], [4]], result: '24', explain: '2 × 3 × 4.' }],
      related: ['sum', 'power'], keywords: ['произведение', 'умножить'], engine: true
    },
    {
      id: 'sumproduct', kind: 'function', name: 'SUMPRODUCT', names: { ru: 'СУММПРОИЗВ' }, title: 'SUMPRODUCT',
      summary: 'Перемножает массивы поэлементно и складывает произведения.',
      syntax: 'SUMPRODUCT(array1, [array2], …)',
      args: [{ name: 'array1', desc: 'Первый массив или диапазон.' }, { name: 'array2, …', desc: 'Необязательно: ещё массивы **того же размера**.' }],
      returns: 'Число. Нечисловые элементы считаются нулями; разные размеры — `#VALUE!`.',
      description: 'Классика «цена × количество» одной формулой. С логическими условиями работает как гибкий `SUMIFS`: `SUMPRODUCT((A1:A4="Мёд")*B1:B4)`. Сравнение даёт `TRUE`/`FALSE`, умножение превращает их в 1/0. Для «ИЛИ» условия складывают (`+`), для «И» — умножают (`*`).',
      examples: [
        { formula: '=SUMPRODUCT(A1:A3,B1:B3)', sheet: [[1, 4], [2, 5], [3, 6]], result: '32', explain: '1·4 + 2·5 + 3·6.' },
        { formula: '=SUMPRODUCT((A1:A4="Мёд")*B1:B4)', sheet: [['Мёд', 10], ['Чай', 20], ['Мёд', 30], ['Кофе', 5]], result: '40', explain: 'Условие даёт 1/0, умножение отсекает остальные строки.' },
        { formula: '=SUMPRODUCT((A1:A4="Мёд")+(A1:A4="Чай"),B1:B4)', sheet: [['Мёд', 10], ['Чай', 20], ['Мёд', 30], ['Кофе', 5]], result: '60', explain: '«ИЛИ» через сложение условий.' }
      ],
      notes: ['Если логический массив передан **отдельным аргументом** (через запятую), он не превращается в 1/0 и считается нулём — умножайте `*`.', 'Не требует `Ctrl+Shift+Enter` — сама работает с массивами.'],
      related: ['sumifs', 'sum', 'product', 'countifs'], keywords: ['сумма произведений', 'скалярное произведение', 'выручка', 'sumproduct'], engine: true
    },
    {
      id: 'round', kind: 'function', name: 'ROUND', names: { ru: 'ОКРУГЛ' }, title: 'ROUND',
      summary: 'Округляет число до заданного количества знаков.',
      syntax: 'ROUND(number, num_digits)',
      args: [{ name: 'number', desc: 'Что округлять.' }, { name: 'num_digits', desc: 'Сколько знаков после запятой оставить; `0` — до целого, отрицательное — до десятков, сотен.' }],
      returns: 'Округлённое число. Половина округляется «от нуля».',
      description: 'Меняет само значение, в отличие от числового формата, который только прячет знаки.',
      examples: [
        { formula: '=ROUND(2.5,0)', result: '3', explain: 'Половина — вверх.' },
        { formula: '=ROUND(-2.5,0)', result: '-3', explain: 'Для отрицательных — «от нуля».' },
        { formula: '=ROUND(1234.567,-2)', result: '1200', explain: 'Отрицательный `num_digits` — до сотен.' }
      ],
      related: ['roundup', 'rounddown', 'int'], keywords: ['округлить', 'округление'], engine: true
    },
    {
      id: 'roundup', kind: 'function', name: 'ROUNDUP', names: { ru: 'ОКРУГЛВВЕРХ' }, title: 'ROUNDUP',
      summary: 'Округляет число «от нуля» до заданного количества знаков.',
      syntax: 'ROUNDUP(number, num_digits)',
      args: [{ name: 'number', desc: 'Что округлять.' }, { name: 'num_digits', desc: 'Сколько знаков оставить.' }],
      returns: 'Число, округлённое в сторону большего модуля.',
      description: 'Любой ненулевой «хвост» увеличивает последний знак. Для отрицательных чисел результат — ещё более отрицательный.',
      examples: [
        { formula: '=ROUNDUP(2.1,0)', result: '3', explain: 'Хвост 0,1 — всё равно вверх.' },
        { formula: '=ROUNDUP(-2.1,0)', result: '-3', explain: '«От нуля» для отрицательных.' }
      ],
      related: ['round', 'rounddown'], keywords: ['округлить вверх'], engine: true
    },
    {
      id: 'rounddown', kind: 'function', name: 'ROUNDDOWN', names: { ru: 'ОКРУГЛВНИЗ' }, title: 'ROUNDDOWN',
      summary: 'Округляет число «к нулю» до заданного количества знаков.',
      syntax: 'ROUNDDOWN(number, num_digits)',
      args: [{ name: 'number', desc: 'Что округлять.' }, { name: 'num_digits', desc: 'Сколько знаков оставить.' }],
      returns: 'Число, округлённое в сторону нуля (хвост отбрасывается).',
      description: 'Просто отбрасывает лишние знаки. Для отрицательных отличается от `INT`.',
      examples: [
        { formula: '=ROUNDDOWN(2.9,0)', result: '2', explain: 'Хвост отброшен.' },
        { formula: '=ROUNDDOWN(-2.9,0)', result: '-2', explain: 'К нулю, а не вниз.' }
      ],
      related: ['round', 'roundup', 'int'], keywords: ['округлить вниз', 'отбросить'], engine: true
    },
    {
      id: 'abs', kind: 'function', name: 'ABS', names: { ru: 'ABS' }, title: 'ABS',
      summary: 'Возвращает модуль числа (без знака).',
      syntax: 'ABS(number)',
      args: [{ name: 'number', desc: 'Число.' }],
      returns: 'Неотрицательное число.',
      description: 'Полезна для «отклонения независимо от направления». В русском Excel имя совпадает: `ABS`.',
      examples: [{ formula: '=ABS(-5.5)', result: '5.5', explain: 'Знак убран.' }],
      related: ['sqrt', 'int'], keywords: ['модуль', 'без знака'], engine: true
    },
    {
      id: 'int', kind: 'function', name: 'INT', names: { ru: 'ЦЕЛОЕ' }, title: 'INT',
      summary: 'Округляет число вниз до ближайшего целого.',
      syntax: 'INT(number)',
      args: [{ name: 'number', desc: 'Число.' }],
      returns: 'Наибольшее целое, не превышающее число.',
      description: 'Для отрицательных идёт к большему по модулю: `INT(-1.5)` = `-2`, не `-1`. Дробная часть: `x - INT(x)`.',
      examples: [
        { formula: '=INT(8.9)', result: '8', explain: 'Вниз.' },
        { formula: '=INT(-1.5)', result: '-2', explain: 'Вниз — значит к −2.' }
      ],
      related: ['rounddown', 'round', 'mod'], keywords: ['целая часть', 'отбросить дробную'], engine: true
    },
    {
      id: 'mod', kind: 'function', name: 'MOD', names: { ru: 'ОСТАТ' }, title: 'MOD',
      summary: 'Возвращает остаток от деления.',
      syntax: 'MOD(number, divisor)',
      args: [{ name: 'number', desc: 'Делимое.' }, { name: 'divisor', desc: 'Делитель; `0` даёт `#DIV/0!`.' }],
      returns: 'Остаток; знак совпадает со знаком делителя.',
      description: 'Проверка чётности: `MOD(n,2)=0`. Остаток для отрицательных — по знаку делителя.',
      examples: [
        { formula: '=MOD(10,3)', result: '1', explain: '10 = 3·3 + 1.' },
        { formula: '=MOD(-3,2)', result: '1', explain: 'Знак как у делителя (2).' }
      ],
      notes: ['Знак результата отличается от оператора `%` в языках программирования.'],
      related: ['int', 'round'], keywords: ['остаток', 'деление', 'чётное'], engine: true
    },
    {
      id: 'power', kind: 'function', name: 'POWER', names: { ru: 'СТЕПЕНЬ' }, title: 'POWER',
      summary: 'Возводит число в степень.',
      syntax: 'POWER(number, power)',
      args: [{ name: 'number', desc: 'Основание.' }, { name: 'power', desc: 'Показатель степени.' }],
      returns: 'Число. Эквивалент оператора `^`.',
      description: '`POWER(2,3)` и `2^3` дают одно и то же. Дробная степень — корень: `POWER(9,0.5)` = `3`.',
      examples: [{ formula: '=POWER(2,10)', result: '1024', explain: '2 в десятой степени.' }],
      related: ['sqrt', 'product'], keywords: ['степень', 'возвести'], engine: true
    },
    {
      id: 'sqrt', kind: 'function', name: 'SQRT', names: { ru: 'КОРЕНЬ' }, title: 'SQRT',
      summary: 'Возвращает квадратный корень.',
      syntax: 'SQRT(number)',
      args: [{ name: 'number', desc: 'Неотрицательное число.' }],
      returns: 'Число; для отрицательных — `#NUM!`.',
      description: 'Корень другой степени — через `POWER` или `^`.',
      examples: [
        { formula: '=SQRT(16)', result: '4', explain: 'Корень из 16.' },
        { formula: '=SQRT(-1)', result: '#NUM!', explain: 'Корня из отрицательного нет.' }
      ],
      related: ['power', 'abs'], keywords: ['корень'], engine: true
    },
    {
      id: 'trunc', kind: 'function', name: 'TRUNC', names: { ru: 'ОТБР' }, title: 'TRUNC',
      summary: 'Отбрасывает дробную часть (или знаки) без округления.',
      syntax: 'TRUNC(number, [num_digits])',
      args: [{ name: 'number', desc: 'Число.' }, { name: 'num_digits', desc: 'Необязательно: сколько знаков оставить; по умолчанию `0`.' }],
      returns: 'Число.',
      description: 'Просто отрезает лишнее **к нулю**. Отличие от `INT`: для отрицательных `TRUNC(-3.7)` = `-3`, а `INT(-3.7)` = `-4`.',
      examples: [
        { formula: '=TRUNC(A1)', sheet: [[3.7]], result: '3', explain: 'Дробная часть отброшена.' },
        { formula: '=TRUNC(A1)', sheet: [[-3.7]], result: '-3', explain: 'К нулю, а не вниз (`INT` дал бы `-4`).' },
        { formula: '=TRUNC(A1,1)', sheet: [[3.789]], result: '3.7', explain: 'Один знак после запятой, без округления.' }
      ],
      related: ['int', 'rounddown', 'round'], keywords: ['отбросить дробную часть', 'обрезать'], engine: true
    },
    {
      id: 'sign', kind: 'function', name: 'SIGN', names: { ru: 'ЗНАК' }, title: 'SIGN',
      summary: 'Возвращает знак числа: 1, 0 или −1.',
      syntax: 'SIGN(number)',
      args: [{ name: 'number', desc: 'Число.' }],
      returns: '`1` для положительного, `0` для нуля, `-1` для отрицательного.',
      description: 'Полезна, чтобы различить рост и падение, не вникая в величину: `=SIGN(B2-A2)`. Текст, не похожий на число, даёт `#VALUE!`.',
      examples: [
        { formula: '=SIGN(-7)', result: '-1', explain: 'Отрицательное число.' },
        { formula: '=SIGN(0)', result: '0', explain: 'Ноль.' },
        { formula: '=SIGN(3.2)', result: '1', explain: 'Положительное число.' }
      ],
      notes: ['Вместе с `ABS` разбивает число на знак и модуль: `SIGN(x)*ABS(x) = x`.'],
      related: ['abs', 'if', 'round'], keywords: ['знак', 'положительное', 'отрицательное', 'sign', 'ЗНАК'], engine: true
    },
    {
      id: 'pi', kind: 'function', name: 'PI', names: { ru: 'ПИ' }, title: 'PI',
      summary: 'Возвращает число π (3,14159265358979).',
      syntax: 'PI()',
      args: [],
      returns: 'Число π с точностью 15 знаков.',
      description: 'Функция без аргументов — скобки обязательны. Используется в формулах длины окружности и площади круга.',
      examples: [
        { formula: '=ROUND(PI(),2)', result: '3.14', explain: 'π, округлённое до сотых.' },
        { formula: '=PI()*A1^2', sheet: [[2]], result: '12.566370614359172', explain: 'Площадь круга радиуса 2.' }
      ],
      notes: ['Писать `=PI` без скобок нельзя — будет ошибка.'],
      related: ['power', 'round', 'sqrt'], keywords: ['пи', 'число пи', 'окружность', 'pi', 'ПИ'], engine: true
    },
    {
      id: 'exp', kind: 'function', name: 'EXP', names: { ru: 'EXP' }, title: 'EXP',
      summary: 'Возвращает e в степени x (e ≈ 2,71828).',
      syntax: 'EXP(number)',
      args: [{ name: 'number', desc: 'Показатель степени.' }],
      returns: 'Число e^x.',
      description: 'Обратна `LN`: `LN(EXP(x))` равно x. Применяется в непрерывных процентах и экспоненциальном росте.',
      examples: [
        { formula: '=EXP(1)', result: '2.718281828459045', explain: 'Само число e.' },
        { formula: '=EXP(0)', result: '1', explain: 'Любое число в нулевой степени — 1.' }
      ],
      notes: ['Для произвольного основания используйте `POWER` или `^`.'],
      related: ['ln', 'power', 'log'], keywords: ['экспонента', 'число e', 'exp', 'EXP'], engine: true
    },
    {
      id: 'ln', kind: 'function', name: 'LN', names: { ru: 'LN' }, title: 'LN',
      summary: 'Возвращает натуральный логарифм числа (по основанию e).',
      syntax: 'LN(number)',
      args: [{ name: 'number', desc: 'Положительное число.' }],
      returns: 'Число.',
      description: 'Обратна `EXP`. Подходит для расчёта времени роста: `LN(конечное/начальное)/ставка`.',
      examples: [
        { formula: '=LN(EXP(2))', result: '2', explain: 'Логарифм «отменяет» экспоненту.' },
        { formula: '=LN(0)', result: '#NUM!', explain: 'Логарифм определён только для положительных чисел.' }
      ],
      notes: ['Число ≤ 0 — `#NUM!`.'],
      related: ['exp', 'log', 'log10'], keywords: ['натуральный логарифм', 'ln', 'LN'], engine: true
    },
    {
      id: 'log', kind: 'function', name: 'LOG', names: { ru: 'LOG' }, title: 'LOG',
      summary: 'Возвращает логарифм числа по заданному основанию (по умолчанию 10).',
      syntax: 'LOG(number, [base])',
      args: [{ name: 'number', desc: 'Положительное число.' }, { name: 'base', desc: 'Основание; по умолчанию 10.' }],
      returns: 'Число.',
      description: 'Отвечает на вопрос «в какую степень возвести основание, чтобы получить число».',
      examples: [
        { formula: '=LOG(100)', result: '2', explain: 'Основание 10: 10² = 100.' },
        { formula: '=LOG(8,2)', result: '3', explain: '2³ = 8.' },
        { formula: '=LOG(10,1)', result: '#DIV/0!', explain: 'Логарифм по основанию 1 не определён.' }
      ],
      notes: ['Число или основание ≤ 0 — `#NUM!`.'],
      related: ['log10', 'ln', 'power'], keywords: ['логарифм', 'основание', 'log', 'LOG'], engine: true
    },
    {
      id: 'log10', kind: 'function', name: 'LOG10', names: { ru: 'LOG10' }, title: 'LOG10',
      summary: 'Возвращает десятичный логарифм числа.',
      syntax: 'LOG10(number)',
      args: [{ name: 'number', desc: 'Положительное число.' }],
      returns: 'Число.',
      description: 'Равна `LOG(number, 10)`. Годится для порядка величины: `LOG10(1000)` — 3.',
      examples: [
        { formula: '=LOG10(1000)', result: '3', explain: '10³ = 1000.' },
        { formula: '=LOG10(-1)', result: '#NUM!', explain: 'Для отрицательных логарифма нет.' }
      ],
      notes: ['Число ≤ 0 — `#NUM!`.'],
      related: ['log', 'ln', 'power'], keywords: ['десятичный логарифм', 'log10', 'LOG10'], engine: true
    },
    {
      id: 'rand', kind: 'function', name: 'RAND', names: { ru: 'СЛЧИС' }, title: 'RAND',
      summary: 'Возвращает случайное число от 0 (включительно) до 1 (не включая).',
      syntax: 'RAND()',
      args: [],
      returns: 'Дробное число, новое при каждом пересчёте.',
      description: 'Волатильная функция: значение меняется при любом изменении листа и нажатии F9. Чтобы «заморозить» результат, скопируйте ячейки и вставьте как значения.',
      examples: [
        { formula: '=RAND()<1', result: 'TRUE', explain: 'Каждое значение строго меньше 1 — результат конкретного числа непредсказуем, поэтому проверяем границу.' },
        { formula: '=AND(RAND()>=0,RAND()<1)', result: 'TRUE', explain: 'Диапазон [0; 1).' }
      ],
      notes: ['Скобки обязательны.', 'Для случайных целых — `RANDBETWEEN`, для сетки случайных чисел — `RANDARRAY`.', 'Из-за пересчёта большое число `RAND` замедляет книгу.'],
      related: ['randbetween', 'randarray'], keywords: ['случайное число', 'random', 'rand', 'СЛЧИС', 'волатильная'], engine: true
    },
    {
      id: 'randbetween', kind: 'function', name: 'RANDBETWEEN', names: { ru: 'СЛУЧМЕЖДУ' }, title: 'RANDBETWEEN',
      summary: 'Возвращает случайное целое между двумя границами включительно.',
      syntax: 'RANDBETWEEN(bottom, top)',
      args: [{ name: 'bottom', desc: 'Наименьшее возможное целое.' }, { name: 'top', desc: 'Наибольшее возможное целое.' }],
      returns: 'Целое число, новое при каждом пересчёте.',
      description: 'Волатильная функция, как `RAND`. Обе границы могут выпасть — `RANDBETWEEN(1,6)` это игральный кубик.',
      examples: [
        { formula: '=RANDBETWEEN(3,3)', result: '3', explain: 'Границы равны — выбор один.' },
        { formula: '=AND(RANDBETWEEN(1,6)>=1,RANDBETWEEN(1,6)<=6)', result: 'TRUE', explain: 'Любой бросок лежит в пределах 1…6.' }
      ],
      notes: ['`bottom` больше `top` — `#NUM!`.', 'Результат пересчитывается при каждом изменении листа.'],
      related: ['rand', 'randarray'], keywords: ['случайное целое', 'кубик', 'random', 'randbetween', 'СЛУЧМЕЖДУ'], engine: true
    }
  ]
});
App.reference.category({
  id: 'statistical',
  title: 'Статистические функции',
  order: 15,
  description: 'Среднее, подсчёт, минимум и максимум, медиана.',
  entries: [
    {
      id: 'average', kind: 'function', name: 'AVERAGE', names: { ru: 'СРЗНАЧ' }, title: 'AVERAGE',
      summary: 'Возвращает среднее арифметическое.',
      syntax: 'AVERAGE(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число. Если чисел нет — `#DIV/0!`.',
      description: 'Пустые ячейки, текст и логические значения в диапазонах пропускаются (не считаются нулями!). Ноль среднее учитывает.',
      examples: [
        { formula: '=AVERAGE(A1:A3)', sheet: [[2], [4], [6]], result: '4', explain: '(2+4+6)/3.' },
        { formula: '=AVERAGE(A1:A3)', sheet: [[2], [], [6]], result: '4', explain: 'Пустая ячейка не в счёт: (2+6)/2.' }
      ],
      related: ['sum', 'median', 'count'], keywords: ['среднее', 'avg'], engine: true
    },
    {
      id: 'count', kind: 'function', name: 'COUNT', names: { ru: 'СЧЁТ' }, title: 'COUNT',
      summary: 'Считает ячейки с числами.',
      syntax: 'COUNT(value1, [value2], …)',
      args: [{ name: 'value1', desc: 'Значение или диапазон.' }, { name: 'value2, …', desc: 'Необязательно: ещё значения.' }],
      returns: 'Количество чисел (в том числе дат).',
      description: 'Текст, логические значения, ошибки и пустые ячейки в диапазоне не считаются. Для непустых любого типа — `COUNTA`.',
      examples: [{ formula: '=COUNT(A1:A4)', sheet: [[1], ['abc'], [3], []], result: '2', explain: 'Только два числа.' }],
      notes: ['Число-текст `"5"` в ячейке не считается.'],
      related: ['counta', 'countblank', 'countif'], keywords: ['посчитать', 'количество чисел'], engine: true
    },
    {
      id: 'counta', kind: 'function', name: 'COUNTA', names: { ru: 'СЧЁТЗ' }, title: 'COUNTA',
      summary: 'Считает непустые ячейки любого типа.',
      syntax: 'COUNTA(value1, [value2], …)',
      args: [{ name: 'value1', desc: 'Значение или диапазон.' }, { name: 'value2, …', desc: 'Необязательно: ещё значения.' }],
      returns: 'Количество непустых ячеек.',
      description: 'Считает числа, текст, логические значения, ошибки и даже пустую строку `""`, которую вернула формула.',
      examples: [{ formula: '=COUNTA(A1:A4)', sheet: [[1], ['abc'], [3], []], result: '3', explain: 'Пустая ячейка не считается.' }],
      related: ['count', 'countblank'], keywords: ['непустые', 'заполненные'], engine: true
    },
    {
      id: 'countblank', kind: 'function', name: 'COUNTBLANK', names: { ru: 'СЧИТАТЬПУСТОТЫ' }, title: 'COUNTBLANK',
      summary: 'Считает пустые ячейки диапазона.',
      syntax: 'COUNTBLANK(range)',
      args: [{ name: 'range', desc: 'Диапазон (только диапазон, не отдельные значения).' }],
      returns: 'Количество пустых ячеек, включая ячейки с `""` от формулы.',
      description: 'Ячейка с нулём пустой не считается.',
      examples: [{ formula: '=COUNTBLANK(A1:A4)', sheet: [[1], [], [0], []], result: '2', explain: 'Ноль — не пусто.' }],
      related: ['counta', 'count'], keywords: ['пустые', 'пропуски'], engine: true
    },
    {
      id: 'countif', kind: 'function', name: 'COUNTIF', names: { ru: 'СЧЁТЕСЛИ' }, title: 'COUNTIF',
      summary: 'Считает ячейки, подходящие под условие.',
      syntax: 'COUNTIF(range, criteria)',
      args: [{ name: 'range', desc: 'Где считать.' }, { name: 'criteria', desc: 'Условие: число, текст, ссылка или выражение вроде `">10"`.' }],
      returns: 'Количество подходящих ячеек.',
      description: 'Условие без регистра. Операторы: `">10"`, `"<=5"`, `"<>0"`; `"<>"` — непустые, `""` — пустые; подстановки `*` и `?`; значение из ячейки — `">"&D1`; дата — `">="&DATE(2025,3,1)`. Чтобы искать сам символ `*` или `?`, ставят перед ним `~`.',
      examples: [
        { formula: '=COUNTIF(A1:A4,">1")', sheet: [[1], [5], [2], [0]], result: '2', explain: 'Больше 1 — значения 5 и 2.' },
        { formula: '=COUNTIF(A1:A4,"мёд")', sheet: [['Мёд'], ['чай'], ['МЁД'], []], result: '2', explain: 'Регистр не важен.' },
        { formula: '=COUNTIF(A1:A4,"<>")', sheet: [['a'], [], ['b'], [0]], result: '3', explain: '`"<>"` — все непустые, включая ноль.' },
        { formula: '=COUNTIF(A1:A3,"?ёд*")', sheet: [['Мёд'], ['Мёд цветочный'], ['Чай']], result: '2', explain: '`?` — один любой символ, `*` — любой хвост.' }
      ],
      notes: ['Число-текст `"5"` и число `5` критерий `5` считает одинаково — оба подходят.', 'Для нескольких условий — `COUNTIFS`.'],
      related: ['countifs', 'sumif', 'count', 'counta'], keywords: ['посчитать по условию', 'считать если', 'countif', 'критерий'], engine: true
    },
    {
      id: 'countifs', kind: 'function', name: 'COUNTIFS', names: { ru: 'СЧЁТЕСЛИМН' }, title: 'COUNTIFS',
      summary: 'Считает строки, где выполнены все условия.',
      syntax: 'COUNTIFS(criteria_range1, criteria1, [criteria_range2, criteria2], …)',
      args: [{ name: 'criteria_range1', desc: 'Где проверять первое условие.' }, { name: 'criteria1', desc: 'Условие: число, текст, ссылка, выражение вроде `">10"`.' }, { name: 'criteria_range2, criteria2, …', desc: 'Необязательно: следующие пары. Условия связаны через **И**.' }],
      returns: 'Количество строк, подходящих под все условия.',
      description: 'Диапазоны одного размера. Критерии как у `COUNTIF`. Два условия на один столбец дают интервал: `COUNTIFS(A:A,">=10",A:A,"<20")`.',
      examples: [
        { formula: '=COUNTIFS(A1:A4,"Мёд",B1:B4,">1")', sheet: [['Мёд', 1], ['Мёд', 2], ['Чай', 3], ['Мёд', 5]], result: '2', explain: '«Мёд» и B > 1 — строки 2 и 4.' },
        { formula: '=COUNTIFS(A1:A5,">=10",A1:A5,"<20")', sheet: [[5], [10], [15], [19], [20]], result: '3', explain: 'Интервал [10; 20) — два условия на один диапазон.' }
      ],
      notes: ['Диапазоны разного размера — `#VALUE!`.'],
      related: ['countif', 'sumifs', 'averageifs'], keywords: ['считать несколько условий', 'countifs'], engine: true
    },
    {
      id: 'averageif', kind: 'function', name: 'AVERAGEIF', names: { ru: 'СРЗНАЧЕСЛИ' }, title: 'AVERAGEIF',
      summary: 'Среднее ячеек, подходящих под одно условие.',
      syntax: 'AVERAGEIF(range, criteria, [average_range])',
      args: [{ name: 'range', desc: 'Где проверять условие.' }, { name: 'criteria', desc: 'Условие: число, текст, ссылка или выражение вроде `">10"`.' }, { name: 'average_range', desc: 'Необязательно: что усреднять, если не сам `range`.' }],
      returns: 'Число. Если ничего не подошло — `#DIV/0!`.',
      description: 'Как `SUMIF`, но среднее. Пустые и текстовые ячейки в диапазоне усреднения пропускаются. Критерии те же: операторы, `"<>"`, `*`/`?`, `">"&D1`, даты.',
      examples: [
        { formula: '=AVERAGEIF(A1:A4,"Мёд",B1:B4)', sheet: [['Мёд', 10], ['Чай', 20], ['Мёд', 30], ['Кофе', 5]], result: '20', explain: '(10+30)/2.' },
        { formula: '=AVERAGEIF(A1:A3,">5")', sheet: [[1], [2], [3]], result: '#DIV/0!', explain: 'Подходящих нет — среднего не существует.' }
      ],
      notes: ['Оберните в `IFERROR`, если «нет данных» возможно.'],
      related: ['averageifs', 'average', 'sumif', 'iferror'], keywords: ['среднее по условию', 'averageif'], engine: true
    },
    {
      id: 'averageifs', kind: 'function', name: 'AVERAGEIFS', names: { ru: 'СРЗНАЧЕСЛИМН' }, title: 'AVERAGEIFS',
      summary: 'Среднее ячеек, подходящих под все условия.',
      syntax: 'AVERAGEIFS(average_range, criteria_range1, criteria1, [criteria_range2, criteria2], …)',
      args: [{ name: 'average_range', desc: 'Что усреднять (первым, как в `SUMIFS`).' }, { name: 'criteria_range1', desc: 'Где проверять первое условие.' }, { name: 'criteria1', desc: 'Условие.' }, { name: 'criteria_range2, criteria2, …', desc: 'Необязательно: следующие пары (**И**).' }],
      returns: 'Число; если ничего не подошло — `#DIV/0!`.',
      description: 'Все диапазоны одного размера. Строки, где значение для усреднения — текст или пусто, пропускаются.',
      examples: [
        { formula: '=AVERAGEIFS(C1:C4,A1:A4,"Мёд",B1:B4,">=2")', sheet: [['Мёд', 1, 10], ['Мёд', 2, 20], ['Чай', 3, 30], ['Мёд', 3, 40]], result: '30', explain: 'Строки 2 и 4: (20+40)/2.' },
        { formula: '=AVERAGEIFS(C1:C2,A1:A2,"Сыр")', sheet: [['Мёд', 1, 10], ['Чай', 3, 30]], result: '#DIV/0!', explain: 'Строк с «Сыр» нет.' }
      ],
      related: ['averageif', 'sumifs', 'countifs', 'maxifs'], keywords: ['среднее несколько условий', 'averageifs'], engine: true
    },
    {
      id: 'maxifs', kind: 'function', name: 'MAXIFS', names: { ru: 'МАКСЕСЛИ' }, title: 'MAXIFS',
      summary: 'Наибольшее значение среди строк, подходящих под условия.',
      syntax: 'MAXIFS(max_range, criteria_range1, criteria1, [criteria_range2, criteria2], …)',
      args: [{ name: 'max_range', desc: 'Где искать максимум.' }, { name: 'criteria_range1', desc: 'Где проверять первое условие.' }, { name: 'criteria1', desc: 'Условие.' }, { name: 'criteria_range2, criteria2, …', desc: 'Необязательно: следующие пары (**И**).' }],
      returns: 'Число; если ни одна строка не подошла — `0`.',
      description: 'Заменяет формулу-массив `MAX(IF(…))`. Диапазоны одного размера. Появилась в Excel 2019 / Microsoft 365.',
      examples: [
        { formula: '=MAXIFS(B1:B4,A1:A4,"Мёд")', sheet: [['Мёд', 10], ['Чай', 20], ['Мёд', 30], ['Кофе', 5]], result: '30', explain: 'Максимум только среди «Мёд».' },
        { formula: '=MAXIFS(B1:B2,A1:A2,"Сыр")', sheet: [['Мёд', 10], ['Чай', 20]], result: '0', explain: 'Ничего не подошло — `0`, а не ошибка.' }
      ],
      notes: ['Ноль при отсутствии совпадений легко принять за настоящее значение.'],
      related: ['minifs', 'max', 'sumifs', 'averageifs'], keywords: ['максимум по условию', 'maxifs'], engine: true
    },
    {
      id: 'minifs', kind: 'function', name: 'MINIFS', names: { ru: 'МИНЕСЛИ' }, title: 'MINIFS',
      summary: 'Наименьшее значение среди строк, подходящих под условия.',
      syntax: 'MINIFS(min_range, criteria_range1, criteria1, [criteria_range2, criteria2], …)',
      args: [{ name: 'min_range', desc: 'Где искать минимум.' }, { name: 'criteria_range1', desc: 'Где проверять первое условие.' }, { name: 'criteria1', desc: 'Условие.' }, { name: 'criteria_range2, criteria2, …', desc: 'Необязательно: следующие пары (**И**).' }],
      returns: 'Число; если ни одна строка не подошла — `0`.',
      description: 'Парная к `MAXIFS`. Заменяет `MIN(IF(…))` как формулу-массив.',
      examples: [
        { formula: '=MINIFS(B1:B4,A1:A4,"Мёд")', sheet: [['Мёд', 10], ['Чай', 20], ['Мёд', 30], ['Кофе', 5]], result: '10', explain: 'Минимум только среди «Мёд».' },
        { formula: '=MINIFS(B1:B2,A1:A2,"Сыр")', sheet: [['Мёд', 10], ['Чай', 20]], result: '0', explain: 'Ничего не подошло — `0`.' }
      ],
      related: ['maxifs', 'min', 'sumifs'], keywords: ['минимум по условию', 'minifs'], engine: true
    },
    {
      id: 'min', kind: 'function', name: 'MIN', names: { ru: 'МИН' }, title: 'MIN',
      summary: 'Возвращает наименьшее число.',
      syntax: 'MIN(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Наименьшее число; если чисел нет — `0`.',
      description: 'Текст и пустые ячейки в диапазонах пропускаются.',
      examples: [{ formula: '=MIN(A1:A3)', sheet: [[5], [-2], [9]], result: '-2', explain: 'Наименьшее.' }],
      notes: ['Диапазон без чисел даёт `0`, а не ошибку — легко принять за настоящий минимум.'],
      related: ['max', 'median', 'small'], keywords: ['минимум', 'наименьшее'], engine: true
    },
    {
      id: 'max', kind: 'function', name: 'MAX', names: { ru: 'МАКС' }, title: 'MAX',
      summary: 'Возвращает наибольшее число.',
      syntax: 'MAX(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Наибольшее число; если чисел нет — `0`.',
      description: 'Текст и пустые ячейки в диапазонах пропускаются.',
      examples: [{ formula: '=MAX(A1:A3)', sheet: [[5], [-2], [9]], result: '9', explain: 'Наибольшее.' }],
      notes: ['Диапазон без чисел даёт `0`.'],
      related: ['min', 'median', 'large'], keywords: ['максимум', 'наибольшее'], engine: true
    },
    {
      id: 'median', kind: 'function', name: 'MEDIAN', names: { ru: 'МЕДИАНА' }, title: 'MEDIAN',
      summary: 'Возвращает медиану — середину упорядоченного набора чисел.',
      syntax: 'MEDIAN(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число. При чётном количестве — среднее двух средних.',
      description: 'В отличие от `AVERAGE`, не чувствительна к выбросам. Пустые и текст в диапазонах пропускаются.',
      examples: [
        { formula: '=MEDIAN(A1:A5)', sheet: [[1], [3], [100], [2], [4]], result: '3', explain: 'Отсортировано: 1, 2, 3, 4, 100 — середина 3.' },
        { formula: '=MEDIAN(A1:A4)', sheet: [[1], [2], [3], [10]], result: '2.5', explain: 'Чётное количество: (2+3)/2.' }
      ],
      related: ['average', 'min', 'max', 'quartile.inc', 'percentile.inc'], keywords: ['медиана', 'середина'], engine: true
    },
    {
      id: 'large', kind: 'function', name: 'LARGE', names: { ru: 'НАИБОЛЬШИЙ' }, title: 'LARGE',
      summary: 'Возвращает k-е по величине число набора: 1-е — максимум, 2-е — следующее за ним и т. д.',
      syntax: 'LARGE(array, k)',
      args: [{ name: 'array', desc: 'Диапазон или массив чисел.' }, { name: 'k', desc: 'Позиция от наибольшего: 1 — максимум. Можно передать массив `{1,2,3}`.' }],
      returns: 'Число; если `k` — массив, то массив чисел (разливается).',
      description: 'Текст, пустые ячейки и `TRUE`/`FALSE` в диапазоне пропускаются. Одинаковые значения считаются отдельно: в `10, 40, 40` второе по величине — снова 40.',
      examples: [
        { formula: '=LARGE(A1:A5,2)', sheet: [[10], [40], [25], [40], [5]], result: '40', explain: 'Значения по убыванию: 40, 40, 25, 10, 5 — второе это 40 (дубликат считается).' },
        { formula: '=SUM(LARGE(A1:A5,{1,2,3}))', sheet: [[10], [40], [25], [40], [5]], result: '105', explain: 'Массив `k` даёт три наибольших: 40 + 40 + 25 — сумма топ-3 продаж.' },
        { formula: '=LARGE(A1:A5,{1,2,3})', sheet: [[10], [40], [25], [40], [5]], result: 'три значения: 40, 40, 25', explain: 'С массивом `k` формула разливается на три ячейки — готовый «топ-3».' },
        { formula: '=LARGE(A1:A5,6)', sheet: [[10], [40], [25], [40], [5]], result: '#NUM!', explain: 'Чисел пять, шестого по величине нет.' }
      ],
      notes: ['`k` ≤ 0 или больше количества чисел — `#NUM!`.', '`LARGE(range,1)` равна `MAX`, а `SMALL(range,1)` — `MIN`.', 'Чтобы вывести ещё и названия, сочетайте с `SORT`/`TAKE` или `INDEX`/`MATCH`.'],
      related: ['small', 'max', 'min', 'sort', 'take', 'rank.eq'], keywords: ['наибольший', 'топ', 'top n', 'k-е наибольшее', 'large'], engine: true
    },
    {
      id: 'small', kind: 'function', name: 'SMALL', names: { ru: 'НАИМЕНЬШИЙ' }, title: 'SMALL',
      summary: 'Возвращает k-е по малости число набора: 1-е — минимум, 2-е — следующее и т. д.',
      syntax: 'SMALL(array, k)',
      args: [{ name: 'array', desc: 'Диапазон или массив чисел.' }, { name: 'k', desc: 'Позиция от наименьшего: 1 — минимум. Можно передать массив `{1,2,3}`.' }],
      returns: 'Число; если `k` — массив, то массив чисел (разливается).',
      description: 'Зеркало `LARGE`: те же правила — текст, пустые и логические значения пропускаются, дубликаты считаются отдельно.',
      examples: [
        { formula: '=SMALL(A1:A5,2)', sheet: [[10], [40], [25], [40], [5]], result: '10', explain: 'По возрастанию: 5, 10, 25, 40, 40 — второе это 10.' },
        { formula: '=SUM(SMALL(A1:A5,{1,2}))', sheet: [[10], [40], [25], [40], [5]], result: '15', explain: 'Две наименьшие: 5 + 10.' },
        { formula: '=SMALL(A1:A5,0)', sheet: [[10], [40], [25], [40], [5]], result: '#NUM!', explain: 'Позиция `k` начинается с 1.' }
      ],
      notes: ['`k` ≤ 0 или больше количества чисел — `#NUM!`.', 'Удобно искать «второй минимум», «три худших результата».'],
      related: ['large', 'min', 'max', 'sort', 'take', 'rank.eq'], keywords: ['наименьший', 'худшие', 'bottom n', 'k-е наименьшее', 'small'], engine: true
    },
    {
      id: 'rank.eq', kind: 'function', name: 'RANK.EQ', names: { ru: 'РАНГ.РВ' }, title: 'RANK.EQ',
      summary: 'Возвращает место числа в списке; при ничьей — одинаковое (высшее) место.',
      syntax: 'RANK.EQ(number, ref, [order])',
      args: [{ name: 'number', desc: 'Число, чьё место ищем.' }, { name: 'ref', desc: 'Диапазон чисел.' }, { name: 'order', desc: '`0` или пропущен — по убыванию (наибольшее = 1); любое другое число — по возрастанию.' }],
      returns: 'Число — место (ранг).',
      description: 'Равные значения получают один и тот же ранг, а следующий ранг пропускается: у `90, 90, 85` места 1, 1, 3. Текст и пустые ячейки в `ref` пропускаются.',
      examples: [
        { formula: '=RANK.EQ(85,A1:A5)', sheet: [[90], [85], [90], [70], [60]], result: '3', explain: 'Впереди два числа по 90 — у 85 третье место.' },
        { formula: '=RANK.EQ(90,A1:A5)', sheet: [[90], [85], [90], [70], [60]], result: '1', explain: 'Ничья: оба 90 делят 1-е место, 2-го в списке нет.' },
        { formula: '=RANK.EQ(60,A1:A5,1)', sheet: [[90], [85], [90], [70], [60]], result: '1', explain: '`order = 1` — считаем от меньшего: 60 минимальное.' },
        { formula: '=RANK.EQ(A1:A5,A1:A5)', sheet: [[90], [85], [90], [70], [60]], result: 'массив мест: 1, 3, 1, 4, 5', explain: 'Первый аргумент — диапазон: формула разливается и ранжирует весь список разом.' },
        { formula: '=RANK.EQ(77,A1:A5)', sheet: [[90], [85], [90], [70], [60]], result: '#N/A', explain: 'Числа 77 нет в списке.' }
      ],
      notes: ['Числа нет среди `ref` — `#N/A`.', 'Старое имя `RANK` работает так же — оставлено для совместимости.', 'Нужен средний ранг при ничьей — `RANK.AVG`.', 'Рейтинг без пропусков и ничьих строят через `COUNTIFS`.'],
      related: ['rank.avg', 'large', 'small', 'sort', 'countif'], keywords: ['ранг', 'место', 'рейтинг', 'rank', 'ранжирование', 'РАНГ'], engine: true
    },
    {
      id: 'rank.avg', kind: 'function', name: 'RANK.AVG', names: { ru: 'РАНГ.СР' }, title: 'RANK.AVG',
      summary: 'Возвращает место числа в списке; при ничьей — среднее из занимаемых мест.',
      syntax: 'RANK.AVG(number, ref, [order])',
      args: [{ name: 'number', desc: 'Число, чьё место ищем.' }, { name: 'ref', desc: 'Диапазон чисел.' }, { name: 'order', desc: '`0` или пропущен — по убыванию; иное число — по возрастанию.' }],
      returns: 'Число; при ничьей может быть дробным (например, 1,5).',
      description: 'Отличается от `RANK.EQ` только ничьими: для `90, 90, 85` оба 90 получают (1 + 2) / 2 = 1,5, а у 85 — 3.',
      examples: [
        { formula: '=RANK.AVG(90,A1:A5)', sheet: [[90], [85], [90], [70], [60]], result: '1.5', explain: 'Два числа делят места 1 и 2 — получают по 1,5.' },
        { formula: '=RANK.AVG(85,A1:A5)', sheet: [[90], [85], [90], [70], [60]], result: '3', explain: 'Без ничьи результат тот же, что у `RANK.EQ`.' },
        { formula: '=RANK.AVG(77,A1:A5)', sheet: [[90], [85], [90], [70], [60]], result: '#N/A', explain: 'Числа 77 нет в списке.' }
      ],
      notes: ['Числа нет среди `ref` — `#N/A`.', 'Сумма рангов всех элементов всегда равна 1 + 2 + … + n — удобно для статистических критериев.'],
      related: ['rank.eq', 'large', 'small'], keywords: ['ранг', 'средний ранг', 'ничья', 'rank', 'РАНГ.СР'], engine: true
    },
    {
      id: 'mode.sngl', kind: 'function', name: 'MODE.SNGL', names: { ru: 'МОДА.ОДН' }, title: 'MODE.SNGL',
      summary: 'Возвращает моду — самое частое число набора.',
      syntax: 'MODE.SNGL(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число. Если несколько значений встречаются одинаково часто — то, что стоит в списке раньше.',
      description: 'Текст и пустые ячейки в диапазоне пропускаются. Если повторов нет вообще — `#N/A`.',
      examples: [
        { formula: '=MODE.SNGL(A1:A6)', sheet: [[1], [2], [2], [3], [3], [3]], result: '3', explain: 'Тройка встречается три раза.' },
        { formula: '=MODE.SNGL(A1:A4)', sheet: [[1], [1], [2], [2]], result: '1', explain: 'Ничья по частоте — берётся первое встретившееся.' },
        { formula: '=MODE.SNGL(A1:A3)', sheet: [[1], [2], [3]], result: '#N/A', explain: 'Нет ни одного повтора.' }
      ],
      notes: ['Для нескольких мод сразу есть `MODE.MULT` (в этом справочнике пока нет).', 'Старое имя `MODE` работает так же — оставлено для совместимости.', 'Для текста моды нет: используйте `UNIQUE` + `COUNTIF` + `SORTBY` или сводную таблицу.'],
      related: ['median', 'average', 'countif'], keywords: ['мода', 'самое частое', 'mode', 'МОДА'], engine: true
    },
    {
      id: 'percentile.inc', kind: 'function', name: 'PERCENTILE.INC', names: { ru: 'ПРОЦЕНТИЛЬ.ВКЛ' }, title: 'PERCENTILE.INC',
      summary: 'Возвращает k-й процентиль набора, k от 0 до 1 включительно.',
      syntax: 'PERCENTILE.INC(array, k)',
      args: [{ name: 'array', desc: 'Диапазон или массив чисел.' }, { name: 'k', desc: 'Доля от 0 до 1: `0,25` — 25-й процентиль.' }],
      returns: 'Число; между соседними значениями определяется линейной интерполяцией.',
      description: '`k = 0` даёт минимум, `k = 1` — максимум, `k = 0,5` — медиану. Позиция вычисляется как `k × (n − 1)` от нуля; если она дробная, значение берётся пропорционально между соседями.',
      examples: [
        { formula: '=PERCENTILE.INC(A1:A5,0.25)', sheet: [[1], [2], [3], [4], [5]], result: '2', explain: 'Позиция 0,25 × 4 = 1 (от нуля) — второе число, 2.' },
        { formula: '=PERCENTILE.INC(A1:A5,0.1)', sheet: [[1], [2], [3], [4], [5]], result: '1.4', explain: 'Позиция 0,4: 1 + 0,4 × (2 − 1) = 1,4.' },
        { formula: '=PERCENTILE.INC(A1:A5,1.2)', sheet: [[1], [2], [3], [4], [5]], result: '#NUM!', explain: '`k` вне диапазона 0…1.' }
      ],
      notes: ['`k` меньше 0 или больше 1 — `#NUM!`.', 'Старое имя `PERCENTILE` работает так же — оставлено для совместимости.', 'Версия без крайних значений — `PERCENTILE.EXC`.'],
      related: ['percentile.exc', 'quartile.inc', 'median', 'large'], keywords: ['процентиль', 'перцентиль', 'percentile', 'ПРОЦЕНТИЛЬ', 'квантиль'], engine: true
    },
    {
      id: 'percentile.exc', kind: 'function', name: 'PERCENTILE.EXC', names: { ru: 'ПРОЦЕНТИЛЬ.ИСКЛ' }, title: 'PERCENTILE.EXC',
      summary: 'Возвращает k-й процентиль набора, k строго между 0 и 1.',
      syntax: 'PERCENTILE.EXC(array, k)',
      args: [{ name: 'array', desc: 'Диапазон или массив чисел.' }, { name: 'k', desc: 'Доля строго между 0 и 1.' }],
      returns: 'Число; линейная интерполяция.',
      description: 'Позиция считается как `k × (n + 1)` (с единицы). Если она выходит за пределы набора — `#NUM!`, поэтому минимум и максимум получить нельзя, а для малых наборов недоступны и редкие `k`.',
      examples: [
        { formula: '=PERCENTILE.EXC(A1:A5,0.25)', sheet: [[1], [2], [3], [4], [5]], result: '1.5', explain: 'Позиция 0,25 × 6 = 1,5 — посередине между 1 и 2.' },
        { formula: '=PERCENTILE.EXC(A1:A5,0.5)', sheet: [[1], [2], [3], [4], [5]], result: '3', explain: 'Середина — медиана.' },
        { formula: '=PERCENTILE.EXC(A1:A5,0.1)', sheet: [[1], [2], [3], [4], [5]], result: '#NUM!', explain: 'Позиция 0,6 меньше 1 — вне набора.' }
      ],
      notes: ['`k` = 0, 1 или слишком близко к ним для размера набора — `#NUM!`.', 'На одних и тех же данных результат отличается от `PERCENTILE.INC` — это не ошибка, а другой метод.'],
      related: ['percentile.inc', 'quartile.exc', 'median'], keywords: ['процентиль', 'перцентиль', 'исключая', 'percentile', 'ПРОЦЕНТИЛЬ.ИСКЛ'], engine: true
    },
    {
      id: 'quartile.inc', kind: 'function', name: 'QUARTILE.INC', names: { ru: 'КВАРТИЛЬ.ВКЛ' }, title: 'QUARTILE.INC',
      summary: 'Возвращает квартиль набора (метод «включительно»): 0 — минимум, 1 — Q1, 2 — медиана, 3 — Q3, 4 — максимум.',
      syntax: 'QUARTILE.INC(array, quart)',
      args: [{ name: 'array', desc: 'Диапазон или массив чисел.' }, { name: 'quart', desc: 'Номер квартиля от 0 до 4.' }],
      returns: 'Число.',
      description: 'То же, что `PERCENTILE.INC` с `k = quart / 4`. Квартили устойчивы к выбросам, потому по ним строят «ящик с усами» и отсекают выбросы (правило 1,5 × IQR).',
      examples: [
        { formula: '=QUARTILE.INC(A1:A6,1)', sheet: [[30], [35], [40], [50], [60], [200]], result: '36.25', explain: 'Первый квартиль зарплат: между 35 и 40, позиция 1,25.' },
        { formula: '=QUARTILE.INC(A1:A6,2)', sheet: [[30], [35], [40], [50], [60], [200]], result: '45', explain: 'Медиана: (40 + 50) / 2.' },
        { formula: '=QUARTILE.INC(A1:A6,4)', sheet: [[30], [35], [40], [50], [60], [200]], result: '200', explain: '4 — максимум, 0 дало бы минимум.' },
        { formula: '=QUARTILE.INC(A1:A6,5)', sheet: [[30], [35], [40], [50], [60], [200]], result: '#NUM!', explain: 'Допустимы номера 0…4.' }
      ],
      notes: ['`quart` вне 0…4 — `#NUM!`.', 'Старое имя `QUARTILE` работает так же — оставлено для совместимости.', 'Межквартильный размах: `=QUARTILE.INC(r,3)-QUARTILE.INC(r,1)`.'],
      related: ['quartile.exc', 'percentile.inc', 'median', 'min', 'max'], keywords: ['квартиль', 'quartile', 'КВАРТИЛЬ', 'межквартильный', 'выбросы'], engine: true
    },
    {
      id: 'quartile.exc', kind: 'function', name: 'QUARTILE.EXC', names: { ru: 'КВАРТИЛЬ.ИСКЛ' }, title: 'QUARTILE.EXC',
      summary: 'Возвращает квартиль набора (метод «исключая»): 1 — Q1, 2 — медиана, 3 — Q3.',
      syntax: 'QUARTILE.EXC(array, quart)',
      args: [{ name: 'array', desc: 'Диапазон или массив чисел.' }, { name: 'quart', desc: 'Номер квартиля: 1, 2 или 3.' }],
      returns: 'Число.',
      description: 'То же, что `PERCENTILE.EXC` с `k = quart / 4`. Минимум и максимум не поддерживаются.',
      examples: [
        { formula: '=QUARTILE.EXC(A1:A5,1)', sheet: [[1], [2], [3], [4], [5]], result: '1.5', explain: 'Позиция 0,25 × 6 = 1,5.' },
        { formula: '=QUARTILE.EXC(A1:A5,3)', sheet: [[1], [2], [3], [4], [5]], result: '4.5', explain: 'Позиция 4,5: между 4 и 5.' },
        { formula: '=QUARTILE.EXC(A1:A5,4)', sheet: [[1], [2], [3], [4], [5]], result: '#NUM!', explain: 'Для `.EXC` допустимы только 1…3.' }
      ],
      notes: ['`quart` не 1, 2, 3 — `#NUM!`.', 'Результат отличается от `QUARTILE.INC` на тех же данных — разные методы.'],
      related: ['quartile.inc', 'percentile.exc', 'median'], keywords: ['квартиль', 'quartile', 'исключая', 'КВАРТИЛЬ.ИСКЛ'], engine: true
    },
    {
      id: 'stdev.s', kind: 'function', name: 'STDEV.S', names: { ru: 'СТАНДОТКЛОН.В' }, title: 'STDEV.S',
      summary: 'Стандартное отклонение по выборке (делитель n − 1).',
      syntax: 'STDEV.S(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число — «типичный разброс» значений вокруг среднего, в единицах самих данных.',
      description: 'Используйте, когда данные — выборка из большей совокупности (оценки нескольких студентов из потока). Текст и пустые в диапазонах пропускаются. Это корень из `VAR.S`.',
      examples: [
        { formula: '=STDEV.S(A1:A5)', sheet: [[1], [2], [3], [4], [5]], result: '1.5811388300841898', explain: 'Среднее 3; сумма квадратов отклонений 10; √(10 / 4).' },
        { formula: '=STDEV.S(A1:A1)', sheet: [[7]], result: '#DIV/0!', explain: 'При одном числе делить на n − 1 = 0 нельзя.' },
        { formula: '=STDEV.S(A1:A3)', sheet: [[5], [5], [5]], result: '0', explain: 'Все значения равны — разброса нет.' }
      ],
      notes: ['Меньше двух чисел — `#DIV/0!`.', 'Старое имя `STDEV` работает так же — оставлено для совместимости.', 'Если данные — вся совокупность, нужна `STDEV.P`.', 'Сравнивая разброс двух наборов, помните: `STDEV.S` измеряется в тех же единицах, что и данные.'],
      related: ['stdev.p', 'var.s', 'average', 'median'], keywords: ['стандартное отклонение', 'разброс', 'выборка', 'stdev', 'СТАНДОТКЛОН', 'sigma'], engine: true
    },
    {
      id: 'stdev.p', kind: 'function', name: 'STDEV.P', names: { ru: 'СТАНДОТКЛОН.Г' }, title: 'STDEV.P',
      summary: 'Стандартное отклонение по всей совокупности (делитель n).',
      syntax: 'STDEV.P(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число.',
      description: 'Используйте, когда в диапазоне — вся совокупность целиком (все сотрудники отдела, а не их часть). Корень из `VAR.P`. Всегда немного меньше `STDEV.S` на тех же данных.',
      examples: [
        { formula: '=STDEV.P(A1:A5)', sheet: [[1], [2], [3], [4], [5]], result: '1.4142135623730951', explain: 'Сумма квадратов отклонений 10; √(10 / 5).' },
        { formula: '=STDEV.P(A1:A1)', sheet: [[7]], result: '0', explain: 'Одно число: разброса нет, деления на ноль тут нет.' }
      ],
      notes: ['Пустой набор — `#DIV/0!`.', 'Старое имя `STDEVP` работает так же — оставлено для совместимости.', 'Сомневаетесь — берите `STDEV.S`.'],
      related: ['stdev.s', 'var.p', 'average'], keywords: ['стандартное отклонение', 'совокупность', 'stdevp', 'СТАНДОТКЛОН.Г'], engine: true
    },
    {
      id: 'var.s', kind: 'function', name: 'VAR.S', names: { ru: 'ДИСП.В' }, title: 'VAR.S',
      summary: 'Дисперсия по выборке (делитель n − 1).',
      syntax: 'VAR.S(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число — средний квадрат отклонения от среднего (в квадрате единиц данных).',
      description: 'Квадрат `STDEV.S`. Текст и пустые в диапазонах пропускаются. Дисперсия удобна в расчётах, а для объяснений людям лучше стандартное отклонение — оно в тех же единицах.',
      examples: [
        { formula: '=VAR.S(A1:A5)', sheet: [[1], [2], [3], [4], [5]], result: '2.5', explain: 'Сумма квадратов отклонений 10, делим на 4.' },
        { formula: '=VAR.S(A1:A1)', sheet: [[7]], result: '#DIV/0!', explain: 'Одно число — делить на 0.' }
      ],
      notes: ['Меньше двух чисел — `#DIV/0!`.', 'Старое имя `VAR` работает так же — оставлено для совместимости.', 'Вся совокупность — `VAR.P`.'],
      related: ['var.p', 'stdev.s', 'average'], keywords: ['дисперсия', 'выборка', 'var', 'ДИСП'], engine: true
    },
    {
      id: 'var.p', kind: 'function', name: 'VAR.P', names: { ru: 'ДИСП.Г' }, title: 'VAR.P',
      summary: 'Дисперсия по всей совокупности (делитель n).',
      syntax: 'VAR.P(number1, [number2], …)',
      args: [{ name: 'number1', desc: 'Число или диапазон.' }, { name: 'number2, …', desc: 'Необязательно: ещё числа или диапазоны.' }],
      returns: 'Число.',
      description: 'Квадрат `STDEV.P`. Используйте, когда данные — вся совокупность, а не выборка.',
      examples: [
        { formula: '=VAR.P(A1:A5)', sheet: [[1], [2], [3], [4], [5]], result: '2', explain: 'Сумма квадратов отклонений 10, делим на 5.' },
        { formula: '=VAR.P(A1:A3)', sheet: [[4], [4], [4]], result: '0', explain: 'Одинаковые числа — нулевая дисперсия.' }
      ],
      notes: ['Пустой набор — `#DIV/0!`.', 'Старое имя `VARP` работает так же — оставлено для совместимости.'],
      related: ['var.s', 'stdev.p', 'average'], keywords: ['дисперсия', 'совокупность', 'varp', 'ДИСП.Г'], engine: true
    }
  ]
});
App.reference.category({
  id: 'logical',
  title: 'Логические функции',
  order: 17,
  description: 'Условия, И/ИЛИ, обработка ошибок.',
  entries: [
    {
      id: 'if', kind: 'function', name: 'IF', names: { ru: 'ЕСЛИ' }, title: 'IF',
      summary: 'Возвращает одно значение, если условие верно, и другое, если нет.',
      syntax: 'IF(logical_test, value_if_true, [value_if_false])',
      args: [{ name: 'logical_test', desc: 'Условие.' }, { name: 'value_if_true', desc: 'Что вернуть при `TRUE`.' }, { name: 'value_if_false', desc: 'Что вернуть при `FALSE`; если опущено — `FALSE`.' }],
      returns: 'Значение одной из двух веток; вычисляется только выбранная.',
      description: 'Основа ветвления. Условия объединяют `AND`, `OR`, `NOT`; ветки можно вкладывать друг в друга.',
      examples: [
        { formula: '=IF(A1>=50,"pass","fail")', sheet: [[72]], result: 'pass', explain: '72 ≥ 50 — первая ветка.' },
        { formula: '=IF(A1>100,"big")', sheet: [[5]], result: 'FALSE', explain: 'Третий аргумент опущен — вернётся `FALSE`.' }
      ],
      related: ['and', 'or', 'not', 'iferror'], keywords: ['если', 'условие', 'ветвление'], engine: true
    },
    {
      id: 'and', kind: 'function', name: 'AND', names: { ru: 'И' }, title: 'AND',
      summary: 'Верно, если верны все условия.',
      syntax: 'AND(logical1, [logical2], …)',
      args: [{ name: 'logical1', desc: 'Условие или диапазон логических значений.' }, { name: 'logical2, …', desc: 'Необязательно: ещё условия.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'В диапазонах текст и пустые ячейки пропускаются; если логических значений нет — `#VALUE!`.',
      examples: [{ formula: '=AND(A1>0,A1<10)', sheet: [[5]], result: 'TRUE', explain: 'Оба условия выполнены.' }],
      related: ['or', 'not', 'xor', 'if'], keywords: ['и', 'все условия'], engine: true
    },
    {
      id: 'or', kind: 'function', name: 'OR', names: { ru: 'ИЛИ' }, title: 'OR',
      summary: 'Верно, если верно хотя бы одно условие.',
      syntax: 'OR(logical1, [logical2], …)',
      args: [{ name: 'logical1', desc: 'Условие или диапазон логических значений.' }, { name: 'logical2, …', desc: 'Необязательно: ещё условия.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Правила для диапазонов — как у `AND`.',
      examples: [{ formula: '=OR(A1<0,A1>10)', sheet: [[5]], result: 'FALSE', explain: 'Ни одно условие не выполнено.' }],
      related: ['and', 'not', 'xor', 'if'], keywords: ['или', 'любое условие'], engine: true
    },
    {
      id: 'not', kind: 'function', name: 'NOT', names: { ru: 'НЕ' }, title: 'NOT',
      summary: 'Меняет `TRUE` на `FALSE` и наоборот.',
      syntax: 'NOT(logical)',
      args: [{ name: 'logical', desc: 'Значение или условие.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Число `0` считается `FALSE`, любое другое число — `TRUE`.',
      examples: [{ formula: '=NOT(A1=5)', sheet: [[5]], result: 'FALSE', explain: 'Условие верно, `NOT` переворачивает.' }],
      related: ['and', 'or', 'if'], keywords: ['не', 'отрицание'], engine: true
    },
    {
      id: 'xor', kind: 'function', name: 'XOR', names: { ru: 'ИСКЛИЛИ' }, title: 'XOR',
      summary: 'Исключающее ИЛИ: верно, если истинных аргументов нечётное количество.',
      syntax: 'XOR(logical1, [logical2], …)',
      args: [{ name: 'logical1', desc: 'Условие или диапазон.' }, { name: 'logical2, …', desc: 'Необязательно: ещё условия.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'С двумя аргументами — «ровно одно из двух». С тремя и более — «нечётное число истинных», а не «ровно одно».',
      examples: [
        { formula: '=XOR(TRUE,FALSE)', result: 'TRUE', explain: 'Ровно одно истинно.' },
        { formula: '=XOR(TRUE,TRUE,TRUE)', result: 'TRUE', explain: 'Три истинных — нечётно.' }
      ],
      related: ['and', 'or', 'not'], keywords: ['исключающее или'], engine: true
    },
    {
      id: 'iferror', kind: 'function', name: 'IFERROR', names: { ru: 'ЕСЛИОШИБКА' }, title: 'IFERROR',
      summary: 'Возвращает запасное значение, если формула дала любую ошибку.',
      syntax: 'IFERROR(value, value_if_error)',
      args: [{ name: 'value', desc: 'Формула, которая может вернуть ошибку.' }, { name: 'value_if_error', desc: 'Что вернуть вместо ошибки.' }],
      returns: 'Результат `value` или `value_if_error`.',
      description: 'Ловит все ошибки (`#DIV/0!`, `#N/A`, `#VALUE!` …) и маскирует настоящие баги. Для одного `#N/A` лучше `IFNA`.',
      examples: [{ formula: '=IFERROR(10/A1,0)', sheet: [[0]], result: '0', explain: 'Деление на ноль заменено нулём.' }],
      related: ['ifna', 'if'], keywords: ['обработка ошибок', 'скрыть ошибку'], engine: true
    },
    {
      id: 'ifna', kind: 'function', name: 'IFNA', names: { ru: 'ЕСНД' }, title: 'IFNA',
      summary: 'Возвращает запасное значение, только если результат — `#N/A`.',
      syntax: 'IFNA(value, value_if_na)',
      args: [{ name: 'value', desc: 'Формула, которая может вернуть `#N/A`.' }, { name: 'value_if_na', desc: 'Что вернуть вместо `#N/A`.' }],
      returns: 'Результат `value` или `value_if_na`.',
      description: 'Другие ошибки проходят насквозь — это точнее `IFERROR`. Типичное применение: `IFNA(VLOOKUP(…), "нет")`.',
      examples: [
        { formula: '=IFNA(7,"нет")', result: '7', explain: 'Не ошибка — значение возвращается как есть.' },
        { formula: '=IFNA(1/0,"нет")', result: '#DIV/0!', explain: 'Другая ошибка не перехватывается.' }
      ],
      related: ['iferror', 'vlookup', 'err-na'], keywords: ['n/a', 'не найдено'], engine: true
    },
    {
      id: 'true', kind: 'function', name: 'TRUE', names: { ru: 'ИСТИНА' }, title: 'TRUE',
      summary: 'Возвращает логическое значение `TRUE`.',
      syntax: 'TRUE()',
      args: [],
      returns: '`TRUE`.',
      description: 'Слово `TRUE` можно писать и без скобок. В арифметике `TRUE` равно `1`.',
      examples: [{ formula: '=TRUE()+1', result: '2', explain: '`TRUE` приводится к 1.' }],
      related: ['false', 'if'], keywords: ['истина'], engine: true
    },
    {
      id: 'false', kind: 'function', name: 'FALSE', names: { ru: 'ЛОЖЬ' }, title: 'FALSE',
      summary: 'Возвращает логическое значение `FALSE`.',
      syntax: 'FALSE()',
      args: [],
      returns: '`FALSE`.',
      description: 'Слово `FALSE` можно писать и без скобок. В арифметике `FALSE` равно `0`.',
      examples: [{ formula: '=FALSE()+1', result: '1', explain: '`FALSE` приводится к 0.' }],
      related: ['true', 'if'], keywords: ['ложь'], engine: true
    },
    {
      id: 'ifs', kind: 'function', name: 'IFS', names: { ru: 'ЕСЛИМН' }, title: 'IFS',
      summary: 'Проверяет условия по порядку и возвращает значение для первого истинного.',
      syntax: 'IFS(logical_test1, value_if_true1, [logical_test2, value_if_true2], …)',
      args: [{ name: 'logical_test1', desc: 'Первое условие.' }, { name: 'value_if_true1', desc: 'Что вернуть, если оно истинно.' }, { name: 'logical_test2, …', desc: 'Необязательно: следующие пары «условие — значение».' }],
      returns: 'Значение первого истинного условия, либо `#N/A`, если истинных нет.',
      description: 'Заменяет цепочку вложенных `IF`. Нет ветки «иначе» — для неё последним условием ставят `TRUE`.',
      examples: [
        { formula: '=IFS(A1>=90,"A",A1>=70,"B",TRUE,"C")', sheet: [[75]], result: 'B', explain: '90 не набрано, 70 — набрано.' },
        { formula: '=IFS(A1>=90,"A",A1>=70,"B")', sheet: [[10]], result: '#N/A', explain: 'Ни одно условие не истинно.' }
      ],
      notes: ['Условия проверяются сверху вниз, порядок важен: сначала самые строгие.', 'Нечётное число аргументов — ошибка.'],
      related: ['if', 'switch', 'iferror'], keywords: ['несколько условий', 'вложенные if', 'case when'], engine: true
    },
    {
      id: 'switch', kind: 'function', name: 'SWITCH', names: { ru: 'ПЕРЕКЛЮЧ' }, title: 'SWITCH',
      summary: 'Сравнивает выражение со списком значений и возвращает соответствующий результат.',
      syntax: 'SWITCH(expression, value1, result1, [value2, result2], …, [default])',
      args: [{ name: 'expression', desc: 'Что сравниваем.' }, { name: 'value1', desc: 'Значение для сравнения.' }, { name: 'result1', desc: 'Результат при совпадении.' }, { name: 'default', desc: 'Необязательно: результат, если совпадений нет (последний одиночный аргумент).' }],
      returns: 'Результат первого совпадения, `default` или `#N/A`.',
      description: 'Как `IFS`, но сравнивает одно выражение на равенство: компактнее, чем много `IF(A1=…)`.',
      examples: [
        { formula: '=SWITCH(A1,1,"Низкий",2,"Средний",3,"Высокий","—")', sheet: [[2]], result: 'Средний', explain: 'Совпало со вторым значением.' },
        { formula: '=SWITCH(A1,1,"Низкий",2,"Средний","другое")', sheet: [[9]], result: 'другое', explain: 'Совпадений нет — вернулся `default`.' }
      ],
      notes: ['Без `default` и без совпадений даст `#N/A`.', 'Подходит только для равенства; диапазоны и неравенства — `IFS`.'],
      related: ['ifs', 'if'], keywords: ['case', 'переключатель', 'подстановка значения'], engine: true
    }
  ]
});
App.reference.category({
  id: 'information',
  title: 'Информационные функции',
  order: 50,
  description: 'Проверить тип значения, пустоту, ошибку.',
  entries: [
    {
      id: 'isnumber', kind: 'function', name: 'ISNUMBER', names: { ru: 'ЕЧИСЛО' }, title: 'ISNUMBER',
      summary: 'Проверяет, является ли значение числом.',
      syntax: 'ISNUMBER(value)',
      args: [{ name: 'value', desc: 'Любое значение или ячейка.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Даты и время — тоже числа. Число, записанное текстом, — **не** число.',
      examples: [
        { formula: '=ISNUMBER(A1)', sheet: [[5]], result: 'TRUE', explain: 'Число.' },
        { formula: '=ISNUMBER("5")', result: 'FALSE', explain: 'Текст в кавычках — не число.' }
      ],
      notes: ['Частая диагностика «не считается»: `ISNUMBER` даёт `FALSE`.'],
      related: ['istext', 'isblank', 'value'], keywords: ['это число', 'тип данных'], engine: true
    },
    {
      id: 'istext', kind: 'function', name: 'ISTEXT', names: { ru: 'ЕТЕКСТ' }, title: 'ISTEXT',
      summary: 'Проверяет, является ли значение текстом.',
      syntax: 'ISTEXT(value)',
      args: [{ name: 'value', desc: 'Любое значение или ячейка.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Пустая ячейка — не текст; пустая строка `""` из формулы — текст.',
      examples: [
        { formula: '=ISTEXT(A1)', sheet: [['мёд']], result: 'TRUE', explain: 'Текст.' },
        { formula: '=ISTEXT(A1)', sheet: [[5]], result: 'FALSE', explain: 'Число.' }
      ],
      related: ['isnumber', 'isblank'], keywords: ['это текст', 'тип данных'], engine: true
    },
    {
      id: 'isblank', kind: 'function', name: 'ISBLANK', names: { ru: 'ЕПУСТО' }, title: 'ISBLANK',
      summary: 'Проверяет, пуста ли ячейка.',
      syntax: 'ISBLANK(value)',
      args: [{ name: 'value', desc: 'Ссылка на ячейку.' }],
      returns: '`TRUE` или `FALSE`.',
      description: '`TRUE` только для действительно пустой ячейки. Ячейка с формулой, вернувшей `""`, пустой не считается.',
      examples: [
        { formula: '=ISBLANK(A1)', sheet: [[]], result: 'TRUE', explain: 'Ничего не введено.' },
        { formula: '=ISBLANK(A1)', sheet: [[0]], result: 'FALSE', explain: '`0` — это значение.' }
      ],
      notes: ['Для проверки «пусто или `""`» используйте `A1=""`.'],
      related: ['isnumber', 'istext', 'if'], keywords: ['пустая ячейка', 'null'], engine: true
    },
    {
      id: 'iserror', kind: 'function', name: 'ISERROR', names: { ru: 'ЕОШИБКА' }, title: 'ISERROR',
      summary: 'Проверяет, является ли значение любой ошибкой.',
      syntax: 'ISERROR(value)',
      args: [{ name: 'value', desc: 'Значение или формула.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Ловит **все** виды ошибок, включая `#N/A`. Чаще удобнее `IFERROR`.',
      examples: [
        { formula: '=ISERROR(A1/B1)', sheet: [[1, 0]], result: 'TRUE', explain: 'Деление на ноль — `#DIV/0!`.' },
        { formula: '=ISERROR(A1/B1)', sheet: [[6, 2]], result: 'FALSE', explain: 'Ошибки нет.' }
      ],
      related: ['iferror', 'isna', 'err-value'], keywords: ['есть ошибка', 'проверить ошибку'], engine: true
    },
    {
      id: 'isna', kind: 'function', name: 'ISNA', names: { ru: 'ЕНД' }, title: 'ISNA',
      summary: 'Проверяет, является ли значение ошибкой `#N/A`.',
      syntax: 'ISNA(value)',
      args: [{ name: 'value', desc: 'Значение или формула.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Только `#N/A` — «не найдено». Другие ошибки (`#DIV/0!`, `#VALUE!`) дают `FALSE`.',
      examples: [
        { formula: '=ISNA(NA())', result: 'TRUE', explain: '`NA()` возвращает `#N/A`.' },
        { formula: '=ISNA(1/0)', result: 'FALSE', explain: '`#DIV/0!` — не `#N/A`.' }
      ],
      related: ['ifna', 'na', 'iserror', 'err-na'], keywords: ['не найдено', 'n/a'], engine: true
    },
    {
      id: 'islogical', kind: 'function', name: 'ISLOGICAL', names: { ru: 'ЕЛОГИЧ' }, title: 'ISLOGICAL',
      summary: 'Проверяет, является ли значение логическим (`TRUE`/`FALSE`).',
      syntax: 'ISLOGICAL(value)',
      args: [{ name: 'value', desc: 'Значение или ячейка.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Текст `"TRUE"` — не логическое значение.',
      examples: [
        { formula: '=ISLOGICAL(A1>1)', sheet: [[2]], result: 'TRUE', explain: 'Сравнение даёт логическое значение.' },
        { formula: '=ISLOGICAL("TRUE")', result: 'FALSE', explain: 'Текст в кавычках, а не логическое значение.' }
      ],
      related: ['isnumber', 'istext', 'if'], keywords: ['логическое', 'boolean'], engine: true
    },
    {
      id: 'iseven', kind: 'function', name: 'ISEVEN', names: { ru: 'ЕЧЁТН' }, title: 'ISEVEN',
      summary: 'Проверяет, чётное ли число.',
      syntax: 'ISEVEN(number)',
      args: [{ name: 'number', desc: 'Число; дробная часть отбрасывается.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Для нечисловых значений — `#VALUE!`.',
      examples: [
        { formula: '=ISEVEN(A1)', sheet: [[4]], result: 'TRUE', explain: 'Чётное.' },
        { formula: '=ISEVEN(A1)', sheet: [[7]], result: 'FALSE', explain: 'Нечётное.' }
      ],
      notes: ['Альтернатива: `MOD(A1,2)=0`.'],
      related: ['isodd', 'mod'], keywords: ['чётное'], engine: true
    },
    {
      id: 'isodd', kind: 'function', name: 'ISODD', names: { ru: 'ЕНЕЧЁТ' }, title: 'ISODD',
      summary: 'Проверяет, нечётное ли число.',
      syntax: 'ISODD(number)',
      args: [{ name: 'number', desc: 'Число; дробная часть отбрасывается.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Парная к `ISEVEN`.',
      examples: [
        { formula: '=ISODD(A1)', sheet: [[7]], result: 'TRUE', explain: 'Нечётное.' },
        { formula: '=ISODD(A1)', sheet: [[4]], result: 'FALSE', explain: 'Чётное.' }
      ],
      notes: ['Полезно для раскраски «зебры» и выбора каждой второй строки.'],
      related: ['iseven', 'mod'], keywords: ['нечётное'], engine: true
    },
    {
      id: 'na', kind: 'function', name: 'NA', names: { ru: 'НД' }, title: 'NA',
      summary: 'Возвращает ошибку `#N/A`.',
      syntax: 'NA()',
      args: [],
      returns: 'Ошибка `#N/A`.',
      description: 'Намеренно ставит «нет данных»: диаграмма такую точку пропускает, а не рисует нулём.',
      examples: [
        { formula: '=ISNA(NA())', result: 'TRUE', explain: '`NA()` — это `#N/A`.' }
      ],
      notes: ['Скобки обязательны, аргументов нет.'],
      related: ['isna', 'ifna', 'err-na'], keywords: ['n/a', 'нет данных'], engine: true
    }
  ]
});
