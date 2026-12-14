# edu.xlsx

[Русский](README.md) · **English** · [Polski](README.pl.md)

An offline Excel trainer: a **course** from the basics to advanced topics, a **reference** and **practice**. You write
formulas and get them checked right in the app on a mini sheet — powered by its own formula engine, with no internet
and no Excel installation needed. Tasks on PivotTables, charts and Power Query are done in real Excel, then you check
your answer in the app.

![Home page](docs/screens/home.png)

## What's inside
- **Course** — 18 modules, 99 lessons: the Excel window, formats, formulas and references, functions, lookups
  (XLOOKUP), tables, dynamic arrays, LET and LAMBDA, PivotTables, Power Query, the Data Model, automation, and
  MO-200/MO-201 practice exams.
- **Practice** — 293 tasks. Your answer is checked by its result — on the visible data and on hidden variants, so a
  formula "fitted" to the numbers will not pass. Step-by-step hints, worked solutions, spaced review, points and levels.
- **Reference** — 267 articles: functions, features, the interface, errors, Mac and Windows shortcuts, printable cheat
  sheets. Search with ⌘K / Ctrl+K.
- **Blank sheet** — free-form formulas without checking.
- **Languages** — the interface is in Russian, English and Polish; the course and reference are in Russian and
  English. Excel names (tabs, buttons, functions) are always in English, as in the program.

| Lesson (dark theme) | Task on the mini sheet |
|---|---|
| ![Lesson](docs/screens/lesson.png) | ![Task](docs/screens/task.png) |

## Installation
Ready-made files are on the [Releases](../../releases) page (the Assets section).

**Requirements:** Windows 10 or 11 (64-bit; Windows 7 and 8 are not supported); macOS 11 Big Sur or later, Intel or Apple
silicon; 64-bit Linux, Ubuntu 22.04 / Debian 12 or later. On an older system, use the program in a browser (see below).

### Windows
1. Download `edu-xlsx_1.0.0_x64-setup.exe` and run it. No administrator rights needed — it installs for the current
   user. (The `.msi` installs for all users and needs administrator rights.)
2. The program is not signed with a paid certificate, so Windows SmartScreen will say "Windows protected your PC".
   Click **More info → Run anyway**.

### Linux
- **AppImage:** download `edu-xlsx_1.0.0_amd64.AppImage`, make it executable and run it:
  `chmod +x edu-xlsx_1.0.0_amd64.AppImage && ./edu-xlsx_1.0.0_amd64.AppImage`
- **Debian / Ubuntu:** `sudo apt install ./edu-xlsx_1.0.0_amd64.deb`

### macOS
- Download `edu-xlsx-mac.zip` (if the release has it), unzip it and move `edu-xlsx.app` to Applications. The program
  is not signed, so macOS will refuse to open it the first time: right-click the icon → **Open → Open**. On newer
  macOS versions: **System Settings → Privacy & Security → Open Anyway**.
- Or build it yourself (only the free Xcode Command Line Tools are needed: `xcode-select --install`):
  `./build.sh --install`.

### No installation — in a browser
Download the source code (Code → Download ZIP), unzip it and open `app/index.html` in Chrome, Edge, Firefox or Safari.
Everything works the same; progress is stored in the browser.

## Offline and private
The program downloads nothing and sends nothing anywhere: no analytics, no ads, no accounts. Your progress stays on
your computer. (The Windows installer may download Microsoft WebView2, which the program window runs on, if it is
missing.) To move it, use **Settings → Export and import**.

## For developers
`app/` is plain HTML/CSS/JS with no build step and no dependencies. Checks: `bash tests/run-all.sh` (`--fast` skips
the browser tests). How to help — [CONTRIBUTING.md](CONTRIBUTING.md), how to translate —
[TRANSLATING.md](TRANSLATING.md), version history — [CHANGELOG.md](CHANGELOG.md).

## License
- Program code — [MIT](LICENSE).
- Learning content (lessons, tasks, reference, texts, sample data) — [CC BY-SA 4.0](LICENSE-CONTENT): you may copy and
  adapt it with attribution, under the same license.

## Disclaimer
edu.xlsx is an independent learning project by an individual developer. The program and materials are provided “as is”, without warranty of any kind; to the extent permitted by law, the author is not liable for any consequences of their use. The formula engine reproduces Excel's behaviour only approximately — check important calculations in Excel itself. All names, companies, phone numbers and other data in the examples are fictional; any resemblance is coincidental.

Microsoft and Excel are trademarks of Microsoft Corporation. edu.xlsx is an independent project and is not affiliated
with or endorsed by Microsoft.
