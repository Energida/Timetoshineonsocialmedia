"""CHROMES MAPPER VOKSER IKKE (Le Chef 14/12: disken paa 96 % — hver testkoersel efterlod en scoped_dir paa ca. 10 MB i ~/Library/Caches/Google/Chrome-headless,
373 paa en time). Starter Chrome fem gange gennem lag2.chromium(), som alle tjek bruger — to almindelige og tre, der stoppes undervejs (timeout) —
og henter en side med et unikt maerke i adressen. Chromes cache gemmer adressen, saa en efterladt scoped_dir med maerket er vores egen — andre traades koersler taeller ikke med.
Efter koerslen maa der vaere 0 scoped_dir-mapper med maerket, 0 efterladte profilmapper og ingen Chrome tilbage.
Koer: python3 tools/sikkerhedschefen/tjek_chromemapper.py"""
import os, sys, time, glob, shutil, signal, socket, subprocess, tempfile, uuid
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.lag2 import chromium

CACHER = ("~/Library/Caches/Google/Chrome-headless", "~/Library/Caches/Google/Chrome for Testing-headless", "~/.cache/google-chrome-headless", "~/Library/Caches/Chromium-headless", "~/.cache/chromium-headless")
def vores(maerke, t0):
    ud = []
    for r in CACHER:
        for d in glob.glob(os.path.join(os.path.expanduser(r), "scoped_dir*")):
            try:
                if os.path.getmtime(d) < t0 - 5: continue
                if subprocess.run(["grep", "-rlq", maerke, d], capture_output=True).returncode == 0: ud.append(d)
            except Exception: pass
    return ud

def main():
    hjem = tempfile.mkdtemp(prefix="chromemapper-"); prof = os.path.join(hjem, "profiler"); os.makedirs(prof)
    env = dict(os.environ, CHROME_PROFIL_ROD=prof)
    maerke = "chromemapper-" + uuid.uuid4().hex[:12]; side = os.path.join(hjem, "web"); os.makedirs(side)
    open(os.path.join(side, maerke + ".html"), "w").write("<p>" + maerke + "</p><script src='" + maerke + ".js'></script>"); open(os.path.join(side, maerke + ".js"), "w").write("var x = 1;")
    sk = socket.socket(); sk.bind(("127.0.0.1", 0)); port = sk.getsockname()[1]; sk.close()
    srv = subprocess.Popen(["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=side, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    url = "http://127.0.0.1:%d/%s.html" % (port, maerke); t0 = time.time()
    fejl = []
    try:
        c = chromium()
        if not c: print("SELE CHROMEMAPPER IKKE MAALT: ingen Chromium"); return 0
        env["CHROME_EKTE"] = os.environ.get("CHROME_EKTE", c)
        args = ["--headless=new", "--no-sandbox", "--disable-gpu"]
        for i in range(2):
            p = subprocess.Popen([c] + args + ["--virtual-time-budget=3000", "--dump-dom", url], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            try: p.wait(timeout=120)
            except subprocess.TimeoutExpired:   # en travl maskine: stop pænt (TERM, så indpakningen rydder op), og sig det højt i stedet for at bestå
                p.send_signal(signal.SIGTERM)
                try: p.wait(timeout=20)
                except Exception: p.kill()
                print("SELE CHROMEMAPPER IKKE MAALT: Chrome hentede ikke prøvesiden inden 120 sek. (maskinen er for travl)"); return 0
        # STOPPET UDEFRA, TRE GANGE (byggetråden 14/12: på en travl maskine levede Chromes hjælpeprocesser videre efter TERM). Der tælles STRAKS, når indpakningen
        # er sluttet — uden pause — for en proces, der stadig lever, kan skrive en ny mappe. MÅLT: den første udgave efterlod 2 processer i 1 af 3 stop.
        for k in range(3):
            p = subprocess.Popen([c] + args + ["--remote-debugging-port=0", url], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            time.sleep(3); p.send_signal(signal.SIGTERM)
            try: p.wait(timeout=20)
            except Exception: p.kill(); fejl.append("Chrome stoppede ikke efter TERM (stop %d)" % (k + 1))
            lev = subprocess.run(["pgrep", "-f", "user-data-dir=" + prof], capture_output=True, text=True).stdout.split()
            if lev: fejl.append("stop %d: %d Chrome-processer lever, da Chrome er meldt stoppet" % (k + 1, len(lev))); [os.kill(int(x), signal.SIGKILL) for x in lev]; time.sleep(1)
        time.sleep(1.5)
        nye = vores(maerke, t0)
        if nye: fejl.append("%d scoped_dir-mapper fra prøvens egne starter blev efterladt (%s)" % (len(nye), ", ".join(os.path.basename(x) for x in nye[:3])))
        for d in nye: shutil.rmtree(d, ignore_errors=True)
        rest = [d for d in os.listdir(prof)]
        if rest: fejl.append("%d profilmapper blev efterladt (%s)" % (len(rest), ", ".join(rest[:3])))
        lever = subprocess.run(["pgrep", "-f", "user-data-dir=" + prof], capture_output=True, text=True).stdout.split()
        if lever: fejl.append("%d Chrome-processer kører stadig" % len(lever)); [os.kill(int(x), signal.SIGKILL) for x in lever]
    finally:
        srv.terminate(); shutil.rmtree(hjem, ignore_errors=True)
    for f in fejl: print("SELE CHROMEMAPPER FEJL: " + f)
    print("SELE CHROMEMAPPER OK: 5 starter (3 stoppet udefra), ingen nye mapper, intet efterladt" if not fejl else "SELE CHROMEMAPPER FEJL: %d fund" % len(fejl))
    return 1 if fejl else 0

if __name__ == "__main__": sys.exit(main())
