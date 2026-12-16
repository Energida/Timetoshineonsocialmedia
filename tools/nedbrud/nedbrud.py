#!/usr/bin/env python3
"""NEDBRUDSPORTEN (Ida 1/12: »aldrig nedbrud« · Ny chefs bevis: iPhonen dræbte appen to gange, fordi Inspiration lagde 163 Instagram-indlejringer ind).

Kører kundeappen som en telefon med to store datasæt (dine 486 idéer og en kalender med 175 opslag, begge med 165 Instagram- og
TikTok-inspirationer) og trykker sig gennem Forside → Idébanken (rul) → idé → Kalenderen (rul) → Story → Tilbage → opslag → Tilbage
to gange. Den nye udgave måles på samme maskine i samme kørsel som den udgave, kunderne har nu (origin/produktion).

PORTEN STOPPER, når den nye udgave:
  1. RAMMER   har mere end 2 rammer (iframes) på en side, eller henter noget fra Instagram eller TikTok, uden at nogen har trykket på det
  2. NEDBRUD  går ned, eller en del af ruten ikke kan findes
  3. HUKOMMELSE bruger mere end 450 MB, eller runde 2 slutter mere end 30 MB over runde 1 (den holder fast i noget)
  4. FART     har et tryk med en blok over 500 ms (måles på Macen; GitHubs maskine er langsommere og måles kun mod forrige udgave),
              eller hele ruten blokerer mere end 10 % (og mindst 200 ms; to kørsler af samme udgave svinger op til ca. 10 %, målt 1/12) længere end den udgave, kunderne har nu
  5. RO       ikke falder til ro: siden ændrer sig stadig eller tegner stadig 4,5–6,5 sek. efter et tryk (en sløjfe)
Efterarbejde, der stopper af sig selv inden 4,5 sek., står som fund i rapporten, men stopper ikke porten.

  python3 tools/nedbrud/nedbrud.py <repo> [--ref origin/produktion] [--ud fil.json]      (CHROME=<sti> i miljøet)
Slutter med 0 ved »NEDBRUD OK«, ellers 1.
"""
import json, os, shutil, socket, subprocess, sys, tempfile, time

HER = os.path.dirname(os.path.abspath(__file__))
GRAENSE_MB, VOKS_MB, BLOK_MS, FART_PCT, FART_MIN_MS, SEN_MS, MAKS_RAMMER = 450, 30, 500, 10, 200, 4500, 2
JS_VOKS_MB, DOM_VOKS = 3, 100   # 16/12: runde 2 maa hoejst holde 3 MB JavaScript og 100 elementer mere end runde 1 efter oprydningen (maalt: +1 MB, +3 elementer)
PAA_GITHUB = os.environ.get("GITHUB_ACTIONS") == "true"
DATASAET = [("kalender", "NEDBRUDKALENDER", "fuld"), ("ideer", "NEDBRUDIDEER", "ideer")]
# KENDT OVER GRÆNSEN (1/12, målt på v3494 — den udgave, kunderne har): et tryk på en idé med 486 idéer blokerer 579–682 ms på Macen. Årsagen er målt:
# appens 370 CSS-regler med :has() får hver ændring til at regne stilen om for ca. 7.000 elementer (ca. 30 ms), og åbningen af en idé gør det ca. 28 gange.
# Rettelsen er næste punkt i byggekøen. Til den er ude, må netop dette tryk ligge op til LOFTET — aldrig over — og det står i rapporten hver gang.
# Linjen slettes, når rettelsen er lagt ud; så gælder 500 ms også her.
KENDT = {("ideer", "en idé"): 700}


def node_kald():
    for flag in ([], ["--experimental-websocket"]):
        try:
            if subprocess.run(["node"] + flag + ["-e", "if(typeof WebSocket==='undefined')process.exit(1)"], capture_output=True).returncode == 0:
                return ["node"] + flag
        except FileNotFoundError:
            return None
    return None


def git(rod, *a):
    return subprocess.run(["git", "-C", rod] + list(a), capture_output=True, text=True)


def version(fil):
    s = open(fil, encoding="utf-8").read()
    i = s.find('const APP_VERSION = "')
    return s[i + 21:s.find('"', i + 21)] if i > -1 else "?"


