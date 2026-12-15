"""MÅLE-CHROME-VAGTEN (Ida 15/12 »Ja, hent den«; Le Chef: målingerne kørte fra Idas egen Chrome i Programmer — macOS troede, Chrome allerede kørte,
og når Ida klikkede på ikonet, skete der ingenting). Fejler, hvis et måleværktøj kan starte Idas Chrome.app:
 1) ingen linje i tools/ eller .github nævner Chrome.app i /Applications uden mærket MAALE_CHROME_VAGT (mærket står kun ved afvisningerne);
 2) lag2 afviser CHROME/CHROME_EKTE = Idas Chrome, realtid.mjs og chrome-ren.sh stopper med en fejl uden at starte den;
 4) INGEN NØGLERING (Le Chef 15/12: Idas Mac bad om adgangskoden til nøgleringen »Chromium Safe Storage«): intet værktøj starter Chrome for Testing direkte — kun gennem
    ~/Energida-byg-logs/maale-chrome/maale-chrome.sh, der giver --use-mock-keychain og --password-store=basic; realtid.mjs og chrome-ren.sh giver selv flaget ved hver start;
 3) på Idas Mac også husets værktøjsmappe ~/Energida-byg-logs/vaerktoej (findes den ikke, som hos GitHub, springes den over).
Kør: python3 tools/designlaas/maale-chrome-vagt.py [repo]   ·   skriver SELE MAALECHROME OK/FEJL"""
import os, glob, sys, subprocess
repo = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IDA = "/Applications/Google" + " Chrome.app"
IDA_BIN = IDA + "/Contents/MacOS/Google Chrome"
CFT = "Google Chrome for Testing" + ".app"
fejl = []
def scan(rod, navn):
    for d, _, filer in os.walk(rod):
        if "/node_modules" in d or "/.git" in d: continue
        for f in filer:
            if not f.endswith((".py", ".sh", ".js", ".mjs", ".yml", ".yaml")) or ".foer" in f or "FOER" in f: continue
            sti = os.path.join(d, f)
            try: linjer = open(sti, encoding="utf-8", errors="ignore").read().split("\n")
            except Exception: continue
            for i, l in enumerate(linjer, 1):
                if CFT in l and f != "maale-chrome-vagt.py": fejl.append("%s:%d starter Chrome for Testing uden om maale-chrome.sh (uden --use-mock-keychain beder Chrome om Idas nøglering)" % (os.path.relpath(sti, rod) if navn == "repo" else navn + "/" + os.path.relpath(sti, rod), i))
                if IDA in l and "MAALE_CHROME_VAGT" not in l: fejl.append("%s:%d peger på Idas egen Chrome.app" % (os.path.relpath(sti, rod) if navn == "repo" else navn + "/" + os.path.relpath(sti, rod), i))
for r in ("tools", ".github"): scan(os.path.join(repo, r), "repo") if os.path.isdir(os.path.join(repo, r)) else None
v = os.path.expanduser("~/Energida-byg-logs/vaerktoej")
if os.path.isdir(v): scan(v, "vaerktoej")
# 2) afvisningerne virker (Idas Chrome startes aldrig: realtid og chrome-ren stopper før start)
env = dict(os.environ, CHROME=IDA_BIN)
p = subprocess.run([sys.executable, "-c", "import sys; sys.path.insert(0, sys.argv[1]); from sikkerhedschefen.lag2 import _chromium_ekte; print('VALGT', _chromium_ekte())", os.path.join(repo, "tools")], env=env, capture_output=True, text=True)
if "VALGT" in p.stdout and IDA in p.stdout: fejl.append("lag2 vælger Idas egen Chrome.app, når CHROME peger på den")
elif "MÅLE-CHROME" not in (p.stdout + p.stderr): fejl.append("lag2 stoppede ikke med en MÅLE-CHROME-fejl, da CHROME pegede på Idas Chrome (" + (p.stdout + p.stderr).strip()[-120:] + ")")
rt = os.path.join(repo, "tools/sikkerhedschefen/lag2/realtid.mjs")
if "MAALE_CHROME_VAGT" not in open(rt, encoding="utf-8").read(): p = None   # uden afvisningen ville prøven selv starte Idas Chrome — den startes aldrig
else:
  try: p = subprocess.run(["node", rt, IDA_BIN, "about:blank", "390", "200", "1"], capture_output=True, text=True, timeout=20)
  except subprocess.TimeoutExpired: p = None
