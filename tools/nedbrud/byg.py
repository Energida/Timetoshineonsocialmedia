#!/usr/bin/env python3
"""NEDBRUDSPORTEN · SELEN MED STORE DATA (Ida 1/12).

Bygger én mappe pr. udgave af appen: index-sele.html (appen med den huskende prøvebase i stedet for Supabase),
sele-db.json med de to store datasæt og 165 Instagram- og TikTok-inspirationer, og lokkesiden, som enhver
indlejring fra Instagram eller TikTok bliver sendt til (så en indlejring koster hukommelse her, som på telefonen).

  python3 tools/nedbrud/byg.py <repo> <mappe> [git-ref]

Uden git-ref bygges index.html, som den ligger. Med git-ref bygges den udgave, ref'en peger på (fx origin/produktion),
så den nye udgave kan sammenlignes med den, kunderne har nu — på samme maskine, i samme kørsel.
"""
import datetime, importlib.util, json, os, subprocess, sys, tempfile

HER = os.path.dirname(os.path.abspath(__file__))


def inspirationer(kode, n=165):
    """Som Acorns' 163 Instagram-indlejringer (Ny chefs bevis 1/12): mest Instagram-opslag og -reels, nogle TikTok."""
    ud = []
    for i in range(n):
        if i % 11 == 10:
            url = "https://www.tiktok.com/@nogen.anden/video/73%017d" % i
        elif i % 3 == 0:
            url = "https://www.instagram.com/reel/C%09dAbC/" % i
        else:
            url = "https://www.instagram.com/nogen.anden/p/C%09dAbC/" % i
        ud.append({"id": "nedbrud-insp-%d" % i, "kode": kode, "type": "link", "url": url, "note": "",
                   "created_at": "2026-11-%02dT10:00:00Z" % (1 + i % 28)})
    return ud


LOKKE = """<!doctype html><meta charset="utf-8"><title>lokkeside</title><body>
<script>
/* NEDBRUDSPORTENS LOKKESIDE: står i stedet for en Instagram- eller TikTok-indlejring. Den holder på hukommelse og lyd, som de rigtige gør
   (Ny chefs bevis 1/12: 319 rammer og 284 lydmotorer fra 163 indlejringer). Vises den, er der lagt en indlejring, ingen har trykket på. */
window.__LOKKE = [];
for (var i = 0; i < 24; i++) { var a = new Float64Array(65536); for (var j = 0; j < a.length; j += 512) a[j] = Math.random(); window.__LOKKE.push(a); }
try { window.__LYD = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
var c = document.createElement("canvas"); c.width = 1080; c.height = 1350; document.body.appendChild(c);
var g = c.getContext("2d"); g.fillStyle = "#ddd"; g.fillRect(0, 0, 1080, 1350);
</script>
"""


def main():
    rod, maal = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
    ref = sys.argv[3] if len(sys.argv) > 3 else ""
    spec = importlib.util.spec_from_file_location("bs", os.path.join(rod, "tools/designlaas/byg-sele.py"))
    bs = importlib.util.module_from_spec(spec); spec.loader.exec_module(bs)
    kilde = rod
    if ref:
        kilde = tempfile.mkdtemp(prefix="nedbrud-ref-")
        s = subprocess.run(["git", "-C", rod, "show", ref + ":index.html"], capture_output=True, text=True, check=True).stdout
        open(os.path.join(kilde, "index.html"), "w", encoding="utf-8").write(s)
        for n in os.listdir(rod):
            if n.startswith(".") or n == "index.html":
                continue
            os.symlink(os.path.join(rod, n), os.path.join(kilde, n))
    bs.byg(kilde, maal)
    # den huskende prøvebase (læser sele-db.json) i stedet for den tomme
    stub = open(os.path.join(rod, "tools/sikkerhedschefen/lag2/husk-stub.js"), encoding="utf-8").read()
    open(os.path.join(maal, "sb-stub.js"), "w", encoding="utf-8").write("window.__SELE_AABEN = true;\n" + stub)
    db = {}
    for navn in ("ideer", "kalender"):
        d = json.load(open(os.path.join(HER, "data", navn + ".json"), encoding="utf-8"))
        kode = d["content_ideer"][0]["kode"]
        # DATOERNE FØLGER MED TIDEN: datasættene er taget 1/12 2026; skubbes de ikke, er kalenderens uge tom om en måned, og ruten kan ikke finde en Story
        skub = (datetime.date.today() - datetime.date(2026, 12, 1)).days
        for r in d["content_ideer"]:
            try:
                if r.get("dato") and len(r["dato"]) >= 10:
                    r["dato"] = (datetime.date.fromisoformat(r["dato"][:10]) + datetime.timedelta(days=skub)).isoformat() + r["dato"][10:]
            except Exception:
                pass
        for t, r in d.items():
            db.setdefault(t, []).extend(r)
        db.setdefault("inspiration", []).extend(inspirationer(kode))
    open(os.path.join(maal, "sele-db.json"), "w", encoding="utf-8").write(json.dumps({"ls": {"SELE_DB": json.dumps(db, ensure_ascii=False), "SELE_LATENS": "20"}}))
    open(os.path.join(maal, "lokkeside.html"), "w", encoding="utf-8").write(LOKKE)
    v = subprocess.run(["grep", "-o", 'const APP_VERSION = "[0-9]*"', os.path.join(maal, "index-sele.html")], capture_output=True, text=True).stdout
    print("NEDBRUD BYGGET %s %s" % (v.split('"')[1] if '"' in v else "?", maal))


if __name__ == "__main__":
    main()
