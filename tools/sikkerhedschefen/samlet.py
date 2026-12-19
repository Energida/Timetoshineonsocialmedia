"""SIKKERHEDSCHEFEN · SAMLET RAPPORT. Kører lag 1 + lag 2 (390 og 1440) og skriver ét ark med alle løfter (NAVNE):
BESTÅET / FEJLET / IKKE TESTET. Et kritisk løfte, der ikke er BESTÅET, giver IKKE KLAR. Lag 3 (Selvtest-knappen) trykkes af Ida.
Kør: python3 tools/sikkerhedschefen/samlet.py [--uden-design]"""
import os, sys, re, json, datetime, collections
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import BESTAAET, FEJLET, IKKE_TESTET
from sikkerhedschefen import lag1, lag2, tjek_plus, tjek_knapper, tjek_stille, tjek_tilbage, tjek_ord
from sikkerhedschefen.tjek_lister import tjek_lister
from sikkerhedschefen import tjek_spor, tjek_adgang, tjek_crm, tjek_sw, tjek_fold, tjek_backup, tjek_popup, tjek_pakker, tjek_selvslet, tjek_gammel, tjek_dbregler, tjek_live, tjek_usynlig, tjek_navne, tjek_hjemtal, tjek_format, tjek_menuer, tjek_fejltekst, tjek_datoer, tjek_designregler, tjek_guide, tjek_hop, tjek_hemmeligheder, tjek_tlfkopi, tjek_personer, tjek_teamet, tjek_spoegelse, tjek_kalender, tjek_udenid, tjek_forloeb, tjek_skematur
from sikkerhedschefen.tjek_version import app_version
from sikkerhedschefen import tjek_funktioner_post   # løfte 18: K3, anonymt POST mod hver funktion
from sikkerhedschefen import tjek_udrulning   # løfte 18 (12/12): serveren kører repoets udgave af hver funktion
from sikkerhedschefen import tjek_afklaring   # løfte 18 (19/12): Idas fire betingelser for de offentlige afklaringsfunktioner
from sikkerhedschefen import tjek_adskillelse   # løfte 17: K1+K2, kundeadskillelse i den rigtige base, rullet tilbage
from sikkerhedschefen import tjek_mik   # løfte 56 (Ida 17/11)
from sikkerhedschefen import tjek_mellemtilstande   # løfte 57 (Ida 22/11): et klik giver ét skift
from sikkerhedschefen import tjek_fremsynk   # løfte 38 (fejltråden 15/12): forsidens fremdrift = Kapløbets, også »Se som kunde«
from sikkerhedschefen import tjek_svartal   # løfte 25 (Ida 15/12: »for alt i verden skal hendes svar aldrig gå tabt«): tallene falder aldrig fra nat til nat
from sikkerhedschefen import tjek_disk   # løfte 58 (15/12): fri disk, ALARM under 5 GB
from sikkerhedschefen import tjek_hvidpaahvid   # løfte 59 (Ida 17/12): hvid på hvid har altid tydelig skygge, på alle kundesider
from sikkerhedschefen import tjek_hak   # løfte 15 (Ida 23/11: »sende hakjægeren på tur i hele b2b og samtidig implmentere den som en fast del af sikkerhedstjekket«)
KRITISKE = {1, 2, 3, 4, 5, 6, 14, 15, 17, 18, 19, 22, 23, 24, 32, 33, 34, 46, 52, 53, 54, 55, 56}   # 56 (Ida 17/11): mikrofonen i hvert felt   # 52+53 (Ida 22/10): opgavernes svar gemmes · forsidens tal følger lektionerne · 54+55 (Ida 22/10): spørgeskemaets svar lander · rundvisningen peger på det, den taler om
# 17, 19, 56: R8 (9/12) — navnet siger, hvad der faktisk er prøvet
NAVNE = {1: "Intet skrevet går tabt", 2: "Hver gemmevej har kvittering", 3: "Status frem og tilbage", 4: "Idéer flytter sig ikke", 5: "Møder opret/ret/slet, ingen dubletter",
         6: "Kalenderen: ét opslag, ét sted", 7: "Opgaver og Ja/Nej læses tilbage", 8: "Hver knap virker", 9: "Næste skridt over folden", 10: "Kvittering efter hvert Gem",
         11: "Tilbage findes, ingen blindgyder", 12: "Fagord forklares, ét navn pr. ting", 13: "Tomt Gem siger hvad der mangler", 14: "Intet uncommitted, versionen ens",
         15: "Konsollen tom, tæppet løftes rigtigt", 16: "Samme gem-vej admin/b2b, ingen døde referencer", 17: "Den offentlige nøgle læser ingen kundedata", 18: "Edge Functions efter funktion",
         19: "Ét kodeangreb kører ikke i kundens fem visninger (testkopi)", 20: "Log ud rydder enheden", 21: "Headers, DPA, EU, privatliv", 22: "Hele vejen ind som ny kunde", 23: "Net væk og to faner",
         24: "Gammel version opdateres uden tab", 25: "En prøvet vej tilbage", 26: "Fejl når frem til Ida", 27: "Lektionerne kan følges (set · stjerner · kommentar)", 28: "Idas flueben under Adgang når kunden", 29: "CRM'et virker for Ida (Tilbage · Adgang · flueben · slet · login-mail)",
         30: "Popups: ét lag, krydset lukker, åbner igen (fejlkataloget D)",
         31: "Hvert flueben under Adgang findes i kundens menu, pr. pakke (fejlkataloget C)",
         32: "Appen ændrer aldrig kundens data af sig selv (fejlkataloget A4)",
         33: "En gammel, åben udgave gemmer aldrig oven i en nyere (fejlkataloget A3)",
         34: "Databasens regler: RLS, ingen nye åbninger for alle (fejlkataloget L)",
         35: "Live-opsætningen: mails, links, nøgler, testlogins (fejlkataloget J/L/I/C)",
         36: "Al tekst kan ses: kontrast og intet låg (fejlkataloget B37)",
         37: "Ét navn pr. ting: menupunkt = sidens overskrift (fejlkataloget H109)",
         38: "Tallene på Hjem passer med det planlagte (fejlkataloget B36)",
         39: "Hvert format åbner sin egen brief (fejlkataloget B38)",
         40: "Telefon og computer har samme menu, navne og låse (fejlkataloget C46)",
         41: "Ingen nye steder med rå engelsk fejltekst til kunden (fejlkataloget H112)",
         42: "Datoer følger dansk tid: midnat, sommertid, nytår (fejlkataloget B42)",
         44: "Billeder uden runde hjørner, ingen små versaler på rødt (fejlkataloget G101–102)",
         45: "En guide i flere trin gemmer hvert svar med det samme (fejlkataloget A7)",
         46: "Et valg hopper aldrig tilbage, når basen er langsom (fejlkataloget A11)",
         47: "Ingen hemmeligheder i git (fejlkataloget nr. 152)", 48: "Telefonens brief-kopi glider ikke fra computerens (fejlkataloget nr. 98)",
         49: "Et rettet møde viser den nye dag med det samme (Ida 19/10)", 50: "En person vises altid med navn, aldrig id eller e-mail (Ida 19/10)",
         51: "Møder oprettes kun af en person: »Gentages hver uge« opretter intet af sig selv (Ida 19/10)",   # 49–51: R2 (9/12) — de stod ikke i oversigten, så løfte 50 kunne være IKKE TESTET uden at nogen så det
         52: "Lektionernes opgaver: hvert svar gemmes og står efter genindlæsning", 53: "Forsidens tal følger, når lektioner ses (også efter genindlæsning)",
         54: "Spørgeskemaets svar lander i basen — også når nettet svigter", 55: "Rundvisningen: hvert trin peger på noget, kunden kan se",
         56: "Mikrofonen i hvert felt med mikrofon, med simuleret tale; rigtig mikrofon er ikke prøvet",
         57: "Et klik giver ét skift: ingen forskydning, blink eller ufærdigt indhold (mellemtilstande, Ida 22/11)",
         58: "Fri disk: mindst 5 GB, ellers ALARM (Le Chef 15/12)",
         59: "Hvid på hvid: hvert hvidt element på hvid baggrund har tydelig skygge og ingen grå ramme, på alle kundesider (Ida 17/12)"}

