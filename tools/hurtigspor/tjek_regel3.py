#!/usr/bin/env python3
"""SELE REGEL3HUL (spærre 23/12, Fejltråden): regel 3 må aldrig kalde et stille fald eller en ny spærres fald for GAMMEL FEJL.
Kører koer_gruppe.sh's egen fund()-funktion på en log fra 3966 design-13 (faldt uden en FEJL-linje, kun »SELE SYNLIG SUM …«-linjer) og kræver: ingen fund
(så regel 3 stopper: »gruppen faldt uden en fundlinje«). Prøver regel3_nye.py egne: et fund fra udgavens egen spærre er NYT, et fund fra en anden prøve er ikke.
Kræver, at regel3() i koer_gruppe.sh bruger egne-listen. Faldt på 3969 (ac8949ad), består med rettelsen."""
import os, subprocess, sys, tempfile
rod = sys.argv[1] if len(sys.argv) > 1 else "."
hs = os.path.join(rod, "tools", "hurtigspor")
fejl = []
kg = open(os.path.join(hs, "koer_gruppe.sh"), encoding="utf-8").read()
start = kg.find("fund() {")
slut = kg.find("\n}\n", start)
if start < 0 or slut < 0:
    fejl.append("fund() findes ikke i koer_gruppe.sh")
else:
    log = "\n".join([
        "[kunde 390] SELE SYNLIG SUM kunde 390: 49 fund i 5 regler",
        "[dash 1440] SELE SYNLIG SUM dash 1440: 11 fund i 4 regler",
        "SELE STUDIOENS OK 390: 85 prøver på 10 sider",
        "SELE MEDIEHENT OK 23 390: opslagets og storyens videoer og billeder kan hentes",
        "HURTIGSPOR GRUPPE design-13: 18 prøver på 121 sek.",
        "SELE LAAS FEJL: maalingen sagde ikke OK"]) + "\n"
    with tempfile.TemporaryDirectory() as d:
        lf = os.path.join(d, "l.log"); open(lf, "w", encoding="utf-8").write(log)
        sh = 'ROD="%s"; %s\n}\nfund "%s"' % (os.path.abspath(rod), kg[start:slut], lf)
        r = subprocess.run(["bash", "-c", sh], capture_output=True, text=True)
        ud = [l for l in r.stdout.split("\n") if l.strip()]
        if ud:
            fejl.append("et stille fald (kun »SUM«-linjer) giver stadig fund: " + " | ".join(ud)[:200])
hj = os.path.join(hs, "regel3_nye.py")
if not os.path.exists(hj):
    fejl.append("regel3_nye.py findes ikke")
else:
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "f"); t = os.path.join(d, "t")
        open(f, "w", encoding="utf-8").write("[kunde 390] SELE MEDIEHENT FEJL 390: 0 filer nåede Del-arket\n[390] SELE STUDIOENS FEJL 390: 1 af 85\n[390] SELE MEDIEHENTX FEJL 390: andet\n")
        open(t, "w", encoding="utf-8").write("SELE MEDIEHENT\n")
        r = subprocess.run(["python3", hj, "egne", f, t], capture_output=True, text=True)
        ud = [l for l in r.stdout.split("\n") if l.strip()]
        if ud != ["[kunde 390] SELE MEDIEHENT FEJL 390: 0 filer nåede Del-arket"]:
            fejl.append("udgavens egen spærre tæller ikke som NY: " + repr(ud)[:200])
if "regel3_nye.py\" egne" not in kg or "NYE=$(printf" not in kg:
    fejl.append("regel3() i koer_gruppe.sh bruger ikke udgavens egne spærrer")
print("SELE REGEL3HUL FEJL: " + " · ".join(fejl) if fejl else "SELE REGEL3HUL OK: et stille fald og en ny spærres fald hedder aldrig GAMMEL FEJL")
