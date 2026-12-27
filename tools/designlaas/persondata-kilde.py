#!/usr/bin/env python3
"""PERSONDATA (REN FEJL 28/12, Ny kunde-gennemgangen via Le Chef, prioritet 1): index.html sendes uden login fra b2b.energida.dk, så der må ikke stå en rigtig persons
mailadresse i den — 4021 havde en kundes adresse fire steder i et SQL-kort i Maskinrummet. Kilde-spærre: hver mailadresse i index.html skal være husets egen (energida.dk
og bruger.energida.dk) eller et tydeligt eksempel på listen herunder. Adressen i LIVE_TESTMAILS er godkendt som husets testpostkasse og står kun som sha256,
så den ikke gentages her (Le Chef afgør den; se fejlloggen PERSONDATA). Brug: persondata-kilde.py <index.html>"""
import sys, re, hashlib
s = open(sys.argv[1], encoding='utf-8').read()
EKSEMPLER = {"navn@firma.dk", "navn@butikken.dk", "freja@butikken.dk", "kundens@mail.dk", "navn@mail.dk", "navn+els@gmail.com"}
GODKENDT_SHA = {"3458fd142e0710b826cd9df3adfd3bc0ec0ed1d586b705851ec9572e0137c658"}
fund = []
for m in re.finditer(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}', s):
    a = m.group(0); al = a.lower(); dom = al.split('@', 1)[1]
    if dom == 'energida.dk' or dom.endswith('.energida.dk'): continue
    if al in EKSEMPLER or hashlib.sha256(a.encode()).hexdigest() in GODKENDT_SHA: continue
    fund.append(f"linje {s.count(chr(10), 0, m.start()) + 1}: en adresse uden for listen")
if fund:
    for f in fund[:10]: print("SELE PERSONDATA FEJL: mailadresse i den offentlige fil, " + f)
    print(f"SELE PERSONDATA FEJLET: {len(fund)} adresser uden for husets og eksemplernes liste"); sys.exit(1)
print("SELE PERSONDATA OK: ingen mailadresse i index.html uden for husets egne og de godkendte eksempler")
