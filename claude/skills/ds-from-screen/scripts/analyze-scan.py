#!/usr/bin/env python3
"""
analyze-scan.py — zamienia JSON ze scan-frame.js w tabelę propozycji skal (markdown).

    python3 analyze-scan.py scan.json > propozycja.md

Wynik jest PROPOZYCJĄ do akceptacji przez użytkownika (bramka G2), nie planem wykonania.
Wartości oznaczone [interpolowana] nie występują w widoku — zostały dosypane dla ciągłości
skali i wymagają osobnej zgody. Wartości z ⚠️ nie leżą na siatce 4 px.
"""

import json
import sys
import colorsys

GRID = 4.0
RAMP = [100, 200, 300, 500, 700, 900]
RAMP_L = {0: 1.00, 100: 0.96, 200: 0.90, 300: 0.80, 500: 0.55, 700: 0.35, 900: 0.12}
HUES = [("Red", 345, 15), ("Amber", 15, 50), ("Green", 100, 165),
        ("Blue", 185, 255), ("Purple", 265, 320)]
# 50-100 (limonka/oliwka) i 165-185 (turkus) celowo POZA lista: to najczestsze
# zakresy kolorow brandowych. Trafiaja do "zapytaj o nazwe" zamiast do rodziny funkcyjnej.


# ---------- wymiary ----------

def fmt_step(px):
    """px -> krok siatki jako fragment nazwy (kropka zabroniona w Figmie)."""
    s = px / GRID
    txt = f"{s:.3f}".rstrip("0").rstrip(".")
    return txt.replace(".", "_")


def fmt_px(px):
    txt = f"{px:.3f}".rstrip("0").rstrip(".")
    return txt.replace(".", "_")


def dim_name(px):
    return f"Dimension/d-{fmt_step(px)} ({fmt_px(px)}px)"


def off_grid(px):
    # ponizej 4 px wartosci ulamkowe sa realne (obrysy, separatory) - nie zaokraglamy
    return px >= GRID and abs(px % GRID) > 1e-6


def snap(px):
    return round(px / GRID) * GRID


# ---------- kolory ----------

