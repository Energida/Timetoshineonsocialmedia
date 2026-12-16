"""EN LANGSOM TELEFON STARTER APPEN UDEN GENINDLÆSNING (fejltråden 16/12 for Le Chef). Starter appen i mellemtilstandenes sele (husk-stubben, rigtige data, 200 ms svartid pr. kald)
i rigtig tid med CPU'en sat 16 gange ned fra første øjeblik og kører tools/designlaas/probe-bootstrup.js. Udskriver én linje: SELE BOOTSTRUP OK|FEJL <bredde>: ...
Kør: python3 tools/sikkerhedschefen/tjek_bootstrup.py [repo] [--bredde 1440]"""
import os, sys
HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HER)
os.environ["HAK_STRUP"] = os.environ.get("BOOT_STRUP", "16")
import tjek_mellemtilstande as m

a = sys.argv[1:]
bred = int(a[a.index("--bredde") + 1]) if "--bredde" in a else 1440
repo = next((x for i, x in enumerate(a) if not x.startswith("--") and (i == 0 or a[i - 1] != "--bredde")), os.path.dirname(os.path.dirname(HER)))
d, f = m._koer_en(repo, bred, "kunde1", driver=os.path.join(repo, "tools/designlaas/probe-bootstrup.js"), sek=120)
if d and d.get("ud"): print(d["ud"])
else: print("SELE BOOTSTRUP FEJL %d: ingen maaling — siden blev hentet forfra midt i opstarten, eller appen kom aldrig frem (%s)" % (bred, (f or "")[:160]))
