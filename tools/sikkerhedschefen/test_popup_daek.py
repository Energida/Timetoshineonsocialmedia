"""SPÆRRE POPDAEK (17/12, morgentjekket 17/12: løfte 30 »bs_indbakke: Pin siden på Hjem ← DIV#skDaek.vis« ved 390). Et sideskift, der holdes over 900 ms,
dækkes med vilje af loaderen (#skDaek), til den nye side er klar; popup-driveren ventede kun 600 ms og trykkede ind i dækket. Modprøve i selen (Indbakken, 390):
  A · langsomt skift (holdet sluppet efter 2,5 s): driveren må IKKE melde lag over knapperne;
  B · loaderen bliver hængende: driveren SKAL stadig melde #skDaek som lag over en knap.
Kør: python3 tools/sikkerhedschefen/test_popup_daek.py  ->  SELE POPDAEK OK/FEJL"""
import os, sys, time, socket, shutil, subprocess, tempfile, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.lag2 import chromium, fortolk, REPO
HER = os.path.dirname(os.path.abspath(__file__))
# Holder BS_HOLD tændt i <ms> efter hvert visDashSide (appens eget slip tænder det igen), og slipper det så; ms < 0 = slippes aldrig.
INJ = """<script>(function(){ var MS=%d, orig=window.visDashSide; if(typeof orig!=="function") return;
 window.visDashSide=function(){ var r=orig.apply(this,arguments), slut=Date.now()+(MS<0?1e9:MS); clearInterval(window.__testHold);
  window.__testHold=setInterval(function(){ if(Date.now()>slut){ clearInterval(window.__testHold); BS_HOLD=false; holdFrysTjek(); return; } if(!BS_HOLD){ BS_HOLD=true; holdFrysTjek(); } },50);
  BS_HOLD=true; holdFrysTjek(); return r; }; })();</script>"""
def koer(c, port, navn):
    fil = urllib.parse.quote(f"{navn}?uxf=bs_indbakke", safe="")
    url = f"http://127.0.0.1:{port}/sele.html?side=indbakke&fil={fil}&bred=390&hoej=844"
    p = subprocess.run([c, "--headless=new", "--disable-gpu", "--no-sandbox", "--window-size=390,844", "--virtual-time-budget=300000",
                        "--enable-logging=stderr", "--v=0", "--dump-dom", url], capture_output=True, text=True, timeout=900)
    return fortolk(p.stderr)
def main():
    c = chromium()
    if not c: print("SELE POPDAEK FEJL: Chrome findes ikke"); return 1
    sele = tempfile.mkdtemp(prefix="popdaek-", dir=os.path.expanduser("~/Energida-byg-logs"))
    subprocess.run(["python3", os.path.join(REPO, "tools/designlaas/byg-sele.py"), sele], capture_output=True)
    drv = open(os.path.join(HER, "lag2", "popup-driver.js"), encoding="utf-8").read()
    html = open(os.path.join(sele, "index-sele.html"), encoding="utf-8").read(); i = html.rfind("</body>")
    for navn, ms in (("pd-langsom.html", 2500), ("pd-haenger.html", -1)):
        open(os.path.join(sele, navn), "w", encoding="utf-8").write(html[:i] + (INJ % ms) + drv + html[i:])
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    srv = subprocess.Popen(["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=sele, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2); fund = []
    try:
        a = koer(c, port, "pd-langsom.html"); b = koer(c, port, "pd-haenger.html")
    finally:
        srv.terminate(); shutil.rmtree(sele, ignore_errors=True)
    if not a or not b: print("SELE POPDAEK FEJL: driveren svarede ikke (%s)" % ("A" if not a else "B")); return 1
    la = [x for x in a.get("overlag", []) + a.get("blivende", []) if "skDaek" in x]
    lb = [x for x in b.get("overlag", []) + b.get("blivende", []) if "skDaek" in x]
    if la: fund.append("A · langsomt skift: %d knapper meldt under loaderen, fx %s" % (len(la), la[0][:120]))
    if not lb: fund.append("B · loaderen bliver hængende, men driveren meldte den ikke")
    if fund: print("SELE POPDAEK FEJL (%d fund): %s" % (len(fund), " ¦ ".join(fund))); return 1
    print("SELE POPDAEK OK (A: intet lag ved langsomt skift · B: hængende loader meldt over %d knapper)" % len(lb)); return 0
if __name__ == "__main__": sys.exit(main())
