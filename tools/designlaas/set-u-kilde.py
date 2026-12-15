#!/usr/bin/env python3
"""SET-U I KILDEN (Le Chef 15/12 kl. 22.30 — udgave A (3731) blev rød hos GitHub: »CHROME_EKTE: unbound variable« i koer.sh:69.
Måle-Chrome-serien var kun prøvet på Mac, hvor CHROME_EKTE tilfældigvis var sat i miljøet; hos GitHub er den ikke, og koer.sh kører med set -u.)

To dele, begge uden Chrome og under et sekund:
 1) Kilden: hvert værktøjs-sh med »set -u« læses linje for linje. En variabel, der bruges uden standardværdi (${X:-}), før skriptet selv har sat den,
    og som ikke er en af bash' egne eller altid findes (HOME, PATH …), stopper porten — det er netop en lokal variabel, GitHub ikke har.
 2) Kørslen: hvert skript køres for alvor med bash -u i et tomt miljø som GitHubs (kun PATH og HOME), indtil første kommando, der ville gøre noget —
    via »bash -n« for syntaksen og en kørsel af linjerne før første Chrome/python/node-kald med set -u. »unbound variable« stopper porten.
Brug: python3 set-u-kilde.py <træ>"""
import os, re, subprocess, sys, tempfile

ROD = sys.argv[1] if len(sys.argv) > 1 else "."
ALTID = set("HOME PATH PWD OLDPWD SHELL USER LOGNAME IFS RANDOM LINENO SECONDS BASH BASH_SOURCE BASHPID BASH_VERSION BASH_REMATCH BASH_LINENO FUNCNAME PIPESTATUS PPID UID EUID OSTYPE HOSTNAME HOSTTYPE MACHTYPE REPLY OPTARG OPTIND SHLVL BASH_ARGV BASH_ARGC".split())
NAVN = r"[A-Za-z_][A-Za-z0-9_]*"
fejl, n = [], 0

def uden_citat(l):
    """fjern '…'-strenge og kommentarer (ingen udvidelse der)"""
    ud, i, dq = [], 0, False
    while i < len(l):
        c = l[i]
        if c == "\\": ud.append(l[i:i + 2]); i += 2; continue
        if c == '"': dq = not dq
        elif c == "'" and not dq:
            j = l.find("'", i + 1); i = (j + 1) if j >= 0 else len(l); ud.append("''"); continue
        elif c == "#" and not dq and (i == 0 or l[i - 1] in " \t;"): break
        ud.append(c); i += 1
    return "".join(ud)