HER = os.path.dirname(os.path.abspath(__file__))
RAPPORT = os.path.join(HER, "rapport-samlet.json")

def tjekliste(repo, uden_design=False):
    """R1 (sikkerhedsplanen del 1, Idas klik 9/12): hvert tjek er (kilde, løfter, funktion) og køres for sig. Bryder ét ned, står dets løfter IKKE TESTET med fejlen — resten kører videre."""
    from sikkerhedschefen.resultat import Resultat
    L = []
    def en(kilde, loefter, f): L.append((kilde, tuple(loefter), f))
    en("lag1 git", (14,), lambda: [lag1.tjek_git(repo)]); en("lag1 version", (14,), lambda: [lag1.tjek_version(repo)]); en("lag1 syntaks", (15,), lambda: [lag1.tjek_syntaks(repo)])
    en("lag1 skriv", (2, 16), lambda: lag1.tjek_skriv_delt(repo)); en("lag1 motorer", (16,), lambda: [lag1.tjek_motorer(repo)]); en("lag1 dobbelte", (16,), lambda: [lag1.tjek_dobbelte(repo)])
    en("lag1 anon", (17,), lambda: [lag1.tjek_anon(repo)]); en("adskillelse", (17,), tjek_adskillelse.koer)   # K1+K2 (del II, Ida 9/12 »Byg del 2 nu«)
    en("lag1 headers", (21,), lambda: [lag1.tjek_headers()]); en("lag1 funktioner", (18,), lambda: [lag1.tjek_funktioner(repo)]); en("funktioner post", (18,), lambda: tjek_funktioner_post.koer(repo) + [tjek_funktioner_post.kilde(repo)])   # K3
    en("afklaring betingelser", (18,), lambda: tjek_afklaring.koer(repo))   # 19/12: Idas ja gælder kun, mens de fire betingelser står i koden
    en("funktioner udrullet", (18,), lambda: tjek_udrulning.koer(repo))   # 12/12: repo mod server, så kildeprøven ikke kan bestå på en udgave, serveren ikke kører
    en("lag1 funktioner findes", (8,), lambda: [lag1.tjek_funktioner_findes(repo)]); en("lag1 lister", (16,), lambda: [tjek_lister(repo)])
    if not uden_design: en("lag1 design", (9,), lambda: [lag1.tjek_design(repo)])
    for b in (390, 1440):
        en(f"lag2 {b}", (1,), lambda b=b: lag2.koer(b)); en(f"plus {b}", (8,), lambda b=b: tjek_plus.koer(b))
        en(f"knapper {b}", (8,), lambda b=b: tjek_knapper.koer(b)); en(f"ord {b}", (12,), lambda b=b: tjek_ord.koer(b))
    for b in (390, 1440): en(f"mik {b}", (56,), lambda b=b: tjek_mik.koer(b))   # MIKROFONEN (Ida 17/11: »Mikrofonen virker ikke i pop ups! … Det skal med i sikkerhedschefen«)
    for b in (390, 1440): en(f"hak {b}", (15,), lambda b=b: tjek_hak.jaeger(repo, b))
    for b in tjek_hak.KAL_BREDDER:   # KALENDERENS VÆRKTØJSRÆKKE (Ida 25/11: »hvorfor finder hakjægeren ikke dette???«): 14 dage på mellembredderne, som kunde OG admin »som kunde« (rød bjælke)
        for som in (False, True): en(f"hak kalender {b}{' som kunde' if som else ''}", (15,), lambda b=b, som=som: tjek_hak.kalender(repo, b, som))   # HAKJÆGEREN FAST MED (Ida 23/11)
    en("svartal", (25,), lambda: tjek_svartal.koer(repo))   # KUNDENS SVAR GÅR ALDRIG TABT (Ida 15/12)
    en("fremsynk", (38,), lambda: tjek_fremsynk.koer(repo))   # FORSIDEN SYNKRONISERER (Ida 15/12: »Hvorfor har sikkerhedschefen ikke fanget det!!!«)
    en("hvidpaahvid", (59,), lambda: tjek_hvidpaahvid.koer(repo))   # HVID PÅ HVID (Ida 17/12, tredje gang): tydelig skygge, ingen grå ramme — samme prøve som porten
    en("disk", (58,), tjek_disk.koer)   # FRI DISK (Le Chef 15/12: disken løb tom to gange samme dag) — under 5 GB er ALARM
    en("mellemtilstande", (57,), lambda: tjek_mellemtilstande.koer(repo))   # MELLEMTILSTANDE (Ida 22/11): forskydning · blink · ufærdigt indhold, i rigtig tid; kendte fund står i mt-grundlinje.json
    for kilde, loefter, f in [("stille", (15,), tjek_stille.koer), ("tilbage", (25,), tjek_tilbage.koer), ("spor", (27,), tjek_spor.koer), ("adgang", (28,), tjek_adgang.koer),
                              ("crm 1440", (29,), lambda: tjek_crm.koer(bred=1440)), ("crm 800", (29,), lambda: tjek_crm.koer(bred=800)), ("crm 390", (29,), lambda: tjek_crm.koer(bred=390)),
                              ("sw", (24,), tjek_sw.koer), ("fold", (9,), tjek_fold.koer), ("backup", (25,), tjek_backup.koer), ("popup 390", (30,), lambda: tjek_popup.koer(390)), ("popup 1440", (30,), lambda: tjek_popup.koer(1440)),
                              ("pakker", (31,), tjek_pakker.koer), ("selvslet", (32,), tjek_selvslet.koer), ("gammel", (33,), tjek_gammel.koer), ("dbregler", (34,), tjek_dbregler.koer), ("live", (35,), tjek_live.koer),
                              ("usynlig 390", (36,), lambda: tjek_usynlig.koer(390)), ("usynlig 1440", (36,), lambda: tjek_usynlig.koer(1440)), ("navne", (37,), tjek_navne.koer), ("hjemtal", (38,), tjek_hjemtal.koer),
                              ("format", (39,), tjek_format.koer), ("menuer", (40,), tjek_menuer.koer), ("fejltekst", (41,), tjek_fejltekst.koer), ("datoer", (42,), tjek_datoer.koer),
                              ("designregler 390", (44,), lambda: tjek_designregler.koer(390)), ("designregler 1440", (44,), lambda: tjek_designregler.koer(1440)), ("guide", (45,), tjek_guide.koer), ("hop", (46,), tjek_hop.koer),
                              ("hemmeligheder", (47,), tjek_hemmeligheder.koer), ("tlfkopi", (48,), tjek_tlfkopi.koer), ("personer", (50,), tjek_personer.koer),
                              ("teamet 390", (7,), lambda: tjek_teamet.koer(bred=390)), ("teamet 1440", (7,), lambda: tjek_teamet.koer(bred=1440)),
                              ("spøgelse 1440", (15,), lambda: tjek_spoegelse.koer(bred=1440)), ("spøgelse 390", (15,), lambda: tjek_spoegelse.koer(bred=390)),
                              ("spøgelsesjæger 1440", (15,), lambda: tjek_spoegelse.jaeger(bred=1440)), ("spøgelsesjæger 390", (15,), lambda: tjek_spoegelse.jaeger(bred=390)),
                              ("kalender 390", (6,), lambda: tjek_kalender.koer(bred=390)), ("kalender 1440", (6,), lambda: tjek_kalender.koer(bred=1440)), ("udenid 390", (1,), lambda: tjek_udenid.koer(bred=390)),
                              ("forløb 390", (52, 53), lambda: tjek_forloeb.koer(bred=390)), ("forløb 1440", (52, 53), lambda: tjek_forloeb.koer(bred=1440))]:
        en(kilde, loefter, f)
    for t in ("kursus", "forloeb"):   # 52+53 (Ida 22/10): opgaverne gemmes, forsidens tal følger lektionerne
        for b in (390, 1440): en(f"skematur {t} {b}", (54, 55), lambda b=b, t=t: tjek_skematur.koer(bred=b, typ=t))
    en("lag3", (17,), lambda: [lag3_resultat()])
    en("købsrejsen", (22,), lambda: [Resultat(22, "Hele købsrejsen (betaling → mail → login → første side)", IKKE_TESTET, "kræver Idas testkøb med rabatkode; kun dele af vejen (delelinket, ny adgangskode) er testet")])
    return L

