#!/usr/bin/env python3
"""RYDBESKYT (Le Chef 17/12: morgentjekket kørte ikke kl. 06.31 — engangsoprydningen 16/12 kl. 09.46 fjernede ~/Energida-sikkerhedstjek med `git worktree remove`,
fordi den var en ren worktree uden lås og ikke stod på listen over kopier, der aldrig røres).
Prøven laver en ren, gammel worktree i en midlertidig mappe for hvert beskyttet navn (morgentjekkets mappe) og kræver, at oprydningens vurder() BEHOLDER den —
også uden lås, uden alder og uden proces. Til sammenligning skal en almindelig gammel kopi (Energida-byg-proeve) stadig kunne fjernes, så prøven ikke består ved at alt beholdes.
Brug: python3 test_ryd_beskyttet.py [sti/til/ryd_arbejdskopier.py …]   (uden sti: repoets egen). Sidste linje: »SELE RYDBESKYT OK/FEJL …«."""
import os, sys, time, tempfile, subprocess, importlib.util, shutil

BESKYTTEDE = ["Energida-sikkerhedstjek"]

def git(*a, cwd=None, env=None):
    e = dict(os.environ, GIT_AUTHOR_DATE="2020-01-01T00:00:00", GIT_COMMITTER_DATE="2020-01-01T00:00:00", GIT_CONFIG_NOSYSTEM="1", HOME=os.environ.get("HOME", ""))
    if env: e.update(env)
    r = subprocess.run(["git"] + list(a), cwd=cwd, capture_output=True, text=True, env=e)
    if r.returncode: raise RuntimeError("git %s: %s" % (" ".join(a), r.stderr.strip()))
    return r.stdout

def gammel(d):
    t = time.time() - 30 * 86400
    for r, ds, fs in os.walk(d):
        for x in ds + fs:
            try: os.utime(os.path.join(r, x), (t, t), follow_symlinks=False)
            except OSError: pass
    os.utime(d, (t, t))

def lav_kopi(rod, hoved, navn):
    d = os.path.join(rod, navn)
    git("worktree", "add", "-q", "--detach", d, "main", cwd=hoved)
    # reflog'en for kopien får gamle tidsstempler (vurder måler commit og skift ved git's egne tidsstempler)
    gammel(d); return d

def maal(sti):
    spec = importlib.util.spec_from_file_location("ryd_%d" % abs(hash(sti)), sti); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    fejl, n = [], 0
    rod = tempfile.mkdtemp(prefix="rydbeskyt-", dir=os.path.expanduser("~/Energida-byg-logs") if os.path.isdir(os.path.expanduser("~/Energida-byg-logs")) else None)
    try:
        hoved = os.path.join(rod, "hoved"); os.makedirs(hoved)
        git("init", "-q", "-b", "main", cwd=hoved); git("config", "user.email", "proeve@eksempel.invalid", cwd=hoved); git("config", "user.name", "Proeve", cwd=hoved)
        open(os.path.join(hoved, "a.txt"), "w").write("a\n"); git("add", "a.txt", cwd=hoved); git("commit", "-q", "-m", "proeve", cwd=hoved)
        graense = time.time() - 2 * 86400
        alm = lav_kopi(rod, hoved, "Energida-byg-proeve")
        n += 1; g = m.vurder(alm, graense, [])
        if g is not None: fejl.append("en almindelig gammel kopi bliver beholdt (%s) — prøven måler ikke oprydningen" % g)
        for navn in BESKYTTEDE:
            d = lav_kopi(rod, hoved, navn)
            n += 1; g = m.vurder(d, graense, [])
            if g is None: fejl.append("%s ville blive fjernet (ren worktree uden lås) — morgentjekkets mappe skal altid beholdes" % navn)
            # også med en anden sti foran (fx /private/var/… eller en anden hjemmemappe)
            n += 1; g = m.vurder(d + os.sep, graense, []) if os.path.isdir(d + os.sep) else "x"
            if g is None: fejl.append("%s/ (med skråstreg) ville blive fjernet" % navn)
    finally:
        shutil.rmtree(rod, ignore_errors=True)
    return fejl, n

def main(argv):
    stier = argv or [os.path.join(os.path.dirname(os.path.abspath(__file__)), "ryd_arbejdskopier.py")]
    alle, n = [], 0
    for s in stier:
        f, k = maal(s); n += k; alle += ["%s: %s" % (os.path.basename(s), x) for x in f]
    print("SELE RYDBESKYT FEJL (%d fund): %s" % (len(alle), " ¦ ".join(alle)) if alle else "SELE RYDBESKYT OK (%d tjek)" % n)
    return 1 if alle else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
