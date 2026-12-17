#!/usr/bin/env python3
"""FAST OPRYDNING AF GAMLE ARBEJDSKOPIER (Ida 15/12 via Le Chef: »Ja, ryd op« — disken løb tom igen; Le Chef fjernede 35 rene worktrees i hånden).
Køres hver nat fra Sikkerhedstjekket. En mappe ~/Energida-byg-* fjernes KUN når ALT dette holder:
  1) den er en git-worktree (.git er en FIL, ikke en mappe — en klon røres aldrig),
  2) intet i den er ændret i 2 døgn (nyeste ændringstid på en fil i kopien, og dens seneste commit/skift — målt ved reflog- og commit-tidsstempler, ikke metadatafilernes ændringstid),
  3) git status er ren (intet ændret, intet nyt),
  4) ingen proces har sin arbejdsmappe i den,
  5) dens commit findes på en gren eller et mærke (en løsrevet HEAD med egne commits fjernes ikke — de ville gå tabt).
Den fjernes KUN med `git worktree remove` (aldrig --force, aldrig rm), så grenen bevares. Aldrig Energida-byg-logs, aldrig løse filer.
Brug: python3 ryd_arbejdskopier.py [--proeve] [--rod DIR] [--dage N]     (--proeve fjerner intet, siger kun hvad der ville ske)
Sidste linje: »OPRYDNING: fjernet N · beholdt M · X GB fri«."""
import os, sys, glob, time, shutil, subprocess

ALDRIG = {"Energida-byg-logs"}
BESKYTTET = {"Energida-sikkerhedstjek"}   # RYDBESKYT (Le Chef 17/12): morgentjekkets mappe — engangsoprydningen 16/12 fjernede den, og tjekket kørte ikke 17/12 kl. 06.31. Fjernes aldrig, uanset lås, alder og status

def sh(args, **kw):
    env = dict(os.environ, GIT_OPTIONAL_LOCKS="0")   # git status må ikke skrive i indekset (ellers ændrer tjekket selv tiden i pkt. 2)
    return subprocess.run(args, capture_output=True, text=True, env=env, **kw)

def git_mappe(d):
    try:
        t = open(os.path.join(d, ".git"), encoding="utf-8").read()
        if not t.startswith("gitdir:"): return None
        g = t.split("gitdir:", 1)[1].strip()
        return g if os.path.isabs(g) else os.path.normpath(os.path.join(d, g))
    except Exception: return None

def nyeste(*mapper):
    n = 0.0
    for m in mapper:
        if not m or not os.path.isdir(m): continue
        try: n = max(n, os.lstat(m).st_mtime)
        except OSError: pass
        for r, ds, fs in os.walk(m):
            for x in ds + fs:
                try: n = max(n, os.lstat(os.path.join(r, x)).st_mtime)
                except OSError: pass
    return n

def sidste_skift(d, g):
    """Tidspunktet for kopiens seneste commit eller skift: nyeste tidsstempel i dens reflog (logs/HEAD — git skriver selve tiden i hver linje)
    og HEAD-commits egen tid. Filernes ændringstid i .git/worktrees/<navn> bruges ikke; den flytter sig, når git rydder op eller reparerer."""
    n = 0.0
    try:
        for l in open(os.path.join(g, "logs", "HEAD"), encoding="utf-8", errors="replace"):
            hoved = l.split("\t", 1)[0].split()
            if len(hoved) >= 2 and hoved[-2].isdigit(): n = max(n, float(hoved[-2]))
    except OSError: pass
    c = sh(["git", "-C", d, "log", "-1", "--format=%ct", "HEAD"]).stdout.strip()
    if c.isdigit(): n = max(n, float(c))
    return n

def cwd_mapper():
    """Alle processers arbejdsmappe (lsof -d cwd). Kan lsof ikke køres, er svaret None — så fjernes intet."""
    try: p = sh(["lsof", "-a", "-d", "cwd", "-Fn"], timeout=60)
    except Exception: return None
    if p.returncode not in (0, 1) or not p.stdout: return None
    return [os.path.realpath(l[1:]) for l in p.stdout.splitlines() if l.startswith("n")]

