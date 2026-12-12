/* Справочник: горячие клавиши (этап 4). Mac и Windows рядом. id статей не менять. */
App.reference.category({
  id: 'shortcuts',
  title: 'Горячие клавиши',
  order: 95,
  description: 'Mac и Windows рядом.',
  entries: [
    {
      id: 'sc-fill-down', kind: 'shortcut', name: 'Fill Down', title: 'Заполнить вниз',
      summary: 'Копирует верхнюю ячейку выделения во все выделенные ниже.',
      keys: { mac: '⌘D', win: 'Ctrl+D' },
      description: 'Выделите ячейку с формулой и ячейки под ней, нажмите сочетание. Аналог кнопки {{Home › Fill › Down}}.',
      related: [], keywords: ['заполнить', 'скопировать вниз', 'fill'], engine: false
    },
    {
      id: 'sc-fill-right', kind: 'shortcut', name: 'Fill Right', title: 'Заполнить вправо',
      summary: 'Копирует левую ячейку выделения во все выделенные правее.',
      keys: { mac: '⌘R', win: 'Ctrl+R' },
      description: 'Как Fill Down, но по строке. Относительные ссылки в формулах сдвигаются.',
      related: ['sc-fill-down'], keywords: ['заполнить вправо', 'fill right'], engine: false
    },
    {
      id: 'sc-autosum', kind: 'shortcut', name: 'AutoSum', title: 'Автосумма',
      summary: 'Вставляет `SUM` для соседних чисел.',
      keys: { mac: '⌘⇧T', win: 'Alt+=' },
      description: 'Выделите ячейку под столбцом чисел и нажмите сочетание; проверьте предложенный диапазон, Enter.',
      related: ['ui-autosum', 'sum'], keywords: ['автосумма', 'сумма'], engine: false, verify: true
    },
    {
      id: 'sc-toggle-ref', kind: 'shortcut', name: 'Toggle reference type', title: 'Переключить тип ссылки ($)',
      summary: 'В режиме правки формулы по кругу меняет B2 → $B$2 → B$2 → $B2.',
      keys: { mac: '⌘T (или Fn+F4)', win: 'F4' },
      description: 'Поставьте курсор на ссылку внутри формулы (в режиме правки, F2) и нажимайте сочетание.',
      related: ['sc-edit-cell'], keywords: ['абсолютная ссылка', 'доллар', 'f4', 'закрепить'], engine: false, verify: true
    },
    {
      id: 'sc-edit-cell', kind: 'shortcut', name: 'Edit cell', title: 'Редактировать ячейку',
      summary: 'Входит в режим правки в самой ячейке.',
      keys: { mac: '⌃U (или F2 с Fn)', win: 'F2' },
      description: 'Курсор встаёт в конец содержимого; в режиме правки подсвечиваются ссылки формулы. Esc отменяет, Enter подтверждает.',
      related: ['sc-toggle-ref'], keywords: ['правка', 'f2', 'редактировать'], engine: false, verify: true
    },
    {
      id: 'sc-undo', kind: 'shortcut', name: 'Undo', title: 'Отменить',
      summary: 'Отменяет последнее действие.',
      keys: { mac: '⌘Z', win: 'Ctrl+Z' },
      description: 'Работает на несколько шагов назад; повтор отменённого — Redo.',
      related: ['sc-redo'], keywords: ['отмена', 'undo'], engine: false
    },
    {
      id: 'sc-redo', kind: 'shortcut', name: 'Redo', title: 'Повторить',
      summary: 'Возвращает отменённое действие.',
      keys: { mac: '⌘Y (или ⌘⇧Z)', win: 'Ctrl+Y' },
      description: 'Работает после Undo, пока вы не сделали новое действие.',
      related: ['sc-undo'], keywords: ['повторить', 'redo'], engine: false, verify: true
    },
    {
      id: 'sc-copy-paste', kind: 'shortcut', name: 'Copy / Paste', title: 'Копировать и вставить',
      summary: 'Копирование, вырезание и вставка ячеек.',
      keys: { mac: '⌘C / ⌘X / ⌘V', win: 'Ctrl+C / Ctrl+X / Ctrl+V' },
      description: 'Скопированная область обводится бегущей рамкой. Формулы при вставке сдвигают относительные ссылки; вырезание ссылки не сдвигает.',
      related: ['sc-paste-special'], keywords: ['копировать', 'вставить', 'вырезать'], engine: false
    },
    {
      id: 'sc-paste-special', kind: 'shortcut', name: 'Paste Special', title: 'Специальная вставка',
      summary: 'Открывает диалог Paste Special.',
      keys: { mac: '⌃⌘V', win: 'Ctrl+Alt+V' },
      description: 'Позволяет вставить только значения, форматы, транспонировать и др.',
      related: ['ui-paste-special', 'sc-copy-paste'], keywords: ['специальная вставка', 'значения'], engine: false, verify: true
    },
    {
      id: 'sc-format-cells', kind: 'shortcut', name: 'Format Cells', title: 'Формат ячеек',
      summary: 'Открывает диалог Format Cells.',
      keys: { mac: '⌘1', win: 'Ctrl+1' },
      description: 'Числовой формат, выравнивание, шрифт, границы, заливка.',
      related: ['ui-format-cells'], keywords: ['формат', 'числовой формат'], engine: false
    },
    {
      id: 'sc-select-column', kind: 'shortcut', name: 'Select column', title: 'Выделить столбец',
      summary: 'Выделяет весь столбец активной ячейки.',
      keys: { mac: '⌃Space', win: 'Ctrl+Space' },
      description: 'Строка — Shift+Space; весь лист — Ctrl+A (⌘A).',
      related: ['sc-select-region'], keywords: ['выделить столбец', 'выделить строку'], engine: false, verify: true
    },
    {
      id: 'sc-select-region', kind: 'shortcut', name: 'Select current region', title: 'Выделить текущую область',
      summary: 'Выделяет прямоугольник данных вокруг активной ячейки.',
      keys: { mac: '⌃⇧* или ⌘A', win: 'Ctrl+Shift+* или Ctrl+A' },
      description: 'Область ограничена пустыми строками и столбцами. Ctrl+A (⌘A) внутри данных делает то же, повторное нажатие — весь лист.',
      related: ['sc-select-column'], keywords: ['выделить таблицу', 'текущая область'], engine: false, verify: true
    },
    {
      id: 'sc-jump-edge', kind: 'shortcut', name: 'Jump to edge', title: 'Перейти к краю данных',
      summary: 'Прыгает к последней заполненной ячейке в направлении стрелки.',
      keys: { mac: '⌘ + стрелка', win: 'Ctrl + стрелка' },
      description: 'С Shift выделяет диапазон до края: ⌘⇧↓ / Ctrl+Shift+↓. Удобно, чтобы выделить весь столбец данных.',
      related: ['sc-select-region'], keywords: ['край данных', 'прыжок', 'ctrl+стрелка'], engine: false
    },
    {
      id: 'sc-go-to-start', kind: 'shortcut', name: 'Go to A1', title: 'Перейти в A1',
      summary: 'Возвращает к началу листа.',
      keys: { mac: '⌃Home (или ⌃Fn←)', win: 'Ctrl+Home' },
      description: 'Ctrl+End переходит к последней используемой ячейке.',
      related: ['sc-jump-edge'], keywords: ['начало листа', 'home'], engine: false, verify: true
    },
    {
      id: 'sc-new-line', kind: 'shortcut', name: 'New line in cell', title: 'Перенос строки в ячейке',
      summary: 'Вставляет разрыв строки внутри ячейки.',
      keys: { mac: '⌃⌥Return', win: 'Alt+Enter' },
      description: 'Работает в режиме правки; в формуле `CHAR(10)` даёт тот же символ.',
      related: ['sc-edit-cell'], keywords: ['перенос строки', 'enter в ячейке'], engine: false, verify: true
    },
    {
      id: 'sc-insert-row', kind: 'shortcut', name: 'Insert / Delete cells', title: 'Вставить/удалить строки и ячейки',
      summary: 'Добавляет или убирает выделенные строки и столбцы.',
      keys: { mac: '⌃⇧= / ⌘−', win: 'Ctrl+Shift+= / Ctrl+−' },
      description: 'Вставка открывает диалог, если выделены отдельные ячейки; для выделенной строки или столбца вставляет сразу. Формулы на удалённые ячейки получат `#REF!`.',
      related: ['err-ref'], keywords: ['вставить строку', 'удалить столбец'], engine: false, verify: true
    },
    {
      id: 'sc-find', kind: 'shortcut', name: 'Find', title: 'Найти',
      summary: 'Открывает поиск по листу.',
      keys: { mac: '⌘F', win: 'Ctrl+F' },
      description: 'Ctrl+H (⌃H на Mac) — Find and Replace. Поиск можно вести и по формулам.',
      related: [], keywords: ['поиск', 'найти', 'заменить'], engine: false, verify: true
    },
    {
      id: 'sc-save', kind: 'shortcut', name: 'Save', title: 'Сохранить',
      summary: 'Сохраняет книгу.',
      keys: { mac: '⌘S', win: 'Ctrl+S' },
      description: 'Для книг в OneDrive/SharePoint работает AutoSave и сохраняет изменения автоматически.',
      related: ['ui-backstage'], keywords: ['сохранить', 'autosave'], engine: false
    }
  ]
});
