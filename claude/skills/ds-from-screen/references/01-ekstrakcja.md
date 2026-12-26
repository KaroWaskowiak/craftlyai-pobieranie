# 01 — Ekstrakcja wartości z widoku

## Ramka w Figmie (źródło preferowane)

`fileKey` i `nodeId` wyciąga się z URL-a:
`https://www.figma.com/design/<fileKey>/<nazwa>?node-id=1-23` → `nodeId = "1:23"` (myślnik w URL-u, dwukropek w API).

Skrypt: `scripts/scan-frame.js`. Co warto wiedzieć o odczycie:

### Pułapki odczytu

| Właściwość | Pułapka |
|---|---|
| `cornerRadius` | zwraca `figma.mixed`, gdy rogi się różnią → czytaj `topLeftRadius` itd. osobno |
| `fills` / `strokes` | mogą być `figma.mixed` na TEXT z mieszanym formatowaniem → `getStyledTextSegments(['fills','fontSize','fontName'])` |
| `fontSize`, `fontName` | j.w. — na TEXT z mieszanym formatowaniem to `figma.mixed` |
| `boundVariables` | **zawsze istnieje jako `{}`**, nawet gdy nic nie jest zbindowane. Test: `Object.keys(n.boundVariables).length > 0` |
| padding / `itemSpacing` | mają sens **tylko** gdy `layoutMode !== 'NONE'`; poza auto-layoutem to śmieciowe zera |
| `strokeWeight` | `figma.mixed`, gdy krawędzie mają różną grubość → `strokeTopWeight` itd. |
| `opacity` | osobno na węźle i osobno w `paint.opacity` — to dwie różne rzeczy, notuj obie |
| `visible === false` | węzły ukryte **pomijaj** — to zwykle warianty robocze, zaśmiecają statystykę |

### Co skan MUSI zwrócić, żeby faza 2 miała sens

Nie sama lista wartości — także **kontekst roli**, bo ten sam hex jako tło i jako tekst to dwa różne tokeny semantyczne:

```json
{"hex":"#1a1a20","alpha":1,"count":23,"roles":{"textFill":19,"fill":3,"stroke":1}}
```

Bez `roles` nie da się zaproponować mapowania `Text/Primary` vs `Background/Inverse` i cała faza 4 zamienia się w zgadywanie.

### Widok ma już zbindowane zmienne

Jeśli w skanie pojawiają się `boundVariables` — widok pochodzi z pliku, który już ma jakiś system. **Zatrzymaj się i zapytaj**, czy budujemy nowy system, czy audytujemy istniejący. To drugie jest poza zakresem tego skilla — audyt istniejącej biblioteki rządzi się innymi regułami (nie wolno ruszać opublikowanych tokenów).

---

## Strona www

Wymaga konektora przeglądarki (Claude in Chrome albo równoważny). Bez niego — poproś użytkownika o zrzuty ekranu z panelu DevTools albo o eksport do Figmy.

Odczyt przez `getComputedStyle` na realnych elementach, **przy co najmniej trzech szerokościach viewportu** (np. 375 / 768 / 1440). Trzy, nie dwie: wartość identyczna przy dwóch szerokościach, a inna przy trzeciej, dowodzi, że są ≥3 dyskretne kroki, a nie płynna skala. Dwie szerokości nie odróżnią `clamp()` od breakpointów.

Zbieraj: `font-size`, `font-weight`, `line-height`, `color`, `background-color`, `border-color`, `border-width`, `border-radius`, `padding`, `gap`, `box-shadow`.

Uwaga: `getComputedStyle` zwraca `line-height` **w pikselach**, nawet gdy w CSS jest bezjednostkowy. Przelicz na % względem `font-size` tego samego elementu, bo tak to żyje w Figmie.

Jeśli strona używa CSS custom properties — przeczytaj je bezpośrednio z `:root`. To gotowy inwentarz tokenów autora i jest wart więcej niż cała reszta skanu:

```js
[...document.styleSheets].flatMap(s => { try { return [...s.cssRules] } catch { return [] } })
  .filter(r => r.selectorText === ':root')
  .flatMap(r => [...r.style].filter(p => p.startsWith('--')).map(p => [p, r.style.getPropertyValue(p).trim()]))
```

---

## Zrzut ekranu

**Wiarygodne:** kolory (odczyt piksela), proporcje, hierarchia wizualna, liczba poziomów typografii.
**Niewiarygodne:** dokładne px odstępów, rozmiary fontu, promienie, grubości obrysu, parametry cieni.

Zasada: każda liczba z samego zrzutu wchodzi do tabeli fazy 2 z oznaczeniem `[szacowana]` i wymaga potwierdzenia. Jeżeli zrzut jest jedynym wejściem, **powiedz to wprost przed startem**: system będzie miał poprawną paletę i strukturę, ale skale wymiarowe będą propozycją, nie odwzorowaniem.

Nie udawaj precyzji. „Wygląda na 16 px" to `[szacowana] 16 px`, nie `16 px`.
