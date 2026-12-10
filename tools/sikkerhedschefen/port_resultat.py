"""PORTENS RESULTAT (R10, sikkerhedsplanen del 1, Idas klik 9/12: »Må løfte 9 læse byggetrådens portresultat for samme udgave i stedet for at køre porten en gang til om morgenen?« → ja).
koer.sh kalder `python3 tools/sikkerhedschefen/port_resultat.py skriv <repo> <mappe> <exitkode>` til sidst (trap EXIT, kun på Macen).
Filen hedder v<udgave>-<aftryk af index.html>.json, så en tråd, der måler en patch, aldrig overskriver resultatet for den udgave, der faktisk lægges ud."""
import os, sys, json, hashlib, datetime, subprocess, re

MAPPE = os.path.expanduser("~/Energida-byg-logs/port-resultater")

def udgave_og_aftryk(repo):
    s = open(os.path.join(repo, "index.html"), "rb").read()
    m = re.search(rb'const APP_VERSION = "(\d+)"', s)
    return (m.group(1).decode() if m else "?"), hashlib.sha256(s).hexdigest()[:12]

def sti(repo, mappe=MAPPE):
    v, h = udgave_og_aftryk(repo)
    return os.path.join(mappe, f"v{v}-{h}.json")

def skriv(repo, mappe=MAPPE, kode=0):
    v, h = udgave_og_aftryk(repo)
    try: commit = subprocess.run(["git", "-C", repo, "rev-parse", "--short", "HEAD"], capture_output=True, text=True, timeout=10).stdout.strip() or "?"
    except Exception: commit = "?"
    os.makedirs(mappe, exist_ok=True)
    d = {"udgave": v, "aftryk": h, "commit": commit, "tid": datetime.datetime.now().strftime("%Y-%m-%dT%H:%M"), "resultat": "GROEN" if int(kode) == 0 else "ROED", "exit": int(kode)}
    p = sti(repo, mappe); tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False)
    os.replace(tmp, p)
    return p

if __name__ == "__main__":
    if len(sys.argv) == 5 and sys.argv[1] == "skriv": print(skriv(sys.argv[2], sys.argv[3], sys.argv[4]))
    else: print("brug: port_resultat.py skriv <repo> <mappe> <exitkode>"); sys.exit(2)
