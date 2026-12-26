// audit-tokens.js — audyt higieny tokenów. Read-only.
// Uruchom przez use_figma na dowolnym pliku po każdej zmianie (bramka G4).
// Pusta lista w każdej kategorii = zaliczone. Cokolwiek innego = do naprawy przed dalszą pracą.

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();

const byId = new Map(vars.map(v => [v.id, v]));
const colById = new Map(cols.map(c => [c.id, c]));

const issues = {
  allScopes: [],        // scope ALL_SCOPES — zabronione
  noCodeSyntax: [],     // brak Code Syntax WEB
  dotInName: [],        // kropka w nazwie (Figma i tak odrzuci, ale sprawdzamy po imporcie)
  literalInSemantic: [],// surowa wartość tam, gdzie ma być alias
  leafFolderClash: [],  // Icon/Default jako zmienna I jako folder
  duplicateRole: [],    // ta sama rola pod dwiema nazwami
  brokenAlias: []       // alias wskazujący na nieistniejącą zmienną
};

// wyjątki dozwolone w warstwie semantycznej — dokładnie trzy
const LITERAL_OK = new Set(['Radius/radius-full', 'Spacing/spacing-auto', 'Radius/radius-auto']);
const SEMANTIC_COLS = new Set(['Semantic', 'Color', 'Typography Devices']);

const names = new Set(vars.map(v => v.name));

for (const v of vars) {
  const col = colById.get(v.variableCollectionId);
  const colName = col ? col.name : '?';

  if (v.scopes.includes('ALL_SCOPES')) issues.allScopes.push(v.name);
  if (!v.codeSyntax || !v.codeSyntax.WEB) issues.noCodeSyntax.push(v.name);
  if (v.name.includes('.')) issues.dotInName.push(v.name);

  // liść vs folder: istnieje "Icon/Default" i jednocześnie "Icon/Default/Hover"
  for (const other of names) {
    if (other !== v.name && other.startsWith(v.name + '/')) {
      issues.leafFolderClash.push(v.name + '  ↔  ' + other);
      break;
    }
  }

  for (const modeId of Object.keys(v.valuesByMode)) {
    const val = v.valuesByMode[modeId];
    const isAlias = val && typeof val === 'object' && val.type === 'VARIABLE_ALIAS';

    if (isAlias && !byId.has(val.id)) {
      // moze byc REMOTE — sprawdzamy, czy da sie odczytac
      const r = await figma.variables.getVariableByIdAsync(val.id).catch(() => null);
      if (!r) issues.brokenAlias.push(v.name);
    }

    if (!isAlias && SEMANTIC_COLS.has(colName) && !LITERAL_OK.has(v.name)) {
      const mode = col.modes.find(m => m.modeId === modeId);
      issues.literalInSemantic.push(`${v.name} [${mode ? mode.name : modeId}] = ${JSON.stringify(val)}`);
    }
  }
}

// duplikat roli: dwie zmienne w tej samej kolekcji o identycznej wartości i tym samym prefiksie grupy
const sig = new Map();
for (const v of vars) {
  const group = v.name.split('/').slice(0, -1).join('/');
  const val = JSON.stringify(v.valuesByMode);
  const key = v.variableCollectionId + '|' + group + '|' + val;
  if (!sig.has(key)) sig.set(key, []);
  sig.get(key).push(v.name);
}
for (const list of sig.values()) {
  if (list.length > 1) issues.duplicateRole.push(list.join('  =  '));
}

const total = Object.values(issues).reduce((a, l) => a + l.length, 0);

return {
  kolekcje: cols.map(c => ({
    name: c.name,
    modes: c.modes.map(m => m.name),
    count: c.variableIds.length
  })),
  zmiennych: vars.length,
  problemow: total,
  wynik: total === 0 ? 'ZALICZONE' : 'DO NAPRAWY',
  issues
};
