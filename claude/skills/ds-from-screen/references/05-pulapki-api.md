# 05 — Pułapki Figma Plugin API

Przeczytaj **przed** napisaniem kodu bindującego. Każdy punkt to realny, powtarzalny błąd, nie teoria.

---

## 1. `setBoundVariableForPaint` nie wpisuje rozwiązanej wartości → czarne węzły

Zbindowanie zmiennej do paintu zwraca paint z bindingiem, ale `color` zostaje **taki, jaki był**. Efekt: element renderuje się na czarno (albo w poprzednim kolorze), mimo że binding w panelu wygląda poprawnie.

Konieczny **wzorzec dwuprzebiegowy** — zbinduj, potem odczytaj z powrotem i przypisz rozwiązany kolor:

```js
// przebieg 1 — binding
let paint = JSON.parse(JSON.stringify(node.fills[0]));
paint = figma.variables.setBoundVariableForPaint(paint, 'color', variable);
node.fills = [paint];

// przebieg 2 — rozwiązanie wartości przez cały łańcuch aliasów
const resolved = variable.resolveForConsumer(node).value;   // {r,g,b,a}
const p2 = JSON.parse(JSON.stringify(node.fills[0]));
p2.color   = { r: resolved.r, g: resolved.g, b: resolved.b };
p2.opacity = resolved.a;
node.fills = [p2];

// weryfikacja — bez niej nie wiesz, czy zadziałało
if (node.fills[0].color.r === 0 && node.fills[0].color.g === 0) throw new Error('fallback czarny');
```

Dotyczy `fills`, `strokes`, kolorów efektów i obrysów ikon. Ten sam błąd wraca przy każdym przepięciu w fazie 5.

## 2. Binding koloru efektu resetuje alpha do 1

`figma.variables.setBoundVariableForEffect(effect, 'color', v)` + zapis przez `style.effects = [...]` kasuje alfę, nawet jeśli ustawisz ją bezpośrednio przed przypisaniem. Jeden łączony przebieg **nie przechodzi**.

```js
// commit 1: binding
style.effects = [ figma.variables.setBoundVariableForEffect(eff, 'color', v) ];
// commit 2: OSOBNY — odczyt i naprawa alfy
const e = JSON.parse(JSON.stringify(style.effects[0]));
e.color = { ...e.color, a: 0.08 };
style.effects = [e];
if (style.effects[0].color.a !== 0.08) throw new Error('alpha nie przeszła');
```

## 3. Line-height nie da się zbindować do procentu

Figma traktuje zbindowaną liczbę jako **piksele**, niezależnie od ustawionej jednostki. Zostaw `lineHeight` literalnym procentem na text stylu. Nie próbuj tego tokenizować.

## 4. `paint.opacity` jest kasowany przy przeliczeniu paintu z bindingiem

Alfa **musi siedzieć w wartości zmiennej**, nigdy w `paint.opacity` obok bindingu. Dlatego kolory półprzezroczyste to osobne primitywy (`neutral-900 (8%)`), a nie ten sam token z ustawioną alfą.

Test regresji: sklonuj węzeł i sprawdź `fills[0].opacity` w kopii — w oryginale bywa poprawna, w klonie już nie.

## 5. `boundVariables` zawsze istnieje jako `{}`

```js
if (node.boundVariables) { … }                          // ZAWSZE prawda — bezużyteczne
if (Object.keys(node.boundVariables).length > 0) { … }  // poprawnie
```

## 6. Na TEXT `fontSize` i `fills` w `boundVariables` są TABLICAMI

To wyjątek — na wszystkich innych typach węzłów to pojedyncze obiekty.

```js
const fsRef = node.boundVariables.fontSize;
const id = Array.isArray(fsRef) ? fsRef[0].id : fsRef.id;
```

Pominięcie tego powoduje **ciche** niepowodzenia w skryptach masowo bindujących typografię — nic nie rzuca wyjątku, po prostu nie działa.

## 7. `resize()` na auto-layout wymusza FIXED na obu osiach

Kolejność bez wyjątków: `layoutMode` → `resize()` → `primaryAxisSizingMode` / `counterAxisSizingMode`.
`layoutSizingHorizontal/Vertical = 'FILL'|'HUG'` ustawiaj **po** `appendChild`.
`node.resize(w, h)` resetuje obie osie — nie ma wersji jednoosiowej.

## 8. `figma.createAutoLayout()` nadaje domyślne białe wypełnienie

Dla kontenera układu to surowa wartość, która przechodzi na wszystkie klony (w jednym komponencie dało 36 surowych fillów w 12 wariantach). Po utworzeniu kontenera: `node.fills = []`.

## 9. `figma.currentPage` nie utrzymuje się między wywołaniami

`await figma.setCurrentPageAsync(page)` na początku **każdego** skryptu, maksymalnie **raz na skrypt**. Pracę wielostronicową rozbij na równoległe wywołania, jedno na stronę.

## 10. Skrypt, który rzuci wyjątek, nie wykonuje się w ogóle

Atomowość. Po błędzie: przeczytaj komunikat, popraw, uruchom ponownie — nie ma częściowego stanu do sprzątania. To dobra wiadomość: można pisać duże skrypty bez ostrożnościowego dzielenia.

## 11. Kropka w nazwie zmiennej jest zabroniona

`d-0_125`, nie `d-0.125`. Figma odrzuci nazwę.

## 12. Publikacja biblioteki i włączenie jej w pliku konsumującym — wyłącznie ręcznie

Nie ma API. Ani do publikacji, ani do włączenia, ani do akceptacji update'u. Zawsze informuj, że to krok człowieka.

## 13. `getVariablesInLibraryCollectionAsync` zwraca duplikaty po rename

Stara i bieżąca wersja nazwy, obie z ważnym kluczem. **Zawsze deduplikuj po nazwie przed importem** — kod w `04-semantyka.md`.

## 14. `componentPropertyDefinitions` rzuca wyjątek na wadliwym zestawie wariantów

Czytaj w `try/catch`. Brak wyjątku to jednocześnie test poprawności zestawu.

## 15. Dzieci auto-layoutu ignorują ręczne `x` / `y`

Kolejność zmieniasz przez `appendChild` / `insertChild`, nie przez współrzędne.

## 16. `addComponentProperty` na wariancie w zestawie rzuca wyjątek

„Can only set component property definitions on a product component". Kolejność: zbuduj jeden wariant → dodaj properties → `clone()` → dopiero `combineAsVariants`. `clone()` zachowuje klucze.

## 17. Zmiennej opacity 0–1 nie da się zbindować do `node.opacity`

Figma traktuje zbindowaną liczbę jak procent.

---

## Audyt po każdej zmianie tokenów

Przeskanuj `node.boundVariables` po **wszystkich** typach właściwości, nie tylko `fills`: `strokes`, `itemSpacing`, `paddingTop/Right/Bottom/Left`, `topLeftRadius` (i pozostałe rogi), `strokeWeight`, `fontSize`, `opacity`, `width`, `height`.

Zgrupuj po nazwie zmiennej. **Jeśli jedna nazwa mapuje się na więcej niż jedno ID — jest duplikat do uzgodnienia.** To jedyny sposób, żeby wykryć rozjazd po imporcie z biblioteki.
