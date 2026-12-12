/* Справочник «Функции»: Date & time. id статьи = имя функции в нижнем регистре; даты в примерах — серийные числа. */
App.reference.category({
  id: 'date',
  title: 'Дата и время',
  order: 40,
  description: 'Собрать, разобрать и сдвинуть даты; рабочие дни.',
  entries: [
    {
      id: 'date', kind: 'function', name: 'DATE', names: { ru: 'ДАТА' }, title: 'DATE',
      summary: 'Собирает дату из года, месяца и дня.',
      syntax: 'DATE(year, month, day)',
      args: [{ name: 'year', desc: 'Год.' }, { name: 'month', desc: 'Месяц; можно больше 12 или меньше 1 — Excel перенесёт на соседний год.' }, { name: 'day', desc: 'День; выход за пределы месяца тоже переносится.' }],
      returns: 'Число — серийный номер даты (показывайте в формате даты).',
      description: 'Безопасный способ создать дату: не зависит от региональных настроек, в отличие от текста `"15.03.2025"`. Серийный номер — дни от 1 января 1900.',
      examples: [
        { formula: '=DATE(2025,3,15)', result: '45731', explain: '15 марта 2025 как серийное число.' },
        { formula: '=DATE(2025,14,1)', result: '46054', explain: 'Месяц 14 переносится на февраль следующего года: 1.02.2026.' }
      ],
      notes: ['День `0` даёт последний день предыдущего месяца: `DATE(2025,3,0)` — 28 февраля.', 'Год от 0 до 1899 Excel прибавляет к 1900; пользуйтесь четырьмя цифрами.'],
      related: ['year', 'month', 'day', 'eomonth', 'edate'], keywords: ['собрать дату', 'создать дату'], engine: true
    },
    {
      id: 'year', kind: 'function', name: 'YEAR', names: { ru: 'ГОД' }, title: 'YEAR',
      summary: 'Возвращает год из даты.',
      syntax: 'YEAR(serial_number)',
      args: [{ name: 'serial_number', desc: 'Дата (число или ячейка с датой).' }],
      returns: 'Целое число 1900–9999.',
      description: 'Часть группировки «по годам»: `YEAR(A2)` рядом с суммой.',
      examples: [
        { formula: '=YEAR(A1)', sheet: [[45731]], result: '2025', explain: 'Год из 15.03.2025.' }
      ],
      related: ['month', 'day', 'date'], keywords: ['год из даты'], engine: true
    },
    {
      id: 'month', kind: 'function', name: 'MONTH', names: { ru: 'МЕСЯЦ' }, title: 'MONTH',
      summary: 'Возвращает номер месяца из даты.',
      syntax: 'MONTH(serial_number)',
      args: [{ name: 'serial_number', desc: 'Дата.' }],
      returns: 'Целое число 1–12.',
      examples: [
        { formula: '=MONTH(A1)', sheet: [[45731]], result: '3', explain: 'Март.' }
      ],
      related: ['year', 'day', 'eomonth'], keywords: ['месяц из даты'], engine: true
    },
    {
      id: 'day', kind: 'function', name: 'DAY', names: { ru: 'ДЕНЬ' }, title: 'DAY',
      summary: 'Возвращает день месяца из даты.',
      syntax: 'DAY(serial_number)',
      args: [{ name: 'serial_number', desc: 'Дата.' }],
      returns: 'Целое число 1–31.',
      examples: [
        { formula: '=DAY(A1)', sheet: [[45731]], result: '15', explain: '15-е число.' }
      ],
      notes: ['`DAY(EOMONTH(A1,0))` — число дней в месяце.'],
      related: ['year', 'month', 'eomonth'], keywords: ['день из даты'], engine: true
    },
    {
      id: 'time', kind: 'function', name: 'TIME', names: { ru: 'ВРЕМЯ' }, title: 'TIME',
      summary: 'Собирает время из часов, минут и секунд.',
      syntax: 'TIME(hour, minute, second)',
      args: [{ name: 'hour', desc: 'Часы.' }, { name: 'minute', desc: 'Минуты.' }, { name: 'second', desc: 'Секунды.' }],
      returns: 'Дробное число от 0 до 0,99999 — доля суток.',
      description: 'Время в Excel — доля суток: полдень = `0.5`. Показывайте в формате времени.',
      examples: [
        { formula: '=TIME(12,0,0)', result: '0.5', explain: 'Полдень — половина суток.' },
        { formula: '=TIME(6,0,0)', result: '0.25', explain: 'Шесть утра.' }
      ],
      notes: ['Часы больше 23 «заворачиваются» по модулю 24: `TIME(25,0,0)` = `TIME(1,0,0)`.'],
      related: ['hour', 'minute', 'second', 'timevalue'], keywords: ['собрать время'], engine: true
    },
    {
      id: 'hour', kind: 'function', name: 'HOUR', names: { ru: 'ЧАС' }, title: 'HOUR',
      summary: 'Возвращает час из значения времени.',
      syntax: 'HOUR(serial_number)',
      args: [{ name: 'serial_number', desc: 'Время или дата со временем.' }],
      returns: 'Целое число 0–23.',
      examples: [
        { formula: '=HOUR(A1)', sheet: [[0.75]], result: '18', explain: '0,75 суток — 18:00.' }
      ],
      related: ['minute', 'second', 'time'], keywords: ['часы'], engine: true
    },
    {
      id: 'minute', kind: 'function', name: 'MINUTE', names: { ru: 'МИНУТЫ' }, title: 'MINUTE',
      summary: 'Возвращает минуты из значения времени.',
      syntax: 'MINUTE(serial_number)',
      args: [{ name: 'serial_number', desc: 'Время.' }],
      returns: 'Целое число 0–59.',
      examples: [
        { formula: '=MINUTE(TIME(10,45,30))', result: '45', explain: 'Минуты из 10:45:30.' }
      ],
      related: ['hour', 'second', 'time'], keywords: ['минуты'], engine: true
    },
    {
      id: 'second', kind: 'function', name: 'SECOND', names: { ru: 'СЕКУНДЫ' }, title: 'SECOND',
      summary: 'Возвращает секунды из значения времени.',
      syntax: 'SECOND(serial_number)',
      args: [{ name: 'serial_number', desc: 'Время.' }],
      returns: 'Целое число 0–59.',
      examples: [
        { formula: '=SECOND(TIME(10,45,30))', result: '30', explain: 'Секунды из 10:45:30.' }
      ],
      related: ['hour', 'minute', 'time'], keywords: ['секунды'], engine: true
    },
    {
      id: 'today', kind: 'function', name: 'TODAY', names: { ru: 'СЕГОДНЯ' }, title: 'TODAY',
      summary: 'Возвращает сегодняшнюю дату.',
      syntax: 'TODAY()',
      args: [],
      returns: 'Серийный номер текущей даты.',
      description: '**Волатильная** функция: пересчитывается при каждом открытии и пересчёте листа. Без аргументов, но скобки обязательны.',
      examples: [
        { formula: '=TODAY()-TODAY()', result: '0', explain: 'Любое действие над одним значением; сама дата меняется ежедневно.' }
      ],
      notes: ['Для фиксированной даты вводите её как `DATE(…)` или горячей клавишей {{Ctrl+;}} (вставляет текущую дату значением).', 'Тесты и «золотые» значения с `TODAY` не воспроизводятся — результат зависит от дня.'],
      related: ['now', 'date', 'datedif'], keywords: ['сегодня', 'текущая дата', 'volatile'], engine: true, verify: true
    },
    {
      id: 'now', kind: 'function', name: 'NOW', names: { ru: 'ТДАТА' }, title: 'NOW',
      summary: 'Возвращает текущие дату и время.',
      syntax: 'NOW()',
      args: [],
      returns: 'Серийное число с дробной частью-временем.',
      description: 'Волатильная, как `TODAY`, но с временем. Для даты без времени — `INT(NOW())` или `TODAY()`.',
      examples: [
        { formula: '=INT(NOW())-TODAY()', result: '0', explain: 'Целая часть `NOW` совпадает с `TODAY`.' }
      ],
      related: ['today', 'time'], keywords: ['сейчас', 'текущее время', 'volatile'], engine: true
    },
    {
      id: 'datevalue', kind: 'function', name: 'DATEVALUE', names: { ru: 'ДАТАЗНАЧ' }, title: 'DATEVALUE',
      summary: 'Превращает текст-дату в серийное число.',
      syntax: 'DATEVALUE(date_text)',
      args: [{ name: 'date_text', desc: 'Текст, похожий на дату.' }],
      returns: 'Серийный номер или `#VALUE!`.',
      description: 'Что считается датой, зависит от региональных настроек: `"15.03.2025"` в русской локали, `"3/15/2025"` в американской. Формат `"2025-03-15"` понимается везде.',
      examples: [
        { formula: '=DATEVALUE(A1)', sheet: [["'2025-03-15"]], result: '45731', explain: 'Текст ISO-формата стал датой.' }
      ],
      notes: ['Не распознано — `#VALUE!`. Надёжнее разбирать текст на части и собирать через `DATE`.'],
      related: ['value', 'timevalue', 'date', 'text'], keywords: ['текст в дату', 'преобразовать дату'], engine: true
    },
    {
      id: 'timevalue', kind: 'function', name: 'TIMEVALUE', names: { ru: 'ВРЕМЗНАЧ' }, title: 'TIMEVALUE',
      summary: 'Превращает текст-время в долю суток.',
      syntax: 'TIMEVALUE(time_text)',
      args: [{ name: 'time_text', desc: 'Текст вроде `"18:00"`.' }],
      returns: 'Число от 0 до 0,99999.',
      description: 'Парная к `DATEVALUE`.',
      examples: [
        { formula: '=TIMEVALUE(A1)', sheet: [["'18:00"]], result: '0.75', explain: '18:00 — три четверти суток.' }
      ],
      related: ['datevalue', 'time', 'value'], keywords: ['текст в время'], engine: true
    },
    {
      id: 'days', kind: 'function', name: 'DAYS', names: { ru: 'ДНИ' }, title: 'DAYS',
      summary: 'Возвращает число дней между двумя датами.',
      syntax: 'DAYS(end_date, start_date)',
      args: [{ name: 'end_date', desc: 'Конечная дата.' }, { name: 'start_date', desc: 'Начальная дата.' }],
      returns: 'Целое число (может быть отрицательным).',
      description: 'Порядок аргументов — **сначала конец**, потом начало. То же даёт простое вычитание `end - start`.',
      examples: [
        { formula: '=DAYS(A2,A1)', sheet: [[45731], [45761]], result: '30', explain: 'От 15.03.2025 до 14.04.2025 — 30 дней.' }
      ],
      notes: ['Результат — разница в днях, а не в «календарных» месяцах; для месяцев и лет — `DATEDIF`.'],
      related: ['datedif', 'networkdays'], keywords: ['разница дат', 'дни между'], engine: true
    },
    {
      id: 'edate', kind: 'function', name: 'EDATE', names: { ru: 'ДАТАМЕС' }, title: 'EDATE',
      summary: 'Сдвигает дату на заданное число месяцев.',
      syntax: 'EDATE(start_date, months)',
      args: [{ name: 'start_date', desc: 'Исходная дата.' }, { name: 'months', desc: 'Месяцев вперёд (положительное) или назад (отрицательное).' }],
      returns: 'Серийный номер даты.',
      description: 'День месяца сохраняется; если в новом месяце такого дня нет — берётся последний день месяца.',
      examples: [
        { formula: '=EDATE(A1,1)', sheet: [[45688]], result: '45716', explain: '31.01.2025 + 1 месяц — 28.02.2025 (последний день).' }
      ],
      notes: ['Месяцы — не по 30 дней: именно поэтому не `A1+30`.'],
      related: ['eomonth', 'date', 'datedif'], keywords: ['плюс месяц', 'сдвиг месяцев'], engine: true
    },
    {
      id: 'eomonth', kind: 'function', name: 'EOMONTH', names: { ru: 'КОНМЕСЯЦА' }, title: 'EOMONTH',
      summary: 'Возвращает последний день месяца со сдвигом.',
      syntax: 'EOMONTH(start_date, months)',
      args: [{ name: 'start_date', desc: 'Исходная дата.' }, { name: 'months', desc: 'Сдвиг в месяцах; `0` — месяц самой даты.' }],
      returns: 'Серийный номер даты.',
      description: 'Универсальный приём: первый день месяца — `EOMONTH(A1,-1)+1`, число дней — `DAY(EOMONTH(A1,0))`.',
      examples: [
        { formula: '=EOMONTH(A1,0)', sheet: [[45731]], result: '45747', explain: 'Конец марта 2025 — 31.03.2025.' },
        { formula: '=EOMONTH(A1,-1)+1', sheet: [[45731]], result: '45717', explain: 'Первое число марта.' }
      ],
      related: ['edate', 'day', 'date'], keywords: ['конец месяца', 'начало месяца'], engine: true
    },
    {
      id: 'weekday', kind: 'function', name: 'WEEKDAY', names: { ru: 'ДЕНЬНЕД' }, title: 'WEEKDAY',
      summary: 'Возвращает номер дня недели.',
      syntax: 'WEEKDAY(serial_number, [return_type])',
      args: [{ name: 'serial_number', desc: 'Дата.' }, { name: 'return_type', desc: 'Необязательно: `1` (по умолчанию) — вс=1…сб=7; `2` — пн=1…вс=7; `3` — пн=0…вс=6.' }],
      returns: 'Целое число.',
      description: 'Для российской недели берите `return_type` равным `2`.',
      examples: [
        { formula: '=WEEKDAY(A1)', sheet: [[45731]], result: '7', explain: '15.03.2025 — суббота; при типе 1 это 7.' },
        { formula: '=WEEKDAY(A1,2)', sheet: [[45731]], result: '6', explain: 'При типе 2 суббота — 6.' }
      ],
      notes: ['`WEEKDAY(d,2)>5` — признак выходного.'],
      related: ['weeknum', 'networkdays', 'date'], keywords: ['день недели', 'выходной'], engine: true
    },
    {
      id: 'weeknum', kind: 'function', name: 'WEEKNUM', names: { ru: 'НОМНЕДЕЛИ' }, title: 'WEEKNUM',
      summary: 'Возвращает номер недели в году.',
      syntax: 'WEEKNUM(serial_number, [return_type])',
      args: [{ name: 'serial_number', desc: 'Дата.' }, { name: 'return_type', desc: 'С какого дня начинается неделя: `1` (по умолчанию, вс) или `2` (пн).' }],
      returns: 'Целое число 1–54.',
      description: 'Неделя 1 — та, где есть 1 января. Это **не** ISO-неделя (для неё — `ISOWEEKNUM`).',
      examples: [
        { formula: '=WEEKNUM(A1)', sheet: [[45731]], result: '11', explain: '15.03.2025 — 11-я неделя по системе 1.' }
      ],
      notes: ['Номера недель на стыке годов могут отличаться от ISO.'],
      related: ['weekday', 'date'], keywords: ['номер недели'], engine: true
    },
    {
      id: 'networkdays', kind: 'function', name: 'NETWORKDAYS', names: { ru: 'ЧИСТРАБДНИ' }, title: 'NETWORKDAYS',
      summary: 'Считает рабочие дни между датами (сб и вс — выходные).',
      syntax: 'NETWORKDAYS(start_date, end_date, [holidays])',
      args: [{ name: 'start_date', desc: 'Начальная дата (включается).' }, { name: 'end_date', desc: 'Конечная дата (включается).' }, { name: 'holidays', desc: 'Необязательно: диапазон дат-праздников.' }],
      returns: 'Целое число.',
      description: 'Обе границы входят в подсчёт. Выходные — всегда сб и вс; другие недели — `NETWORKDAYS.INTL`.',
      examples: [
        { formula: '=NETWORKDAYS(A1,A2)', sheet: [[45726], [45730]], result: '5', explain: 'Пн 10.03 – пт 14.03.2025: пять рабочих дней.' },
        { formula: '=NETWORKDAYS(A1,A2,A3)', sheet: [[45726], [45730], [45728]], result: '4', explain: 'Среда 12.03 — праздник.' }
      ],
      notes: ['Если `start_date` позже `end_date`, результат отрицательный.'],
      related: ['networkdays.intl', 'workday', 'days'], keywords: ['рабочие дни'], engine: true
    },
    {
      id: 'networkdays.intl', kind: 'function', name: 'NETWORKDAYS.INTL', names: { ru: 'ЧИСТРАБДНИ.МЕЖД' }, title: 'NETWORKDAYS.INTL',
      summary: 'Считает рабочие дни с настраиваемыми выходными.',
      syntax: 'NETWORKDAYS.INTL(start_date, end_date, [weekend], [holidays])',
      args: [{ name: 'start_date', desc: 'Начальная дата.' }, { name: 'end_date', desc: 'Конечная дата.' }, { name: 'weekend', desc: 'Код выходных (`1` — сб+вс, `2` — вс+пн, `11` — только вс …) или строка из 7 символов `"0000011"` (пн…вс, `1` — выходной).' }, { name: 'holidays', desc: 'Необязательно: праздники.' }],
      returns: 'Целое число.',
      description: 'Как `NETWORKDAYS`, но выходные задаются. Строка `"0000011"` — классические сб и вс.',
      examples: [
        { formula: '=NETWORKDAYS.INTL(A1,A2,11)', sheet: [[45726], [45732]], result: '6', explain: 'Пн 10.03 – вс 16.03; выходной только воскресенье → 6 рабочих дней.' },
        { formula: '=NETWORKDAYS.INTL(A1,A2,"0000011")', sheet: [[45726], [45732]], result: '5', explain: 'Строка: сб и вс выходные.' }
      ],
      related: ['networkdays', 'workday'], keywords: ['выходные', 'график работы'], engine: true
    },
    {
      id: 'workday', kind: 'function', name: 'WORKDAY', names: { ru: 'РАБДЕНЬ' }, title: 'WORKDAY',
      summary: 'Сдвигает дату на заданное число рабочих дней.',
      syntax: 'WORKDAY(start_date, days, [holidays])',
      args: [{ name: 'start_date', desc: 'Исходная дата.' }, { name: 'days', desc: 'Сколько рабочих дней прибавить (отрицательное — назад).' }, { name: 'holidays', desc: 'Необязательно: праздники.' }],
      returns: 'Серийный номер даты.',
      description: 'Выходные — сб и вс. Сама `start_date` не считается.',
      examples: [
        { formula: '=WORKDAY(A1,1)', sheet: [[45730]], result: '45733', explain: 'Пятница 14.03 + 1 рабочий день → понедельник 17.03.' }
      ],
      related: ['networkdays', 'edate'], keywords: ['срок', 'плюс рабочих дней'], engine: true
    },
    {
      id: 'datedif', kind: 'function', name: 'DATEDIF', names: { ru: 'РАЗНДАТ' }, title: 'DATEDIF',
      summary: 'Считает полные годы, месяцы или дни между датами.',
      syntax: 'DATEDIF(start_date, end_date, unit)',
      args: [{ name: 'start_date', desc: 'Начальная дата.' }, { name: 'end_date', desc: 'Конечная дата (не раньше начальной).' }, { name: 'unit', desc: '`"Y"` — полные годы, `"M"` — полные месяцы, `"D"` — дни, `"MD"`, `"YM"`, `"YD"` — остатки.' }],
      returns: 'Целое число.',
      description: 'Классическая «скрытая» функция: в мастере вставки её нет, но работает. Удобна для возраста и стажа.',
      examples: [
        { formula: '=DATEDIF(A1,A2,"Y")', sheet: [[40000], [45731]], result: '15', explain: 'Полных лет между датами.' },
        { formula: '=DATEDIF(A1,A2,"M")', sheet: [[45688], [45747]], result: '2', explain: 'От 31.01 до 31.03.2025 — два полных месяца.' }
      ],
      notes: ['Если `start_date` позже `end_date`, результат — `#NUM!`.', 'Варианты `"MD"` и др. в Excel известны своими неточностями — используйте с осторожностью.'],
      related: ['days', 'edate', 'today'], keywords: ['возраст', 'стаж', 'разница в годах'], engine: true, verify: true
    }
  ]
});
