// scan-frame.js — inwentaryzacja surowych wartości z jednego widoku.
// Uruchom przez use_figma na pliku ŹRÓDŁOWYM. Read-only: nic nie tworzy, nic nie zmienia.
// PODMIEŃ NODE_ID na nodeId ramki (z URL-a: node-id=1-23  ->  "1:23").

const NODE_ID = '1:23';

const root = await figma.getNodeByIdAsync(NODE_ID);
if (!root) throw new Error('Nie ma węzła ' + NODE_ID + ' — sprawdź fileKey i nodeId.');

let page = root;
while (page && page.type !== 'PAGE') page = page.parent;
if (page) await figma.setCurrentPageAsync(page);

const M = figma.mixed;
const hex = c => '#' + [c.r, c.g, c.b]
  .map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');

const colors = new Map();   // "hex|alpha" -> {hex, alpha, count, roles}
const nums   = { fontSize:new Map(), gap:new Map(), padding:new Map(), radius:new Map(),
                 strokeWeight:new Map(), lineHeight:new Map(), letterSpacing:new Map() };
const fonts    = new Map();  // "Family|Style" -> count
const shadows  = new Map();
const icons    = new Map();  // "WxH" -> count
const bound    = new Map();  // nazwa property -> count  (sygnał: widok już ma tokeny)

const bump = (m, k) => { if (k === undefined || k === null || k === M) return; m.set(k, (m.get(k) || 0) + 1); };

function addColor(paint, role) {
  if (!paint || paint.type !== 'SOLID' || paint.visible === false) return;
  const a = +(paint.opacity === undefined ? 1 : paint.opacity).toFixed(3);
  const h = hex(paint.color);
  const key = h + '|' + a;
  let e = colors.get(key);
  if (!e) { e = { hex: h, alpha: a, count: 0, roles: {} }; colors.set(key, e); }
  e.count++;
  e.roles[role] = (e.roles[role] || 0) + 1;
}

const isIconish = n => {
  const s = ((n.name || '') + '|' + ((n.parent && n.parent.name) || '')).toLowerCase();
  return /icon|ikona|\bic-|\bic_/.test(s);
};

const all = [root, ...root.findAll(() => true)];

for (const n of all) {
  if (n.visible === false) continue;                       // ukryte = warianty robocze, zaśmiecają statystykę

  if (n.boundVariables) for (const k of Object.keys(n.boundVariables)) bump(bound, k);

  const isText = n.type === 'TEXT';

  // --- kolory ---
  if (Array.isArray(n.fills)) n.fills.forEach(p => addColor(p, isText ? 'textFill' : 'fill'));
  else if (isText && n.fills === M) {
    for (const seg of n.getStyledTextSegments(['fills'])) seg.fills.forEach(p => addColor(p, 'textFill'));
  }
  if (Array.isArray(n.strokes)) n.strokes.forEach(p => addColor(p, 'stroke'));

  // --- typografia ---
  if (isText) {
    if (n.fontSize !== M) bump(nums.fontSize, n.fontSize);
    if (n.fontName !== M) bump(fonts, n.fontName.family + '|' + n.fontName.style);
    if (n.fontSize === M || n.fontName === M) {
      for (const seg of n.getStyledTextSegments(['fontSize', 'fontName'])) {
        bump(nums.fontSize, seg.fontSize);
        bump(fonts, seg.fontName.family + '|' + seg.fontName.style);
      }
    }
    if (n.lineHeight !== M && n.lineHeight) {
      bump(nums.lineHeight, n.lineHeight.unit === 'AUTO' ? 'AUTO' : n.lineHeight.value + ' ' + n.lineHeight.unit);
    }
    if (n.letterSpacing !== M && n.letterSpacing) {
      bump(nums.letterSpacing, n.letterSpacing.value + ' ' + n.letterSpacing.unit);
    }
  }

  // --- odstępy: TYLKO w auto-layoucie, poza nim to śmieciowe zera ---
  if (n.layoutMode && n.layoutMode !== 'NONE') {
    bump(nums.gap, n.itemSpacing);
    if (n.layoutWrap === 'WRAP') bump(nums.gap, n.counterAxisSpacing);
    ['paddingTop','paddingRight','paddingBottom','paddingLeft'].forEach(p => bump(nums.padding, n[p]));
  }

  // --- promienie ---
  if ('cornerRadius' in n) {
    if (n.cornerRadius !== M) bump(nums.radius, n.cornerRadius);
    else ['topLeftRadius','topRightRadius','bottomRightRadius','bottomLeftRadius']
           .forEach(p => bump(nums.radius, n[p]));
  }

  // --- obrys ---
  if ('strokeWeight' in n && Array.isArray(n.strokes) && n.strokes.length) {
    if (n.strokeWeight !== M) bump(nums.strokeWeight, n.strokeWeight);
    else ['strokeTopWeight','strokeRightWeight','strokeBottomWeight','strokeLeftWeight']
           .forEach(p => bump(nums.strokeWeight, n[p]));
  }

  // --- cienie ---
  if (Array.isArray(n.effects)) for (const e of n.effects) {
    if (e.visible === false) continue;
    if (e.type !== 'DROP_SHADOW' && e.type !== 'INNER_SHADOW') continue;
    const k = [e.type, e.offset.x, e.offset.y, e.radius, e.spread || 0,
               hex(e.color), +e.color.a.toFixed(3)].join(' / ');
    bump(shadows, k);
  }

  // --- rozmiary ikon ---
  if (isIconish(n) && 'width' in n) bump(icons, Math.round(n.width) + 'x' + Math.round(n.height));
}

const top = (m, limit) => [...m.entries()]
  .sort((a, b) => b[1] - a[1]).slice(0, limit || 60)
  .map(([v, c]) => ({ v, c }));

const numList = m => [...m.entries()]
  .sort((a, b) => (typeof a[0] === 'number' && typeof b[0] === 'number') ? a[0] - b[0] : b[1] - a[1])
  .map(([v, c]) => ({ v, c }));

return {
  node: { id: root.id, name: root.name, type: root.type,
          w: Math.round(root.width), h: Math.round(root.height) },
  nodesScanned: all.length,
  alreadyBound: [...bound.entries()].map(([k, c]) => ({ property: k, count: c })),  // niepuste => patrz 01-ekstrakcja
  colors: [...colors.values()].sort((a, b) => b.count - a.count),
  fonts: top(fonts),
  fontSize: numList(nums.fontSize),
  lineHeight: top(nums.lineHeight),
  letterSpacing: top(nums.letterSpacing),
  gap: numList(nums.gap),
  padding: numList(nums.padding),
  radius: numList(nums.radius),
  strokeWeight: numList(nums.strokeWeight),
  iconSizes: top(icons, 20),
  shadows: top(shadows, 20)
};
