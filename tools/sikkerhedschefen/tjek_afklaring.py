"""LØFTE 18 · IDAS FIRE BETINGELSER FOR DE TO OFFENTLIGE AFKLARINGSFUNKTIONER (Ida 19/12 via Le Chef: »Ja, begge funktioner må være offentligt
tilgængelige, forudsat at I verificerer, at booking kræver en gennemført og godkendt Stripe-betaling, at hver betaling kun kan bruges én gang,
og at Meta-signalet kræver samtykke og har en begrænsning på antallet af kald. Behold funktionerne i sikkerhedstjekket …«).
B1–B4 køres på repoets kilder (= serverens udgave, se tjek_udrulning) med prove_afklaring.mjs: falsk Stripe, database og Meta, intet net, intet skrives.
B3 læser også landingssiden energida.dk (kun GET): samtykkefeltet er tomt fra start, og samtykket gemmes først, når kunden selv krydser af.
Fjerner en ændring en af betingelserne, FEJLER den betingelse."""
import json, os, re, subprocess, urllib.request
from .resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET

NAVNE = {"B1": "Afklaring-booking godtager kun en betaling, funktionen selv har hentet fra Stripe: gennemført, betalt, 3.495 kr., ikke refunderet",
         "B2": "Afklaring-booking: hver betaling giver kun ét bookinglink (unik nøgle, uden kapløb)",
         "B3": "Meta-signalet kræver kundens samtykke — på landingssiden, i afklaring-signal og i stripe-koeb",
         "B4": "Afklaring-signal og afklaring-booking har et loft på antal kald"}

def koer_prove(repo):
    p = subprocess.run(["node", os.path.join(os.path.dirname(__file__), "prove_afklaring.mjs"), repo], capture_output=True, text=True, timeout=120)
    return json.loads(p.stdout.strip().splitlines()[-1])

def hent_side(url="https://energida.dk/"):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Energida sikkerhedschef)"}), timeout=20) as r:
        return r.read().decode("utf-8", "ignore")

def landingssiden(html):
    """Fejl i samtykket på energida.dk (tom liste = i orden)."""
    m = re.search(r'<script id="eg-meta-afklaring-v1">(.*?)</script>', html, re.S)
    if not m: return [] if "afklaring-signal" not in html else ["siden kalder afklaring-signal uden for samtykke-scriptet eg-meta-afklaring-v1"]
    s, f = m.group(1), []
    if 'type="checkbox"' not in s or "input.checked=false" not in s: f.append("samtykkefeltet er ikke et tomt afkrydsningsfelt fra start")
    i, j = s.find("if(!input.checked)return"), s.find("op:'create'")
    if i < 0 or j < 0 or i > j: f.append("samtykket gemmes, uden at kunden har krydset af")
    if "op:'revoke'" not in s or "#cookie_action_close_header_reject" not in s: f.append("fravalg (fjernet kryds eller afvist cookie-banner) trækker ikke samtykket tilbage")
    return f

def koer(repo, prove=koer_prove, side=hent_side):
    try: d = prove(repo)
    except Exception as e: return [Resultat(18, NAVNE[k], IKKE_TESTET, f"prøven kunne ikke køre ({type(e).__name__})") for k in NAVNE]
    try: d["B3"] = list(d.get("B3", [])) + ["energida.dk: " + x for x in landingssiden(side())]
    except Exception as e: d.setdefault("_ikke", []).append(f"energida.dk kunne ikke læses ({type(e).__name__})")
    ud = []
    for k, navn in NAVNE.items():
        fejl = d.get(k, [])
        if fejl: ud.append(Resultat(18, navn, FEJLET, " · ".join(fejl)[:600] + (" — loftet er bygget slukket (grenen fejl-signalloft) og venter på, at Codex/Ida lægger det op" if k == "B4" else "")))
        elif k == "B3" and d.get("_ikke"): ud.append(Resultat(18, navn, IKKE_TESTET, " · ".join(d["_ikke"])))
        else: ud.append(Resultat(18, navn, BESTAAET))
    return ud