BEVIS_DAGE = 14   # R3 (Idas klik 9/12, spørgsmål 1): et bevis fra Selvtest-knappen må højst være 14 dage gammelt. At hæve tallet er at lempe en prøve og kræver Idas klik.

def lag3_resultat(sti=os.path.join(HER, "lag3-resultater.json"), nu=None):
    """LAG 3 = Idas kørsler på live, skrevet ind i lag3-resultater.json (Claude kan ikke selv logge ind som testkunderne).
    R3: datoen skrives med årstal (2026-10-11T09:56). Er beviset ældre end BEVIS_DAGE, eller kan datoen ikke læses, er løftet IKKE TESTET."""
    from sikkerhedschefen.resultat import Resultat
    nu = nu or datetime.datetime.now()
    try: l3 = json.load(open(sti, encoding="utf-8"))
    except Exception: l3 = {}
    r17 = l3.get("17")
    navn = "Kunde A ser ikke kunde B"
    if not r17: return Resultat(17, navn, IKKE_TESTET, "køres som testkunden i b2b: ?selvtest=ab (A · B · A) — resultatet er Idas skærmbillede")
    try: tid = datetime.datetime.strptime(str(r17.get("tid")), "%Y-%m-%dT%H:%M")
    except Exception:
        return Resultat(17, navn + f" (Ida {r17.get('tid')}, v{r17.get('version')})", IKKE_TESTET, f"datoen »{r17.get('tid')}« kan ikke læses (skal være ÅÅÅÅ-MM-DDTTT:MM) — beviset tæller ikke")
    vist = f"{tid.day}/{tid.month} kl. {tid:%H.%M}"; dage = (nu - tid).days
    navn += f" (Ida {vist}, v{r17.get('version')})"
    if dage > BEVIS_DAGE:
        return Resultat(17, navn, IKKE_TESTET, f"sidst bevist {tid.day}/{tid.month} på v{r17.get('version')}, {dage} dage siden — grænsen er {BEVIS_DAGE} dage; tryk Selvtest igen (?selvtest=ab)")
    return Resultat(17, navn, {"BESTÅET": BESTAAET, "FEJLET": FEJLET}.get(r17.get("tilstand"), IKKE_TESTET), r17.get("detalje", ""))

