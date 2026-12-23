"""LØFTE 18 — Edge Functions efter funktion. Hver funktion spørges med GET uden login og uden indhold (gør intet).
En funktion for indloggede skal svare 401/403. En åben funktion (kalender-feed, betalings-webhook) må ikke svare 2xx
med data uden gyldig nøgle/signatur. Kun GET, ingen login, intet skrives."""
import os, re, urllib.request, urllib.error
from .resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
# Funktioner, der bevidst ikke kræver login, og hvad de skal gøre uden gyldig nøgle/signatur:
AABNE = {"app-kalender-feed": "uden gyldigt feed-token: ingen kalender", "stripe-koeb": "uden Stripe-signatur: afvist"}
# 23/12 (løfte 18 FEJLET 10.11, Mails-tråden): mail-spor svarer bevidst 200 med en 1×1-GIF på GET uden underskrift — mailprogrammer henter pixel
# uden login, og intet læses eller skrives (v2 22/12). Det godtages KUN, når svaret er præcis den lille GIF, og et anonymt POST bagefter afvises med 401.
PIXEL = {"mail-spor"}
def _er_pixel(body): return body.startswith("GIF89a") and len(body) <= 60

def funktioner(repo):
    s = open(os.path.join(repo, "index.html"), encoding="utf-8").read()
    fund = set(re.findall(r'functions/v1/([a-z0-9-]+)', s)) | {"stripe-koeb"}
    # R5 (sikkerhedsplanen del 1, 9/12): også sb.functions.invoke("…") og hver mappe i supabase/functions — før blev syv funktioner, appen kalder, aldrig prøvet.
    # Sikkert at spørge med GET: hver funktion i supabase/functions afviser alt andet end POST (405), før den gør noget (læst 9/12).
    fund |= set(re.findall(r"""functions\.invoke\(\s*["']([a-z0-9-]+)""", s))
    fm = os.path.join(repo, "supabase", "functions")
    if os.path.isdir(fm): fund |= {n for n in os.listdir(fm) if re.fullmatch(r"[a-z0-9][a-z0-9-]*", n) and os.path.isdir(os.path.join(fm, n))}
    # 9/11: kalender-feedet er endnu ikke bygget som funktion, og knappen er skjult for kunder, så længe APP_KALENDER_TOKEN er tom (index.html: »if (window.APP_KALENDER_TOKEN || DEPLOY === dev)«).
    # Er nøglen tom, kan ingen kunde nå funktionen — så er 404 korrekt. Sættes nøglen, kræves funktionen igen.
    if re.search(r'window\.APP_KALENDER_TOKEN *= *""', s): fund.discard("app-kalender-feed")
    return sorted(fund)

def hent(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Energida sikkerhedschefen"})
    try:
        with urllib.request.urlopen(req, timeout=15) as r: return r.status, r.read(400).decode("utf-8", "replace")
    except urllib.error.HTTPError as e: return e.code, e.read(400).decode("utf-8", "replace")

def _post(url, noegle):
    from .tjek_funktioner_post import post   # samme sikre kald som K3: offentlig nøgle, ulæseligt indhold »{« (læst i hver funktion 9/12: kan hverken sende, skrive eller koste)
    return post(url, noegle)

def tjek_funktioner(repo, hent=hent, post=_post):
    s = open(os.path.join(repo, "index.html"), encoding="utf-8").read()
    m = re.search(r'SUPABASE_URL *= *"([^"]+)"', s)
    if not m: return Resultat(18, "Edge Functions uden login", IKKE_TESTET, "SUPABASE_URL ikke fundet")
    # R5: kun 401/403 er »lukket«. 2xx er FEJLET (som før). 404, 405, 429, 5xx og alt andet beviser ikke adgangen og er IKKE TESTET.
    # 405 = funktionen afviser GET. Så spørges den med samme sikre POST som K3 (12/12, sikkerhedsrapporten 10.04: »stripe-koeb, mail-afmeld og
    # nyhedsbrev-tilmeld svarede 405, adgangen er ikke bevist«). Kun 401/403 — eller en åben funktions kendte svar (K3's AABNE) — beviser adgangen.
    from .tjek_funktioner_post import AABNE as AABNE_POST
    k = re.search(r'SUPABASE_ANON_KEY *= *"([^"]+)"', s); noegle = k.group(1) if k else ""
    svar, aabne_fejl, ikke = [], [], []
    for f in funktioner(repo):
        try: st, body = hent(f"{m.group(1)}/functions/v1/{f}")
        except Exception as e: ikke.append(f"{f} kunne ikke nås ({type(e).__name__})"); continue
        svar.append(f"{f} {st}")
        if 200 <= st < 300 and f in PIXEL and _er_pixel(body):
            try: pst, _ = post(f"{m.group(1)}/functions/v1/{f}", noegle)
            except Exception as e: ikke.append(f"{f} gav pixel, og POST kunne ikke nås ({type(e).__name__})"); continue
            svar[-1] = f"{f} pixel→POST {pst}"
            if 200 <= pst < 300: aabne_fejl.append(f"{f} svarede {pst} på et anonymt POST"); continue
            if pst != 401: ikke.append(f"{f} gav pixel og {pst} på POST, adgangen er ikke bevist")
            continue
        if 200 <= st < 300:
            if f not in AABNE or len(body.strip()) > 40: aabne_fejl.append(f"{f} svarede {st} uden login")
            continue
        if st == 405:
            try: pst, pbody = post(f"{m.group(1)}/functions/v1/{f}", noegle)
            except Exception as e: ikke.append(f"{f} svarede 405, og POST kunne ikke nås ({type(e).__name__})"); continue
            svar[-1] = f"{f} 405→POST {pst}"
            if 200 <= pst < 300: aabne_fejl.append(f"{f} svarede {pst} på et anonymt POST"); continue
            if pst in (401, 403) or (f in AABNE_POST and pst in AABNE_POST[f][0]): continue
            ikke.append(f"{f} svarede 405 og {pst} på POST, adgangen er ikke bevist"); continue
        if st not in (401, 403): ikke.append(f"{f} svarede {st}, adgangen er ikke bevist")
    if aabne_fejl: return Resultat(18, "Edge Functions uden login", FEJLET, " · ".join(aabne_fejl))
    if ikke: return Resultat(18, "Edge Functions uden login", IKKE_TESTET, " · ".join(ikke))
    return Resultat(18, "Edge Functions uden login", BESTAAET, " · ".join(svar))

def tjek_funktioner_findes(repo, hent=hent):
    """De Edge Functions, appen kalder, skal findes på serveren (404 = funktionen er ikke udrullet, og funktionen i appen virker ikke)."""
    s = open(os.path.join(repo, "index.html"), encoding="utf-8").read()
    m = re.search(r'SUPABASE_URL *= *"([^"]+)"', s)
    if not m: return Resultat(8, "Funktionerne appen kalder findes", IKKE_TESTET, "SUPABASE_URL ikke fundet")
    mangler = []
    for f in funktioner(repo):
        try: st, _ = hent(f"{m.group(1)}/functions/v1/{f}")
        except Exception: return Resultat(8, "Funktionerne appen kalder findes", IKKE_TESTET, "serveren kunne ikke nås")
        if st == 404: mangler.append(f)
    if mangler: return Resultat(8, "Funktionerne appen kalder findes", FEJLET, "svarer 404 (ikke udrullet?): " + ", ".join(mangler))
    return Resultat(8, "Funktionerne appen kalder findes", BESTAAET)
