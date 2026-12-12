/* Задания модуля 16 «Автоматизация» (этап 13). id не переименовывать.
   choice/multi — чтение кода VBA и вопросы безопасности; formula — «то, что делает цикл VBA, одной формулой»;
   excel — выполнить макрос на datasets/shop.xlsx, ответ сверяется с эталоном (движок). VBA в движке не исполняется. */
(function () {
  const base = { kind: 'formula', autoVariant: false, requireFormula: true, allow: null, forbid: [], module: 16 };
  const ex = { kind: 'excel', workbook: 'shop', module: 16 };
  const code = (s) => '```vba\n' + s + '\n```';

  App.tasks.addAll([
    {
      id: 'm16-t01', title: 'В каком формате сохранить книгу с макросом', kind: 'choice', level: 1, module: 16, lesson: 'l16-record-macro',
      prompt: 'Вы записали макрос и нажимаете {{File > Save As}}. В каком формате нужно сохранить книгу, чтобы макрос остался внутри?',
      options: [
        '{{Excel Macro-Enabled Workbook (.xlsm)}}',
        '{{Excel Workbook (.xlsx)}}',
        'CSV (разделители — запятые)',
        'Любой формат: макрос хранится в программе Excel, а не в файле'
      ],
      answer: 0,
      hints: ['Макрос — это код, он должен лежать в самом файле.', 'Обычный формат `.xlsx` не умеет хранить код.', 'Макросы хранит формат с буквой `m` — macro-enabled.'],
      explain: 'Макрос — это код VBA, сохранённый внутри книги. Формат `.xlsx` кода не содержит: Excel предупредит и выбросит макросы. Нужен {{Excel Macro-Enabled Workbook (.xlsm)}}. Исключение — Personal Macro Workbook (`PERSONAL.XLSB`), он хранит макросы отдельно, но это тоже файл с кодом.'
    },
    {
      id: 'm16-t02', title: 'Где хранить макрос «для всех книг»', kind: 'choice', level: 1, module: 16, lesson: 'l16-record-macro',
      prompt: 'Вы записали макрос форматирования отчёта и хотите запускать его в **любой** книге, не копируя код. Что выбрать в поле {{Store macro in}} диалога {{Record Macro}}?',
      options: [
        '{{This Workbook}}',
        '{{Personal Macro Workbook}}',
        'New Workbook — тогда макрос появится во всех книгах',
        'Ничего: макрос всегда доступен во всех книгах'
      ],
      answer: 1,
      hints: ['Нужно место, которое открывается вместе с Excel, а не вместе с одной книгой.', 'Это скрытая служебная книга пользователя.', '`PERSONAL.XLSB` — скрытая книга, макросы из неё видны в любой открытой книге.'],
      explain: '{{This Workbook}} привязывает макрос к текущей книге. {{Personal Macro Workbook}} создаёт скрытую `PERSONAL.XLSB`, которая загружается вместе с Excel; её макросы доступны всегда. Минус: при передаче файла коллеге макроса в нём не будет.'
    },
    {
      id: 'm16-t03', title: 'Что покажет MsgBox', kind: 'choice', level: 1, module: 16, lesson: 'l16-vba-editor',
      prompt: 'Что покажет окно после запуска макроса?\n' + code(`Sub Demo()
    Dim x As Long
    x = 5
    x = x * 2
    MsgBox x + 1
End Sub`),
      options: ['`6`', '`10`', '`11`', '`x + 1`'],
      answer: 2,
      hints: ['Выполняйте строки сверху вниз и следите за значением `x`.', 'После `x = x * 2` в `x` лежит 10.', '`MsgBox` показывает значение выражения `x + 1`, а `x` при этом не меняется.'],
      explain: '`x = 5`, затем `x = x * 2` — это 10. `MsgBox x + 1` считает выражение и показывает `11`; сама переменная остаётся равной 10. Именно такое чтение по шагам тренирует отладка F8 ({{Debug > Step Into}}).'
    },
    {
      id: 'm16-t04', title: 'Offset: в какую ячейку попадёт значение', kind: 'choice', level: 2, module: 16, lesson: 'l16-vba-range',
      prompt: 'В какую ячейку запишется `9`?\n' + code(`Range("B2").Offset(1, 2).Value = 9`),
      options: ['`C4`', '`D3`', '`C3`', '`B2`'],
      answer: 1,
      hints: ['Первый аргумент `Offset` — строки, второй — столбцы.', 'От `B2`: на 1 строку вниз и на 2 столбца вправо.', 'Столбец `B` + 2 = `D`, строка `2` + 1 = `3`.'],
      explain: '`Offset(строки, столбцы)` сдвигает от исходной ячейки: вниз и вправо — положительные числа. `B2` → на 1 вниз (строка 3), на 2 вправо (`B` → `C` → `D`) → `D3`. Порядок «строки, потом столбцы» — как у `Cells(i, j)`.'
    },
    {
      id: 'm16-t05', title: 'Какие строки пишут 7 в C2', kind: 'multi', level: 2, module: 16, lesson: 'l16-vba-range',
      prompt: 'Отметьте **все** строки VBA, после которых в ячейке `C2` окажется `7`.',
      options: [
        '`Range("C2").Value = 7`',
        '`Cells(2, 3).Value = 7`',
        '`Cells(3, 2).Value = 7`',
        '`Range("B2").Offset(0, 1).Value = 7`',
        '`Range("C" & 2).Value = 7`'
      ],
      answer: [0, 1, 3, 4],
      hints: ['`Cells` принимает сначала номер строки, потом номер столбца.', 'Столбец `C` — третий по счёту.', '`"C" & 2` склеивается в текст `"C2"`.'],
      explain: '`Cells(2, 3)` — строка 2, столбец 3 = `C2`; `Cells(3, 2)` — это `B3`, значит третий вариант неверен. `Offset(0, 1)` от `B2` — соседняя ячейка справа, `C2`. `"C" & 2` даёт строку `"C2"`, так адрес собирают в циклах: `Range("C" & i)`.'
    },
    Object.assign({}, base, {
      id: 'm16-t06', title: 'Цикл с суммой — одной формулой', level: 2, lesson: 'l16-vba-practical',
      prompt: 'Макрос ходит по строкам `2…9` и копит сумму:\n' + code(`For i = 2 To 9
    If Cells(i, "A").Value = Range("E2").Value And Cells(i, "B").Value >= Range("E3").Value Then
        total = total + Cells(i, "C").Value
    End If
Next i`) + '\nВ `A` — регион, в `B` — количество, в `C` — сумма заказа; в `E2` — регион, в `E3` — минимальное количество. В `F2` получите тот же `total` **одной формулой**, без макроса. Используйте `SUMIFS`.',
      sheet: { cells: { A1: 'Region', B1: 'Qty', C1: 'Amount', E1: 'Region', E2: 'West', D3: 'Min Qty', E3: 5,
        A2: 'West', B2: 6, C2: 120, A3: 'North', B3: 8, C3: 200, A4: 'West', B4: 3, C4: 50, A5: 'East', B5: 9, C5: 75,
        A6: 'West', B6: 5, C6: 40, A7: 'North', B7: 5, C7: 60, A8: 'West', B8: 10, C8: 300, A9: 'South', B9: 2, C9: 30 }, rows: 10, cols: 6 },
      target: 'F2', solution: '=SUMIFS(C2:C9,A2:A9,E2,B2:B9,">="&E3)',
      allow: ['SUMIFS', 'SUMPRODUCT', 'SUM', 'IF'], require: [],
      variants: [{ E2: 'North' }, { E3: 20 }, { E3: 0, E2: 'South' }, { E2: 'Mars' }, { B8: '', C6: '' }],
      hints: ['Цикл с `If` и накоплением — это сумма по условиям.', 'Условий два: регион равен значению и количество не меньше порога. Подойдёт функция суммы с несколькими условиями.', '`=SUMIFS(C2:C9, A2:A9, E2, B2:B9, ">="&___)`'],
      explain: '`=SUMIFS(C2:C9, A2:A9, E2, B2:B9, ">="&E3)`. Условие `>=` с ячейкой склеивают через `&`. Цикл VBA делает то же построчно. Если ничего не подошло — `0`, как и у макроса.'
    }),
    Object.assign({}, base, {
      id: 'm16-t07', title: 'Очистка текста: то же, что макрос CleanNames', level: 2, lesson: 'l16-vba-practical',
      prompt: 'Макрос для каждой строки делает:\n' + code(`Cells(i, "B").Value = UCase(Application.WorksheetFunction.Trim(Cells(i, "A").Value))`) + '\nВ `A2` — «сырое» имя. В `F2` получите тот же результат формулой: лишние пробелы убраны (по краям и повторяющиеся внутри), все буквы заглавные. Используйте `TRIM` и `UPPER`.',
      sheet: { cells: { A1: 'Raw', A2: '  anna   lee ' }, rows: 6, cols: 6 },
      target: 'F2', solution: '=UPPER(TRIM(A2))',
      allow: ['TRIM', 'UPPER', 'PROPER', 'CLEAN'], require: ['TRIM', 'UPPER'],
      variants: [{ A2: 'bob    smith' }, { A2: 'x' }, { A2: '' }, { A2: 'Jo   Ann   Miller   ' }],
      hints: ['Нужно убрать пробелы и перевести буквы в верхний регистр.', 'Функция `TRIM` убирает лишние пробелы по краям и между словами, а `UPPER` делает буквы заглавными.', '`=UPPER(TRIM(___))`'],
      explain: '`=UPPER(TRIM(A2))`. Обратите внимание: чистый VBA-шный `Trim` убрал бы пробелы только по краям, а здесь макрос вызывает `WorksheetFunction.Trim`, который работает как формула `TRIM` — схлопывает и внутренние повторы. Для таких операций формула в соседнем столбце проще макроса и обновляется сама.'
    }),
    Object.assign({}, ex, {
      id: 'm16-t08', title: 'Макрос: сумма заказов West с Qty ≥ 8', level: 2, lesson: 'l16-vba-practical', uiCheck: true,
      prompt: 'Откройте `datasets/shop.xlsx`, сохраните копию как `.xlsm`. В {{Developer > Code > Visual Basic}} вставьте {{Module}} и напишите макрос, который в цикле `For i = 2 To 201` по листу `Sales` суммирует `Amount` (столбец `H`) для строк, где `Region` (столбец `C`) равен `West` и `Qty` (столбец `F`) не меньше `8`; результат выведите через `MsgBox`. Запустите макрос через {{Run}}. Какое число вы увидели? Округлите до одного знака после запятой.',
      refFormula: '=SUMIFS(Sales!H2:H201,Sales!C2:C201,"West",Sales!F2:F201,">=8")', tolerance: 0.05,
      hints: ['Внутри цикла нужно условие с двумя частями, соединёнными словом `And`.', 'Накапливайте сумму в переменной `Double`: `total = total + Cells(i, "H").Value`.', 'Проверка без макроса: `=SUMIFS(Sales!H:H, Sales!C:C, "West", Sales!F:F, ">=8")`.'],
      explain: 'Макрос: `For i = 2 To 201`, `If Cells(i, "C").Value = "West" And Cells(i, "F").Value >= 8 Then total = total + Cells(i, "H").Value`, затем `MsgBox total`. Результат совпадает с формулой `SUMIFS` — формула и цикл дают один ответ.'
    }),
    Object.assign({}, ex, {
      id: 'm16-t09', title: 'Макрос: ловушка Empty = 0 на Products', level: 3, lesson: 'l16-vba-practical', uiCheck: true,
      prompt: 'В книге `datasets/shop.xlsx` лист `Products`: в столбце `E` (`Stock`) есть нули и **пустые** ячейки. Напишите макрос:\n' + code(`Sub CountZero()
    Dim i As Long, n As Long
    For i = 2 To 21
        If Worksheets("Products").Cells(i, "E").Value = 0 Then n = n + 1
    Next i
    MsgBox n
End Sub`) + '\nЗапустите его (сохранив копию как `.xlsm`). Какое число покажет `MsgBox`? Ответ — целое число.',
      refFormula: '=COUNTIF(Products!E2:E21,0)+COUNTBLANK(Products!E2:E21)', tolerance: 0.5,
      hints: ['Сравните число нулей с числом пустых ячеек в `Stock`.', 'В VBA пустая ячейка при сравнении с `0` считается равной нулю.', 'Проверка формулой: `=COUNTIF(Products!E:E, 0) + COUNTBLANK(Products!E2:E21)`.'],
      explain: 'Пустая ячейка возвращает `Empty`, а `Empty = 0` в VBA — `True`. Поэтому макрос считает и настоящие нули, и пустые. `COUNTIF(…, 0)` пустые не считает, а `COUNTBLANK` — считает; сумма и даёт ответ макроса. Чтобы считать только нули, пишите `If Not IsEmpty(c.Value) And c.Value = 0 Then …`.'
    }),
    {
      id: 'm16-t10', title: 'VBA или Office Scripts', kind: 'choice', level: 2, module: 16, lesson: 'l16-office-scripts', uiCheck: true,
      prompt: 'Коллега хочет, чтобы книга в OneDrive каждое утро сама обрабатывалась по расписанию без участия человека. Что подойдёт?',
      options: [
        'Office Scripts: сценарий на TypeScript, запуск по расписанию через Power Automate',
        'Макрос VBA в `.xlsx` — его запустит Excel по расписанию',
        'Формула `=AUTORUN()` в первой ячейке',
        'Ничего из перечисленного: Excel не умеет автоматизироваться'
      ],
      answer: 0,
      hints: ['Нужен запуск без открытого Excel на компьютере.', 'Сценарий должен храниться вместе с книгой в облаке.', 'Связка «сценарий + Power Automate» — это триггер по расписанию.'],
      explain: 'Office Scripts хранятся в облаке, а Power Automate умеет запускать их по расписанию или по событию (пришло письмо, изменился файл). Макрос VBA так не запускается, а `.xlsx` вообще не хранит макросы. Функции `AUTORUN` в Excel нет. Для настольных задач с формами и другими программами остаётся VBA.'
    },
    {
      id: 'm16-t11', title: 'Режим макросов по умолчанию', kind: 'choice', level: 1, module: 16, lesson: 'l16-security', uiCheck: true,
      prompt: 'Вы открываете книгу `.xlsm` с настройками безопасности «по умолчанию». Что произойдёт с макросами?',
      options: [
        'Они выключены, но Excel показывает полосу с кнопкой {{Enable Content}}',
        'Они запускаются сразу, как только книга открылась',
        'Excel молча удаляет код из книги',
        'Макросы выключены навсегда, включить их нельзя'
      ],
      answer: 0,
      hints: ['Excel не должен запускать неизвестный код без вашего решения.', 'Решение принимается нажатием кнопки на жёлтой полосе.', 'Этот режим называется {{Disable VBA macros with notification}}.'],
      explain: 'По умолчанию действует {{Disable VBA macros with notification}}: код не запускается, пока вы не нажмёте {{Enable Content}}. Это защита от `Auto_Open` и `Workbook_Open`. Для файла из интернета на Windows макросы могут быть заблокированы жёстче — красной полосой без кнопки включения.'
    },
    {
      id: 'm16-t12', title: 'Письмо с .xlsm: что делать', kind: 'multi', level: 2, module: 16, lesson: 'l16-security', uiCheck: true,
      prompt: 'В письме от незнакомого отправителя вложение `Invoice.xlsm` и текст «Нажмите Enable Content, чтобы увидеть счёт». Отметьте **все** разумные действия.',
      options: [
        'Не нажимать {{Enable Content}} и не включать макросы',
        'Подтвердить письмо у отправителя другим каналом (телефон, мессенджер)',
        'Сразу выбрать {{Enable VBA macros (not recommended; potentially dangerous code can run)}}, чтобы «не мешало»',
        'Сообщить в службу безопасности или удалить письмо',
        'Нажать {{Enable Editing}}, потому что это ничем не грозит'
      ],
      answer: [0, 1, 3],
      hints: ['Макрос может сделать всё, что можете вы на своём компьютере.', 'Кнопка {{Enable Content}} — это решение «довериться коду».', '{{Enable VBA macros (not recommended; potentially dangerous code can run)}} сделает небезопасными вообще все ваши книги.'],
      explain: 'Просьба «включить содержимое» от неизвестного — классический приём фишинга. Нельзя включать макросы, нужно подтвердить письмо через другой канал и сообщить в безопасность или удалить его. {{Enable VBA macros (not recommended; potentially dangerous code can run)}} — худшая настройка. {{Enable Editing}} снимает защищённый просмотр: после этого внешние данные и обновления могут подгрузиться; лучше оставаться в режиме просмотра.'
    }
  ]);
})();