def commit_af(repo):
    """Commit læst fra .git/HEAD (også i en arbejdskopi, hvor .git er en fil). '?' hvis den ikke kan læses."""
    try:
        g = os.path.join(repo, ".git")
        if os.path.isfile(g): g = open(g).read().split("gitdir:", 1)[1].strip()
        h = open(os.path.join(g, "HEAD")).read().strip()
        if not h.startswith("ref:"): return h[:7]
        ref = h[4:].strip(); fael = g
        if os.path.exists(os.path.join(g, "commondir")): fael = os.path.normpath(os.path.join(g, open(os.path.join(g, "commondir")).read().strip()))
        for d in (g, fael):
            if os.path.exists(os.path.join(d, ref)): return open(os.path.join(d, ref)).read().strip()[:7]
        for l in open(os.path.join(fael, "packed-refs")):
            if l.strip().endswith(" " + ref): return l.split()[0][:7]
    except Exception: pass
    return "?"

def tilstande(res):
    pr = {}
    for r in res: pr.setdefault(r.loefte, []).append(r)
    def tilstand(n):
        t = [r.tilstand for r in pr.get(n, [])]
        if not t: return IKKE_TESTET
        if FEJLET in t: return FEJLET
        if n not in NAVNE: return IKKE_TESTET   # R2: et løfte uden navn tæller aldrig som bestået
        return IKKE_TESTET if IKKE_TESTET in t else BESTAAET
    return pr, tilstand

