"""SIKKERHEDSCHEFEN · LAG 2 · testversionen med huske-basen. Bygger selen uden for repoet, bytter stubben ud med
husk-stub.js og koerer scenarierne i faser i samme browser-profil og paa samme port, saa localStorage (basen) overlever
genindlaesningen. Kun opdigtede data. Koer: python3 tools/sikkerhedschefen/lag2.py [--bred 390|1440]"""
import os, sys, re, json, glob, time, socket, shutil, subprocess, tempfile, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET, et_tjek
HER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HER, "..", ".."))
FASER = ["nulstil", "skriv", "laes1", "laes2", "link", "kode"]
EKSTRA = {"link": "&brief=sc-ide-2&kunde=HINGES2026"}   # delelinket, Ida sender til kunden

REN_CHROME = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lag2", "chrome-ren.sh")
def chromium():
    # REN PROFILMAPPE (Le Chef 14/12, disken paa 96 %: hver start efterlod en scoped_dir paa ca. 10 MB i Chrome-headless). Alle tjek faar Chrome gennem chrome-ren.sh,
    # som giver hver start sin egen profilmappe i logmappen og sletter den bagefter. Den rigtige Chrome staar i CHROME_EKTE.
    # CHROMERING (Le Chef 15/12): står CHROME til en indpakning (denne eller husets kopi i vaerktoej), må CHROME_EKTE aldrig blive indpakningen selv — så kaldte den sig selv i ring.
    if os.environ.get("CHROME") == REN_CHROME and os.environ.get("CHROME_EKTE") and not er_indpakning(os.environ["CHROME_EKTE"]): return REN_CHROME
    e = _chromium_ekte()
    if not e or not os.access(REN_CHROME, os.X_OK): return e
    os.environ["CHROME_EKTE"] = e
    return REN_CHROME

def er_indpakning(sti):
    """En Chrome-indpakning (chrome-ren.sh og kopier) kendes på mærket CHROME_EKTE i filens start; den rigtige Chrome har det ikke."""
    try:
        with open(sti, "rb") as f: return b"CHROME_EKTE" in f.read(4096)
    except Exception: return False

IDAS_CHROME = "/Applications/Google" + " Chrome.app"   # MAALE_CHROME_VAGT

def _chromium_ekte():
    # SAMME BROWSER SOM PORTEN (22/10: jaegeren kom i porten — paa GitHub fandt den ingen Chromium, sagde IKKE TESTET, og v2874 blev stoppet):
    # CHROME fra koer.sh foerst, saa Mac, saa Linux (playwright), aldrig headless_shell (kender ikke --headless=new, 15/9)
    for v in ("CHROME", "CHROME_EKTE"):
        c = os.environ.get(v)
        if c and IDAS_CHROME in c: raise SystemExit("MÅLE-CHROME: %s peger på Idas egen Chrome.app — brug Chrome for Testing i ~/Energida-byg-logs/maale-chrome" % v)   # MAALE_CHROME_VAGT
        if c and os.access(c, os.X_OK) and "headless_shell" not in c and not er_indpakning(c): return c
    # MÅLE-CHROME (Ida 15/12 »Ja, hent den«): på Mac kun Chrome for Testing i ~/Energida-byg-logs/maale-chrome — aldrig Idas egen Chrome.app, der låste hendes Chrome
    c = os.path.expanduser("~/Energida-byg-logs/maale-chrome/maale-chrome.sh")   # indpakningen giver --use-mock-keychain (ingen nøglering, Le Chef 15/12)
    if os.access(c, os.X_OK): return c
    for m in ("~/Library/Caches/ms-playwright/chromium-*/chrome-mac/Chromium.app/Contents/MacOS/Chromium", "~/.cache/ms-playwright/chromium-*/chrome-linux/chrome", "/opt/pw-browsers/chromium-*/chrome-linux/chrome"):
        c = sorted(glob.glob(os.path.expanduser(m)))
        if c: return c[-1]
    # v3416 (21/11): Chrome paa Idas Mac. MAALT 19/11: 47 af 85 tjek sagde »Chromium findes ikke«, fordi playwright-mappen var vaek og
    # /Applications aldrig blev proevet — morgentjekket var blindt uden at sige det hoejt.
    # (v3416's fald tilbage til /Applications er fjernet 15/12: den låste Idas egen Chrome. Mangler måle-Chromen på Mac, siger tjekket IKKE TESTET med navnet.)
    for n in ("chromium", "chromium-browser", "google-chrome"):
        c = shutil.which(n)
        if c: return c
    return None

