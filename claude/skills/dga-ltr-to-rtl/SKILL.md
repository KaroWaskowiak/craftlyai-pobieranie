---
name: "dga-ltr-to-rtl"
description: "Przenoszenie widoków/ekranów z LTR (EN) na RTL (arabski) zgodnie z DGA Platforms Code (PC 1.0 Components, Foundations, Icons). Używaj przy każdym 'przenieś na arabski', 'zrób wersję RTL', 'zmirroruj widok'."
---

# DGA Platforms Code — konwersja LTR → RTL

Reguły wyciągnięte z produkcyjnych bibliotek DGA (Saudi Digital Government Authority):
- Components: PC 1.0 Components – Desktop
- Icons: 4031 zestawów ikon, propsy `Style` / `Type`
- Foundations: zmienne + style

Odnośniki do tych plików podaje użytkownik. Zapytaj o nie, jeśli biblioteki nie są podłączone do pliku.

Ładuj razem z `figma-use` (mechanika Plugin API). Ten skill to wiedza domenowa.

## 0. Zasada nadrzędna
Widok RTL = **ta sama struktura, te same tokeny, te same style** co LTR. Zmienia się tylko: wariant `RTL`, kolejność dzieci, wyrównania, asymetryczne paddingi, pozycje absolutne, tekst i ikony kierunkowe. Nigdy nie odpinaj tokenów ani stylów, nigdy nie hardkoduj wartości.

## 1. Instancje komponentów DGA — przełącz wariant, nie przebudowuj
Prawie każdy komponent ma wariant kierunku. **Nazwa i wartości są niespójne** — zawsze czytaj `componentPropertyDefinitions` i mapuj:
- `RTL: False|True` (większość), `RTL: no|yes` (Card, List item, Progress Indicator, File Upload/Multiple), `RTL: No|Yes` (Progress Bar, Slider, Structured List, Second Nav Header), `RTL: Ar|En` (_Textarea-Scrollbar), `Direction: Right|Left` (Carousel Arrows — to kierunek strzałki, nie język).
- Helper: `isRTL = v => /^(true|yes|ar)$/i.test(v)`; klucz = `Object.keys(defs).find(k => /^rtl/i.test(k))`.
- Bez wariantu RTL: Avatar, Avatar Group, Button-Close, Checkbox, Radio (same kontrolki — ale `Checkbox Label`/`Radio Label` mają RTL), Divider, Loading, Pagination, Rating, Date cell, Carousel, Structured List (kontener), Table Header Cell - Sort/Filter, Help Icon, Trailing Icon, Item Icon, Header Menu, Gov_Logo. Te elementy mirrorujesz przez pozycję w rodzicu (sekcja 2), a Pagination ręcznie: odwróć kolejność dzieci i zamień strzałki prev/next.
- `instance.setProperties({[rtlKey]: 'True'})` (wartość wg mapy). Sprawdź, że overrides tekstu przetrwały.
- **Tekst**: komponenty mają osobne propsy `Text EN` i `Text AR` (TEXT). W RTL wypełniaj `Text AR` — nie nadpisuj `characters` na warstwie.

## 2. Własne ramki (layouty, sekcje, ekrany) — reguły mirroringu
Figma nie ma auto-mirroringu auto-layoutu. Dla każdej ramki auto-layout:

| Właściwość | LTR → RTL |
|---|---|
| Kolejność dzieci w `HORIZONTAL` | pełne odwrócenie (`[A,B,C]→[C,B,A]`); elementy `absolute` zostają na swoim indeksie |
| `primaryAxisAlignItems` (HORIZONTAL) | `MIN↔MAX`; `CENTER`, `SPACE_BETWEEN` bez zmian |
| `counterAxisAlignItems` (VERTICAL) | `MIN↔MAX` (kolumny wyrównane do prawej) |
| `paddingLeft ↔ paddingRight` | zamień **wartości i bindingi tokenów** (np. `spacing-xl`/`spacing-6xl` zamieniają się stronami) |
| `VERTICAL` stack | kolejność bez zmian, tylko wyrównanie |
| Tekst `textAlignHorizontal` | `LEFT→RIGHT`; `CENTER` zostaje (DGA czasem daje RIGHT — zostaw CENTER, jeśli to badge/tag) |
| `layoutPositioning=ABSOLUTE` | constraint poziomy `MIN↔MAX` (`STRETCH`, `CENTER` bez zmian); x = szerokość rodzica − x − w |
| Ramki bez auto-layoutu | x' = W − x − w dla każdego dziecka |

