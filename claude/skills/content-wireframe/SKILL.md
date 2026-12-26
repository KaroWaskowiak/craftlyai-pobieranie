---
name: content-wireframe
description: Tworzy content wireframe (CW) zawsze w tym samym stylu, w Figmie lub HTML. Użyj, gdy pada „CW”, „content wireframe” albo „makieta treści”. Nie do makiet lo-fi na design systemie.
---

# Content wireframe (CW)

CW pokazuje, jakie sekcje ma strona i co jest w każdej z nich. To nie jest projekt ekranu. Wygląd jest zawsze ten sam. Nie zmieniaj kolorów, fontu, wymiarów ani układu, chyba że użytkownik wprost o to poprosi.

Ten opis wystarcza do zbudowania CW od zera. Nie szukaj pliku z wzorem i nie proś o niego użytkownika.

## Treść

- Jedna ramka na jedną stronę. Sekcje w kolejności z telefonu, jedna pod drugą, zwykle 5-9. Na górze blok „Top bar”, na dole „Footer”. Wpisz w nich tylko to, co różni je od reszty serwisu.
- **Nazwa sekcji** mówi o jej roli: Hero, Jak to działa, Formularz kontaktowy.
- **Nagłówek** w cudzysłowie „…” to propozycja prawdziwego tekstu na stronie. Ukryj go, gdy sekcja nie ma nagłówka.
- **Punkty** mówią krótko, co jest w sekcji: elementy, pola, liczba kart, tekst przycisku, np. Przycisk „Zobacz diety”. Zwykle 1-4. Zamiast punktów może być jedno zdanie. Różnice zaczynaj od „Mobile:” lub „Desktop:”. Przy powtórzeniu napisz „Sekcja ze strony głównej”.
- **Notatka** „Do ustalenia: …” tylko wtedy, gdy jest otwarte pytanie. W innych sekcjach ją ukryj.
- **Brief strony** dla każdej strony: Cel strony, Odbiorca, Główne CTA, Charakter strony. Po jednym zdaniu.
- Bez lorem ipsum i bez zmyślonych liczb, cen i opinii.

## Wygląd

Font Noto Sans (Regular i SemiBold). Kolory tylko z tej listy, bez cieni:

| Rola | Kolor |
| --- | --- |
| niebieski: pasek, nazwy sekcji, akcent miniatury | #1d4e9e |
| tło ramki, bloków wspólnych i miniatury | #f7f7f7 |
| tło sekcji i briefu | #ffffff |
| ramki 1 px i linie tekstu w miniaturze | #e4e4e4 |
| zdjęcia, karty i pola w miniaturze | #ededed |
| tekst główny | #1a1a1a |
| punkty i etykiety | #555555 |
| notatka: tło i tekst | #e8eef8, #0f2f66 |
| ramka briefu | #c5d3ec |

- **Ramka strony:** szerokość 488, zaokrąglenie 16, przycina zawartość. Pasek tytułu: wysokość 44, boki 24, trzy białe kropki 8 co 6, po odstępie 12 nazwa strony SemiBold 14/140%, biała. Treść: margines 24, odstęp 12.
- **Sekcja:** szerokość 440, ramka 1, zaokrąglenie 8, margines 16 na 20, odstęp 16. Po lewej teksty co 6: nazwa SemiBold 18/130%, nagłówek 14/150%, punkty jako lista 13/145%, notatka 12/140% z marginesem 8 na 12 i zaokrągleniem 8. Po prawej miniatura.
- **Top bar i Footer:** szerokość 440, ramka 1, zaokrąglenie 8, margines 16 na 24, tekst 14/150%.
- **Brief:** karta obok ramki, szerokość 360, ramka 1, zaokrąglenie 16, margines 24, odstęp 16. Tytuł „Brief strony” SemiBold 22/130% niebieski. Etykieta 12/140%, co 2 pod nią tekst 14/150%.
- Jednoliterowe słowa (i, w, z, o, u, a) nie kończą linii: użyj twardej spacji.

