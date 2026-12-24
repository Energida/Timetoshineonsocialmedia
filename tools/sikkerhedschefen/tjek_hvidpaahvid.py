"""SIKKERHEDSCHEFEN · LØFTE 59 · HVID PÅ HVID HAR ALTID TYDELIG SKYGGE (Ida 17/12, for tredje gang: »og havde vi ikke aftalt at alle hvide felter oven på hvide baggrunde skulle have tydelige skygger?«).
probe-hvidpaahvid.js går kundens sider igennem (Forsiden, Forløbet, Mine redskaber, Shinebarometret, kontoudtoget med gemte aktiviteter, opgaverne i Modul 2) og finder alle hvide elementer på hvid baggrund
uden tydelig skygge eller med grå ramme; feltboks og knapper er undtaget (DESIGNLÅS 17/12). Natligt på 390 og 1440, samme prøve som porten (koer.sh). Faldt på 3811, består med POPSLOER.
Kør: python3 tools/sikkerhedschefen/tjek_hvidpaahvid.py [repo]"""
import os, sys, time, socket, shutil, subprocess, tempfile, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
from sikkerhedschefen.lag2 import chromium, REPO
NAVN = "Hvid på hvid har tydelig skygge og ingen grå ramme (alle kundesider)"

def koer(repo=REPO):
    c = chromium()
    if not c: return [Resultat(59, NAVN, IKKE_TESTET, "Chromium findes ikke")]
    sele = tempfile.mkdtemp(prefix="sc-hph-"); srv = None; ud = []
    try:
        subprocess.run(["python3", os.path.join(repo, "tools/designlaas/byg-sele.py"), sele], capture_output=True)
        s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
        srv = subprocess.Popen(["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=sele, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.2)
        kode = urllib.parse.quote(open(os.path.join(repo, "tools/designlaas/probe-hvidpaahvid.js"), encoding="utf-8").read())
        fil = urllib.parse.quote("index-sele.html?selekode=HINGES2026", safe="")   # GRÅLÅSEN 23/12 (tændt 24/12): prøven er vendt og kræver 1 px #DEDEDE + skygge
        for b, h in ((390, 844), (1440, 940)):
            url = f"http://127.0.0.1:{port}/sele.html?vis=kunde&fil={fil}&bred={b}&hoej={h}&kode={kode}"
            try:
                p = subprocess.run([c, "--headless=new", "--disable-gpu", "--no-sandbox", f"--window-size={b + 40},1000", "--virtual-time-budget=120000",
                                    "--enable-logging=stderr", "--v=0", url], capture_output=True, text=True, timeout=300)
                linje = next((l[l.find("SELE HVIDPAAHVID"):].split('", source')[0] for l in p.stderr.splitlines() if "SELE HVIDPAAHVID" in l), "")
            except subprocess.TimeoutExpired:
                linje = ""
            if not linje: ud.append(Resultat(59, f"{b} px · {NAVN}", IKKE_TESTET, "ingen måling fra browseren"))
            else: ud.append(Resultat(59, f"{b} px · {NAVN}", BESTAAET if " OK " in linje else FEJLET, "" if " OK " in linje else linje))
    finally:
        if srv: srv.terminate()
        shutil.rmtree(sele, ignore_errors=True)
    return ud

if __name__ == "__main__":
    r = koer(os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else REPO)
    for x in r: print(x.tilstand, "·", x.navn, "·", x.detalje)
    sys.exit(0 if all(x.tilstand == BESTAAET for x in r) else 1)
