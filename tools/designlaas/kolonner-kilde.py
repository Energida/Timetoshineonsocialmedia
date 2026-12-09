#!/usr/bin/env python3
"""APPEN BEDER KUN OM KOLONNER, TABELLEN HAR (spærre for fejlen 8/12: Mails › Nyhedsbrev skrev »Tilmeldingerne kunne ikke hentes«, fordi nyhHent bad om
created_at, som tabellen nyhedsbrev_tilmelding ikke har). Prøven læser index.html og holder hver .from("<tabel>").select("…")/.order("…") op mod listen
herunder. Kun tabeller på listen dømmes; listen udvides, hver gang en tabels kolonner er slået fast (hændelsesloggen for Supabase).
Brug: python3 kolonner-kilde.py index.html"""
import re, sys
KOLONNER = {
    # lagt op 3/12 (HÆNDELSESLOG - Supabase): id, email, navn, tekst, kilde, anmodet, bekraeftet
    "nyhedsbrev_tilmelding": {"id", "email", "navn", "tekst", "kilde", "anmodet", "bekraeftet"},
}
s = open(sys.argv[1], encoding="utf-8").read()
fund, set_ = [], 0
for m in re.finditer(r'\.from\("([a-z0-9_]+)"\)((?:\s*\.[a-zA-Z]+\((?:[^()]|\([^()]*\))*\))+)', s):
    tabel, kaede = m.group(1), m.group(2)
    if tabel not in KOLONNER: continue
    linje = s.count("\n", 0, m.start()) + 1
    for sel in re.findall(r'\.select\("([^"]*)"', kaede):
        for k in [x.strip() for x in sel.split(",") if x.strip()]:
            set_ += 1
            if k != "*" and not re.match(r"^[a-z0-9_]+$", k): continue
            if k != "*" and k not in KOLONNER[tabel]: fund.append((linje, tabel, k, "select"))
    for k in re.findall(r'\.(?:order|eq|neq|gt|gte|lt|lte|like|ilike|is|in)\("([a-z0-9_]+)"', kaede):
        set_ += 1
        if k not in KOLONNER[tabel]: fund.append((linje, tabel, k, "filter/sortering"))
for l, t, k, h in fund[:12]: print("KOLONNER FEJL: linje %d: %s har ingen kolonne »%s« (%s)" % (l, t, k, h))
if not fund and set_ == 0: print("KOLONNER FEJL: ingen kald mod tabellerne på listen blev fundet — prøven måler ingenting"); sys.exit(1)
print("KOLONNER FEJL: %d fund" % len(fund) if fund else "KOLONNER OK: %d kolonnenavne mod %d tabel(ler) findes i tabellen" % (set_, len(KOLONNER)))
sys.exit(1 if fund else 0)
