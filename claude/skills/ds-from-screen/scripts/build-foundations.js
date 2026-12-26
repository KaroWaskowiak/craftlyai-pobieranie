// build-foundations.js — buduje kolekcję Primitives w NOWYM pliku Foundations.
// Uruchom przez use_figma na pliku Foundations, PO akceptacji tabeli z fazy 2 (bramka G2).
//
// Wypełnij tablice KONFIGURACYJNE danymi ze zaakceptowanej propozycji. Nic tu nie jest
// wartością domyślną „na wszelki wypadek" — pusta tablica znaczy „tej grupy nie budujemy".
//
// Skrypt jest atomowy: wyjątek w połowie = żadna zmienna nie powstaje. Można go
// uruchomić w całości i poprawiać po błędzie.

// BEZPIECZNIK: wartości poniżej to PRZYKŁAD ILUSTRUJĄCY FORMAT, nie punkt startowy.
// Podmień je na dane ze zaakceptowanej tabeli i dopiero wtedy przestaw flagę.
const ZATWIERDZONE = false;
if (!ZATWIERDZONE) {
  throw new Error('Konfiguracja niepodmieniona. Wypełnij tablice danymi z zaakceptowanej ' +
                  'tabeli fazy 2 i ustaw ZATWIERDZONE = true.');
}

// ─────────────────────────── KONFIGURACJA ───────────────────────────

const DIMENSIONS = [];         // [px] — z tabeli „Dimension", np. [0, 0.5, 1, 2, 4, 8, 16, 24, 32]

const FONT_SIZES = [];         // px — każdy MUSI istnieć w DIMENSIONS (Font Size to alias)

const BORDER_WIDTHS = [];      // px — j.w., alias do Dimension

const FONT_WEIGHTS = [         // [numer, nazwa stylu z listAvailableFontsAsync]
  [400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold']
];

const LINE_HEIGHTS = [];       // % z widoku — dokumentacyjnie, nie da się zbindować (patrz 05 §3)

const OPACITIES = [];          // [numer, wartość 0-1], np. [[100, 0.08], [200, 0.16]]

const BREAKPOINTS = [];        // [nazwa, px] — ustal z użytkownikiem, nie z pamięci

const COLORS = {};             // rodzina -> { krok: '#hex' }.  Kolor brandowy TU NIE WCHODZI
                               // (zostaje lokalny w pliku produktowym, scope EFFECT_COLOR).
                               // Format: { Neutral: { 0: '#ffffff', 900: '#101010' }, Red: {...} }

const ALPHA_COLORS = [         // półprzezroczyste primitywy — alfa MUSI siedzieć w wartości
  // ['Color/Neutral/neutral-900 (8%)', '#1a1a20', 0.08],
];

// ────────────────────────── KONIEC KONFIGURACJI ──────────────────────────

const SCOPES = {
  dim: ['CORNER_RADIUS', 'WIDTH_HEIGHT', 'GAP'],
  fontSize: ['FONT_SIZE'],
  fontWeight: ['FONT_STYLE'],
  lineHeight: ['LINE_HEIGHT'],
  border: ['STROKE_FLOAT'],
  opacity: ['OPACITY'],
  breakpoint: ['WIDTH_HEIGHT'],
  color: ['ALL_FILLS']
};

const fmt = px => String(px).replace('.', '_');
const step = px => fmt(px / 4);

function rgba(hex, a) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16) / 255,
           g: parseInt(h.slice(2, 4), 16) / 255,
           b: parseInt(h.slice(4, 6), 16) / 255,
           a: a === undefined ? 1 : a };
}

if (!DIMENSIONS.length) throw new Error('DIMENSIONS puste — bez skali wymiarów nie ma czego budować.');
if (!Object.keys(COLORS).length) throw new Error('COLORS puste — potwierdź rodziny kolorów przed budową.');

// jedna kolekcja, tryb "Value"
const existing = await figma.variables.getLocalVariableCollectionsAsync();
if (existing.some(c => c.name === 'Primitives')) {
  throw new Error('Kolekcja Primitives już istnieje — to nie jest pusty plik. Przerwij i sprawdź.');
}
const col = figma.variables.createVariableCollection('Primitives');
col.renameMode(col.modes[0].modeId, 'Value');
const MODE = col.modes[0].modeId;