def trin(r):
    return (r.get("runde1", {}).get("trin", []) or []) + (r.get("runde2", {}).get("trin", []) or [])


def dom(ny, forrige, navn):
    """Returnerer (fejl, fund, tal) for ét datasæt."""
    fejl, fund = [], []
    t = trin(ny)
    if not t:
        return ["%s: ruten kom ikke i gang" % navn], fund, {}
    for x in t:
        if not x.get("fundet"):
            fejl.append("%s · %s: kunne ikke findes — ruten er brudt, så resten kan ikke måles" % (navn, x["navn"]))
    for s in ny.get("sidefejl", []):
        (fejl if "GIK NED" in s else fund).append("%s · fejl i siden: %s" % (navn, s))
    # 1 RAMMER
    mr = max([x.get("rammer", 0) for x in t] or [0])
    if mr > MAKS_RAMMER:
        fejl.append("%s · %d rammer (iframes) på én side — højst %d" % (navn, mr, MAKS_RAMMER))
    ude = [x for x in t if x.get("rammer_udefra")]
    if ude:
        fejl.append("%s · %s har %d rammer udefra (Instagram/TikTok), uden at nogen har trykket" % (navn, ude[0]["navn"], ude[0]["rammer_udefra"]))
    if ny.get("udefra"):
        u = ny["udefra"]
        fejl.append("%s · %d hentninger fra Instagram/TikTok uden tryk (første ved »%s«)" % (navn, len(u), u[0].get("trin", "")))
    # 3 HUKOMMELSE
    top, r1, r2 = ny.get("top_hukommelse", 0), ny.get("runde1", {}).get("hukommelse_efter", 0), ny.get("runde2", {}).get("hukommelse_efter", 0)
    if top > GRAENSE_MB:
        fejl.append("%s · hukommelsen nåede %d MB — grænsen er %d" % (navn, top, GRAENSE_MB))
    if r2 - r1 > VOKS_MB:
        fejl.append("%s · runde 2 sluttede %d MB over runde 1 (%d → %d) — højst %d" % (navn, r2 - r1, r1, r2, VOKS_MB))
    j1, j2 = ny.get("runde1", {}).get("js_mb"), ny.get("runde2", {}).get("js_mb")
    d1, d2 = ny.get("runde1", {}).get("dom"), ny.get("runde2", {}).get("dom")
    if not j1 or not j2:
        fejl.append("%s · JavaScript-hukommelsen blev ikke målt efter runderne" % navn)
    elif j2 - j1 > JS_VOKS_MB:
        fejl.append("%s · siden holder fast i JavaScript: runde 2 sluttede %.1f MB over runde 1 (%.1f → %.1f) — højst %d" % (navn, j2 - j1, j1, j2, JS_VOKS_MB))
    if d1 and d2 and d2 - d1 > DOM_VOKS:
        fejl.append("%s · siden holder fast i elementer: runde 2 sluttede med %d flere end runde 1 (%d → %d) — højst %d" % (navn, d2 - d1, d1, d2, DOM_VOKS))
    # 4 FART
    lang = sorted([x for x in t if x.get("blok", 0) > BLOK_MS], key=lambda x: -x["blok"])
    for x in [x for x in lang if KENDT.get((navn, x["navn"].split(": ", 1)[-1]), 0) >= x["blok"]]:
        fund.append("%s · %s blokerede %d ms — KENDT over grænsen %d (loft %d ms, til rettelsen er ude)" % (navn, x["navn"], x["blok"], BLOK_MS, KENDT[(navn, x["navn"].split(": ", 1)[-1])]))
    lang = [x for x in lang if KENDT.get((navn, x["navn"].split(": ", 1)[-1]), 0) < x["blok"]]
    for x in lang[:3]:
        (fund if PAA_GITHUB else fejl).append("%s · %s blokerede %d ms — højst %d%s" % (navn, x["navn"], x["blok"], BLOK_MS, " (GitHubs maskine: kun i rapporten)" if PAA_GITHUB else ""))
    # SAMMENLIGN KUN DE TRIN, BEGGE UDGAVER GENNEMFØRTE (2/12, GitHub #1405–1408): v3494 gik i stå hos GitHub ved »et opslag«, og alle trin
    # derefter stod til 0 ms — så den gamle så hurtigere ud, fordi den gjorde mindre (trin-udskriften i #1408: »et opslag: ny 574 ms · forrige 0 ms«;
    # de fem trin, begge nåede, var 2772 mod 2771 ms). Grænserne (FART_PCT, FART_MIN_MS) er uændrede; kun grundlaget er rettet: et trin tælles kun,
    # når begge udgaver fandt det, og den forrige udgave stadig målte noget (efter dens sidste trin med tid er den gået i stå).
    tf = trin(forrige) if forrige else []
    sidst_f = max([i for i, y in enumerate(tf) if y.get("blokke_i_alt", 0) > 0] or [-1])
    # 10/12 (Idas klik »Ja, ret prøven«): 3566 åbner ikke »et opslag« (0 ms, intet sker), mens den nye udgave gør (109/116 ms), og bagefter måler den gamle
    # igen — så reglen herover så den ikke som gået i stå. Et trin, hvor den gamle udgave blokerede 0 ms og den nye arbejdede, tælles heller ikke med; det står som fund.
    par = [(x, tf[i]) for i, x in enumerate(t) if i <= sidst_f and x.get("fundet") and tf[i].get("fundet") and not (tf[i].get("blokke_i_alt", 0) == 0 and x.get("blokke_i_alt", 0) > 0)]
    tomme_f = [x.get("navn", "?") for i, x in enumerate(t) if i <= sidst_f and i < len(tf) and x.get("fundet") and tf[i].get("fundet") and tf[i].get("blokke_i_alt", 0) == 0 and x.get("blokke_i_alt", 0) > 0]
    if tomme_f:
        fund.append("%s · udgaven, kunderne har nu, blokerede 0 ms i %d trin, hvor den nye arbejdede (fx »%s«) — de tælles ikke med i sammenligningen" % (navn, len(tomme_f), tomme_f[0]))
    sum_ny = sum(x.get("blokke_i_alt", 0) for x, _ in par) if forrige else sum(x.get("blokke_i_alt", 0) for x in t)
    sum_f = sum(y.get("blokke_i_alt", 0) for _, y in par) if forrige else None
    mangler_f = [x.get("navn", "?") for i, x in enumerate(t) if x.get("fundet") and not (i <= sidst_f and i < len(tf) and tf[i].get("fundet"))] if forrige else []
    if mangler_f:
        fund.append("%s · udgaven, kunderne har nu, gennemførte ikke %d trin (fx »%s«) — de tælles ikke med i sammenligningen" % (navn, len(mangler_f), mangler_f[0]))
    if sum_f is not None and sum_ny > sum_f * (1 + FART_PCT / 100.0) and sum_ny - sum_f >= FART_MIN_MS:
        fejl.append("%s · hele ruten blokerede %d ms mod %d ms i udgaven, kunderne har nu (+%d %%)" % (navn, sum_ny, sum_f, round(100.0 * (sum_ny - sum_f) / max(1, sum_f))))
    # 5 RO
    for x in t:
        sen = x.get("uro_sen", 0)
        if sen or x.get("tegnekald_sen", 0):
            # GITHUBS MASKINE (7/12, kørslerne af 3520 og 3521): »en idé« tog 3076 ms dér mod 630 på Macen, så sidens efterarbejde gled ind i vinduet 4,5–6,5 sek.
            # Målt på Macen med 3× og 4× langsommere maskine: 3519 (grøn hos GitHub) og 3520/3521 er ens. Det er maskinens fart, ikke udgaven.
            # Samme regel som blokeringsgrænsen ovenfor: en ren tidsgrænse dømmes på Macen (porten køres altid dér før skub); hos GitHub står den kun i rapporten.
            (fund if PAA_GITHUB else fejl).append("%s · %s: siden falder ikke til ro (stadig ændringer eller tegning %s sek. efter trykket: %s)%s" % (navn, x["navn"], "4,5–6,5", ", ".join(x.get("uro_hvor", [])[:2]) or "tegnekald", " (GitHubs maskine: kun i rapporten)" if PAA_GITHUB else ""))
        elif x.get("uro"):
            fund.append("%s · %s: efterarbejde %s ms efter trykket (%s)" % (navn, x["navn"], "–".join(str(v) for v in x.get("uro_tid", [])), ", ".join(x.get("uro_hvor", [])[:2])))
    tal = {"top_mb": top, "runde1_mb": r1, "runde2_mb": r2, "js1_mb": j1 or 0, "js2_mb": j2 or 0, "dom1": d1 or 0, "dom2": d2 or 0, "maks_rammer": mr, "laengste_blok_ms": max([x.get("blok", 0) for x in t] or [0]),
           "blok_i_alt_ms": sum_ny, "blok_i_alt_forrige_ms": sum_f}
    return fejl, fund, tal


