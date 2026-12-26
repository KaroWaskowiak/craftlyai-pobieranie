---
name: "figma-wireframe-from-brief"
description: "Build a lo-fi page wireframe in Figma from a section brief, a reference design and a DS file (tokens, text styles, components). Use for 'zrób wireframe podstrony', 'zaprojektuj makietę na DS'."
---

# Wireframe podstrony z briefu + design systemu

Wejście (zwykle 3 rzeczy):
1. **Brief sekcji** – lista/zrzut blokowy (np. „Hero”, „O nas”, „Opinie”…) z opisem treści każdej sekcji.
2. **Plik referencyjny** – istniejące ekrany produkcyjne (wzorce layoutu, rytm, proporcje).
3. **Plik DS** – zmienne (Color / Semantic / Primitives), style tekstu, komponenty.

Wynik: szary wireframe lo-fi w pliku DS, na **tokenach i stylach tekstu z DS**, z żółtymi notatkami obok każdej sekcji: treść z briefu + docelowy komponent DS do hi-fi.

Przed pierwszym `use_figma` załaduj skill `figma-use` (albo zasób `skill://figma/figma-use/SKILL.md`) i podawaj `skillNames`.

---

## Krok 1 — Referencja (tylko odczyt)
- `use_figma` na węźle referencyjnym: wypisz dzieci (id, nazwa, y, h) wszystkich ekranów — znajdź te najbliższe briefowi (np. O nas, Oferta, Kontakt).
- Zrzuty: **`get_screenshot` z `enableBase64Response: true`** per sekcja (maxDimension ~1000). Pobieranie URL przez curl bywa zablokowane przez proxy — nie próbuj.
- Zanotuj: szerokość frame'a (np. 1920), marginesy boczne (np. 100 → content 1720), padding sekcji (~120), rozmiary nagłówków, wzorce (eyebrow + H2 + opis, siatki kart, osie czasu, karty dzielone, CTA + footer).

## Krok 2 — Inwentaryzacja DS (jeden skrypt)
- Strony ładuj przez `await page.loadAsync()` (bez przełączania stron), **pomiń stronę ikon** (zalewa output) i strony-separatory.
- Zbierz: komponenty/sety (id, nazwa, rozmiar, propsy), style tekstu (`getLocalTextStylesAsync` — nazwa → id), kolekcje zmiennych.
- Drugi skrypt: rozwiąż wartości zmiennych Color/Semantic (+ interesujące primitywy) → mapa `klucz → VariableID + hex`.
- Sprawdź fonty: `listAvailableFontsAsync()` (czy font projektu jest dostępny).
- Przeczytaj dokumenty projektu (konwencje komponentów, audyty), jeśli są.

## Krok 3 — Mapowanie brief → layout → komponent DS
Dla każdej sekcji z briefu ustal: układ z referencji + komponent DS, który ją pokryje w hi-fi (np. Stat Item, Card, Timeline Item, Logo Tile, Callout, Header, Footer). Gdy brief dubluje coś (np. osobny „Header z tytułem” i „Hero z tytułem”) — scal jak w referencji i zaznacz to w notatce.

## Krok 4 — Budowa (3–4 wywołania, sekcjami)
- Nowa strona `🧩 Wireframe — <nazwa>` wstawiona po Playground; root = auto-layout VERTICAL, szer. 1920, HUG w pionie.
- Każde wywołanie redefiniuje helpery (stan nie przechodzi między callami) i zwraca ID sekcji.
- Styl lo-fi: szarości z tokenów (`Background/Secondary`, `Background/Tertiary`, `neutral-*`), tekst `Text/*`, placeholdery obrazów = szara ramka + instancja ikony `image` z DS, przyciski = ciemna/obrysowana pigułka o geometrii DS Button (radius 20, padding 20/24 → 64px), jedna ciemna sekcja dla akcentu jak w referencji.
- Nazywaj ramki z docelowym komponentem: `Stats grid 2×2 → DS: Stat Item`.
- Stany interakcji pokazuj statycznie (aktywna karta, hover kafla) + krótka notka.

### Helpery (wzorzec)
```js
const vc={}; const gv=async id=>vc[id]??=await figma.variables.getVariableByIdAsync('VariableID:'+id);
async function P(k){ /* hex z mapy → paint */ return figma.variables.setBoundVariableForPaint(paint,'color',await gv(CV[k])); }
async function B(n,f,px,map){ n[f]=px; const id=map[px]; if(id) n.setBoundVariable(f,await gv(id)); } // spacing/radius → Semantic
async function F(name,dir,o){ /* createAutoLayout + fill/gap/padding/radius/stroke; append do parenta; POTEM resize, POTEM FILL/HUG */ }
async function T(parent,str,style,col,o){ /* setTextStyleIdAsync(styleId) → characters → fills; FILL + textAutoResize='HEIGHT' */ }
```
Fonty projektu (wszystkie użyte odmiany) ładuj na początku każdego calla.

## Krok 5 — Notatki + weryfikacja
- Po prawej od root (x = 1920 + 80) żółta karta na wysokości każdej sekcji: `NN · Nazwa`, treść z briefu, interakcje/przekierowania, linia `DS: …`.
- Nad frame'em tytuł + jednolinijkowy opis (skąd layout, legenda kolorów).
- Screenshot całości (inline) → popraw tylko to, co zepsute → jeden końcowy screenshot.

## Pułapki (sprawdzone)
- **Nie zmieniaj `layoutMode` sekcji po dodaniu jej do root z FILL** — sekcja traci szerokość i ucina się. Twórz od razu z właściwym kierunkiem; ewentualnie napraw `layoutSizingHorizontal='FILL'`, `layoutSizingVertical='HUG'`.
- Kafle w rzędzie o różnej wysokości → dzieciom `layoutSizingVertical='FILL'`.
- Filtruj po typie przed `.children` (tekst o nazwie „Cards heading” złapie się na `startsWith('Cards')`).
- Znaki typu **↗** lecą do emoji/fallback fontu — używaj `→`. Fallback (np. Noto Sans Symbols2) może też blokować późniejsze bindowanie stylów — łap błąd „unloaded font”, doładuj i ponów.
- `resize()` przed ustawianiem FILL/HUG; tekst zawijany = FIXED/FILL szerokość + `textAutoResize='HEIGHT'`.
- Linie osi czasu jako `layoutPositioning='ABSOLUTE'` wewnątrz auto-layoutu, znaczniki = kwadrat obrócony o 45°.

## Odpowiedź do użytkownika
Krótko: gdzie jest strona, jak zbudowane (tokeny/style), lista sekcji, 1–2 decyzje do potwierdzenia (scalenia, przykładowe treści), propozycja następnego kroku (hi-fi = podmiana bloków na instancje DS).