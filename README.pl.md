# edu.xlsx

[Русский](README.md) · [English](README.en.md) · **Polski**

Trenażer Excela offline: **kurs** od podstaw do poziomu zaawansowanego, **leksykon** i **praktyka**. Formuły
piszesz i sprawdzasz bezpośrednio w aplikacji na mini-arkuszu — dzięki własnemu silnikowi formuł, bez internetu
i bez instalowania Excela. Zadania z tabel przestawnych, wykresów i Power Query wykonujesz w prawdziwym Excelu,
a odpowiedź sprawdzasz w aplikacji.

> Interfejs jest dostępny po polsku; kurs i leksykon są na razie po rosyjsku i angielsku
> (polskie tłumaczenie treści jest w planach).

![Strona główna](docs/screens/home.png)

## Co jest w środku
- **Kurs** — 18 modułów, 99 lekcji: okno Excela, formaty, formuły i odwołania, funkcje, wyszukiwanie (XLOOKUP),
  tabele, tablice dynamiczne, LET i LAMBDA, tabele przestawne, Power Query, model danych, automatyzacja oraz
  egzaminy próbne MO-200/MO-201.
- **Praktyka** — 293 zadania. Rozwiązanie jest sprawdzane po wyniku — na widocznych danych i na ukrytych wariantach,
  więc formuła „dopasowana” do liczb nie przejdzie. Podpowiedzi krok po kroku, omówienia, powtórki, punkty i poziomy.
- **Leksykon** — 267 artykułów: funkcje, możliwości, interfejs, błędy, skróty klawiszowe Mac i Windows,
  ściągi do druku. Wyszukiwanie — ⌘K / Ctrl+K.
- **Czysty arkusz** — dowolne formuły bez sprawdzania.
- **Języki** — interfejs po rosyjsku, angielsku i polsku. Nazwy Excela (karty, przyciski, funkcje) są zawsze
  po angielsku, tak jak w programie.

| Lekcja (ciemny motyw) | Zadanie na mini-arkuszu |
|---|---|
| ![Lekcja](docs/screens/lesson.png) | ![Zadanie](docs/screens/task.png) |

## Instalacja
Gotowe pliki są na stronie [Releases](../../releases) (sekcja Assets).

**Wymagania:** Windows 10 lub 11 (64-bitowy; Windows 7 i 8 nie są obsługiwane); macOS 11 Big Sur lub nowszy, Intel albo
Apple silicon; 64-bitowy Linux, Ubuntu 22.04 / Debian 12 lub nowszy. W starszym systemie otwórz program w przeglądarce (niżej).

### Windows
1. Pobierz `edu-xlsx_1.0.0_x64-setup.exe` i uruchom. Uprawnienia administratora nie są potrzebne — program instaluje
   się dla bieżącego użytkownika. (`.msi` instaluje program dla wszystkich użytkowników i wymaga uprawnień administratora.)
2. Program nie jest podpisany płatnym certyfikatem, więc Windows SmartScreen pokaże komunikat „System Windows
   ochronił ten komputer”. Kliknij **Więcej informacji → Uruchom mimo to**.

### Linux
- **AppImage:** pobierz `edu-xlsx_1.0.0_amd64.AppImage`, nadaj prawo wykonywania i uruchom:
  `chmod +x edu-xlsx_1.0.0_amd64.AppImage && ./edu-xlsx_1.0.0_amd64.AppImage`
- **Debian / Ubuntu:** `sudo apt install ./edu-xlsx_1.0.0_amd64.deb`

### macOS
- Pobierz `edu-xlsx-mac.zip` (jeśli jest w wydaniu), rozpakuj i przenieś `edu-xlsx.app` do folderu Aplikacje.
  Program nie jest podpisany, więc przy pierwszym uruchomieniu macOS go nie otworzy: kliknij ikonę prawym
  przyciskiem → **Otwórz → Otwórz**. W nowszych wersjach macOS: **Ustawienia systemowe → Prywatność i
  ochrona → Otwórz mimo to**.
- Albo zbuduj samodzielnie (potrzebne są tylko darmowe Xcode Command Line Tools: `xcode-select --install`):
  `./build.sh --install`.

### Bez instalacji — w przeglądarce
Pobierz kod źródłowy (Code → Download ZIP), rozpakuj i otwórz `app/index.html` w Chrome, Edge, Firefox lub Safari.
Wszystko działa tak samo; postępy są zapisywane w przeglądarce.

## Offline i prywatność
Program niczego nie pobiera i nigdzie nic nie wysyła: bez analityki, reklam i kont. Postępy są zapisywane tylko na
Twoim komputerze. (Instalator dla Windows w razie potrzeby pobiera od Microsoftu składnik WebView2, na którym działa
okno programu.) Aby je przenieść, użyj **Ustawienia → Eksport i import**.

## Dla programistów
`app/` to czysty HTML/CSS/JS bez bundlera i zależności. Testy: `bash tests/run-all.sh` (`--fast` — bez testów
w przeglądarce). Jak pomóc — [CONTRIBUTING.md](CONTRIBUTING.md), jak tłumaczyć — [TRANSLATING.md](TRANSLATING.md),
historia wersji — [CHANGELOG.md](CHANGELOG.md).

## Licencja
- Kod programu — [MIT](LICENSE).
- Materiały edukacyjne (lekcje, zadania, leksykon, teksty, dane przykładowe) — [CC BY-SA 4.0](LICENSE-CONTENT):
  można je kopiować i przerabiać z podaniem autorstwa i na tych samych warunkach.

## Zastrzeżenia
edu.xlsx to niezależny projekt edukacyjny tworzony przez indywidualnego programistę. Program i materiały są udostępniane „tak, jak są”, bez jakichkolwiek gwarancji; w zakresie dozwolonym przez prawo autor nie ponosi odpowiedzialności za skutki ich użycia. Silnik formuł odtwarza działanie Excela tylko w przybliżeniu — ważne obliczenia sprawdzaj w samym Excelu. Wszystkie imiona i nazwiska, firmy, numery telefonów i inne dane w przykładach są fikcyjne; wszelkie podobieństwo jest przypadkowe.

Microsoft i Excel są znakami towarowymi Microsoft Corporation. edu.xlsx to niezależny projekt, niepowiązany
z Microsoft i przez nią niezatwierdzony.
