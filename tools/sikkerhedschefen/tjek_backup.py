"""SIKKERHEDSCHEFEN · LØFTE 25 · Der findes en NY sikkerhedskopi af databasen (MÅLT 11/10: 0 kopier, PITR fra).
Læser kun metadata via Supabase Management API med Idas CLI-login (~/.supabase/access-token). Rører aldrig data.
R9 (sikkerhedsplanen del 1, Idas klik 9/12): den nyeste færdige kopi må højst være 26 timer gammel — før gav én kopi fra i sommer BESTÅET.
Datofeltet hedder inserted_at (UTC), aflæst i Supabases svar 9/12: 8 kopier, én pr. nat kl. ca. 01.39 UTC, status COMPLETED."""
import os, sys, json, datetime, urllib.request
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
REF = "eikcvvppuphnananxcvp"
MAKS_TIMER = 26   # at hæve tallet er at lempe en prøve og kræver Idas klik
TF = os.path.expanduser("~/.supabase/access-token")

def hent():
    q = urllib.request.Request(f"https://api.supabase.com/v1/projects/{REF}/database/backups", headers={"Authorization": "Bearer " + open(TF).read().strip()})
    return json.loads(urllib.request.urlopen(q, timeout=30).read())

def alder_tekst(t):
    return f"{int(t // 24)} dage gammel" if t >= 48 else f"{int(t)} timer gammel"

def koer(hent=None, nu=None):
    navn = "Der findes en ny sikkerhedskopi af databasen"
    if hent is None:
        if not os.path.exists(TF): return [Resultat(25, navn, IKKE_TESTET, "intet Supabase-login på maskinen")]
        hent = globals()["hent"]
    try: d = hent()
    except Exception as e: return [Resultat(25, navn, IKKE_TESTET, "kunne ikke læses: " + str(e)[:100])]
    nu = nu or datetime.datetime.now(datetime.timezone.utc)
    kopier = d.get("backups") or []; pitr = bool(d.get("pitr_enabled"))
    if pitr: return [Resultat(25, navn, BESTAAET, f"{len(kopier)} kopier · PITR til")]
    if not kopier: return [Resultat(25, navn, FEJLET, f"0 kopier og PITR fra — kundernes data kan ikke hentes tilbage (region {d.get('region','?')})")]
    tider = []
    for k in kopier:
        if str(k.get("status", "COMPLETED")).upper() != "COMPLETED": continue
        try: tider.append(datetime.datetime.strptime(str(k["inserted_at"])[:19], "%Y-%m-%dT%H:%M:%S").replace(tzinfo=datetime.timezone.utc))
        except Exception: pass
    if not tider: return [Resultat(25, navn, IKKE_TESTET, f"{len(kopier)} kopier, men ingen færdig kopi med en dato, der kan læses (inserted_at) — alderen er ikke målt")]
    timer = (nu - max(tider)).total_seconds() / 3600
    tekst = f"{len(kopier)} kopier · nyeste {max(tider):%d/%m kl. %H.%M} UTC ({alder_tekst(timer)}) · PITR fra"
    if timer > MAKS_TIMER: return [Resultat(25, navn, FEJLET, f"nyeste kopi er {alder_tekst(timer)} (grænse {MAKS_TIMER} timer) · {len(kopier)} kopier · PITR fra")]
    return [Resultat(25, navn, BESTAAET, tekst)]

if __name__ == "__main__":
    for r in koer(): print(f"{r.tilstand:<11} · {r.loefte:>2} · {r.navn}" + (f" · {r.detalje}" if r.detalje else ""))
