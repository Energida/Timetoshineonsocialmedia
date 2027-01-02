#!/usr/bin/env python3
"""HURTIGSPORET: deler tools/designlaas/koer.sh i grupper, der kan koere side om side paa GitHub (Ida 11/12:
»I cannot live with that it takes me more than days to go live with changes« · klik »Ja, byg det«).

Prøverne ændres IKKE. koer.sh er stadig den ene kilde: hver prøve er et afsnit, der begynder med en overskrift
(»# SIDEMAALINGEN …«, »# ÉT PLUS …«). Dette program klipper filen i afsnit og skriver et skript pr. gruppe:
opsætningen (selen, chromium, den ledige port) + gruppens afsnit + koer.sh's egen slutdom. De variabler, slutdommen
spørger efter, og som en anden gruppe sætter, faar på forhaand »bestaaet« — de maales jo i den anden gruppe.

Vagter:
  · hver prøve i koer.sh staar i præcis én gruppe (dækningen tælles og skrives i skriptet)
  · en prøve, der er forsvundet fra koer.sh i forhold til kendte-proever.txt, STOPPER (prøver må aldrig bare slettes)
  · en prøve i karantæne (karantaene.json) skal have en dato, en udløbsdato (højst 7 dage), en række i fejlloggen og
    Idas klik; gem-, sikkerheds- og nedbrudsprøver kan ALDRIG komme i karantæne; efter udløb blokerer den igen.

Brug:
  python3 tools/hurtigspor/del_koer.py liste                 # afsnit, vægt og gruppe
  python3 tools/hurtigspor/del_koer.py matrix                # JSON til GitHubs matrix
  python3 tools/hurtigspor/del_koer.py skriv <mappe>         # gruppe-<navn>.sh i mappen
  python3 tools/hurtigspor/del_koer.py opdater-kendte        # efter en BEVIDST omdøbning (står i commit-beskeden)
"""
import datetime, json, os, re, sys

HER = os.path.dirname(os.path.abspath(__file__))
ROD = os.path.abspath(os.path.join(HER, "..", ".."))
KOER = os.path.join(ROD, "tools", "designlaas", "koer.sh")
KENDTE = os.path.join(HER, "kendte-proever.txt")
KARANTAENE = os.path.join(HER, "karantaene.json")
VAEGTE = os.path.join(HER, "vaegte.json")
MAKS_GRUPPEVAEGT = 2000
DESIGNGRUPPER = int(os.environ.get("HURTIGSPOR_GRUPPER", "27"))   # 2/1 (Chefs ja, Hurtigsporet): 26 → 27 — syv vægte i vaegte.json sat til GitHubs målte tid × 2,43 fra kørsel 53277689695 (flytalle 686 s, tilfelt-h1 293 s, planout-tidspunkt 226 s, mailslet 120 s, skabelon 78 s, signaturvis 59 s, filtereller 33 s); så vejede design-1 2036 med 26; samme prøver, samme krav. 2/1: 25 → 26 — design-1 vejede 2009 med Mails (MAILFILTER, TILFELT, PLANOUT, PLANMAIL, MAILSLET) på 4081; samme prøver, samme krav (stakken på c3d67506 har også 26). 28/12: 23 → 25 — design-1 vejede 2007 med TRINBANNER (Hurtigsporet, 4025, kørsel 52225573400); med 24 stod alle grupper på ca. 1930, så 25 giver luft til nattens kø (TITEL4, NAVN90, OPRETVENT …); samme prøver, samme krav. 24/12: 22 → 23 — design-1 vejede over 2000 med AFTVIS og MOEDEFEJ (Hurtigsporet, 3998). 23/12 aften: 21 → 22 — design-1 vejede 2011 med storyen samlet (Hurtigsporet, 3971). 23/12: 20 → 21 — design-1 vejede 2002 med GAMLEOPSLAG (Fejltråden). 22/12 23.00: 19 → 20 — design-2 vejede 2000 med DELINGALLE (byggetråden). 22/12: 17 → 19 — design-5 tog 1303 s på 3920/3921 (bibsam 341 s, men skønnet til vægt 85, sammen med flytalle 460 s); syv skønnede vægte er sat til GitHubs målte tid × 2,43 (medianen vægt/sek) i vaegte.json, og så kræver gruppeloftet 19; samme 366 prøver, samme krav (Le Chef: »Ja, del design-5 i to«). 21/12: 21/12: 16 → 17 — FLYTALLE 480 s gjorde design-1 2006 tung (genkørsel 3903). 18/12: 15 → 16 — MODDATO gjorde design-1 2004 tung (3865). Før: 14 → 15 — SETAFTAL gjorde design-1 2003 tung (3848); samme prøver, samme krav. 18/12: 13 → 14 — TITELPAS gjorde design-1 2006 tung (3833); samme prøver, samme krav. 17/12 aften: 12 → 13 — menuserien (MENUPIL, FLALLE, MREDHAK) gjorde design-1 over 2000 tung; 17/12: 11 → 12 — TELEFONKANT gjorde design-1 2003 tung (3789); 16/12 13.07: 10 → 11 — STUDIOTOSP gjorde design-1 2013 tung (3768); 16/12 11.50: 9 → 10 — M2KL gjorde design-1 2005 tung (3756); 16/12: 8 → 9 — AKTKAT7 gjorde design-1 2012 tung (3739); 15/12: 6 → 8 — design-4 tog 36 af 45 min med M2X (3703); samme prøver, samme krav


