# 03 — Plik Foundations

## Co tam należy, a co nie

| Należy | Nie należy |
|---|---|
| `Dimension`, `Font Size`, `Border Width`, `Font Weight`, `Line Height`, `Opacity`, `Breakpoint` | `Spacing`, `Radius`, `Icon Size` — to warstwa semantyczna |
| Rodziny funkcyjne kolorów: Neutral, Red, Green, Amber, Blue (+ dekoracyjne, jeśli są w widoku) | Kolor brandowy — zostaje lokalny w pliku produktowym |
| Ewentualne wspólne komponenty dokumentacyjne (nagłówek karty) | Cokolwiek, co ma w nazwie pojęcie UI |

Test przy każdej zmiennej: **„czy ta zmienna wie, do czego służy?"** Jeśli tak — to nie jest primitive.

## Kolejność tworzenia (wymuszona zależnościami)

```
1. kolekcja Primitives, tryb → "Value"
2. Dimension/*        wartości liczbowe
3. Font Size/*        ALIAS → Dimension
4. Border Width/*     ALIAS → Dimension
5. Font Weight/*      STRING: "Regular" | "Medium" | "SemiBold" | "Bold"
6. Line Height/*      liczby (dokumentacyjnie — nie da się zbindować, patrz 05 §3)
7. Opacity/*          0–1
8. Breakpoint/*       liczby
9. Color/<Rodzina>/*  wartości RGBA
```

Punkty 3 i 4 rzucą wyjątek, jeśli `Dimension` jeszcze nie istnieje. Skrypt jest atomowy — cały nie wykona się wcale.

## Scopes (obowiązkowe, nigdy `ALL_SCOPES`)

| Grupa | `scopes` |
|---|---|
| Dimension | `CORNER_RADIUS, WIDTH_HEIGHT, GAP` |
| Font Size | `FONT_SIZE` |
| Font Weight | `FONT_STYLE` |
| Line Height | `LINE_HEIGHT` |
| Border Width | `STROKE_FLOAT` |
| Opacity | `OPACITY` |
| Breakpoint | `WIDTH_HEIGHT` |
| Kolory primitive | `ALL_FILLS` |
| Kolor brandowy (plik produktowy) | `EFFECT_COLOR` — **celowo**, żeby nie dało się go wybrać w Fill/Stroke |

`EFFECT_COLOR` na kolorze brandowym to nie pomyłka i nie ograniczenie techniczne — to wymuszenie użycia tokenu semantycznego. Zapisz to w dokumentacji, bo inaczej ktoś to „naprawi".

## Code Syntax (WEB) — flat kebab-case

| Warstwa | Wzorzec | Przykład |
|---|---|---|
| Primitives Foundations | pełna nazwa grupy, `_` i `/` → `-` | `Dimension/d-0_25 (1px)` → `dimension-0-25` |
| Primitives produktu | prefiks `color-` | `Color/Brand/brand-500` → `color-brand-500` |
| Semantic | bez prefiksu grupy | `Spacing/spacing-4` → `spacing-4` |
| Color | prefiks `color-` | `Background/Primary` → `color-background-primary` |
| Typography Devices | prefiks `typography-` | `Typography/body-md` → `typography-body-md` |

Ustawiaj Code Syntax **przy tworzeniu zmiennej**, nie w osobnym przebiegu. Zmienna bez Code Syntax to regres, który wychodzi dopiero przy generowaniu kodu.

Nawias z pikselami w display name (`(16px)`) **nie trafia** do Code Syntax.

## Publikacja — bramka G3

Po zbudowaniu powiedz dosłownie, czego potrzeba od użytkownika:

1. W pliku Foundations: **Assets → Libraries → Publish**.
2. W pliku produktowym: **Assets → Libraries → włączyć** opublikowaną bibliotekę.

Bez obu kroków `importVariableByKeyAsync` w fazie 4 zwróci błąd. Nie ma na to API i nie ma obejścia. Sprawdzić stan można tylko skryptem z pliku produktowego:

```js
const libs = await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync();
return libs.map(l => ({ name: l.name, libraryName: l.libraryName, key: l.key }));
```

## Uwaga o wersjonowaniu

Opublikowana wersja biblioteki potrafi być **starsza niż plik**. Konsumenci widzą stan z ostatniej publikacji, nie bieżący. Jeśli zmieniasz **wartość** istniejącego primitywu, kolejna publikacja pociągnie zmianę wizualną we wszystkich plikach konsumujących — powiedz to, zanim zmienisz, a nie po.
