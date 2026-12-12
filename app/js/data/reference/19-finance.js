/* Справочник «Финансы и анализ „что если“» (этап 12): 16 функций и 4 возможности. id статей не менять.
   Значения в примерах — из документации Microsoft, округлены функцией ROUND, как в документации. */
App.reference.category({
  id: 'finance',
  title: 'Финансы и анализ «что если»',
  order: 29,
  description: 'Кредиты и вклады (PMT, FV, PV, NPER, RATE), проекты (NPV, IRR, XNPV, XIRR, MIRR), ставки (EFFECT, NOMINAL) и инструменты Goal Seek, Data Table, Scenario Manager, Solver.',
  entries: [
    {
      id: 'pmt', kind: 'function', name: 'PMT', names: { ru: 'ПЛТ' }, title: 'Платёж по аннуитету', category: 'Financial', since: 'Все версии',
      summary: 'Размер регулярного платежа по кредиту при постоянной ставке и равных платежах.',
      syntax: 'PMT(rate, nper, pv, [fv], [type])',
      args: [
        { name: 'rate', desc: 'Ставка за период (годовую делите на число периодов в году).' },
        { name: 'nper', desc: 'Число периодов платежей.' },
        { name: 'pv', desc: 'Текущая сумма (размер кредита).' },
        { name: 'fv', desc: 'Остаток после последнего платежа; по умолчанию 0.' },
        { name: 'type', desc: '0 — платёж в конце периода (по умолчанию), 1 — в начале.' }
      ],
      returns: 'Число — платёж за период; для кредита отрицательный (деньги уходят).',
      description: 'Платёж включает проценты и основной долг и не меняется за весь срок. Ставка и срок должны быть в одинаковых периодах: для ежемесячных платежей — `rate/12` и срок в месяцах. Чтобы получить положительное число, поставьте минус: `=-PMT(…)`.',
      examples: [
        { formula: '=ROUND(PMT(8%/12,10,10000),2)', sheet: [], result: '-1037.03', explain: 'Кредит 10 000 на 10 месяцев при 8% годовых: платёж отрицательный.' },
        { formula: '=ROUND(PMT(8%/12,10,10000,0,1),2)', sheet: [], result: '-1030.16', explain: 'Платёж в начале периода (`type` 1) чуть меньше.' }
      ],
      notes: ['Ставка 0 — платёж `-(pv+fv)/nper`.', 'Сумма кредита и платёж должны иметь разные знаки.', 'Платёж = `IPMT + PPMT`.'],
      related: ['ipmt', 'ppmt', 'nper', 'rate', 'pv'],
      keywords: ['pmt', 'плт', 'платёж', 'кредит', 'аннуитет', 'ипотека'], engine: true, verify: false
    },
    {
      id: 'ipmt', kind: 'function', name: 'IPMT', names: { ru: 'ПРПЛТ' }, title: 'Проценты в платеже', category: 'Financial', since: 'Все версии',
      summary: 'Часть платежа за заданный период, которая идёт на проценты.',
      syntax: 'IPMT(rate, per, nper, pv, [fv], [type])',
      args: [
        { name: 'rate', desc: 'Ставка за период.' },
        { name: 'per', desc: 'Номер периода, от 1 до `nper`.' },
        { name: 'nper', desc: 'Общее число периодов.' },
        { name: 'pv', desc: 'Текущая сумма.' },
        { name: 'fv', desc: 'Остаток после последнего платежа; по умолчанию 0.' },
        { name: 'type', desc: '0 — конец периода, 1 — начало.' }
      ],
      returns: 'Число — процентная часть платежа (для кредита отрицательная).',
      description: 'Процентная доля платежа убывает от периода к периоду, потому что долг уменьшается. `per` вне диапазона 1…`nper` даёт `#NUM!`.',
      examples: [
        { formula: '=ROUND(IPMT(10%/12,1,36,8000),2)', sheet: [], result: '-66.67', explain: 'Проценты в первом месячном платеже по кредиту 8000 на 3 года.' },
        { formula: '=ROUND(IPMT(10%,3,3,8000),2)', sheet: [], result: '-292.45', explain: 'Проценты в последнем (третьем) годовом платеже.' }
      ],
      notes: ['В первом периоде при `type` 1 проценты равны 0.'],
      related: ['ppmt', 'pmt', 'cumipmt'],
      keywords: ['ipmt', 'прплт', 'проценты', 'график платежей'], engine: true, verify: false
    },
    {
      id: 'ppmt', kind: 'function', name: 'PPMT', names: { ru: 'ОСПЛТ' }, title: 'Основной долг в платеже', category: 'Financial', since: 'Все версии',
      summary: 'Часть платежа за период, которая погашает основной долг.',
      syntax: 'PPMT(rate, per, nper, pv, [fv], [type])',
      args: [
        { name: 'rate', desc: 'Ставка за период.' },
        { name: 'per', desc: 'Номер периода, от 1 до `nper`.' },
        { name: 'nper', desc: 'Общее число периодов.' },
        { name: 'pv', desc: 'Текущая сумма.' },
        { name: 'fv', desc: 'Остаток после последнего платежа; по умолчанию 0.' },
        { name: 'type', desc: '0 — конец периода, 1 — начало.' }
      ],
      returns: 'Число — часть платежа на погашение долга (для кредита отрицательная).',
      description: 'К концу срока доля основного долга растёт. `PPMT + IPMT = PMT` для любого периода.',
      examples: [
        { formula: '=ROUND(PPMT(10%/12,1,24,2000),2)', sheet: [], result: '-75.62', explain: 'Основной долг в первом месяце кредита 2000 на 2 года.' },
        { formula: '=ROUND(PPMT(8%,10,10,200000),2)', sheet: [], result: '-27598.05', explain: 'Основной долг в последнем годовом платеже.' }
      ],
      notes: ['`per` вне 1…`nper` — `#NUM!`.'],
      related: ['ipmt', 'pmt', 'cumprinc'],
      keywords: ['ppmt', 'осплт', 'основной долг', 'погашение'], engine: true, verify: false
    },
    {
      id: 'fv', kind: 'function', name: 'FV', names: { ru: 'БС' }, title: 'Будущая стоимость', category: 'Financial', since: 'Все версии',
      summary: 'Сумма на счёте в конце срока при регулярных платежах и постоянной ставке.',
      syntax: 'FV(rate, nper, pmt, [pv], [type])',
      args: [
        { name: 'rate', desc: 'Ставка за период.' },
        { name: 'nper', desc: 'Число периодов.' },
        { name: 'pmt', desc: 'Платёж за период (вклад — отрицательный).' },
        { name: 'pv', desc: 'Начальная сумма; по умолчанию 0.' },
        { name: 'type', desc: '0 — конец периода, 1 — начало.' }
      ],
      returns: 'Число — будущая стоимость (приход — положительный).',
      description: 'Деньги, которые вы вносите, записывают отрицательными, итог получаете положительным. Ставка 0 — простая сумма `-(pv+pmt*nper)`.',
      examples: [
        { formula: '=ROUND(FV(6%/12,10,-200,-500,1),2)', sheet: [], result: '2581.4', explain: 'Начальный взнос 500 и по 200 в начале каждого из 10 месяцев при 6% годовых.' }
      ],
      notes: ['Знаки вкладов и результата противоположны.'],
      related: ['pv', 'pmt', 'nper'],
      keywords: ['fv', 'бс', 'будущая стоимость', 'вклад', 'накопления'], engine: true, verify: false
    },
    {
      id: 'pv', kind: 'function', name: 'PV', names: { ru: 'ПС' }, title: 'Текущая стоимость', category: 'Financial', since: 'Все версии',
      summary: 'Сколько сейчас стоит ряд будущих платежей при постоянной ставке.',
      syntax: 'PV(rate, nper, pmt, [fv], [type])',
      args: [
        { name: 'rate', desc: 'Ставка за период.' },
        { name: 'nper', desc: 'Число периодов.' },
        { name: 'pmt', desc: 'Платёж за период.' },
        { name: 'fv', desc: 'Остаток в конце срока; по умолчанию 0.' },
        { name: 'type', desc: '0 — конец периода, 1 — начало.' }
      ],
      returns: 'Число — текущая стоимость (то, что нужно заплатить сейчас, отрицательно).',
      description: 'Обратна `FV`: сколько нужно вложить сейчас, чтобы получать платежи. Аннуитет в 500 в месяц на 20 лет при 8% «стоит» около 59 777.',
      examples: [
        { formula: '=ROUND(PV(8%/12,12*20,500,,0),2)', sheet: [], result: '-59777.15', explain: 'Цена аннуитета 500 в месяц на 20 лет: нужно вложить 59 777,15 (знак минус — отток).' }
      ],
      notes: ['Пропущенный аргумент (`,,`) считается нулём.'],
      related: ['fv', 'npv', 'pmt'],
      keywords: ['pv', 'пс', 'текущая стоимость', 'приведённая стоимость', 'дисконтирование'], engine: true, verify: false
    },
    {
      id: 'nper', kind: 'function', name: 'NPER', names: { ru: 'КПЕР' }, title: 'Число периодов', category: 'Financial', since: 'Все версии',
      summary: 'За сколько периодов накопится или погасится сумма при постоянных платежах.',
      syntax: 'NPER(rate, pmt, pv, [fv], [type])',
      args: [
        { name: 'rate', desc: 'Ставка за период.' },
        { name: 'pmt', desc: 'Платёж за период.' },
        { name: 'pv', desc: 'Текущая сумма.' },
        { name: 'fv', desc: 'Желаемый остаток; по умолчанию 0.' },
        { name: 'type', desc: '0 — конец периода, 1 — начало.' }
      ],
      returns: 'Число периодов (может быть дробным).',
      description: 'Возвращает дробное число — округлите вверх, если нужны целые платежи. Если платеж слишком мал и не покрывает проценты, будет `#NUM!`.',
      examples: [
        { formula: '=ROUND(NPER(12%/12,-100,-1000,10000,1),2)', sheet: [], result: '59.67', explain: 'Платежи в начале периода, цель — 10 000.' },
        { formula: '=ROUND(NPER(12%/12,-100,-1000,10000),2)', sheet: [], result: '60.08', explain: 'Платежи в конце периода: чуть дольше.' }
      ],
      notes: ['Ставка 0 — `-(pv+fv)/pmt`.'],
      related: ['rate', 'pmt', 'fv'],
      keywords: ['nper', 'кпер', 'срок', 'число периодов'], engine: true, verify: false
    },
    {
      id: 'rate', kind: 'function', name: 'RATE', names: { ru: 'СТАВКА' }, title: 'Ставка за период', category: 'Financial', since: 'Все версии',
      summary: 'Ставка за один период аннуитета; считается итерациями.',
      syntax: 'RATE(nper, pmt, pv, [fv], [type], [guess])',
      args: [
        { name: 'nper', desc: 'Число периодов.' },
        { name: 'pmt', desc: 'Платёж за период.' },
        { name: 'pv', desc: 'Текущая сумма.' },
        { name: 'fv', desc: 'Остаток в конце; по умолчанию 0.' },
        { name: 'type', desc: '0 — конец периода, 1 — начало.' },
        { name: 'guess', desc: 'Догадка о ставке; по умолчанию 10%.' }
      ],
      returns: 'Ставка за период (для годовой умножьте на число периодов).',
      description: 'Ищется методом итераций (до 20 шагов, точность 0,00001%). Не сошлось — `#NUM!`: попробуйте другое значение `guess`.',
      examples: [
        { formula: '=ROUND(RATE(4*12,-200,8000),4)', sheet: [], result: '0.0077', explain: 'Ставка в месяц по займу 8000, платёж 200, срок 4 года.' },
        { formula: '=ROUND(RATE(4*12,-200,8000)*12,4)', sheet: [], result: '0.0924', explain: 'Годовая ставка — около 9,24%.' }
      ],
      notes: ['Результат — ставка периода, а не года.'],
      related: ['nper', 'pmt', 'irr'],
      keywords: ['rate', 'ставка', 'процентная ставка', 'кредит'], engine: true, verify: false
    },
    {
      id: 'npv', kind: 'function', name: 'NPV', names: { ru: 'ЧПС' }, title: 'Чистая приведённая стоимость', category: 'Financial', since: 'Все версии',
      summary: 'Приводит ряд будущих потоков к сегодняшнему дню по ставке дисконтирования.',
      syntax: 'NPV(rate, value1, [value2], …)',
      args: [
        { name: 'rate', desc: 'Ставка дисконтирования за период.' },
        { name: 'value1, value2, …', desc: 'Потоки по периодам 1…n; пустые ячейки и текст в ссылках пропускаются.' }
      ],
      returns: 'Число — приведённая стоимость.',
      description: 'Все потоки дисконтируются начиная **с первого периода**. Вложение «в момент 0» не включайте в аргументы — прибавьте его отдельно.',
      examples: [
        { formula: '=ROUND(NPV(10%,-10000,3000,4200,6800),2)', sheet: [], result: '1188.44', explain: 'Первый поток уже дисконтируется на один период.' },
        { formula: '=ROUND(NPV(8%,A1:A5)-40000,2)', sheet: [[8000], [9200], [10000], [12000], [14500]], result: '1922.06', explain: 'Начальное вложение 40 000 вычитаем вне функции.' }
      ],
      notes: ['Частая ошибка: включить вложение момента 0 в аргументы.'],
      related: ['irr', 'xnpv', 'pv'],
      keywords: ['npv', 'чпс', 'приведённая стоимость', 'дисконтирование', 'проект'], engine: true, verify: false
    },
    {
      id: 'irr', kind: 'function', name: 'IRR', names: { ru: 'ВСД' }, title: 'Внутренняя ставка доходности', category: 'Financial', since: 'Все версии',
      summary: 'Ставка, при которой NPV ряда потоков равен нулю.',
      syntax: 'IRR(values, [guess])',
      args: [
        { name: 'values', desc: 'Потоки по равным периодам; должны быть и отрицательные, и положительные.' },
        { name: 'guess', desc: 'Догадка; по умолчанию 10%.' }
      ],
      returns: 'Число — доходность за период.',
      description: 'Ищется итерациями; если не сошлось за 20 шагов или нет смены знака — `#NUM!`. Пустые и текст в диапазоне пропускаются.',
      examples: [
        { formula: '=ROUND(IRR(A1:A6),4)', sheet: [[-70000], [12000], [15000], [18000], [21000], [26000]], result: '0.0866', explain: 'Шесть потоков (5 лет после вложения): около 8,66%.' },
        { formula: '=ROUND(IRR(A1:A5),4)', sheet: [[-70000], [12000], [15000], [18000], [21000]], result: '-0.0212', explain: 'Через четыре года проект ещё не окупился.' },
        { formula: '=ROUND(IRR(A1:A3,-10%),4)', sheet: [[-70000], [12000], [15000]], result: '-0.4435', explain: 'Догадка -10% помогает найти отрицательный корень.' }
      ],
      notes: ['Нужны равные периоды; для разных интервалов — `XIRR`.'],
      related: ['npv', 'xirr', 'mirr', 'rate'],
      keywords: ['irr', 'всд', 'доходность', 'внутренняя норма'], engine: true, verify: false
    },
    {
      id: 'xnpv', kind: 'function', name: 'XNPV', names: { ru: 'ЧИСТНЗ' }, title: 'NPV по датам', category: 'Financial', since: 'Все версии',
      summary: 'Приведённая стоимость потоков с произвольными датами.',
      syntax: 'XNPV(rate, values, dates)',
      args: [
        { name: 'rate', desc: 'Годовая ставка дисконтирования.' },
        { name: 'values', desc: 'Потоки; первое значение — в момент первой даты и не дисконтируется.' },
        { name: 'dates', desc: 'Даты платежей; первая — начало, остальные не раньше неё.' }
      ],
      returns: 'Число — приведённая стоимость на первую дату.',
      description: 'Для платежей, не равноотстоящих во времени. Дисконтирование по фактическим дням `/365`. Даты — настоящие даты (числа), текст даст `#VALUE!`; дата раньше первой — `#NUM!`.',
      examples: [
        { formula: '=ROUND(XNPV(0.09,A1:A5,B1:B5),2)', sheet: [[-10000, 39448], [2750, 39508], [4250, 39751], [3250, 39859], [2750, 39904]], result: '2086.65', explain: 'Даты 1.01.2008, 1.03.2008, 30.10.2008, 15.02.2009, 1.04.2009.' }
      ],
      notes: ['Не путать с `NPV`: у `XNPV` первое значение не дисконтируется.'],
      related: ['npv', 'xirr'],
      keywords: ['xnpv', 'чистнз', 'даты', 'дисконтирование'], engine: true, verify: false
    },
    {
      id: 'xirr', kind: 'function', name: 'XIRR', names: { ru: 'ЧИСТВНДОХ' }, title: 'IRR по датам', category: 'Financial', since: 'Все версии',
      summary: 'Годовая внутренняя доходность потоков с произвольными датами.',
      syntax: 'XIRR(values, dates, [guess])',
      args: [
        { name: 'values', desc: 'Потоки; хотя бы один положительный и один отрицательный.' },
        { name: 'dates', desc: 'Даты платежей; первая — начало.' },
        { name: 'guess', desc: 'Догадка; по умолчанию 10%.' }
      ],
      returns: 'Число — годовая доходность.',
      description: 'Ставка, при которой `XNPV` равен нулю. Не сошлось — `#NUM!`.',
      examples: [
        { formula: '=ROUND(XIRR(A1:A5,B1:B5),4)', sheet: [[-10000, 39448], [2750, 39508], [4250, 39751], [3250, 39859], [2750, 39904]], result: '0.3734', explain: 'Те же даты, что у `XNPV`: около 37,34% годовых.' }
      ],
      notes: ['Даты — числа или настоящие даты, не текст.'],
      related: ['xnpv', 'irr', 'mirr'],
      keywords: ['xirr', 'чиствндох', 'доходность по датам'], engine: true, verify: false
    },
    {
      id: 'mirr', kind: 'function', name: 'MIRR', names: { ru: 'МВСД' }, title: 'Модифицированная доходность', category: 'Financial', since: 'Все версии',
      summary: 'Доходность с отдельными ставками финансирования и реинвестирования.',
      syntax: 'MIRR(values, finance_rate, reinvest_rate)',
      args: [
        { name: 'values', desc: 'Потоки; нужны и отрицательные, и положительные.' },
        { name: 'finance_rate', desc: 'Ставка по вложениям (оттокам).' },
        { name: 'reinvest_rate', desc: 'Ставка реинвестирования поступлений.' }
      ],
      returns: 'Число — доходность за период.',
      description: 'Реалистичнее `IRR`: поступления считаются перевложенными по `reinvest_rate`, а отток дисконтируется по `finance_rate`. Нет смены знака — `#DIV/0!`.',
      examples: [
        { formula: '=ROUND(MIRR(A1:A6,10%,12%),4)', sheet: [[-120000], [39000], [30000], [21000], [37000], [46000]], result: '0.1261', explain: 'Проект на 5 лет: около 12,61%.' },
        { formula: '=ROUND(MIRR(A1:A4,10%,12%),4)', sheet: [[-120000], [39000], [30000], [21000]], result: '-0.048', explain: 'Через три года проект убыточен.' }
      ],
      notes: ['Результат зависит от двух ставок, а не одной.'],
      related: ['irr', 'xirr', 'npv'],
      keywords: ['mirr', 'мвсд', 'реинвестирование', 'доходность'], engine: true, verify: false
    },
    {
      id: 'effect', kind: 'function', name: 'EFFECT', names: { ru: 'ЭФФЕКТ' }, title: 'Эффективная годовая ставка', category: 'Financial', since: 'Все версии',
      summary: 'Эффективная ставка по номинальной годовой и числу начислений в году.',
      syntax: 'EFFECT(nominal_rate, npery)',
      args: [
        { name: 'nominal_rate', desc: 'Номинальная годовая ставка.' },
        { name: 'npery', desc: 'Число начислений в году (целое, не меньше 1).' }
      ],
      returns: 'Число — эффективная ставка `(1+r/n)^n − 1`.',
      description: '`npery` отбрасывается до целого. `nominal_rate` ≤ 0 или `npery` < 1 — `#NUM!`.',
      examples: [
        { formula: '=ROUND(EFFECT(5.25%,4),6)', sheet: [], result: '0.053543', explain: '5,25% с ежеквартальным начислением ≈ 5,3543% в год.' }
      ],
      notes: ['Обратная функция — `NOMINAL`.'],
      related: ['nominal', 'rate'],
      keywords: ['effect', 'эффект', 'эффективная ставка', 'капитализация'], engine: true, verify: false
    },
    {
      id: 'nominal', kind: 'function', name: 'NOMINAL', names: { ru: 'НОМИНАЛ' }, title: 'Номинальная годовая ставка', category: 'Financial', since: 'Все версии',
      summary: 'Номинальная ставка по эффективной и числу начислений в году.',
      syntax: 'NOMINAL(effect_rate, npery)',
      args: [
        { name: 'effect_rate', desc: 'Эффективная годовая ставка.' },
        { name: 'npery', desc: 'Число начислений в году (не меньше 1).' }
      ],
      returns: 'Число — номинальная ставка.',
      description: 'Обратна `EFFECT`. `effect_rate` ≤ 0 или `npery` < 1 — `#NUM!`.',
      examples: [
        { formula: '=ROUND(NOMINAL(0.053543,4),4)', sheet: [], result: '0.0525', explain: 'Обратно к 5,25%.' }
      ],
      notes: [],
      related: ['effect', 'rate'],
      keywords: ['nominal', 'номинал', 'номинальная ставка'], engine: true, verify: false
    },
    {
      id: 'cumipmt', kind: 'function', name: 'CUMIPMT', names: { ru: 'ОБЩПЛАТ' }, title: 'Сумма процентов за период', category: 'Financial', since: 'Все версии',
      summary: 'Накопленные проценты по кредиту между двумя периодами.',
      syntax: 'CUMIPMT(rate, nper, pv, start_period, end_period, type)',
      args: [
        { name: 'rate', desc: 'Ставка за период.' },
        { name: 'nper', desc: 'Общее число периодов.' },
        { name: 'pv', desc: 'Текущая сумма (положительная).' },
        { name: 'start_period', desc: 'Первый период суммы (от 1).' },
        { name: 'end_period', desc: 'Последний период суммы.' },
        { name: 'type', desc: '0 — конец периода, 1 — начало (обязательный).' }
      ],
      returns: 'Число — сумма процентов (отрицательная).',
      description: 'Все аргументы обязательны. Неверные периоды, `rate` ≤ 0, `pv` ≤ 0 или `type` не 0/1 — `#NUM!`.',
      examples: [
        { formula: '=ROUND(CUMIPMT(9%/12,30*12,125000,13,24,0),2)', sheet: [], result: '-11135.23', explain: 'Проценты за второй год ипотеки 125 000 на 30 лет.' },
        { formula: '=ROUND(CUMIPMT(9%/12,30*12,125000,1,1,0),2)', sheet: [], result: '-937.5', explain: 'Проценты первого месяца.' }
      ],
      notes: ['`pv` должен быть положительным.'],
      related: ['cumprinc', 'ipmt', 'pmt'],
      keywords: ['cumipmt', 'общплат', 'накопленные проценты'], engine: true, verify: false
    },
    {
      id: 'cumprinc', kind: 'function', name: 'CUMPRINC', names: { ru: 'ОБЩДОХОД' }, title: 'Сумма основного долга за период', category: 'Financial', since: 'Все версии',
      summary: 'Накопленное погашение основного долга между двумя периодами.',
      syntax: 'CUMPRINC(rate, nper, pv, start_period, end_period, type)',
      args: [
        { name: 'rate', desc: 'Ставка за период.' },
        { name: 'nper', desc: 'Общее число периодов.' },
        { name: 'pv', desc: 'Текущая сумма (положительная).' },
        { name: 'start_period', desc: 'Первый период суммы (от 1).' },
        { name: 'end_period', desc: 'Последний период суммы.' },
        { name: 'type', desc: '0 — конец периода, 1 — начало (обязательный).' }
      ],
      returns: 'Число — погашенный долг (отрицательное).',
      description: 'Все аргументы обязательны; ограничения те же, что у `CUMIPMT`.',
      examples: [
        { formula: '=ROUND(CUMPRINC(9%/12,30*12,125000,13,24,0),2)', sheet: [], result: '-934.11', explain: 'Погашено основного долга за второй год.' },
        { formula: '=ROUND(CUMPRINC(9%/12,30*12,125000,1,1,0),2)', sheet: [], result: '-68.28', explain: 'Основной долг первого платежа.' }
      ],
      notes: ['`CUMIPMT + CUMPRINC` за период = сумма платежей.'],
      related: ['cumipmt', 'ppmt', 'pmt'],
      keywords: ['cumprinc', 'общдоход', 'накопленный долг'], engine: true, verify: false
    },
    {
      id: 'wi-goal-seek', kind: 'feature', name: 'Goal Seek', title: 'Подбор параметра (Goal Seek)',
      summary: 'Подбирает значение одной входной ячейки, чтобы формула дала заданное число.',
      description: 'Нажмите {{Data > What-If Analysis > Goal Seek}}. В {{Set cell}} — ячейка с формулой, в {{To value}} — цель, в {{By changing cell}} — входная ячейка с числом (не формулой). {{OK}} подставляет найденное значение. Результат приближённый, статичный: при смене данных подбор повторяют.',
      notes: ['Целевая ячейка должна зависеть от изменяемой.', 'Для ставки и срока кредита проще `RATE` и `NPER`.', 'Подбирает одну ячейку; для нескольких — Solver.'],
      related: ['wi-solver', 'wi-data-table', 'rate'],
      keywords: ['goal seek', 'подбор параметра', 'what-if', 'обратная задача'],
      mac: 'Data > What-If Analysis > Goal Seek (путь проверить)', win: 'Data > What-If Analysis > Goal Seek', engine: false, uiCheck: true
    },
    {
      id: 'wi-data-table', kind: 'feature', name: 'Data Table', title: 'Таблица данных (Data Table)',
      summary: 'Считает формулу для набора значений одного или двух входов; результат — таблица чувствительности.',
      description: 'Выделите диапазон со значениями и формулой и нажмите {{Data > What-If Analysis > Data Table}}. {{Row input cell}} — для значений в строке, {{Column input cell}} — для значений в столбце. Внутри создаётся формула массива `{=TABLE(row, column)}`, вручную её не введёшь. Для больших таблиц включите {{Formulas > Calculation Options > Automatic Except for Data Tables}}.',
      notes: ['Входные ячейки — на том же листе.', 'Отдельную ячейку внутри таблицы изменить нельзя.', 'Формула движка не поддерживает `TABLE()`: упражнения — только в настоящем Excel.'],
      related: ['wi-goal-seek', 'wi-scenario-manager', 'pmt'],
      keywords: ['data table', 'таблица данных', 'таблица подстановки', 'table', 'what-if'],
      mac: 'Data > What-If Analysis > Data Table (путь проверить)', win: 'Data > What-If Analysis > Data Table', engine: false, uiCheck: true
    },
    {
      id: 'wi-scenario-manager', kind: 'feature', name: 'Scenario Manager', title: 'Диспетчер сценариев (Scenario Manager)',
      summary: 'Хранит именованные наборы входных значений и строит сводку по сценариям.',
      description: 'Нажмите {{Data > What-If Analysis > Scenario Manager}} → {{Add}}: {{Scenario name}}, {{Changing cells}}, значения. {{Show}} подставляет сценарий в лист. {{Summary}} создаёт отчёт ({{Scenario summary}} или {{Scenario PivotTable report}}) по ячейкам из {{Result cells}}. До 32 изменяемых ячеек на сценарий.',
      notes: ['Сводка не обновляется автоматически.', 'Изменяемые ячейки не должны быть формулами.', 'Для множества вариантов лучше таблица параметров и `XLOOKUP`.'],
      related: ['wi-data-table', 'wi-goal-seek', 'wi-solver'],
      keywords: ['scenario manager', 'сценарии', 'диспетчер сценариев', 'what-if', 'summary'],
      mac: 'Data > What-If Analysis > Scenario Manager (путь проверить)', win: 'Data > What-If Analysis > Scenario Manager', engine: false, uiCheck: true
    },
    {
      id: 'wi-solver', kind: 'feature', name: 'Solver', title: 'Поиск решения (Solver)',
      summary: 'Надстройка для оптимизации: максимум, минимум или значение цели при ограничениях.',
      description: 'Подключение: Windows — {{File > Options > Add-ins}} → {{Excel Add-ins}} → {{Go}} → {{Solver Add-in}}; Mac — {{Tools > Excel Add-ins}} → {{Solver Add-in}}. Затем {{Data > Solver}}: {{Set Objective}}, {{Max}} / {{Min}} / {{Value Of}}, {{By Changing Variable Cells}}, {{Subject to the Constraints}}. Методы: {{GRG Nonlinear}}, {{Simplex LP}}, {{Evolutionary}}. {{Solve}} выполняет подбор.',
      notes: ['Линейные задачи — Simplex LP; нелинейные гладкие — GRG; с разрывами — Evolutionary.', 'Не забудьте про неотрицательность и целочисленность.', 'Результат зависит от начальных значений (локальный поиск).'],
      related: ['wi-goal-seek', 'wi-scenario-manager'],
      keywords: ['solver', 'поиск решения', 'оптимизация', 'ограничения', 'надстройка', 'simplex'],
      mac: 'Tools > Excel Add-ins → Solver Add-in; затем Data > Solver (проверить)', win: 'File > Options > Add-ins > Excel Add-ins > Solver Add-in; затем Data > Solver', engine: false, uiCheck: true
    }
  ]
});
