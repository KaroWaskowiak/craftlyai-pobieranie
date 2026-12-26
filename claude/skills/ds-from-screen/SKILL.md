---
name: ds-from-screen
description: Zbuduj nowy design system od zera na podstawie jednego widoku (ekranu w Figmie, adresu strony www albo zrzutu ekranu) — najpierw plik biblioteki Foundations z primitywami, potem osobny plik produktowy z semantyką i tokenami komponentów, zaaliasowany do Foundations. Użyj tego skilla zawsze, gdy użytkownik daje pojedynczy ekran / makietę / stronę i chce z tego "wyciągnąć tokeny", "zrobić fundament", "zbudować DS dla nowego projektu", "postawić bibliotekę", "stworzyć foundations", "zrobić semantyki", albo mówi "mam tylko jeden widok, zacznijmy od niego". Odpala się też, gdy pada nazwa nowego produktu/marki bez istniejącego pliku DS, gdy trzeba stworzyć NOWY plik biblioteki w Figmie, albo gdy trzeba znormalizować surowe wartości z makiety (kolory, odstępy, rozmiary fontu, promienie, cienie) do skal primitywów. Nie używaj do dodawania pojedynczych tokenów do istniejącego, dojrzałego systemu ani do audytu cudzej biblioteki — ten skill jest wyłącznie o zimnym starcie od pustego pliku.
---

# DS from Screen — zimny start systemu z jednego widoku

Pipeline: **jeden widok → inwentarz surowych wartości → propozycja skal → plik Foundations → publikacja (ręczna) → plik produktowy z semantyką → retokenizacja widoku źródłowego jako test.**

Skill jest samodzielny — nie wymaga żadnej istniejącej biblioteki, pliku ani wcześniejszych ustaleń.

## Zasada nadrzędna

**Nie wymyślasz wartości.** Wszystko, co trafia do primitywów, pochodzi z odczytu widoku albo z jawnej decyzji użytkownika. Wartość „dosypana" dla kompletności skali (brakujący krok rampy, brakujący `spacing`) musi być **oznaczona w tabeli jako `[interpolowana]`** i zaakceptowana, zanim powstanie zmienna.

Jeden widok to **za mało danych na kompletny system**. Skill ma dawać kompletny *fundament* i jawną listę dziur, nie udawać pełnego DS.

## Warstwy i konwencje nazw (komplet — skill nie odsyła nigdzie indziej)

**Trzy warstwy, zależność ściśle jednokierunkowa: Primitives → Semantic → Component.**

| Warstwa | Wie o | Nigdy nie wie o | Przykład |
|---|---|---|---|
| Primitive | surowej wartości | zastosowaniu, elemencie UI, marce | `Dimension/d-2 (8px)` = 8 |
| Semantic | roli/przeznaczeniu | który komponent tego używa | `Spacing/spacing-4` → alias do `d-2` |
| Component | elemencie UI i jego stanach | — (liść) | `Input/Border/Focus` |

Test stosowany przy **każdej** zmiennej: *„czy ta zmienna wie, do czego służy?"*. Jeśli primitive ma w nazwie pojęcie UI (`border-radius`, `heading`, `padding`) — zła warstwa.

Dwa niezależne pola nazwy w Figmie, wypełniasz oba:

| Pole | Format | Przykład |
|---|---|---|
| Display name | hierarchicznie z `/`, kropka zabroniona → `_` | `Color/Background/Primary`, `Dimension/d-2_5 (10px)` |
| Code Syntax (WEB) | flat kebab-case, tak jak trafi do CSS | `color-background-primary` |

Reszta:
- **Komponenty**: PascalCase, bez spacji i myślników (`RadioButton`) — JSX rozpoznaje wielką literę jako komponent, nie tag HTML.
- **Property wariantu**: PascalCase, nazwa i wartości, nazwa w liczbie pojedynczej i mówiąca, co się zmienia (`State=Default`, `Size=Medium`, `Device=Desktop`). Jedna property = jedna oś.
- **Property komponentu** (text / boolean / instance swap): camelCase — to realne propsy w JS (`labelText`, `leadingIcon`).
- **Skale liczbowe z lukami** (`spacing-4`, `radius-450`): wartość „pomiędzy" dostaje numer pośredni, istniejących nie przenumerowujesz nigdy. Skala jakościowa (`sm`/`md`/`lg`) nie przyjmie wartości pośredniej bez brzydkiej nazwy — dlatego liczby. Wyjątek: świadomie zamknięty, kuratorowany zestaw (jak stałe style typograficzne w Material Design) to inna filozofia, wymieniająca elastyczność na twardą spójność. Zapytaj, którego kompromisu użytkownik chce, zamiast zakładać.

