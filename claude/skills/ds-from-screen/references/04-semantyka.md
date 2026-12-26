# 04 — Plik produktowy: semantyka i style

## Import primitywów z Foundations

```js
const libs = await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync();
const found = libs.find(l => l.name === 'Primitives' && l.libraryName.includes('Foundations'));
if (!found) throw new Error('Foundations niepodłączone — publikacja/włączenie biblioteki, bramka G3');

const metas = await figma.teamLibrary.getVariablesInLibraryCollectionAsync(found.key);

// DEDUPLIKACJA — API zwraca też stare wersje po rename, obie z ważnym kluczem
const seen = new Map();
for (const m of metas) if (!seen.has(m.name)) seen.set(m.name, m.key);

const remote = new Map();
for (const [name, key] of seen) remote.set(name, await figma.variables.importVariableByKeyAsync(key));
```

Bez deduplikacji dostaniesz dwa `Dimension/d-4 (16px)` o różnych ID, aliasy rozjadą się między nimi i wykryjesz to dopiero przy audycie duplikatów.

## Kolejność kolekcji

```
1. Primitives (lokalne)     → Color/Brand/* , scope EFFECT_COLOR
2. Typography Devices       → tryby Desktop / Mobile, alias → REMOTE Font Size/fs-*
3. Semantic                 → Spacing, Section Spacing, Radius, Icon Size,
                              Icon Stroke Weight, Typography (alias → Typography Devices)
4. Color                    → Background, Text, Border, Status, Interactive, Icon,
                              Accent, Decorative
```

Kolekcję `Typography Devices` twórz **z dwoma trybami od razu**:

```js
const col = figma.variables.createVariableCollection('Typography Devices');
col.renameMode(col.modes[0].modeId, 'Desktop');
const mobileId = col.addMode('Mobile');
```

Dodanie trybu później do kolekcji z wypełnionymi zmiennymi jest możliwe, ale każda zmienna dostanie w nowym trybie kopię wartości z pierwszego trybu i trzeba przejść wszystkie ręcznie.

## Wyłącznie aliasy

```js
v.setValueForMode(modeId, figma.variables.createVariableAlias(target));
```

Dozwolone literały w `Semantic` / `Color` — **tylko te trzy**:

| Zmienna | Wartość | Powód |
|---|---|---|
| `Radius/radius-full` | 9999 | brak primitywu „nieskończoność" |
| `Spacing/spacing-auto` | `"auto"` (STRING) | wartość CSS, nie wymiar |
| `Radius/radius-auto` | `"auto"` (STRING) | j.w. |

Cokolwiek innego → zgłoś jako dziurę w primitywach, nie wpisuj literału. Typowy przypadek: przezroczystość (`rgba(255,255,255,0)`) dla wariantu `Outlined`. Właściwe rozwiązanie to primitive przezroczysty w Foundations, a nie literał w warstwie semantycznej.

## Mapowanie ról koloru

Z fazy 1 masz `roles` przy każdym hexie — użyj ich:

| Rola w skanie | Kandydat na token |
|---|---|
| dominujące tło strony | `Background/Primary` |
| tło kart/sekcji różne od strony | `Background/Secondary` albo `Background/Subtle` |
| `textFill` najciemniejszy, najczęstszy | `Text/Primary` |
| `textFill` jaśniejszy, rzadszy | `Text/Secondary` |
| `stroke` na kontenerach | `Border/Default` |
| kolor brandowy na akcjach | `Interactive/Brand/Default` |
| czerwony przy komunikatach | `Status/Error` |

Nazwy: **PascalCase**, `<Rola>/<Wariant>` albo `<Rola>/<Wariant>/<Stan>`.

Stany: dla nowego systemu ustal **jeden** rejestr i trzymaj się go — `Default` / `Hover` / `Pressed` / `Focus` / `Disabled`. Nie mieszaj z `Hovered` / `Focused`. Współistnienie obu w jednym pliku to klasyczny dług, który potem trzeba prostować w opublikowanej bibliotece.

Scopes wg roli:

| Grupa | `scopes` |
|---|---|
| `Background`, `Status`, `Accent`, `Decorative`, `Interactive` | `ALL_FILLS` |
| `Text` | `TEXT_FILL` |
| `Border` | `STROKE_COLOR` |
| `Icon` | `ALL_FILLS, STROKE_COLOR` |

## Tokeny komponentów

**Nie twórz ich z wyprzedzenia.** Grupa `Input/*`, `Toggle/*`, `Chip/*` powstaje dopiero wtedy, gdy realny komponent potrzebuje wartości, której semantyka nie wyraża (np. obrys pola w stanie spoczynku ma być ciemniejszy niż uniwersalny `Border/Default`).

Wtedy: pełna grupa na **każdą rolę i każdy stan**, wszystko aliasami. Nie pół grupy „na razie".

## Text styles

```js
const FAMILY = '<rodzina odczytana z widoku>';   // nie wpisuj z pamięci — patrz uwaga niżej

const s = figma.createTextStyle();
s.name = 'Typography/Body Md/Regular';
await figma.loadFontAsync({ family: FAMILY, style: 'Regular' });
s.fontName  = { family: FAMILY, style: 'Regular' };
s.fontSize  = 16;                         // zostanie nadpisane bindingiem
s.lineHeight = { unit: 'PERCENT', value: 150 };   // literał — patrz 05 §3
s.setBoundVariable('fontSize',  semanticTypographyVar);
s.setBoundVariable('fontStyle', remoteFontWeightVar);
```

- `fontFamily` **nigdzie nie jest bindowany** — wpisany literalnie w każdym stylu.
- Nazwy stylów fontu sprawdź przez `figma.listAvailableFontsAsync()`, nie zgaduj („SemiBold" vs „Semi Bold" vs „600").
- `loadFontAsync` dla **każdej** pary rodzina+waga, przed jakąkolwiek edycją tekstu.
- W komponentach **nakładaj text style** (`setTextStyleIdAsync`), nie binduj `fontSize`/`fontStyle` ręcznie — bindingi przychodzą ze stylu.

## Effect styles

```js
const es = figma.createEffectStyle();
es.name = 'Shadow/shadow-100 (sm)';
es.effects = [{ type: 'DROP_SHADOW', color: {r:0,g:0,b:0,a:0.08},
                offset: {x:0,y:1}, radius: 2, spread: 0,
                visible: true, blendMode: 'NORMAL' }];
```

⚠️ Binding zmiennej do `color` efektu **resetuje alpha do 1**. Wymaga drugiego, osobnego commitu i weryfikacji `es.effects[0].color.a`. Kod w `05-pulapki-api.md` §2.

## Audyt zamykający fazę (bramka G4)

Uruchom `scripts/audit-tokens.js`. Musi wyjść:

- 0 zmiennych z `ALL_SCOPES`,
- 0 zmiennych bez Code Syntax WEB,
- 0 kropek w nazwach,
- 0 literałów w `Semantic`/`Color` poza trzema dozwolonymi,
- 0 nazw występujących jednocześnie jako liść i folder (`Icon/Default` obok `Icon/Default/Hover` — kolizja),
- 0 duplikatów roli pod inną nazwą (`radius-0` i `radius-none`).