def fejl(t):
    print("::error title=Hurtigsporets opdeling::" + t if os.environ.get("GITHUB_ACTIONS") else "HURTIGSPOR FEJL: " + t)
    sys.exit(1)


def er_overskrift(linje, forrige):
    """En overskrift er første linje i en kommentarblok i kolonne 0, hvis to første bogstaver er store (»SIDEMAALINGEN«, »ÉT PLUS«, »1:1-KONTROLLEN«)."""
    if not linje.startswith("# ") or forrige.startswith("#"):
        return False
    bogst = [c for c in linje[2:60] if c.isalpha()]
    return len(bogst) >= 2 and bogst[0].isupper() and bogst[1].isupper()


def noegle(linje):
    t = re.split(r": | \(|\(", linje[2:])[0].replace(":", "-")
    t = re.sub(r"[»«\"'`]", "", t).strip().lower()
    t = re.sub(r"[^0-9a-zæøåéü]+", "-", t).strip("-")
    return t[:48]


def laes():
    if not os.path.exists(KOER):
        fejl("tools/designlaas/koer.sh findes ikke")
    L = open(KOER, encoding="utf-8").read().split("\n")
    # 1) omslaget (to forsøg paa GitHub) springes over: kroppen begynder efter dets »fi«
    start = next((i for i, l in enumerate(L) if l.startswith('if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -z "${KOER_INDRE:-}" ]')), None)
    if start is None:
        fejl("fandt ikke omslaget øverst i koer.sh")
    krop0 = next(i for i in range(start, len(L)) if L[i] == "fi") + 1
    ver = next((i for i in range(krop0, len(L)) if L[i].startswith("VER=$(grep -o 'const APP_VERSION")), None)
    lev = next((i for i in range(krop0, len(L)) if L[i].startswith('[ "$LEVERET" = "0" ]')), None)
    dom = next((i for i in range(len(L) - 1, 0, -1) if L[i].startswith('[ "$STREG_OK" = "1" ]')), None)
    if None in (ver, lev, dom):
        fejl("fandt ikke opsætningen (VER=… til LEVERET) eller slutdommen i koer.sh")
    hoved = L[:start]
    opsaet_a, rest_a = [], []
    for l in L[krop0:ver]:
        if "port_resultat" in l or l.startswith("# PORTENS RESULTAT") or l.startswith("# ~/Energida-byg-logs/port-resultater"):
            continue  # en gruppe er ikke en hel port: den skriver ikke portens resultat
        if re.match(r'^(ROD=|MAAL=|\[ -x "\$HOME/Energida-byg-logs/vaerktoej/ryd-chrome-mapper|python3 "\$ROD/tools/designlaas/byg-sele\.py")', l):
            opsaet_a.append(l)
            if l.startswith("MAAL="):
                # SELEN RYDDES OGSÅ I EN GRUPPE (Le Chef 15/12: disken løb tom — ca. 90 mapper tmp.* à 47 MB i $TMPDIR, én pr. gruppekørsel). koer.sh rydder selen i sin ene
                # EXIT-trap (portSlut), men den trap er ikke med i en gruppe, så ryd() blev aldrig kaldt. Gruppen får sin egen: ryd, når den findes, ellers selen selv. Spærre SELERYD.
                opsaet_a.append('trap \'r=$?; if [ "$(type -t ryd)" = "function" ]; then ryd; elif [ -z "${SELE_MAPPE:-}" ] && [ -n "${MAAL:-}" ] && case "${MAAL##*/}" in tmp.*) true;; *) false;; esac; then rm -rf "$MAAL"; fi; exit $r\' EXIT; trap \'exit 143\' TERM HUP INT   # SELERYD (15/12): også når gruppen stoppes')
        else:
            rest_a.append(l)
    opsaet_b = L[ver:lev + 1]
    proever = rest_a + L[lev + 1:dom]
    slutdom = L[dom:]
    # 2) afsnittene
    afsnit, nu, forrige = [], None, ""
    for l in proever:
        if er_overskrift(l, forrige):
            nu = {"noegle": noegle(l), "overskrift": l[2:110], "linjer": []}
            afsnit.append(nu)
        if nu is None:
            if l.strip():
                fejl("kode før første overskrift i prøvedelen: " + l[:80])
        else:
            nu["linjer"].append(l)
        forrige = l
    set_ = {}
    for a in afsnit:  # ens overskrifter faar et løbenummer, saa nøglen er entydig
        set_[a["noegle"]] = set_.get(a["noegle"], 0) + 1
        if set_[a["noegle"]] > 1:
            a["noegle"] += "-%d" % set_[a["noegle"]]
    afsnit = saml_afhaengige(afsnit, opsaet_a + opsaet_b)
    return hoved, opsaet_a + opsaet_b, afsnit, slutdom