def alle_loefter(res):
    """R2: oversigten er NAVNE plus hvert løftenummer, der findes i resultaterne — intet nummer kan gemme sig."""
    return sorted(set(NAVNE) | {r.loefte for r in res})

def loeftenavn(n): return NAVNE.get(n, f"UKENDT LØFTE {n}")

KENDT = re.compile(r"kendte fund: (\d+)")

def noter(res):
    """R8: noterne ved BESTÅET (fx »kendte fund: 3«) — før blev de skjult i den korte rapport."""
    ud = {}
    for r in res:
        if r.tilstand == BESTAAET and r.detalje: ud.setdefault(str(r.loefte), []).append(r.detalje)
    return ud

def note_kort(nn):
    k = sum(int(m.group(1)) for x in nn for m in KENDT.finditer(x)); e = sum(1 for x in nn if "kun én gang" in x)
    dele = ([f"kendte fund: {k}"] if k else []) + ([f"fund set kun én gang: {e}"] if e else [])
    return " · ".join(dele) or nn[0]

def rapport(res, status, start, version, commit):
    pr, tilstand = tilstande(res)
    ukendte = [n for n in alle_loefter(res) if n not in NAVNE]
    klar = status == "FÆRDIG" and all(tilstand(n) == BESTAAET for n in KRITISKE) and not ukendte
    return {"version": version, "commit": commit, "start": start, "tid": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"), "status": status, "klar": klar,
            "loefter": {str(n): tilstand(n) for n in alle_loefter(res)}, "noter": noter(res), "tjek": [r.__dict__ for r in res]}

