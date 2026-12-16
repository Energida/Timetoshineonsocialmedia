"""SIKKERHEDSCHEFEN · LØFTE 38 · TALLENE PÅ HJEM PASSER MED DET PLANLAGTE (fejlkataloget B36). Kør: python3 tools/sikkerhedschefen/tjek_hjemtal.py [repo]"""
import os, sys, json, time, socket, shutil, subprocess, tempfile, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
from sikkerhedschefen.lag2 import chromium, fortolk, REPO
HER = os.path.dirname(os.path.abspath(__file__))
import datetime
def _d(n): return (datetime.date.today() + datetime.timedelta(days=n)).isoformat()
def SAA():
    # FRØET RAMMER ALDRIG I DAG (fund 38, morgentjekket 15/12 og 16/12: »rækker før 4, efter 4«): datoerne var mandag–fredag i denne uge, så mandag, tirsdag, onsdag og fredag
    # stod et af frøets opslag på dagen (med rette — »en idé med dato står på dagen«, Idas klik 6/10), og prøvens krav om præcis 3 → 4 rækker faldt. Nu regnes datoerne fra i dag + 10
    # (og ét 10 dage tilbage), så de aldrig er i dag, uanset ugedag. Frøets id'er er hs1–hs5, så prøvens egne opslag (ht1–ht5 i hjemtal-driver.js) aldrig deler id med frøet.
    K = "HINGES2026"; nu = datetime.datetime.now().isoformat(); idag = datetime.date.today()
    dag = lambda n: (idag + datetime.timedelta(days=10 + n)).isoformat()
    ide = lambda i, status, dato: {"id": f"hs{i}", "kode": K, "titel": f"Opslag {i}", "status": status, "soejle": "Produkt", "type": "Reel", "dato": dato, "brief": {}, "created_at": nu}
    return {"content_ideer": [ide(1, "Planlagt", dag(1)), ide(2, "Planlagt", dag(4)), ide(3, "Postet", dag(0)), ide(4, "Idé", dag(2)), ide(5, "Planlagt", dag(-20))]}

def koer(repo=REPO):
    c = chromium()
    if not c: return [Resultat(38, "Forsiden passer med det planlagte", IKKE_TESTET, "Chromium findes ikke")]
    sele = tempfile.mkdtemp(prefix="sc-ht-")
    subprocess.run(["python3", os.path.join(repo, "tools/designlaas/byg-sele.py"), sele], capture_output=True)
    shutil.copy(os.path.join(HER, "lag2", "husk-stub.js"), os.path.join(sele, "sb-stub.js"))
    db = SAA()
    open(os.path.join(sele, "sele-db.json"), "w").write(json.dumps({"ls": {"SELE_DB": json.dumps(db)}}))
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    srv = subprocess.Popen(["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=sele, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    kode = urllib.parse.quote(open(os.path.join(HER, "lag2", "hjemtal-driver.js"), encoding="utf-8").read())
    fil = urllib.parse.quote("index-sele.html?selekode=HINGES2026", safe="")
    url = f"http://127.0.0.1:{port}/sele.html?vis=kunde&fil={fil}&bred=1440&hoej=900&kode={kode}"
    try:
        p = subprocess.run([c, "--headless=new", "--disable-gpu", "--no-sandbox", "--window-size=1440,900", "--virtual-time-budget=45000", "--hide-scrollbars",
                            "--enable-logging=stderr", "--v=0", "--screenshot=" + os.path.join(sele, "x.png"), url], capture_output=True, text=True, timeout=180)
        d = fortolk(p.stderr)
    except subprocess.TimeoutExpired:
        d = None
    finally:
        srv.terminate(); shutil.rmtree(sele, ignore_errors=True)
    if not d: return [Resultat(38, "Forsiden passer med det planlagte", IKKE_TESTET, "ingen måling fra browseren")]
    ud = [Resultat(38, t["navn"], BESTAAET if t["ok"] else FEJLET, "" if t["ok"] else t["detalje"]) for t in d.get("tjek", [])]
    if d.get("fejl"): ud.append(Resultat(38, "Hjem-tal-scenariet", FEJLET, "scriptfejl: " + d["fejl"]))
    return ud or [Resultat(38, "Forsiden passer med det planlagte", IKKE_TESTET, "intet målt")]

if __name__ == "__main__":
    repo = sys.argv[1] if len(sys.argv) > 1 else REPO
    for r in koer(repo): print(f"{r.tilstand:<11} · {r.loefte:>2} · {r.navn}" + (f" · {r.detalje}" if r.detalje else ""))
