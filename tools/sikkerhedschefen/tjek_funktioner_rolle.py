"""K3 (del II) · LØFTE 18 — serverfunktionerne som testkunde A og B (Ida 9/12: adgangskodefilen ~/.energida-testlogins, lavet af Ida selv).
Tjekket logger ind som A (kontakt+a@energida.dk) og B (kontakt+b@energida.dk) med koderne fra filen — de printes, gemmes og logges aldrig —
og sender et POST med ugyldigt indhold (»{«) til hver funktion med kundens eget login. Indholdet kan ikke læses, så intet kald kan sende, skrive
eller koste penge (læst i koden 9/12).
Dom: hver funktion, der kun er for administratorer, SKAL afvise A og B med 401/403. Svarer den noget andet, er en kunde kommet forbi
administratorkontrollen = FEJLET. De øvrige funktioner skrives kun ned (kunder må gerne bruge dem).
Mangler filen, eller kan A eller B ikke logge ind: IKKE TESTET med grunden."""
import json, os, re, urllib.request, urllib.error
try:
    from .resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
except ImportError:  # køres som script
    import collections
    Resultat = collections.namedtuple("Resultat", "loefte navn tilstand detalje"); Resultat.__new__.__defaults__ = ("",)
    BESTAAET, FEJLET, IKKE_TESTET = "BESTÅET", "FEJLET", "IKKE TESTET"

# Læst i koden 9/12 (repoet + kopierne fra serveren): disse kræver administrator (er_admin / erAdmin før arbejdet).
KUN_ADMIN = ["brevo-tal", "ga4-tal", "kunde-admin", "kunde-slet", "mail-send", "mail-udsend", "mail-ur", "mailchimp-tal", "opret-workout-bruger", "push-send"]
KUNDER = {"A": "kontakt+a@energida.dk", "B": "kontakt+b@energida.dk"}
FIL = os.path.expanduser("~/.energida-testlogins")

def _http(url, data, headers):
    req = urllib.request.Request(url, data=data, method="POST", headers=dict(headers, **{"User-Agent": "Energida sikkerhedschefen"}))
    try:
        with urllib.request.urlopen(req, timeout=20) as r: return r.status, r.read(300).decode("utf-8", "replace")
    except urllib.error.HTTPError as e: return e.code, e.read(300).decode("utf-8", "replace")

def _login_fuld(url, noegle, mail, kode):
    req = urllib.request.Request(url + "/auth/v1/token?grant_type=password", data=json.dumps({"email": mail, "password": kode}).encode(), method="POST",
                                 headers={"apikey": noegle, "Content-Type": "application/json", "User-Agent": "Energida sikkerhedschefen"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r: return json.load(r).get("access_token")
    except Exception: return None

def koer(repo, fil=FIL):
    navn = "Serverfunktionerne som testkunde A og B: kun-administrator-funktioner afviser kunder"
    s = open(os.path.join(repo, "index.html"), encoding="utf-8").read()
    u = re.search(r'SUPABASE_URL *= *"([^"]+)"', s); k = re.search(r'SUPABASE_ANON_KEY *= *"([^"]+)"', s)
    if not u or not k: return [Resultat(18, navn, IKKE_TESTET, "adresse eller offentlig nøgle ikke fundet i index.html")]
    if not os.path.exists(fil): return [Resultat(18, navn, IKKE_TESTET, "adgangskodefilen ~/.energida-testlogins findes ikke")]
    koder = dict(l.split("=", 1) for l in open(fil).read().splitlines() if "=" in l)
    url, noegle = u.group(1), k.group(1)
    fund, ok, ikke, oplys = [], [], [], []
    for hvem, mail in KUNDER.items():
        token = _login_fuld(url, noegle, mail, koder.get(hvem, "")) if koder.get(hvem) else None
        if not token: ikke.append(f"{hvem} kunne ikke logge ind"); continue
        for f in KUN_ADMIN:
            try: st, body = _http(f"{url}/functions/v1/{f}", b"{", {"Content-Type": "application/json", "apikey": noegle, "Authorization": "Bearer " + token})
            except Exception as e: ikke.append(f"{hvem}→{f} kunne ikke nås ({type(e).__name__})"); continue
            if st in (401, 403): ok.append(f"{hvem}→{f} {st}")
            elif st == 404: ikke.append(f"{hvem}→{f} 404 (ikke udrullet)")
            else: fund.append(f"{hvem}→{f} svarede {st} — en kunde kom forbi administratorkontrollen ({body.strip()[:50]})")
    if fund: return [Resultat(18, navn, FEJLET, " · ".join(fund)[:700])]
    if ikke: return [Resultat(18, navn, IKKE_TESTET, " · ".join(ikke)[:700])]
    return [Resultat(18, navn, BESTAAET, f"{len(ok)} kald afvist ({len(KUN_ADMIN)} funktioner × A og B)")]

if __name__ == "__main__":
    import sys
    rod = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    for r in koer(rod): print(f"{r.tilstand:<11} · {r.loefte:>2} · {r.navn}" + (f" · {r.detalje}" if r.detalje else ""))
