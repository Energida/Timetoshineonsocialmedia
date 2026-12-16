#!/usr/bin/env python3
"""SPÆRRE OPRYDNING (Ida 15/12 via Le Chef: »Ja, ryd op« + fast oprydning). Prøver ryd_arbejdskopier.py i en sandkasse med rigtige git-worktrees:
  fjernes:  gammel, ren worktree på en gren (grenen skal bagefter stadig findes)
  beholdes: ændret for nylig · ikke ren · en proces arbejder i den · en klon (.git er en mappe) · løsrevet HEAD med egen commit ·
            mappen Energida-byg-logs · en løs fil Energida-byg-x.py
Og fri disk: under 5 GB er ALARM (tjek_disk.vurder).
Kør: python3 tools/sikkerhedschefen/tjek_oprydning.py [sti/til/ryd_arbejdskopier.py]"""
import os, sys, time, shutil, signal, subprocess, tempfile
HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
SKRIPT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(HER, "ryd_arbejdskopier.py")

GIT_TID = "@%d +0000" % int(time.time() - 3 * 86400)

def g(*a, cwd=None):
    r = subprocess.run(["git"] + list(a), cwd=cwd, capture_output=True, text=True,
                       env=dict(os.environ, GIT_AUTHOR_NAME="t", GIT_AUTHOR_EMAIL="t@t", GIT_COMMITTER_NAME="t", GIT_COMMITTER_EMAIL="t@t", ENERGIDA_SECURITY_DEPLOY="1",
                                GIT_AUTHOR_DATE=GIT_TID, GIT_COMMITTER_DATE=GIT_TID))   # commits og reflog-linjer får git-tid 3 døgn tilbage
    if r.returncode: raise RuntimeError("git " + " ".join(a) + ": " + r.stderr.strip())
    return r.stdout.strip()

def gammel(d, dage=3):
    t = time.time() - dage * 86400
    for r, ds, fs in os.walk(d):
        for x in ds + fs:
            try: os.utime(os.path.join(r, x), (t, t), follow_symlinks=False)
            except OSError: pass
    os.utime(d, (t, t))

def main():
    fejl = []
    from sikkerhedschefen import tjek_disk
    if tjek_disk.vurder(4.2e9)[0] != "ALARM": fejl.append("4,2 GB fri gav ikke ALARM")
    if tjek_disk.vurder(14e9)[0] != "OK": fejl.append("14 GB fri gav ALARM")
    sand = tempfile.mkdtemp(prefix="oprydning-", dir=os.path.expanduser("~/Energida-byg-logs"))
    sove = None
    try:
        hoved = os.path.join(sand, "hovedrepo"); os.makedirs(hoved)
        g("init", "-q", "-b", "main", cwd=hoved); open(os.path.join(hoved, "a.txt"), "w").write("a\n"); g("add", ".", cwd=hoved); g("-c", "core.hooksPath=/dev/null", "commit", "-q", "-m", "a", cwd=hoved)
        W = lambda n: os.path.join(sand, "Energida-byg-" + n)
        for n in ("gammel", "ny", "beskidt", "iarbejde", "loesreven", "metaroert"): g("worktree", "add", "-q", "-b", "gren-" + n, W(n), cwd=hoved)
        # løsrevet HEAD med en commit, der kun findes her
        g("checkout", "-q", "--detach", cwd=W("loesreven")); open(os.path.join(W("loesreven"), "b.txt"), "w").write("b\n")
        g("add", ".", cwd=W("loesreven")); g("-c", "core.hooksPath=/dev/null", "commit", "-q", "-m", "kun her", cwd=W("loesreven")); g("branch", "-q", "-D", "gren-loesreven", cwd=hoved)
        open(os.path.join(W("beskidt"), "a.txt"), "a").write("ændret\n")
        shutil.copytree(hoved, W("klon"))   # en klon: .git er en mappe
        os.makedirs(W("logs")); open(os.path.join(W("logs"), "x.log"), "w").write("x")
        open(W("x.py"), "w").write("print(1)\n")
        for n in ("gammel", "beskidt", "iarbejde", "loesreven", "klon", "logs", "metaroert"): gammel(W(n))
        for n in ("gammel", "ny", "beskidt", "iarbejde", "loesreven"):   # git-mappens HEAD-tid er også »sidst ændret«
            gd = open(os.path.join(W(n), ".git")).read().split("gitdir:", 1)[1].strip()
            if n != "ny":
                for f in ("HEAD", "logs/HEAD", "index"):
                    p = os.path.join(gd, f)
                    if os.path.exists(p): t = time.time() - 3 * 86400; os.utime(p, (t, t))
        # METADATA RØRT (Le Chef 16/12: git skrev alle worktrees' logs/HEAD om kl. 21.41, og så ryddede værktøjet ingenting): en 3 dage gammel, ren
        # kopi, hvis .git/worktrees-post er rørt nu, er stadig gammel — den skal fjernes. Commit og reflog bærer git's egne (3 dage gamle) tidsstempler.
        gdm = open(os.path.join(W("metaroert"), ".git")).read().split("gitdir:", 1)[1].strip()
        for r_, ds_, fs_ in os.walk(gdm):
            for x in ds_ + fs_: os.utime(os.path.join(r_, x), None)
        os.utime(gdm, None)
        os.utime(W("x.py"), (time.time() - 9 * 86400,) * 2)
        sove = subprocess.Popen(["sleep", "300"], cwd=W("iarbejde"))
        time.sleep(0.5)
        r = subprocess.run(["python3", SKRIPT, "--rod", sand], capture_output=True, text=True, timeout=300)
        ud = r.stdout + r.stderr
        if r.returncode != 0: fejl.append("oprydningen sluttede med fejl: " + ud.strip()[-200:])
        if os.path.exists(W("gammel")): fejl.append("den gamle, rene worktree blev ikke fjernet")
        if os.path.exists(W("metaroert")): fejl.append("en gammel, ren worktree blev ikke fjernet, fordi dens .git/worktrees-post var rørt (alderen skal måles ved commit/reflog og filerne i kopien)")
        elif "gren-gammel" not in g("branch", "--list", "gren-gammel", cwd=hoved): fejl.append("grenen forsvandt med worktreeen")
        for n, hvorfor in (("ny", "ændret for nylig"), ("beskidt", "ikke ren"), ("iarbejde", "en proces arbejder i den"), ("loesreven", "løsrevet HEAD med egen commit"),
                           ("klon", "en klon"), ("logs", "logmappen")):
            if not os.path.isdir(W(n)): fejl.append("%s blev fjernet (%s)" % (os.path.basename(W(n)), hvorfor))
        if not os.path.exists(W("x.py")): fejl.append("en løs fil (Energida-byg-x.py) blev slettet")
        if "OPRYDNING:" not in ud or "GB fri" not in ud: fejl.append("sidste linje »OPRYDNING: … GB fri« mangler")
    except Exception as e:
        fejl.append("sandkassen kunne ikke bygges: %s" % e)
    finally:
        if sove: sove.kill(); sove.wait()
        shutil.rmtree(sand, ignore_errors=True)
    print("SELE OPRYDNING FEJL: " + " · ".join(fejl) if fejl else "SELE OPRYDNING OK: kun gamle, rene, ubrugte worktrees fjernes (med git worktree remove, grenen bevares); ALARM under 5 GB")
    return 1 if fejl else 0

if __name__ == "__main__":
    sys.exit(main())
