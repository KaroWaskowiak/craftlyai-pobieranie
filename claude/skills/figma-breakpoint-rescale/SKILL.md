---
name: "figma-breakpoint-rescale"
description: "Scale a Figma page design between desktop breakpoints (e.g. 1920→1512, 1512→1280) with DS text styles, full-size UI atoms and clean spacing. Use for 'przenieś na 1512', 'przeskaluj design', 'zrób wersję 1440'."
---

# Przeskalowanie designu strony na inny breakpoint (desktop → desktop)

Skill spisany z prawdziwego przeniesienia strony głównej z 1920 na 1512. Ładuj razem z `figma-use` (`skillNames: "resource:figma-use"`). Dotyczy desktop↔desktop. Mobile (390) to inny problem: tam zmienia się layout, nie tylko skala.

## 0. Zasada główna: co się skaluje, a co nie
Patrząc na referencję 1512 vs 1920:

| Element | Przy mniejszym breakpoincie |
|---|---|
| Szerokość strony | 1512 (K = 1512/1920 = 0.7875) |
| Padding sekcji | **bez zmian**: 120/100/120/100, hero 150/100, About 200/100/120/100. Content = 1512 − 200 = 1312 |
| Gap sekcji (48/64) | bez zmian |
| Nagłówki | mocno w dół, do stylu DS (tabela niżej) |
| Body | o jeden stopień w dół, nigdy poniżej 14 |
| Liczniki / stat (96, 48) | **bez zmian** (Stat/Lg, Stat/Sm) |
| Duże lata na osi czasu | Stat/Lg 96 (jak Timeline w referencji) |
| Atomy UI: Button, icon button 64, Tab/Tag, digit, global/ikony w nav | **pełny rozmiar 1:1** (Button 62–64 px, label 18) |
| Karty, siatki, zdjęcia, obrazki dekoracyjne | proporcjonalnie ×K albo FILL w wierszu |
| Logo partnerów / ikony bez tekstu | ×K, zaokrąglone do pełnych px |

## 1. Tabela fontów 1920 → 1512 (styl DS `Typography/...`)

| 1920 | 1512 |
|---|---|
| 96 Bold (licznik, rok) | Stat/Lg/Bold 96 |
| 72 (hero) | Headline/Xl 64 |
| 56 (nagłówek sekcji) | Headline/Md 40 |
| 48 Bold ("+" przy liczniku) | Stat/Sm/Bold 48 |
| 48 SemiBold (CTA) | Headline/Sm 32 |
| 36 | Title/Xl 28 |
| 28 SemiBold | Title/Lg/SemiBold 24 |
| 28 Regular | Headline/Xs/Regular 24 |
| 25.2 / 24 | Body/Lg 20 (waga zachowana) |
| 20 Regular / Light | Body/Md/Regular 18 |
| 20 SemiBold | Title/Md/SemiBold 18 |
| 20 Bold | Body/Md/Bold 18 |
| 18 (treść) | Body/Sm 16 |
| 18 w Button/Tab | Body/Md 18 (atom 1:1) |
| 14 | Body/Xs 14 |
| 12–12.6 | Label 12 |

Dla innych par breakpointów:
- Liczysz `orig × K` i przyciągasz do najbliższego stylu z rampy DS.
- Nagłówki ≥ 48 zaokrąglasz w dół, body w górę.
- Minimum to 14 dla treści i 12 dla labeli.
- Stat/UI zostają 1:1.

Zanim zaczniesz, pokaż tabelę użytkowniczce, jeśli nie ma referencji.

## 2. Procedura (każdy krok to osobne wywołanie `use_figma`)

1. **Analiza (read-only).**
   - Drzewo sekcji źródła: padding, gap, sizing, elementy ABSOLUTE.
   - Histogram tekstów `size|family/style|style|inInstance`.
   - Ten sam histogram dla referencji na docelowym breakpoincie, jeśli jest. Z niej bierzesz tabelę fontów, paddingi i rozmiary atomów.
   - Lista styli: `getLocalTextStylesAsync`.
2. **Duplikat.**
   - Nigdy nie edytuj oryginału.
   - `clone()` obok (x + width + 300), nazwa `<Nazwa> — 1512`.
3. **Zapis oryginałów przed skalowaniem.** Zapisz w tym samym skrypcie:
   - `fontSize` / `fontName` każdego tekstu, bo po rescale oryginalny rozmiar ginie;
   - padding i gap sekcji top-level.
4. **`dup.rescale(K)`.** Skaluje wszystko naraz: geometrię, promienie, stroke'i, efekty, pozycje ABSOLUTE.
5. **Normalizacja spacingu.**
   - Poza instancjami: padding i gap do wielokrotności 4 (gap min 4), radius do int.
   - W instancjach: tylko `Math.round`.
   - Pomijaj pola z `boundVariables`.
   - Sekcjom top-level przywróć oryginalne paddingi i gapy.
   - Sekcje VERTICAL przełącz na HUG (`primaryAxisSizingMode='AUTO'`). Hero zostaje FIXED, bo nav jest ABSOLUTE.
   - Na koniec `dup.resize(1512, h)`.
6. **Instancje (patrz §3), zanim nadasz style tekstom w instancjach.**
7. **Style tekstu.**
   - `setTextStyleIdAsync` wg tabeli.
   - Oryginalny rozmiar: z zapisu, albo `fs/K`, jeśli rozmiar jest ułamkowy.
   - Teksty w atomach UI dostają styl o **tym samym** rozmiarze co w main component.
   - Pomijaj: kolumny cyfr (`/^1\n2/`), przecinek w liczniku (Bold 96, lineHeight 80 jak cyfry) i fonty ikon.