## Miniatury

Ekran 72 na 96, zaokrąglenie 10, ramka 1. W środku tylko prostokąty (r) i koła (o) w trzech tonach: A = #1d4e9e, B = #ededed, L = #e4e4e4. Zapis: kształt x y szerokość wysokość zaokrąglenie ton.

- **Hero** (zdjęcie, tekst, przycisk): r 8 8 56 40 6 B; r 8 56 44 4 3 L; r 8 64 32 4 3 L; r 8 76 56 12 6 A
- **Intro** (nagłówek strony ze wstępem): r 8 14 44 8 3 A; r 8 30 56 4 3 L; r 8 38 50 4 3 L; r 8 46 40 4 3 L
- **Split** (zdjęcie, tekst, mały przycisk): r 8 8 56 34 6 B; r 8 50 56 4 3 L; r 8 58 48 4 3 L; r 8 66 52 4 3 L; r 8 78 30 10 5 A
- **Text** (nagłówek, tekst, zdjęcie): r 8 10 44 6 3 A; r 8 24 56 4 3 L; r 8 32 56 4 3 L; r 8 40 40 4 3 L; r 8 54 56 24 6 B; r 8 84 56 4 3 L
- **Paragraph** (wyróżniony akapit): r 8 16 3 38 1 A; r 17 16 46 4 3 L; r 17 24 46 4 3 L; r 17 32 40 4 3 L; r 17 40 46 4 3 L; r 17 48 28 4 3 L
- **Article** (treść artykułu z ramką): r 8 8 34 6 3 A; r 8 20 56 4 3 L; r 8 28 50 4 3 L; r 8 38 56 18 6 B; r 8 60 56 14 4 L; r 8 60 3 14 1 A; r 8 80 56 4 3 L
- **Photo** (duże zdjęcie z podpisem): r 8 10 56 56 8 B; r 8 74 40 4 3 A; r 8 82 28 3 2 L
- **Tiles** (kafle w dwóch kolumnach): r 8 8 34 6 3 A; kafle r 26x30 6 B w punktach 8 22, 38 22, 8 56, 38 56; w każdym linia r 16x3 2 L przesunięta o 4 i 20
- **Cards** (karty z tekstem): r 8 8 34 6 3 A; karty r 8 y 56 20 6 B dla y = 22, 46, 70; w każdej r 14 y+5 30 4 3 L i r 14 y+12 20 3 3 L
- **CardsButton** (karty i przycisk): r 8 8 34 6 3 A; r 8 20 56 26 6 B; r 8 50 56 22 6 B; r 8 78 56 10 5 B
- **Mosaic** (mozaika zdjęć lub historii): r 8 8 34 6 3 A; r 8 20 26 38 6 B; r 38 20 26 17 6 B; r 38 41 26 17 6 B; r 8 66 56 10 5 B
- **Steps** (kroki): r 13 16 2 60 1 L; dla y = 11, 31, 51, 71: o 9 y 10 10 A, r 26 y+2 36 4 3 L, r 26 y+10 24 4 3 L
- **List** (punkty, korzyści, spis treści): dla y = 14, 32, 50, 68: o 10 y 6 6 A, r 22 y 40 5 3 L
- **Faq** (rozwijane pytania): dla y = 8, 29, 50, 71: r 8 y 56 15 4 B, r 13 y+5 28 4 3 L, o 54 y+4.5 6 6 A
- **Quote** (opinia): o 8 10 12 12 A; r 8 32 56 4 3 L; r 8 40 56 4 3 L; r 8 48 38 4 3 L; r 8 64 24 4 3 L
- **Cta** (baner z przyciskiem): r 8 18 56 56 8 A; r 14 26 38 4 3 L; r 14 34 28 4 3 L; r 14 54 30 10 5 B
- **Form** (formularz ze zgodą): r 8 y 56 12 4 B dla y = 8, 24, 40; r 8 58 6 6 2 B; r 18 58 40 4 3 L; r 18 66 28 4 3 L; r 8 76 56 12 6 A
- **Newsletter** (e-mail i zgoda): r 8 10 34 6 3 A; r 8 26 38 12 4 B; r 50 26 14 12 4 A; r 8 48 6 6 2 B; r 18 48 40 4 3 L; r 18 56 30 4 3 L; r 8 70 56 3 2 L
- **Filter** (filtry i wyniki): r 8 8 18 8 4 A; r 30 8 18 8 4 B; r 52 8 18 8 4 B; dla y = 24, 58: r 8 y 56 28 6 B, r 14 y+6 30 4 3 L, r 14 y+14 20 4 3 L
- **Chips** (chipy, przełącznik): r 8 34 16 8 4 A; r 28 34 16 8 4 B; r 48 34 16 8 4 B; r 8 48 22 8 4 B; r 34 48 16 8 4 B; r 54 48 10 8 4 B
- **Code** (kod rabatowy): r 8 22 56 22 6 B; r 14 30 26 6 2 L; r 44 28 16 10 4 A; r 8 52 40 4 3 L; r 8 60 28 4 3 L
- **Table** (tabela, cennik): r 8 8 34 6 3 A; r 8 20 16 7 4 A; r 27 20 16 7 4 B; r 46 20 16 7 4 B; dla y = 33, 48, 63: r 8 y 56 12 3 B, r 12 y+4 14 4 2 L, r 44 y+4 16 4 2 L; r 8 80 56 8 4 A

