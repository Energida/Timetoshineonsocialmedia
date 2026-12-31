#!/usr/bin/env python3
"""KALFL-SKIFT (Chef 31/12 efter 4075; grænse godkendt af Chef 31/12).

Hvert sideskift og ugeskift i den nye udgave må højst være 10 % eller 15 ms langsommere end i den udgave, kunderne har nu — det største af de to.
Kalenderen → Forsiden · Forsiden → Kalenderen · uge → måned (computeren) · næste uge · forrige uge, 244 opslag, 7 skift af hver (midterste tal),
ved 1200 og ved 390 med telefonen gjort 4 gange langsommere (CPU), live og ny skiftevis i samme kørsel på samme maskine, i rigtig tid.

  python3 tools/designlaas/kalflskift.py <repo> [--ref origin/produktion] [--ny <commit>]      (CHROME=<sti> i miljøet)

Udskrift: SELE KALFLSKIFT OK|FEJL … ; exit 0 = inden for grænsen, 1 = over, 2 = ugyldig (ingen måling).
"""
import json, os, shutil, socket, subprocess, sys, tempfile, time, urllib.parse

HER = os.path.dirname(os.path.abspath(__file__))
KOERSLER = [("1200", "940", ""), ("390", "844", "4")]


def git(rod, *a):
    return subprocess.run(["git", "-C", rod] + list(a), capture_output=True)


def byg(rod, mappe, ref=None):
    """Selen for udgaven; med ref bygges den udgave, ref'en peger på (index.html fra git, alt andet fra repoet)."""
    kilde = rod
    if ref:
        kilde = tempfile.mkdtemp(prefix="kalflskift-ref-")
        ix = git(rod, "show", ref + ":index.html")
        if ix.returncode:
            return False
        open(os.path.join(kilde, "index.html"), "wb").write(ix.stdout)
        for navn in os.listdir(rod):
            if navn != "index.html" and not navn.startswith("."):
                os.symlink(os.path.join(rod, navn), os.path.join(kilde, navn))
    p = subprocess.run([sys.executable, os.path.join(kilde, "tools", "designlaas", "byg-sele.py"), mappe], capture_output=True)
    if ref:
        shutil.rmtree(kilde, ignore_errors=True)
    if p.returncode:
        return False
    shutil.copy(os.path.join(HER, "probe-kalflskift.js"), os.path.join(mappe, "prv.js"))
    return True


def maal(chrome, port, b, h, strup, rod):
    url = "http://127.0.0.1:%d/sele.html?vis=kunde&fil=%s&bred=%s&hoej=%s&kodefil=prv.js" % (port, urllib.parse.quote("index-sele.html?selekode=HINGES2026"), b, h)
    env = dict(os.environ)
    if strup:
        env["HAK_STRUP"] = strup
    p = subprocess.run(["node", os.path.join(rod, "tools", "sikkerhedschefen", "lag2", "realtid.mjs"), chrome, url, b, h, "240" if strup else "120"],
                       capture_output=True, text=True, env=env, timeout=400)
    for linje in (p.stdout + p.stderr).splitlines():
        i = linje.find("@@SELE KALFLSKIFT DATA ")
        if i >= 0:
            try:
                return json.loads(linje[i:].split(" ", 4)[4])
            except Exception:
                return None
    return None


def midt(t):
    t = sorted(t)
    return t[len(t) // 2] if t else None


def main():
    rod = os.path.abspath(sys.argv[1])
    a = sys.argv[2:]
    ref = a[a.index("--ref") + 1] if "--ref" in a else "origin/produktion"
    nyref = a[a.index("--ny") + 1] if "--ny" in a else None   # kun til modprøven: byg den nye udgave fra en commit i stedet for index.html
    chrome = os.environ.get("CHROME", "")
    if not chrome:
        print("SELE KALFLSKIFT FEJL: ingen Chrome (sæt CHROME=sti)"); return 2
    if git(rod, "cat-file", "-e", ref + ":index.html").returncode:
        print("SELE KALFLSKIFT FEJL: %s findes ikke — intet at sammenligne med" % ref); return 2
    mappe = tempfile.mkdtemp(prefix="kalflskift-")
    srv = []
    try:
        ny, live = os.path.join(mappe, "ny"), os.path.join(mappe, "live")
        if not byg(rod, ny, nyref) or not byg(rod, live, ref):
            print("SELE KALFLSKIFT FEJL: selen kunne ikke bygges"); return 2
        porte = {}
        for hvem, d in (("live", live), ("ny", ny)):
            s = socket.socket(); s.bind(("127.0.0.1", 0)); porte[hvem] = s.getsockname()[1]; s.close()
            srv.append(subprocess.Popen([sys.executable, "-m", "http.server", str(porte[hvem]), "--bind", "127.0.0.1"], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
        time.sleep(1.0)
        fejl, linjer, ugyldig = koer_alle(chrome, porte, rod)
        if fejl and not ugyldig and os.environ.get("GITHUB_ACTIONS") == "true":
            # Chef 31/12: GitHubs maskiner er delte — falder spærren der, køres den én gang til automatisk, og den falder kun, hvis den er over grænsen begge gange
            print("KALFLSKIFT over grænsen i 1. kørsel (%s) — kører igen" % " | ".join(fejl))
            fejl2, linjer, ugyldig = koer_alle(chrome, porte, rod)
            fejl = fejl2
        for l in linjer:
            print("KALFLSKIFT " + l)
        if ugyldig:
            print("SELE KALFLSKIFT FEJL: ingen måling for %s" % ", ".join(ugyldig)); return 2
        if fejl:
            print("SELE KALFLSKIFT FEJL %d: %s" % (len(fejl), " | ".join(fejl))); return 1
        print("SELE KALFLSKIFT OK %d: hvert skift inden for +10 %% eller +15 ms af live (%s)" % (len(linjer), ref)); return 0
    finally:
        for p in srv:
            p.kill()
        shutil.rmtree(mappe, ignore_errors=True)


def koer_alle(chrome, porte, rod):
        fejl, linjer, ugyldig = [], [], []
        for b, h, strup in KOERSLER:
            r = {}
            for hvem in ("live", "ny"):   # skiftevis: live, så ny, i samme kørsel
                r[hvem] = maal(chrome, porte[hvem], b, h, strup, rod)
            navn = b + (" (CPU %s×)" % strup if strup else "")
            if not r["live"] or not r["ny"] or not r["live"].get("skift") or not r["ny"].get("skift"):
                ugyldig.append(navn); continue
            for sk, tl in r["live"]["skift"].items():
                tn = r["ny"]["skift"].get(sk)
                if not tl or not tn:
                    ugyldig.append("%s %s" % (navn, sk)); continue
                ml, mn = midt(tl), midt(tn)
                graense = ml + max(0.10 * ml, 15)
                linjer.append("%s %s: ny %d ms mod live %d (grænse %d)" % (navn, sk, mn, ml, graense))
                if mn > graense:
                    fejl.append("%s · %s: ny %d ms mod live %d ms (+%d) — grænsen er %d (+10 %% eller +15 ms)" % (navn, sk, mn, ml, mn - ml, graense))
        return fejl, linjer, ugyldig

if __name__ == "__main__":
    sys.exit(main())
