"""SIKKERHEDSCHEFEN · LØFTE 38 · FORSIDENS FREMDRIFT = KUNDENS RIGTIGE FREMDRIFT (fejltråden 15/12 for Le Chef — Ida: »Den synkroniserer ikke!! Hvorfor har sikkerhedschefen ikke fanget det!!!«).
Heidi (Wunderwear) via »Se som kunde« på 3712: forsiden sagde Lektion 0.1, 1 af 22, 0 af 8 — Kapløbet sagde 1.2. probe-fremsynk.js lægger kundens rækker i en huskende stub (intet skrives i basen)
og kræver, at forsidens gennemførte lektioner og afkrydsede opgaver er præcis dem, Kapløbet tæller på koden — som Ida, der ser som kunden, og som kunden selv. Faldt på 3712, består med rettelsen.
Kør: python3 tools/sikkerhedschefen/tjek_fremsynk.py [repo]"""
import os, sys, time, socket, shutil, subprocess, tempfile, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
from sikkerhedschefen.lag2 import chromium, REPO
NAVN = "Forsidens fremdrift = Kapløbets (som kunden og »Se som kunde«)"

def koer(repo=REPO):
    c = chromium()
    if not c: return [Resultat(38, NAVN, IKKE_TESTET, "Chromium findes ikke")]
    sele = tempfile.mkdtemp(prefix="sc-fs-"); srv = None; ud = []
    try:
        subprocess.run(["python3", os.path.join(repo, "tools/designlaas/byg-sele.py"), sele], capture_output=True)
        s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
        srv = subprocess.Popen(["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=sele, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.2)
        kode = urllib.parse.quote(open(os.path.join(repo, "tools/designlaas/probe-fremsynk.js"), encoding="utf-8").read())
        fil = urllib.parse.quote("index-sele.html?selekode=HINGES2026", safe="")
        for b, h in ((390, 844), (1440, 940)):
            url = f"http://127.0.0.1:{port}/sele.html?vis=kunde&fil={fil}&bred={b}&hoej={h}&kode={kode}"
            try:
                p = subprocess.run([c, "--headless=new", "--disable-gpu", "--no-sandbox", f"--window-size={b + 40},1000", "--virtual-time-budget=60000",
                                    "--enable-logging=stderr", "--v=0", url], capture_output=True, text=True, timeout=240)
                linje = next((l[l.find("SELE FREMSYNK"):].split('", source')[0] for l in p.stderr.splitlines() if "SELE FREMSYNK" in l), "")
            except subprocess.TimeoutExpired:
                linje = ""
            if not linje: ud.append(Resultat(38, f"{b} px · {NAVN}", IKKE_TESTET, "ingen måling fra browseren"))
            else: ud.append(Resultat(38, f"{b} px · {NAVN}", BESTAAET if " OK " in linje else FEJLET, "" if " OK " in linje else linje))
    finally:
        if srv: srv.terminate()
        shutil.rmtree(sele, ignore_errors=True)
    return ud

if __name__ == "__main__":
    r = koer(os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else REPO)
    for x in r: print(x.tilstand, "·", x.navn, "·", x.detalje)
    sys.exit(0 if all(x.tilstand == BESTAAET for x in r) else 1)
