#!/usr/bin/env python3
"""OKMOENSTER (spærre 23/12, Fejltråden): en blok i koer.sh, der kræver »SELE X OK $1«, mens prøven skriver »OK « + et antal før bredden,
finder aldrig sin OK-linje — gruppen falder så uden en eneste FEJL-linje (3955 design-14: POSTCAPTION skrev »OK 13 390:«).
Læser koer.sh og prøverne; melder hver blok, hvor prøvens OK-linje ikke har bredden lige efter »OK «."""
import os, re, sys
rod = sys.argv[1] if len(sys.argv) > 1 else "."
dl = os.path.join(rod, "tools", "designlaas")
s = open(os.path.join(dl, "koer.sh"), encoding="utf-8").read()
BREDDE = ("w", "b", "innerwidth", "bred", "bredde", "window.innerwidth")
fund, n = [], 0
for blok in s.split("\n# "):
    # 23/12 aften (skærpet efter 3965/MEDIEHENT): også »OK $1:« og »OK $1 « — før så spærren kun »OK $1"«
    for navn in re.findall(r'grep -q "SELE ([A-Z0-9ÆØÅ-]+) OK \$1[: ]?"', blok):
        for f in sorted(set(re.findall(r"probe-[a-z0-9æøå-]+\.js", blok))):
            fp = os.path.join(dl, f)
            if not os.path.exists(fp):
                continue
            t = open(fp, encoding="utf-8").read()
            if ("SELE " + navn) not in t:
                continue
            efter = re.findall(r"""["']OK ["'] \+ ([\w.]+)""", t)
            n += 1
            if efter and all(x.lower() not in BREDDE for x in efter):
                fund.append("%s (%s skriver »OK « + %s, blokken kræver »OK $1«)" % (navn, f, "/".join(sorted(set(efter)))))
if fund:
    print("SELE OKMOENSTER FEJL: " + " · ".join(fund))
else:
    print("SELE OKMOENSTER OK: %d blokke finder deres OK-linje med bredden" % n)
