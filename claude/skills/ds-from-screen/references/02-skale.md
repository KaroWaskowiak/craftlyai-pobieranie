# 02 — Normalizacja i budowa skal

Cel fazy: zamienić chmurę surowych wartości w **skale, które da się nazwać**. Wynikiem jest tabela do akceptacji, nie zmienne.

## Wymiary (Dimension)

Baza: siatka **4 px**, krok = `px / 4`. Nazwa: `Dimension/d-<krok> (<px>px)`, kropka → `_`.

| px | krok | nazwa |
|---|---|---|
| 0,5 | 0,125 | `Dimension/d-0_125 (0_5px)` |
| 1 | 0,25 | `Dimension/d-0_25 (1px)` |
| 8 | 2 | `Dimension/d-2 (8px)` |
| 10 | 2,5 | `Dimension/d-2_5 (10px)` |
| 96 | 24 | `Dimension/d-24 (96px)` |

Klasteryzacja: wartość odległa od siatki o ≤1 px zwykle jest błędem makiety (15 → 16, 23 → 24). **Zwykle, nie zawsze** — 1 px i 0,5 px to realne wartości obrysów i separatorów, nie szum. Reguła: wartości < 4 px zostawiasz jak są, powyżej — proponujesz zaokrąglenie i pytasz.

Nie generuj skali „na zapas" do 256 px. Zakres bierze się z widoku + góra 2–3 kroki zapasu, jawnie zaznaczone jako `[interpolowane]`.

## Font Size

`Font Size/fs-<krok × 100>` i **zawsze alias do `Dimension`**, nigdy surowa liczba:

`Font Size/fs-400` → alias `Dimension/d-4 (16px)` = 16 px
`Font Size/fs-750` → alias `Dimension/d-7_5 (30px)` = 30 px

Ta sama reguła dotyczy `Border Width`: `border-100` → alias `Dimension/d-0_25 (1px)`.

Zbierz unikalne rozmiary z widoku, posortuj, przypisz kroki. Jeżeli w widoku jest 12 różnych rozmiarów fontu — to sygnał, że makieta jest niespójna. Pokaż to użytkownikowi jako obserwację; typowa skala ma 8–12 kroków **z rolami**, nie 12 przypadkowych liczb.

## Kolory — z hexów do rampy

Algorytm w `scripts/analyze-scan.py`:

1. hex → HSL.
2. Kolory o `S < 8%` → rodzina **Neutral**, niezależnie od odcienia.
3. Reszta: grupowanie po `H` z tolerancją ±15°. Grupa o ≥2 kolorach = kandydat na rodzinę.
4. Wewnątrz grupy: sortowanie po `L`, przypisanie do kroków rampy po najbliższej jasności.
5. Nazwa rodziny z odcienia: `Red` 345–15°, `Amber` 15–55°, `Green` 75–165°, `Blue` 185–255°, `Purple` 265–320°. Poza tymi zakresami — **zapytaj o nazwę**, nie wymyślaj.

Rampa: `100, 200, 300, 500, 700, 900` (Neutral dodatkowo `0` = biel). Luki (400, 600, 800) są celowe — jest gdzie wstawić.

Docelowe jasności kroków (punkt startowy, nie dogmat):

| krok | L |
|---|---|
| 0 | 100% |
| 100 | 96% |
| 200 | 90% |
| 300 | 80% |
| 500 | 55% |
| 700 | 35% |
| 900 | 12% |

**Twarda reguła: rodzina z jednego hexa to nie rodzina.** Jeśli w widoku jest jeden czerwony, masz dwie uczciwe opcje — jeden primitive `Color/Red/red-500` bez rampy, albo pełna rampa z 5 krokami `[interpolowanymi]`. Przedstaw obie, nie wybieraj za użytkownika.

**Kolor brandowy nie idzie do Foundations.** Rozpoznasz go po tym, że dominuje na akcjach (przyciski, linki) i nie należy do rodzin funkcyjnych. Ląduje w lokalnych `Primitives` pliku produktowego, ze scope `EFFECT_COLOR`.

Alpha: kolor z `alpha < 1` to **osobny primitive z wbudowaną alfą** (`Color/Neutral/neutral-900 (8%)`), nie ten sam token z `paint.opacity`. Powód w `05-pulapki-api.md`, punkt 4.

## Promienie (Radius)

Semantyczna skala liczbowa z lukami: `radius-0, 100, 200, …, 800`, plus `radius-full` = 9999 (dozwolony literał). Wartość „pomiędzy" dostaje numer pośredni (`radius-450`) — istniejących nie przenumerowujesz nigdy.

Radius **nie jest** primitywem: to `Semantic` aliasujący `Dimension`. „Promień" to pojęcie UI — primitive nie ma prawa o nim wiedzieć.

## Cienie

Z widoku wyciągnij offset X/Y, blur, spread, kolor, alpha. Cienie porządkuje się w skalę `Shadow/shadow-100 … 500` z aliasem opisowym w nazwie.

⚠️ Alias opisowy (`xs`, `sm`, `lg`) rozjeżdża się między produktami przy kolejnych markach i staje się pułapką: ten sam numer, inny cień. Przy nowym systemie **ustal alias raz i zapisz w dokumentacji**, a w komponentach odwołuj się **numerem**, nie aliasem.

Kolor cienia bierz z primitywu o scope `EFFECT_COLOR`.

## Typografia — od rozmiarów do ról

Same rozmiary to nie skala typograficzna. Skala to **role**: `display`, `heading-lg/md/sm`, `title-lg/md/sm`, `body-lg/md/sm`, `label`, `caption`.

Mapowanie robisz z widoku: największy tekst w nagłówku strony → `display` albo `heading-lg`; tekst akapitowy → `body-md`; podpisy pod polami → `body-sm` albo `caption`. Jeżeli widok nie zawiera jakiejś roli — **nie wymyślaj jej**. Zapisz jako dziurę do domknięcia przy drugim widoku.

Łańcuch (nie skracaj go, nawet gdy Mobile = Desktop):

```
Foundations Font Size/fs-400
  → Typography Devices/Typography/body-md  [tryby Desktop, Mobile]
    → Semantic Typography/body-md
      → Text Style "Typography/Body Md/Regular"  (binding fontSize)
```

`lineHeight` zostaje **literalnym procentem** na text stylu. Figma nie zbinduje procentów — nie próbuj tego tokenizować.

## Odstępy (Spacing)

Skala `Spacing` jest **porządkowa**: `spacing-4` to czwarty krok, a nie 4 px. Numeracja z lukami.

Zbuduj ją z faktycznych paddingów i gapów z widoku, posortowanych rosnąco, i **zapisz mapowanie numer → primitive w dokumentacji**. Bez tej tabeli system jest nieczytelny dla kogokolwiek poza autorem — to najczęstsza pretensja do skal porządkowych i jedyny sposób jej uniknięcia.
