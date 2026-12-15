#!/usr/bin/env python3
"""SPÆRRE SELERYD (Le Chef 15/12: disken løb tom — ca. 90 mapper tmp.* à 47 MB i $TMPDIR, én sele pr. Hurtigspor-gruppe, aldrig slettet).
1) Hvert gruppeskript, del_koer.py skriver, har oprydningsfælden (SELERYD) lige efter MAAL=.
2) En rigtig gruppe køres med sit eget TMPDIR; når selen står (sele.html), stoppes gruppen med TERM — bagefter må der ikke ligge en sele tilbage.
Kør: python3 tools/hurtigspor/tjek_seleryd.py [repo]"""
import os, re, sys, glob, time, shutil, signal, subprocess, tempfile
rod = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
fejl = []
arb = tempfile.mkdtemp(prefix="seleryd-", dir=os.path.expanduser("~/Energida-byg-logs"))
try:
    subprocess.run(["python3", os.path.join(rod, "tools/hurtigspor/del_koer.py"), "skriv", os.path.join(arb, "skript")], capture_output=True, check=True)
    gr = sorted(glob.glob(os.path.join(arb, "skript", "gruppe-*.sh")))
    if not gr: fejl.append("del_koer.py skrev ingen gruppeskripter")
    for g in gr:
        L = open(g, encoding="utf-8").read().split("\n")
        i = next((n for n, l in enumerate(L) if l.startswith("MAAL=")), None)
        if i is None: continue
        if not (i + 1 < len(L) and L[i + 1].startswith("trap ") and "EXIT" in L[i + 1] and "rm -rf" in L[i + 1]): fejl.append(os.path.basename(g) + ": ingen oprydningsfælde efter MAAL= (selen efterlades)")
    if gr:
        # macOS' mktemp lægger altid i brugerens egen T-mappe (TMPDIR ignoreres), så selen findes i gruppens egen linje »sele bygget i …«
        env = dict(os.environ, HURTIGSPOR_ROD=rod, CHROME=os.environ.get("CHROME", os.path.expanduser("~/Energida-byg-logs/maale-chrome/maale-chrome.sh"))); env.pop("SELE_MAPPE", None)
        ud = os.path.join(arb, "ud.txt")
        p = subprocess.Popen(["bash", gr[0]], cwd=rod, env=env, stdout=open(ud, "w"), stderr=subprocess.STDOUT)
        sele = None
        for _ in range(240):
            m = re.search(r"sele bygget i (\S+)", open(ud, encoding="utf-8", errors="replace").read())
            if m: sele = m.group(1); break
            if p.poll() is not None: break
            time.sleep(0.5)
        if not sele: fejl.append("gruppen byggede ingen sele at måle på: " + open(ud, encoding="utf-8", errors="replace").read()[-300:].replace("\n", " / "))
        elif p.poll() is not None: fejl.append("gruppen sluttede, før den kunne stoppes (prøven måler kun TERM undervejs)")
        p.send_signal(signal.SIGTERM)
        try: p.wait(timeout=200)
        except subprocess.TimeoutExpired: p.kill(); p.wait(); fejl.append("gruppen stoppede ikke inden 200 sek. efter TERM")
        time.sleep(1)
        if sele and os.path.exists(sele): fejl.append("en gruppe, der blev stoppet med TERM, efterlod sin sele (" + sele + ")"); shutil.rmtree(sele, ignore_errors=True)
    # VÆRKTØJERNE I LOGMAPPEN (Le Chef 15/12: »trap EXIT i en-proeve.py og koer-proeve.sh, så tmp.*-kopierne altid slettes«)
    L = os.path.expanduser("~/Energida-byg-logs")
    for f, krav in (("vaerktoej/en-proeve.py", ("atexit.register(shutil.rmtree, sele", "signal.SIGTERM")), ("mineredskaber2/koer-proeve.sh", ("trap '", "rm -rf \"$MAAL\"' EXIT", "TERM")),
                    ("vaerktoej/kun-probe-kunde.sh", ("rm -rf \"$MAAL\"' EXIT", "TERM"))):
        sti = os.path.join(L, f)
        if not os.path.exists(sti): continue
        t = open(sti, encoding="utf-8").read()
        mangler = [k for k in krav if k not in t]
        if mangler: fejl.append(f + ": ingen oprydning ved afslutning/TERM (" + ", ".join(mangler) + ")")
    ep = os.path.join(L, "vaerktoej/en-proeve.py")
    if os.path.exists(ep):   # en-proeve.py stoppes med TERM, mens den bygger/måler — dens en-proeve-*-mappe må ikke blive liggende
        foer = set(glob.glob(os.path.join(L, "en-proeve-*")))
        pr = os.path.join(arb, "vent.js"); open(pr, "w").write("setTimeout(function(){console.log('SELE VENT')}, 50000);")
        p = subprocess.Popen(["python3", ep, rod, pr], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ny_m = None
        for _ in range(120):
            n = set(glob.glob(os.path.join(L, "en-proeve-*"))) - foer
            if n and any(os.path.exists(os.path.join(x, "sele.html")) for x in n): ny_m = n; break
            if p.poll() is not None: break
            time.sleep(0.5)
        time.sleep(2); p.send_signal(signal.SIGTERM)
        try: p.wait(timeout=60)
        except subprocess.TimeoutExpired: p.kill(); p.wait(); fejl.append("en-proeve.py stoppede ikke inden 60 sek. efter TERM")
        time.sleep(1)
        if not ny_m: fejl.append("en-proeve.py byggede ingen sele at måle på")
        else:
            rest = [x for x in ny_m if os.path.exists(x)]
            if rest: fejl.append("en-proeve.py efterlod sin kopi efter TERM (" + ", ".join(os.path.basename(x) for x in rest) + ")"); [shutil.rmtree(x, ignore_errors=True) for x in rest]
finally:
    shutil.rmtree(arb, ignore_errors=True)
print("SELE SELERYD FEJL: " + " · ".join(fejl) if fejl else "SELE SELERYD OK: hver gruppe og en-proeve/koer-proeve/kun-probe-kunde rydder sin kopi, også når den stoppes")
sys.exit(1 if fejl else 0)
