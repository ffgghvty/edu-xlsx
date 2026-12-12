/* Справочник «LET, LAMBDA и продвинутые формулы» (этап 11): 11 функций и 4 возможности. id статей не менять.
   names.ru для новых функций не сверены с русским Excel — везде uiCheck. */
App.reference.category({
  id: 'lambda',
  title: 'LET, LAMBDA и продвинутые формулы',
  order: 28,
  description: 'LET, LAMBDA, помощники MAP, REDUCE, SCAN, BYROW, BYCOL, MAKEARRAY, GROUPBY и PIVOTBY; Name Manager, Evaluate Formula, F9 и Trace Precedents.',
  entries: [
    {
      id: 'let', kind: 'function', name: 'LET', names: { ru: 'LET' }, title: 'LET', category: 'Logical', since: 'Microsoft 365 / Excel 2021+',
      summary: 'Присваивает имена результатам вычислений внутри формулы.',
      syntax: 'LET(name1, name_value1, calculation_or_name2, [name_value2, calculation_or_name3, …])',
      args: [
        { name: 'name1', desc: 'Первое имя; должно начинаться с буквы, не быть похожим на ссылку.' },
        { name: 'name_value1', desc: 'Значение, которое получает имя.' },
        { name: 'calculation_or_name2', desc: 'Итоговое вычисление или следующее имя.' }
      ],
      returns: 'Результат последнего аргумента — вычисления.',
      description: 'Аргументы идут парами «имя, значение», последний — вычисление, в котором имена доступны. Значение вычисляется один раз. Имя видно только в последующих парах и в итоговом вычислении. Внутреннее имя перекрывает внешнее. Значением может быть диапазон (сохраняется ссылка) или массив.',
      examples: [
        { formula: '=LET(x,5,x*2)', sheet: [], result: '10', explain: 'Имя `x` равно 5; итог — `x*2`.' },
        { formula: '=LET(x,2,y,3,x*y)', sheet: [], result: '6', explain: 'Две пары «имя, значение», итог — произведение.' },
        { formula: '=LET(r,A1:A3,SUM(r)*2)', sheet: [[1], [2], [3]], result: '12', explain: 'Имя хранит диапазон; сумма 6, умноженная на 2.' },
        { formula: '=LET(x,1,LET(x,2,x)+x)', sheet: [], result: '3', explain: 'Внутри вложенного `LET` `x` равен 2, снаружи — 1.' }
      ],
      notes: ['Чётное число аргументов — формула не принимается.', 'Имя вроде `AB1` похоже на ссылку — нельзя.', 'Имя локально: в другой ячейке не видно.', 'Для отладки подставьте имя в последнюю позицию, чтобы посмотреть промежуточное значение.'],
      related: ['lambda', 'map', 'reduce', 'lm-evaluate-formula'],
      keywords: ['let', 'имена', 'переменные', 'промежуточные', 'cte'], engine: true, uiCheck: true
    },
    {
      id: 'lambda', kind: 'function', name: 'LAMBDA', names: { ru: 'LAMBDA' }, title: 'LAMBDA', category: 'Logical', since: 'Microsoft 365',
      summary: 'Создаёт собственную функцию с параметрами; вызывается на месте или по имени.',
      syntax: 'LAMBDA([parameter1, parameter2, …], calculation)',
      args: [
        { name: 'parameter', desc: 'Имя входа функции. В квадратных скобках `[p]` — необязательный параметр.' },
        { name: 'calculation', desc: 'Вычисление, использующее параметры; его результат вернёт функция.' }
      ],
      returns: 'Значение-функция; при вызове — результат вычисления.',
      description: 'Вызов на месте: сразу после `LAMBDA(…)` ставят скобки с аргументами. Без вызова ячейка покажет `#CALC!`. Неверное число аргументов — `#VALUE!`. Чтобы использовать функцию во всей книге, сохраните её под именем в {{Name Manager}}; такая `LAMBDA` может вызывать сама себя (рекурсия). Необязательные параметры проверяют через `ISOMITTED`.',
      examples: [
        { formula: '=LAMBDA(x,x*2)(5)', sheet: [], result: '10', explain: 'Параметр `x`, вызов с аргументом 5.' },
        { formula: '=LAMBDA(price,rate,price*(1+rate))(100,0.2)', sheet: [], result: '120', explain: 'Два параметра: цена и ставка.' },
        { formula: '=LAMBDA(x,[y],IF(ISOMITTED(y),x,x+y))(5)', sheet: [], result: '5', explain: 'Необязательный `y` пропущен — вернули `x`.' },
        { formula: '=LET(vat,LAMBDA(p,p*1.2),vat(100)+vat(50))', sheet: [], result: '180', explain: 'Функция в локальном имени и два вызова.' }
      ],
      notes: ['`=LAMBDA(x,x*2)` без вызова — `#CALC!`.', 'Число аргументов должно совпадать с числом параметров (кроме необязательных).', 'Предел — 253 параметра.', 'Глубина рекурсии ограничена.'],
      related: ['let', 'isomitted', 'map', 'reduce', 'byrow', 'lm-name-manager', 'err-calc'],
      keywords: ['lambda', 'лямбда', 'пользовательская функция', 'рекурсия', 'параметры'], engine: true, uiCheck: true
    },
    {
      id: 'isomitted', kind: 'function', name: 'ISOMITTED', names: { ru: 'ISOMITTED' }, title: 'ISOMITTED', category: 'Information', since: 'Microsoft 365',
      summary: 'Проверяет, пропущен ли необязательный параметр `LAMBDA`.',
      syntax: 'ISOMITTED(argument)',
      args: [{ name: 'argument', desc: 'Имя параметра `LAMBDA`, который проверяем.' }],
      returns: '`TRUE`, если значение не передано, иначе `FALSE`.',
      description: 'Работает только внутри `LAMBDA`, для её параметров. Обычно стоит в условии `IF`, чтобы задать значение по умолчанию.',
      examples: [
        { formula: '=LAMBDA(x,[y],ISOMITTED(y))(1)', sheet: [], result: 'TRUE', explain: 'Второй аргумент не передали.' },
        { formula: '=LAMBDA(x,[y],ISOMITTED(y))(1,2)', sheet: [], result: 'FALSE', explain: 'Второй аргумент передан.' }
      ],
      notes: ['Для обязательных параметров всегда `FALSE`.', 'Пропущенный параметр нельзя использовать в вычислении без проверки.'],
      related: ['lambda', 'isblank'],
      keywords: ['isomitted', 'пропущен', 'необязательный параметр'], engine: true, uiCheck: true
    },
    {
      id: 'map', kind: 'function', name: 'MAP', names: { ru: 'MAP' }, title: 'MAP', category: 'Logical', since: 'Microsoft 365',
      summary: 'Применяет `LAMBDA` к каждому элементу массива (или к парам элементов нескольких массивов).',
      syntax: 'MAP(array1, [array2, …], lambda)',
      args: [
        { name: 'array1', desc: 'Массив, элементы которого передаются в `lambda`.' },
        { name: 'array2, …', desc: 'Дополнительные массивы той же формы.' },
        { name: 'lambda', desc: '`LAMBDA` с таким числом параметров, сколько массивов; возвращает одно значение.' }
      ],
      returns: 'Массив той же формы, что входной; разливается.',
      description: '`lambda` вызывается для каждой позиции; значения в позициях независимы. Число параметров не совпало с числом массивов — `#VALUE!`.',
      examples: [
        { formula: '=SUM(MAP(A1:A3,LAMBDA(v,v*v)))', sheet: [[1], [2], [3]], result: '14', explain: 'Квадраты 1, 4, 9 — сумма 14.' },
        { formula: '=SUM(MAP(A1:A3,B1:B3,LAMBDA(a,b,a*b)))', sheet: [[1, 4], [2, 5], [3, 6]], result: '32', explain: 'Поэлементные произведения 4, 10, 18.' }
      ],
      notes: ['Размер результата всегда равен входному.', 'Ошибка в элементе попадает в результат: оборачивайте `IFERROR` внутри `lambda`.'],
      related: ['lambda', 'reduce', 'scan', 'byrow'],
      keywords: ['map', 'для каждого', 'поэлементно'], engine: true, uiCheck: true
    },
    {
      id: 'reduce', kind: 'function', name: 'REDUCE', names: { ru: 'REDUCE' }, title: 'REDUCE', category: 'Logical', since: 'Microsoft 365',
      summary: 'Сворачивает массив в одно значение, накапливая результат `LAMBDA`.',
      syntax: 'REDUCE([initial_value], array, lambda(accumulator, value))',
      args: [
        { name: 'initial_value', desc: 'Начальное значение аккумулятора; без него аккумулятор начинается пустым (в склейке "", в арифметике 0), первый элемент идёт в `v` на первом шаге.' },
        { name: 'array', desc: 'Массив для обхода.' },
        { name: 'lambda', desc: '`LAMBDA(acc, v)` — возвращает новое значение аккумулятора.' }
      ],
      returns: 'Значение аккумулятора после последнего шага.',
      description: 'На каждом шаге `lambda` получает накопленное значение и очередной элемент. Обход идёт по строкам слева направо, затем вниз.',
      examples: [
        { formula: '=REDUCE(0,A1:A3,LAMBDA(acc,v,acc+v))', sheet: [[1], [2], [3]], result: '6', explain: 'Сумма 1+2+3.' },
        { formula: '=REDUCE(1,A1:A4,LAMBDA(acc,v,acc*v))', sheet: [[1], [2], [3], [4]], result: '24', explain: 'Произведение, старт с 1.' },
        { formula: '=REDUCE("",A1:A3,LAMBDA(acc,v,acc&v))', sheet: [['a'], ['b'], ['c']], result: 'abc', explain: 'Склейка текста со стартом «пустая строка».' }
      ],
      notes: ['Без `initial_value` аккумулятор начинается пустым, а не с первого элемента: для произведения старт 0 даст 0.', 'Для всех промежуточных значений — `SCAN`.'],
      related: ['scan', 'map', 'lambda'],
      keywords: ['reduce', 'свернуть', 'аккумулятор', 'агрегат'], engine: true, uiCheck: true
    },
    {
      id: 'scan', kind: 'function', name: 'SCAN', names: { ru: 'SCAN' }, title: 'SCAN', category: 'Logical', since: 'Microsoft 365',
      summary: 'Как `REDUCE`, но возвращает все промежуточные значения аккумулятора.',
      syntax: 'SCAN([initial_value], array, lambda(accumulator, value))',
      args: [
        { name: 'initial_value', desc: 'Начальное значение аккумулятора.' },
        { name: 'array', desc: 'Массив для обхода.' },
        { name: 'lambda', desc: '`LAMBDA(acc, v)` — новое значение аккумулятора; его же `SCAN` кладёт в результат.' }
      ],
      returns: 'Массив той же формы; разливается.',
      description: 'Классическое применение — нарастающий итог без протяжки формулы.',
      examples: [
        { formula: '=TEXTJOIN(",",TRUE,SCAN(0,A1:A4,LAMBDA(acc,v,acc+v)))', sheet: [[1], [2], [3], [4]], result: '1,3,6,10', explain: 'Нарастающий итог.' },
        { formula: '=SUM(SCAN(1,A1:A3,LAMBDA(acc,v,acc*v)))', sheet: [[2], [3], [4]], result: '32', explain: 'Накопленные произведения 2, 6, 24 — сумма 32.' }
      ],
      notes: ['Последний элемент `SCAN` равен результату `REDUCE` с той же `lambda`.'],
      related: ['reduce', 'map', 'lambda'],
      keywords: ['scan', 'нарастающий итог', 'накопление'], engine: true, uiCheck: true
    },
    {
      id: 'byrow', kind: 'function', name: 'BYROW', names: { ru: 'BYROW' }, title: 'BYROW', category: 'Logical', since: 'Microsoft 365',
      summary: 'Применяет `LAMBDA` к каждой строке массива; возвращает столбец результатов.',
      syntax: 'BYROW(array, lambda(row))',
      args: [
        { name: 'array', desc: 'Массив, разбираемый по строкам.' },
        { name: 'lambda', desc: '`LAMBDA(row)` — получает строку, возвращает одно значение. Можно передать имя функции: `SUM`.' }
      ],
      returns: 'Столбец, по одному значению на строку; разливается.',
      description: '`lambda` обязана вернуть одно значение; массив на строку — `#CALC!`. Eta-форма: `BYROW(A1:C3, SUM)`.',
      examples: [
        { formula: '=TEXTJOIN(",",TRUE,BYROW(A1:B2,LAMBDA(r,SUM(r))))', sheet: [[1, 2], [3, 4]], result: '3,7', explain: 'Суммы строк.' },
        { formula: '=TEXTJOIN(",",TRUE,BYROW(A1:B2,SUM))', sheet: [[1, 2], [3, 4]], result: '3,7', explain: 'Eta-форма: функция вместо `LAMBDA`.' }
      ],
      notes: ['Массив на строку — `#CALC!`.', '`=SUM` без скобок вне помощника — `#NAME?`.'],
      related: ['bycol', 'map', 'makearray', 'lambda'],
      keywords: ['byrow', 'по строкам', 'итог по строке', 'eta'], engine: true, uiCheck: true
    },
    {
      id: 'bycol', kind: 'function', name: 'BYCOL', names: { ru: 'BYCOL' }, title: 'BYCOL', category: 'Logical', since: 'Microsoft 365',
      summary: 'Применяет `LAMBDA` к каждому столбцу массива; возвращает строку результатов.',
      syntax: 'BYCOL(array, lambda(column))',
      args: [
        { name: 'array', desc: 'Массив, разбираемый по столбцам.' },
        { name: 'lambda', desc: '`LAMBDA(column)` — получает столбец, возвращает одно значение. Можно передать имя функции: `MAX`.' }
      ],
      returns: 'Строка, по одному значению на столбец; разливается.',
      description: 'Аналог `BYROW` по столбцам. Массив на столбец — `#CALC!`.',
      examples: [
        { formula: '=TEXTJOIN(",",TRUE,BYCOL(A1:B2,MAX))', sheet: [[1, 2], [3, 4]], result: '3,4', explain: 'Максимумы столбцов.' },
        { formula: '=SUM(BYCOL(A1:B2,LAMBDA(c,SUM(c))))', sheet: [[1, 2], [3, 4]], result: '10', explain: 'Суммы столбцов 4 и 6.' }
      ],
      notes: ['Для итогов по строкам — `BYROW`.'],
      related: ['byrow', 'map', 'lambda'],
      keywords: ['bycol', 'по столбцам', 'итог по столбцу'], engine: true, uiCheck: true
    },
    {
      id: 'makearray', kind: 'function', name: 'MAKEARRAY', names: { ru: 'MAKEARRAY' }, title: 'MAKEARRAY', category: 'Logical', since: 'Microsoft 365',
      summary: 'Строит массив заданного размера, вызывая `LAMBDA` для каждой позиции.',
      syntax: 'MAKEARRAY(rows, cols, lambda(row, col))',
      args: [
        { name: 'rows', desc: 'Число строк (не меньше 1).' },
        { name: 'cols', desc: 'Число столбцов (не меньше 1).' },
        { name: 'lambda', desc: '`LAMBDA(r, c)` — номера строки и столбца с 1; возвращает значение ячейки.' }
      ],
      returns: 'Массив `rows × cols`; разливается.',
      description: 'Значение зависит от позиции: так строят таблицу умножения, единичную матрицу и т. п.',
      examples: [
        { formula: '=SUM(MAKEARRAY(3,3,LAMBDA(r,c,r*c)))', sheet: [], result: '36', explain: 'Таблица умножения 3×3: сумма 36.' },
        { formula: '=TEXTJOIN(",",TRUE,MAKEARRAY(2,3,LAMBDA(r,c,r*c)))', sheet: [], result: '1,2,3,2,4,6', explain: 'Значения по строкам.' }
      ],
      notes: ['Размеры меньше 1 — `#VALUE!`.'],
      related: ['sequence', 'map', 'byrow', 'lambda'],
      keywords: ['makearray', 'построить массив', 'таблица умножения'], engine: true, uiCheck: true
    },
    {
      id: 'groupby', kind: 'function', name: 'GROUPBY', names: { ru: 'ГРУППИРОВАТЬПО' }, title: 'GROUPBY', category: 'Lookup & reference', since: 'Microsoft 365', verify: true,
      summary: 'Группирует строки по значениям одного или нескольких столбцов и агрегирует значения.',
      syntax: 'GROUPBY(row_fields, values, function, [field_headers], [total_depth], [sort_order], [filter_array], [field_relationship])',
      args: [
        { name: 'row_fields', desc: 'Столбец (столбцы) для группировки.' },
        { name: 'values', desc: 'Столбец (столбцы) значений для агрегации.' },
        { name: 'function', desc: 'Агрегат: `SUM`, `AVERAGE`, `COUNT`, `MAX`, `MIN` … или `LAMBDA`.' },
        { name: 'field_headers', desc: 'Есть ли заголовки: `0` нет, `1` да (не выводить), `2` нет (вывести), `3` да (вывести); по умолчанию автоопределение.' },
        { name: 'total_depth', desc: 'Итоги: `0` нет, `1` общий (по умолчанию), `2` общий и промежуточные; отрицательное — итоги сверху.' },
        { name: 'sort_order', desc: 'Номер столбца результата для сортировки; отрицательный — по убыванию.' },
        { name: 'filter_array', desc: '`TRUE`/`FALSE` по строкам — отбор до группировки.' },
        { name: 'field_relationship', desc: 'Связь полей: `0` иерархия (по умолчанию), `1` таблица.' }
      ],
      returns: 'Массив со столбцами группировки и агрегатами; разливается.',
      description: 'Формульный аналог сводной таблицы с полями в Rows и Values. Пересчитывается сам, результат можно вкладывать в другие формулы. Группы без учёта регистра.',
      examples: [
        { formula: '=ROWS(GROUPBY(A1:A3,B1:B3,SUM,0,0))', sheet: [['a', 1], ['b', 2], ['a', 3]], result: '2', explain: 'Две группы — `a` и `b`; без итоговой строки.' },
        { formula: '=ROWS(GROUPBY(A1:A3,B1:B3,SUM,0,1))', sheet: [['a', 1], ['b', 2], ['a', 3]], result: '3', explain: 'Две группы и общий итог.' },
        { formula: '=SUM(GROUPBY(A1:A3,B1:B3,SUM,0,0))', sheet: [['a', 1], ['b', 2], ['a', 3]], result: '6', explain: 'Суммы групп: `a` — 4, `b` — 2; текст `SUM` пропускает.' }
      ],
      notes: ['Формат: `a 4`, `b 2` при `SUM`.', 'Размер `row_fields` и `values` по высоте должен совпадать — иначе `#VALUE!`.', 'Укажите `field_headers` явно: автоопределение шапки может ошибиться.', 'Только Microsoft 365; название на русском Excel не сверено.'],
      related: ['pivotby', 'sortby', 'unique', 'pv-pivot-table', 'lambda'],
      keywords: ['groupby', 'группировка', 'группировать', 'group by', 'свод'], engine: true, uiCheck: true
    },
    {
      id: 'pivotby', kind: 'function', name: 'PIVOTBY', names: { ru: 'СВОДНАЯПО' }, title: 'PIVOTBY', category: 'Lookup & reference', since: 'Microsoft 365', verify: true,
      summary: 'Строит кросс-таблицу формулой: поля для строк и для столбцов, агрегат на пересечении.',
      syntax: 'PIVOTBY(row_fields, col_fields, values, function, [field_headers], [row_total_depth], [row_sort_order], [col_total_depth], [col_sort_order], [filter_array], [relative_to])',
      args: [
        { name: 'row_fields', desc: 'Поля, формирующие строки.' },
        { name: 'col_fields', desc: 'Поля, формирующие столбцы.' },
        { name: 'values', desc: 'Значения для агрегации.' },
        { name: 'function', desc: 'Агрегат или `LAMBDA`.' },
        { name: 'field_headers', desc: 'Как в `GROUPBY`.' },
        { name: 'row_total_depth, col_total_depth', desc: 'Итоги по строкам и по столбцам: `0` нет, `1` общий, `2` общий и промежуточные.' },
        { name: 'row_sort_order, col_sort_order', desc: 'Сортировка по номеру столбца (строки); отрицательный — по убыванию.' },
        { name: 'filter_array', desc: '`TRUE`/`FALSE` по строкам.' },
        { name: 'relative_to', desc: 'Относительно чего считать `PERCENTOF`.' }
      ],
      returns: 'Кросс-таблица; разливается.',
      description: 'Формульный аналог сводной таблицы с полями в Rows, Columns и Values. Нет {{Refresh}}: пересчёт автоматический.',
      examples: [
        { formula: '=SUM(PIVOTBY(A1:A4,B1:B4,C1:C4,SUM,0,0,1,0))', sheet: [['a', 'x', 1], ['a', 'y', 2], ['b', 'x', 3], ['b', 'y', 4]], result: '10', explain: 'Без итогов; сумма значений кросс-таблицы 1+2+3+4 (подписи — текст, пропускаются).' }
      ],
      notes: ['Нужно больше аргументов, чем у `GROUPBY`, — задавайте явно.', 'Только Microsoft 365; название на русском Excel не сверено.'],
      related: ['groupby', 'pv-pivot-table', 'lambda'],
      keywords: ['pivotby', 'кросс-таблица', 'свод', 'сводная формулой'], engine: true, uiCheck: true
    },
    {
      id: 'lm-name-manager', kind: 'feature', name: 'Name Manager', title: 'Диспетчер имён (Name Manager)',
      summary: 'Окно со всеми именами книги: здесь создают, правят и удаляют имена, в том числе именованные `LAMBDA`.',
      description: 'Откройте {{Formulas > Name Manager}} (Windows — ещё Ctrl+F3). {{New…}} создаёт имя: {{Name}} (без пробелов, не похоже на ссылку), {{Scope}} ({{Workbook}} или конкретный лист), {{Comment}} и {{Refers to}} — формула. Для функции вводите `=LAMBDA(price, rate, price*(1+rate))`; вызывается как `=GROSS(100, 0.2)`. В {{Refers to}} можно ссылаться на само имя — это рекурсия.',
      notes: ['Имя с областью «лист» не видно на других листах.', 'Ссылки в определении без `$` смещаются при вызове из другой ячейки.', 'Длинные определения удобнее писать в Advanced Formula Environment (Excel Labs).'],
      related: ['lambda', 'let', 'lm-evaluate-formula'],
      keywords: ['name manager', 'диспетчер имён', 'именованный диапазон', 'именованная лямбда', 'refers to'],
      mac: 'Formulas > Define Name — форма создания; список — Name Manager (путь проверить)', win: 'Formulas > Name Manager или Ctrl+F3',
      engine: false, uiCheck: true
    },
    {
      id: 'lm-evaluate-formula', kind: 'feature', name: 'Evaluate Formula', title: 'Вычислить формулу (Evaluate Formula)',
      summary: 'Окно, в котором формула вычисляется по шагам: видно, какое значение получает каждая часть.',
      description: 'Выделите ячейку с формулой и нажмите {{Formulas > Evaluate Formula}}. Подчёркнутая часть вычисляется кнопкой {{Evaluate}}; {{Step In}} заходит в вложенную ссылку, {{Step Out}} выходит. Подходит для длинных `IF`, `INDEX`/`MATCH`, вложенных функций; с массивами и `LAMBDA` показывает сжатые значения.',
      notes: ['На Mac команда есть не во всех сборках — проверьте.', 'Альтернатива: выделить часть в строке формул и нажать F9; для массивов и `LAMBDA` — подставлять имена `LET`.'],
      related: ['lm-f9', 'lm-trace', 'let'],
      keywords: ['evaluate formula', 'вычислить формулу', 'отладка', 'пошагово'],
      mac: 'Formulas > Evaluate Formula', win: 'Formulas > Evaluate Formula',
      engine: false, uiCheck: true
    },
    {
      id: 'lm-f9', kind: 'feature', name: 'F9 in the Formula Bar', title: 'F9 в строке формул',
      summary: 'Выделенную часть формулы F9 заменяет её значением — быстрый способ посмотреть промежуточный результат.',
      description: 'В строке формул {{Formula Bar}} выделите синтаксически целое подвыражение (с закрывающей скобкой), нажмите F9 — увидите значение. Затем **Esc** возвращает исходную формулу. Enter зафиксирует значение вместо формулы. На Mac функциональным клавишам может требоваться Fn.',
      notes: ['Нажали Enter — отмените Ctrl+Z / `⌘Z`.', 'Выделение без закрывающей скобки даёт ошибку.', 'Для массивов значение показывается константой `{…}`.'],
      related: ['lm-evaluate-formula', 'lm-trace', 'let'],
      keywords: ['f9', 'вычислить часть формулы', 'отладка', 'строка формул'],
      mac: 'Fn+F9, затем Esc', win: 'F9, затем Esc',
      engine: false, uiCheck: true
    },
    {
      id: 'lm-trace', kind: 'feature', name: 'Trace Precedents / Dependents', title: 'Трассировка связей (Trace Precedents / Dependents)',
      summary: 'Рисует стрелки к ячейкам, от которых зависит формула, и к ячейкам, которые зависят от выбранной.',
      description: 'Выделите ячейку и нажмите {{Formulas > Trace Precedents}} (откуда берутся данные) или {{Formulas > Trace Dependents}} (кто использует эту ячейку); повторное нажатие уходит на уровень дальше. {{Remove Arrows}} убирает стрелки. Группа называется {{Formula Auditing}}. Windows: Ctrl+[ выделяет влияющие ячейки, Ctrl+] — зависимые (стрелок не рисует).',
      notes: ['Не видит ячейки, адрес которых — текст (`INDIRECT`, `OFFSET`).', 'Для формул с именами и `LAMBDA` стрелка может вести к имени.', 'Сочетания на Mac проверьте в своей версии.'],
      related: ['lm-evaluate-formula', 'lm-name-manager'],
      keywords: ['trace precedents', 'trace dependents', 'стрелки', 'зависимости', 'formula auditing'],
      mac: 'Formulas > Trace Precedents / Trace Dependents', win: 'Formulas > Formula Auditing > Trace Precedents (Ctrl+[ и Ctrl+] выделяют влияющие и зависимые ячейки, без стрелок)',
      engine: false, uiCheck: true
    }
  ]
});
