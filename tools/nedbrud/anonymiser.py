#!/usr/bin/env python3
"""NEDBRUDSPORTEN · DATASÆTTENE (Ida 1/12: »store rigtige datasæt«).

Laver de to store datasæt, porten kører med, ud fra rigtige kunders data — uden at noget af kundernes
tekst kommer med. Formen bevares: samme antal rækker, samme felter, samme længde på hver tekst, samme
status, format, datoer og henvisninger mellem rækkerne. Al fri tekst (titler, beskrivelser, navne,
mails, adresser, hashtags …) bliver til fyldtekst med samme længde, og alle id'er og koder byttes ud.

Kør det kun lokalt, og kun når datasættene skal fornyes:
  python3 tools/nedbrud/anonymiser.py <rigtig-db.json> <ny-kode> > tools/nedbrud/data/<navn>.json
Bagefter tjekker scriptet selv, at ingen tekst fra kilden står i resultatet (se `tjek`).
"""
import hashlib, json, re, sys

BEHOLD_NOEGLE = {"status", "type", "format", "skema", "slags"}
import os
APP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "index.html"), encoding="utf-8").read()
KENDT = set(re.findall(r"[\"']([a-z0-9_]{1,24})[\"']", APP))   # ord, appen selv skriver i sin kode
DATO = re.compile(r"^\d{4}-\d{2}(-\d{2})?([ T][\d:.+Z-]*)?$|^\d{4}-\d{2}$|^\d{1,2}:\d{2}$")
UUID = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
TOKEN = re.compile(r"^[a-z0-9_]{1,24}$")      # tekniske ord som "contentplanner", "kunde", "uge"
FYLD = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua "


def h(s):
    return int(hashlib.sha256(s.encode("utf-8")).hexdigest()[:12], 16)


class Anon:
    def __init__(self, kode):
        self.kode = kode
        self.koder, self.ider, self.soejler = {}, {}, {}

    def ny_id(self, v):
        if v not in self.ider:
            x = "%032x" % h("id:" + v)
            self.ider[v] = "%s-%s-%s-%s-%s" % (x[:8], x[8:12], x[12:16], x[16:20], x[20:32])
        return self.ider[v]

    def fyld(self, v):
        """Samme længde, samme ord-grænser og linjeskift; bogstaver og tal byttes ud."""
        start = h("t:" + v) % len(FYLD)
        ud, j = [], start
        for c in v:
            if c.isalpha():
                f = FYLD[j % len(FYLD)]
                while f == " ":
                    j += 1; f = FYLD[j % len(FYLD)]
                ud.append(f.upper() if c.isupper() else f); j += 1
            elif c.isdigit():
                ud.append(str((h(v) + j) % 10)); j += 1
            elif c in " \n\t.,!?-·:;()":
                ud.append(c)
            else:
                ud.append("x")
        return "".join(ud)

    def streng(self, v, noegle):
        if v == "" or DATO.match(v):
            return v
        if UUID.match(v):
            return self.ny_id(v)
        if noegle == "kode" or noegle == "selekode":
            return self.kode
        if noegle in ("soejle", "indholdssoejle"):
            if v not in self.soejler:
                self.soejler[v] = "Indholdssøjle " + "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[len(self.soejler) % 26]
            return self.soejler[v]
        if noegle == "navn" and v in ("config", "app_fejl", "opsaetning"):
            return v
        if noegle in BEHOLD_NOEGLE and len(v) <= 40 and "@" not in v and (v in APP):
            return v
        if noegle == "id":
            return self.ny_id(v)
        if noegle in ("tags", "hashtags", "fav", "t", "tekst", "titel", "note", "navn", "beskrivelse", "temaideer"):
            return self.fyld(v)
        if TOKEN.match(v) and v in KENDT:
            return v
        return self.fyld(v)

    def noegle(self, k):
        if UUID.match(k):
            return self.ny_id(k)
        if k in self.soejler:
            return self.soejler[k]
        if DATO.match(k) or re.match(r"^\d+$", k) or k in KENDT or re.match(r"^[a-z][A-Za-z0-9_]{0,30}$", k):   # feltnavne er ikke data
            return k
        return self.fyld(k)

    def gaa(self, x, noegle=""):
        if isinstance(x, dict):
            return {self.noegle(k): self.gaa(v, k) for k, v in x.items()}
        if isinstance(x, list):
            return [self.gaa(v, noegle) for v in x]
        if isinstance(x, str):
            return self.streng(x, noegle)
        return x


def ord_i(x, ud):
    if isinstance(x, dict):
        for k, v in x.items():
            ord_i(k, ud); ord_i(v, ud)
    elif isinstance(x, list):
        for v in x:
            ord_i(v, ud)
    elif isinstance(x, str):
        for o in re.findall(r"[A-Za-zÆØÅæøåé]{4,}", x):
            ud.add(o.lower())


def tjek(kilde, resultat):
    """Hvert ord på 4+ bogstaver fra kildens fri tekst, der også står i resultatet, skal være et teknisk ord."""
    a, b = set(), set()
    ord_i(kilde, a); ord_i(resultat, b)
    tilladt = set(FYLD.split()) | {"config", "app_fejl", "opsaetning", "indholdssøjle"}
    faelles = sorted(o for o in (a & b) if o not in tilladt)
    return faelles


def main():
    kilde_fil, kode = sys.argv[1], sys.argv[2]
    raa = json.load(open(kilde_fil, encoding="utf-8"))
    db = json.loads(raa["ls"]["SELE_DB"]) if "ls" in raa else raa
    an = Anon(kode)
    ud = {t: an.gaa(r) for t, r in db.items()}
    faelles = tjek(db, ud)
    print(json.dumps(ud, ensure_ascii=False, separators=(",", ":")))
    print("ord fra kilden, der står i resultatet (skal være tekniske): " + ", ".join(faelles), file=sys.stderr)


if __name__ == "__main__":
    main()
