#!/usr/bin/env python3
"""SORT KANT I KILDEN (8/12, Idas billede fra Backstages Hjem: »hvordan i HELVEDE er det muligt jeg kan finde en sort ramme
i mit system?«). DESIGNLÅS: »SORT (#1A1A1A) BRUGES KUN TIL TEKST. Aldrig som flade, bånd, knap, ramme, cirkel … streg«.
probe-farver.js ser kun kundeappens sider i hvile; den sorte kant sad på en VALGT flise i Backstage (.dt-tal.on) og blev
derfor aldrig målt. Denne prøve læser selve stilarket: hver regel, der sætter kant, omrids, flade eller skygge i sort, er en
fejl — også valgt, fokus og hover, i kundeappen og Backstage. De regler, der fandtes 8/12, står i sort-kant-kendte.txt og
skal ryddes; listen må kun blive KORTERE. En ny sort kant stopper porten.
Brug: python3 sort-kant-kilde.py [index.html] [--liste]"""
import re, sys, os
her = os.path.dirname(os.path.abspath(__file__))
arg = [a for a in sys.argv[1:] if not a.startswith("--")]
fil = arg[0] if arg else os.path.join(her, "..", "..", "index.html")
s = open(fil, encoding="utf-8").read()
css = "\n".join(["".join(_g) for _g in re.findall(r"<style[^>]*>(.*?)</style>|<script type=\"text/x-css\"[^>]*>(.*?)</script>", s, re.S)])
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
SORT = r"(#1a1a1a\b|#000000\b|#000\b|#111111\b|#111\b|\bblack\b|var\(--black\)|rgba?\(\s*0\s*,\s*0\s*,\s*0\s*\)|rgba?\(\s*26\s*,\s*26\s*,\s*26\s*\))"
EGENSKAB = r"(border|outline)(-(top|right|bottom|left))?(-color)?$|background(-color)?$|box-shadow$"
fund = []
for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
    sel = re.sub(r"\s+", " ", m.group(1)).strip()
    for d in m.group(2).split(";"):
        if ":" not in d: continue
        p, v = d.split(":", 1); p = p.strip().lower()
        if re.match(EGENSKAB, p) and re.search(SORT, v, re.I):
            fund.append(sel + " | " + p)
if "--liste" in sys.argv:
    print("\n".join(sorted(set(fund)))); sys.exit(0)
kf = os.path.join(her, "sort-kant-kendte.txt")
kendte = set(l.rstrip("\n") for l in open(kf, encoding="utf-8") if l.strip()) if os.path.exists(kf) else set()
nye = sorted(set(f for f in fund if f not in kendte))
if nye:
    for f in nye: print("SELE SORT-KANT FEJL: sort kant, flade eller omrids i stilarket — sort er kun til tekst: " + f)
    sys.exit(1)
print("SELE SORT-KANT OK: ingen nye sorte kanter, flader eller omrids i stilarket (%d gamle paa listen, skal ryddes)" % len(set(fund)))