## Bramki (nie przechodź dalej bez zielonego światła)

| # | Bramka | Czego nie robisz przed jej przejściem |
|---|---|---|
| G1 | Typ wejścia + zasięg (ile marek) ustalone | nie skanujesz |
| G2 | Tabela propozycji skal zaakceptowana przez użytkownika | nie tworzysz żadnej zmiennej |
| G3 | Plik Foundations **opublikowany ręcznie** i włączony w pliku produktowym | nie tworzysz aliasów REMOTE |
| G4 | Audyt „zero surowych wartości" w Semantic/Color przeszedł | nie budujesz komponentów ani dokumentacji |

G3 jest twarda technicznie, nie tylko proceduralnie: `figma.variables.importVariableByKeyAsync` zwróci błąd, dopóki biblioteka nie jest opublikowana i włączona. Publikacji nie da się zrobić z API — nigdy.

---

## Faza 0 — wejście i zakres

Zadaj te pytania **zanim cokolwiek odczytasz** (jednym pytaniem, nie serią):

1. **Co jest wejściem?**
   - ramka/strona w Figmie (`fileKey` + `nodeId` z URL-a) — **preferowane**, jedyne źródło z twardymi liczbami;
   - adres strony www — liczby z `getComputedStyle`, wymaga konektora przeglądarki;
   - zrzut ekranu — **tylko kolory są wiarygodne**; odstępy i rozmiary są zgadywane, każda liczba idzie do tabeli jako `[szacowana]`.
2. **Jedna marka czy więcej w planie?** Jedna marka i brak planów na drugą → **jeden plik, bez osobnego Foundations**. Rozbicie na dwa pliki kosztuje ręczną publikację i ma sens dopiero przy drugim konsumencie. Jeżeli użytkownik mimo to chce dwa pliki (bo tak wygląda reszta organizacji) — zrób dwa, ale powiedz, że to koszt świadomy.
3. **Nazwa produktu, rodzina fontu, breakpointy** — jeśli nie wynikają z widoku.