Przykłady z biblioteki: Button `[Leading Icon, Text wrapper, Trailing icon]→[Trailing icon, Text wrapper, Leading Icon]`; Text Input `[Prefix, Icon-Text-stack, Suffix]→[Suffix, …, Prefix]`; Nav Header `[Logo & Menu Items, Actions]→[Actions, Logo & Menu Items]`, Actions `pa MAX→MIN`; Modal Actions `pa MAX→MIN`; Tab/TOC selection indicator, Notification vertical line, Table col divider, Nav Drawer border: absolute `MIN↔MAX`; Switch thumb x 4→28 (pozycja start/end, nie flip).

**Wyjątek kolejności:** Horizontal/Vertical Tab — `[Leading Icon, Tab title, Selection indicator]→[Tab title, Leading Icon, Selection indicator]` (indicator absolutny zostaje ostatni). Modal Actions: `[Tertiary, Primary+Secondary]→[Primary, Secondary, Tertiary]` — primary zawsze przy krawędzi startowej czytania.

## 3. Nigdy Flip Horizontal na tekście i ikonach
Flip odwraca glify. Jedyny dopuszczalny flip: czysto geometryczny element bez kierunku tekstu (np. `.Resize handler` w Textarea). Uwaga: DGA w `Notification` ma flip+rotacja −180 na kontenerze tekstu (podwójna transformacja = netto brak odbicia) — to hack, nie kopiuj go; używaj reorder + align.

## 4. Ikony
- Biblioteka ikon nie ma wariantu RTL — mirror = **podmiana na lustrzany komponent** z pary `-left-`/`-right-` (np. `arrow-right-01-round ↔ arrow-left-01-round`, `arrow-right-02 ↔ arrow-left-02`, `arrow-turn-backward ↔ arrow-turn-forward`, `laurel-wreath-left ↔ right`). Zachowaj `Style`/`Type` wariantu ikony i kolor (token).
- Mirroruj: strzałki/chevrony poziome, back/forward, prev/next, separator breadcrumb, undo/redo, ikony list/wcięć/wyrównania tekstu, send/reply, login/logout.
- Nie mirroruj: chevron-down/up, plus, x, check, add-circle, ikony obiektów (plik, kalendarz, chmura), logo, `link-04`, external-link (konwencja), ikony z tekstem łacińskim/cyframi, zegar, odtwarzacz media.
- DGA niespójność: Breadcrumb poprawnie zmienia `arrow-right-01-round → old-chevron-left`, ale Button/Modal Actions/Table w RTL zostawiają `arrow-right-02`. **Przy konwersji widoków zawsze mirroruj strzałki kierunkowe** (standard RTL), a niespójność biblioteki zgłoś użytkownikowi.
- Pagination i Carousel: zamień strzałki prev/next (Carousel Arrows `Direction: Left↔Right`).