def main():
    rod = os.path.abspath(sys.argv[1])
    a = sys.argv[2:]
    ref = a[a.index("--ref") + 1] if "--ref" in a else "origin/produktion"
    udfil = a[a.index("--ud") + 1] if "--ud" in a else ""
    chrome = os.environ.get("CHROME", "")
    if not chrome:
        print("NEDBRUD FEJL: ingen Chrome (sæt CHROME=sti)"); return 1
    node = node_kald()
    if not node:
        print("NEDBRUD FEJL: Node har ingen WebSocket, heller ikke med --experimental-websocket — porten kan ikke måle"); return 1
    mappe = tempfile.mkdtemp(prefix="nedbrud-")
    try:
        subprocess.run([sys.executable, os.path.join(HER, "byg.py"), rod, os.path.join(mappe, "ny")], check=True, capture_output=True)
        har_forrige = git(rod, "cat-file", "-e", ref + ":index.html").returncode == 0
        if har_forrige:
            subprocess.run([sys.executable, os.path.join(HER, "byg.py"), rod, os.path.join(mappe, "forrige"), ref], check=True, capture_output=True)
            if open(os.path.join(mappe, "forrige", "index-sele.html"), "rb").read() == open(os.path.join(mappe, "ny", "index-sele.html"), "rb").read():
                har_forrige = False   # samme udgave: intet at sammenligne med
        vny = version(os.path.join(mappe, "ny", "index-sele.html"))
        vf = version(os.path.join(mappe, "forrige", "index-sele.html")) if har_forrige else ""
        s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
        srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=mappe, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.0)
        resultat = {"version": vny, "forrige": vf, "ref": ref if har_forrige else "", "maskine": "github" if PAA_GITHUB else "lokal", "datasaet": {}}
        alle_fejl, alle_fund = [], []
        try:
            # OPVARMNING (1/12, målt på GitHub i v3495-kørslen #1405): den FØRSTE rute efter de andre målinger var 2,8 gange langsommere end resten
            # (kalender ny 8156/8242 ms mod forrige 2834/2944 ms, begge forsøg) — uanset udgave, fordi Chrome og maskinen er kolde. Lokalt var de ens.
            # Derfor køres én rute først, som ikke tælles med, så ny og forrige måles på en varm maskine.
            # Rettet 1/12 (GitHub-kørslen af 3496, #1406): opvarmningen kørte kun »forrige«, og »ny« var stadig 2,5 gange langsommere på den FØRSTE rute
            # (kalender 12526 mod 4905 ms), mens idé-ruten bagefter var ens (ca. 14.900 ms begge). Lokalt var de ens, også 4 gange langsommere og på UTC.
            # Det kolde er altså første åbning af HVER udgave — derfor varmes begge udgaver op.
            for hvem in (["ny", "forrige"] if har_forrige else ["ny"]):
                try:
                    kold = os.path.join(mappe, "opvarmning-%s.json" % hvem)
                    subprocess.run(node + [os.path.join(HER, "rute.mjs"), chrome, "http://127.0.0.1:%d/%s/index-sele.html?selekode=%s" % (port, hvem, DATASAET[0][1]), kold, DATASAET[0][2]],
                                   capture_output=True, text=True, timeout=600)
                    print("NEDBRUD OPVARMNING: én rute kørt først på %s, tælles ikke med" % hvem)
                except Exception as e:
                    print("NEDBRUD OPVARMNING: %s sprunget over (%s)" % (hvem, type(e).__name__))
            for navn, kode, slags in DATASAET:
                r = {}
                for hvem in (["ny", "forrige"] if har_forrige else ["ny"]):
                    ud = os.path.join(mappe, "%s-%s.json" % (hvem, navn))
                    url = "http://127.0.0.1:%d/%s/index-sele.html?selekode=%s" % (port, hvem, kode)
                    p = subprocess.run(node + [os.path.join(HER, "rute.mjs"), chrome, url, ud, slags], capture_output=True, text=True, timeout=600)
                    if not os.path.exists(ud):
                        print("NEDBRUD FEJL: %s (%s) gav ingen måling — sidste linjer: %s" % (navn, hvem, " | ".join((p.stdout + p.stderr).strip().splitlines()[-3:])))
                        r[hvem] = {}
                        continue
                    r[hvem] = json.load(open(ud, encoding="utf-8"))
                    print("NEDBRUD %s %s (v%s): %s" % (navn, hvem, vny if hvem == "ny" else vf, (p.stdout.strip().splitlines() or ["?"])[-1]))
                # TRIN FOR TRIN (2/12): GitHub #1405–1407 målte kalender-ruten 2,8 gange langsommere i ny, men ikke Macen (heller ikke 4x langsommere,
                # på UTC eller med GitHubs Chromium 129). Derfor skrives hvert trin i loggen, så det langsomme trin kan ses — grænserne er uændrede.
                tn, tf = trin(r.get("ny", {})), trin(r.get("forrige") or {})
                for i, x in enumerate(tn):
                    y = tf[i] if i < len(tf) else {}
                    print("NEDBRUD TRIN %s · %s: ny %d ms%s" % (navn, x.get("navn", "?"), x.get("blokke_i_alt", 0), (" · forrige %d ms" % y.get("blokke_i_alt", 0)) if y else ""))
                fejl, fund, tal = dom(r.get("ny", {}), r.get("forrige"), navn)
                alle_fejl += fejl; alle_fund += fund
                resultat["datasaet"][navn] = {"tal": tal, "fejl": fejl, "fund": fund, "ny": r.get("ny"), "forrige": r.get("forrige")}
        finally:
            srv.kill()
        for f in alle_fund:
            print("NEDBRUD FUND: " + f)
        for f in alle_fejl:
            print("NEDBRUD FEJL: " + f)
        k, i = resultat["datasaet"].get("kalender", {}).get("tal", {}), resultat["datasaet"].get("ideer", {}).get("tal", {})
        linje = ("hukommelse %s/%s MB (grænse %d) · runde 2 %+d/%+d MB (JavaScript %+.1f/%+.1f MB) · længste tryk %s/%s ms · rammer højst %s · ruten blokerede %s ms%s · %d fund"
                 % (k.get("top_mb", "?"), i.get("top_mb", "?"), GRAENSE_MB, k.get("runde2_mb", 0) - k.get("runde1_mb", 0), i.get("runde2_mb", 0) - i.get("runde1_mb", 0), k.get("js2_mb", 0) - k.get("js1_mb", 0), i.get("js2_mb", 0) - i.get("js1_mb", 0),
                    k.get("laengste_blok_ms", "?"), i.get("laengste_blok_ms", "?"), max(k.get("maks_rammer", 0), i.get("maks_rammer", 0)),
                    (k.get("blok_i_alt_ms") or 0) + (i.get("blok_i_alt_ms") or 0),
                    (" mod %d i v%s" % ((k.get("blok_i_alt_forrige_ms") or 0) + (i.get("blok_i_alt_forrige_ms") or 0), vf)) if har_forrige else "", len(alle_fund)))
        resultat["linje"], resultat["ok"] = linje, not alle_fejl
        if udfil:
            os.makedirs(os.path.dirname(os.path.abspath(udfil)), exist_ok=True)
            json.dump(resultat, open(udfil, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(("NEDBRUD OK v%s: " % vny if not alle_fejl else "NEDBRUD FEJL v%s (%d): " % (vny, len(alle_fejl))) + linje)
        return 0 if not alle_fejl else 1
    finally:
        shutil.rmtree(mappe, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
