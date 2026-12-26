---
name: nazewnictwo-warstw
description: Konwencja nazw warstw w Figmie oraz klas i identyfikatorów w HTML. Użyj zawsze, gdy tworzysz lub zmieniasz cokolwiek w Figmie albo HTML, także razem z innym skillem.
---

# Konwencja nazewnictwa warstw w Figmie

Sztuczna inteligencja nigdy nie „widzi” pliku Figmy tak, jak widzi go projektant. Integracja MCP Figmy oraz każde narzędzie do konwersji projektu na kod czy przekazywania go programistom odczytuje plik jako dane strukturalne (drzewo typów węzłów, pozycji i nazw) a nazwa jest jedynym polem, które niesie znaczenie. Skan metadanych zwraca informację „FRAME, 320x64, name: Frame 47” bez żadnej dodatkowej informacji o tym, do czego służy ta ramka. Natomiast jeśli dostaniemy informację „FRAME, 320x64, name: header” to nazwa niesie intencję. Dopasowywanie również odbywa się po nazwie, wyszukiwanie komponentów, mapowanie Code Connect i wykrywanie nadpisań tekstu, wszystko to opiera się na dokładnym lub rozmytym dopasowaniu nazw, więc niekonsekwentne lub domyślne nazwy ("Rectangle 12", "Group 3") psują automatyczne dopasowywanie.

Konwencja opisana poniżej traktuje nazwy warstw tak, jak kod traktuje identyfikatory: jeden mały, konsekwentny słownik, stosowany tak samo wszędzie, aby zarówno ludzie, jak i AI mogli przewidzieć nazwę, zanim ją zobaczą.

* * *
### 1\. Podstawowe zasady

*   **Zawsze camelCase.** Pierwsza litera mała, bez spacji, bez myślników, bez podkreślników – poza użyciem jako separator stanu/wariantu. To odzwierciedla sposób, w jaki te same nazwy będą później występować jako zmienne JS, klasy CSS czy identyfikatory widoków, więc nazwa warstwy i jej odpowiednik w kodzie wyglądają jak to samo słowo.
*   **Prefiks typu.** Każda nazwa warstwy zaczyna się od krótkiego prefiksu określającego, czym jest dany element (`frame`, `bar`, `section`, `txt`, `img`, `icon`, `btn`, `input` ) po którym następuje opis jego funkcji. To jedna zmiana, która sprawia, że drzewo warstw jest czytelne na pierwszy rzut oka, zarówno w Figmie, jak i w zrzucie metadanych.
*   **Znaczenie, nie wygląd.** Nazywaj to, do czego element _służy_, nie to, jak aktualnie _wygląda_ (np. `btnSubmit` a nie `btnBlue` ).
*   **Elementy powtarzalne zawsze z opisem.** Sam prefiks (`section`, `slider`, `card`) jest dopuszczalny tylko dla elementu, który strukturalnie może istnieć tylko raz na ekranie (np. `frameMain`, `barTop`). Wszystko, co może się powtórzyć, sekcje, karty, slidery, elementy listy, zawsze powinny zawierać opis (np. `sectionBookings`, a nie `section`).
*   **Żadnych domyślnych nazw.** Nic nie trafia do wdrożenia z pozostawionym "Frame 47", "Group 12" czy "Rectangle 3". Zmieniaj nazwy w miarę budowania, nie jako porządki na końcu.
*   **Jedno słowo na jedno pojęcie.** Wybierz jeden termin dla powtarzającej się idei (zawsze dajemy `heading`, a nie czasem `heading`, a czasem `title`), tak, aby to samo słowo znaczyło to samo w każdym pliku.

* * *
### 2\. Prefiksy typów

**Wzorzec:** `{prefiks}{Opis}` – prefiks małą literą, opis dużą literą (całość jako camelCase).

