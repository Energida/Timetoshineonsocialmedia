#!/usr/bin/env python3
"""SYMBOLENS · LAV SYMBOLLISTEN (Chef 29/12, fejllog SYMBOLER-NYTEGNET; Ida 29/12: »hver eneste gang hun skal lave noget med symboler,
så laver den enten et nyt design eller et forfærdeligt design. Altså det er bare aldrig det samme«).

Listen over appens egne symboler laves fra PRODUKTION (origin/dashboard-og-database), aldrig fra en arbejdskopi, så et nytegnet symbol
aldrig kan skrive sig selv på listen:

    python3 tools/designlaas/lav-symbolliste.py            # læser origin/dashboard-og-database:index.html og skriver symbolliste.json
    python3 tools/designlaas/lav-symbolliste.py <fil.html> # læser en bestemt fil (kun til modprøver)

Hver figur i et <svg> (path, circle, rect, line, polyline, polygon, ellipse) får en nøgle af sin form (normaliseret path-data eller
cx/cy/r osv.). Et symbol i en ny visning er appens eget, når hver figur i det står på listen, og dets viewBox og streg findes i appen.
Figurer, hvis tal regnes ud i koden (fx »' + r + '«), kan ikke stå på listen; de tælles som »regnede« og står i filen for sig."""
import json, os, re, subprocess, sys

FIG = ("path", "circle", "rect", "line", "polyline", "polygon", "ellipse")
GEO = {"path": ("d",), "circle": ("cx", "cy", "r"), "rect": ("x", "y", "width", "height", "rx", "ry"), "line": ("x1", "y1", "x2", "y2"),
       "polyline": ("points",), "polygon": ("points",), "ellipse": ("cx", "cy", "rx", "ry")}
TAL = re.compile(r"[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")


def tal(t):
    v = float(t)
    s = ("%.3f" % v).rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def norm(v):
    """Samme normalisering som probe-symbolens.js: kommandoer og tal, tal med højst 3 decimaler, uden mellemrum og kommaer."""
    return " ".join(t if t.isalpha() else tal(t) for t in TAL.findall(v or ""))


def noegle(fig, attr):
    dele = [fig]
    for a in GEO[fig]:
        v = attr.get(a)
        if fig == "rect" and a in ("rx", "ry"):
            if v is None: v = attr.get("ry" if a == "rx" else "rx")   # rx og ry følger hinanden i SVG
        if v is None: v = "0"
        dele.append(a + "=" + norm(v))
    return "|".join(dele)


ATTR = re.compile(r"""([A-Za-z][\w:-]*)\s*=\s*(\\?["'])(.*?)\2""", re.S)


def laes(kilde):
    figurer, regnede, vb, streg = {}, 0, set(), set()
    for m in re.finditer(r"<(%s)\b((?:[^<>]|\\>)*?)/?>" % "|".join(FIG), kilde):
        fig, rest = m.group(1), m.group(2)
        attr = {a: v for a, _, v in ATTR.findall(rest)}
        geo = [attr.get(a) for a in GEO[fig] if attr.get(a) is not None]
        if not geo: regnede += 1; continue
        if any(re.search(r"['\"+$]|\$\{", v) for v in geo) or re.search(r"""(\b(?:%s)\s*=\s*\\?["'][^"']*['"]\s*\+)""" % "|".join(GEO[fig]), rest):
            regnede += 1; continue
        k = noegle(fig, attr)
        figurer[k] = figurer.get(k, 0) + 1
        if attr.get("stroke-width"): streg.add(tal(attr["stroke-width"]) if TAL.fullmatch(attr["stroke-width"].strip()) else attr["stroke-width"])
    for m in re.finditer(r"""viewBox\s*=\s*\\?["']([-\d. ,]+)\\?["']""", kilde): vb.add(norm(m.group(1)))
    for m in re.finditer(r"""stroke-width\s*[:=]\s*\\?["']?\s*([\d.]+)""", kilde): streg.add(tal(m.group(1)))
    return figurer, regnede, vb, streg


def main():
    rod = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    if len(sys.argv) > 1:
        kilde, fra = open(sys.argv[1], encoding="utf-8").read(), sys.argv[1]
    else:
        ref = "origin/dashboard-og-database"
        kilde = subprocess.run(["git", "-C", rod, "show", ref + ":index.html"], capture_output=True, text=True, check=True).stdout
        sha = subprocess.run(["git", "-C", rod, "rev-parse", "--short", ref], capture_output=True, text=True, check=True).stdout.strip()
        fra = ref + " " + sha
    figurer, regnede, vb, streg = laes(kilde)
    ud = {"fra": fra, "figurer": sorted(figurer), "viewBox": sorted(vb), "streg": sorted(streg, key=lambda s: float(s) if re.fullmatch(r"[\d.]+", s) else 99),
          "regnede": regnede, "note": "Laves igen med: python3 tools/designlaas/lav-symbolliste.py (fra origin/dashboard-og-database). Ret aldrig i hånden."}
    sti = os.path.join(rod, "tools", "designlaas", "symbolliste.json")
    with open(sti, "w", encoding="utf-8") as f: json.dump(ud, f, ensure_ascii=False, indent=0)
    print("SYMBOLLISTE %d figurer · %d viewBox · %d stregbredder · %d regnede figurer udeladt · fra %s" % (len(figurer), len(vb), len(streg), regnede, fra))


if __name__ == "__main__":
    main()
