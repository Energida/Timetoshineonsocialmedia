#!/usr/bin/env python3
"""HASBARN (fejltråden 16/12 for Le Chef, vej B): :has() på html, body og .content må ikke gennemsøge hele siden.
MÅLT med Chromes selector-statistik under hakjægerens scener (1440, CPU 16x): html:has(body…), body:has(#lekPop…),
body:has(#sideNav .sn-fod), body:has(#isRum .is3), body:has(#dagensKort) og .content:has(#screen3…) kostede tilsammen
det meste af :has-tiden, fordi hver af dem søgte i alle ~5.700 elementer, hver gang body fik en ny klasse (hvert
skærmskift). Med :has(> …) ser de kun på børnene. Undtaget med vilje (bag en klasse på body, kun prøvet når den er sat):
#briefRail (kan stå uden for #briefGrid) og #hcHost (bygges i en dynamisk boks). Faldt på 3741 (27), består efter vej B.
Brug: tjek_hasbarn.py <repo>"""
import re, sys, os
UNDTAGET = ("#briefRail", "#hcHost")
rod = sys.argv[1] if len(sys.argv) > 1 else "."
s = open(os.path.join(rod, "index.html"), encoding="utf-8").read()
css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", s, re.S))
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
fund, i, med = [], 0, 0
while True:
    j = css.find(":has(", i)
    if j < 0: break
    i = j + 5; k = j; d = 0
    while k > 0:   # gå tilbage til starten af den sammensatte vælger (spring parenteser over)
        ch = css[k - 1]
        if ch == ")": d += 1
        elif ch == "(":
            if d == 0: break
            d -= 1
        elif d == 0 and ch in " \n\t>~+,{}": break
        k -= 1
    if not re.match(r"(html|body|:root|\.content)\b", css[k:j]): continue
    arg = css[i:i + 80].lstrip()
    if arg.startswith(">"): med += 1; continue
    if arg.startswith(UNDTAGET): continue
    fund.append(css[k:j] + ":has(" + re.split(r"[\s{]", arg)[0])
if fund:
    print("SELE HASBARN FEJL: %d :has() på html/body/.content gennemsøger hele siden — %s" % (len(fund), " ‖ ".join(fund[:5])))
    sys.exit(1)
print("SELE HASBARN OK: html, body og .content søger kun i deres børn (%d :has(> …), 2 undtaget med vilje)" % med)
