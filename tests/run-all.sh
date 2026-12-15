#!/usr/bin/env bash
# Все проверки проекта одной командой. Код выхода ≠ 0, если что-то упало.
#   bash tests/run-all.sh          — всё
#   bash tests/run-all.sh --fast   — без браузерных тестов (облачная сессия делает только это)
#   bash tests/run-all.sh --ui     — только браузерные тесты (на Mac; двойной щелчок: «Проверка UI на Mac.command»)
# Без Playwright браузерные тесты НЕ считаются пройденными: полный прогон и --ui падают с пояснением.
cd "$(dirname "$0")/.." || exit 1
export NODE_NO_WARNINGS=1
SHOTS="${SHOTS_DIR:-tests/screens}"
fail=0
step() {
  local name="$1"; shift
  if out=$("$@" 2>&1); then echo "✓ $name — $(echo "$out" | tail -1)"
  else echo "✗ $name"; echo "$out" | tail -25 | sed 's/^/    /'; fail=1; fi
}
MODE="${1:-all}"
case "$MODE" in all|--fast|--ui) ;; *) echo "Неизвестный ключ: $MODE (можно: --fast, --ui или без ключа)"; exit 2;; esac
if [ "$MODE" != "--ui" ]; then
step "Синтаксис JS"     bash -c 'n=0; for f in $(find app/js tests tools -name "*.js" -o -name "*.cjs"); do node --check "$f" || exit 1; n=$((n+1)); done; echo "ok, файлов: $n"'
step "Каркас проекта"   node tests/verify-structure.cjs
step "Хранилище xl.*"   node tests/unit-store.cjs
step "Прогресс"         node tests/unit-progress.cjs
step "Файлы: печать"    node tests/unit-files-print.cjs
step "Оболочка Tauri: мост"   node tests/unit-tauri-bridge.cjs
step "Оболочка Tauri: конфиг" node tests/verify-desktop.cjs
step "Совместимость со старыми системами" node tests/verify-compat.cjs
step "Экзамен: логика и история" node tests/unit-exam.cjs
step "Тест уровня: логика и банк" node tests/unit-placement.cjs
step "Приветствие: xl.onboarding" node tests/unit-onboarding.cjs
step "Реестры и данные" node tests/unit-state.cjs
step "Richtext {{…}}"   node tests/unit-richtext.cjs
step "Подсказки интерфейса: юнит" node tests/unit-uihint.cjs
step "Поиск RU/EN"      node tests/unit-search.cjs
step "Языки: App.t и накладки" node tests/unit-i18n.cjs
step "Языки: словари и зашитый русский" node tests/verify-i18n.cjs
step "Движок: юнит"     node tests/unit-engine.cjs
step "Движок: текст"    node tests/unit-text.cjs
step "Движок: таблицы"  node tests/unit-tables.cjs
step "Движок: разлив"   node tests/unit-spill.cjs
step "Движок: форма массива" node tests/unit-array-shape.cjs
step "Движок: LET и LAMBDA" node tests/unit-lambda.cjs
step "Движок: GROUPBY и PIVOTBY" node tests/unit-groupby.cjs
step "Движок: золотые"  node tests/golden.cjs
step "Персонализация: валидация и контраст" node tests/unit-personalize.cjs
step "Мини-лист и проверка" node tests/unit-grid-logic.cjs
step "Контент: уроки, задания, справочник" node tests/verify-content.cjs
step "Контент EN: накладки и проверка заданий" env CONTENT_LANG=en node tests/verify-content.cjs
step "Стресс: движок (большие диапазоны, вложенность, циклы)" node tests/stress-engine.cjs
step "Стресс: хранилище и импорт (5 МБ, битые файлы)" node tests/stress-storage.cjs
fi
if [ "$MODE" != "--fast" ]; then
  SQL_NM="$(node -p "require('./tests/_pw.cjs')")"
  if ! node -e "try{require.resolve('playwright')}catch(e){require.resolve(process.argv[1]+'/playwright')}" "$SQL_NM" >/dev/null 2>&1; then
    echo "✗ UI-тесты НЕ запущены: нет Playwright (облако или другой компьютер)."
    echo "    Укажите каталог node_modules с Playwright: PW_NODE_MODULES=… или строкой в tests/.pw-path; без браузера — --fast."
    exit 1
  fi
  step "UI: открытие из file://" node tests/ui-smoke.cjs "$SHOTS"
  step "UI: поиск и каркас" node tests/ui-search.cjs "$SHOTS"
  step "UI: задание и мини-лист" node tests/ui-task.cjs "$SHOTS"
  step "UI: практика (очки, закладки, сессия, импорт)" node tests/ui-practice.cjs "$SHOTS"
  step "UI: пробный экзамен" node tests/ui-exam.cjs "$SHOTS"
  step "UI: приветствие и тест уровня" node tests/ui-welcome.cjs "$SHOTS"
  step "UI: подсказки интерфейса и схема окна" node tests/ui-uimap.cjs "$SHOTS"
  step "UI: чистый лист" node tests/ui-sandbox.cjs "$SHOTS"
  step "UI: английский контент" node tests/ui-lang-en.cjs "$SHOTS"
  step "UI: внешний вид и шпаргалки" node tests/ui-polish.cjs "$SHOTS"
  step "UI: стресс (переходы, языки, 360px)" node tests/stress-ui.cjs "$SHOTS"
fi
exit $fail