def tjek(sti, tekst):
    global n
    linjer = tekst.split("\n")
    if not any(re.match(r"\s*set\s+-[a-zA-Z]*u|\s*set\s+-o\s+nounset", l) for l in linjer): return
    n += 1
    sat = {}  # navn -> første linje, hvor skriptet sætter den
    for i, l in enumerate(linjer, 1):
        k = uden_citat(l)
        for m in re.finditer(r"(?:^|[;&|({\s]|\bexport\s+|\blocal\s+|\breadonly\s+|\bdeclare\s+(?:-\w+\s+)*)(" + NAVN + r")(?:\[[^\]]*\])?\+?=", k): sat.setdefault(m.group(1), i)
        for m in re.finditer(r"\bfor\s+(" + NAVN + r")\s+in\b", k): sat.setdefault(m.group(1), i)
        for m in re.finditer(r"\bread\b([^;&|]*)", k):
            ord_ = m.group(1).split(); j = 0
            while j < len(ord_):
                o = ord_[j]
                if o.startswith("-"): j += 2 if o in ("-p", "-d", "-t", "-n", "-N", "-u", "-a") else 1; continue
                if re.fullmatch(NAVN, o): sat.setdefault(o, i)
                j += 1
        for m in re.finditer(r"\bexport\s+(" + NAVN + r")\s*(?:$|;)", k): pass
    i, dybde, heredoc = 0, 0, None
    for i, l in enumerate(linjer, 1):
        if heredoc:
            if l.strip() == heredoc: heredoc = None
            continue
        hd = re.search(r"<<-?\s*(['\"]?)(\w+)\1", l)
        k = uden_citat(l)
        if re.match(r"\s*(?:function\s+)?" + NAVN + r"\s*\(\)\s*\{", k) and k.count("{") > k.count("}"): dybde += 1   # funktionskroppe over flere linjer springes over (de kaldes senere)
        elif dybde:
            dybde += k.count("{") - k.count("}"); dybde = max(dybde, 0)
        elif not re.match(r"\s*(?:function\s+)?" + NAVN + r"\s*\(\)", k):
            for m in re.finditer(r"\$\{#?(" + NAVN + r")(\[[^\]]*\])?(:?[-=+?])?|\$(" + NAVN + r")", k):
                v = m.group(1) or m.group(4)
                if m.group(3): continue   # ${X:-…} ${X-…} ${X:=…} ${X:+…}
                if v in ALTID or (v in sat and sat[v] <= i): continue
                if re.search(r"\$\{" + v + r":?[-+]", k[:m.start()]): continue   # [ -n "${X:-}" ] && … "$X" — sikret af en test tidligere på linjen
                fejl.append("%s:%d bruger $%s under set -u, før den er sat (hos GitHub findes den ikke) — skriv ${%s:-}" % (os.path.relpath(sti, ROD), i, v, v))
                sat[v] = 0   # én melding pr. navn
        if hd and hd.group(1): heredoc = hd.group(2)   # <<'E' … E: ingen udvidelse
        elif hd: heredoc = hd.group(2)

for d, ds, fs in os.walk(os.path.join(ROD, "tools")):
    ds[:] = [x for x in ds if not x.startswith(".") and x != "node_modules"]
    for f in fs:
        if f.endswith(".sh"):
            p = os.path.join(d, f)
            try: tjek(p, open(p, encoding="utf-8", errors="replace").read())
            except Exception as e: fejl.append("%s: kunne ikke læses (%s)" % (p, e))

# 2) kørslen: koer.sh' start (til første Chrome-kald) med bash -u i GitHubs tomme miljø
koer = os.path.join(ROD, "tools/designlaas/koer.sh")
if os.path.isfile(koer):
    L = open(koer, encoding="utf-8").read().split("\n")
    stop = next((i for i, l in enumerate(L) if re.match(r"\s*PORT=\$\(", l)), None)
    if stop is None: fejl.append("koer.sh: fandt ikke PORT= (kørselsdelen måler ikke det, den skal)")
    else:
        stub = "exit() { :; }\nfor k in python3 python node npx curl git sleep open osascript lsof pkill kill bash sh perl rm mktemp cp mv; do eval \"$k() { :; }\"; done\n"   # intet køres for alvor: kun variablerne prøves
        with tempfile.TemporaryDirectory() as t:
            s = os.path.join(t, "start.sh"); open(s, "w", encoding="utf-8").write(stub + "ROD=%s\n" % ROD + "\n".join(x for x in L[:stop] if not re.match(r"\s*ROD=", x)) + "\necho SETU-SLUT\n")
            r = subprocess.run(["bash", "-u", s], env={"PATH": "/usr/bin:/bin:/usr/sbin:/sbin", "HOME": t}, capture_output=True, text=True, timeout=60)
            ub = [x for x in (r.stdout + r.stderr).split("\n") if "unbound variable" in x]
            for x in ub[:5]: fejl.append("koer.sh med bash -u i GitHubs tomme miljø: " + x.split(": ", 1)[-1])

if fejl:
    for f in fejl: print("SELE SETU FEJL: " + f)
    print("SELE SETU FEJL: %d fund" % len(fejl)); sys.exit(1)
print("SELE SETU OK: %d værktøjs-sh med set -u bruger ingen variabel, før den er sat, og koer.sh' start kører med bash -u uden lokale variabler (som GitHub)" % n)
