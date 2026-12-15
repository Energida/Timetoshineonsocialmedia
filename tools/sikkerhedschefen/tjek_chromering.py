"""SIKKERHEDSCHEFEN · CHROMERING (Le Chef 15/12: byggetrådens port i byg-276 og Studios port kl. 08.33 hang for evigt).
FEJLEN: stod CHROME til husets indpakning (vaerktoej/chrome-ren.sh), satte koer.sh CHROME_EKTE til indpakningen selv og lagde sin egen udenom; den indre fik
--user-data-dir og kaldte »exec $CHROME_EKTE« — sig selv — i ring. På macOS findes hverken timeout eller gtimeout, så porten havde ingen tidsgrænse og stod for evigt.
SPÆRREN kører portens EGEN Chrome-valgblok (koer.sh fra »C="${CHROME:-}"« til tidsgrænsen), indpakningen og lag2.chromium() i de stillinger, der gav ringen,
hver med en hård grænse udefra. Krav: Chrome svarer inden for grænsen, ingen proces er tilbage, og et Chrome-trin, der hænger, stoppes af portens tidsgrænse og af
indpakningens eget loft (CHROME_LOFT). Kør: python3 tools/sikkerhedschefen/tjek_chromering.py [repo]"""
import os, sys, re, time, shutil, signal, random, tempfile, subprocess

GRAENSE = 45   # sek. pr. tilfælde, udefra — et rigtigt Chrome-svar tager få sekunder


def _blok(rod):
    """Portens Chrome-valg, som det står i koer.sh: fra C="${CHROME:-}" til linjen, der giver GitHub sin længere tidsgrænse."""
    ud, med = [], False
    for l in open(os.path.join(rod, "tools/designlaas/koer.sh"), encoding="utf-8"):
        if l.startswith('C="${CHROME:-}"'): med = True
        if med: ud.append(l)
        if med and l.startswith('[ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && TO='): break
    return "".join(ud)