def _kode(linjer):
    return "\n".join(l for l in linjer if not l.lstrip().startswith("#"))


def _sat(kode):
    return set(re.findall(r'(?:^|[\s;(])([A-Z][A-Z0-9_]*)=', kode, re.M)) | set(re.findall(r'for ([A-Z][A-Z0-9_]*) in', kode))


def saml_afhaengige(afsnit, opsaet):
    """Bruger et afsnit en variabel, som et TIDLIGERE afsnit sætter (fx heroens løkke bruger KH fra en overskrift længere oppe),
    hører de sammen og lægges i samme enhed — ellers ville en gruppe køre en prøve uden sin opsætning."""
    fri = _sat(_kode(opsaet)) | {"HOME", "GITHUB_ACTIONS", "GITHUB_STEP_SUMMARY", "CHROME", "SELE_MAPPE", "SECONDS", "PIPESTATUS", "NEDBRUD_UD", "PORT_RESULTAT_MAPPE"}
    ud = []
    for a in afsnit:
        kode = _kode(a["linjer"])
        brugt = set(re.findall(r'\$\{?([A-Z][A-Z0-9_]*)', kode)) - _sat(kode) - fri
        brugt = {v for v in brugt if not v.endswith("_OK")}   # flagene starter som 1 i hver gruppe
        moder = None
        for b in reversed(ud):
            if brugt & _sat(_kode(b["linjer"])):
                moder = b; break
        if moder is not None:
            moder["linjer"].extend(a["linjer"]); moder.setdefault("med", []).append(a["noegle"])
        else:
            ud.append(a)
    return ud


TUNGE = {"nedbrud.py": 960, "tjek_mellemtilstande": 600, "tjek_spoegelse": 300, "tjek_hak": 300, "brief-rt.py": 240,
         "tjek_stille.py": 200, "altaabent-laas.py": 120, "unittest": 5}