| Prefiks | Do czego służy | Przykład |
| ---| ---| --- |
| `frame` | Kontener układu (zwykle auto-layout), to zarezerwowana nazwa dla głównego kontenera treści ekranu. | `frameMain` |
| `bar` | Trwały pasek UI na górze/dole ekranu. Dodaj `Sticky`, gdy pozostaje przypięty podczas przewijania resztą ekranu. | `barTopSticky`, `barBottom` |
| `section` | Nazwany blok treści wewnątrz głównego kontenera. | `sectionBookings`, `sectionRecommended` |
| `group` | Luźna grupa bez zachowań układu (używać rzadko, wszędzie gdzie możliwe używamy `frame`) | `groupDecorative` |
| `txt` | Każda warstwa tekstowa | `txtHeading`, `txtBody`, `txtErrorMessage` |
| `img` | Obraz rastrowy / zdjęcie | `imgHeroBanner`, `imgAvatarUser` |
| `icon` | Ikona wektorowa | `iconChevronRight`, `iconClose` |
| `btn` | Klikalny przycisk | `btnSubmit`, `btnCancel` |
| `input` | Pole formularza | `inputEmail`, `inputPassword` |
| `card` | Samodzielna karta treści | `cardProduct`, `cardTestimonial` |
| `list` | Powtarzalna kolekcja elementów | `listNavItems`, `listSearchResults` |
| `slider` | Poziomo przewijana kolekcja z własnymi kontrolkami | `sliderRecommended`, `sliderRecommendedList`, `sliderRecommendedIndicator` |
| `badge` | Mały znaczek statusu lub etykieta | `badgeNew`, `badgeSale` |
| `divider` | Linia lub separator | `dividerSection` |

Jeśli coś nie pasuje do żadnego prefiksu powyżej, nie wymuszaj go tylko dodaj go do tej tabeli, aby zespół pozostał przy jednym, wspólnym słowniku, a nie wymyślał osobne prefiksy dla każdego pliku.

* * *
### 3\. Hierarchia i nazwy złożone

Domyślnie stosuj konkatenację – włącz kontekst rodzica bezpośrednio w opis dziecka, w pełnym camelCase, bez ukośników i znaków interpunkcyjnych. Jest wzorzec, który powinnien bys zastosowany dla złożonych elementów, takich jak slider (np. `sliderRecommendedList`, `sliderRecommendedIndicator`).

```plain
RegisterFlight/PassengerDetails
├─ barTopSticky
├─ frameMain
│   ├─ sectionRecommended
│   │   └─ sliderRecommended
│   │       ├─ sliderRecommendedList
│   │       └─ sliderRecommendedIndicator
│   └─ sectionBookings
│       ├─ cardBookingUpcoming
│       └─ cardBookingPast
└─ barBottomFixed
```

Pomiń powtórzony środkowy segment tylko wtedy, gdy jest naprawdę zbędny w danym kontekście – wewnątrz `cardBookingUpcoming` etykieta daty może zostać `txtDate`, a nie w pełni rozpisana `cardBookingUpcomingTxtDate`, bo nic innego w tej karcie nie mogłoby zostać z nią pomylone). W momencie, gdy w tym samym rodzicu może istnieć więcej niż jedna instancja tego samego opisu, używaj pełnej, złączonej formy, aby nazwy pozostały unikalne.

* * *
### 4\. Nazywanie ekranów i flow

Ramki najwyższego poziomu – widoki, w których zagnieżdża się wszystkie inne kontenery i framy – podlegają innej zasadzie nazewnictwa. Używaj `{Flow}/{NazwaEkranu}`, z `/` jako separatorem i PascalCase w każdym segmencie, bez spacji: `RegisterFlight/SelectDate`. Samodzielny ekran bez flow po prostu pomija ukośnik: `Settings`, `Profile`.

Nie jest to niekonsekwencja względem wcześniej wskazanej reguły, gdyż takie formatowanie nazw widoków pozwala na łatwiejsze eksportowanie widoków w Figmie. Eksport ramek do PNG lub PDF odczytuje `/` w nazwie i zamienia go w strukturę folderów w eksportowanym pakiecie, więc `RegisterFlight/SelectDate` i `RegisterFlight/Payment` trafiają jako `SelectDate.png` i `Payment.png` w folderze `RegisterFlight/`, a `Settings.png` leży samodzielnie w katalogu głównym.

```plain
RegisterFlight/SelectDate
RegisterFlight/PassengerDetails
RegisterFlight/SeatSelection
RegisterFlight/Payment
RegisterFlight/Confirmation

Settings
Profile
```

