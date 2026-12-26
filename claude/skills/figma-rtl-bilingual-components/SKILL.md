---
name: "figma-rtl-bilingual-components"
description: "Build or audit Figma design-system components that must support English (LTR) and Arabic (RTL). Use when adding a language/RTL variant to a component, building an EN/AR bilingual component from scratch, or fixing cross-language layout/height bugs in Figma."
---

# Bilingual (EN/AR, LTR/RTL) Figma components

This skill packages rules reverse-engineered from real production libraries (a filterChip component) plus worked builds (a bilingual Toggle and a "Menu Link") done live in Figma via `use_figma`. Load `figma-use` (and `figma-generate-library` if creating new components/variants) alongside this — this skill is the *domain knowledge*, not the Plugin API mechanics.

## 1. Figma has no native RTL auto-mirror for auto-layout frames

There is no "flip this frame's reading direction" toggle for auto-layout in Figma (only per-text-layer "right to left" exists). Every bilingual component in this pattern uses a `language` variant property (`en (default)` / `arabic`) crossed with the component's other variant axes (state, size, selected, etc.) — a full duplicated matrix, not one auto-mirrored component.

## 2. Two different mirroring mechanisms — pick the right one per element

- **Elements with text or icons (labels, icon+label rows, badges):** manually reorder the children in the `arabic` variant (swap the auto-layout child order end-to-start). **Never use Figma's "Flip Horizontal"** on anything containing a text layer or an asymmetric icon — flipping mirrors the rendered glyphs/icon and makes them unreadable or backwards. This was confirmed against the real `filterChip` component: EN order `[icon-left, badge, label, icon-right]` becomes AR order `[icon-right, label, badge, icon-left]` — a full manual reversal, auto-layout direction itself stays `row` in both.
- **Purely geometric elements with no text/icon (e.g. a toggle track+thumb):** mirror by repositioning, not reordering — think in **start/end**, not **left/right**. "Off" = start-of-reading position, "on" = end-of-reading position; map start/end to left/right per language (`en`: start=left; `arabic`: start=right). A bare geometric shape with nothing directional inside it can safely use Figma's Flip Horizontal as a shortcut instead of hand-building the mirror.
- **Icons:** only *directional* icons (arrows left/right, chevrons left/right, back/forward) need a separate mirrored asset. Symmetric/neutral icons (plus, x, check, delete, chevron-down) are reused as-is and just repositioned.
- **Absolute-positioned decoration (e.g. an active indicator bar with STRETCH constraint):** needs no mirroring — keep it absolute in both languages.

## 3. Font is always a client-swappable token or a named Text Style — never hardcoded

Figma `String` variables can be bound directly to a text node's `fontFamily` and `fontStyle` (weight) — confirmed via `setBoundVariable("fontFamily", var)` / `setBoundVariable("fontStyle", var)`. Rule: every text layer gets its font from a token or a named style, never typed on the layer directly. Always use **two separate family tokens**, never one shared token:

```
font/family/latin   (String) e.g. "Inter"
font/family/arabic  (String) e.g. "Noto Sans Arabic" / "IBM Plex Sans Arabic"
font/weight/regular (String) e.g. "Regular"
font/weight/medium  (String) e.g. "Medium"
```

A client's brand font rarely has full Arabic glyph coverage, so the Arabic token needs its own value even when the brand is otherwise a single consistent font. Swapping a client's font is then a 2-variable edit, not a per-component edit.

**Preferred when the file has them: named Text Styles per language.** If the library has a parallel Arabic style ramp (e.g. `Typography/Body/Lg/Regular` + `Typography/Arabic/Body/Lg/Regular`), apply the EN style to EN text and the matching Arabic style to AR text via `await node.setTextStyleIdAsync(style.id)` — same role/size/weight in both. Don't also bind fontFamily on a styled node (it detaches the style). Check `figma.getLocalTextStylesAsync()` for an `Arabic/` branch before falling back to per-node variable bindings.

## 4. Height consistency across languages: keep `hug`, don't switch to `fixed`

The naive fix ("make the outer frame's height `FIXED` and bind it to a token") **breaks `hug`** — don't do that just because two language variants render at different heights. The real cause of cross-language height drift is **font line-metrics, not sizing mode**: at an identical 14px font-size, Noto Sans Arabic's natural (`Auto`) line height was measured at ~30px vs Inter's ~17px — nearly double, purely from script metrics.

Correct fix, in order:
1. Give every text layer an explicit line height — via a paired EN/AR Text Style with identical `lineHeight`, or by binding `lineHeight` to a shared `Number` variable (e.g. `type/body/line-height`; confirmed bindable: `label.setBoundVariable("lineHeight", lineHeightVar)`). Never leave it on `Auto`. This alone makes the text's contribution to hug height deterministic and identical across scripts.
2. Keep the outer frame's `counterAxisSizingMode = "AUTO"` (hug) — never `FIXED` for this purpose.
3. Optionally also bind `minHeight` to a shared size token (`node.setBoundVariable("minHeight", sizeVar)`, confirmed working) as a safety floor for very short/empty content — this still hugs upward if real content needs more room, it just won't collapse below the floor.

