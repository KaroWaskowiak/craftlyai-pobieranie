---
name: "figma-autolayout-fill"
description: "Autolayout sizing conventions for mobile Figma files: Fill container instead of hardcoded widths, buttons left alone, a resize fallback, never detaching. Use when converting screens, building components, or fixing autolayout widths and padding in a project that follows them."
---

## Why this matters

In a large Figma file, hardcoded pixel widths on autolayout children are a recurring source of drift: a frame gets resized or its content changes, and any child still pinned to a fixed width doesn't follow along — it clips, leaves a gap, or has to be fixed by hand later. The team's convention for this project is to prefer `Fill container` sizing over fixed numbers wherever the layout is meant to be responsive, rather than fixing it after the fact each time.

## Explicit exception: buttons stay untouched at 16px

**Never change anything on nodes named/typed as a button component (e.g. `button` instances, button padding, button width) as part of this Fill conversion work.** Buttons in this file keep their fixed 16px padding convention regardless of the general "prefer Fill everywhere" rule below, because the broad "convert everything" instinct could otherwise sweep buttons in too. When scanning for conversion candidates, exclude any node whose name contains "button" (case-insensitive) from the candidate list entirely, even if its width happens to match the target value — don't rely on "it wasn't touched last time" as proof it's safe, actively filter it out going forward.

## The core rule

When working on autolayout frames that follow this convention:

- **A hardcoded width like `343px`** on a node inside an autolayout frame should be set to **Fill container** (`layoutSizingHorizontal = 'FILL'`) instead of a fixed size, so the node tracks its parent's width rather than staying pinned at a number that will eventually be wrong.
- **This applies regardless of the current sizing mode.** `343px` shows up both as `FIXED` (an explicit fixed size) and as `HUG` (auto-sized-to-content that just happens to land on 343 today) in this file — convert both to `FILL`. Don't only check for `FIXED`; a `HUG` node at exactly the target width is just as much a candidate.
- **The 12px margin/padding convention** for this project should also resolve to Fill/stretch behavior rather than a raw fixed inset — don't leave it as a literal `12` if the surrounding layout is autolayout-driven and could instead flex. In practice, converting a 343px child to Fill inside a 360px-wide parent with 12px padding on each side correctly resolves its width to 336px — that's the expected, correct outcome, not a bug to "fix back" to 343. Where the parent has no horizontal padding, Fill correctly resolves to the parent's full width instead (e.g. 360px).
- **Buttons are the one deliberate exception to "prefer Fill everywhere" — see above.** Everything else on an autolayout child is still worth a second look, not just the two specific numbers called out above.

Before setting `layoutSizingHorizontal = 'FILL'`, verify it actually stuck (re-read the property and width immediately after) — some nodes silently no-op this assignment with no thrown error. See the dedicated section below for what to do when that happens.

## When Fill silently won't stick: the resize fallback (never detach)

Some nodes reject `layoutSizingHorizontal = 'FILL'` with no error at all — the assignment appears to succeed but reading the property back immediately shows it reverted to `FIXED`. This has been seen on:
- **Navigation and stepper bars** that are remote library instances.
- **Input field components** on form-heavy screens — also silently rejects `FILL`.
- **Plain, non-instance frames too** (e.g. an unnamed frame nested a few levels deep) — so don't assume this only happens to remote instances or components with obvious names. Always verify by reading `layoutSizingHorizontal` back after setting it, on every node, regardless of type or name (except buttons, which are excluded entirely — see above).

Note that being a remote instance isn't itself the cause — a sibling instance in the very same parent, also remote, accepts `FILL` without any issue. There's no reliable way to predict which nodes will reject it ahead of time; the only way to know is to try setting it and read the result back.

**The established fix for this project: force the width via `node.resize(targetWidth, node.height)` rather than detaching the instance from its library — and this applies even to nodes where detaching wouldn't be possible or wouldn't make sense (like a plain frame).** Detaching a locked instance would technically work around the block, but it permanently cuts that instance off from future updates to the shared component — the team's explicit preference is to keep the library connection intact and never detach, even to force the fix. Since `resize()` works on these locked nodes even when `layoutSizingHorizontal` doesn't:

1. Compute the Fill-equivalent target width from the parent: `targetWidth = parent.width - parent.paddingLeft - parent.paddingRight` (matches what `FILL` would have produced had it been allowed — don't hardcode 336, since a parent with no padding should resolve to its full width instead, e.g. 360).
2. Call `node.resize(targetWidth, node.height)`.
3. Note the caveat explicitly when reporting back: this makes the node visually match today's Fill target, but since the sizing mode is still `FIXED` under the hood (not truly dynamic), it will need to be re-run if the parent frame's width or padding changes again later — it does not self-adjust the way a real `FILL` node does. This is a known, accepted trade-off for this project, not a bug to chase further, and not a reason to detach.

Once the person has confirmed this approach for a file, apply it directly on new sections without re-asking each time. New components showing the same silent-reject behavior get the same resize-fallback treatment by default.

## When you're not sure: ask, don't assume

If you notice a **number that repeats often** across nodes in an autolayout context (the same fixed width or padding value showing up on several siblings or across several frames), don't silently decide on your own whether it should become Fill — that number might be an intentional fixed size (an icon, a fixed-width badge, a decorative element, or a button — see the exception above) rather than something that should flex.

Instead, flag it to the person with a quick multiple-choice question: "I see `<value>px` repeating on `<N>` nodes in `<context>` — want me to set these to Fill container, or is this meant to stay fixed?" Apply their answer consistently across the rest of the file rather than re-asking for every occurrence of the same number.

## Practical notes

- Distinguish structural containers (frames, instances, components) from raw vector/path nodes that make up icons — icons are routinely built from overlapping paths that are individually narrower than their bounding box by design. Don't apply Fill to those; this rule is about layout-level sizing, not artwork internals.
- Also skip nested-library-internal nodes (ids containing `;`, e.g. `I<outer>;<inner>`) when scanning for candidates — these live inside another instance's internals and are a different, generally-unfixable category from the top-level locked nodes described above.
- Exclude any node whose name contains "button" from candidate scans entirely — see the exception at the top of this file.
- When a fixed value turns out to be backed by a design token/variable rather than a raw literal, prefer rebinding the property to Fill-equivalent behavior (or the correct token) over just overwriting the raw number — check `node.boundVariables` first.
- On a file this size, work in batches of ~10 screens per script call rather than one call per screen or one giant call across everything — verify a sample screen first, confirm the approach with the person, then scale up. Once the approach (Fill + resize-fallback, no detach, buttons excluded) has been confirmed for this project, it's fine to apply it directly on new sections/screens without re-asking each time.
- Report back which nodes you converted to Fill (and via which mechanism — direct `FILL` vs. the `resize()` fallback), which you left fixed (and why), which you excluded as buttons, and which you asked the person about — a plain "done" isn't enough for this kind of change since the wrong call is easy to make silently.

