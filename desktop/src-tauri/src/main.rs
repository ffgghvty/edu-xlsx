// Оболочка edu.xlsx на Tauri 2 (этап 25) — Windows и Linux. Протокол тот же, что у macos/App.swift:
//   * прогресс и настройки — файл state.json в папке данных приложения (%APPDATA%\app.eduxlsx.desktop\ на Windows,
//     ~/.local/share/app.eduxlsx.desktop/ на Linux); до загрузки страницы он передаётся в window.__NATIVE_STATE__
//     (строкой JSON — её разбирает App.util.store, app/js/core/util.js);
//   * страница сохраняет состояние командой save_state; при закрытии окна оболочка просит снимок состояния
//     и закрывает окно после записи (или через 1,5 с, если страница не ответила);
//   * экспорт/импорт прогресса — системные окна сохранения/открытия (save_file / open_file, app/js/core/files.js);
//   * тема окна — set_theme (app/js/ui/theme.js).
// Навигация — только внутри приложения; сеть закрыта CSP (tauri.conf.json).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Duration;

use serde_json::{json, Value};
use tauri::{AppHandle, Manager, Theme, WebviewUrl, WebviewWindow, WebviewWindowBuilder, WindowEvent};
use tauri_plugin_dialog::DialogExt;

/// Импорт прогресса — не больше 5 МБ (как в оболочке macOS и в app/js/core/files.js).
const MAX_OPEN_BYTES: u64 = 5 * 1024 * 1024;
/// Состояние больше 20 МБ не пишем: это явно не прогресс.
const MAX_STATE_BYTES: usize = 20 * 1024 * 1024;

fn state_path(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_data_dir().ok().map(|dir| dir.join("state.json"))
}

/// Запись через временный файл: при сбое посреди записи старый state.json остаётся целым.
fn write_atomic(path: &PathBuf, text: &str) -> std::io::Result<()> {
    if let Some(dir) = path.parent() {
        fs::create_dir_all(dir)?;
    }
    let tmp = path.with_extension("json.tmp");
    fs::write(&tmp, text)?;
    fs::rename(&tmp, path)
}

fn is_json_object(text: &str) -> bool {
    matches!(serde_json::from_str::<Value>(text), Ok(Value::Object(_)))
}

fn write_state(app: &AppHandle, json_text: &str) -> Result<(), String> {
    if json_text.len() > MAX_STATE_BYTES {
        return Err("state is too big".into());
    }
    if !is_json_object(json_text) {
        return Err("state is not a JSON object".into());
    }
    let path = state_path(app).ok_or("no app data folder")?;
    write_atomic(&path, json_text).map_err(|e| e.to_string())
}

/// Скрипт до загрузки страницы: сохранённое состояние — строкой JSON (serde_json экранирует её как литерал JS,
/// никакой вставки произвольного текста в код). Повреждённый файл не передаём — страница возьмёт localStorage.
fn initial_state_script(app: &AppHandle) -> String {
    let saved = state_path(app)
        .and_then(|p| fs::read_to_string(p).ok())
        .filter(|text| text.len() <= MAX_STATE_BYTES && is_json_object(text));
    match saved {
        Some(text) => format!(
            "window.__NATIVE_STATE__ = {};",
            serde_json::to_string(&text).unwrap_or_else(|_| "null".into())
        ),
        None => String::new(),
    }
}

#[tauri::command]
fn save_state(app: AppHandle, json: String) -> Result<(), String> {
    write_state(&app, &json)
}

/// Ответ страницы на просьбу о снимке при закрытии окна: записать (если есть что) и закрыть.
#[tauri::command]
fn save_state_and_close(app: AppHandle, window: WebviewWindow, json: Option<String>) {
    if let Some(text) = json {
        let _ = write_state(&app, &text);
    }
    let _ = window.destroy();
}

#[tauri::command]
async fn save_file(app: AppHandle, name: String, text: String) -> Value {
    let picked = app
        .dialog()
        .file()
        .set_file_name(&name)
        .add_filter("JSON", &["json"])
        .blocking_save_file();
    let Some(file) = picked else {
        return json!({ "ok": false, "cancelled": true });
    };
    match file.into_path() {
        Ok(path) => match fs::write(&path, text) {
            Ok(()) => json!({ "ok": true, "path": path.to_string_lossy() }),
            Err(e) => json!({ "ok": false, "error": e.to_string() }),
        },
        Err(e) => json!({ "ok": false, "error": e.to_string() }),
    }
}

#[tauri::command]
async fn open_file(app: AppHandle) -> Value {
    let picked = app
        .dialog()
        .file()
        .add_filter("JSON", &["json"])
        .blocking_pick_file();
    let Some(file) = picked else {
        return json!({ "ok": false, "cancelled": true });
    };
    let path = match file.into_path() {
        Ok(p) => p,
        Err(e) => return json!({ "ok": false, "error": e.to_string() }),
    };
    match fs::metadata(&path) {
        Ok(meta) if meta.len() > MAX_OPEN_BYTES => return json!({ "ok": false, "error": "too big" }),
        Err(e) => return json!({ "ok": false, "error": e.to_string() }),
        _ => {}
    }
    let name = path.file_name().map(|n| n.to_string_lossy().to_string());
    match fs::read_to_string(&path) {
        Ok(text) => json!({ "ok": true, "text": text, "name": name }),
        Err(e) => json!({ "ok": false, "error": e.to_string() }),
    }
}

#[tauri::command]
fn set_theme(window: WebviewWindow, mode: String) {
    let theme = match mode.as_str() {
        "light" => Some(Theme::Light),
        "dark" => Some(Theme::Dark),
        _ => None,
    };
    let _ = window.set_theme(theme);
}

/// Страница приложения: tauri://localhost (Linux) или http(s)://tauri.localhost (Windows).
fn is_app_url(url: &tauri::Url) -> bool {
    url.scheme() == "tauri" || url.host_str() == Some("tauri.localhost") || url.scheme() == "about"
}

const SNAPSHOT_AND_CLOSE: &str = "(function () {\
  var s = null;\
  try { if (window.App && App.util && App.util.store && App.util.store.snapshot) s = App.util.store.snapshot(); } catch (e) {}\
  try { window.__TAURI__.core.invoke('save_state_and_close', { json: s }); } catch (e) {}\
})();";

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            save_state,
            save_state_and_close,
            save_file,
            open_file,
            set_theme
        ])
        .setup(|app| {
            let handle = app.handle().clone();
            let window = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                .title("edu.xlsx")
                .inner_size(1280.0, 840.0)
                .min_inner_size(720.0, 480.0)
                .initialization_script(&initial_state_script(&handle))
                .on_navigation(|url| is_app_url(url))
                .build()?;

            let closing = Arc::new(AtomicBool::new(false));
            let win = window.clone();
            window.on_window_event(move |event| {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    if closing.swap(true, Ordering::SeqCst) {
                        return; // второе нажатие «закрыть» — не мешаем
                    }
                    api.prevent_close();
                    if win.eval(SNAPSHOT_AND_CLOSE).is_err() {
                        let _ = win.destroy();
                        return;
                    }
                    let fallback = win.clone();
                    std::thread::spawn(move || {
                        std::thread::sleep(Duration::from_millis(1500));
                        let _ = fallback.destroy();
                    });
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running edu.xlsx");
}
