# Conversion recipe — ready-to-run Figma Plugin API code

These snippets are meant to be passed as the `code` argument to the Figma MCP's
write tool (commonly `use_figma`). Adapt the placeholder IDs/values — don't
paste them verbatim. Target width (360) and corner radius (1) are fixed team
conventions and appear as literals below; everything else (page name,
component ids, status-bar approach, which padding tokens exist) still depends
on the specific file, so figure those out per Step 1 in SKILL.md first.

Run these as separate tool calls in the order shown — don't try to cram
discovery + cloning + fixing into one giant script the first time, since
you'll want to inspect the result of each phase before scaling up.

## 1. Discover pages and status bar setup

```js
// List pages
const page = figma.root.children.find(p => p.name === '<screens page name>');
await figma.setCurrentPageAsync(page);

// Find a statusBar instance and check whether it has a System property
const statusBar = page.findAllWithCriteria({ types: ['INSTANCE'] })
  .find(n => n.name === 'statusBar');
const mc = statusBar.mainComponent;
return {
  mainComponentId: mc.id,
  mainComponentName: mc.name,
  isRemote: mc.remote,
  componentSetId: mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.id : null,
  variantGroupProperties: mc.parent && mc.parent.variantGroupProperties,
  componentProperties: statusBar.componentProperties,
};
```

If `variantGroupProperties` includes something like `System: {values: ['iOS','Android']}`,
you get the cheap path in step 3 below. If not, find the Android-equivalent
component elsewhere in the file (often on a page dedicated to system/status-bar
assets) and note its component id(s) per Darkmode/theme variant — you'll need
that id for the swap path.

## 2. Clone one screen and reposition (sample first!)

```js
const page = figma.root.children.find(p => p.name === '<screens page name>');
await figma.setCurrentPageAsync(page);

const original = await figma.getNodeByIdAsync('<original frame id>');
const clone = original.clone(); // auto-placed right after original, same parent
clone.name = original.name + ' - android';
clone.x = original.x;
clone.y = original.y + 6000; // safely below the existing flow, same x column

return { cloneId: clone.id, x: clone.x, y: clone.y };
```

## 3a. Fix the status bar — cheap path (component already has a System property)

```js
const statusBar = clone.findOne(n => n.type === 'INSTANCE' && n.name === 'statusBar');
statusBar.setProperties({ System: 'Android' });
// Even here it's cheap insurance to reset overrides in case of prior manual tweaks:
statusBar.resetOverrides();
```

## 3b. Fix the status bar — swap path (no System property on the current component)

```js
const compYesAndroid = await figma.getNodeByIdAsync('<Android component id, Darkmode=Yes>');
const compNoAndroid = await figma.getNodeByIdAsync('<Android component id, Darkmode=No>');

const statusBar = clone.findOne(n => n.type === 'INSTANCE' && n.name === 'statusBar');
const darkVal = statusBar.componentProperties?.Darkmode?.value;
const isDark = darkVal === 'Yes' || /Darkmode=Yes/i.test(statusBar.mainComponent.name);

statusBar.swapComponent(isDark ? compYesAndroid : compNoAndroid);
statusBar.resetOverrides(); // critical — clears any leaked override from the swap (e.g. a stray fill)
```

## 4. Resize the frame and cascade "Fill container" to its children

```js
const TARGET_WIDTH = 360; // fixed Android width (iOS is 375)

clone.resize(TARGET_WIDTH, clone.height);

for (const child of clone.children) {
  try {
    if (child.layoutPositioning === 'ABSOLUTE' || !clone.layoutMode || clone.layoutMode === 'NONE') {
      // Absolute children, or children of a non-auto-layout frame, don't support Fill —
      // use classic stretch constraints + an explicit resize instead.
      child.constraints = Object.assign({}, child.constraints, { horizontal: 'STRETCH' });
      child.resize(TARGET_WIDTH, child.height);
    } else {
      child.layoutSizingHorizontal = 'FILL';
    }
  } catch (e) {
    // Log and continue — see "remote library" gotcha in SKILL.md if this throws
    // "cannot be overridden in an instance" or similar.
  }
}
```

