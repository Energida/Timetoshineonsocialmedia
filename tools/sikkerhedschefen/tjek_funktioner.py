"""LØFTE 18 — Edge Functions efter funktion. Hver funktion spørges med GET uden login og uden indhold (gør intet).
En funktion for indloggede skal svare 401/403. En åben funktion (kalender-feed, betalings-webhook) må ikke svare 2xx
med data uden gyldig nøgle/signatur. Kun GET, ingen login, intet skrives."""
import os, re, urllib.request, urllib.error
from .resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
# Funktioner, der bevidst ikke kræver login, og hvad de skal gøre uden gyldig nøgle/signatur:
AABNE = {"app-kalender-feed": "uden gyldigt feed-token: ingen kalender", "stripe-koeb": "uden Stripe-signatur: afvist"}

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

def tjek_funktioner(repo, hent=hent):
    s = open(os.path.join(repo, "index.html"), encoding="utf-8").read()
    m = re.search(r'SUPABASE_URL *= *"([^"]+)"', s)
    if not m: return Resultat(18, "Edge Functions uden login", IKKE_TESTET, "SUPABASE_URL ikke fundet")
    # R5: kun 401/403 er »lukket«. 2xx er FEJLET (som før). 404, 405, 429, 5xx og alt andet beviser ikke adgangen og er IKKE TESTET.
    # 405 = funktionen afviser GET; om den afviser et POST uden login/signatur, prøves først i del II (K3).
    svar, aabne_fejl, ikke = [], [], []
    for f in funktioner(repo):
        try: st, body = hent(f"{m.group(1)}/functions/v1/{f}")
        except Exception as e: ikke.append(f"{f} kunne ikke nås ({type(e).__name__})"); continue
        svar.append(f"{f} {st}")
        if 200 <= st < 300:
            if f not in AABNE or len(body.strip()) > 40: aabne_fejl.append(f"{f} svarede {st} uden login")
            continue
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