def vaegt(a, maalt):
    if a["noegle"] in maalt:
        return float(maalt[a["noegle"]])
    if slags(a) == "rigtig-tid":
        return 5.0
    s, gange = 15.0, 1
    for l in a["linjer"]:
        m = re.match(r'^for \w+ in (.*); do', l)
        if m:
            gange = max(1, len(re.findall(r'"[^"]*"|\S+', m.group(1))))
        if l.startswith("done"):
            gange = 1
        for v in re.findall(r"--virtual-time-budget=(\d+)", l):
            s += gange * (8 + int(v) / 1000 * 0.45)
        for k, t in TUNGE.items():
            if k in l:
                s += t
    return s


def slags(a):
    t = "\n".join(l for l in a["linjer"] if not l.lstrip().startswith("#"))   # kun kode, ikke kommentarer
    if "nedbrud.py" in t:
        return "nedbrud"
    if "WebSocket" in t:
        return "rigtig-tid"         # hak, mellemtilstande, briefen i rigtig tid: maales FØR produktion i rigtig-tid-1/-2 (Node 24 har WebSocket) — UDLÆGNINGSREGLEN 21/12
    if re.search(r"husk-stub|sikkerhedschefen\.test_lag1|probe-opret|kolonner-kilde|probe-ideer-slettet", t):
        return "gem-og-sikkerhed"   # data gemmes og læses igen · sikkerhedschefens modprøver · kontraktens §8 · kolonnerne i basen
    return "design"


def karantaene(afsnit):
    if not os.path.exists(KARANTAENE):
        return {}
    data = json.load(open(KARANTAENE, encoding="utf-8"))
    kendt = {a["noegle"]: a for a in afsnit}
    idag = datetime.date.today()
    ud = {}
    for k in data:
        n = k.get("proeve", "")
        if n not in kendt:
            fejl("prøven »%s« i karantaene.json findes ikke i koer.sh — en prøve må aldrig bare slettes" % n)
        if slags(kendt[n]) in ("nedbrud", "gem-og-sikkerhed"):
            fejl("»%s« er en gem-, sikkerheds- eller nedbrudsprøve og kan aldrig komme i karantæne" % n)
        for felt in ("siden", "senest", "grund", "fejllog", "ida_klik"):
            if not str(k.get(felt, "")).strip():
                fejl("karantænen for »%s« mangler »%s«" % (n, felt))
        siden = datetime.date.fromisoformat(k["siden"]); senest = datetime.date.fromisoformat(k["senest"])
        if (senest - siden).days > 7:
            fejl("karantænen for »%s« er længere end 7 dage — prøven skal rettes" % n)
        if idag > senest:
            print("::error title=Karantænen er udløbet::»%s« blokerer igen fra i dag (udløb %s). Ret prøven." % (n, k["senest"])
                  if os.environ.get("GITHUB_ACTIONS") else "HURTIGSPOR: karantænen for %s er udløbet — blokerer igen" % n)
            continue
        ud[n] = k
    return ud