Nazwy muszą być pisane jednolicie, `RegisterFlight/SelectDate` obok błędnie wpisanego `Register Flight/Payment` nie tylko wygląda niekonsekwentnie, ale tworzy również dwa osobne foldery eksportu, a nie jeden.

* * *

### 5\. Krótka lista kontrolna

**Pamiętaj:**
*   Zmień nazwę każdej warstwy przed przejściem dalej.
*   Zaczynaj od prefiksu typu, potem opisowa nazwa w camelCase: `iconClose`, nie `closeIcon` czy `Icon_Close`.
*   Łącz kontekst rodzica w nazwę dziecka dla elementów złożonych (`sliderRecommendedList`), a nie poprzez przestrzenie nazw z ukośnikiem.
*   Zawsze dodawaj opis do wszystkiego, co może się powtórzyć (`sectionBookings`, `cardProduct`), sam prefiks zarezerwuj dla elementów strukturalnie jedynych w swoim rodzaju (`frameMain`, `barTop`).
*   Zaznaczaj przypięcie/stickiness wyraźnie w nazwach pasków (`barTopSticky`), nie zakładaj tego domyślnie.
*   Dla ramek najwyższego poziomu (ekranów) używaj `Flow/Krok` w PascalCase (`RegisterFlight/SelectDate`).
*   Trzymaj się jednego słowa na jedno pojęcie w całym zespole (`heading`, a nie `heading`/`title` na zmianę).

**Nie rób:**
*   Nie nazywaj po wyglądzie lub pozycji (`blueButton`, `topText`, `rightIcon`).
*   Nie zostawiaj domyślnych nazw Figmy (`Frame 12`, `Group 3`, `Rectangle 8`, `Vector`).
*   Nie zostawiaj powtarzalnego kontenera bez opisu (`section`, `slider`), gdy na tym samym ekranie może istnieć więcej niż jeden.
*   Nie używaj `/` wewnątrz ekranu dla jego warstw wewnętrznych, konwencja z ukośnikiem dotyczy tylko nazw ramek najwyższego poziomu (ekranów).
*   Nie mieszaj stylów wielkości liter w jednym pliku (`btn_submit`, `BtnSubmit`, `btnsubmit` obok siebie).
*   Nie używaj tej samej nazwy dla niezwiązanych warstw w tym samym pliku, to psuje każde wyszukiwanie po nazwie, automatyczne czy ręczne.
*   Nie chowaj znaczenia w polu opisu zamiast w nazwie, opisy są na dodatkowy kontekst, nie zamiennik czytelnej nazwy.

* * *

### 6\. Stosowanie w HTML

Te same nazwy, które warstwa ma w Figmie, dostają klasy i identyfikatory w HTML.

*   Klasa to `{prefiks}{Opis}` w camelCase: `<section class="sectionBookings">`, `<button class="btnSubmit">`, `<h1 class="txtHeading">`. Bez myślników, podkreślników i nazw od wyglądu.
*   Znacznik mówi, czym element jest dla przeglądarki (`header`, `main`, `section`, `button`), a klasa, do czego służy. Główny kontener treści to `<main class="frameMain">`.
*   Element powtarzany ma jedną wspólną klasę (`cardProduct`). Identyfikator (`id`) dodaj, gdy trzeba wskazać konkretny egzemplarz, i niech będzie niepowtarzalny na stronie.
*   Polskie nazwy zapisuj bez znaków diakrytycznych: „Jak to działa” to `sectionJakToDziala`.
*   Ekran, który w Figmie nazywa się `RegisterFlight/SelectDate`, w HTML ma tę samą nazwę w tytule lub nazwie pliku, np. `RegisterFlight-SelectDate.html`.

### 7\. Co zostaje bez zmian

*   Istniejące warstwy, komponenty i style, których nie dotyczy prośba. Zmieniaj ich nazwy tylko wtedy, gdy użytkownik o to prosi.
*   Nazwy komponentów, wariantów i właściwości z podłączonej biblioteki lub design systemu.
*   Nazwy, które wprost ustala inny skill albo konwencja danego projektu.

Na końcu pracy przejrzyj nazwy według listy z punktu 5.
