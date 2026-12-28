#!/usr/bin/env python3
"""TESTSERVERE (Le Chef 28/12, REN FEJL · skærpelse af værktøjet, ingen prøves krav ændret):
efter et job må ingen testserver fra jobbet leve — heller ikke når jobbet stoppes med INT eller KILL.
Fundet 28/12: 278 forældreløse »python3 -m http.server N --bind 127.0.0.1« på Macen (267 over en time gamle, 9 over et døgn).
Ingen Chrome, intet netværk ud over 127.0.0.1, under 15 sek.

  Del 1 (kilden): koer.sh og hver gruppe, del_koer.py skriver fra den, starter kun selens server via sele-server.py (aldrig »-m http.server«),
                  og koer.sh har en trap for TERM, HUP og INT ved siden af EXIT-trappen.
  Del 2 (KILL):   serverlinjen fra koer.sh køres i en bash, der dræbes med KILL (som portkoe 5 sek. efter TERM): serveren skal være væk inden 3 sek.
  Del 3 (INT):    koer.sh' egne trap-linjer + serverlinjen, med »ryd« som i koer.sh; bashen får INT: den skal stoppe, og serveren skal være væk inden 3 sek.
Brug: python3 tjek_testservere.py <repo-rod>"""
import os, re, sys, time, socket, signal, shutil, subprocess, tempfile

ROD = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", ".."))
KOER = os.path.join(ROD, "tools/designlaas/koer.sh")
fejl, n = [], 0


def tjek(ok, t):
    global n
    n += 1
    if not ok:
        fejl.append(t)


def lever(pid):
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    try:   # en zombie (død, men ikke høstet) tæller ikke som levende
        st = subprocess.run(["ps", "-o", "stat=", "-p", str(pid)], capture_output=True, text=True).stdout.strip()
        return bool(st) and not st.startswith("Z")
    except Exception:
        return True


def svarer(port):
    s = socket.socket()
    s.settimeout(0.3)
    try:
        s.connect(("127.0.0.1", port))
        return True
    except OSError:
        return False
    finally:
        s.close()


def fri_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


kilde = open(KOER, encoding="utf-8").read()
linjer = kilde.split("\n")
srv = [l for l in linjer if not l.lstrip().startswith("#") and re.search(r"(http\.server|sele-server\.py)", l) and l.rstrip().endswith("&")]
sig = [l for l in linjer if re.match(r"\s*trap .*\b(INT)\b", l) and "portSlut" not in l]

# Del 1: kilden
tjek(len(srv) == 1, f"koer.sh har {len(srv)} linjer, der starter selens server (ventet 1)")
tjek(not any("-m http.server" in l for l in srv), "koer.sh starter selens server med »python3 -m http.server« — den lukker ikke sig selv, når porten dræbes")
tjek(bool(sig), "koer.sh har ingen trap for INT (TERM, HUP, INT) — INT stoppede porten uden at køre EXIT-trappen")
g = tempfile.mkdtemp(prefix="tjek-testservere-")
try:
    subprocess.run(["python3", os.path.join(ROD, "tools/hurtigspor/del_koer.py"), "skriv", g], capture_output=True, text=True, cwd=ROD)
    grupper = [f for f in os.listdir(g) if f.startswith("gruppe-") and f.endswith(".sh")]
    tjek(len(grupper) > 0, "del_koer.py skrev ingen grupper")
    for f in grupper:
        t = open(os.path.join(g, f), encoding="utf-8").read()
        st = [l for l in t.split("\n") if not l.lstrip().startswith("#") and re.search(r"(http\.server|sele-server\.py)", l) and l.rstrip().endswith("&")]
        if any("-m http.server" in l for l in st):
            fejl.append(f"{f} starter selens server med »python3 -m http.server«")
            n += 1
finally:
    shutil.rmtree(g, ignore_errors=True)


def koer(trap_linjer, signalet):
    """Starter en bash med (trap-linjer +) serverlinjen fra koer.sh i en tom mappe, sender signalet og ser, om serveren lever 3 sek. efter."""
    if not srv:
        return "ingen serverlinje"
    m = tempfile.mkdtemp(prefix="tjek-testservere-sele-")
    port, pidfil = fri_port(), os.path.join(m, "server.pid")
    open(os.path.join(m, "sele.html"), "w").write("ok")
    sh = "\n".join([f'ROD="{ROD}"', f"PORT={port}", f'MAAL="{m}"', 'cd "$MAAL" || exit 1']
                   + trap_linjer + [srv[0], "SERVER=$!", f'echo $SERVER > "{pidfil}"',
                                    "for i in $(seq 1 120); do sleep 0.25; done"])
    b = subprocess.Popen(["bash", "-c", sh], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    pid = None
    try:
        for _ in range(40):
            if os.path.exists(pidfil) and open(pidfil).read().strip():
                pid = int(open(pidfil).read().strip())
                if svarer(port):
                    break
            time.sleep(0.15)
        if not pid or not svarer(port):
            return "selvtjek: serveren svarede aldrig"
        os.kill(b.pid, signalet)
        for _ in range(30):
            time.sleep(0.1)
            if not lever(pid):
                break
        try:
            b.wait(timeout=1)
        except subprocess.TimeoutExpired:
            pass
        return None if not lever(pid) else f"serveren (pid {pid}) lever stadig 3 sek. efter {signal.Signals(signalet).name}" + ("" if b.poll() is not None else " — og porten kører videre")
    finally:
        for p in ([pid] if pid else []) + [b.pid]:
            try:
                os.kill(p, signal.SIGKILL)
            except Exception:
                pass
        try:
            b.wait(timeout=2)
        except Exception:
            pass
        shutil.rmtree(m, ignore_errors=True)


# Del 2: KILL (ingen trap kan køre — serveren skal selv gå med)
r = koer([], signal.SIGKILL)
tjek(r is None, f"KILL: {r}")
# Del 3: INT med koer.sh' egne trap-linjer og ryd som i koer.sh (portSlut kalder ryd, ryd stopper serveren)
r = koer(['ryd() { kill "$SERVER" >/dev/null 2>&1; }', "trap ryd EXIT"] + sig, signal.SIGINT)
tjek(r is None, f"INT: {r}")

print(("SELE TESTSERVERE FEJL: " + " ## ".join(fejl)) if fejl else f"SELE TESTSERVERE OK {n} tjek: selens testserver lukker sig selv, når porten stoppes — også ved KILL og INT")
sys.exit(1 if fejl else 0)