def fordel(afsnit):
    maalt = json.load(open(VAEGTE, encoding="utf-8")) if os.path.exists(VAEGTE) else {}
    kar = karantaene(afsnit)
    grupper = {"nedbrud": [], "gem-og-sikkerhed": [], "karantaene": []}
    design = [[] for _ in range(DESIGNGRUPPER)]
    last = [0.0] * DESIGNGRUPPER
    for a in sorted(afsnit, key=lambda a: -vaegt(a, maalt)):
        a["vaegt"] = vaegt(a, maalt)
        if a["noegle"] in kar:
            grupper["karantaene"].append(a)
        elif slags(a) in ("nedbrud", "gem-og-sikkerhed"):
            grupper[slags(a)].append(a)
        elif slags(a) == "rigtig-tid":
            # UDLÆGNINGSREGLEN (Ida 21/12, klik »Ja, sådan«: »ALLE tjek kører før produktion«): hak, mellemtilstande og briefen i rigtig tid
            # er blokerende grupper FØR udgiv. Mellemtilstandene (ca. 860 s) får deres egen maskine, resten deler rigtig-tid-2.
            grupper.setdefault("rigtig-tid-1" if a["noegle"].startswith("mellemtilstande") else "rigtig-tid-2", []).append(a)
        else:
            i = last.index(min(last)); design[i].append(a); last[i] += a["vaegt"]
    for i, d in enumerate(design):
        grupper["design-%d" % (i + 1)] = d
    orden = {a["noegle"]: i for i, a in enumerate(afsnit)}
    for g in grupper.values():
        g.sort(key=lambda a: orden[a["noegle"]])  # koer.sh's rækkefølge bevares inde i gruppen
    if not grupper["karantaene"]:
        del grupper["karantaene"]
    # dækningen: hver prøve i præcis én gruppe, der kører FØR udgiv (blokerende, eller karantænen med Idas klik). Ingen gruppe må måle efter kunden.
    if any(n.startswith("efter") for n in grupper):
        fejl("en gruppe måler efter udgivelsen — UDLÆGNINGSREGLEN 21/12: alle tjek kører før produktion")
    blok = [a["noegle"] for g in grupper.values() for a in g]
    if sorted(blok) != sorted(a["noegle"] for a in afsnit):
        fejl("dækningen passer ikke: %d prøver i grupperne, %d i koer.sh" % (len(blok), len(afsnit)))
    for n in ("rigtig-tid-1", "rigtig-tid-2"):
        if not grupper.get(n):
            fejl("gruppen %s er tom — hakjægeren, mellemtilstandene og briefen i rigtig tid skal måles før produktion" % n)
    return grupper


def tjek_laant_base(afsnit):
    """HVERT AFSNIT SÆTTER SELV SIN BASE (fejlen 14/12: LEKPLUS lånte den huskende base fra STUDIO lige over sig; hurtigsporet lagde de to i hver sin gruppe,
    og LEKPLUS faldt i design-5 på 3665–3668, run 49251729162). Lægger et afsnit en base tilbage (sb-stub.js.foer-X), som det ikke selv har gemt, stopper hurtigsporet."""
    for a in afsnit:
        t = "\n".join(l for l in a["linjer"] if not l.lstrip().startswith("#"))
        gemt = set(re.findall(r'sb-stub\.js"?\s+"?\$MAAL/sb-stub\.js\.(foer-[\w-]+)', t))
        lagt = set(re.findall(r'(?:mv|cp)\s+"?\$MAAL/sb-stub\.js\.(foer-[\w-]+)"?\s+"?\$MAAL/sb-stub\.js"?', t))
        laant = sorted(lagt - gemt)
        if laant:
            fejl("afsnittet »%s« lægger basen %s tilbage uden selv at have sat den — det låner basen fra et andet afsnit og falder, når hurtigsporet deler porten. "
                 "Sæt basen (cp husk-stub.js) i afsnittet selv." % (a["noegle"], ", ".join(laant)))


def tjek_kendte(afsnit):
    if not os.path.exists(KENDTE):
        return
    kendte = [l.strip() for l in open(KENDTE, encoding="utf-8") if l.strip() and not l.startswith("#")]
    nu = {a["noegle"] for a in afsnit}
    vaek = [k for k in kendte if k not in nu]
    if vaek:
        fejl("disse prøver står ikke længere i koer.sh: %s. En prøve må aldrig bare slettes. Er den omdøbt, så kør "
             "»python3 tools/hurtigspor/del_koer.py opdater-kendte« og skriv omdøbningen i commit-beskeden." % ", ".join(vaek))


