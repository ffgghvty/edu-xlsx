#!/usr/bin/env bash
# Сборка «edu-xlsx.app» (в Dock и меню — «edu.xlsx»; имя файла без точки, чтобы не походить на «двойное расширение»).
#
#   ./build.sh              — собрать в build/
#   ./build.sh --install    — собрать и скопировать в /Applications
#   ./build.sh --run        — собрать и сразу запустить
#   ./build.sh --universal  — собрать сразу под Apple Silicon и Intel (можно вместе
#                             с --install / --run, например: ./build.sh --universal --install)
#
# На Mac с Apple Silicon приложение собирается под arm64, даже если Терминал
# запущен через Rosetta (тогда `uname -m` ошибочно показывает x86_64).
#
# Нужны только Xcode Command Line Tools (бесплатно):  xcode-select --install
set -euo pipefail
cd "$(dirname "$0")"

APP_NAME="edu-xlsx"
EXEC="EduXlsxTrainer"
APP="build/$APP_NAME.app"
MIN_MACOS="11.0"

ACTION=""
UNIVERSAL=0
for arg in "$@"; do
  case "$arg" in
    --install|--run) ACTION="$arg" ;;
    --universal) UNIVERSAL=1 ;;
    *)
      echo "Неизвестный параметр: $arg"
      echo "Варианты: --install, --run, --universal"
      exit 1
      ;;
  esac
done

if ! command -v swiftc >/dev/null 2>&1; then
  echo "Не найден компилятор Swift. Установите Xcode Command Line Tools:"
  echo "  xcode-select --install"
  exit 1
fi

# Настоящая архитектура процессора, а не та, под которой запущен Терминал.
is_apple_silicon() {
  local brand arm
  brand="$(sysctl -n machdep.cpu.brand_string 2>/dev/null || true)"
  arm="$(sysctl -n hw.optional.arm64 2>/dev/null || true)"
  [[ "$brand" == *Apple* || "$arm" == "1" ]]
}

if is_apple_silicon; then
  HOST_ARCH="arm64"
else
  HOST_ARCH="x86_64"
fi
if [ "$(uname -m)" != "$HOST_ARCH" ]; then
  echo "ℹ Терминал работает как $(uname -m) (Rosetta), процессор — $HOST_ARCH. Собираем под $HOST_ARCH."
fi

if [ "$UNIVERSAL" = 1 ]; then
  ARCHS=(arm64 x86_64)
else
  ARCHS=("$HOST_ARCH")
fi

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

compile() { # $1 — архитектура, $2 — путь к результату
  swiftc -O -swift-version 5 -parse-as-library \
    -target "$1-apple-macos$MIN_MACOS" \
    -framework Cocoa -framework WebKit \
    macos/App.swift \
    -o "$2"
}

if [ "${#ARCHS[@]}" -eq 1 ]; then
  echo "→ Компиляция (${ARCHS[0]})…"
  compile "${ARCHS[0]}" "$APP/Contents/MacOS/$EXEC"
else
  SLICES=()
  for arch in "${ARCHS[@]}"; do
    echo "→ Компиляция ($arch)…"
    compile "$arch" "build/$EXEC-$arch"
    SLICES+=("build/$EXEC-$arch")
  done
  echo "→ Склейка в универсальный файл (lipo)…"
  lipo -create "${SLICES[@]}" -output "$APP/Contents/MacOS/$EXEC"
  rm -f "${SLICES[@]}"
fi

echo "→ Ресурсы…"
cp macos/Info.plist "$APP/Contents/Info.plist"
cp -R app "$APP/Contents/Resources/web"
# Служебное не тащим в бандл.
find "$APP/Contents/Resources/web" -name ".DS_Store" -delete 2>/dev/null || true
if [ ! -f "$APP/Contents/Resources/web/index.html" ]; then
  echo "Нет web/index.html в бандле — проверьте папку app/"
  exit 1
fi

if [ -f macos/AppIcon.png ] && command -v iconutil >/dev/null 2>&1; then
  ICONSET="build/AppIcon.iconset"
  rm -rf "$ICONSET" && mkdir -p "$ICONSET"
  for size in 16 32 128 256 512; do
    sips -z $size $size macos/AppIcon.png --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
    sips -z $((size * 2)) $((size * 2)) macos/AppIcon.png --out "$ICONSET/icon_${size}x${size}@2x.png" >/dev/null
  done
  iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"
  rm -rf "$ICONSET"
fi

# Локальная подпись (ad-hoc), чтобы macOS спокойно запускала приложение.
# Расширенные атрибуты (Finder info, карантин) мешают подписи. Если папка проекта лежит в iCloud Drive
# (Документы), синхронизация снова добавляет их к бандлу, поэтому подписываем копию во временной папке
# вне iCloud и возвращаем готовый бандл обратно (ditto сохраняет подпись).
SIGN_DIR="$(mktemp -d)"
ditto "$APP" "$SIGN_DIR/$APP_NAME.app"
xattr -cr "$SIGN_DIR/$APP_NAME.app" 2>/dev/null || true
if codesign --force --deep --sign - "$SIGN_DIR/$APP_NAME.app" >/dev/null 2>&1; then
  rm -rf "$APP"
  ditto "$SIGN_DIR/$APP_NAME.app" "$APP"
else
  echo "⚠ Подписать не удалось — приложение соберётся, но macOS может спросить разрешение при запуске."
fi
rm -rf "$SIGN_DIR"

BUILT_ARCHS="$(lipo -archs "$APP/Contents/MacOS/$EXEC" 2>/dev/null || echo "${ARCHS[*]}")"
echo "✓ Готово: $APP"
echo "  Архитектура: $BUILT_ARCHS"

case "$ACTION" in
  --install)
    # Закрываем запущенную программу (старый и новый идентификатор): иначе старое окно продолжит писать
    # прогресс в прежнюю папку, а новое скопирует его раньше и разойдётся с ним.
    for BID in local.excel-library local.edu-xlsx.trainer; do
      osascript -e "tell application id \"$BID\" to quit" >/dev/null 2>&1 || true
    done
    for _ in 1 2 3 4 5 6 7 8 9 10; do
      pgrep -x ExcelLibrary >/dev/null 2>&1 || pgrep -x "$EXEC" >/dev/null 2>&1 || break
      sleep 0.5
    done
    rm -rf "/Applications/$APP_NAME.app"
    cp -R "$APP" /Applications/
    echo "✓ Установлено в /Applications/$APP_NAME.app"
    if [ -d "/Applications/Excel Library.app" ]; then
      # Старая версия (до 1.0) — убираем в Корзину, чтобы не путать. Прогресс из её папки
      # ~/Library/Application Support/Excel Library/ новая версия копирует к себе при первом запуске.
      mv "/Applications/Excel Library.app" "$HOME/.Trash/Excel Library $(date +%Y%m%d-%H%M%S).app" \
        && echo "✓ Старая версия «Excel Library.app» перемещена в Корзину (прогресс перенесётся при первом запуске)." \
        || echo "ℹ Старая версия «Excel Library.app» тоже лежит в /Applications — удалите её вручную (прогресс сохранится)."
    fi
    open "/Applications/$APP_NAME.app"
    ;;
  --run)
    open "$APP"
    ;;
esac
