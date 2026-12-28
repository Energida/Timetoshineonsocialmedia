"""PORTVAGT · spærre (PORTSAMMENSTØD, Le Chef 28/12: »læser en måling en anden målings svar, kan en prøve blive falsk grøn på et andet træ«).
To målinger i rigtig tid (lag2/realtid.mjs) startes side om side, og begge tvinges til at trække det samme »tilfældige« tal (Math.random låst),
så de før rettelsen valgte samme debug-port. Side A svarer »@@{"hvem":"A-<nøgle>"}@@« efter 9 sek., side B svarer »@@{"hvem":"B-<nøgle>"}@@« efter 3 sek.
Kræver: hver måling skriver netop sin EGEN sides svar — aldrig den andens, aldrig intet. Samme krav for nedbruddets rute.mjs er ikke med her (den skriver til en fil).
Prøven tjekker sig selv: de to sider har forskellige svar, og nøglen er ny i hver kørsel.
Kør: python3 tools/sikkerhedschefen/tjek_portvagt.py [repo]"""
import os, sys, json, time, subprocess, tempfile, shutil, urllib.parse, uuid
REPO = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(REPO, "tools"))
from sikkerhedschefen.lag2 import chromium
RT = os.path.join(REPO, "tools", "sikkerhedschefen", "lag2", "realtid.mjs")
LAAS = "data:text/javascript," + urllib.parse.quote("Math.random = () => 0.5;")   # begge målinger trækker samme tal

def side(hvem, ms):
    return "data:text/html," + urllib.parse.quote("<!doctype html><title>" + hvem + "</title><script>setTimeout(function(){console.log('@@' + JSON.stringify({hvem:'" + hvem + "'}) + '@@');}, " + str(ms) + ");</script>")

fejl, n = [], 0
def tjek(ok, t):
    global n; n += 1
    if not ok: fejl.append(t)

c = chromium()
if not c:
    print("SELE PORTVAGT FEJL: Chromium findes ikke"); sys.exit(0)
noegle = uuid.uuid4().hex[:8]
A, B = "A-" + noegle, "B-" + noegle
tjek(A != B, "selvtjek: de to sider har samme svar")
mappe = tempfile.mkdtemp(prefix="portvagt-", dir=os.path.expanduser("~/Energida-byg-logs") if os.path.isdir(os.path.expanduser("~/Energida-byg-logs")) else None)
try:
    pa = subprocess.Popen(["node", "--import", LAAS, RT, c, side(A, 9000), "390", "844", "30"], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, cwd=mappe)
    time.sleep(2.5)   # A's Chrome er oppe og lytter, når B starter
    pb = subprocess.Popen(["node", "--import", LAAS, RT, c, side(B, 3000), "390", "844", "30"], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, cwd=mappe)
    ua, _ = pa.communicate(timeout=90); ub, _ = pb.communicate(timeout=90)
finally:
    for p in ("pa", "pb"):
        try: globals()[p].kill()
        except Exception: pass
    shutil.rmtree(mappe, ignore_errors=True)

def svar(ud):
    for l in (ud or "").splitlines():
        if l.startswith("@@") and l.endswith("@@"):
            try: return json.loads(l[2:-2]).get("hvem")
            except Exception: return "ulæseligt"
    return None
sa, sb = svar(ua), svar(ub)
tjek(sa == A, "måling A fik " + ("den anden målings svar (" + str(sa) + ")" if sa == B else ("intet svar · " + " / ".join((ua or "").strip().splitlines()[-2:])[:160] if sa is None else repr(sa))))
tjek(sb == B, "måling B fik " + ("den anden målings svar (" + str(sb) + ")" if sb == A else ("intet svar · " + " / ".join((ub or "").strip().splitlines()[-2:])[:160] if sb is None else repr(sb))))
# 2 · den fælles tolkning (resultat.fra_tjek, brugt af lag2.py og 18 tjek_*.py): et tjek uden »ok« eller »navn« er en »ingen måling«-FEJL, et rigtigt tolkes som før
try:
    from sikkerhedschefen.resultat import fra_tjek
    u = fra_tjek({"tjek": [{"loefte": 15, "navn": "x", "tilstand": "ikke"}, {"ok": True}]}, 29, lambda t: t["navn"])
    tjek(len(u) == 2 and all(r.tilstand == "FEJLET" and "ingen måling" in r.detalje for r in u), "2 · et ufuldstændigt tjek blev ikke en »ingen måling«-FEJL: " + str([(r.tilstand, r.detalje[:40]) for r in u]))
    u = fra_tjek({"tjek": [{"navn": "a", "ok": True, "detalje": ""}, {"navn": "b", "ok": False, "detalje": "hak", "loefte": 7}]}, None, lambda t: "%s px · %s" % (390, t["navn"]))
    tjek([(r.loefte, r.navn, r.tilstand, r.detalje) for r in u] == [(0, "390 px · a", "BESTÅET", ""), (7, "390 px · b", "FEJLET", "hak")], "2 · et rigtigt svar blev tolket anderledes: " + str(u))
except Exception as e:
    tjek(False, "2 · den fælles tolkning findes ikke eller styrter: " + type(e).__name__ + ": " + str(e)[:120])
print(("SELE PORTVAGT FEJL: " + " ## ".join(fejl)) if fejl else "SELE PORTVAGT OK %d tjek: to samtidige målinger i rigtig tid får hver sit eget svar, også når de trækker samme tal, og et ufuldstændigt tjek er »ingen måling«" % n)