def skript(navn, gruppe, hoved, opsaet, alle, slutdom):
    ud = list(hoved[:1])
    ud.append("# GENERERET af tools/hurtigspor/del_koer.py fra tools/designlaas/koer.sh — ret ALDRIG her, ret i koer.sh.")
    ud.append("# Gruppe: %s · %d af %d prøver" % (navn, len(gruppe), len(alle)))
    ud.append("set -u")
    ud.append('HS_START=$SECONDS')
    ud.append('ROD="${HURTIGSPOR_ROD:?saet HURTIGSPOR_ROD til repoets rod}"')
    # alle flag starter som 1; afsnittene sætter dem til 0 ved fund (en gentagen »X_OK=1« midt i filen slugte før et fund — den fjernes)
    flag = sorted(set(re.findall(r'\b([A-Z][A-Z0-9]*_OK)=', "\n".join("\n".join(a["linjer"]) for a in alle))))
    ud.append(" ".join("%s=1" % f for f in flag))
    egne = "\n".join("\n".join(a["linjer"]) for a in gruppe) + "\n" + "\n".join(opsaet)
    for var, moenster in re.findall(r'echo "\$(\w+)" \| grep -q "([^"]+)"', "\n".join(slutdom)):
        if not re.search(r"(^|\n|\s)%s=" % var, egne):
            ud.append('%s="%s (maales i en anden gruppe)"' % (var, moenster))
    for l in opsaet:
        if l.startswith("ROD="):
            continue
        ud.append(l)
    for a in gruppe:
        ud.append('HS_T=$SECONDS')
        for l in a["linjer"]:
            if re.match(r"^[A-Z][A-Z0-9]*_OK=1\s*$", l):
                continue
            ud.append(l)
        ud.append('echo "HURTIGSPOR TID %s $((SECONDS-HS_T))"' % a["noegle"])
    ud.append('echo "HURTIGSPOR GRUPPE %s: %d prøver på $((SECONDS-HS_START)) sek."' % (navn, len(gruppe)))
    ud.extend(slutdom)
    return "\n".join(ud) + "\n"


def main():
    hvad = sys.argv[1] if len(sys.argv) > 1 else "liste"
    hoved, opsaet, afsnit, slutdom = laes()
    if hvad == "opdater-kendte":
        with open(KENDTE, "w", encoding="utf-8") as f:
            f.write("# Prøverne i tools/designlaas/koer.sh (nøgler fra overskrifterne). En prøve, der forsvinder herfra, stopper hurtigsporet.\n")
            f.write("\n".join(a["noegle"] for a in afsnit) + "\n")
        print("kendte-proever.txt: %d prøver" % len(afsnit)); return
    tjek_kendte(afsnit)
    tjek_laant_base(afsnit)
    grupper = fordel(afsnit)
    # GRUPPELOFT (15/12): design-4 tog 36 af GitHubs 45 min på 3703 (vægt 2074), og 3692/3693 blev afbrudt ved loftet.
    # Ingen designgruppe må veje over MAKS_GRUPPEVAEGT (ca. 35 min hos GitHub). Vokser porten, hæves DESIGNGRUPPER — kravene lempes aldrig.
    for n, g in grupper.items():
        if n.startswith("design-") and sum(a["vaegt"] for a in g) > MAKS_GRUPPEVAEGT:
            fejl("gruppen %s vejer %d (over %d ≈ 35 min hos GitHub) — hæv DESIGNGRUPPER" % (n, sum(a["vaegt"] for a in g), MAKS_GRUPPEVAEGT))
    if hvad == "liste":
        for n, g in grupper.items():
            print("== %s · %d prøver · vægt %d" % (n, len(g), sum(a["vaegt"] for a in g)))
            for a in g:
                print("   %-50s %5d  %s" % (a["noegle"], a["vaegt"], slags(a)))
    elif hvad == "matrix":
        print(json.dumps({"gruppe": list(grupper)}))
    elif hvad == "skriv":
        mappe = sys.argv[2]; os.makedirs(mappe, exist_ok=True)
        for n, g in grupper.items():
            with open(os.path.join(mappe, "gruppe-%s.sh" % n), "w", encoding="utf-8") as f:
                f.write(skript(n, g, hoved, opsaet, afsnit, slutdom))
        print("HURTIGSPOR: %d grupper skrevet i %s · %d prøver i alt" % (len(grupper), mappe, len(afsnit)))
    else:
        print(__doc__); sys.exit(2)


if __name__ == "__main__":
    main()