def skriv(sti, d):
    """Midlertidig fil + os.replace: filen er aldrig halvt skrevet, og gårsdagens indhold står aldrig tilbage efter start."""
    tmp = sti + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(tmp, sti)

FORVENTET = os.path.join(HER, "forventet.json")

def forventede_mangler(res, forventet):
    """R7: hvert løfte skal have mindst det antal deltjek, forventet.json siger (aflæst fra en fuld kørsel). Mangler der nogen, er løftet IKKE TESTET — med kilderne, der leverede."""
    from sikkerhedschefen.resultat import Resultat
    ud = []
    for n, mindst in sorted(((int(k), v) for k, v in ((forventet or {}).get("loefter") or {}).items())):
        rr = [r for r in res if r.loefte == n]
        if len(rr) >= mindst: continue
        kilder = collections.Counter(r.kilde or "?" for r in rr)
        ud.append(Resultat(n, "Alle forventede deltjek kom", IKKE_TESTET, f"{len(rr)} af {mindst} deltjek leveret — " + (", ".join(f"{k}: {v}" for k, v in kilder.items()) or "ingen kilde leverede"), "forventet.json"))
    return ud

FEJLLOG = os.path.expanduser("~/Desktop/SoMe App/FEJL OG SPÆRRER.md")

def fejllog_kobling(res, sti=FEJLLOG):
    """R12: hvert FEJLET løfte skal have en række, der nævner »løfte N«, under »Åbne spærrer« (eller et afsnit, der hedder ÅBEN …) i fejlloggen.
    Kun læsning. Findes fejlloggen ikke (fx hos GitHub), er koblingen IKKE TESTET."""
    _, tilstand = tilstande(res)
    fejlede = [n for n in alle_loefter(res) if tilstand(n) == FEJLET]
    try: txt = open(sti, encoding="utf-8").read()
    except Exception as e: return {"tilstand": IKKE_TESTET, "uden_raekke": [], "fejlede": fejlede, "note": f"fejlloggen kunne ikke læses: {type(e).__name__}"}
    aabne, med = False, set()
    for l in txt.splitlines():
        if l.startswith("## "): aabne = l[3:].strip().lower().startswith(("åbne spærrer", "åben")); continue
        if not aabne: continue
        for m in re.finditer(r"løfte[rn]?\s+((?:\d+(?:\s*(?:,|og|\+|–|-)\s*)?)+)", l, re.I):
            med |= {int(x) for x in re.findall(r"\d+", m.group(1))}
    return {"tilstand": BESTAAET, "uden_raekke": [n for n in fejlede if n not in med], "fejlede": fejlede}

