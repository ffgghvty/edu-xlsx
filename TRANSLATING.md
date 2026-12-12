# Как переводить edu.xlsx / Translating edu.xlsx

Русский — основной язык: все тексты сначала пишутся по-русски, остальные языки накладываются поверх.
Сейчас: интерфейс — RU / EN / PL; курс и справочник — RU / EN; польский контент — в планах.
*Russian is the source language; other languages are overlays. Short English summary at the end.*

## 1. Строки интерфейса — `app/js/i18n/<lang>/<zone>.js`
Каждая зона (`core`, `views-a`, `views-b`, `onboarding`, `uimap`, `sandbox`) — три файла `ru/`, `en/`, `pl/`
с **одинаковым набором ключей**. Словарь плоский:

```js
App.i18n.add('pl', {
  'settings.lang.title': "Język",
  'home.reviewDue': { one: '{n} zadanie do powtórki', few: '{n} zadania do powtórki', many: '{n} zadań do powtórki', other: '{n} zadania do powtórki' }
});
```

- В коде строка берётся через `App.t('ключ', { n: 3 })`; `{имя}` — подстановка, объект `{ one, few, many, other }` —
  множественное число (форма по `Intl.PluralRules`).
- Нет ключа в языке → показывается русский; нет и там → сам ключ (и предупреждение в консоли).
- В статичной разметке: `data-i18n="ключ"` и `data-i18n-attr="title:ключ;aria-label:ключ2"`.
- Новый ключ — сразу во все три файла зоны. Тест `node tests/verify-i18n.cjs` сверяет наборы ключей и ищет
  зашитый русский текст в `app/js/views/`.

## 2. Контент — накладки `app/js/data/<lang>/*.js`
Уроки, задания, справочник, глоссарий и словарь интерфейса лежат по-русски в `app/js/data/course/`, `tasks/`,
`reference/`, `glossary.js`, `ui-terms.js`. Перевод — **накладка по id**: только текстовые поля, структура (лист,
эталонная формула, скрытые варианты, ответы) не трогается.

```js
App.i18n.content('en', {
  modules: { 'm00-start': { title: 'Start', summary: '…' } },
  lessons: { 'l00-interface': { title: '…', goal: '…', body: `…` } },
  tasks:   { 'm3-t01': { title: 'Orders for the week', prompt: '…', hints: ['…', '…', '…'] } },
  entries: { 'xlookup': { summary: '…', args: [{ desc: '…' }] } }
});
```

Какие поля переводятся — `TEXT_FIELDS` в `app/js/i18n/i18n.js`. Важное:
- **Файлы на язык** перечислены в `CONTENT_FILES` там же: модуль `mNN.js` (+ `mNN-*.js`), справочник
  `ref-<файл>.js` (по файлам `data/reference/`), `glossary.js`, `ui-terms.js`. Подключается только выбранный язык.
- `options` (варианты ответа) — массив той же длины и в том же порядке (ответ — индекс).
- `sheetText` — переводы только текстовых ячеек листа задания.
- `strings` — замена строковых литералов-ответов: `{ "Да": "Yes" }` применяется к эталону, формулам, ячейкам и
  скрытым вариантам, чтобы верный ответ на языке перевода проходил проверку.
- `args`, `examples` у статей — по индексу; формулы в примерах пересчитываются движком в тестах.
- Без перевода элемент показывается по-русски с пометкой «Ещё не переведено».

## 3. Правила текста
- Объяснения — на языке перевода; всё, что человек видит в Excel (вкладки, кнопки, окна, функции, аргументы,
  сообщения об ошибках), — **по-английски, как в интерфейсе**, в `{{…}}`: `{{Home}}`, `{{Formula Bar}}`.
- Термины глоссария — `[[id|текст]]`: id не переводится, текст — да.
- Блоки ```` ```sheet ```` в уроках: переводятся только текстовые ячейки и подписи `#`; числа и формулы — как в
  русском.
- Подробнее о стиле — `docs/CONTENT-STYLE.md`.

## 4. Проверка
```bash
node tests/verify-i18n.cjs                     # словари интерфейса
CONTENT_LANG=en node tests/verify-content.cjs  # накладки: id, поля, длины, кириллица, проверка заданий
bash tests/run-all.sh --fast                   # всё без браузера
```
Для нового языка контента добавьте его в `CONTENT_FILES` и прогоните `verify-content` с `CONTENT_LANG=<lang>`.

## 5. Новый язык интерфейса
1. `LANGS` и `LABELS` в `app/js/i18n/i18n.js` (подпись — на самом языке).
2. Папка `app/js/i18n/<lang>/` со всеми зонами (скопируйте `en/` и переведите значения, ключи не меняйте).
3. `<script>` для каждого файла в `app/index.html` (рядом с `ru/en/pl`).
4. Правила множественного числа берутся из `Intl.PluralRules` — дописывать не нужно.

---

### English summary
- **UI strings:** `app/js/i18n/<lang>/<zone>.js`, flat `App.i18n.add(lang, { key: value })`, same keys in every
  language (`tests/verify-i18n.cjs`). Plurals are `{ one, few, many, other }` objects; `{name}` placeholders.
- **Content:** overlays by id in `app/js/data/<lang>/*.js` via `App.i18n.content(lang, { modules, lessons, tasks,
  entries, categories, glossary, uiTerms })`; only the text fields listed in `TEXT_FIELDS`; files listed in
  `CONTENT_FILES`. Keep `options` the same length; use `strings` to translate answer literals.
- **Excel names stay in English** inside `{{…}}`. Check with `CONTENT_LANG=<lang> node tests/verify-content.cjs`.