Wynik fazy: jedno zdanie podsumowania („dwa pliki — Foundations + produktowy; wejście = ramka `1:23` w `abc…`; font i paleta z widoku") i dopiero potem robota.

---

## Faza 1 — inwentaryzacja (read-only, nic nie tworzysz)

Uruchom skaner przez `use_figma` na pliku źródłowym. Gotowy skrypt: **`scripts/scan-frame.js`** — wklej, podmień `NODE_ID`, uruchom.

Skaner zbiera z każdego węzła w poddrzewie:

| Kategoria | Co czyta |
|---|---|
| Kolory | `fills` / `strokes` typu SOLID → hex + alpha + licznik wystąpień + role (fill/stroke/text) |
| Typografia | `fontSize`, `fontName.family`, `fontName.style`, `lineHeight`, `letterSpacing`, `textCase` |
| Odstępy | `itemSpacing`, `counterAxisSpacing`, `paddingTop/Right/Bottom/Left` (tylko auto-layout) |
| Promienie | `cornerRadius` + 4 rogi osobno (uwaga na `figma.mixed`) |
| Obrysy | `strokeWeight`, `strokeAlign` |
| Cienie | `effects` typu `DROP_SHADOW` / `INNER_SHADOW` → offset, radius, spread, kolor, alpha |
| Ikony | rozmiary węzłów, których nazwa albo rodzic pasuje do `icon`/`ikona`/`ic-` |

Dla wejścia webowego zamiast tego: `references/01-ekstrakcja.md`, sekcja „Strona www".

**Wynik fazy 1 to surowy JSON + tabela częstości.** Nie normalizuj jeszcze. Pokaż użytkownikowi, ile jest unikalnych wartości w każdej kategorii — to jest pierwsza informacja diagnostyczna („17 różnych odcieni szarości" mówi wszystko o stanie makiety).

---

## Faza 2 — normalizacja i propozycja skal (**bramka G2**)

Przepuść JSON ze skanu przez **`scripts/analyze-scan.py`**:

```bash
python3 scripts/analyze-scan.py scan.json > propozycja.md
```

Skrypt robi: klasteryzację odstępów do siatki 4 px, grupowanie kolorów po odcieniu (HSL) w rodziny i przypisanie kroków rampy 100–900 po jasności, skalę `Font Size`, skalę `Radius`, listę cieni. Pełna logika i parametry: `references/02-skale.md`.

Następnie **przedstaw tabelę do akceptacji**. Format każdego wiersza:

```
| Wartość z widoku | Wystąpień | Proponowana nazwa | Uwaga |
| 15 px            | 3         | Dimension/d-4 (16px) | ⚠️ zaokrąglenie 15→16, do potwierdzenia |
| —                | 0         | Color/Neutral/neutral-300 | [interpolowana] — dziura w rampie |
```

Twarde reguły tej fazy:
- **Każda wartość spoza siatki 4 px jest osobnym pytaniem**, nie cichym zaokrągleniem. Trzy opcje do wyboru: dopasuj do najbliższego kroku / dodaj primitive pośredni / udokumentowany wyjątek.
- **Nie tworzysz rodziny kolorów z jednego odcienia.** Jeden hex ≠ rampa. Albo user dosypie odcienie, albo rampa powstaje interpolacją i wszystkie kroki poza źródłowym są `[interpolowane]`.
- **Kolor brandowy zostaje lokalny** w pliku produktowym, nie w Foundations. Rodziny funkcyjne (Neutral, Red, Green, Amber, Blue) idą do Foundations.
- `lineHeight` z widoku zapisz w tabeli, ale **nie planuj go tokenizować** — patrz pułapka §3.

---

## Faza 3 — plik Foundations

1. **Utwórz plik**: `Figma:create_new_file`, nazwa `<Produkt> DS Foundations` (przy wielu markach — nazwa neutralna, bez nazwy żadnej z marek). **Zapisz zwrócony `fileKey`** — bez niego nie ruszysz dalej. Jeśli narzędzie nie zwróci klucza, poproś użytkownika o utworzenie pliku ręcznie i wklejenie URL-a.
2. **Jedna kolekcja `Primitives`**, tryb przemianowany na `Value`.
3. Grupy w kolejności zależności (Dimension musi istnieć przed Font Size i Border Width, bo tamte są jego **aliasami**):
   `Dimension` → `Font Size` → `Border Width` → `Font Weight` (STRING) → `Line Height` → `Opacity` → `Breakpoint` → `Color/<Rodzina>/*`
4. Każda zmienna: **jawne `scopes`** (tabela w `references/03-foundations.md`) + **Code Syntax WEB**. Nigdy `ALL_SCOPES`.
5. Kropka w nazwie jest zabroniona przez Figmę → `_` (`d-0_125 (0_5px)`).
6. Skrypt szkieletowy: **`scripts/build-foundations.js`** — parametryzowany tablicami ze zaakceptowanej tabeli. Jeden `use_figma` na cały plik (skrypt jest atomowy, więc częściowy błąd nie zostawi bałaganu).
7. Audyt po zbudowaniu: `scripts/audit-tokens.js` — sprawdza brak `ALL_SCOPES`, obecność Code Syntax, brak kropek, aliasy tam, gdzie mają być.

**Zakończ fazę komunikatem o publikacji.** Dosłownie: plik trzeba opublikować ręcznie (Assets → Libraries → Publish) i **włączyć w pliku produktowym**, zanim ruszy faza 4. To nie jest formalność — to bramka G3.

---

## Faza 4 — plik produktowy z semantyką

1. Utwórz plik `Design System - <Produkt>`, zapisz `fileKey`.
2. **Zweryfikuj bramkę G3 skryptem**, nie pytaniem:
   ```js
   const libs = await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync();
   return libs.map(l => ({ name: l.name, key: l.key, libraryName: l.libraryName }));
   ```
   Pusto albo brak Foundations → **stop**, poproś o publikację/włączenie. Nie próbuj obchodzić.
3. Zaimportuj primitywy: `getVariablesInLibraryCollectionAsync(key)` → **deduplikacja po nazwie** (zwraca też stare wersje po rename, obie z ważnym kluczem) → `importVariableByKeyAsync`.
   ```js
   const seen = new Map();
   for (const m of metas) if (!seen.has(m.name)) seen.set(m.name, m.key);
   ```
4. Kolekcje lokalne, w tej kolejności:
   - `Primitives` — wyłącznie kolor brandowy (`Color/Brand/*`), scope `EFFECT_COLOR` **celowo**, żeby nie dało się go wybrać w Fill/Stroke;
   - `Typography Devices` — tryby `Desktop` / `Mobile`, każdy alias do `Font Size/fs-*` z Foundations;
   - `Semantic` — `Spacing`, `Section Spacing`, `Radius`, `Icon Size`, `Icon Stroke Weight`, `Typography` (to ostatnie aliasuje do `Typography Devices`);
   - `Color` — `Background`, `Text`, `Border`, `Status`, `Interactive`, `Icon`, `Accent`, `Decorative` (+ `Input`, `Toggle`, `Chart` dopiero gdy pojawi się komponent, który tego potrzebuje).
5. **Semantic i Color mają wartości WYŁĄCZNIE jako aliasy.** Dozwolone wyjątki: `Radius/radius-full` = 9999, `Spacing/spacing-auto` i `Radius/radius-auto` = `"auto"` (STRING). Każdy inny literał to błąd do zgłoszenia, nie do zaakceptowania po cichu.
6. Text styles i effect styles: `references/04-semantyka.md`. Łańcuch: `fontSize` → binding do `Semantic Typography/*`, `fontStyle` → binding do REMOTE `Font Weight/fw-*`, `lineHeight` → **literalny procent**, `fontFamily` → literalnie.
7. Skala `Spacing` jest **porządkowa, nie pikselowa** (`spacing-4` nie znaczy 4 px). Numeracja z lukami, żeby dało się wstawić wartość pośrednią bez przenumerowywania. Mapowanie numer→primitive **zapisz w tabeli w dokumentacji projektu** — bez niej nikt tego nie odtworzy.

---

## Faza 5 — retokenizacja widoku źródłowego (**to jest test, nie ozdoba**)

Wróć do oryginalnego widoku i podepnij do niego zbudowane tokeny (albo zrób kopię ramki i tokenizuj kopię, jeśli oryginał jest cudzy).

To jedyny wiarygodny sprawdzian kompletności: **każda wartość, dla której nie ma tokenu, jest dziurą w systemie.** Zbierz je i przedstaw jako listę do domknięcia, nie łataj po cichu nowymi primitywami.

Po każdym przepięciu koloru obowiązuje **wzorzec dwuprzebiegowy** — `setBoundVariableForPaint` nie wpisuje rozwiązanej wartości do paintu; bez drugiego przebiegu węzły wyrenderują się na czarno. Szczegóły i kod: `references/05-pulapki-api.md`, punkt 1.

---

## Faza 6 — dokumentacja i domknięcie

1. Strona dokumentacyjna w pliku produktowym: karty typografii, kolorów, spacingu — **zbudowane z żywych styli i tokenów**, nie ze statycznego tekstu.
2. Plik `.md` z: mapą plików i `fileKey`, tabelą mapowania `spacing-<n>` → px, listą wartości `[interpolowanych]` i `[szacowanych]`, listą dziur z fazy 5, listą świadomych odstępstw.
3. **Tabela statusu** na koniec każdej sesji:

```
| Plik | Kolekcja | Zmiennych | Zmiana |
|---|---|---|---|
| Foundations | Primitives | 138 | nowy plik |
| <Produkt>   | Semantic   | 41  | nowy plik |
```

4. Informacja, czy potrzebna ręczna publikacja (po każdej zmianie w Foundations — **zawsze**).

---

## Referencje

| Plik | Kiedy czytać |
|---|---|
| `references/01-ekstrakcja.md` | przed fazą 1 — co dokładnie czytać z Figmy, jak czytać stronę www, jak traktować zrzut ekranu |
| `references/02-skale.md` | przed fazą 2 — algorytmy normalizacji, budowa rampy kolorów, skale typograficzne |
| `references/03-foundations.md` | przed fazą 3 — tabela scopes, wzorce nazw, kolejność tworzenia |
| `references/04-semantyka.md` | przed fazą 4 — import REMOTE, text styles, effect styles, mapowanie ról |
| `references/05-pulapki-api.md` | **przed pisaniem jakiegokolwiek kodu bindującego** |

## Skrypty

| Plik | Gdzie się uruchamia |
|---|---|
| `scripts/scan-frame.js` | `use_figma` na pliku źródłowym |
| `scripts/analyze-scan.py` | lokalnie (`python3`), na JSON-ie ze skanu |
| `scripts/build-foundations.js` | `use_figma` na pliku Foundations |
| `scripts/audit-tokens.js` | `use_figma`, na dowolnym pliku po zmianie |
