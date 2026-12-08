#!/usr/bin/env python3
"""INGEN FORKLARINGSLINJER OM PLUSSET (spærre for fejlen 8/12, Idas billede af Bibliotekets underside »Hofretter«: sætningen »Plusset tilføjer en dropdown.« stod som
en flise på en tom side). Fast regel 20/11: aldrig grå hjælpesætninger i design. Prøven læser index.html og falder, hvis en tekst, der vises på en side, begynder med
»Plusset tilføjer/åbner/opretter/laver …«. Kommentarer tæller ikke. Brug: python3 forklaringslinjer-kilde.py index.html"""
import re, sys
s = open(sys.argv[1], encoding="utf-8").read()
fund = []
for n, l in enumerate(s.split("\n"), 1):
    for m in re.finditer(r">\s*(Plusset (?:tilføjer|åbner|opretter|laver|giver)[^<]{0,80})<", l):
        fund.append((n, m.group(1)))
for n, t in fund[:12]: print("FORKLARINGSLINJE FEJL: linje %d: »%s«" % (n, t))
print("FORKLARINGSLINJE FEJL: %d fund" % len(fund) if fund else "FORKLARINGSLINJE OK: ingen sætning om, hvad plusset gør, står på en side")
sys.exit(1 if fund else 0)