**Do this recursively, not just for direct children.** Nested rows and nested
component instances (e.g. a bottom nav bar's inner button row) commonly get
missed by a single-level pass. After the direct-children pass, re-scan the
whole subtree for anything still at the old width and re-apply the same
Fill/Stretch logic:

```js
function sweepForStaleWidth(root, oldWidth) {
  const stale = root.findAll(n => n.width === oldWidth && n.layoutSizingHorizontal === 'FIXED');
  let fixed = 0;
  for (const n of stale) {
    const parent = n.parent;
    if (!parent) continue;
    try {
      if (n.layoutPositioning === 'ABSOLUTE' || !parent.layoutMode || parent.layoutMode === 'NONE') {
        n.constraints = Object.assign({}, n.constraints, { horizontal: 'STRETCH' });
        n.resize(parent.width, n.height);
      } else {
        n.layoutSizingHorizontal = 'FILL';
      }
      fixed++;
    } catch (e) {
      // Remote-library instance or similar — see SKILL.md Step 4.
      // Fall back to a direct resize() as a last resort; it sometimes works
      // even when the sizing-mode assignment is blocked.
      try { n.resize(parent.width, n.height); fixed++; } catch (e2) { /* leave it, report it */ }
    }
  }
  return fixed;
}

sweepForStaleWidth(clone, 375); // repeat this call after the first pass; a second pass
                                 // often catches a smaller residual set
```

## 5. Corner radius (fixed) and padding (token-bound, not a raw number)

```js
clone.cornerRadius = 1; // fixed Android value
```

For padding, don't just assign a literal — bind a design token/variable with
the target value so the screen stays wired into the library. Look local-first,
then in the team's published library if the file doesn't have its own copy of
the token:

```js
async function findSpacingVariable(targetValue) {
  // 1. Local variables defined in this file
  const local = await figma.variables.getLocalVariablesAsync('FLOAT');
  let match = local.find(v => {
    const modeId = Object.keys(v.valuesByMode)[0];
    return v.valuesByMode[modeId] === targetValue && /spacing|margin|padding/i.test(v.name);
  });
  if (match) return match;

  // 2. Published library variable collections, if the local file doesn't have it
  const collections = await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync();
  for (const collection of collections) {
    const vars = await figma.teamLibrary.getVariablesInLibraryCollectionAsync(collection.key);
    const libMatch = vars.find(v => /spacing|margin|padding/i.test(v.name) && v.name.includes(String(targetValue)));
    if (libMatch) return await figma.variables.importVariableByKeyAsync(libMatch.key);
  }
  return null; // no token found anywhere
}

const container = clone.findOne(n => n.name === 'Container'); // or whatever the content wrapper is called
if (container) {
  const token12 = await findSpacingVariable(12);
  if (token12) {
    container.setBoundVariable('paddingLeft', token12);
    container.setBoundVariable('paddingRight', token12);
  } else {
    // No matching token anywhere in the file or library — fall back to a raw
    // value, but flag this clearly when reporting back (see SKILL.md Step 5).
    if (container.paddingLeft === 16) container.paddingLeft = 12;
    if (container.paddingRight === 16) container.paddingRight = 12;
  }
}
```

This same pattern (check bound variables first, search for a matching token,
bind rather than assign) applies to any other value that changes between iOS
and Android — not just this one container's margins.

## 6. Batch template for many screens at once

Once the recipe above is validated on one screen, wrap steps 2-5 in a loop
over an array of frame ids, with try/catch per item so one bad screen
doesn't sink the whole batch:

```js
await figma.loadFontAsync({ family: 'Roboto', style: 'Regular' });
await figma.loadFontAsync({ family: 'Roboto', style: 'Medium' });

const page = figma.root.children.find(p => p.name === '<screens page name>');
await figma.setCurrentPageAsync(page);

const compYesAndroid = await figma.getNodeByIdAsync('<...>');
const compNoAndroid = await figma.getNodeByIdAsync('<...>');
const TARGET_WIDTH = 360; // fixed
const TARGET_RADIUS = 1;  // fixed

// Resolve the spacing token once, outside the loop, and reuse it for every screen.
const spacingToken12 = await findSpacingVariable(12); // see section 5 for the helper

const ids = ['<id1>', '<id2>', /* 10-15 per batch */];
const results = [];

for (const id of ids) {
  try {
    const original = await figma.getNodeByIdAsync(id);
    const clone = original.clone();
    clone.name = original.name + ' - android';
    clone.x = original.x;
    clone.y = original.y + 6000;
    clone.resize(TARGET_WIDTH, clone.height);
    for (const child of clone.children) {
      try { child.layoutSizingHorizontal = 'FILL'; }
      catch (e) { try { child.resize(TARGET_WIDTH, child.height); } catch (e2) {} }
    }
    const statusBar = clone.findOne(n => n.type === 'INSTANCE' && n.name === 'statusBar');
    if (statusBar) {
      const mc = statusBar.mainComponent;
      const setId = mc && mc.parent && mc.parent.id;
      if (setId === '<component set id with System property>') {
        statusBar.setProperties({ System: 'Android' });
      } else {
        const darkVal = statusBar.componentProperties?.Darkmode?.value;
        const isDark = darkVal === 'Yes' || /Darkmode=Yes/i.test(mc.name);
        statusBar.swapComponent(isDark ? compYesAndroid : compNoAndroid);
      }
      statusBar.resetOverrides();
    }
    clone.cornerRadius = TARGET_RADIUS;
    const container = clone.findOne(n => n.name === 'Container');
    if (container) {
      if (spacingToken12) {
        container.setBoundVariable('paddingLeft', spacingToken12);
        container.setBoundVariable('paddingRight', spacingToken12);
      } else {
        if (container.paddingLeft === 16) container.paddingLeft = 12;
        if (container.paddingRight === 16) container.paddingRight = 12;
      }
    }
    results.push({ id, name: original.name, cloneId: clone.id, usedToken: !!spacingToken12, ok: true });
  } catch (e) {
    results.push({ id, ok: false, error: e.message });
  }
}

return results;
```

## 7. Verification queries

```js
// Count converted frames and check nothing is still at the old width
const androidFrames = page.findAllWithCriteria({ types: ['FRAME'] })
  .filter(n => n.name.endsWith(' - android'));

const stale = [];
for (const root of androidFrames) {
  const all = root.findAll(n => n.width === 375); // old width
  for (const n of all) stale.push({ frame: root.name, node: n.name, id: n.id });
}

return { totalConverted: androidFrames.length, staleWidthCount: stale.length, stale: stale.slice(0, 20) };
```

Follow up with `get_screenshot` on a few converted frames — at minimum one
list-style screen, one form, and one screen with a bottom sheet/modal, since
those exercise different parts of the resize logic.

## 8. Detect the "scattered until clicked" stale layout cache

If a screenshot shows components overlapping/misplaced in a way that looks
like a rendering bug rather than a real design error, don't assume it's
unfixable or ignore it — it's usually a stale auto-layout cache (see SKILL.md
Step 4). Scan for it programmatically rather than eyeballing every frame:

```js
function findStaleLayoutSuspects(root) {
  const suspects = [];
  const candidates = root.findAll(n =>
    (n.layoutMode === 'VERTICAL' || n.layoutMode === 'HORIZONTAL') &&
    n.primaryAxisSizingMode === 'AUTO' &&
    n.children && n.children.length > 0
  );
  for (const n of candidates) {
    const last = n.children[n.children.length - 1];
    if (n.layoutMode === 'VERTICAL') {
      const expectedMin = last.y + last.height;
      if (expectedMin > n.height + 2) suspects.push({ id: n.id, name: n.name, reportedH: n.height, expectedMinH: expectedMin });
    } else {
      const expectedMin = last.x + last.width;
      if (expectedMin > n.width + 2) suspects.push({ id: n.id, name: n.name, reportedW: n.width, expectedMinW: expectedMin });
    }
  }
  return suspects;
}
```

Run this across every converted (and, ideally, every pre-existing "- android")
frame, not just the one the person happened to look at — if it shows up once
it's very likely showing up elsewhere in the same file, since it's usually
triggered by the same kind of bulk edit across many similar component
instances.

Before reporting it as unfixable, it's worth trying a few relayout nudges from
the API (they're cheap to attempt even though none of them reliably worked in
practice: `node.resize(w+1, h)` then back, toggling
`primaryAxisSizingMode`/`counterAxisSizingMode`, nudging `itemSpacing`, or
setting `figma.currentPage.selection = [node]`). If none of them change the
reported child positions, stop trying more variations of the same idea — tell
the person which node ids are affected and that clicking into them in the live
app is the current known fix.