def koer_alle(tjek, sti=RAPPORT, version="?", commit="?", forventet=None, fejllog=None):
    """R1: rapporten skrives FØR første tjek (status I GANG, starttid, commit) og igen efter hvert tjek; til sidst FÆRDIG."""
    from sikkerhedschefen.resultat import Resultat
    start = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"); res = []
    skriv(sti, rapport(res, "I GANG", start, version, commit))
    for kilde, loefter, f in tjek:
        try:
            ud = list(f() or [])
        except Exception as e:
            ud = [Resultat(n, f"{kilde}: tjekket brød ned", IKKE_TESTET, f"tjekket brød ned: {type(e).__name__}: {e}"[:300]) for n in (loefter or (0,))]
        for r in ud: r.kilde = r.kilde or kilde
        res += ud
        skriv(sti, rapport(res, "I GANG", start, version, commit))
    res += forventede_mangler(res, forventet)
    d = rapport(res, "FÆRDIG", start, version, commit)
    d["fejllog"] = fejllog_kobling(res, fejllog) if fejllog else {"tilstand": IKKE_TESTET, "uden_raekke": [], "note": "ingen fejllog angivet"}
    skriv(sti, d); d["_res"] = res
    return d

def kort_rapport(d, res):
    pr, tilstand = tilstande(res)
    ud = [f"{'KLAR TIL NYE KUNDER' if d['klar'] else 'IKKE KLAR'} · v{d['version']} · {d['tid']} · commit {d['commit']} · startet {d['start']} · {d['status']}", ""]
    for n in alle_loefter(res):
        t = tilstand(n); detaljer = [r.detalje for r in pr.get(n, []) if r.tilstand != BESTAAET and r.detalje]
        nn = [r.detalje for r in pr.get(n, []) if r.tilstand == BESTAAET and r.detalje]
        if t == BESTAAET and nn: detaljer = [note_kort(nn)]   # R8: noten står også ved BESTÅET
        ud.append(f"{t:<11} · {n:>2}{'*' if n in KRITISKE else ' '} · {loeftenavn(n)}" + (f" · {' '.join(detaljer[0].split())[:180]}" if detaljer else ""))   # én linje pr. løfte, også når noten har linjeskift
    ikke_krit = [n for n in sorted(KRITISKE) if tilstand(n) == IKKE_TESTET]
    kendt = sum(int(m.group(1)) for r in res if r.tilstand == BESTAAET for m in KENDT.finditer(r.detalje or ""))
    fl = d.get("fejllog") or {}
    fl_linje = ("Fejlede løfter uden række i fejlloggen: " + (", ".join(map(str, fl.get("uden_raekke"))) or "ingen")) if fl.get("tilstand") == BESTAAET \
               else f"Fejlede løfter uden række i fejlloggen: IKKE TESTET ({fl.get('note', 'ikke kørt')})"
    ud += ["", f"Kendte fund, der ikke tæller: {kendt}", fl_linje, "* = kritisk. " + (f"Kritiske, der ikke er testet: {', '.join(map(str, ikke_krit))}." if ikke_krit else "Alle kritiske er testet."),
           "Lag 3 (Selvtest i Backstage · Teknik) trykkes af Ida og er ikke med her."]
    return "\n".join(ud)

def main():
    repo = lag1.REPO
    version = app_version(open(os.path.join(repo, "index.html"), encoding="utf-8").read()) or "?"
    try: fv = json.load(open(FORVENTET, encoding="utf-8"))
    except Exception as e: fv = None; print(f"forventet.json kunne ikke læses: {e}")
    d = koer_alle(tjekliste(repo, "--uden-design" in sys.argv), version=version, commit=commit_af(repo), forventet=fv, fejllog=FEJLLOG)
    print(kort_rapport(d, d.pop("_res")))
    sys.exit(0 if d["klar"] else 1)

if __name__ == "__main__":
    main()