def to_hls(hx):
    hx = hx.lstrip("#")
    r, g, b = (int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    return h * 360, l, s


def from_hl(h, l, s):
    r, g, b = colorsys.hls_to_rgb(h / 360, l, s)
    return "#" + "".join(f"{round(c * 255):02x}" for c in (r, g, b))


def family_of(h, s, l=0.5):
    # czysto szare
    if s < 0.08:
        return "Neutral"
    # prawie-szare w skrajnej jasnosci: ciemny "czarny" tekst czesto ma S~0.10 i H~240,
    # ale to czarny tekst, nie kolor niebieski
    if s < 0.25 and (l < 0.20 or l > 0.92):
        return "Neutral"
    for name, lo, hi in HUES:
        if lo > hi:                       # zakres przez 0 stopni (Red)
            if h >= lo or h < hi:
                return name
        elif lo <= h < hi:
            return name
    return None                            # nieznany odcien -> pytamy o nazwe


def group_colors(colors):
    fams, unknown = {}, []
    for c in colors:
        h, l, s = to_hls(c["hex"])
        fam = family_of(h, s, l)
        rec = dict(c, h=h, l=l, s=s)
        if fam:
            fams.setdefault(fam, []).append(rec)
        else:
            unknown.append(rec)
    return fams, unknown


def assign_ramp(members, steps):
    """Kazdy kolor dostaje najblizszy wolny krok rampy wg jasnosci."""
    out, taken = {}, set()
    for c in sorted(members, key=lambda x: -x["l"]):
        best = min((st for st in steps if st not in taken),
                   key=lambda st: abs(RAMP_L[st] - c["l"]), default=None)
        if best is None:
            best = min(steps, key=lambda st: abs(RAMP_L[st] - c["l"]))
        taken.add(best)
        out[best] = c
    return out


# ---------- raport ----------

def main():
    if len(sys.argv) < 2:
        sys.exit("uzycie: analyze-scan.py scan.json")
    with open(sys.argv[1], encoding="utf-8") as f:
        d = json.load(f)

    vals = lambda key: [(e["v"], e["c"]) for e in d.get(key, [])
                        if isinstance(e.get("v"), (int, float))]

    out = []
    p = out.append

    p("# Propozycja skal — do akceptacji (bramka G2)\n")
    n = d.get("node", {})
    p(f"Widok: **{n.get('name','?')}** ({n.get('w')}×{n.get('h')} px), "
      f"przeskanowanych węzłów: {d.get('nodesScanned','?')}\n")

    if d.get("alreadyBound"):
        p("> ⚠️ **Widok ma już zbindowane zmienne** "
          f"({', '.join(b['property'] for b in d['alreadyBound'][:8])}). "
          "Zatrzymaj się i ustal, czy budujemy nowy system, czy audytujemy istniejący.\n")

    # --- Dimension ---
    dims = {}
    for key in ("gap", "padding", "radius", "strokeWeight", "fontSize"):
        for v, c in vals(key):
            if 0 < v < 999:          # 9999 = radius-full, wartosc-wartownik, nie wymiar
                dims[float(v)] = dims.get(float(v), 0) + c
    for e in d.get("iconSizes", []):
        try:
            w = float(str(e["v"]).split("x")[0])
            dims[w] = dims.get(w, 0) + e["c"]
        except (ValueError, KeyError):
            pass

    p("\n## Dimension (primitive, Foundations)\n")
    p("| px z widoku | wystąpień | proponowana nazwa | uwaga |")
    p("|---|---|---|---|")
    for px in sorted(dims):
        if off_grid(px):
            p(f"| {fmt_px(px)} | {dims[px]} | `{dim_name(snap(px))}` | "
              f"⚠️ poza siatką 4 px, propozycja {fmt_px(px)}→{fmt_px(snap(px))} — **do potwierdzenia** |")
        else:
            p(f"| {fmt_px(px)} | {dims[px]} | `{dim_name(px)}` | — |")
    p("\nSiatka 4 px. Wartości < 4 px zostają bez zaokrąglenia (obrysy, separatory).")
    p("Dodaj `Dimension/d-0 (0px)` nawet jeśli nie ma go w widoku — "
      "`spacing-0` i `radius-0` są potrzebne w każdym systemie.")

    # --- Font Size ---
    fs = vals("fontSize")
    p("\n## Font Size (primitive, alias → Dimension)\n")
    if fs:
        p("| px z widoku | wystąpień | nazwa | alias | uwaga |")
        p("|---|---|---|---|---|")
        for v, c in sorted(fs):
            eff = snap(v) if off_grid(v) else v
            note = f"⚠️ zaokrąglenie {fmt_px(v)}→{fmt_px(eff)} — **do potwierdzenia**" if off_grid(v) else "—"
            p(f"| {fmt_px(v)} | {c} | `Font Size/fs-{int(round(eff / GRID * 100))}` | `{dim_name(eff)}` | {note} |")
        p(f"\nUnikalnych rozmiarów: **{len(fs)}**. "
          "Powyżej ~12 to sygnał niespójnej makiety — warto pokazać użytkownikowi przed budową skali.")
    else:
        p("_Brak tekstu w widoku._")

    # --- Font Weight / rodzina ---
    if d.get("fonts"):
        p("\n## Font Weight (primitive, STRING) i rodzina\n")
        p("| rodzina \\| styl | wystąpień |")
        p("|---|---|")
        for e in d["fonts"]:
            p(f"| `{e['v']}` | {e['c']} |")
        p("\n`fontFamily` nigdzie nie jest bindowany — wpisywany literalnie w każdym text stylu.")

    # --- Kolory ---
    p("\n## Kolory\n")
    fams, unknown = group_colors(d.get("colors", []))
    for fam in sorted(fams):
        members = fams[fam]
        p(f"\n### Color/{fam}\n")
        p("| hex | alpha | wystąpień | role | proponowany token |")
        p("|---|---|---|---|---|")
        steps = ([0] + RAMP) if fam == "Neutral" else list(RAMP)
        ramp = assign_ramp([m for m in members if m["alpha"] >= 0.999], steps)
        for step in sorted(ramp):
            c = ramp[step]
            roles = ", ".join(f"{k}×{v}" for k, v in c["roles"].items())
            p(f"| `{c['hex']}` | 1 | {c['count']} | {roles} | "
              f"`Color/{fam}/{fam.lower()}-{step}` |")
        for step in steps:
            if step not in ramp:
                s_ref = members[0]["s"] if members else 0
                h_ref = members[0]["h"] if members else 0
                p(f"| `{from_hl(h_ref, RAMP_L[step], 0 if fam == 'Neutral' else s_ref)}` | 1 | 0 | — | "
                  f"`Color/{fam}/{fam.lower()}-{step}` **[interpolowana]** |")
        for c in members:
            if c["alpha"] < 0.999:
                roles = ", ".join(f"{k}×{v}" for k, v in c["roles"].items())
                p(f"| `{c['hex']}` | {c['alpha']} | {c['count']} | {roles} | "
                  f"`Color/{fam}/{fam.lower()}-??? ({round(c['alpha']*100)}%)` — osobny primitive z wbudowaną alfą |")
        real = len([m for m in members if m["alpha"] >= 0.999])
        if real < 2:
            p(f"\n⚠️ Rodzina **{fam}** ma tylko {real} kolor(y) z widoku. "
              "Rampa z jednego hexa to nie rampa — przedstaw obie opcje: "
              "pojedynczy primitive bez rampy albo pełna rampa z krokami [interpolowanymi].")

    if unknown:
        p("\n### Odcienie bez przypisanej rodziny — **zapytaj o nazwę, nie wymyślaj**\n")
        p("| hex | H° | S | wystąpień | role |")
        p("|---|---|---|---|---|")
        for c in unknown:
            roles = ", ".join(f"{k}×{v}" for k, v in c["roles"].items())
            p(f"| `{c['hex']}` | {round(c['h'])} | {round(c['s']*100)}% | {c['count']} | {roles} |")
        p("\nKandydat na **kolor brandowy** to zwykle ten, który dominuje na akcjach "
          "(przyciski, linki). Kolor brandowy zostaje **lokalny** w pliku produktowym, "
          "scope `EFFECT_COLOR`, nie idzie do Foundations.")

    # --- Spacing (semantic, porzadkowa) ---
    sp = sorted({v for v, _ in vals("gap")} | {v for v, _ in vals("padding")})
    p("\n## Spacing (semantic, alias → Dimension)\n")
    p("Skala **porządkowa**: `spacing-4` to czwarty krok, nie 4 px. Numeracja z lukami "
      "(krok co 1 tutaj, żeby zostawić miejsce — wartość pośrednia dostaje numer pomiędzy).\n")
    p("| nazwa | px | alias |")
    p("|---|---|---|")
    p("| `Spacing/spacing-0` | 0 | `Dimension/d-0 (0px)` |")
    i = 0
    for v in sp:
        if v <= 0:
            continue
        if v < GRID:                       # 1 px, 2 px - separatory, numer ulamkowy
            name = f"spacing-0_{int(v * 10 / GRID) or 5}"
        else:
            i += 1
            name = f"spacing-{i}"
        p(f"| `Spacing/{name}` | {fmt_px(v)} | `{dim_name(snap(v) if off_grid(v) else v)}` |")
    p("\n**Zapisz to mapowanie w dokumentacji projektu.** Bez tabeli numer→px skala "
      "porządkowa jest nieczytelna dla kogokolwiek poza autorem.")

    # --- Radius ---
    rd = sorted({v for v, _ in vals("radius")})
    has_full = any(v >= 999 for v in rd)
    rd = [v for v in rd if v < 999]
    p("\n## Radius (semantic, alias → Dimension)\n")
    p("| nazwa | px | alias |")
    p("|---|---|---|")
    p("| `Radius/radius-0` | 0 | `Dimension/d-0 (0px)` |")
    for i, v in enumerate(rd):
        if v <= 0:
            continue
        p(f"| `Radius/radius-{(i + 1) * 100}` | {fmt_px(v)} | `{dim_name(snap(v) if off_grid(v) else v)}` |")
    if has_full:
        p("| `Radius/radius-full` | 9999 | **literał 9999** — jeden z trzech dozwolonych wyjątków |")
    p("\nNumeracja z lukami po 100: wartość pośrednia dostaje numer pomiędzy "
      "(`radius-450`), istniejących nie przenumerowujesz nigdy.")

    # --- Border Width / Icon ---
    bw = sorted({v for v, _ in vals("strokeWeight")})
    if bw:
        p("\n## Border Width (primitive, alias → Dimension)\n")
        p("| numer | px | alias |")
        p("|---|---|---|")
        for v in bw:
            p(f"| `Border Width/border-{int(round(v * 100))}` | {fmt_px(v)} | `{dim_name(v)}` |")

    if d.get("iconSizes"):
        p("\n## Icon Size (semantic, alias → Dimension)\n")
        p("| rozmiar | wystąpień | proponowany token |")
        p("|---|---|---|")
        for i, e in enumerate(sorted(d["iconSizes"], key=lambda x: str(x["v"]))):
            p(f"| {e['v']} | {e['c']} | `Icon Size/icon-{(i + 1) * 100}` |")

    # --- Cienie ---
    if d.get("shadows"):
        p("\n## Effect styles (cienie)\n")
        p("| typ / offset X, Y / blur / spread / kolor / alpha | wystąpień | proponowany styl |")
        p("|---|---|---|")
        for i, e in enumerate(d["shadows"]):
            p(f"| `{e['v']}` | {e['c']} | `Shadow/shadow-{(i + 1) * 100}` |")
        p("\nAlias opisowy (`xs`/`sm`/`lg`) ustal raz i zapisz w dokumentacji. "
          "W komponentach odwołuj się **numerem**, nie aliasem.")

    # --- Line height ---
    if d.get("lineHeight"):
        p("\n## Line height — **dokumentacyjnie, nie tokenizujemy**\n")
        p("| wartość | wystąpień |")
        p("|---|---|")
        for e in d["lineHeight"]:
            p(f"| {e['v']} | {e['c']} |")
        p("\nFigma nie zbinduje procentów — `lineHeight` zostaje literałem na text stylu.")

    p("\n---\n")
    p("**Nie twórz żadnej zmiennej przed akceptacją tej tabeli.** "
      "Osobnej zgody wymagają: wiersze `[interpolowane]`, wiersze z ⚠️ oraz nazwa "
      "każdej rodziny kolorów spoza listy funkcyjnej.")

    print("\n".join(out))


if __name__ == "__main__":
    main()