def fortolk(stderr):
    for linje in stderr.splitlines():
        i = linje.find('"@@{')
        if i < 0: continue
        j = linje.rfind('}@@"')
        raa = linje[i + 3:j + 1]
        for kandidat in (raa, raa.replace('\\"', '"')):
            try: return json.loads(kandidat)
            except Exception: pass
    return None

def koer(bred=1440):
    c = chromium()
    if not c: return [Resultat(1, "Lag 2", IKKE_TESTET, "Chromium findes ikke")]
    sele = tempfile.mkdtemp(prefix="sc-sele-"); profil = tempfile.mkdtemp(prefix="sc-profil-")
    subprocess.run(["python3", os.path.join(REPO, "tools/designlaas/byg-sele.py"), sele], capture_output=True)
    shutil.copy(os.path.join(HER, "lag2", "husk-stub.js"), os.path.join(sele, "sb-stub.js"))
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    srv = subprocess.Popen(["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=sele, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    scen = open(os.path.join(HER, "lag2", "scenarier.js"), encoding="utf-8").read()
    scen = re.sub(r"/\*[\s\S]*?\*/", "", scen)
    scen = re.sub(r"(?m)^[ \t]+", "", scen)   # indrykningen sendes heller ikke med (20/10: mapper-tjekket skubbede URL'en over 64 KB igen)   # kommentarerne sendes ikke med: URL'en har et loft paa 64 KB (19/10 ramte scenarierne det, og fase nulstil maalte intet)
    ud = []
    try:
        for fase in FASER:
            # SCENARIERNE SOM FIL (21/10: tag-tjekket skubbede URL'en over 64 KB for tredje gang — fase nulstil maalte intet):
            # URL'en baerer kun en lille indlaeser; scenarierne hentes synkront og koeres med samme globale eval som foer
            open(os.path.join(sele, "sc-scen.js"), "w", encoding="utf-8").write(scen)
            kode = urllib.parse.quote("window.__FASE=" + json.dumps(fase) + ';var __x=new XMLHttpRequest();__x.open("GET","/sc-scen.js?"+Date.now(),false);__x.send();(0,eval)(__x.responseText);')
            fil = urllib.parse.quote("index-sele.html?selekode=HINGES2026" + EKSTRA.get(fase, ""), safe="")
            if fase == "nulstil" and os.path.exists(os.path.join(sele, "sele-db.json")): os.remove(os.path.join(sele, "sele-db.json"))
            url = f"http://127.0.0.1:{port}/sele.html?vis=kunde&fil={fil}&bred={bred}&hoej=900&kode={kode}"
            try:
                p = subprocess.run([c, "--headless=new", "--disable-gpu", "--no-sandbox", f"--window-size={bred},900",
                                    "--virtual-time-budget=80000", "--hide-scrollbars", "--enable-logging=stderr", "--v=0", "--screenshot=" + os.path.join(profil, "..", "sc-" + fase + ".png"), url], capture_output=True, text=True, timeout=180)
                d = fortolk(p.stderr)
            except subprocess.TimeoutExpired:
                d = None
            if d and "ls" in d: open(os.path.join(sele, "sele-db.json"), "w", encoding="utf-8").write(json.dumps({"ls": d["ls"]}))
            if not d:
                ud.append(Resultat(1, f"Fase {fase} ({bred})", IKKE_TESTET, "ingen måling fra browseren")); break
            if d.get("fejl"): ud.append(Resultat(1, f"Fase {fase} ({bred})", FEJLET, "scriptfejl: " + d["fejl"]))
            for t in d.get("tjek", []):
                if isinstance(t, dict) and t.get("loefte") == 0: continue
                ud.append(et_tjek(t, None, lambda t: f"{t['navn']} ({bred})"))   # PORTVAGT 28/12: fælles tolkning, et ufuldstændigt tjek er »ingen måling«
    finally:
        srv.terminate(); shutil.rmtree(sele, ignore_errors=True); shutil.rmtree(profil, ignore_errors=True)
    return ud

if __name__ == "__main__":
    bred = int(sys.argv[sys.argv.index("--bred") + 1]) if "--bred" in sys.argv else 1440
    for r in koer(bred): print(f"{r.tilstand:<11} · {r.loefte:>2} · {r.navn}" + (f" · {r.detalje}" if r.detalje else ""))
