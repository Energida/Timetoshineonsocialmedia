#!/usr/bin/env python3
"""»SÅDAN SER KUNDEN« KUN, NÅR DET ER MÅLT 1:1 (Ida 14/12: »›sådan ser kunden den‹ er jo ikke korrekt? hverken knap størrelse,
fordeling af tekst på linjer eller noget.... Men du skal ikke skrive i mit system; Sådan ser kunden det hvis jeg ikke kan stole på det!«).
Ingen tekst, som Ida kan se i appen, må love, at en forhåndsvisning er det, kunden ser, medmindre porten (koer.sh) også kører en prøve,
der sammenligner forhåndsvisningen med kundens egen side pixel for pixel og melder »SELE PREVIEWKUNDE OK«.
Kommentarer (/* … */ og // …) tælles ikke med; kun tekst, der står i appens markup eller strenge."""
import re, sys, pathlib
rod = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
html = (rod / "index.html").read_text(encoding="utf-8")
koer = (rod / "tools/designlaas/koer.sh").read_text(encoding="utf-8")
uden = re.sub(r"/\*.*?\*/", "", html, flags=re.S)
uden = re.sub(r"<!--.*?-->", "", uden, flags=re.S)
uden = re.sub(r"(?m)^\s*//.*$", "", uden)
# en etiket: sætningen står først i et element (>…) eller først i en streng ('…' / "…"); citater midt i historikkens sætninger er ikke etiketter
LOEFTE = re.compile(r"(?i)(>|['\"])\s*(sådan|saadan|så|som) ser kunden( (den|det|opgaven|siden|lektionen))?|(>|['\"])\s*som kunden ser (den|det|opgaven)")
fund = []
for i, linje in enumerate(uden.split("\n"), 1):
    for m in LOEFTE.finditer(linje):
        fund.append((i, linje[max(0, m.start() - 40):m.end() + 20].strip()))
maalt = "SELE PREVIEWKUNDE OK" in koer
if fund and not maalt:
    for i, t in fund[:10]:
        print(f"SELE PREVIEWLOEFTE FUND: »{t}«")
    print(f"SELE PREVIEWLOEFTE FEJL: {len(fund)} sted(er) lover, at en forhåndsvisning er det, kunden ser, uden en 1:1-prøve i porten")
    sys.exit(1)
print(f"SELE PREVIEWLOEFTE OK: {len(fund)} løfte(r) · 1:1-prøve i porten: {'ja' if maalt else 'nej'}")
