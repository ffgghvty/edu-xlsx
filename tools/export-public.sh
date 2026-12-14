#!/usr/bin/env bash
# Чистая копия для публичного репозитория: только файлы из белого списка, без внутренних документов
# (журнал, контракты, отзывы, инструкции для ИИ) и без истории git. Использование:
#   bash tools/export-public.sh <папка>     — выгрузить HEAD в папку (папка должна быть пустой или новой)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:?укажите папку}"
mkdir -p "$OUT"
PERSONAL="/User[s]/|gmai[l]|Documents/GitHu[b]" # скобки — чтобы скрипт не находил сам себя
git archive HEAD .github .gitignore CHANGELOG.md CONTRIBUTING.md LICENSE LICENSE-CONTENT README.md README.en.md \
  README.pl.md TRANSLATING.md app assets build.sh datasets desktop docs/CONTENT-STYLE.md docs/screens macos tests tools \
  | tar -x -C "$OUT"
if grep -rIl -E "$PERSONAL" "$OUT" >/dev/null; then
  echo "✗ В копии найдены личные пути или почта:"; grep -rIl -E "$PERSONAL" "$OUT"; exit 1
fi
echo "✓ Копия в $OUT ($(find "$OUT" -type f | wc -l | tr -d ' ') файлов). Коммитьте от имени «edu.xlsx» с no-reply почтой GitHub владельца (ID+логин@users.noreply.github.com), не example.com: её GitHub приписывает чужому аккаунту."