Gdy żadna nie pasuje, narysuj nową z tych samych elementów: margines 8, linie tekstu wysokości 4 co 8, najwyżej kilka akcentów. Akcent to nagłówek, przycisk lub znacznik. Powiedz użytkownikowi, jaką miniaturę dodano.

## Praca w Figmie

1. Ustal plik docelowy, czyli miejsce, w którym ma powstać CW. Jeśli użytkownik go nie podał, zapytaj.
2. Sprawdź, czy są w nim komponenty „WF / Section”, „WF / Shared Block” i „WF / Sketch Mobile”. Gdy ich nie ma, zbuduj je na osobnej stronie „Content wireframes” według opisu niżej.
3. Buduj z instancji. Nazwy właściwości mają w Figmie dopisek z numerem (`Name#12:3`), więc odczytaj je z `componentPropertyDefinitions`.
4. Nazwy ramek: `NazwaStrony/ContentWireframe` i `NazwaStrony/Brief`. Warstwy nazywaj według skilla `nazewnictwo-warstw`. Nazw komponentów „WF / …” nie zmieniaj. Nowe ramki stawiaj w wolnym miejscu, nie zmieniaj istniejących.
5. Zrób zrzut i sprawdź listę „Kontrola” na końcu.

### Komponenty

Wszystko na auto layout. „Wypełnia” to FILL, „dopasowuje” to HUG. Ramki 1 px są wewnątrz (INSIDE).

**WF / Sketch Mobile**: zestaw wariantów z właściwością `Type`, po jednym na miniaturę, np. `Type=Hero`. Wariant ma stałe 72 na 96, zaokrąglenie 10, tło #f7f7f7, ramkę #e4e4e4 i przycina zawartość. Bez auto layoutu, kształty stoją w podanych punktach. Nową miniaturę dodaj jako kolejny wariant.

**WF / Shared Block**: poziomo, do środka w pionie, 440 stałe, wysokość dopasowuje, margines 16 na 24, zaokrąglenie 8, tło #f7f7f7, ramka #e4e4e4. W środku `txtContent` 14/150% #1a1a1a, wypełnia. Właściwość tekstowa `Text`.

**WF / Section**: poziomo, do góry, 440 stałe, wysokość dopasowuje, margines 16 na 20, odstęp 16, zaokrąglenie 8, tło #ffffff, ramka #e4e4e4.

