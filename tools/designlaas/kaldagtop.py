#!/usr/bin/env python3
"""KALDAGTOP (DESIGNLÅS 20/12): kører probe-kaldagtop.js i rigtig tid på 390 med MELLEMTILSTANDE-prøvens kunde2-data (13 opslag over 14 dage, så kalenderen kan rulles).
Brug: python3 tools/designlaas/kaldagtop.py <repo>  — skriver »SELE KALDAGTOP OK/FEJL …« og slutter med 0/1."""
import os, sys
rod = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
sys.path.insert(0, os.path.join(rod, "tools", "sikkerhedschefen"))
import tjek_mellemtilstande as mt
r, f = mt._koer_en(rod, 390, "kunde2", driver=os.path.join(rod, "tools", "designlaas", "probe-kaldagtop.js"), sek=60)
l = (r or {}).get("linje") or ("SELE KALDAGTOP FEJL 390: ingen måling (" + f + ")")
print(l); sys.exit(0 if " OK " in l else 1)
