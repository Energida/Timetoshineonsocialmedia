"""PORTENS RESULTAT SKRIVES VED GROEN OG ROED (Le Chef 14/12): koer.sh satte to EXIT-traps — den sidste (»trap ryd EXIT«) erstattede den, der skriver
port_resultat, saa morgentjekkets loefte 9 aldrig fik et resultat fra en rigtig maaling. Proeven koerer porten med PORT_PROEVE_SLUT=0 og =1 (porten
slutter lige efter opsaetningen af oprydningen) og en tom resultatmappe: exitkoden skal foeres igennem, og filen skal sige GROEN hhv. ROED.
Koer: python3 tools/sikkerhedschefen/tjek_portslut.py [repo]"""
import os, sys, json, glob, shutil, subprocess, tempfile
REPO = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def main():
    fejl = []
    sys.path.insert(0, os.path.join(REPO, "tools"))
    try:
        from sikkerhedschefen.lag2 import chromium
        c = os.environ.get("CHROME") or chromium()
    except Exception: c = os.environ.get("CHROME")
    for kode, forvent in ((0, "GROEN"), (1, "ROED")):
        m = tempfile.mkdtemp(prefix="portslut-")
        env = dict(os.environ, PORT_PROEVE_SLUT=str(kode), PORT_RESULTAT_MAPPE=m); env.pop("GITHUB_ACTIONS", None); env.pop("SELE_MAPPE", None)
        if c: env["CHROME"] = c
        try:
            p = subprocess.run(["bash", os.path.join(REPO, "tools/designlaas/koer.sh")], env=env, capture_output=True, text=True, timeout=240)
            if p.returncode != kode: fejl.append("exit %d gav exitkode %d" % (kode, p.returncode))
            f = glob.glob(os.path.join(m, "v*.json"))
            if not f: fejl.append("exit %d: intet resultat skrevet i port-resultater" % kode)
            else:
                d = json.load(open(f[0], encoding="utf-8"))
                if d.get("resultat") != forvent or d.get("exit") != kode: fejl.append("exit %d: resultatet siger %s/%s, ikke %s" % (kode, d.get("resultat"), d.get("exit"), forvent))
        except subprocess.TimeoutExpired: fejl.append("exit %d: porten stoppede ikke ved prøvekrogen inden 240 sek." % kode)
        finally: shutil.rmtree(m, ignore_errors=True)
    for f in fejl: print("SELE PORTSLUT FEJL: " + f)
    print("SELE PORTSLUT OK: resultatet skrives ved grøn og rød port" if not fejl else "SELE PORTSLUT FEJL: %d fund" % len(fejl))
    return 1 if fejl else 0

if __name__ == "__main__": sys.exit(main())