## 5. Tokeny i style (Foundations)
- Kolekcje: `Primitives` (Values), `Themes` (Light/Dark, 364 — Background/Text/Border/Icon/Button/Link/Tag/Form/Controls/Table/Stepper/Tooltip/Alpha/Global), `Spacing` (Desktop/Tablet/Mobile, 104 — Global/spacing-none…11xl + tokeny komponentowe), `Radius` (Desktop/Tablet/Mobile), `Widths`, `Containers`.
- **Brak trybu językowego** w zmiennych — RTL nie zmienia żadnego tokenu koloru/spacingu/radiusa. Tryb Themes i Spacing przenosisz bez zmian.
- Tokeny z `left`/`right` w nazwie (np. `Form/Input-container-padding-left`, `Form/Prefix-Suffix-padding-left/right`) — w RTL token „left” trafia na `paddingRight` (zamieniasz binding, nie wartość).
- Typografia: jedna rampa stylów dla obu języków — `Display 2xl…xs`, `Text xl…2xs` × `Regular/Medium/Semibold/Bold` (+ italic/underlined). Font: **IBM Plex Sans Arabic** (również dla EN). Nie ma osobnych stylów `Arabic/`; RTL używa tego samego stylu co LTR. Kursywa (`… italic`) nie istnieje w arabskim — w RTL zamień na odpowiednik bez italic.
- Line-height zawsze z stylu (np. 16/24, 14/20) — nie zmieniaj na Auto.
- Effect styles (`Shadows/shadow-*`, `Backdrop blurs/*`): cień z offsetem X ≠ 0 → zaneguj X w RTL (domyślnie DGA ma X=0, więc zwykle bez zmian). Grid styles bez zmian.

## 6. Treść
- Liczby: zostaw cyfry zgodnie z oryginałem (DGA używa cyfr zachodnich `12 تقيم`); zapytaj, jeśli projekt wymaga cyfr arabsko-indyjskich.
- Numeracja listy: `1-` → `-1`, `a-` → `أ-`.
- Teksty łacińskie wewnątrz arabskiego (e-mail, URL, kody) zostają LTR, wyrównane do prawej.
- Saudyjski symbol riyala (U+20C1) zawsze po lewej stronie liczby, także w RTL.
- Daty/kalendarz: kolumny dni od prawej (sobota/niedziela wg wyboru w projekcie).

## 7. Workflow konwersji ekranu
1. Read-only: zmapuj drzewo (`get_metadata`), wypisz instancje DGA z ich kluczem RTL, własne ramki, ikony kierunkowe.
2. Zduplikuj ekran obok (x + szerokość + 200), nazwa `<nazwa> — AR`.
3. Instancje DGA → przełącz wariant RTL, ustaw `Text AR` / treść arabską.
4. Własne ramki → odwróć dzieci HORIZONTAL, zamień align, paddingi (z bindingami), constrainty absolutne, x w ramkach bez AL.
5. Ikony kierunkowe → swap na lustrzane.
6. Weryfikacja: screenshot EN i AR obok siebie; sprawdź, że wysokości ramek są identyczne, nic nie jest ucięte, wszystkie bindingi zmiennych i style tekstu nadal podpięte (`boundVariables`, `textStyleId`).

## 8. Gotcha środowiskowe
- **IBM Plex Sans Arabic nie jest dostępny w zdalnym środowisku `use_figma`** (`loadFontAsync` → "font family does not exist"). Każda operacja wymagająca załadowania fontu (edycja `characters`, `appendChild` instancji z tekstem, `setProperties` z tekstem) się wywali. Rozwiązania: praca przez desktop Figma z lokalnie zainstalowanym fontem / font org-uploaded, albo operacje tylko strukturalne (reorder, align, padding) bez dotykania tekstu. Sprawdź dostępność na starcie: `listAvailableFontsAsync()`.
- Nieudany skrypt `use_figma` jest wycofywany w całości — nie zostawia osieroconych instancji.
- Strony ładuj przez `await page.loadAsync()` gdy trzeba czytać wiele stron w jednym wywołaniu (tylko odczyt).

## 9. Niespójności w DGA do pamiętania (nie powielaj)
- Wartości wariantu RTL: False/True vs no/yes vs No/Yes vs Ar/En.
- Radio Label: helper padding LTR 48 / RTL 40 (asymetria — w widokach trzymaj wartość z LTR po zamianie stron).
- Strzałki w Button/Modal Actions/Table nie mirrorowane w RTL.
- Status Tag: tekst `CENTER→RIGHT`.
- Notification: flip + rotate −180 zamiast reorder.