- `frameCopy`: pionowo, odstęp 6, wypełnia szerokość, bez tła. Każdy tekst w środku wypełnia szerokość i dopasowuje wysokość:
  - `txtName` SemiBold 18/130% #1d4e9e, właściwość `Name`
  - `txtHeading` 14/150% #1a1a1a, właściwość `Heading`, widoczność `Show heading`
  - `txtContent` 13/145% #555555, odstęp akapitów 4, właściwość `Content`
  - `frameNote`: pionowo, margines 8 na 12, zaokrąglenie 8, tło #e8eef8, widoczność `Show note`; w środku `txtNote` 12/140% #0f2f66, właściwość `Note`
- `imgSketch`: instancja „WF / Sketch Mobile”, stałe 72 na 96, właściwość `Sketch` (podmiana instancji)

### Ramka strony i brief

- `NazwaStrony/ContentWireframe`: pionowo, 488 stałe, wysokość dopasowuje, bez odstępu i marginesu, zaokrąglenie 16, tło #f7f7f7, przycina zawartość.
  - `barTitle`: poziomo, do środka w pionie, wypełnia szerokość, wysokość 44, margines boczny 24, odstęp 12, tło #1d4e9e. W środku `groupDots` (trzy koła 8, odstęp 6, #ffffff) i `txtPageName` SemiBold 14/140% #ffffff.
  - `listSections`: pionowo, wypełnia szerokość, margines 24, odstęp 12. W środku `sectionTopBar` („WF / Shared Block”), sekcje („WF / Section”, np. `sectionHero`) i `sectionFooter` („WF / Shared Block”). Instancje wypełniają szerokość.
- `NazwaStrony/Brief`: pionowo, 360 stałe, margines 24, odstęp 16, zaokrąglenie 16, tło #ffffff, ramka #c5d3ec. W środku `txtBriefHeading` SemiBold 22/130% #1d4e9e i cztery ramki (pionowo, odstęp 2, wypełniają szerokość) z `txtLabel` 12/140% #555555 i `txtValue` 14/150% #1a1a1a. Brief stoi po lewej stronie ramki strony, 32 od niej, górne krawędzie równo.

### Pułapki

- Załaduj Noto Sans Regular i SemiBold przed wpisaniem tekstu. Gdy fontu nie ma, powiedz o tym, nie podmieniaj go po cichu.
- Ustaw FILL dopiero po dodaniu warstwy do rodzica z auto layoutem.
- `resize()` ustawia stały wymiar, więc HUG na wysokości ustaw po nim.
- Punkty to prawdziwa lista (`setRangeListOptions`, typ UNORDERED), bez wpisywania znaku „•”. Ustaw ją w instancji po wpisaniu tekstu. Gdy zamiast punktów jest zdanie, wyłącz listę.

## HTML

Jeden samodzielny plik bez skryptów, z tym szkieletem. Powtarzaj `sectionPage` dla sekcji i `framePage` dla stron. Miniatury rysuj jako SVG z kształtów wyżej: r to `rect` (x, y, width, height, rx), o to `ellipse` z tym samym polem (cx = x + szerokość / 2, cy = y + wysokość / 2).

