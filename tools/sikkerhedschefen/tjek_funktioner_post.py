"""K3 (del II, Ida 9/12 »Byg del 2 nu«) · LØFTE 18 — hver Edge Function kaldes med POST som anonym med appens offentlige nøgle.
Indholdet er med vilje ugyldigt (»{«): en funktion med adgangskontrol svarer 401/403, før den læser indholdet;
en funktion uden kontrol løber ind i indholdet og svarer 400/500 — uden at sende mail eller kalde AI, for indholdet kan ikke læses.
Læst i hver funktions kode 9/12, før første kald: intet kald herfra kan sende, skrive eller koste penge.
Som A, B og administrator: kræver login som testkunderne; adgangskoderne rører tråden aldrig (venter på Idas fil)."""
import json, os, re, urllib.request, urllib.error
from .resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
from .tjek_funktioner import funktioner

# Bevidst åbne funktioner, og hvad de må svare på et ugyldigt anonymt kald (deres egen kontrol er en underskrift eller en gyldig kode).
AABNE = {
    "nyhedsbrev-tilmeld": ({400}, "tilmeldingsfeltet på energida.dk — bekræftelse pr. mail med underskrift"),
    "signup-med-kode": ({400}, "kunden opretter sig selv — kræver en aktiv kode"),
    "mail-afmeld": ({401}, "afmeldingslinket — kræver underskrift"),
    "stripe-koeb": ({401}, "Stripes besked — kræver Stripe-underskrift"),
    "mailchimp-webhook": ({401}, "Mailchimps besked — kræver token"),
    # 19/12 (Le Chef, løfte 18): Codex' to afklaringsfunktioner fra 18/12 er bevidst offentlige — et anonymt POST skal afvises med 403.
    "afklaring-booking": ({403}, "Stripes tilbagesendelse efter betaling — kun GET med en betalt live-session"),
    "afklaring-signal": ({403}, "samtykket fra landingssiden (som en pixel) — kun Origin energida.dk, formatet tjekkes"),
    # 22/12 (løfte 18, Mails-tråden): sporingspixel og klik i mails fra mail-outlook — et anonymt POST afvises med 401, før noget læses.
    "mail-spor": ({401}, "pixel og klik i mails — kræver underskrift for præcis den modtagerrække"),
}
REF = "eikcvvppuphnananxcvp"

def udrullede():
    """Funktionerne, der faktisk ligger på serveren (Management API, Idas login-fil — aldrig CLI). Tom, hvis filen mangler."""
    sti = os.path.expanduser("~/.supabase/access-token")
    if not os.path.exists(sti): return set()
    t = open(sti).read().strip()
    req = urllib.request.Request(f"https://api.supabase.com/v1/projects/{REF}/functions", headers={"Authorization": "Bearer " + t, "User-Agent": "Energida sikkerhedschefen"})
    with urllib.request.urlopen(req, timeout=30) as r: return {f["slug"] for f in json.load(r)}