8. **Poprawki layoutu (§4) i weryfikacja (§5).**

## 3. Instancje: pułapka skali

Po `rescale` instancja dostaje **scale factor**. Każdy styl nadany tekstowi w środku renderuje się ×K: Body/Sm 16 wychodzi 12.6. Dlatego po rescale kategoryzuj instancje **top-level** (bez rodzica-instancji):

- **Atomy UI** (`button`, `tab`, `global`, `digit*`, wskaźniki): `inst.rescale(1/K)`, czyli powrót do 1:1.
  - Jeśli było FILL, ustaw FILL ponownie.
  - Paddingi, gap i style tekstu przywróć z main componentu: parowanie dzieci po indeksie, bo wcześniejsze zaokrąglenia dryfują (np. 19 → 24.13).
  - Grupy cyfr (GROUP) ułóż na nowo: `x = x0 + i*58`.
- **Karty / sekcje z tekstem** (legacy): `detachInstance()`. Wartości zostają przeskalowane, ale bez scale factora, więc style DS działają.
  - Rób to w pętli, bo po odpięciu wychodzą zagnieżdżone instancje (np. przyciski w kartach), które traktujesz tak samo.
  - Uprzedź użytkowniczkę, że w kopii linki do starych komponentów zostały zerwane.
  - Jeśli istnieje odpowiednik w DS (Section Header, Stat Card, Value Card, Timeline, Partner Tile, Menu…), zaproponuj **podmianę na komponent DS** zamiast odpinania.
- **Bez tekstu** (logotypy, ikony): zostają ×K.
- **Unikaj podwójnego odskalowania.** Trzymaj `Set` przetworzonych ID. Instancję uznajesz za przeskalowaną po ułamkowych wymiarach albo ułamkowym `fontSize` tekstu. Nigdy nie odskalowuj ręcznie „na próbę” przed pętlą.
- Referencje do węzłów w instancjach sprzed `rescale` bywają nieaktualne. Po rescale zawsze szukaj węzłów od nowa (`findAll`).

## 4. Poprawki layoutu po skalowaniu

- **Elementy ABSOLUTE powiększone z powrotem do 1:1** (strzałki karuzeli, przycisk na karcie) rosną od lewego górnego rogu:
  - te w prawej połowie rodzica: `x += w*K − w`;
  - w dolnej: `y += h*K − h`;
  - potem snap: do paddingu sekcji (100 / 1512−100−w), do 32 px od krawędzi karty, albo środek na linii osi czasu (`y = lineY − h/2`).
- **Wiersze kart o stałej szerokości przepełniają kontener**, bo kontener ma FILL, a karty FIXED. Karty ustaw na `layoutSizingHorizontal='FILL'`.
- **Liczniki odzyskują pełną szerokość** (cyfra 58 px): policz szerokość treści. Jeśli nie mieści się w karcie, ustaw wiersz na HUG i karcie `minWidth = treść + padding`.
- **Nagłówek hero:** sprawdź liczbę linii. Jeśli po zmianie stylu łamie się bardziej niż w źródle, poszerz kontener (72 → 64 w 783 px dało 3 linie; 900 px przywróciło 2).
- **Karuzele** wychodzące poza viewport (celowy overflow) zostaw.

## 5. Weryfikacja (obowiązkowa)

- Lista tekstów bez stylu DS albo z `fontSize ≠ style.fontSize`. Powinny zostać tylko cyfry i przecinek licznika oraz fonty ikon.
- Lista rozmiarów atomów: Button 64 wys., icon button 64×64.
- Screenshot całości oraz **każdej sekcji osobno** w 1:1 (`maxDimension: 1512`). Szukaj:
  - przycisków wychodzących poza karty,
  - nakładających się wierszy,
  - obciętych liczb,
  - łamania nagłówków.
- Raport dla użytkowniczki: co jest DS, co odpięte, czego nie dało się zrobić.

## 6. Gotchas API

- `use_figma` jest atomowe: błąd w dowolnym miejscu cofa **cały** skrypt.
  - Fonty spoza pliku (np. „Font Awesome 7 Sharp”) ładuj w try/catch i pomijaj. Niezaładowanego fontu nie da się zmienić, więc zgłoś go użytkowniczce.
  - Po błędzie sprawdź stan przed ponowieniem.
- `rescale()` na instancji ustawia scale factor, na FRAME zmienia realne wartości, `detachInstance()` zachowuje przeskalowane wartości.
- Nie nakładaj stylu tekstu na węzeł, któremu chcesz zostawić niestandardowy `lineHeight`: licznik z lineHeight 80 zostaje bez stylu.
- Mapowanie tekstów źródło↔kopia po `characters` bywa mylące (powtarzające się teksty). Mapuj po kolejności `findAll` tuż po `clone()`.

## 7. Szkielet kodu (krok 2–5)
```js
const src = await figma.getNodeByIdAsync(SRC_ID); await figma.setCurrentPageAsync(src.parent);
const K = TARGET / src.width;
const dup = src.clone(); src.parent.appendChild(dup); dup.name = src.name + ' — ' + TARGET; dup.x = src.x + src.width + 300; dup.y = src.y;
const info = dup.findAll(n => n.type === 'TEXT').map(t => ({ t, fs: t.fontSize, st: t.fontName.style, fam: t.fontName.family }));
const secs = dup.children.filter(c => c.layoutMode && c.layoutMode !== 'NONE').map(c => ({ c, p: [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft], g: c.itemSpacing }));
dup.rescale(K);
// … style dla tekstów spoza instancji (info), round spacing, przywrócenie secs, HUG, dup.resize(TARGET, dup.height)
```