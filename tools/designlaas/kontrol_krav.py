#!/usr/bin/env python3
"""1:1-KONTROLLENS KRAV (UDLÆGNINGSREGLEN, Ida 21/12, klik »Ja, sådan«: »jeg har brug for at det bliver mere grundigt end det er nu«,
pkt. 4: »En anden tråd kontrollerer 1:1 med billeder og målte tal«).

    python3 tools/designlaas/kontrol_krav.py <rapport.md> <udgave>

Fra udgave KRAV_FRA skal rapporten have, ud over »UDGAVE <nr>« og »1:1-KONTROL:«:
  KONTROLLERET AF: <tråd>     en ANDEN tråd end byggetråden (ikke tom, ikke »byggetråden«/»Ny chef«)
  MÅLT: …                     mindst én linje med 390 og mindst én med 1440, hver med et målt tal ud over bredden
  BILLEDER: … 390 … 1440      eller  INGEN SYNLIG ÆNDRING: <hvordan det er målt, mindst 20 tegn>
  TIDLIGERE FEJL: …
  IKKE MÅLT: …                må være »intet«, men linjen skal stå der
Skriver »SELE KONTROLKRAV OK …« eller »SELE KONTROLKRAV FEJL: …« (én linje pr. mangel). Exit 0 = OK.
"""
import re, sys

KRAV_FRA = 3920


def linjer(t, navn):
    return [l[len(navn):].strip() for l in t.split("\n") if l.startswith(navn)]


def tjek(t, udgave):
    if udgave < KRAV_FRA:
        return []
    mangler = []
    af = linjer(t, "KONTROLLERET AF:")
    if not af or not af[0] or re.search(r"byggetr[åa]d|ny chef|52801b27", af[0], re.I):
        mangler.append("»KONTROLLERET AF: <tråd>« mangler eller er byggetråden selv — en anden tråd kontrollerer 1:1")
    maalt = linjer(t, "MÅLT:")
    def har_tal(l, bredde):
        return bredde in l and re.search(r"\b(?!390\b|1440\b)\d+\b", l)
    if not any(har_tal(l, "390") for l in maalt):
        mangler.append("ingen »MÅLT:«-linje med 390 og et målt tal")
    if not any(har_tal(l, "1440") for l in maalt):
        mangler.append("ingen »MÅLT:«-linje med 1440 og et målt tal")
    bil = linjer(t, "BILLEDER:")
    ingen = linjer(t, "INGEN SYNLIG ÆNDRING:")
    if not (any("390" in l and "1440" in l for l in bil) or any(len(l) >= 20 for l in ingen)):
        mangler.append("»BILLEDER: … 390 … 1440« eller »INGEN SYNLIG ÆNDRING: <hvordan det er målt>« mangler")
    if not any(linjer(t, "TIDLIGERE FEJL:")):
        mangler.append("»TIDLIGERE FEJL: …« mangler")
    if not linjer(t, "IKKE MÅLT:"):
        mangler.append("»IKKE MÅLT: …« mangler (skriv »intet«, hvis alt er målt)")
    return mangler


def main():
    f, v = sys.argv[1], int(sys.argv[2])
    try:
        t = open(f, encoding="utf-8").read()
    except OSError:
        print("SELE KONTROLKRAV FEJL: %s findes ikke" % f); return 1
    m = tjek(t, v)
    if not m:
        print("SELE KONTROLKRAV OK %d: %s" % (v, "rapporten har kontrollant, målte tal på 390 og 1440, billeder, tidligere fejl og ikke målt"
                                              if v >= KRAV_FRA else "kravene gælder fra %d" % KRAV_FRA)); return 0
    for l in m:
        print("SELE KONTROLKRAV FEJL %d: %s" % (v, l))
    return 1


if __name__ == "__main__":
    sys.exit(main())
