/* Справочник «Функции»: Lookup & Reference (этап 6). id статьи = имя функции в нижнем регистре; id не менять. */
App.reference.category({
  id: 'lookup',
  title: 'Поиск и ссылки',
  order: 20,
  description: 'Найти значение в таблице и вернуть связанное.',
  entries: [
    {
      id: 'vlookup', kind: 'function', name: 'VLOOKUP', names: { ru: 'ВПР' }, title: 'VLOOKUP',
      summary: 'Ищет значение в первом столбце таблицы и возвращает значение из той же строки.',
      syntax: 'VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])',
      args: [
        { name: 'lookup_value', desc: 'Что искать.' },
        { name: 'table_array', desc: 'Таблица; искомое должно быть в её первом столбце.' },
        { name: 'col_index_num', desc: 'Номер столбца таблицы, откуда взять результат.' },
        { name: 'range_lookup', desc: '`FALSE` — точное совпадение, `TRUE` — приблизительное (по умолчанию).' }
      ],
      returns: 'Значение из найденной строки или ошибку `#N/A`, если не найдено.',
      description: 'Классическая функция поиска: находит ключ в первом столбце таблицы и берёт значение из той же строки. В Microsoft 365 удобнее `XLOOKUP`: он ищет в любую сторону, не ломается при вставке столбца и по умолчанию ищет точно.',
      examples: [
        { formula: '=VLOOKUP("B",A1:B3,2,FALSE)', sheet: [['A', 10], ['B', 20], ['C', 30]], result: '20', explain: 'Найдена строка с B, взят второй столбец.' },
        { formula: '=VLOOKUP("Z",A1:B3,2,FALSE)', sheet: [['A', 10], ['B', 20], ['C', 30]], result: '#N/A', explain: 'Ключа Z нет — ошибка `#N/A`; её перехватывают `IFNA`.' }
      ],
      notes: [
        'Для точного поиска всегда пишите `FALSE` (или `0`). Если пропустить аргумент, поиск приблизительный и без сортировки даёт неверный ответ без ошибки.',
        'Ключ должен быть в первом столбце таблицы: влево от него `VLOOKUP` не ищет.',
        '`col_index_num` — число, а не ссылка: вставили столбец в таблицу, а номер остался прежним, и формула молча вернёт не то.',
        'Находит только первое совпадение; число `5` и текст `"5"` — разные ключи (`#N/A`).',
        'Лишний пробел в конце ключа тоже даёт `#N/A`; лечится `TRIM`.'
      ],
      related: ['xlookup', 'hlookup', 'index', 'match', 'ifna', 'err-na'], keywords: ['поиск', 'найти', 'lookup', 'впр'], engine: true
    },
    {
      id: 'hlookup', kind: 'function', name: 'HLOOKUP', names: { ru: 'ГПР' }, title: 'HLOOKUP',
      summary: 'Ищет значение в первой строке таблицы и возвращает значение из того же столбца.',
      syntax: 'HLOOKUP(lookup_value, table_array, row_index_num, [range_lookup])',
      args: [
        { name: 'lookup_value', desc: 'Что искать.' },
        { name: 'table_array', desc: 'Таблица; искомое должно быть в её первой строке.' },
        { name: 'row_index_num', desc: 'Номер строки таблицы, откуда взять результат.' },
        { name: 'range_lookup', desc: '`FALSE` — точное совпадение, `TRUE` — приблизительное (по умолчанию).' }
      ],
      returns: 'Значение из найденного столбца или `#N/A`.',
      description: 'Горизонтальный двойник `VLOOKUP`: заголовки лежат в строке, а не в столбце. Те же ловушки: пишите `FALSE`, ключ только в первой строке.',
      examples: [{ formula: '=HLOOKUP("Фев",A1:C2,2,FALSE)', sheet: [['Янв', 'Фев', 'Мар'], [100, 200, 300]], result: '200', explain: 'Найден столбец Фев, взята вторая строка.' }],
      notes: ['Для горизонтальных таблиц в Microsoft 365 тоже лучше `XLOOKUP`.'],
      related: ['vlookup', 'xlookup', 'match', 'err-na'], keywords: ['горизонтальный поиск', 'гпр', 'hlookup', 'поиск по строке'], engine: true
    },
    {
      id: 'match', kind: 'function', name: 'MATCH', names: { ru: 'ПОИСКПОЗ' }, title: 'MATCH',
      summary: 'Возвращает позицию значения в диапазоне (номер, а не само значение).',
      syntax: 'MATCH(lookup_value, lookup_array, [match_type])',
      args: [
        { name: 'lookup_value', desc: 'Что искать.' },
        { name: 'lookup_array', desc: 'Одна строка или один столбец.' },
        { name: 'match_type', desc: '`0` — точное совпадение; `1` (по умолчанию) — наибольшее значение, не превышающее искомое, диапазон по возрастанию; `-1` — наименьшее, не меньшее искомого, по убыванию.' }
      ],
      returns: 'Номер позиции (с 1) или `#N/A`.',
      description: 'Работает в паре с `INDEX`: `MATCH` находит строку, `INDEX` достаёт значение. Связка `INDEX`+`MATCH` ищет в любую сторону.',
      examples: [
        { formula: '=MATCH("C",A1:A4,0)', sheet: [['A'], ['B'], ['C'], ['D']], result: '3', explain: 'C стоит на третьей позиции.' },
        { formula: '=MATCH(25,A1:A4,1)', sheet: [[10], [20], [30], [40]], result: '2', explain: 'Приблизительный поиск: наибольшее значение не больше 25 — это 20, позиция 2.' }
      ],
      notes: ['Забыли третий аргумент — поиск приблизительный, а на неотсортированных данных ответ неверный. Для точного поиска пишите `0`.', 'Позиция считается внутри диапазона: для `A5:A9` ключ в `A5` даст `1`, а не `5`.', 'С `0` и текстом работают подстановочные знаки `*` и `?`.'],
      related: ['index', 'xmatch', 'xlookup', 'err-na'], keywords: ['позиция', 'номер строки', 'поискпоз', 'match', 'найти номер'], engine: true
    },
    {
      id: 'index', kind: 'function', name: 'INDEX', names: { ru: 'ИНДЕКС' }, title: 'INDEX',
      summary: 'Возвращает значение ячейки по номеру строки и столбца внутри диапазона.',
      syntax: 'INDEX(array, row_num, [column_num])',
      args: [
        { name: 'array', desc: 'Диапазон или массив.' },
        { name: 'row_num', desc: 'Номер строки внутри диапазона.' },
        { name: 'column_num', desc: 'Номер столбца внутри диапазона; для одномерного диапазона можно не указывать.' }
      ],
      returns: 'Значение ячейки (или `#REF!`, если номер выходит за диапазон).',
      description: 'Достаёт по координатам. Вместе с `MATCH` заменяет `VLOOKUP` без его ограничений: `INDEX(B:B, MATCH(ключ, A:A, 0))`.',
      examples: [
        { formula: '=INDEX(A1:B3,2,2)', sheet: [['a', 1], ['b', 2], ['c', 3]], result: '2', explain: 'Строка 2, столбец 2 диапазона.' },
        { formula: '=INDEX(B1:B3,MATCH("c",A1:A3,0))', sheet: [['a', 1], ['b', 2], ['c', 3]], result: '3', explain: '`MATCH` нашёл позицию 3, `INDEX` взял оттуда значение из столбца B.' }
      ],
      notes: ['Номера считаются внутри диапазона, а не по листу.', 'Номер строки `0` возвращает весь столбец, номер столбца `0` — всю строку (в 365 результат разольётся).'],
      related: ['match', 'xlookup', 'vlookup', 'err-ref'], keywords: ['индекс', 'index', 'значение по номеру', 'по координатам'], engine: true
    },
    {
      id: 'xlookup', kind: 'function', name: 'XLOOKUP', names: { ru: 'ПРОСМОТРX' }, title: 'XLOOKUP',
      since: 'Microsoft 365',
      summary: 'Ищет значение в одном диапазоне и возвращает соответствующее из другого.',
      syntax: 'XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])',
      args: [
        { name: 'lookup_value', desc: 'Что искать.' },
        { name: 'lookup_array', desc: 'Где искать (один столбец или одна строка).' },
        { name: 'return_array', desc: 'Откуда вернуть результат; той же длины, что `lookup_array`.' },
        { name: 'if_not_found', desc: 'Что вернуть вместо `#N/A`, если не найдено.' },
        { name: 'match_mode', desc: '`0` — точно (по умолчанию); `-1` — точно или ближайшее меньшее; `1` — точно или ближайшее большее; `2` — подстановочные знаки.' },
        { name: 'search_mode', desc: '`1` — с начала (по умолчанию); `-1` — с конца; `2`/`-2` — двоичный поиск.' }
      ],
      returns: 'Найденное значение (может быть и несколько ячеек, если `return_array` — несколько столбцов) или `if_not_found`.',
      description: 'Современная замена `VLOOKUP`/`HLOOKUP`: по умолчанию ищет точно, видит влево и вправо, не зависит от номера столбца, умеет искать с конца и сам обрабатывает «не найдено». Excel 2021 и Microsoft 365; в Excel 2019 и старше нет.',
      examples: [
        { formula: '=XLOOKUP("B",A1:A3,B1:B3)', sheet: [['A', 10], ['B', 20], ['C', 30]], result: '20', explain: 'Точный поиск B, результат из столбца B.' },
        { formula: '=XLOOKUP("Z",A1:A3,B1:B3,"нет")', sheet: [['A', 10], ['B', 20], ['C', 30]], result: 'нет', explain: 'Не найдено — вернулся четвёртый аргумент вместо `#N/A`.' },
        { formula: '=XLOOKUP(25,A1:A3,B1:B3,"",-1)', sheet: [[10, 'x'], [20, 'y'], [30, 'z']], result: 'y', explain: 'Режим `-1`: точного нет, берётся ближайшее меньшее — 20.' }
      ],
      notes: ['При нескольких совпадениях возвращает первое (сверху); чтобы взять последнее, `search_mode` = `-1`.', 'Если `return_array` и `lookup_array` разной длины — `#VALUE!`.'],
      related: ['vlookup', 'xmatch', 'index', 'match', 'err-na'], keywords: ['просмотрx', 'xlookup', 'поиск', 'найти', 'впр замена', 'икслукап'], engine: true
    },
    {
      id: 'xmatch', kind: 'function', name: 'XMATCH', names: { ru: 'ПОИСКПОЗX' }, title: 'XMATCH',
      since: 'Microsoft 365',
      summary: 'Возвращает позицию значения в диапазоне; современная версия `MATCH`.',
      syntax: 'XMATCH(lookup_value, lookup_array, [match_mode], [search_mode])',
      args: [
        { name: 'lookup_value', desc: 'Что искать.' },
        { name: 'lookup_array', desc: 'Одна строка или один столбец.' },
        { name: 'match_mode', desc: '`0` — точно (по умолчанию); `-1` — точно или ближайшее меньшее; `1` — точно или ближайшее большее; `2` — подстановочные знаки.' },
        { name: 'search_mode', desc: '`1` — с начала (по умолчанию); `-1` — с конца.' }
      ],
      returns: 'Номер позиции (с 1) или `#N/A`.',
      description: 'В отличие от `MATCH`, по умолчанию ищет точно, не требует сортировки и умеет искать с конца. Excel 2021 и Microsoft 365.',
      examples: [
        { formula: '=XMATCH("C",A1:A4)', sheet: [['A'], ['B'], ['C'], ['D']], result: '3', explain: 'Точный поиск по умолчанию.' },
        { formula: '=XMATCH("a",A1:A4,0,-1)', sheet: [['a'], ['b'], ['a'], ['c']], result: '3', explain: 'Поиск с конца находит последнее совпадение.' }
      ],
      notes: ['Для последнего вхождения ключа: `search_mode` = `-1`.'],
      related: ['match', 'xlookup', 'index', 'err-na'], keywords: ['поискпозx', 'xmatch', 'позиция', 'последнее вхождение'], engine: true
    },
    {
      id: 'choose', kind: 'function', name: 'CHOOSE', names: { ru: 'ВЫБОР' }, title: 'CHOOSE',
      summary: 'Выбирает значение из списка по номеру.',
      syntax: 'CHOOSE(index_num, value1, [value2], ...)',
      args: [
        { name: 'index_num', desc: 'Номер варианта (целое от 1; дробная часть отбрасывается).' },
        { name: 'value1, value2, …', desc: 'Варианты: числа, текст, ссылки, формулы.' }
      ],
      returns: 'Вариант с указанным номером; `#VALUE!`, если номер меньше 1 или больше числа вариантов.',
      description: 'Короткая замена цепочке `IF` при выборе по номеру: номер квартала в название, номер дня недели в текст.',
      examples: [
        { formula: '=CHOOSE(2,"низкий","средний","высокий")', result: 'средний', explain: 'Второй вариант из списка.' },
        { formula: '=CHOOSE(WEEKDAY(A1,2),"Пн","Вт","Ср","Чт","Пт","Сб","Вс")', sheet: [[45731]], result: 'Сб', explain: '15.03.2025 — суббота (`WEEKDAY` с режимом 2 даёт 6).' }
      ],
      notes: ['Номер вне диапазона даёт `#VALUE!`, а не `#N/A`.'],
      related: ['if', 'index', 'xlookup'], keywords: ['выбор', 'choose', 'по номеру', 'выбрать вариант'], engine: true
    },
    {
      id: 'row', kind: 'function', name: 'ROW', names: { ru: 'СТРОКА' }, title: 'ROW',
      summary: 'Возвращает номер строки ссылки.',
      syntax: 'ROW([reference])',
      args: [{ name: 'reference', desc: 'Ячейка или диапазон; без аргумента — строка самой формулы.' }],
      returns: 'Номер строки; для диапазона — массив номеров (разольётся в 365).',
      description: 'Нужна для нумерации строк и в хитрых формулах: `ROW()-1` даёт сквозной номер, если данные начинаются со второй строки.',
      examples: [
        { formula: '=ROW(C5)', result: '5', explain: 'Строка ячейки C5.' },
        { formula: '=SUM(ROW(A3:A5))', result: '12', explain: 'Для диапазона `ROW` вернул `{3;4;5}`, сумма 12.' }
      ],
      notes: ['Это номер строки листа, а не позиция в диапазоне: вставка строки выше сдвигает результат.'],
      related: ['column', 'rows', 'index', 'address'], keywords: ['номер строки', 'строка', 'row', 'нумерация'], engine: true
    },
    {
      id: 'column', kind: 'function', name: 'COLUMN', names: { ru: 'СТОЛБЕЦ' }, title: 'COLUMN',
      summary: 'Возвращает номер столбца ссылки.',
      syntax: 'COLUMN([reference])',
      args: [{ name: 'reference', desc: 'Ячейка или диапазон; без аргумента — столбец самой формулы.' }],
      returns: 'Номер столбца (A = 1); для диапазона — массив номеров.',
      examples: [
        { formula: '=COLUMN(C5)', result: '3', explain: 'Столбец C — третий.' },
        { formula: '=COLUMN(AA1)', result: '27', explain: 'AA — двадцать седьмой столбец.' }
      ],
      related: ['row', 'columns', 'address', 'index'], keywords: ['номер столбца', 'столбец', 'column'], engine: true
    },
    {
      id: 'rows', kind: 'function', name: 'ROWS', names: { ru: 'ЧСТРОК' }, title: 'ROWS',
      summary: 'Возвращает количество строк в диапазоне.',
      syntax: 'ROWS(array)',
      args: [{ name: 'array', desc: 'Диапазон или массив.' }],
      returns: 'Число строк.',
      description: 'Считает строки диапазона, в том числе пустые. Для числа заполненных ячеек — `COUNTA`.',
      examples: [{ formula: '=ROWS(A1:B4)', result: '4', explain: 'Четыре строки.' }],
      related: ['columns', 'row', 'counta'], keywords: ['количество строк', 'rows', 'размер диапазона'], engine: true
    },
    {
      id: 'columns', kind: 'function', name: 'COLUMNS', names: { ru: 'ЧИСЛСТОЛБ' }, title: 'COLUMNS',
      summary: 'Возвращает количество столбцов в диапазоне.',
      syntax: 'COLUMNS(array)',
      args: [{ name: 'array', desc: 'Диапазон или массив.' }],
      returns: 'Число столбцов.',
      examples: [{ formula: '=COLUMNS(A1:C4)', result: '3', explain: 'Три столбца.' }],
      related: ['rows', 'column', 'xlookup'], keywords: ['количество столбцов', 'columns', 'ширина диапазона'], engine: true
    },
    {
      id: 'address', kind: 'function', name: 'ADDRESS', names: { ru: 'АДРЕС' }, title: 'ADDRESS',
      summary: 'Собирает адрес ячейки как текст из номера строки и столбца.',
      syntax: 'ADDRESS(row_num, column_num, [abs_num], [a1], [sheet_text])',
      args: [
        { name: 'row_num', desc: 'Номер строки.' },
        { name: 'column_num', desc: 'Номер столбца.' },
        { name: 'abs_num', desc: '`1` — `$A$1` (по умолчанию); `2` — `A$1`; `3` — `$A1`; `4` — `A1`.' },
        { name: 'a1', desc: '`TRUE` — стиль A1 (по умолчанию), `FALSE` — R1C1.' },
        { name: 'sheet_text', desc: 'Имя листа, которое добавится в адрес.' }
      ],
      returns: 'Текст с адресом, не ссылку.',
      description: 'Результат — строка; чтобы превратить её в ссылку, нужен `INDIRECT`.',
      examples: [
        { formula: '=ADDRESS(2,3)', result: '$C$2', explain: 'Абсолютный адрес по умолчанию.' },
        { formula: '=ADDRESS(2,3,4)', result: 'C2', explain: 'Относительный адрес без `$`.' }
      ],
      related: ['indirect', 'row', 'column'], keywords: ['адрес ячейки', 'address', 'собрать адрес'], engine: true
    },
    {
      id: 'offset', kind: 'function', name: 'OFFSET', names: { ru: 'СМЕЩ' }, title: 'OFFSET',
      summary: 'Возвращает ссылку, сдвинутую от начальной ячейки на заданное число строк и столбцов.',
      syntax: 'OFFSET(reference, rows, cols, [height], [width])',
      args: [
        { name: 'reference', desc: 'Начальная ячейка или диапазон.' },
        { name: 'rows', desc: 'Сдвиг по строкам (вниз — положительное).' },
        { name: 'cols', desc: 'Сдвиг по столбцам (вправо — положительное).' },
        { name: 'height', desc: 'Высота результата в строках.' },
        { name: 'width', desc: 'Ширина результата в столбцах.' }
      ],
      returns: 'Ссылка на ячейку или диапазон.',
      description: 'Строит плавающие диапазоны, например «последние 3 значения». Осторожно: `OFFSET` волатильна, то есть пересчитывается при каждом изменении на листе и замедляет большие книги; формулу трудно читать и проверять. Чаще лучше `INDEX` или таблица.',
      examples: [
        { formula: '=OFFSET(A1,2,1)', sheet: [[1, 2], [3, 4], [5, 6]], result: '6', explain: 'От A1 на 2 строки вниз и 1 столбец вправо — B3.' },
        { formula: '=SUM(OFFSET(A1,0,0,3,1))', sheet: [[1], [2], [3], [4]], result: '6', explain: 'Диапазон высотой 3 строки от A1 — `A1:A3`.' }
      ],
      notes: ['Волатильная функция: пересчитывается постоянно.', 'Хрупка: сдвиг считается от начальной ячейки и при перестановке данных ломается тихо. Выход за лист — `#REF!`.'],
      related: ['index', 'indirect', 'err-ref'], keywords: ['смещ', 'offset', 'смещение', 'плавающий диапазон', 'волатильная'], engine: true
    },
    {
      id: 'indirect', kind: 'function', name: 'INDIRECT', names: { ru: 'ДВССЫЛ' }, title: 'INDIRECT',
      summary: 'Превращает текст с адресом в ссылку.',
      syntax: 'INDIRECT(ref_text, [a1])',
      args: [
        { name: 'ref_text', desc: 'Текст с адресом: `"A1"`, `"Лист2!B3"`.' },
        { name: 'a1', desc: '`TRUE` — стиль A1 (по умолчанию), `FALSE` — R1C1.' }
      ],
      returns: 'Ссылка, на которую указывает текст; `#REF!`, если адрес неверный.',
      description: 'Позволяет собрать адрес из частей (имя листа в ячейке, номер строки из счётчика). Осторожно: `INDIRECT` волатильна (пересчитывается при каждом изменении), не обновляет текст при переименовании листа или вставке строк, не показывает зависимости стрелками и не работает с закрытыми книгами. Если можно обойтись `INDEX` или `XLOOKUP` — обходитесь.',
      examples: [
        { formula: '=INDIRECT("B2")', sheet: [[1, 2], [3, 4]], result: '4', explain: 'Текст `"B2"` стал ссылкой на ячейку B2.' },
        { formula: '=INDIRECT("A"&2)', sheet: [[1], [5]], result: '5', explain: 'Адрес собран склейкой: `A2`.' }
      ],
      notes: ['Волатильная функция.', 'Опечатка в адресе или несуществующий лист — `#REF!`.'],
      related: ['address', 'offset', 'index', 'err-ref'], keywords: ['двссыл', 'indirect', 'ссылка из текста', 'косвенная ссылка'], engine: true
    }
  ]
});
