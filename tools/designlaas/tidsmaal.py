#!/usr/bin/env python3
"""HVOR TIDEN GÅR I PORTEN (Idas klik 9/12 »Ja, begge dele«: tidsmåling af hver prøve + tidsgrænse hos GitHub).
Står i røret efter koer.sh: sender hver linje videre uændret, gemmer den i filen (som tee) og husker, hvor længe der gik,
før linjen kom. Til sidst skrives de længste ventetider som én GitHub-note, så en langsom kørsel viser, hvilke prøver der tog tiden.
Ændrer ikke, hvad porten kræver. Brug: bash koer.sh 2>&1 | python3 tidsmaal.py <logfil> [navn]"""
import sys, time
fil = open(sys.argv[1], "w", encoding="utf-8", errors="replace") if len(sys.argv) > 1 else None
navn = sys.argv[2] if len(sys.argv) > 2 else "forsøget"
start = sidst = time.time(); huller = []
for raa in sys.stdin.buffer:
    l = raa.decode("utf-8", "replace")
    nu = time.time()
    sys.stdout.write(l); sys.stdout.flush()
    if fil: fil.write(l); fil.flush()
    t = l.strip()
    if t and nu - sidst >= 20: huller.append((nu - sidst, t[:70].replace("::", ": ")))
    sidst = nu
ialt = time.time() - start
huller.sort(reverse=True)
dele = ["%d s før »%s«" % (s, t) for s, t in huller[:14]]
print("::notice title=Hvor tiden gik (%s, %d min i alt)::%s" % (navn, round(ialt / 60), " · ".join(dele) or "ingen prøve tog over 20 sekunder"))
