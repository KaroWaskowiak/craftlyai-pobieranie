---
name: content-wireframe
description: Tworzy content wireframe (CW) zawsze w tym samym stylu, w Figmie lub HTML. Użyj, gdy pada „CW”, „content wireframe” albo „makieta treści”. Nie do makiet lo-fi na design systemie.
---

# Content wireframe (CW)

CW pokazuje, jakie sekcje ma strona i co jest w każdej z nich. To nie jest projekt ekranu. Wygląd jest zawsze ten sam. Nie zmieniaj kolorów, fontu, wymiarów ani układu, chyba że użytkownik wprost o to poprosi.

Wzorem są wymiary, kolory i miniatury opisane niżej. Gdy użytkownik wskaże plik z gotowymi CW, porównaj z nim wynik.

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

1. Ustal plik docelowy. Jeśli użytkownik go nie podał, zapytaj.
2. Sprawdź, czy w pliku są komponenty „WF / Section”, „WF / Shared Block” i „WF / Sketch Mobile” (zestaw z właściwością Type). W pliku wzoru są na stronie „Content wireframes” i nie są opublikowane jako biblioteka, więc nie da się ich zaimportować do innego pliku.
3. Gdy są, wstawiaj instancje. „WF / Section” ma właściwości Name, Heading, Content, Note, Sketch (podmiana instancji), Show heading i Show note. „WF / Shared Block” ma Text. Nazwy właściwości mają dopisek z numerem, więc odczytaj je z komponentu.
4. Gdy ich nie ma, najpierw utwórz te trzy komponenty według wymiarów powyżej, a potem buduj z instancji. Nową miniaturę dodaj jako kolejny wariant Type.
5. Wszystko na auto layout. Nazwy ramek: `NazwaStrony/ContentWireframe` i `NazwaStrony/Brief`. Warstwy w środku nazywaj według skilla `nazewnictwo-warstw`, np. `sectionHero`. Nazw komponentów „WF / …” nie zmieniaj. Nowe ramki stawiaj w wolnym miejscu, nie zmieniaj istniejących.
6. Punkty ustaw jako prawdziwą listę w Figmie, bez wpisywania znaku „•”.
7. Na końcu zrób zrzut i porównaj z ramką wzoru: szerokości, kolory, odstępy i ucięte teksty.

## HTML

Te same wymiary, jeden samodzielny plik bez skryptów, tło strony #242424, miniatury jako SVG. Klasy i identyfikatory według skilla `nazewnictwo-warstw`. Brief obok ramki, a na wąskim ekranie nad nią.