if not p or p.returncode == 0 or "Idas egen Chrome" not in p.stdout: fejl.append("realtid.mjs startede Idas Chrome.app i stedet for at stoppe med en fejl")
cr = os.path.join(repo, "tools/sikkerhedschefen/lag2/chrome-ren.sh")
p = subprocess.run(["bash", cr, "--version"], env=dict(os.environ, CHROME_EKTE=IDA_BIN), capture_output=True, text=True, timeout=20) if "MAALE_CHROME_VAGT" in open(cr, encoding="utf-8").read() else None
if not p or p.returncode != 2 or "Idas egen Chrome" not in p.stderr: fejl.append("chrome-ren.sh startede Idas Chrome.app i stedet for at stoppe med en fejl")
# 4) flaget ved hver start
rtk = open(rt, encoding="utf-8").read()
if "--use-mock-keychain" not in rtk or "--password-store=basic" not in rtk: fejl.append("realtid.mjs starter Chrome uden --use-mock-keychain og --password-store=basic (nøgleringen)")
for crp in [cr] + ([os.path.join(v, "chrome-ren.sh")] if os.path.isfile(os.path.join(v, "chrome-ren.sh")) else []):
    for i, l in enumerate(open(crp, encoding="utf-8").read().split("\n"), 1):
        if '"$EKTE"' in l and ("exec " in l or l.lstrip().startswith('"$EKTE"')) and "--use-mock-keychain" not in l: fejl.append("%s:%d starter Chrome uden --use-mock-keychain (nøgleringen)" % (os.path.basename(os.path.dirname(crp)) + "/chrome-ren.sh", i))
# HELE LOGMAPPEN (15/12: hakprof/ og 90 andre ældre skripter faldt tilbage til Idas Chrome, når CHROME ikke var sat): ingen fil i ~/Energida-byg-logs må starte Idas Chrome-program
LOGS = os.path.expanduser("~/Energida-byg-logs")
if os.path.isdir(LOGS) and sys.platform == "darwin":
    SPRING = ("vaerktoej-foer", "chrome-profiler", "maale-chrome", "sele-", "en-proeve-", "sc-mt-", "billedskridt")
    for d, ds, fs in os.walk(LOGS):
        ds[:] = [x for x in ds if not x.startswith(SPRING) and not x.startswith(".") and not os.path.isfile(os.path.join(d, x, "tools/designlaas/koer.sh"))]   # KUN PORTENS EGET TRÆ (Le Chef 15/12 kl. 22.30: en anden tråds kopi af live i logmappen, live3729, fik alle lokale porte til at falde) — en kopi af repoet tjekkes af sin egen port, når den køres
        for f in fs:
            if not f.endswith((".py", ".sh", ".js", ".mjs")) or ".foer" in f or "FOER" in f: continue
            sti = os.path.join(d, f)
            try:
                if os.path.getsize(sti) > 3_000_000: continue
                t = open(sti, encoding="utf-8", errors="replace").read()
            except Exception: continue
            if IDA_BIN in t:
                for i, l in enumerate(t.split("\n"), 1):
                    if IDA_BIN in l and "MAALE_CHROME_VAGT" not in l: fejl.append("logmappen/%s:%d kan starte Idas egen Chrome.app" % (os.path.relpath(sti, LOGS), i)); break
# selve programstien og maale-chrome.sh går begge gennem start.sh, som giver flaget og sletter profilen (Le Chef 15/12: tre starter gik uden om; disken løb tom med 272 efterladte profiler)
MC = os.path.expanduser("~/Energida-byg-logs/maale-chrome")
start = os.path.join(MC, "start.sh")
def kode(sti):
    try: return "\n".join(l for l in open(sti, encoding="utf-8", errors="replace").read().split("\n") if not l.lstrip().startswith("#"))
    except Exception: return ""
