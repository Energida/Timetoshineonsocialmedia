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
# selve programstien er en indpakning med flaget, så ingen kan starte måle-Chromen uden (Le Chef 15/12: tre starter gik uden om maale-chrome.sh)
for prg in glob.glob(os.path.expanduser("~/Energida-byg-logs/maale-chrome/chrome-mac-*/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing")):
    with open(prg, "rb") as fh: hoved = fh.read(4096)
    if not hoved.startswith(b"#!") or b"--use-mock-keychain" not in hoved or b"--password-store=basic" not in hoved:
        fejl.append("måle-Chromens programsti er selve programmet, ikke indpakningen med --use-mock-keychain (en direkte start beder om Idas nøglering)")
w = os.path.expanduser("~/Energida-byg-logs/maale-chrome/maale-chrome.sh")
if os.path.isfile(w):
    wk = open(w, encoding="utf-8").read()
    if "--use-mock-keychain" not in wk or "--password-store=basic" not in wk: fejl.append("maale-chrome.sh giver ikke --use-mock-keychain og --password-store=basic (nøgleringen)")
for f in fejl[:15]: print("SELE MAALECHROME FEJL: " + f)
print("SELE MAALECHROME FEJL: %d fund" % len(fejl) if fejl else "SELE MAALECHROME OK: ingen måleværktøjer kan starte Idas egen Chrome.app eller spørge efter nøgleringen (repo%s)" % (" + vaerktoej" if os.path.isdir(v) else ""))
sys.exit(1 if fejl else 0)