```html
<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Content wireframe</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600&display=swap">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font:400 14px/1.5 "Noto Sans",system-ui,sans-serif;color:#1a1a1a;background:#242424;padding:32px;display:grid;gap:64px;justify-content:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.framePage{display:flex;flex-wrap:wrap;gap:32px;align-items:flex-start;justify-content:center;min-width:0}
.cardBrief{width:360px;max-width:100%;padding:24px;display:grid;gap:16px;background:#fff;border:1px solid #c5d3ec;border-radius:16px}
.txtBriefHeading{font-size:22px;line-height:1.3;font-weight:600;color:#1d4e9e}.listBrief{display:grid;gap:16px}.txtLabel{font-size:12px;line-height:1.4;color:#555;margin-bottom:2px}
.frameMain{width:488px;max-width:100%;background:#f7f7f7;border-radius:16px;overflow:hidden}
.barTitle{min-height:44px;padding:12px 24px;display:flex;align-items:center;gap:12px;background:#1d4e9e;color:#fff}.txtPageName{font-size:14px;line-height:1.4;font-weight:600}
.groupDots{display:flex;gap:6px}.iconDot{width:8px;height:8px;border-radius:50%;background:#fff}
.listSections{padding:24px;display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.sectionShared{padding:16px 24px;background:#f7f7f7;border:1px solid #e4e4e4;border-radius:8px}
.sectionPage{display:flex;gap:16px;align-items:flex-start;padding:16px 20px;background:#fff;border:1px solid #e4e4e4;border-radius:8px}
.frameCopy{flex:1;min-width:0;display:grid;gap:6px;overflow-wrap:anywhere}.imgSketch{flex:none;width:72px;height:96px}
.txtName{font-size:18px;line-height:1.3;font-weight:600;color:#1d4e9e}
.listPoints,.txtBody{font-size:13px;line-height:1.45;color:#555}.listPoints{list-style:none}li{position:relative;padding-left:19.5px}li::before{content:"•";position:absolute;left:7px}
.txtNote{font-size:12px;line-height:1.4;padding:8px 12px;border-radius:8px;background:#e8eef8;color:#0f2f66}
@media(max-width:560px){body{padding:12px}.listSections{padding:12px}.sectionPage{padding:16px 14px;gap:12px}}
@media print{body{background:#fff}.framePage{break-after:page}}
</style></head><body>
<article class="framePage">
  <aside class="cardBrief"><h2 class="txtBriefHeading">Brief strony</h2><dl class="listBrief">
    <div><dt class="txtLabel">Cel strony</dt><dd class="txtValue">…</dd></div>
    <!-- tak samo: Odbiorca, Główne CTA, Charakter strony -->
  </dl></aside>
  <div class="frameMain">
    <header class="barTitle"><span class="groupDots"><i class="iconDot"></i><i class="iconDot"></i><i class="iconDot"></i></span><h1 class="txtPageName">Nazwa strony</h1></header>
    <div class="listSections">
      <p class="sectionShared">Top bar</p>
      <section class="sectionPage" id="sectionHero">
        <div class="frameCopy">
          <h2 class="txtName">Hero</h2>
          <p class="txtHeading">„Nagłówek”</p>
          <ul class="listPoints"><li>Punkt</li></ul><!-- albo <p class="txtBody">Jedno zdanie</p> -->
          <p class="txtNote">Do ustalenia: …</p><!-- tylko przy otwartym pytaniu -->
        </div>
        <svg class="imgSketch" viewBox="0 0 72 96" aria-hidden="true"><rect x=".5" y=".5" width="71" height="95" rx="9.5" fill="#f7f7f7" stroke="#e4e4e4"/><rect x="8" y="8" width="56" height="40" rx="6" fill="#ededed"/><rect x="8" y="56" width="44" height="4" rx="3" fill="#e4e4e4"/><rect x="8" y="64" width="32" height="4" rx="3" fill="#e4e4e4"/><rect x="8" y="76" width="56" height="12" rx="6" fill="#1d4e9e"/></svg>
      </section>
      <p class="sectionShared">Footer</p>
    </div>
  </div>
</article>
</body></html>
```

## Kontrola

- Ramka 488, sekcje i bloki 440, brief 360, miniatury 72 na 96.
- Tylko kolory z tabeli, tylko Noto Sans, bez cieni.
- Odstęp 12 między sekcjami, margines 24 dookoła.
- Żaden tekst nie jest ucięty ani nie wychodzi poza ramkę.
- Sekcje bez nagłówka lub pytania nie mają pustego miejsca po ukrytych warstwach.
- Każda sekcja ma miniaturę, która pasuje do jej układu.
- Nie została treść przykładowa z komponentów („Nazwa sekcji”, „Do ustalenia: …”).
- Nazwy warstw i klas według skilla `nazewnictwo-warstw`.