if os.path.isdir(MC) and sys.platform == "darwin":
    sk = kode(start)
    if not sk: fejl.append("start.sh mangler — måle-Chromen har ingen fælles start (flaget og oprydningen)")
    else:
        for need, hvad in (("--use-mock-keychain", "--use-mock-keychain"), ("--password-store=basic", "--password-store=basic"), ("rm -rf", "sletning af profilen"), ("trap ", "oprydning ved TERM/INT")):
            if need not in sk: fejl.append("start.sh mangler " + hvad)
    for prg in glob.glob(os.path.join(MC, "chrome-mac-*/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing")):
        with open(prg, "rb") as fh: hoved = fh.read(4096)
        if not hoved.startswith(b"#!") or b"start.sh" not in hoved: fejl.append("måle-Chromens programsti er selve programmet eller går uden om start.sh (en direkte start beder om Idas nøglering og efterlader sin profil)")
    if os.path.isfile(os.path.join(MC, "maale-chrome.sh")) and "start.sh" not in kode(os.path.join(MC, "maale-chrome.sh")): fejl.append("maale-chrome.sh går uden om start.sh")
    # EFTERLADER INGEN PROFIL: en rigtig kørsel og en kørsel, der stoppes med TERM — begge med deres egen profilmappe, som skal være væk bagefter
    if sk and os.access(start, os.X_OK):
        import tempfile, time
        prof = os.path.expanduser("~/Energida-byg-logs/chrome-profiler"); os.makedirs(prof, exist_ok=True)
        d1 = tempfile.mkdtemp(prefix="vagt-", dir=prof)
        try: subprocess.run([start, "--user-data-dir=" + d1, "--headless=new", "--no-sandbox", "--disable-gpu", "--dump-dom", "about:blank"], capture_output=True, timeout=60)
        except subprocess.TimeoutExpired: pass
        if os.path.exists(d1): fejl.append("en kørsel efterlod sin Chrome-profil (" + os.path.basename(d1) + ")"); subprocess.run(["rm", "-rf", d1])
        d2 = tempfile.mkdtemp(prefix="vagt-", dir=prof)
        p2 = subprocess.Popen([start, "--user-data-dir=" + d2, "--headless=new", "--no-sandbox", "--disable-gpu", "--remote-debugging-port=0", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(3); p2.terminate()
        try: p2.wait(timeout=20)
        except subprocess.TimeoutExpired: p2.kill()
        time.sleep(1)
        if os.path.exists(d2): fejl.append("en kørsel, der blev stoppet med TERM, efterlod sin Chrome-profil (" + os.path.basename(d2) + ")"); subprocess.run(["pkill", "-9", "-f", "--", "--user-data-dir=" + d2]); subprocess.run(["rm", "-rf", d2])
        # SIGKILL (15/12: realtid.mjs dræber indpakningen med SIGKILL — dens trap kan ikke køre, og 47 rigtige Chromes stod forældreløse tilbage): Chrome og profilen skal væk alligevel
        d3 = tempfile.mkdtemp(prefix="vagt-", dir=prof)
        p3 = subprocess.Popen([start, "--user-data-dir=" + d3, "--headless=new", "--no-sandbox", "--disable-gpu", "--remote-debugging-port=0", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(3); p3.kill(); p3.wait()
        for _ in range(16):
            if not subprocess.run(["pgrep", "-f", "--", "--user-data-dir=" + d3], capture_output=True).stdout.strip(): break
            time.sleep(0.5)
        if subprocess.run(["pgrep", "-f", "--", "--user-data-dir=" + d3], capture_output=True).stdout.strip(): fejl.append("en kørsel, hvis indpakning blev dræbt med SIGKILL, efterlod Chrome kørende (forældreløs)"); subprocess.run(["pkill", "-9", "-f", "--", "--user-data-dir=" + d3])
        time.sleep(1)
        if os.path.exists(d3): fejl.append("en kørsel, hvis indpakning blev dræbt med SIGKILL, efterlod sin Chrome-profil (" + os.path.basename(d3) + ")"); subprocess.run(["rm", "-rf", d3])
w = os.path.expanduser("~/Energida-byg-logs/maale-chrome/maale-chrome.sh")
if os.path.isfile(w):
    wk = open(w, encoding="utf-8").read()
    if "--use-mock-keychain" not in wk or "--password-store=basic" not in wk: fejl.append("maale-chrome.sh giver ikke --use-mock-keychain og --password-store=basic (nøgleringen)")
for f in fejl[:15]: print("SELE MAALECHROME FEJL: " + f)
print("SELE MAALECHROME FEJL: %d fund" % len(fejl) if fejl else "SELE MAALECHROME OK: ingen måleværktøjer kan starte Idas egen Chrome.app, spørge efter nøgleringen eller efterlade en profil (repo%s)" % (" + vaerktoej" if os.path.isdir(v) else ""))
sys.exit(1 if fejl else 0)
