#!/usr/bin/env python3
"""TESTSERVERE (Le Chef 28/12, REN FEJL · skærpelse af værktøjet): selens testserver. Serverer arbejdsmappen på 127.0.0.1:PORT
som »python3 -m http.server PORT --bind 127.0.0.1« — og lukker sig selv, når den, der startede den, er væk.
Før: 278 forældreløse servere på Macen (267 over en time gamle), fordi en EXIT-trap aldrig kører ved KILL (portkoe sender KILL 5 sek. efter TERM,
og et stoppet værktøjskald dræber skallen), og koer.sh havde ingen trap for INT. De holdt slettede arbejdskopier åbne, så disken ikke blev frigivet.
Brug: python3 sele-server.py PORT [PID]  — PID er den proces, serveren skal følge (standard: forælderen). Spærre: TESTSERVERE (tjek_testservere.py)."""
import sys, os, threading, time, http.server

port = int(sys.argv[1])
foelg = int(sys.argv[2]) if len(sys.argv) > 2 else os.getppid()
far = os.getppid()


def lever(pid):
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True


def vagt():
    while True:
        time.sleep(0.5)
        if os.getppid() != far or not lever(foelg):   # forælderen er væk (også efter KILL): serveren går med
            os._exit(0)


threading.Thread(target=vagt, daemon=True).start()


class Stille(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer(("127.0.0.1", port), Stille).serve_forever()