def _koer(cmd, env, graense=GRAENSE):
    """Kører i en egen procesgruppe. Svarer (sek, kode, uddata); kode None = hang og blev stoppet udefra."""
    t = time.time()
    p = subprocess.Popen(cmd, env=env, start_new_session=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace")
    try:
        ud, _ = p.communicate(timeout=graense); return time.time() - t, p.returncode, ud
    except subprocess.TimeoutExpired:
        try: os.killpg(p.pid, signal.SIGKILL)
        except Exception: pass
        ud, _ = p.communicate(); return time.time() - t, None, ud


def _rester(maerke):
    r = subprocess.run(["pgrep", "-f", "--", maerke], capture_output=True, text=True).stdout.split()
    return [x for x in r if x != str(os.getpid())]


def _ryd(maerke):
    subprocess.run(["pkill", "-KILL", "-f", "--", maerke], capture_output=True)


def main(rod):
    rod = os.path.abspath(rod)
    sys.path.insert(0, os.path.join(rod, "tools"))
    import importlib
    gem = {k: os.environ.pop(k, None) for k in ("CHROME", "CHROME_EKTE")}
    try:
        lag2 = importlib.import_module("sikkerhedschefen.lag2")
        ekte = lag2._chromium_ekte()
    finally:
        for k, v in gem.items():
            if v is not None: os.environ[k] = v
    if not ekte: print("SELE CHROMERING IKKE MAALT: ingen Chrome fundet"); return 0
    bund = os.environ.get("CHROME_PROFIL_ROD") or os.path.expanduser("~/Energida-byg-logs/chrome-profiler")
    try: os.makedirs(bund, exist_ok=True)
    except Exception: bund = tempfile.gettempdir()
    D = tempfile.mkdtemp(prefix="chromering-", dir=bund)
    fejl, ok = [], []
    try:
        ren = os.path.join(rod, "tools/sikkerhedschefen/lag2/chrome-ren.sh")
        os.makedirs(os.path.join(D, "vaerktoej"))
        kopi = os.path.join(D, "vaerktoej", "chrome-ren.sh"); shutil.copy(ren, kopi); os.chmod(kopi, 0o755)   # husets kopi i vaerktoej
        blok = os.path.join(D, "koer-chromevalg.sh"); open(blok, "w", encoding="utf-8").write(_blok(rod))
        falsk = os.path.join(D, "haenger-chrome"); n = random.randint(4000, 4999)
        open(falsk, "w").write("#!/bin/bash\n# en Chrome, der hænger\nexec sleep %d\n" % n); os.chmod(falsk, 0o755)
        base = {k: v for k, v in os.environ.items() if k not in ("CHROME", "CHROME_EKTE", "CHROME_LOFT")}
        base.update(ROD=rod, CHROME_PROFIL_ROD=D)

        def svar(navn, cmd, env, maerke):
            sek, kode, ud = _koer(cmd, env)
            rest = _rester(D) + _rester("sleep %d" % n)
            if kode is None: fejl.append("%s: hang — stoppet udefra efter %d sek." % (navn, GRAENSE))
            elif maerke not in ud: fejl.append("%s: Chrome svarede ikke (kode %s, %.0f sek.): %s" % (navn, kode, sek, " ".join(ud.split())[-160:]))
            elif rest: fejl.append("%s: %d proces(ser) tilbage" % (navn, len(rest)))
            else: ok.append("%s %.0f s" % (navn, sek))
            _ryd(D)

        def side(m): return "data:text/html,<p>" + m + "</p>"
        hent = ' "$C" --headless=new --no-sandbox --disable-gpu --dump-dom "$1"'
        m = "CHROMERING%d" % random.randint(10 ** 5, 10 ** 6)
        # 1-3: portens egen blok med CHROME sat til en indpakning
        svar("porten med CHROME=husets indpakning", ["bash", "-c", 'source "$0"; $TO' + hent, blok, side(m + "a")], dict(base, CHROME=kopi), m + "a")
        svar("porten med CHROME=husets indpakning og CHROME_EKTE sat", ["bash", "-c", 'source "$0"; $TO' + hent, blok, side(m + "b")], dict(base, CHROME=kopi, CHROME_EKTE=ekte), m + "b")
        svar("porten med CHROME=sin egen indpakning", ["bash", "-c", 'source "$0"; $TO' + hent, blok, side(m + "c")], dict(base, CHROME=ren), m + "c")
        # 4: den indre ring direkte — indpakningen med CHROME_EKTE=sig selv og --user-data-dir
        prof = os.path.join(D, "egen-profil")
        svar("indpakningen med CHROME_EKTE=sig selv", [ren, "--user-data-dir=" + prof, "--headless=new", "--no-sandbox", "--disable-gpu", "--dump-dom", side(m + "d")], dict(base, CHROME_EKTE=ren), m + "d")
        # 5: lag2.chromium() (alle Python-tjek) med CHROME=husets indpakning
        py = ("import sys, os, subprocess; sys.path.insert(0, os.path.join(sys.argv[1], 'tools')); from sikkerhedschefen.lag2 import chromium; c = chromium(); "
              "print(subprocess.run([c, '--headless=new', '--no-sandbox', '--disable-gpu', '--dump-dom', sys.argv[2]], capture_output=True, text=True).stdout)")
        svar("lag2.chromium() med CHROME=husets indpakning", ["python3", "-c", py, rod, side(m + "e")], dict(base, CHROME=kopi), m + "e")
        # 6: portens tidsgrænse findes — også på macOS — og stopper et Chrome-trin, der hænger
        #    (GitHub 3701 rød 15/12: hos GitHub er TO »timeout 180«, så ${TO/90/3} ramte intet; grænsen sættes nu som portens egen »${TO% *} N«)
        sek, kode, ud = _koer(["bash", "-c", 'source "$0"; echo "TO=[$TO]"; T="${TO% *} 3"; [ -z "$TO" ] && T=""; [ -z "$T" ] && exit 99; $T "$1"; echo "KODE=$?"', blok, falsk], dict(base, CHROME=ekte), 40)
        rest = _rester("sleep %d" % n); _ryd("sleep %d" % n)
        if kode == 99: fejl.append("porten har ingen tidsgrænse på Chrome-trinnene (TO er tom: hverken timeout eller gtimeout)")
        elif kode is None: fejl.append("portens tidsgrænse stoppede ikke et Chrome-trin, der hang (stoppet udefra efter 40 sek.)")
        elif "KODE=124" not in ud or sek > 25: fejl.append("portens tidsgrænse: %s efter %.0f sek." % (" ".join(ud.split())[-120:], sek))
        elif rest: fejl.append("portens tidsgrænse efterlod den hængende Chrome")
        else: ok.append("tidsgrænsen %.0f s" % sek)
        # 7: indpakningens eget loft
        sek, kode, ud = _koer([ren, "--headless=new"], dict(base, CHROME_EKTE=falsk, CHROME_LOFT="3"), 40)
        rest = _rester("sleep %d" % n) + _rester(D + "/ren-"); _ryd("sleep %d" % n)
        tilbage = [x for x in os.listdir(D) if x.startswith("ren-")]
        if kode is None: fejl.append("indpakningen stoppede ikke en Chrome, der hang (CHROME_LOFT=3; stoppet udefra efter 40 sek.)")
        elif kode != 124 or sek > 25: fejl.append("indpakningens loft: kode %s efter %.0f sek." % (kode, sek))
        elif rest or tilbage: fejl.append("indpakningens loft efterlod %d proces(ser) og %d profilmappe(r)" % (len(rest), len(tilbage)))
        else: ok.append("loftet %.0f s" % sek)
    finally:
        _ryd(D)
        shutil.rmtree(D, ignore_errors=True)
    if fejl:
        print("SELE CHROMERING FEJL: " + " ¦ ".join(fejl)); return 1
    print("SELE CHROMERING OK: indpakningen pakker aldrig sig selv ind, og hvert Chrome-trin har en tidsgrænse (%s)" % ", ".join(ok)); return 0


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    sys.exit(main(a[0] if a else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")))
