/* Справочник «Динамические массивы» (этап 9): 16 функций и две концепции. id статей не менять. */
App.reference.category({
  id: 'dynamic',
  title: 'Динамические массивы',
  order: 26,
  description: 'Формулы, возвращающие списки: FILTER, SORT, UNIQUE, SEQUENCE, форма массива. Разлив и оператор #.',
  entries: [
    {
      id: 'filter', kind: 'function', name: 'FILTER', names: { ru: 'ФИЛЬТР' }, title: 'FILTER', since: 'Microsoft 365 / Excel 2021+',
      summary: 'Возвращает строки (или столбцы) диапазона, для которых условие истинно.',
      syntax: 'FILTER(array, include, [if_empty])',
      args: [
        { name: 'array', desc: 'Диапазон или массив, из которого отбираем.' },
        { name: 'include', desc: 'Массив `TRUE`/`FALSE` (или чисел) такой же высоты — по строкам — или ширины — по столбцам.' },
        { name: 'if_empty', desc: 'Что вернуть, если ничего не подошло.' }
      ],
      returns: 'Массив отобранных строк; разливается.',
      description: 'Условие обычно получают сравнением диапазона: `FILTER(A2:C9, C2:C9>500)`. Несколько условий: `*` — И, `+` — ИЛИ, каждое в скобках. Любое число, кроме 0, считается истиной.',
      examples: [
        { formula: '=SUM(FILTER(A1:A4,A1:A4>15))', sheet: [[10], [20], [30], [5]], result: '50', explain: 'Отобраны 20 и 30; их сумма — 50.' },
        { formula: '=FILTER(A1:B4,B1:B4>15)', sheet: [['a', 10], ['b', 20], ['c', 30], ['d', 5]], result: 'две строки: b 20 и c 30', explain: 'Результат — массив 2×2, он разливается из ячейки с формулой.' },
        { formula: '=FILTER(A1:A3,A1:A3>100,"нет")', sheet: [[1], [2], [3]], result: 'нет', explain: 'Ничего не подошло — вернулось значение `if_empty`.' }
      ],
      notes: ['Нет совпадений и нет `if_empty` — `#CALC!`.', '`include` не той высоты, что `array` — `#VALUE!`.', '`AND` и `OR` не подходят: они сворачивают массив в одно значение. Используйте `*` и `+`.'],
      related: ['sort', 'unique', 'take', 'dyn-spill', 'err-calc', 'err-spill'],
      keywords: ['фильтр', 'filter', 'отбор', 'where', 'условие'], engine: true
    },
    {
      id: 'sort', kind: 'function', name: 'SORT', names: { ru: 'СОРТ' }, title: 'SORT', since: 'Microsoft 365 / Excel 2021+',
      summary: 'Возвращает отсортированную копию массива, не меняя исходные данные.',
      syntax: 'SORT(array, [sort_index], [sort_order], [by_col])',
      args: [
        { name: 'array', desc: 'Что сортировать.' },
        { name: 'sort_index', desc: 'Номер столбца (строки) внутри `array`, по умолчанию `1`. Массив-константа `{1,3}` — несколько ключей.' },
        { name: 'sort_order', desc: '`1` — по возрастанию (по умолчанию), `-1` — по убыванию.' },
        { name: 'by_col', desc: '`TRUE` — сортировать столбцы; по умолчанию `FALSE` — строки.' }
      ],
      returns: 'Массив того же размера; разливается.',
      description: 'Сортировка стабильная: равные ключи сохраняют исходный порядок. Числа идут раньше текста, текст раньше логических значений; текст без учёта регистра; ошибки и пустые — в конце.',
      examples: [
        { formula: '=TEXTJOIN(",",TRUE,SORT(A1:A4))', sheet: [[3], [1], [2], [1]], result: '1,1,2,3', explain: 'Числа по возрастанию, `TEXTJOIN` склеивает результат в одну ячейку для наглядности.' },
        { formula: '=SORT(A1:B3,2,-1)', sheet: [['a', 1], ['b', 3], ['c', 2]], result: 'b 3; c 2; a 1', explain: 'Строки по второму столбцу по убыванию; массив 3×2.' }
      ],
      notes: ['`sort_index` больше числа столбцов — `#VALUE!`.', 'Исходный диапазон не меняется, в отличие от {{Data > Sort}}.'],
      related: ['sortby', 'take', 'unique', 'ft-sort', 'dyn-spill', 'large', 'small'],
      keywords: ['сорт', 'sort', 'сортировка', 'order by'], engine: true
    },
    {
      id: 'sortby', kind: 'function', name: 'SORTBY', names: { ru: 'СОРТПО' }, title: 'SORTBY', since: 'Microsoft 365 / Excel 2021+',
      summary: 'Сортирует массив по значениям другого диапазона (одного или нескольких).',
      syntax: 'SORTBY(array, by_array1, [sort_order1], [by_array2], [sort_order2], …)',
      args: [
        { name: 'array', desc: 'Что возвращать.' },
        { name: 'by_array1', desc: 'По чему сортировать; той же высоты (или ширины), что `array`.' },
        { name: 'sort_order1', desc: '`1` — по возрастанию, `-1` — по убыванию.' },
        { name: 'by_array2, sort_order2…', desc: 'Следующие ключи парами «массив, порядок».' }
      ],
      returns: 'Массив; разливается.',
      description: 'В отличие от `SORT`, ключ не обязан входить в возвращаемые столбцы.',
      examples: [
        { formula: '=TEXTJOIN(",",TRUE,SORTBY(A1:A3,B1:B3,-1))', sheet: [['a', 1], ['b', 3], ['c', 2]], result: 'b,c,a', explain: 'Имена упорядочены по числам во втором столбце по убыванию.' }
      ],
      notes: ['Ключ другого размера, чем `array` — `#VALUE!`.'],
      related: ['sort', 'filter', 'take'],
      keywords: ['сортпо', 'sortby', 'сортировка по'], engine: true
    },
    {
      id: 'unique', kind: 'function', name: 'UNIQUE', names: { ru: 'УНИК' }, title: 'UNIQUE', since: 'Microsoft 365 / Excel 2021+',
      summary: 'Возвращает уникальные строки (или столбцы) без повторов.',
      syntax: 'UNIQUE(array, [by_col], [exactly_once])',
      args: [
        { name: 'array', desc: 'Диапазон или массив.' },
        { name: 'by_col', desc: '`TRUE` — сравнивать столбцы; по умолчанию `FALSE` — строки.' },
        { name: 'exactly_once', desc: '`TRUE` — только значения, встретившиеся один раз; по умолчанию `FALSE` — все различные, по одному.' }
      ],
      returns: 'Массив уникальных значений; разливается.',
      description: 'Регистр не учитывается; порядок — по первому вхождению, сохраняется его написание. Для нескольких столбцов сравнивается вся строка.',
      examples: [
        { formula: '=COUNTA(UNIQUE(A1:A5))', sheet: [['a'], ['b'], ['a'], ['c'], ['d']], result: '4', explain: 'Различных значений четыре: a, b, c, d.' },
        { formula: '=COUNTA(UNIQUE(A1:A5,,TRUE))', sheet: [['a'], ['b'], ['a'], ['c'], ['d']], result: '3', explain: '`exactly_once`: `a` повторяется и отброшено; остаются b, c, d.' }
      ],
      notes: ['Пропущенный аргумент между запятыми — `,,`.', 'Пустые ячейки диапазона могут попасть в результат (как `0`) — сначала `FILTER`.', 'Количество уникальных: `COUNTA(UNIQUE(…))`.'],
      related: ['filter', 'sort', 'ft-remove-duplicates', 'counta'],
      keywords: ['уник', 'unique', 'distinct', 'повторы', 'дубликаты'], engine: true, uiCheck: true
    },
    {
      id: 'sequence', kind: 'function', name: 'SEQUENCE', names: { ru: 'ПОСЛЕДОВ' }, title: 'SEQUENCE', since: 'Microsoft 365 / Excel 2021+', verify: true,
      summary: 'Создаёт массив последовательных чисел.',
      syntax: 'SEQUENCE(rows, [columns], [start], [step])',
      args: [
        { name: 'rows', desc: 'Число строк.' },
        { name: 'columns', desc: 'Число столбцов, по умолчанию `1`.' },
        { name: 'start', desc: 'Первое число, по умолчанию `1`.' },
        { name: 'step', desc: 'Шаг, по умолчанию `1`.' }
      ],
      returns: 'Массив чисел, заполняется по строкам; разливается.',
      description: 'Заполняет слева направо, затем вниз. Для рядов дат прибавляйте результат к начальной дате: `DATE(2026,1,1)+SEQUENCE(7,1,0)`.',
      examples: [
        { formula: '=SUM(SEQUENCE(5))', result: '15', explain: '1+2+3+4+5.' },
        { formula: '=SUM(SEQUENCE(3,1,10,5))', result: '45', explain: '10, 15, 20.' },
        { formula: '=SEQUENCE(2,3)', result: '1 2 3; 4 5 6', explain: 'Сетка 2×3, порядок по строкам.' }
      ],
      notes: ['`rows` или `columns` меньше 1 — `#CALC!`.', 'Шаг может быть отрицательным или дробным.'],
      related: ['take', 'filter', 'dyn-spill', 'randarray'],
      keywords: ['последов', 'sequence', 'нумерация', 'ряд чисел', 'generate_series'], engine: true
    },
    {
      id: 'choosecols', kind: 'function', name: 'CHOOSECOLS', names: { ru: 'ВЫБОРСТОЛБЦ' }, title: 'CHOOSECOLS', since: 'Microsoft 365', verify: true,
      summary: 'Возвращает указанные столбцы массива в заданном порядке.',
      syntax: 'CHOOSECOLS(array, col_num1, [col_num2], …)',
      args: [
        { name: 'array', desc: 'Массив или диапазон.' },
        { name: 'col_num1, …', desc: 'Номера столбцов; отрицательные считаются с конца (`-1` — последний).' }
      ],
      returns: 'Массив из выбранных столбцов.',
      description: 'Позволяет переставлять столбцы и повторять их. Номер `0` или за пределами массива — `#VALUE!`.',
      examples: [
        { formula: '=SUM(CHOOSECOLS(A1:C2,1,3))', sheet: [[1, 2, 3], [4, 5, 6]], result: '14', explain: 'Столбцы 1 и 3: 1+4+3+6.' },
        { formula: '=SUM(CHOOSECOLS(A1:C2,-1))', sheet: [[1, 2, 3], [4, 5, 6]], result: '9', explain: 'Последний столбец: 3+6.' }
      ],
      notes: ['Номера считаются внутри массива, не по листу.'],
      related: ['chooserows', 'take', 'drop', 'hstack'],
      keywords: ['выборстолбц', 'choosecols', 'выбрать столбцы', 'select'], engine: true
    },
    {
      id: 'chooserows', kind: 'function', name: 'CHOOSEROWS', names: { ru: 'ВЫБОРСТРОК' }, title: 'CHOOSEROWS', since: 'Microsoft 365', verify: true,
      summary: 'Возвращает указанные строки массива в заданном порядке.',
      syntax: 'CHOOSEROWS(array, row_num1, [row_num2], …)',
      args: [
        { name: 'array', desc: 'Массив или диапазон.' },
        { name: 'row_num1, …', desc: 'Номера строк; отрицательные считаются с конца.' }
      ],
      returns: 'Массив из выбранных строк.',
      description: 'Номер `0` или за пределами массива — `#VALUE!`. Номера можно повторять и переставлять.',
      examples: [
        { formula: '=SUM(CHOOSEROWS(A1:A4,1,-1))', sheet: [[1], [2], [3], [4]], result: '5', explain: 'Первая и последняя строки: 1+4.' }
      ],
      notes: ['Для первых/последних N строк удобнее `TAKE`.'],
      related: ['choosecols', 'take', 'drop'],
      keywords: ['выборстрок', 'chooserows', 'выбрать строки'], engine: true
    },
    {
      id: 'take', kind: 'function', name: 'TAKE', names: { ru: 'ВЗЯТЬ' }, title: 'TAKE', since: 'Microsoft 365', verify: true,
      summary: 'Возвращает первые или последние строки и столбцы массива.',
      syntax: 'TAKE(array, rows, [columns])',
      args: [
        { name: 'array', desc: 'Массив или диапазон.' },
        { name: 'rows', desc: 'Сколько строк взять; положительное — с начала, отрицательное — с конца.' },
        { name: 'columns', desc: 'Сколько столбцов взять; знак — как у `rows`.' }
      ],
      returns: 'Часть массива.',
      description: 'Топ-N: `TAKE(SORT(A2:C9, 3, -1), 3)`. Если число больше размера — вернётся весь массив. `0` — `#CALC!`.',
      examples: [
        { formula: '=SUM(TAKE(A1:A5,2))', sheet: [[5], [4], [3], [2], [1]], result: '9', explain: 'Первые две строки: 5+4.' },
        { formula: '=SUM(TAKE(A1:A5,-2))', sheet: [[5], [4], [3], [2], [1]], result: '3', explain: 'Последние две: 2+1.' }
      ],
      notes: ['Нулевой аргумент — пустой массив, `#CALC!`.'],
      related: ['drop', 'sort', 'chooserows', 'large', 'small'],
      keywords: ['взять', 'take', 'топ', 'limit', 'первые строки'], engine: true
    },
    {
      id: 'drop', kind: 'function', name: 'DROP', names: { ru: 'СБРОСИТЬ' }, title: 'DROP', since: 'Microsoft 365', verify: true,
      summary: 'Отбрасывает строки и столбцы с начала или конца массива.',
      syntax: 'DROP(array, rows, [columns])',
      args: [
        { name: 'array', desc: 'Массив или диапазон.' },
        { name: 'rows', desc: 'Сколько строк убрать; отрицательное — с конца.' },
        { name: 'columns', desc: 'Сколько столбцов убрать; знак — как у `rows`.' }
      ],
      returns: 'Оставшаяся часть массива.',
      description: 'Часто — убрать заголовок: `DROP(A1:C9, 1)`. Если убрано всё — `#CALC!`.',
      examples: [
        { formula: '=SUM(DROP(A1:A5,2))', sheet: [[5], [4], [3], [2], [1]], result: '6', explain: 'Без первых двух остаются 3, 2, 1.' }
      ],
      notes: ['Дополнение к `TAKE`.'],
      related: ['take', 'chooserows'],
      keywords: ['сбросить', 'drop', 'offset', 'убрать заголовок'], engine: true
    },
    {
      id: 'vstack', kind: 'function', name: 'VSTACK', names: { ru: 'ВСТОЛБИК' }, title: 'VSTACK', since: 'Microsoft 365', verify: true,
      summary: 'Складывает массивы друг под другом.',
      syntax: 'VSTACK(array1, [array2], …)',
      args: [{ name: 'array1, array2…', desc: 'Диапазоны или массивы.' }],
      returns: 'Один массив. Недостающие ячейки при разной ширине — `#N/A`.',
      description: 'Склеивает списки в один длинный.',
      examples: [
        { formula: '=SUM(VSTACK(A1:A2,C1:C2))', sheet: [[1, null, 10], [2, null, 20]], result: '33', explain: 'Четыре значения подряд: 1+2+10+20.' }
      ],
      notes: ['Разная ширина — в хвосте `#N/A`: оберните в `IFNA`.', 'Чтобы убрать повторы — `UNIQUE(VSTACK(…))`.'],
      related: ['hstack', 'unique', 'tocol'],
      keywords: ['встолбик', 'vstack', 'union all', 'склеить'], engine: true
    },
    {
      id: 'hstack', kind: 'function', name: 'HSTACK', names: { ru: 'ГСТОЛБИК' }, title: 'HSTACK', since: 'Microsoft 365', verify: true,
      summary: 'Ставит массивы рядом, по горизонтали.',
      syntax: 'HSTACK(array1, [array2], …)',
      args: [{ name: 'array1, array2…', desc: 'Диапазоны или массивы.' }],
      returns: 'Один массив. При разной высоте недостающее — `#N/A`.',
      description: 'Склеивает столбцы из разных мест в один массив.',
      examples: [
        { formula: '=COLUMNS(HSTACK(A1:A2,C1:C2))', sheet: [[1, null, 10], [2, null, 20]], result: '2', explain: 'Два столбца рядом.' }
      ],
      notes: ['Разная высота — `#N/A` внизу.'],
      related: ['vstack', 'choosecols'],
      keywords: ['гстолбик', 'hstack', 'склеить столбцы'], engine: true
    },
    {
      id: 'tocol', kind: 'function', name: 'TOCOL', names: { ru: 'ПОСТОЛБЦ' }, title: 'TOCOL', since: 'Microsoft 365', verify: true,
      summary: 'Разворачивает массив в один столбец.',
      syntax: 'TOCOL(array, [ignore], [scan_by_column])',
      args: [
        { name: 'array', desc: 'Массив или диапазон.' },
        { name: 'ignore', desc: '`0` — оставить всё (по умолчанию); `1` — пропустить пустые; `2` — пропустить ошибки; `3` — и то и другое.' },
        { name: 'scan_by_column', desc: '`TRUE` — обходить по столбцам; по умолчанию по строкам.' }
      ],
      returns: 'Столбец значений.',
      description: 'Сплющивает таблицу в список — например, перед `UNIQUE` по всей таблице.',
      examples: [
        { formula: '=ROWS(TOCOL(A1:B2))', sheet: [[1, 2], [3, 4]], result: '4', explain: 'Четыре значения в одном столбце.' },
        { formula: '=ROWS(TOCOL(A1:B2,1))', sheet: [[1, null], [3, 4]], result: '3', explain: 'Пустая ячейка пропущена.' }
      ],
      notes: ['По умолчанию порядок — по строкам.'],
      related: ['torow', 'wraprows', 'unique', 'transpose'],
      keywords: ['постолбцу', 'tocol', 'в столбец'], engine: true
    },
    {
      id: 'torow', kind: 'function', name: 'TOROW', names: { ru: 'ПОСТРОК' }, title: 'TOROW', since: 'Microsoft 365', verify: true,
      summary: 'Разворачивает массив в одну строку.',
      syntax: 'TOROW(array, [ignore], [scan_by_column])',
      args: [
        { name: 'array', desc: 'Массив или диапазон.' },
        { name: 'ignore', desc: '`0`–`3`, как у `TOCOL`.' },
        { name: 'scan_by_column', desc: '`TRUE` — обходить по столбцам.' }
      ],
      returns: 'Строка значений.',
      description: 'То же, что `TOCOL`, но результат лежит в одной строке.',
      examples: [
        { formula: '=COLUMNS(TOROW(A1:A3))', sheet: [[1], [2], [3]], result: '3', explain: 'Столбец из трёх ячеек стал строкой из трёх.' }
      ],
      notes: [],
      related: ['tocol', 'wrapcols', 'transpose'],
      keywords: ['построке', 'torow', 'в строку'], engine: true
    },
    {
      id: 'wraprows', kind: 'function', name: 'WRAPROWS', names: { ru: 'СВЕРНСТРОК' }, title: 'WRAPROWS', since: 'Microsoft 365', verify: true,
      summary: 'Нарезает строку или столбец на строки заданной длины.',
      syntax: 'WRAPROWS(vector, wrap_count, [pad_with])',
      args: [
        { name: 'vector', desc: 'Одномерный диапазон (строка или столбец).' },
        { name: 'wrap_count', desc: 'Сколько значений в каждой строке.' },
        { name: 'pad_with', desc: 'Чем заполнить нехватку; по умолчанию `#N/A`.' }
      ],
      returns: 'Массив строк по `wrap_count` значений.',
      description: 'Из длинного столбца получается сетка, заполняемая по строкам.',
      examples: [
        { formula: '=ROWS(WRAPROWS(A1:A6,3))', sheet: [[1], [2], [3], [4], [5], [6]], result: '2', explain: 'Шесть значений по три — две строки.' }
      ],
      notes: ['Если значений не хватает на последнюю строку, добавляется `#N/A` или `pad_with`.', '`vector` двумерный — `#VALUE!`.'],
      related: ['wrapcols', 'tocol', 'expand'],
      keywords: ['свернстрок', 'wraprows', 'нарезать'], engine: true
    },
    {
      id: 'wrapcols', kind: 'function', name: 'WRAPCOLS', names: { ru: 'СВЕРНСТОЛБЦ' }, title: 'WRAPCOLS', since: 'Microsoft 365', verify: true,
      summary: 'Нарезает строку или столбец на столбцы заданной высоты.',
      syntax: 'WRAPCOLS(vector, wrap_count, [pad_with])',
      args: [
        { name: 'vector', desc: 'Одномерный диапазон.' },
        { name: 'wrap_count', desc: 'Сколько значений в каждом столбце.' },
        { name: 'pad_with', desc: 'Чем заполнить нехватку; по умолчанию `#N/A`.' }
      ],
      returns: 'Массив столбцов по `wrap_count` значений.',
      description: 'Как `WRAPROWS`, но заполняет сетку по столбцам.',
      examples: [
        { formula: '=COLUMNS(WRAPCOLS(A1:A6,3))', sheet: [[1], [2], [3], [4], [5], [6]], result: '2', explain: 'Шесть значений по три — два столбца.' }
      ],
      notes: [],
      related: ['wraprows', 'torow'],
      keywords: ['свернстолбц', 'wrapcols'], engine: true
    },
    {
      id: 'expand', kind: 'function', name: 'EXPAND', names: { ru: 'РАЗВЕРНУТЬ' }, title: 'EXPAND', since: 'Microsoft 365', verify: true,
      summary: 'Расширяет массив до заданного размера, дополняя ячейками.',
      syntax: 'EXPAND(array, rows, [columns], [pad_with])',
      args: [
        { name: 'array', desc: 'Исходный массив.' },
        { name: 'rows', desc: 'Итоговое число строк.' },
        { name: 'columns', desc: 'Итоговое число столбцов; по умолчанию как в `array`.' },
        { name: 'pad_with', desc: 'Чем заполнить новое; по умолчанию `#N/A`.' }
      ],
      returns: 'Массив нужного размера.',
      description: 'Размер меньше исходного — `#VALUE!`.',
      examples: [
        { formula: '=SUM(EXPAND(A1:B2,3,3,0))', sheet: [[1, 2], [3, 4]], result: '10', explain: 'Новые ячейки заполнены нулями; сумма прежняя.' }
      ],
      notes: ['Без `pad_with` лишние ячейки — `#N/A`.'],
      related: ['vstack', 'wraprows'],
      keywords: ['развернуть', 'expand', 'дополнить'], engine: true
    },
    {
      id: 'dyn-spill', kind: 'concept', name: 'Spill', title: 'Разлив (spill)',
      summary: 'Формула в одной ячейке выводит массив значений в соседние ячейки.',
      description: 'Ячейка с формулой — якорь, соседние — область разлива. Формула хранится только в якоре; в остальных ячейках области в строке формул она показана серым. Выделенную область Excel обводит синей рамкой. Размер области меняется вместе с данными. Если на пути стоят непустые ячейки — `#SPILL!`. Работает в Microsoft 365 и Excel 2021+. Внутри таблиц Excel разлив невозможен.',
      notes: ['Ссылка на всю область разлива — `E2#`.', 'Старые формулы, которые могли вернуть массив, в новом Excel помечаются `@` (неявное пересечение).', 'Ввод значения в область разлива вызывает `#SPILL!` в якоре.'],
      related: ['dyn-spill-operator', 'err-spill', 'filter', 'sort', 'unique'],
      keywords: ['разлив', 'spill', 'динамический массив', 'якорь', 'неявное пересечение'], engine: false, uiCheck: true
    },
    {
      id: 'dyn-spill-operator', kind: 'concept', name: 'Spill range operator (#)', title: 'Оператор # (ссылка на разлив)',
      summary: 'Знак `#` после адреса якоря — ссылка на всю область разлива.',
      description: '`=SUM(E2#)` суммирует всю область, которую разлила формула в `E2`, какого бы размера она ни была. Работает и с другим листом: `Sheet2!E2#`. Если в `E2` нет разлива — `#REF!`. Диапазон `E2:E10` с фиксированными границами этого не умеет.',
      notes: ['Протяжка сдвигает `E2#`, как обычную ссылку.', 'Через `#` удобно задавать источник выпадающего списка и диаграммы.'],
      related: ['dyn-spill', 'err-spill', 'err-ref', 'sum'],
      keywords: ['оператор #', 'область разлива', 'решётка', 'spill range'], engine: false, uiCheck: true
    },
    {
      id: 'transpose', kind: 'function', name: 'TRANSPOSE', names: { ru: 'ТРАНСП' }, title: 'TRANSPOSE', since: 'Все версии (в 365 разливается без Ctrl+Shift+Enter)',
      summary: 'Меняет местами строки и столбцы массива.',
      syntax: 'TRANSPOSE(array)',
      args: [{ name: 'array', desc: 'Диапазон или массив.' }],
      returns: 'Массив, у которого число строк равно числу столбцов исходного, и наоборот.',
      description: 'Первая строка исходного становится первым столбцом результата. В Microsoft 365 формула разливается сама; в старых версиях нужно было выделить область и ввести как формулу массива.',
      examples: [
        { formula: '=ROWS(TRANSPOSE(A1:C2))', sheet: [[1, 2, 3], [4, 5, 6]], result: '3', explain: 'Таблица 2×3 стала 3×2.' },
        { formula: '=INDEX(TRANSPOSE(A1:C2),3,2)', sheet: [[1, 2, 3], [4, 5, 6]], result: '6', explain: 'Третья строка, второй столбец результата — это исходная ячейка во 2-й строке, 3-м столбце.' },
        { formula: '=INDEX(TRANSPOSE(A1:B1),2,1)', sheet: [[5, null]], result: '0', explain: 'Пустая ячейка превращается в 0.' }
      ],
      notes: ['Пустые ячейки превращаются в 0, а не остаются пустыми.', 'Результат — «живой»: меняется вместе с исходным диапазоном (в отличие от Paste Special → Transpose).', 'Для одномерных списков есть `TOROW` и `TOCOL`.'],
      related: ['tocol', 'torow', 'sequence', 'dyn-spill'], keywords: ['транспонировать', 'поворот', 'строки в столбцы', 'transpose', 'ТРАНСП'], engine: true
    },
    {
      id: 'randarray', kind: 'function', name: 'RANDARRAY', names: { ru: 'СЛУЧМАССИВ' }, title: 'RANDARRAY', since: 'Microsoft 365 / Excel 2021+',
      summary: 'Возвращает массив случайных чисел заданного размера.',
      syntax: 'RANDARRAY([rows], [columns], [min], [max], [whole_number])',
      args: [{ name: 'rows', desc: 'Число строк; по умолчанию 1.' }, { name: 'columns', desc: 'Число столбцов; по умолчанию 1.' }, { name: 'min', desc: 'Нижняя граница; по умолчанию 0.' }, { name: 'max', desc: 'Верхняя граница; по умолчанию 1.' }, { name: 'whole_number', desc: '`TRUE` — целые числа, `FALSE` (по умолчанию) — дробные.' }],
      returns: 'Массив случайных чисел; разливается.',
      description: 'Волатильная функция: пересчитывается при каждом изменении листа. Удобна для тестовых данных и перемешивания: `SORTBY(список, RANDARRAY(ROWS(список)))`.',
      examples: [
        { formula: '=ROWS(RANDARRAY(4,2))', result: '4', explain: 'Размер результата фиксирован: 4 строки.' },
        { formula: '=COLUMNS(RANDARRAY(4,2))', result: '2', explain: 'И 2 столбца.' },
        { formula: '=SUM(RANDARRAY(2,2,7,7,TRUE))', result: '28', explain: 'Границы равны 7 — четыре семёрки.' }
      ],
      notes: ['С целыми числами границы включаются.', '`min` больше `max` — `#VALUE!`.', 'Заморозить результат — вставьте как значения.'],
      related: ['rand', 'randbetween', 'sequence', 'sort', 'dyn-spill'], keywords: ['случайный массив', 'random', 'randarray', 'перемешать', 'СЛУЧМАССИВ'], engine: true
    }
  ]
});
