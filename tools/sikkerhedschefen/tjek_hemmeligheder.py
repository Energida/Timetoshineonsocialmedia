"""SIKKERHEDSCHEFEN · LØFTE 47 · INGEN HEMMELIGHEDER I GIT (fejlkataloget nr. 152).
To dele: (1) hele historikken (alle grene) søges efter nøgler, der aldrig må stå i en fil: Stripe live-nøgler, Supabase-adgangsnøgler (sbp_),
webhook-hemmeligheder (whsec_) og private nøgler. (2) Hver JWT i de filer, der ligger i git nu, afkodes: en nøgle med rollen service_role
er en hemmelighed; anon-nøglen er offentlig med vilje. Kun læsning — intet ændres."""
import os, re, sys, json, base64, subprocess
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
from sikkerhedschefen.lag2 import REPO
MOENSTER = r"sk_live_[0-9A-Za-z]{10}|rk_live_[0-9A-Za-z]{10}|sbp_[0-9a-f]{20}|whsec_[0-9A-Za-z]{10}|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY"
JWT = re.compile(r"eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}")

def historik(repo=REPO):
    r = subprocess.run(["git", "log", "--all", "--format=%h %s", "-G", MOENSTER], cwd=repo, capture_output=True, text=True, timeout=600)
    if r.returncode != 0: raise RuntimeError("git log: " + (r.stderr or "").strip()[:120])   # R6: før gav en fejlet git log en tom liste = stille BESTÅET
    return [l for l in r.stdout.splitlines() if l.strip()]

def _scan(repo=REPO):
    """R6 (9/12): -z, så filnavne med mellemrum og æøå læses (før blev de delt ved mellemrummet og sprunget stille over),
    og hver fil, der ikke kunne læses, tælles i stedet for at blive sprunget over."""
    r = subprocess.run(["git", "ls-files", "-z"], cwd=repo, capture_output=True, text=True)
    if r.returncode != 0: raise RuntimeError("git ls-files: " + (r.stderr or "").strip()[:120])
    filer = [f for f in r.stdout.split("\0") if f]
    fund, ulaeselige, store = [], [], []
    for f in filer:
        p = os.path.join(repo, f)
        try:
            if os.path.getsize(p) > 20_000_000: store.append(f); continue
            txt = open(p, encoding="utf-8", errors="ignore").read()
        except Exception as e: ulaeselige.append(f"{f} ({type(e).__name__})"); continue
        for m in JWT.finditer(txt):
            try:
                b = m.group(1); b += "=" * (-len(b) % 4)
                rolle = json.loads(base64.urlsafe_b64decode(b)).get("role")
            except Exception: continue
            if rolle and rolle not in ("anon", "authenticated"): fund.append(f"{f}: rolle {rolle}")
    return sorted(set(fund)), ulaeselige, store

def roller(repo=REPO): return _scan(repo)[0]

def koer(repo=REPO):
    try:
        h = historik(repo); rh = Resultat(47, "Ingen live-nøgler eller private nøgler i git-historikken", FEJLET if h else BESTAAET, "; ".join(h[:5]))
    except Exception as e: rh = Resultat(47, "Ingen live-nøgler eller private nøgler i git-historikken", IKKE_TESTET, f"historikken kunne ikke læses: {e}"[:200])
    try: r, ulaeselige, store = _scan(repo)
    except Exception as e: return [rh, Resultat(47, "Ingen service_role-nøgle i filerne (kun den offentlige anon-nøgle)", IKKE_TESTET, f"filerne kunne ikke listes: {e}"[:200])]
    ud = [rh, Resultat(47, "Ingen service_role-nøgle i filerne (kun den offentlige anon-nøgle)", FEJLET if r else BESTAAET,
                       "; ".join(r[:5]) + (f" · {len(store)} filer over 20 MB ikke læst" if store else ""))]
    if ulaeselige: ud.append(Resultat(47, "Hver fil i git kunne læses", IKKE_TESTET, f"{len(ulaeselige)} kunne ikke læses: " + ", ".join(ulaeselige[:5])))
    return ud

if __name__ == "__main__":
    for x in koer(): print(f"{x.tilstand:<11} · {x.loefte:>2} · {x.navn}" + (f" · {x.detalje}" if x.detalje else ""))