Result: both language variants hug to the *same* computed height for equivalent content (verified on Menu Link: 36px EN = 36px AR), and the frame still genuinely grows if content genuinely needs more space (unlike a hard `FIXED` height, which would silently clip or leave dead space).

## 5. Naming conventions observed in production libraries

- Variant property: `Language` = `en (default)` / `arabic` (note the literal `(default)` suffix on the English value). Some libraries write other axes in PascalCase (`State=Default`), others in lowercase (`language`, `state`) — match the file you are in.
- One page per component; page name suffixed with a `✅` + country flag emoji (some libraries also prefix `↳`, e.g. `↳ chip ✅🇸🇦` or `Menu Link ✅🇸🇦`) once the Arabic/RTL variant is complete — a lightweight way to track RTL coverage across a whole library at a glance.
- Variant component names: `Language=en (default), State=Default` style, comma-separated `Property=Value` pairs, all variant axes present on every child.
- Layer names are semantic (`Label`, `Chevron`, `Indicator`) and identical in both languages, so overrides survive language switching.

## 6. Component properties — setup and ORDER

Every bilingual component gets real component properties, not just variants. Order them **logically: first you switch something on, then you configure it; top to bottom, following the layer order of the component.**

Reference setup (Menu Link):

1. `Language` (VARIANT) — `en (default)` / `arabic`
2. `State` (VARIANT) — `Default` / `Hover` / `Active` (other variant axes follow here)
3. `Label` (TEXT) — bound to the EN text node
4. `Label (Arabic)` (TEXT) — bound to the AR text node, default value = real Arabic text
5. `Show Chevron` (BOOLEAN) — bound to the icon's `visible` → *switch on first…*
6. `Chevron` (INSTANCE_SWAP) — bound to the same icon's `mainComponent`, `preferredValues` = the icon's component set → *…then configure it*

Rules:
- **Every BOOLEAN toggle sits directly before the property that configures the thing it toggles** (`Show Icon` → `Icon`, `Show Badge` → `Badge Text`).
- Content properties follow the visual/layer order top→bottom, start→end (text before trailing icon, etc.).
- **Each language gets its own TEXT property** (`X` + `X (Arabic)`), never one shared property. Reason: `combineAsVariants` / shared `componentPropertyReferences` asynchronously reset or overwrite the other language's text (a delayed bug, not visible in the immediate screenshot).
- Add properties with `set.addComponentProperty(...)` in the desired order, only **after** all variants exist, then bind with `node.componentPropertyReferences = {characters | visible | mainComponent: key}`. Creation order = panel order for non-variant props; Figma may still show variant props on top — tell the user they can drag to reorder if the panel differs.
- Verify text/bindings in a **separate, later** `use_figma` call, not only the one that wrote them.

## 7. Token + build recipe (per variant)

- Colors bind only to the component's own tokens (`<Component>/<Part>/<State>`, e.g. `MenuLink/Text/Hover`, `MenuLink/Icon/Default`, `MenuLink/Indicator/Active`). Text tokens may alias `Text/*` semantics; icon/border/fill tokens alias primitives directly.
- Icon color: override the stroke/fill of the vector inside the icon instance with the component icon token (`setBoundVariableForPaint`).
- Spacing: bind `itemSpacing` and all four paddings to spacing tokens (including 0 → the zero spacing token); bind fixed geometry like indicator height to a dimension token.
- Build order: normalise one EN variant → clone for the other EN states → clone each EN variant to AR, reorder children, apply the AR style, set Arabic text, `textAlignHorizontal = RIGHT` → add properties → lay variants out as a grid (columns = state, rows = language) → screenshot both languages together.
- If a component has no instances yet, rebuild it in place (keeps its node ID). If the set has duplicate variant names (`Component set has existing errors`), rename variants before reading `componentPropertyDefinitions`.

## 8. Before building: quick checklist

- [ ] `Language` variant property added, crossed with every other variant axis
- [ ] Properties in logical order: variants → content top-to-bottom → each BOOLEAN right before what it configures
- [ ] Separate TEXT property per language
- [ ] Text/icon-bearing children: manually reordered per language (not flipped)
- [ ] Pure geometric children (tracks, dividers): start/end repositioned per language
- [ ] EN/AR Text Styles applied, or font family + weight bound to `String` tokens (separate latin/arabic) — nothing hardcoded
- [ ] Text line height explicit and equal across languages, never `Auto`
- [ ] Outer frame stays `hug`; `minHeight` bound to a token as a floor only
- [ ] All colors/spacing bound to the component's own tokens
- [ ] Directional icons have mirrored assets; neutral icons are just repositioned
- [ ] Component on its own page, `✅🇸🇦` suffix when RTL is done
- [ ] Screenshot both language variants side by side and diff the rendered height/position before calling it done

## 9. If the target market is Saudi Arabia specifically

Check whether the project should follow the official DGA (Digital Government Authority) "Platforms Code" design system — bilingual-first, WCAG 2.1 AA, IBM Plex Sans Arabic as the reference Arabic font. Also relevant, current as of 2025–2026: the official Saudi riyal symbol (⃁, Unicode U+20C1) always sits to the left of the numeral regardless of language direction — an explicit exception to "everything mirrors in RTL"; and Arabic UI numerals/date systems should be a deliberate choice (confirm with the client) rather than assumed.