def post(url, noegle):
    req = urllib.request.Request(url, data=b"{", method="POST", headers={"Content-Type": "application/json", "apikey": noegle, "Authorization": "Bearer " + noegle, "User-Agent": "Energida sikkerhedschefen"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r: return r.status, r.read(300).decode("utf-8", "replace")
    except urllib.error.HTTPError as e: return e.code, e.read(300).decode("utf-8", "replace")

def koer(repo, post=post, udrullede=udrullede):
    s = open(os.path.join(repo, "index.html"), encoding="utf-8").read()
    u = re.search(r'SUPABASE_URL *= *"([^"]+)"', s); k = re.search(r'SUPABASE_ANON_KEY *= *"([^"]+)"', s)
    navn = "Serverfunktionerne afviser et anonymt POST, før de gør noget (offentlig nøgle, ugyldigt indhold)"
    if not u or not k: return [Resultat(18, navn, IKKE_TESTET, "adresse eller offentlig nøgle ikke fundet i index.html")]
    try: paa_server = udrullede()
    except Exception as e: paa_server = set(); ekstra = f"listen fra serveren kunne ikke hentes ({type(e).__name__})"
    else: ekstra = ""
    alle = sorted(set(funktioner(repo)) | paa_server)
    fund, ikke, ok = [], [], []
    for f in alle:
        try: st, body = post(f"{u.group(1)}/functions/v1/{f}", k.group(1))
        except Exception as e: ikke.append(f"{f} kunne ikke nås ({type(e).__name__})"); continue
        if f in AABNE:
            if st in AABNE[f][0]: ok.append(f"{f} {st}")
            elif 200 <= st < 300: fund.append(f"{f} (åben) svarede {st} på et ugyldigt kald")
            else: ikke.append(f"{f} (åben) svarede {st}")
        elif st in (401, 403): ok.append(f"{f} {st}")
        elif st == 404: ikke.append(f"{f} 404 (ikke udrullet)")
        elif st == 503 and "ikke-klar" in body: ikke.append(f"{f} 503 ikke-klar (hemmeligheden mangler, så intet kører)")
        else: fund.append(f"{f} svarede {st} uden login — kom forbi adgangskontrollen ({body.strip()[:60]})")
    ud = []
    if fund: ud.append(Resultat(18, navn, FEJLET, " · ".join(fund)[:600]))
    elif ikke or ekstra: ud.append(Resultat(18, navn, IKKE_TESTET, " · ".join(ikke + ([ekstra] if ekstra else []))[:600]))
    else: ud.append(Resultat(18, navn, BESTAAET, f"{len(ok)} funktioner afviste"))
    from .tjek_funktioner_rolle import koer as som_kunder   # A og B med Idas adgangskodefil (9/12); administrator: ikke testet endnu
    ud.extend(som_kunder(repo))
    return ud

# ===== SPÆRREN I KILDEN (9/12, fejlen »ai-kollega og ide-quiz kører uden login«; Idas klik »Ja, luk dem«) =====
def app_kalder_med_offentlig_noegle(html):
    """Kald i appen til en lukket funktion, hvor Authorization er appens offentlige nøgle (den er ikke et login)."""
    L = html.split("\n"); ud = []
    for i, l in enumerate(L):
        for f in re.findall(r"functions/v1/([a-z0-9-]+)", l):
            if f in AABNE: continue
            if re.search(r"""Authorization["']?\s*:\s*["']Bearer ["']\s*\+\s*window\.SUPABASE_ANON_KEY""", " ".join(L[i:i + 4])): ud.append(f"{f} (linje {i + 1})")
    return ud

def funktioner_uden_vagt(mappe):
    """Funktioner i supabase/functions, der læser indholdet, før de har set på kalderen (Authorization eller urets nøgle)."""
    ud = []
    if not os.path.isdir(mappe): return ud
    for f in sorted(os.listdir(mappe)):
        p = os.path.join(mappe, f, "index.ts")
        if f in AABNE or not os.path.exists(p): continue
        s = open(p, encoding="utf-8").read(); s = s[max(0, s.find("Deno.serve")):]
        krop = min([x for x in (s.find("req.json()"), s.find("req.text()"), s.find("req.formData()")) if x >= 0] or [10 ** 9])
        vagt = min([x for x in (s.find('headers.get("Authorization")'), s.find('headers.get("x-ur-noegle")'), s.find("headers.get('x-ur-noegle')")) if x >= 0] or [10 ** 9])   # 22/12: profil-mail skriver med enkelte anførselstegn
        if not vagt < krop: ud.append(f)
    return ud

def kilde(repo):
    navn = "Kilden: ingen funktion læser indholdet før adgangen, og appen kalder ingen lukket funktion med den offentlige nøgle"
    a = app_kalder_med_offentlig_noegle(open(os.path.join(repo, "index.html"), encoding="utf-8").read())
    b = funktioner_uden_vagt(os.path.join(repo, "supabase", "functions"))
    if a or b: return Resultat(18, navn, FEJLET, " · ".join((["appen sender den offentlige nøgle til: " + ", ".join(a)] if a else []) + (["læser indholdet før adgangen: " + ", ".join(b)] if b else [])))
    return Resultat(18, navn, BESTAAET)

if __name__ == "__main__":
    import sys
    rod = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    for r in koer(rod): print(f"{r.tilstand:<11} · {r.loefte:>2} · {r.navn}" + (f" · {r.detalje}" if r.detalje else ""))
