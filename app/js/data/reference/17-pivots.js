/* Справочник «Сводные таблицы и диаграммы» (этап 10): GETPIVOTDATA и возможности Excel. id статей не менять. */
App.reference.category({
  id: 'pivots',
  title: 'Сводные таблицы и диаграммы',
  order: 27,
  description: 'PivotTable, Show Values As, группировка, срезы и Timeline, диаграммы, спарклайны, GETPIVOTDATA.',
  entries: [
    {
      id: 'getpivotdata', kind: 'function', name: 'GETPIVOTDATA', names: { ru: 'ПОЛУЧИТЬ.ДАННЫЕ.СВОДНОЙ.ТАБЛИЦЫ' }, title: 'GETPIVOTDATA',
      category: 'Lookup & reference',
      summary: 'Возвращает значение из сводной таблицы по названию поля и элементов, а не по адресу ячейки.',
      syntax: 'GETPIVOTDATA(data_field, pivot_table, [field1, item1], [field2, item2], …)',
      args: [
        { name: 'data_field', desc: 'Имя поля из области {{Values}} в кавычках, например `"Amount"`.' },
        { name: 'pivot_table', desc: 'Любая ячейка сводной таблицы (обычно её левый верхний угол).' },
        { name: 'field1, item1…', desc: 'Пары «поле, элемент»: из какой строки/столбца отчёта брать значение. Без пар — общий итог.' }
      ],
      returns: 'Число (или текст) из сводной таблицы; `#REF!`, если такого значения в отчёте сейчас нет.',
      description: 'Excel вставляет эту функцию сам, когда при вводе формулы вы щёлкаете по ячейке сводной. Она находит значение по смыслу (поле и элемент), поэтому не ломается, когда отчёт перестроили. Отключить автоматическую подстановку: {{PivotTable Analyze > Options > Generate GetPivotData}}. Функция читает только то, что видно в отчёте сейчас.',
      examples: [
        { formula: '=GETPIVOTDATA("Amount", $A$3)', explain: 'Общий итог поля `Amount` из сводной, начинающейся в `A3`.' },
        { formula: '=GETPIVOTDATA("Amount", $A$3, "Region", "North")', explain: 'Сумма `Amount` по региону `North`.' }
      ],
      notes: [
        'В движке приложения не реализована: сводных таблиц в мини-листе нет. Тот же результат даёт `SUMIFS` по источнику.',
        'Если поле или элемент скрыты срезом или свёрнуты, будет `#REF!`.',
        'Вместо литерала в паре удобнее ссылка на ячейку: `=GETPIVOTDATA("Amount", $A$3, "Region", A10)`.'
      ],
      related: ['sumifs', 'pv-pivot-table', 'xlookup'],
      keywords: ['сводная', 'получить данные сводной', 'getpivotdata', 'pivot', 'значение из сводной'],
      since: 'Excel 2000+', engine: false, verify: true
    },
    {
      id: 'pv-pivot-table', kind: 'feature', name: 'PivotTable', title: 'Сводная таблица (PivotTable)',
      summary: 'Собирает итоговый отчёт из таблицы: строки, столбцы, значения и фильтры раскладываются мышью.',
      description: 'Встаньте в данные и нажмите {{Insert > PivotTable}}; источник — таблица или диапазон, результат — {{New Worksheet}} или существующий лист. В панели {{PivotTable Fields}} перетащите поля в области {{Rows}}, {{Columns}}, {{Values}}, {{Filters}}. Вкладки {{PivotTable Analyze}} и {{Design}} видны, пока выделена ячейка сводной. {{Refresh}} обновляет отчёт после правки источника; {{Change Data Source}} меняет диапазон.',
      notes: ['Сводная не пересчитывается сама: после правки данных нажмите {{Refresh}}.', 'Источник лучше держать в умной таблице: новые строки подхватятся.', 'Нужного поля нет в данных (например, категории) — добавьте вспомогательный столбец в источник.', 'Числа-как-текст в `Amount` дают `Count` вместо `Sum`.'],
      related: ['pv-show-values-as', 'pv-group', 'pv-slicer', 'getpivotdata', 'ft-format-table'],
      keywords: ['сводная таблица', 'pivottable', 'pivot', 'сводная', 'rows', 'columns', 'values', 'filters', 'refresh'],
      mac: 'Insert > PivotTable; панель PivotTable Fields; вкладки на ленте могут называться иначе', win: 'Insert > PivotTable; вкладки PivotTable Analyze и Design',
      engine: false, uiCheck: true
    },
    {
      id: 'pv-show-values-as', kind: 'feature', name: 'Show Values As', title: 'Показать значения как (Show Values As)',
      summary: 'Меняет представление числа в сводной: доля от итога, накопительный итог, разница, рейтинг.',
      description: 'Правая кнопка по числу в {{Values}} → {{Show Values As}} или {{Value Field Settings > Show Values As}}. Варианты: {{% of Grand Total}}, {{% of Column Total}}, {{% of Row Total}}, {{Running Total In}}, {{Difference From}}, {{% Difference From}}, {{Rank Smallest to Largest}}, {{Rank Largest to Smallest}}. {{Summarize Values By}} в той же настройке меняет функцию: {{Sum}}, {{Count}}, {{Average}}, {{Max}}, {{Min}}. {{Number Format}} задаёт формат чисел.',
      notes: ['{{Running Total In}} и {{Difference From}} требуют выбрать базовое поле (Base field).', 'Одно поле можно поместить в {{Values}} несколько раз с разными настройками.', 'Общий итог при {{Average}} — среднее по всем строкам источника, а не среднее средних.'],
      related: ['pv-pivot-table', 'sumifs', 'countifs', 'averageifs', 'maxifs'],
      keywords: ['show values as', 'доля', '% от общего итога', 'накопительный итог', 'running total', 'difference from', 'summarize values by', 'value field settings'],
      engine: false, uiCheck: true
    },
    {
      id: 'pv-group', kind: 'feature', name: 'Group', title: 'Группировка в сводной (Group)',
      summary: 'Объединяет даты в месяцы, кварталы, годы, а числа — в интервалы.',
      description: 'Правая кнопка по значению в {{Rows}} или {{Columns}} → {{Group}}. Для дат выберите {{Months}}, {{Quarters}}, {{Years}} (можно несколько сразу); для чисел укажите {{Starting at}}, {{Ending at}}, {{By}}. {{Ungroup}} отменяет группировку. Работает, только если в столбце все значения — настоящие даты или числа, без текста и пустых ячеек.',
      notes: ['Месяцы без года склеивают одни и те же месяцы разных лет: выбирайте {{Months}} и {{Years}} вместе.', 'Ошибка «Cannot group that selection» — признак текста или пустых в столбце.', 'В Microsoft 365 даты иногда группируются автоматически при добавлении в отчёт.'],
      related: ['pv-pivot-table', 'pv-timeline', 'month', 'year'],
      keywords: ['группировка', 'group', 'месяцы', 'кварталы', 'годы', 'ungroup', 'интервалы'],
      engine: false, uiCheck: true
    },
    {
      id: 'pv-slicer', kind: 'feature', name: 'Slicer', title: 'Срез (Slicer)',
      summary: 'Панель с кнопками для быстрого фильтра сводной таблицы по значениям поля.',
      description: '{{PivotTable Analyze > Insert Slicer}} → отметьте поля. Клик по кнопке фильтрует отчёт, `⌘`/`Ctrl` + клик выбирает несколько, значок с крестиком снимает фильтр. Один срез можно подключить к нескольким сводным через {{Report Connections}}.',
      notes: ['Срез есть и в Excel для Mac (Microsoft 365); подпись кнопок и подключение к нескольким сводным могут отличаться.', 'Срез работает и с умными таблицами ({{Table Design > Insert Slicer}}).'],
      related: ['pv-pivot-table', 'pv-timeline', 'ft-filter'],
      keywords: ['срез', 'slicer', 'фильтр', 'кнопки фильтра', 'report connections'],
      mac: 'Insert Slicer на ленте PivotTable Analyze; подключение к нескольким сводным — в контекстном меню среза', win: 'PivotTable Analyze > Insert Slicer; Report Connections',
      engine: false, uiCheck: true
    },
    {
      id: 'pv-timeline', kind: 'feature', name: 'Timeline', title: 'Временная шкала (Timeline)',
      summary: 'Срез для дат: ползунок по времени с выбором месяцев, кварталов или лет.',
      description: '{{PivotTable Analyze > Insert Timeline}} → поле с датой. Потяните ползунок по шкале; уровень детализации — {{Months}}, {{Quarters}}, {{Years}}. Работает только по настоящим датам: текст вместо даты Timeline не примет.',
      notes: ['Подходит и для нескольких сводных на одном источнике через {{Report Connections}}.', 'Если поле не предлагается, проверьте тип значений в столбце.'],
      related: ['pv-slicer', 'pv-group', 'pv-pivot-table'],
      keywords: ['временная шкала', 'timeline', 'срез по датам', 'ползунок'],
      engine: false, uiCheck: true
    },
    {
      id: 'pv-pivot-chart', kind: 'feature', name: 'PivotChart', title: 'Сводная диаграмма (PivotChart)',
      summary: 'Диаграмма поверх сводной таблицы: фильтры, срезы и группировка меняют обе сразу.',
      description: '{{PivotTable Analyze > PivotChart}} или {{Insert > PivotChart}}. Поля осей и фильтров на диаграмме связаны со сводной. Тип — {{Chart Design > Change Chart Type}}; не все типы доступны (например, точечная и пузырьковая не поддерживаются).',
      notes: ['Изменив сводную, вы меняете и диаграмму.', 'Если сводную удалить, диаграмма станет обычной с зафиксированными данными.', 'Для разовой картинки без связи используйте обычную диаграмму.'],
      related: ['pv-pivot-table', 'pv-chart-types', 'pv-recommended-charts'],
      keywords: ['сводная диаграмма', 'pivotchart', 'диаграмма сводной'],
      engine: false, uiCheck: true
    },
    {
      id: 'pv-chart-types', kind: 'feature', name: 'Chart types', title: 'Выбор типа диаграммы',
      summary: 'Какой тип диаграммы подходит под какую задачу.',
      description: '{{Column}} — сравнить категории; {{Bar}} — то же при длинных подписях; {{Line}} — динамика во времени; {{Pie}} — доли целого (2–5 сегментов); {{Scatter}} — связь двух чисел; {{Combo}} — разные масштабы на двух осях ({{Secondary Axis}}). Элементы: {{Chart Design > Add Chart Element}} ({{Chart Title}}, {{Axis Titles}}, {{Data Labels}}, {{Legend}}), {{Switch Row/Column}} меняет местами ряды и категории.',
      notes: ['Круговая диаграмма с 10+ сегментами нечитаема — берите {{Bar}}.', 'Начинайте ось значений с нуля для столбцов.', 'Линия предполагает порядок: не соединяйте несвязанные категории.'],
      related: ['pv-recommended-charts', 'pv-pivot-chart', 'pv-sparklines'],
      keywords: ['тип диаграммы', 'column', 'bar', 'line', 'pie', 'scatter', 'combo', 'какую диаграмму выбрать', 'chart design', 'switch row/column'],
      engine: false, uiCheck: true
    },
    {
      id: 'pv-recommended-charts', kind: 'feature', name: 'Recommended Charts', title: 'Рекомендуемые диаграммы (Recommended Charts)',
      summary: 'Excel предлагает варианты диаграмм по форме выделенных данных.',
      description: 'Выделите данные с заголовками → {{Insert > Recommended Charts}}. Слева — список вариантов, справа — предпросмотр; вкладка {{All Charts}} показывает все типы. Подтвердите {{OK}} — диаграмма появится на листе, а вкладка {{Chart Design}} позволит доработать её.',
      notes: ['Рекомендация — отправная точка, а не истина: проверьте, подходит ли тип вопросу.', 'В выделение не включайте строку итогов.', 'Для сводной выбирается {{PivotChart}}.'],
      related: ['pv-chart-types', 'pv-pivot-chart', 'pv-sparklines'],
      keywords: ['рекомендуемые диаграммы', 'recommended charts', 'all charts', 'вставить диаграмму'],
      engine: false, uiCheck: true
    },
    {
      id: 'pv-sparklines', kind: 'feature', name: 'Sparklines', title: 'Спарклайны (Sparklines)',
      summary: 'Крошечные диаграммы внутри ячейки: Line, Column и Win/Loss.',
      description: 'Выделите ячейки → {{Insert > Sparklines}} → {{Line}}, {{Column}} или {{Win/Loss}}. В {{Create Sparklines}} укажите {{Data Range}} и {{Location Range}}. На вкладке {{Sparkline}} отметьте {{High Point}}, {{Low Point}}, {{Markers}} и т. д. {{Axis}} задаёт общий масштаб ({{Same for All Sparklines}}), иначе у каждой ячейки своя шкала.',
      notes: ['Спарклайн — оформление ячейки, а не объект: ячейка может содержать и число.', 'Без общей оси спарклайны разных строк несопоставимы по высоте.', 'Скрытые строки и столбцы по умолчанию не рисуются: {{Hidden & Empty Cells}}.'],
      related: ['pv-chart-types', 'pv-recommended-charts'],
      keywords: ['спарклайн', 'sparkline', 'мини-график', 'win/loss', 'график в ячейке'],
      engine: false, uiCheck: true
    }
  ]
});
