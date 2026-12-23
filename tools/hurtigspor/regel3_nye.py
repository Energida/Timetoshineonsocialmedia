#!/usr/bin/env python3
"""REGEL3-HUL (23/12, Fejltråden efter Hurtigsporets mistanke): regel 3 (»kun NYE fejl stopper«) lod to slags fald gå igennem som GAMMEL FEJL.
  1. En gruppe, der faldt uden en FEJL-linje (en blok satte HERO_OK=0 i stilhed), men hvis log havde oversigtslinjer som »SELE SYNLIG SUM kunde 390: 49 fund i 5 regler«
     — de stod også på live, så faldet hed »gammelt« (3966 design-13 med MEDIEHENT-blokken; POSTCAPTION 3948–3954). Oversigtslinjer er ikke fund.
  2. En NY eller ændret spærre falder altid på live (det er dens formål). Faldt den også på udgaven, hed det »gammelt«. Et fund fra en spærre, udgaven selv har lagt ind
     eller ændret, er altid NYT.
Brug: regel3_nye.py fund <fil>            → fundlinjerne uden oversigtslinjer
      regel3_nye.py egne <fund-fil> <tags>  → de fundlinjer, der kommer fra udgavens egne spærrer (tags: en »SELE NAVN« pr. linje)"""
import re, sys

SUM = re.compile(r"SELE [A-ZÆØÅ0-9-]+ SUM ")


def fund(linjer):
    return [l for l in linjer if l.strip() and not SUM.search(l)]


def egne(linjer, tags):
    t = sorted({x.strip() for x in tags if re.fullmatch(r"SELE [A-ZÆØÅ0-9-]+", x.strip() or "")})
    if not t:
        return []
    ud = []
    for l in linjer:
        for x in t:
            if re.search(re.escape(x) + r"(?![A-ZÆØÅ0-9-])", l):
                ud.append(l); break
    return ud


if __name__ == "__main__":
    hvad = sys.argv[1]
    L = open(sys.argv[2], encoding="utf-8", errors="replace").read().split("\n")
    if hvad == "fund":
        print("\n".join(fund(L)))
    elif hvad == "egne":
        T = open(sys.argv[3], encoding="utf-8", errors="replace").read().split("\n")
        print("\n".join(egne(L, T)))
    else:
        print(__doc__); sys.exit(2)
