#!/usr/bin/env python3
"""PRISWGT (REN FEJL, Idas klik 22/12: »29.500 kr.« er den rigtige pris for WE GOT THIS — appen viste 24.995, SD-siden 18.995, hjemmesiden 29.500).
Hver pris ved WE GOT THIS (den første pris efter navnet, før næste produkts navn) står som 29.500, uanset stavemåde (punktum, komma, mellemrum, i ét, små bogstaver),
og de gamle priser 24.995 og 18.995 står ingen steder. Rabatten »5.000 kr. i rabat« tæller ikke som en pris.
Brug: probe-priswgt.py <fil> [<fil> …] (appen og SD-siden). Modprøvet: falder på live 3922, består med rettelsen."""
import re, sys, html
TAL = r"(\d{1,2}(?:[.,\s]|&nbsp;)?\d{3})"
def norm(t): return re.sub(r"[.,\s]|&nbsp;", "", t)
fejl, ok = [], 0
for fil in sys.argv[1:]:
    s = open(fil, encoding="utf-8").read()
    for m in re.finditer(r"\b(24|18)(?:[.,\s]|&nbsp;)?995\b", s):
        fejl.append("%s l. %d: den gamle pris %s står" % (fil, s.count("\n", 0, m.start()) + 1, m.group(0)))
    for m in re.finditer(r"we got this", s, re.I):
        efter = re.split(r"(?i)\b(?:you got this|i got you|we got this)\b", s[m.end():m.end() + 400])[0]   # kun indtil næste produkts navn (også i tabellers data-p)
        efter = re.sub(r"<[^>]+>", " ", efter)
        kand = [(p, efter[p.end():p.end() + 20]) for p in re.finditer(TAL + r"(?=\s*(?:kr|,-|\(|\\n|$|ekskl|inkl))", efter, re.I)][:1]
        for p, bag in kand:
            if re.match(r"\s*kr\.?\s*i\s+rabat", bag, re.I): continue   # rabatten på WE GOT THIS i takkemailen
            if norm(p.group(1)) == "29500": ok += 1
            else: fejl.append("%s l. %d: WE GOT THIS står med prisen %s" % (fil, s.count("\n", 0, m.start()) + 1, p.group(1)))
if not ok: fejl.append("WE GOT THIS står ingen steder med 29.500")
for f in fejl: print("SELE PRISWGT FEJL: " + f)
print("SELE PRISWGT " + ("FEJLET %d" % len(fejl) if fejl else "OK: %d priser ved WE GOT THIS, alle 29.500" % ok))
sys.exit(1 if fejl else 0)