const made = new Map();
function mk(name, type, value, scopes, codeSyntax) {
  if (name.includes('.')) throw new Error('Kropka zabroniona w nazwie zmiennej: ' + name);
  const v = figma.variables.createVariable(name, col, type);
  v.setValueForMode(MODE, value);
  v.scopes = scopes;
  v.setVariableCodeSyntax('WEB', codeSyntax);
  made.set(name, v);
  return v;
}
const alias = t => figma.variables.createVariableAlias(t);

// 1. Dimension — musi powstać PRZED Font Size i Border Width (tamte są jego aliasami)
for (const px of DIMENSIONS) {
  mk(`Dimension/d-${step(px)} (${fmt(px)}px)`, 'FLOAT', px, SCOPES.dim, `dimension-${step(px).replace('_', '-')}`);
}

// 2. Font Size — ALIAS do Dimension
for (const px of FONT_SIZES) {
  const target = made.get(`Dimension/d-${step(px)} (${fmt(px)}px)`);
  if (!target) throw new Error(`Font Size ${px}px nie ma odpowiednika w DIMENSIONS — dodaj go najpierw.`);
  const n = Math.round(px / 4 * 100);
  mk(`Font Size/fs-${n}`, 'FLOAT', alias(target), SCOPES.fontSize, `font-size-${n}`);
}

// 3. Border Width — ALIAS do Dimension
for (const px of BORDER_WIDTHS) {
  const target = made.get(`Dimension/d-${step(px)} (${fmt(px)}px)`);
  if (!target) throw new Error(`Border Width ${px}px nie ma odpowiednika w DIMENSIONS.`);
  const n = Math.round(px * 100);
  mk(`Border Width/border-${n}`, 'FLOAT', alias(target), SCOPES.border, `border-width-${n}`);
}

// 4. Font Weight — STRING
for (const [n, style] of FONT_WEIGHTS) {
  mk(`Font Weight/fw-${n} (${style})`, 'STRING', style, SCOPES.fontWeight, `font-weight-${n}`);
}

// 5. Line Height — dokumentacyjnie (patrz 05-pulapki-api.md §3)
for (const n of LINE_HEIGHTS) {
  mk(`Line Height/lh-${n}`, 'FLOAT', n, SCOPES.lineHeight, `line-height-${n}`);
}

// 6. Opacity
for (const [n, val] of OPACITIES) {
  mk(`Opacity/opacity-${n}`, 'FLOAT', val, SCOPES.opacity, `opacity-${n}`);
}

// 7. Breakpoint
for (const [name, px] of BREAKPOINTS) {
  mk(`Breakpoint/bp-${name}`, 'FLOAT', px, SCOPES.breakpoint, `breakpoint-${name}`);
}

// 8. Kolory funkcyjne
for (const fam of Object.keys(COLORS)) {
  for (const s of Object.keys(COLORS[fam]).map(Number).sort((a, b) => a - b)) {
    const low = fam.toLowerCase();
    mk(`Color/${fam}/${low}-${s}`, 'COLOR', rgba(COLORS[fam][s]), SCOPES.color, `color-${low}-${s}`);
  }
}
for (const [name, hex, a] of ALPHA_COLORS) {
  const cs = 'color-' + name.split('/').pop().replace(/[()%\s]/g, '').replace(/-+/g, '-').toLowerCase();
  mk(name, 'COLOR', rgba(hex, a), SCOPES.color, cs);
}

return {
  collection: col.name,
  mode: col.modes[0].name,
  created: made.size,
  groups: [...made.keys()].reduce((acc, n) => {
    const g = n.split('/')[0]; acc[g] = (acc[g] || 0) + 1; return acc;
  }, {}),
  nastepnyKrok: 'RĘCZNIE: Assets → Libraries → Publish, potem włączyć bibliotekę w pliku produktowym (bramka G3).'
};
