/* Задания модуля 15 «Модель данных и Power Pivot» (этап 13). id не переименовывать.
   excel — по shop.xlsx (Sales–Products–Customers): на Windows через модель данных, на Mac / без модели — через XLOOKUP-столбцы;
   эталон — SUMPRODUCT + XLOOKUP. formula — «мосты» в мини-листе (DAX в движке не считается). */
(function () {
  const base = { kind: 'formula', autoVariant: false, requireFormula: true, allow: null, forbid: [], module: 15 };
  const ex = { kind: 'excel', workbook: 'shop', module: 15, uiCheck: true };
  const way = ' Windows: модель данных (таблицы `Sales`, `Products`, `Customers`, связи по `ProductID` и `CustomerID`); Mac или без модели: столбцы с `XLOOKUP` на листе `Sales`.';

  App.tasks.addAll([
    Object.assign({}, ex, {
      id: 'm15-t01', title: 'Сводная по модели: продажи кофе', level: 2, lesson: 'l15-pivot-from-model',
      prompt: 'Откройте `datasets/shop.xlsx`. Свяжите `Sales[ProductID]` с `Products[ProductID]` и постройте сводную по модели: `Products[Category]` в {{Rows}}, сумма `Sales[Amount]` в {{Values}}.' + way + ' Чему равна сумма продаж категории `Coffee`? Округлите до 1 знака после запятой.',
      refFormula: '=SUMPRODUCT((XLOOKUP(Sales!E2:E201,Products!A2:A21,Products!C2:C21)="Coffee")*Sales!H2:H201)', tolerance: 0.06,
      hints: ['В `Sales` нет категории: её нужно получить из `Products` по коду товара.', 'Связь: `Sales[ProductID]` (много) → `Products[ProductID]` (один); категория — в {{Rows}}, сумма — в {{Values}}.', 'Проверка формулой: `=SUMPRODUCT((XLOOKUP(Sales!E2:E201, Products!A2:A21, Products!C2:C21)="Coffee") * Sales!H2:H201)`.'],
      explain: 'Сводка по модели складывает `Sales[Amount]` по `Products[Category]` через связь; формула делает то же вручную: `XLOOKUP` для каждого заказа подтягивает категорию, `SUMPRODUCT` суммирует заказы кофе. Сумма — `3476,9`. Если число иное, проверьте ключ связи и тип столбцов (код — текст в обеих таблицах).'
    }),
    Object.assign({}, ex, {
      id: 'm15-t02', title: 'Связь с клиентами: опт', level: 2, lesson: 'l15-relationships',
      prompt: 'Свяжите `Sales[CustomerID]` с `Customers[CustomerID]` (в модели или `XLOOKUP`-столбцом).' + way + ' Какова сумма продаж (`Amount`) клиентам сегмента `Wholesale`? Округлите до 1 знака после запятой.',
      refFormula: '=SUMPRODUCT((XLOOKUP(Sales!D2:D201,Customers!A2:A51,Customers!E2:E51)="Wholesale")*Sales!H2:H201)', tolerance: 0.06,
      hints: ['Сегмент хранится в `Customers`, суммы — в `Sales`.', 'Сторона «один» — `Customers[CustomerID]` (уникален), сторона «много» — `Sales[CustomerID]`; сегмент — в {{Rows}}.', 'Проверка: `=SUMPRODUCT((XLOOKUP(Sales!D2:D201, Customers!A2:A51, Customers!E2:E51)="Wholesale") * Sales!H2:H201)`.'],
      explain: 'Фильтр идёт от `Customers` (измерение) к `Sales` (факты): выбираем сегмент — получаем его заказы. Сумма — `1898,6`. Такая же проверка формулой — первый способ убедиться, что связь настроена верно.'
    }),
    Object.assign({}, ex, {
      id: 'm15-t03', title: 'Две таблицы-измерения: чай для розницы', level: 3, lesson: 'l15-pivot-from-model',
      prompt: 'Постройте сводную по модели: `Products[Category]` в {{Rows}}, `Customers[Segment]` в {{Columns}}, сумма `Sales[Amount]` в {{Values}}.' + way + ' Какая сумма на пересечении категории `Tea` и сегмента `Retail`? Округлите до 1 знака после запятой.',
      refFormula: '=SUMPRODUCT((XLOOKUP(Sales!E2:E201,Products!A2:A21,Products!C2:C21)="Tea")*(XLOOKUP(Sales!D2:D201,Customers!A2:A51,Customers!E2:E51)="Retail")*Sales!H2:H201)', tolerance: 0.06,
      hints: ['Нужны обе связи: и с товарами, и с клиентами.', 'Для каждого заказа смотрим категорию товара **и** сегмент клиента; условия на заказ соединяются «и».', 'Проверка: `=SUMPRODUCT((XLOOKUP(… категория …)="Tea") * (XLOOKUP(… сегмент …)="Retail") * Sales!H2:H201)`.'],
      explain: 'Каждый заказ проверяется по двум измерениям; в сводной это строка `Tea` и столбец `Retail`. Сумма — `863,2`. Условия соединены умножением, как `AND` в `SUMIFS` с двумя критериями.'
    }),
    Object.assign({}, ex, {
      id: 'm15-t04', title: 'DISTINCTCOUNT: клиенты молочных товаров', level: 3, lesson: 'l15-dax-measures',
      prompt: 'Создайте меру `Customers` = `DISTINCTCOUNT(Sales[CustomerID])` и поставьте её в {{Values}} при `Products[Category]` в {{Rows}} (Windows). Без модели — формулой с `UNIQUE`, `FILTER` и `XLOOKUP`-категорией.' + ' Сколько **различных** клиентов купили товары категории `Dairy`? Ответ — целое число.',
      refFormula: '=ROWS(UNIQUE(FILTER(Sales!D2:D201,XLOOKUP(Sales!E2:E201,Products!A2:A21,Products!C2:C21)="Dairy")))', tolerance: 0.5,
      hints: ['Считаем клиентов, а не заказы: один клиент мог купить несколько раз.', 'Это `DISTINCTCOUNT` по `CustomerID`; в формулах листа — отбор по категории, затем `UNIQUE` и подсчёт строк.', '`=ROWS(UNIQUE(FILTER(Sales!D2:D201, ___)))`, где условие — категория из `XLOOKUP`.'],
      explain: 'Мера `DISTINCTCOUNT(Sales[CustomerID])` в строке `Dairy` считает клиентов в контексте фильтра `Category = Dairy`. Формула листа: `FILTER` оставляет клиентов заказов молочных товаров, `UNIQUE` убирает повторы, `ROWS` считает. Ответ — `27`. `COUNTROWS(Sales)` дал бы число заказов, а не клиентов.'
    }),
    Object.assign({}, base, {
      id: 'm15-t05', title: 'Вместо связи: столбец XLOOKUP', level: 1, lesson: 'l15-mac',
      prompt: 'В `A2:B7` — заказы (товар и сумма), в `E2:F5` — справочник товаров (`ProductID` и `Category`). Связей нет. В `C2` получите категорию товара из `A2`; если товара нет в справочнике — текст `Unknown`. Используйте {{XLOOKUP}}; формулу потом можно протянуть вниз (как `RELATED` в Power Pivot).',
      sheet: { cells: { A1: 'ProductID', B1: 'Amount', C1: 'Category', E1: 'ProductID', F1: 'Category', A2: 'P02', B2: 12, A3: 'P01', B3: 8, A4: 'P03', B4: 20, A5: 'P02', B5: 5, A6: 'P01', B6: 7, A7: 'P09', B7: 3, E2: 'P01', F2: 'Tea', E3: 'P02', F3: 'Coffee', E4: 'P03', F4: 'Sweets', E5: 'P04', F5: 'Dairy' }, rows: 9, cols: 6 },
      target: 'C2', solution: '=XLOOKUP(A2,E2:E5,F2:F5,"Unknown")',
      allow: ['XLOOKUP', 'VLOOKUP', 'INDEX', 'MATCH', 'IFERROR', 'IFNA'], require: [],
      variants: [{ A2: 'P09' }, { A2: 'P04' }, { F2: 'Herbal', A2: 'P01' }, { A2: '' }],
      hints: ['Нужно найти товар из `A2` в списке `E2:E5` и вернуть значение из `F2:F5`.', '`XLOOKUP(что_ищем, где_ищем, что_вернуть, если_не_найдено)`.', '`=XLOOKUP(A2, E2:E5, F2:F5, "___")`'],
      explain: '`=XLOOKUP(A2, E2:E5, F2:F5, "Unknown")` — по ключу берём категорию, а четвёртый аргумент закрывает «осиротевший» ключ. Это то, что связь модели делает неявно: «много» (заказы) ищет свою строку на стороне «один» (товары). Не забудьте, что ключ в справочнике должен быть уникальным.'
    }),
    Object.assign({}, base, {
      id: 'm15-t06', title: 'Мера Total Sales — это SUMIFS', level: 1, lesson: 'l15-dax-measures',
      prompt: 'В `A2:B9` — категория и сумма заказа, в `D2` — выбранная категория. В `F2` посчитайте сумму продаж выбранной категории — аналог меры `CALCULATE([Total Sales], Products[Category] = D2)`. Используйте {{SUMIFS}}.',
      sheet: { cells: { A1: 'Category', B1: 'Amount', D1: 'Chosen', A2: 'Tea', B2: 10, A3: 'Coffee', B3: 25.5, A4: 'Tea', B4: 7, A5: 'Dairy', B5: 4, A6: 'Coffee', B6: 12, A7: 'Sweets', B7: 9, A8: 'Tea', B8: 3.5, A9: 'Coffee', B9: '', D2: 'Coffee' }, rows: 11, cols: 6 },
      target: 'F2', solution: '=SUMIFS(B2:B9,A2:A9,D2)',
      allow: ['SUMIFS', 'SUMIF', 'SUMPRODUCT', 'SUM', 'IF'], require: [],
      variants: [{ D2: 'Tea' }, { D2: 'Soap' }, { B3: '' }, { A3: 'Tea', D2: 'Tea' }],
      hints: ['Это сумма с условием по категории.', '`SUMIFS(диапазон_суммы, диапазон_условия, условие)`.', '`=SUMIFS(B2:B9, A2:A9, ___)`'],
      explain: '`=SUMIFS(B2:B9, A2:A9, D2)`. Мера DAX `CALCULATE(SUM(Sales[Amount]), Products[Category] = …)` делает то же, но в модели категория лежит в другой таблице. Для категории, которой нет, получится `0`; пустая сумма в диапазоне не мешает.'
    }),
    Object.assign({}, base, {
      id: 'm15-t07', title: 'DIVIDE: доля категории без #DIV/0!', level: 2, lesson: 'l15-dax-measures',
      prompt: 'В `A2:B9` — категория и сумма заказа, в `D2` — выбранная категория. В `F2` посчитайте **долю** категории в общей сумме как число, округлённое до 4 знаков (`0.3333`). Если общая сумма равна `0`, результат — `0`, а не ошибка (аналог `DIVIDE(числитель, знаменатель, 0)`).',
      sheet: { cells: { A1: 'Category', B1: 'Amount', D1: 'Chosen', A2: 'Tea', B2: 10, A3: 'Coffee', B3: 25, A4: 'Tea', B4: 7, A5: 'Dairy', B5: 4, A6: 'Coffee', B6: 12, A7: 'Sweets', B7: 9, A8: 'Tea', B8: 3, A9: 'Coffee', B9: 30, D2: 'Coffee' }, rows: 11, cols: 6 },
      target: 'F2', solution: '=IF(SUM(B2:B9)=0,0,ROUND(SUMIFS(B2:B9,A2:A9,D2)/SUM(B2:B9),4))',
      allow: ['IF', 'IFERROR', 'ROUND', 'SUMIFS', 'SUMIF', 'SUM', 'SUMPRODUCT'], require: ['ROUND'],
      variants: [{ D2: 'Tea' }, { D2: 'Soap' }, { B2: 0, B3: 0, B4: 0, B5: 0, B6: 0, B7: 0, B8: 0, B9: 0 }],
      hints: ['Доля = сумма категории / общая сумма; осторожно с нулевым делителем.', 'Условная сумма — `SUMIFS`, общая — `SUM`; делить безопасно помогает `IF` или `IFERROR`.', '`=IF(SUM(B2:B9)=0, 0, ROUND(SUMIFS(…) / SUM(B2:B9), 4))`'],
      explain: '`DIVIDE(a, b, 0)` в DAX заменяет `IF(b=0, 0, a/b)`: при нулевом или пустом знаменателе вернёт альтернативу вместо ошибки. Здесь — `IF`; `IFERROR(…, 0)` тоже сработал бы, но он скроет и другие ошибки. Категории, которой нет, дают долю `0`.'
    }),
    Object.assign({}, base, {
      id: 'm15-t08', title: 'DISTINCTCOUNT с условием на листе', level: 3, lesson: 'l15-dax-measures',
      prompt: 'В `A2:B11` — регион и код клиента, в `D2` — выбранный регион. В `F2` посчитайте, сколько **различных** клиентов было в этом регионе; если региона нет в данных, результат — `0`. Аналог меры `CALCULATE(DISTINCTCOUNT(Sales[CustomerID]), Sales[Region] = D2)`.',
      sheet: { cells: { A1: 'Region', B1: 'CustomerID', D1: 'Chosen', A2: 'West', B2: 'C044', A3: 'North', B3: 'C025', A4: 'West', B4: 'C044', A5: 'West', B5: 'C012', A6: 'East', B6: 'C019', A7: 'North', B7: 'C005', A8: 'West', B8: 'C012', A9: 'East', B9: 'C019', A10: 'West', B10: 'C020', A11: 'North', B11: 'C025', D2: 'West' }, rows: 13, cols: 6 },
      target: 'F2', solution: '=IFERROR(ROWS(UNIQUE(FILTER(B2:B11,A2:A11=D2))),0)',
      allow: ['IFERROR', 'ROWS', 'UNIQUE', 'FILTER', 'COUNTA', 'SUMPRODUCT', 'COUNTIFS', 'COUNTIF', 'IF', 'COUNT', 'SUM'], require: [],
      variants: [{ D2: 'North' }, { D2: 'East' }, { D2: 'Mars' }, { B3: 'C012', D2: 'North' }],
      hints: ['Нужно оставить клиентов региона и убрать повторы, затем посчитать.', '`FILTER` отбирает по региону, `UNIQUE` убирает повторы, `ROWS` считает; регион без данных даёт ошибку — её нужно перехватить.', '`=IFERROR(ROWS(UNIQUE(FILTER(B2:B11, A2:A11=___))), 0)`'],
      explain: '`=IFERROR(ROWS(UNIQUE(FILTER(B2:B11, A2:A11=D2))), 0)`. `FILTER` оставляет коды клиентов региона, `UNIQUE` — различные, `ROWS` их считает. Если региона нет, `FILTER` вернёт `#CALC!`, и `IFERROR` заменит его на `0`. В DAX `DISTINCTCOUNT` сам вернёт `0`/пусто — ошибки там нет.'
    }),
    {
      id: 'm15-t09', title: 'Связь «один-ко-многим»: какая сторона какая', kind: 'choice', level: 1, module: 15, lesson: 'l15-relationships',
      prompt: 'Связываем `Sales[ProductID]` и `Products[ProductID]`: в `Products` каждый код встречается один раз, в `Sales` — много раз. Что верно для такой связи?',
      options: [
        '`Products` — сторона «один», `Sales` — «многие»; фильтр по умолчанию идёт от `Products` к `Sales`',
        '`Sales` — сторона «один», `Products` — «многие»; фильтр идёт от `Sales` к `Products`',
        'Обе стороны «один»; фильтры не передаются',
        'Направление не важно: фильтры всегда идут в обе стороны одинаково'
      ],
      answer: 0,
      hints: ['Сторона «один» — та, где значения ключа **уникальны**.', 'Измерение (справочник) — «один», факты — «многие».', 'Выбрали категорию в сводной — это фильтр на измерении; он должен дойти до фактов.'],
      explain: '«Один» — столбец с уникальными значениями: `Products[ProductID]`. «Многие» — `Sales[ProductID]`. Фильтр по умолчанию идёт от «одного» к «многим»: категория выбирает товары, товары — их заказы. В обратную сторону (по умолчанию) фильтр не идёт.'
    },
    {
      id: 'm15-t10', title: 'Мера или вычисляемый столбец', kind: 'choice', level: 2, module: 15, lesson: 'l15-dax-measures',
      prompt: 'Нужно: (А) для каждой строки заказа посчитать `Qty * Price` и использовать результат как поле; (Б) показать в сводной итог продаж, который по-разному считается в каждой строке отчёта. Что выбрать?',
      options: [
        '(А) — вычисляемый столбец; (Б) — мера',
        '(А) — мера; (Б) — вычисляемый столбец',
        'В обоих случаях — мера: столбцы в моделях не используют',
        'В обоих случаях — вычисляемый столбец: меры считают только итоги'
      ],
      answer: 0,
      hints: ['Вычисляемый столбец считается для каждой строки таблицы и хранится.', 'Мера считается для каждой группы сводной в момент построения.', '`Qty * Price` — свойство строки заказа; «итог по строке отчёта» — свойство группы.'],
      explain: 'Столбец — значение в каждой строке таблицы (хранится в модели, его можно поставить в {{Rows}}). Мера — формула, которая считается для группы в контексте фильтров сводной и в таблице не видна. Итоги и доли — меры; признаки строки — столбцы. (Сумму `Qty * Price` по группе можно получить и мерой: `SUMX(Sales, Sales[Qty] * Sales[Price])`.)'
    },
    {
      id: 'm15-t11', title: 'Звезда: что относится к фактам, что к измерениям', kind: 'multi', level: 1, module: 15, lesson: 'l15-data-model',
      prompt: 'Отметьте **все** верные утверждения про схему `Sales`, `Products`, `Customers`.',
      options: [
        '`Sales` — таблица фактов: много строк-событий и числа (`Qty`, `Amount`)',
        '`Products` и `Customers` — таблицы измерений: справочники с уникальным ключом',
        'Категорию товара логично брать из `Products`, а не копировать в `Sales`',
        'Сегмент клиента надо хранить в `Sales` в каждой строке заказа',
        'В измерении один и тот же `ProductID` может повторяться много раз'
      ],
      answer: [0, 1, 2],
      hints: ['Факты — события, которые считают; измерения — признаки, по которым режут.', 'Измерения не повторяют ключ: одна строка — один товар/клиент.', 'Дублирование признаков в фактах — то самое, от чего избавляет модель.'],
      explain: '`Sales` — факты (заказы с числами), `Products` и `Customers` — измерения с уникальным ключом. Признаки (категория, сегмент) хранят один раз в измерении и подтягивают связью, а не копируют в каждый заказ. Повторяющийся ключ в измерении — нарушение: связь «один-ко-многим» не создастся.'
    },
    {
      id: 'm15-t12', title: 'Power Pivot и Mac: что верно', kind: 'multi', level: 2, module: 15, lesson: 'l15-mac', uiCheck: true,
      prompt: 'Отметьте **все** верные утверждения.',
      options: [
        'Окно Power Pivot и надстройка Power Pivot доступны только в Excel для Windows',
        'Вместо связи можно добавить в `Sales` столбцы с `XLOOKUP`, подтягивающие `Category` и `Segment`',
        '`RELATED` и меры DAX можно написать в обычной ячейке листа',
        'Объединить таблицы без модели можно в Power Query (Merge Queries)',
        'Модель данных ограничена теми же 1 048 576 строками, что и лист'
      ],
      answer: [0, 1, 3],
      hints: ['Подумайте, где живёт код DAX: в модели, а не на листе.', 'Любая связь «много → один» воспроизводится поиском по ключу.', 'Модель хранит сжатые данные в книге, а не в ячейках листа.'],
      explain: 'Power Pivot — Windows. `XLOOKUP`-столбцы и Merge Queries дают тот же результат без модели. `RELATED` и меры — выражения DAX: они пишутся в окне Power Pivot / диалоге меры, а не в ячейке. Строки модели не ограничены лимитом листа (ограничивает память), поэтому последнее утверждение неверно.'
    }
  ]);
})();