def vurder(d, graense, cwds):
    """Returnerer None, hvis mappen må fjernes, ellers grunden til at den bliver."""
    navn = os.path.basename(os.path.normpath(d))
    if navn in BESKYTTET: return "beskyttet (morgentjekkets mappe)"
    if navn in ALDRIG: return "aldrig (logmappen)"
    if os.path.islink(d) or not os.path.isdir(d): return "ikke en mappe"
    if not os.path.exists(os.path.join(d, ".git")): return "ikke en git-kopi"
    if os.path.isdir(os.path.join(d, ".git")): return "en klon (.git er en mappe)"
    g = git_mappe(d)
    if not g or not os.path.isdir(g): return "worktreeens git-mappe findes ikke"
    if os.path.exists(os.path.join(g, "locked")): return "låst worktree"
    t = nyeste(d)   # filerne i kopien selv; git-mappens indeks tæller ikke (et git status andetsteds fra opdaterer det uden at noget er ændret)
    # en commit eller et skift i kopien tæller — men målt ved git's egne TIDSSTEMPLER, ikke ved metadatafilernes ændringstid (Le Chef 16/12:
    # 239 af 268 kopier fik ændringstid kl. 21.41 i går, fordi git skrev alle worktrees' logs/HEAD om — så ryddede værktøjet ingenting).
    t = max(t, sidste_skift(d, g))
    if t > graense: return "ændret for %.1f døgn siden" % ((time.time() - t) / 86400)
    st = sh(["git", "-C", d, "status", "--porcelain", "--untracked-files=all"])
    if st.returncode != 0: return "git status kunne ikke læses"
    if st.stdout.strip(): return "git status er ikke ren (%d linjer)" % len(st.stdout.strip().splitlines())
    if cwds is None: return "kunne ikke se processernes arbejdsmapper"
    rd = os.path.realpath(d)
    if any(c == rd or c.startswith(rd + os.sep) for c in cwds): return "en proces arbejder i den"
    h = sh(["git", "-C", d, "rev-parse", "HEAD"]).stdout.strip()
    if not h: return "HEAD kunne ikke læses"
    paa = sh(["git", "-C", d, "for-each-ref", "--contains", h, "--format=%(refname)", "refs/heads", "refs/tags", "refs/remotes"]).stdout.strip()
    if not paa: return "dens commit findes ikke på nogen gren (ville gå tabt)"
    return None

def fri_gb(sti=os.path.expanduser("~")):
    return shutil.disk_usage(sti).free / 1e9

def main(argv):
    proeve = "--proeve" in argv
    rod = argv[argv.index("--rod") + 1] if "--rod" in argv else os.path.expanduser("~")
    dage = float(argv[argv.index("--dage") + 1]) if "--dage" in argv else 2.0
    graense = time.time() - dage * 86400
    cwds = cwd_mapper()
    fjernet, beholdt = [], []
    for d in sorted(glob.glob(os.path.join(rod, "Energida-byg-*"))):
        if not os.path.isdir(d) or os.path.islink(d): continue   # løse filer (.py/.js/.sh) røres aldrig
        grund = vurder(d, graense, cwds)
        if grund: beholdt.append((d, grund)); continue
        if proeve: fjernet.append(d); print("VILLE FJERNE " + d); continue
        r = sh(["git", "-C", d, "worktree", "remove", d])   # aldrig --force: git nægter selv, hvis noget er ændret
        if r.returncode == 0 and not os.path.exists(d): fjernet.append(d); print("FJERNET " + d)
        else: beholdt.append((d, "git worktree remove nægtede: " + (r.stderr.strip().splitlines() or ["?"])[-1]))
    for d, g in beholdt: print("BEHOLDT %s — %s" % (d, g))
    print("OPRYDNING%s: fjernet %d · beholdt %d · %.1f GB fri" % (" (prøve, intet fjernet)" if proeve else "", len(fjernet), len(beholdt), fri_gb(rod)))
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
