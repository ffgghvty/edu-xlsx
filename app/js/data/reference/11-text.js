/* Справочник «Функции»: Text. id статьи = имя функции в нижнем регистре. */
App.reference.category({
  id: 'text',
  title: 'Текстовые функции',
  order: 30,
  description: 'Склейка, разбор, очистка и форматирование текста.',
  entries: [
    {
      id: 'left', kind: 'function', name: 'LEFT', names: { ru: 'ЛЕВСИМВ' }, title: 'LEFT',
      summary: 'Возвращает первые символы строки слева.',
      syntax: 'LEFT(text, [num_chars])',
      args: [{ name: 'text', desc: 'Строка или ячейка.' }, { name: 'num_chars', desc: 'Сколько символов взять; по умолчанию `1`.' }],
      returns: 'Текст.',
      description: 'Если `num_chars` больше длины строки, вернётся вся строка.',
      examples: [
        { formula: '=LEFT(A1,3)', sheet: [['Мёд цветочный']], result: 'Мёд', explain: 'Первые три символа.' },
        { formula: '=LEFT(A1)', sheet: [['Чай']], result: 'Ч', explain: 'Без второго аргумента берётся один символ.' }
      ],
      notes: ['Если в ячейке число, результат — всё равно **текст**: `LEFT(12345,2)` даёт текст `"12"`.'],
      related: ['right', 'mid', 'len'], keywords: ['левые символы', 'начало строки'], engine: true
    },
    {
      id: 'right', kind: 'function', name: 'RIGHT', names: { ru: 'ПРАВСИМВ' }, title: 'RIGHT',
      summary: 'Возвращает последние символы строки справа.',
      syntax: 'RIGHT(text, [num_chars])',
      args: [{ name: 'text', desc: 'Строка или ячейка.' }, { name: 'num_chars', desc: 'Сколько символов взять; по умолчанию `1`.' }],
      returns: 'Текст.',
      description: 'Удобно брать суффикс: код региона, расширение, последние цифры.',
      examples: [
        { formula: '=RIGHT(A1,2)', sheet: [['P-03-RU']], result: 'RU', explain: 'Два символа с конца.' },
        { formula: '=RIGHT(A1,10)', sheet: [['abc']], result: 'abc', explain: 'Запрошено больше, чем есть — вернётся вся строка.' }
      ],
      related: ['left', 'mid', 'len'], keywords: ['правые символы', 'конец строки'], engine: true
    },
    {
      id: 'mid', kind: 'function', name: 'MID', names: { ru: 'ПСТР' }, title: 'MID',
      summary: 'Возвращает символы из середины строки.',
      syntax: 'MID(text, start_num, num_chars)',
      args: [{ name: 'text', desc: 'Строка.' }, { name: 'start_num', desc: 'С какого символа начинать; первый символ — `1`.' }, { name: 'num_chars', desc: 'Сколько символов взять.' }],
      returns: 'Текст.',
      description: 'Все три аргумента обязательны (в отличие от `LEFT`).',
      examples: [
        { formula: '=MID(A1,3,2)', sheet: [['P-03-RU']], result: '03', explain: 'С третьего символа два знака.' },
        { formula: '=MID(A1,2,10)', sheet: [['abc']], result: 'bc', explain: 'Запрошено больше, чем осталось, — берётся до конца строки.' }
      ],
      notes: ['`start_num` меньше `1` даёт `#VALUE!`.'],
      related: ['left', 'right', 'find', 'len'], keywords: ['подстрока', 'вырезать'], engine: true
    },
    {
      id: 'len', kind: 'function', name: 'LEN', names: { ru: 'ДЛСТР' }, title: 'LEN',
      summary: 'Возвращает число символов в строке.',
      syntax: 'LEN(text)',
      args: [{ name: 'text', desc: 'Строка или ячейка.' }],
      returns: 'Число.',
      description: 'Считает все символы, включая пробелы. Число считает по его текстовому виду.',
      examples: [
        { formula: '=LEN(A1)', sheet: [['Мёд']], result: '3', explain: 'Три символа.' },
        { formula: '=LEN(A1)', sheet: [['  а  ']], result: '5', explain: 'Пробелы тоже считаются — сравните с `TRIM`.' }
      ],
      notes: ['Пустая ячейка даёт `0`.'],
      related: ['trim', 'left', 'mid'], keywords: ['длина', 'количество символов'], engine: true
    },
    {
      id: 'find', kind: 'function', name: 'FIND', names: { ru: 'НАЙТИ' }, title: 'FIND',
      summary: 'Ищет подстроку в строке, различая регистр.',
      syntax: 'FIND(find_text, within_text, [start_num])',
      args: [{ name: 'find_text', desc: 'Что ищем.' }, { name: 'within_text', desc: 'Где ищем.' }, { name: 'start_num', desc: 'С какого символа начать поиск; по умолчанию `1`.' }],
      returns: 'Число — позиция первого найденного символа, либо `#VALUE!`, если не найдено.',
      description: '**Регистр важен**, подстановочные знаки не работают. Для нечувствительного к регистру поиска — `SEARCH`.',
      examples: [
        { formula: '=FIND("-",A1)', sheet: [['P-03-RU']], result: '2', explain: 'Первый дефис на второй позиции.' },
        { formula: '=FIND("p",A1)', sheet: [['P-03']], result: '#VALUE!', explain: 'Строчная «p» не найдена: регистр различается.' }
      ],
      notes: ['Оберните в `IFERROR`, если отсутствие подстроки — нормальный случай.'],
      related: ['search', 'mid', 'iferror'], keywords: ['найти', 'позиция', 'instr'], engine: true
    },
    {
      id: 'search', kind: 'function', name: 'SEARCH', names: { ru: 'ПОИСК' }, title: 'SEARCH',
      summary: 'Ищет подстроку, не различая регистр; допускает `?` и `*`.',
      syntax: 'SEARCH(find_text, within_text, [start_num])',
      args: [{ name: 'find_text', desc: 'Что ищем; можно `?` (один символ) и `*` (любые).' }, { name: 'within_text', desc: 'Где ищем.' }, { name: 'start_num', desc: 'С какого символа начать; по умолчанию `1`.' }],
      returns: 'Число — позиция или `#VALUE!`.',
      description: 'Как `FIND`, но регистр не важен и работают подстановочные знаки.',
      examples: [
        { formula: '=SEARCH("мёд",A1)', sheet: [['Липовый МЁД']], result: '9', explain: 'Регистр игнорируется.' },
        { formula: '=SEARCH("п*й",A1)', sheet: [['Липовый']], result: '3', explain: '`*` заменяет любую последовательность.' }
      ],
      notes: ['Чтобы найти сам `?` или `*`, поставьте перед ним `~`.'],
      related: ['find', 'mid'], keywords: ['поиск без регистра', 'wildcard'], engine: true
    },
    {
      id: 'trim', kind: 'function', name: 'TRIM', names: { ru: 'СЖПРОБЕЛЫ' }, title: 'TRIM',
      summary: 'Убирает лишние пробелы: по краям и повторы внутри.',
      syntax: 'TRIM(text)',
      args: [{ name: 'text', desc: 'Строка.' }],
      returns: 'Текст.',
      description: 'Оставляет между словами по одному пробелу. Неразрывный пробел (код 160) не убирает.',
      examples: [
        { formula: '=TRIM(A1)', sheet: [['  Мёд   липовый ']], result: 'Мёд липовый', explain: 'Края убраны, двойные пробелы сжаты.' },
        { formula: '=LEN(TRIM(A1))', sheet: [['  а  ']], result: '1', explain: 'Остался один символ.' }
      ],
      notes: ['Частая причина «не находится в `XLOOKUP`» — невидимые пробелы в ключе.'],
      related: ['clean', 'len', 'substitute'], keywords: ['пробелы', 'очистка'], engine: true
    },
    {
      id: 'clean', kind: 'function', name: 'CLEAN', names: { ru: 'ПЕЧСИМВ' }, title: 'CLEAN',
      summary: 'Убирает непечатаемые символы (коды 0–31).',
      syntax: 'CLEAN(text)',
      args: [{ name: 'text', desc: 'Строка.' }],
      returns: 'Текст.',
      description: 'Полезна для данных, выгруженных из других систем: переносы строк, управляющие символы.',
      examples: [
        { formula: '=CLEAN(A1)', sheet: [['Мёд']], result: 'Мёд', explain: 'Нечего убирать — строка прежняя.' },
        { formula: '=LEN(CLEAN("a"&CHAR(10)&"b"))', result: '2', explain: 'Перенос строки (код 10) удалён.' }
      ],
      notes: ['Пробелы не трогает; обычно используют в связке `TRIM(CLEAN(…))`.'],
      related: ['trim', 'char'], keywords: ['очистить', 'непечатаемые'], engine: true
    },
    {
      id: 'upper', kind: 'function', name: 'UPPER', names: { ru: 'ПРОПИСН' }, title: 'UPPER',
      summary: 'Переводит текст в ВЕРХНИЙ регистр.',
      syntax: 'UPPER(text)',
      args: [{ name: 'text', desc: 'Строка.' }],
      returns: 'Текст.',
      examples: [
        { formula: '=UPPER(A1)', sheet: [['p-03 ru']], result: 'P-03 RU', explain: 'Все буквы заглавные.' }
      ],
      related: ['lower', 'proper'], keywords: ['заглавные', 'регистр'], engine: true
    },
    {
      id: 'lower', kind: 'function', name: 'LOWER', names: { ru: 'СТРОЧН' }, title: 'LOWER',
      summary: 'Переводит текст в нижний регистр.',
      syntax: 'LOWER(text)',
      args: [{ name: 'text', desc: 'Строка.' }],
      returns: 'Текст.',
      description: 'Удобно приводить ключи к одному виду перед сравнением.',
      examples: [
        { formula: '=LOWER(A1)', sheet: [['Мёд ЛИПОВЫЙ']], result: 'мёд липовый', explain: 'Все буквы строчные.' }
      ],
      related: ['upper', 'proper'], keywords: ['строчные', 'регистр'], engine: true
    },
    {
      id: 'proper', kind: 'function', name: 'PROPER', names: { ru: 'ПРОПНАЧ' }, title: 'PROPER',
      summary: 'Делает первую букву каждого слова заглавной, остальные — строчными.',
      syntax: 'PROPER(text)',
      args: [{ name: 'text', desc: 'Строка.' }],
      returns: 'Текст.',
      description: 'Начало слова — любой символ после не-буквы.',
      examples: [
        { formula: '=PROPER(A1)', sheet: [['иван ПЕТРОВ']], result: 'Иван Петров', explain: 'Каждое слово с заглавной.' }
      ],
      notes: ['Не-буквы тоже начинают слово: `PROPER("o\'brien")` даёт `O\'Brien`, а `PROPER("1abc")` — `1Abc`.'],
      related: ['upper', 'lower'], keywords: ['заглавная буква', 'имена'], engine: true
    },
    {
      id: 'substitute', kind: 'function', name: 'SUBSTITUTE', names: { ru: 'ПОДСТАВИТЬ' }, title: 'SUBSTITUTE',
      summary: 'Заменяет указанный текст на другой по содержимому.',
      syntax: 'SUBSTITUTE(text, old_text, new_text, [instance_num])',
      args: [{ name: 'text', desc: 'Исходная строка.' }, { name: 'old_text', desc: 'Что заменить.' }, { name: 'new_text', desc: 'На что заменить.' }, { name: 'instance_num', desc: 'Необязательно: номер вхождения; без него заменяются все.' }],
      returns: 'Текст.',
      description: 'Работает по содержимому, регистр учитывается. Для замены по позиции — `REPLACE`.',
      examples: [
        { formula: '=SUBSTITUTE(A1,"-","")', sheet: [['P-03-RU']], result: 'P03RU', explain: 'Все дефисы удалены.' },
        { formula: '=SUBSTITUTE(A1,"-","/",2)', sheet: [['P-03-RU']], result: 'P-03/RU', explain: 'Заменено только второе вхождение.' }
      ],
      notes: ['Пустая замена `""` — способ удалить символы.'],
      related: ['replace', 'trim', 'textbefore'], keywords: ['заменить', 'удалить символ'], engine: true
    },
    {
      id: 'replace', kind: 'function', name: 'REPLACE', names: { ru: 'ЗАМЕНИТЬ' }, title: 'REPLACE',
      summary: 'Заменяет часть строки по позиции и длине.',
      syntax: 'REPLACE(old_text, start_num, num_chars, new_text)',
      args: [{ name: 'old_text', desc: 'Исходная строка.' }, { name: 'start_num', desc: 'С какого символа заменять.' }, { name: 'num_chars', desc: 'Сколько символов заменить; `0` — вставка.' }, { name: 'new_text', desc: 'Что вставить.' }],
      returns: 'Текст.',
      description: 'В отличие от `SUBSTITUTE`, не смотрит на содержимое, только на позицию.',
      examples: [
        { formula: '=REPLACE(A1,1,1,"R")', sheet: [['P-03']], result: 'R-03', explain: 'Первый символ заменён.' },
        { formula: '=REPLACE(A1,2,0,"_")', sheet: [['AB']], result: 'A_B', explain: 'Длина `0` — просто вставка.' }
      ],
      related: ['substitute', 'mid'], keywords: ['заменить по позиции', 'вставить'], engine: true
    },
    {
      id: 'rept', kind: 'function', name: 'REPT', names: { ru: 'ПОВТОР' }, title: 'REPT',
      summary: 'Повторяет текст заданное число раз.',
      syntax: 'REPT(text, number_times)',
      args: [{ name: 'text', desc: 'Что повторять.' }, { name: 'number_times', desc: 'Сколько раз; `0` даёт пустую строку.' }],
      returns: 'Текст.',
      description: 'Простая «гистограмма» в ячейке: `REPT("█", B2)`.',
      examples: [
        { formula: '=REPT("ab",3)', result: 'ababab', explain: 'Три повтора.' },
        { formula: '=LEN(REPT("x",0))', result: '0', explain: 'Ноль повторов — пустая строка.' }
      ],
      notes: ['Результат длиннее 32 767 символов даёт `#VALUE!`.'],
      related: ['len', 'concat'], keywords: ['повторить', 'гистограмма'], engine: true
    },
    {
      id: 'value', kind: 'function', name: 'VALUE', names: { ru: 'ЗНАЧЕН' }, title: 'VALUE',
      summary: 'Превращает текст-число в настоящее число.',
      syntax: 'VALUE(text)',
      args: [{ name: 'text', desc: 'Текст, похожий на число, дату или время.' }],
      returns: 'Число или `#VALUE!`.',
      description: 'Решает проблему «число хранится как текст». Часто то же делает `--A1` или умножение на `1`.',
      examples: [
        { formula: '=VALUE(A1)', sheet: [['1250']], result: '1250', explain: 'Текст `"1250"` стал числом.' },
        { formula: '=VALUE(A1)', sheet: [['abc']], result: '#VALUE!', explain: 'Не число — ошибка.' }
      ],
      notes: ['Распознавание дробной части и дат зависит от региональных настроек (`.` или `,`).'],
      related: ['text', 'datevalue', 'err-value'], keywords: ['текст в число', 'преобразовать'], engine: true
    },
    {
      id: 'concat', kind: 'function', name: 'CONCAT', names: { ru: 'СЦЕП' }, title: 'CONCAT',
      summary: 'Склеивает строки и диапазоны в одну строку.',
      syntax: 'CONCAT(text1, [text2], …)',
      args: [{ name: 'text1', desc: 'Строка или диапазон.' }, { name: 'text2, …', desc: 'Необязательно: ещё значения.' }],
      returns: 'Текст.',
      description: 'Заменяет `CONCATENATE`: понимает диапазоны. Для склейки с разделителем лучше `TEXTJOIN`. Оператор `&` делает то же для двух значений.',
      examples: [
        { formula: '=CONCAT(A1:C1)', sheet: [['a', 'b', 'c']], result: 'abc', explain: 'Диапазон склеен без разделителей.' },
        { formula: '=CONCAT(A1,"-",B1)', sheet: [['x', 'y']], result: 'x-y', explain: 'Склейка отдельных значений.' }
      ],
      related: ['textjoin', 'concatenate'], keywords: ['склеить', 'объединить текст'], engine: true
    },
    {
      id: 'concatenate', kind: 'function', name: 'CONCATENATE', names: { ru: 'СЦЕПИТЬ' }, title: 'CONCATENATE',
      summary: 'Склеивает отдельные строки (устаревшая функция).',
      syntax: 'CONCATENATE(text1, [text2], …)',
      args: [{ name: 'text1', desc: 'Первая строка.' }, { name: 'text2, …', desc: 'Следующие строки.' }],
      returns: 'Текст.',
      description: 'Оставлена для совместимости. Диапазоны не понимает — берите `CONCAT` или `TEXTJOIN`.',
      examples: [
        { formula: '=CONCATENATE(A1," ",B1)', sheet: [['Иван', 'Петров']], result: 'Иван Петров', explain: 'Имя и фамилия через пробел.' }
      ],
      related: ['concat', 'textjoin'], keywords: ['склеить', 'сцепить'], engine: true
    },
    {
      id: 'textjoin', kind: 'function', name: 'TEXTJOIN', names: { ru: 'ОБЪЕДИНИТЬ' }, title: 'TEXTJOIN',
      summary: 'Склеивает значения через разделитель, при желании пропуская пустые.',
      syntax: 'TEXTJOIN(delimiter, ignore_empty, text1, [text2], …)',
      args: [{ name: 'delimiter', desc: 'Разделитель, например `", "`.' }, { name: 'ignore_empty', desc: '`TRUE` — пропускать пустые ячейки.' }, { name: 'text1', desc: 'Строка или диапазон.' }, { name: 'text2, …', desc: 'Необязательно: ещё значения.' }],
      returns: 'Текст.',
      description: 'Главный инструмент склейки списков: понимает диапазоны и разделитель.',
      examples: [
        { formula: '=TEXTJOIN(", ",TRUE,A1:A4)', sheet: [['a'], [''], ['b'], ['c']], result: 'a, b, c', explain: 'Пустая ячейка пропущена.' },
        { formula: '=TEXTJOIN(", ",FALSE,A1:A3)', sheet: [['a'], [''], ['c']], result: 'a, , c', explain: 'Без пропуска остаётся пустое место.' }
      ],
      related: ['concat', 'textbefore'], keywords: ['список через запятую', 'string_agg'], engine: true
    },
    {
      id: 'exact', kind: 'function', name: 'EXACT', names: { ru: 'СОВПАД' }, title: 'EXACT',
      summary: 'Проверяет, совпадают ли две строки с учётом регистра.',
      syntax: 'EXACT(text1, text2)',
      args: [{ name: 'text1', desc: 'Первая строка.' }, { name: 'text2', desc: 'Вторая строка.' }],
      returns: '`TRUE` или `FALSE`.',
      description: 'Оператор `=` регистр **не** различает, `EXACT` — различает.',
      examples: [
        { formula: '=EXACT(A1,B1)', sheet: [['Мёд', 'мёд']], result: 'FALSE', explain: 'Регистр разный.' },
        { formula: '=A1=B1', sheet: [['Мёд', 'мёд']], result: 'TRUE', explain: 'Оператор `=` регистр игнорирует.' }
      ],
      related: ['find', 'lower'], keywords: ['сравнить строки', 'регистр'], engine: true
    },
    {
      id: 'textbefore', kind: 'function', name: 'TEXTBEFORE', names: { ru: 'ТЕКСТДО' }, title: 'TEXTBEFORE',
      summary: 'Возвращает текст до разделителя.',
      syntax: 'TEXTBEFORE(text, delimiter, [instance_num], …)',
      args: [{ name: 'text', desc: 'Строка.' }, { name: 'delimiter', desc: 'Разделитель.' }, { name: 'instance_num', desc: 'Необязательно: номер вхождения разделителя; по умолчанию `1`.' }],
      returns: 'Текст или `#N/A`, если разделитель не найден.',
      description: 'Современная замена связке `LEFT` + `FIND`. Поддерживается в Microsoft 365 и Excel 2024. Здесь описаны основные аргументы; дополнительные (`match_mode`, `if_not_found` и др.) смотрите в документации Microsoft.',
      examples: [
        { formula: '=TEXTBEFORE(A1,"-")', sheet: [['P-03-RU']], result: 'P', explain: 'Всё до первого дефиса.' },
        { formula: '=TEXTBEFORE(A1,"-",2)', sheet: [['P-03-RU']], result: 'P-03', explain: 'До второго дефиса.' }
      ],
      related: ['textafter', 'left', 'find'], keywords: ['до разделителя', 'split'], engine: true, verify: true
    },
    {
      id: 'textafter', kind: 'function', name: 'TEXTAFTER', names: { ru: 'ТЕКСТПОСЛЕ' }, title: 'TEXTAFTER',
      summary: 'Возвращает текст после разделителя.',
      syntax: 'TEXTAFTER(text, delimiter, [instance_num], …)',
      args: [{ name: 'text', desc: 'Строка.' }, { name: 'delimiter', desc: 'Разделитель.' }, { name: 'instance_num', desc: 'Необязательно: номер вхождения; по умолчанию `1`.' }],
      returns: 'Текст или `#N/A`, если разделитель не найден.',
      description: 'Парная к `TEXTBEFORE`. Microsoft 365 и Excel 2024.',
      examples: [
        { formula: '=TEXTAFTER(A1,"-")', sheet: [['P-03-RU']], result: '03-RU', explain: 'Всё после первого дефиса.' },
        { formula: '=TEXTAFTER(A1,"-",2)', sheet: [['P-03-RU']], result: 'RU', explain: 'После второго дефиса.' }
      ],
      related: ['textbefore', 'right', 'find'], keywords: ['после разделителя', 'split'], engine: true, verify: true
    },
    {
      id: 'char', kind: 'function', name: 'CHAR', names: { ru: 'СИМВОЛ' }, title: 'CHAR',
      summary: 'Возвращает символ по числовому коду.',
      syntax: 'CHAR(number)',
      args: [{ name: 'number', desc: 'Код от 1 до 255.' }],
      returns: 'Текст из одного символа.',
      description: '`CHAR(10)` — перенос строки, `CHAR(65)` — `A`. Для кодов выше 255 существует `UNICHAR`.',
      examples: [
        { formula: '=CHAR(65)', result: 'A', explain: 'Код 65 — латинская A.' }
      ],
      notes: ['Коды 128–255 зависят от платформы (Windows и Mac расходятся).'],
      related: ['code', 'clean'], keywords: ['код символа', 'перенос строки'], engine: true
    },
    {
      id: 'code', kind: 'function', name: 'CODE', names: { ru: 'КОДСИМВ' }, title: 'CODE',
      summary: 'Возвращает числовой код первого символа строки.',
      syntax: 'CODE(text)',
      args: [{ name: 'text', desc: 'Строка.' }],
      returns: 'Число.',
      description: 'Обратная к `CHAR`.',
      examples: [
        { formula: '=CODE("A")', result: '65', explain: 'Код буквы A.' },
        { formula: '=CODE(A1)', sheet: [['abc']], result: '97', explain: 'Берётся только первый символ.' }
      ],
      related: ['char', 'len'], keywords: ['код символа', 'ascii'], engine: true
    },
    {
      id: 'text', kind: 'function', name: 'TEXT', names: { ru: 'ТЕКСТ' }, title: 'TEXT',
      summary: 'Превращает значение в текст по заданному формату.',
      syntax: 'TEXT(value, format_text)',
      args: [{ name: 'value', desc: 'Число, дата или ссылка.' }, { name: 'format_text', desc: 'Код формата в кавычках: `"0.00"`, `"dd.mm.yyyy"`, `"# ##0"`.' }],
      returns: 'Текст.',
      description: 'Нужна, чтобы вставить число или дату в строку: `"Итого: "&TEXT(B1,"# ##0")`. Результат — текст, считать с ним нельзя.',
      examples: [
        { formula: '=TEXT(A1,"0.00")', sheet: [[3.14159]], result: '3.14', explain: 'Два знака после запятой.' },
        { formula: '=TEXT(A1,"dd.mm.yyyy")', sheet: [[45731]], result: '15.03.2025', explain: 'Серийное число показано как дата.' }
      ],
      notes: ['Коды формата зависят от языка Excel: в английском — `yyyy`, `dd`; в русском — `гггг`, `дд`. Проверяйте на своей версии.', 'Результат — текст: суммировать его нельзя без `VALUE`.'],
      related: ['value', 'concat', 'date'], keywords: ['формат числа', 'форматировать'], engine: true, verify: true
    }
  ]
});
