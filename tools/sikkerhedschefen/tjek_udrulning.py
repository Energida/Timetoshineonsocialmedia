"""LØFTE 18 · SERVEREN KØRER REPOETS UDGAVE (12/12, sikkerhedsrapporten 10.04: ai-kollega og ide-quiz kørte uden login, fordi rettelsen fra 9/12
lå i repoet, men aldrig blev lagt op. Kildeprøven læste repoet og bestod, mens serveren kørte en udgave fra juli og september).
For hver funktion i supabase/functions hentes den kørende kode fra serveren (Management API, kun læsning, Idas login-fil — aldrig CLI)
og sammenlignes med repoets index.ts. Serveren gemmer koden omformateret og uden TypeScript-typer, så begge sider renses først for
mellemrum, kommentarer, kommaer, semikolon, parenteser og typer. Er de stadig forskellige, kører serveren ikke repoets udgave = FEJLET.
Mangler login-filen, eller kan serveren ikke nås: IKKE TESTET med grunden. Intet skrives."""
import json, os, re, urllib.request, urllib.error
from .resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET

REF = "eikcvvppuphnananxcvp"
NAVN = "Serveren kører repoets udgave af hver Edge Function (ingen rettelse ligger kun i repoet)"
TYPER = r"(?:string|number|boolean|any|unknown|void|never|null|undefined|Response|Request|Record<[^<>]*>|Array<[^<>]*>|Promise<[^<>]*>|[A-Z]\w*)(?:\[\])*(?:\s*\|\s*(?:string|number|boolean|any|null|undefined|[A-Z]\w*)(?:\[\])*)*"

def ren(s):
    s = re.sub(r"/\*.*?\*/", "", s, flags=re.S)
    s = re.sub(r"(?m)(^|[^:\"'`\\])//[^\n]*", r"\1", s)
    # typerne fjernes i uden_typer() med Node's egen oversætter; her kun mellemrum og tegn, som omformateringen flytter
    return re.sub(r"[\s,;()]", "", s)

def kilde_fra_server(raa):
    t = raa.decode("utf-8", "ignore"); i = t.find("Deno.serve")
    if i < 0: return None
    start = max(t.rfind("\nimport ", 0, i), 0)
    for m in re.finditer(r"(?m)^(?:import |const |let |function |async function |class |// )", t[:i]):
        start = m.start(); break
    return t[start:]

STRIP = "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{process.stdout.write(require('module').stripTypeScriptTypes(d,{mode:'strip'}))})"

def uden_typer(kode):
    """Repoets TypeScript uden typer, med Node's egen stripTypeScriptTypes (Node 22.13+). Uden Node: de grove regler i ren()."""
    import subprocess
    try:
        p = subprocess.run(["node", "-e", STRIP], input=kode, capture_output=True, text=True, timeout=60)
        if p.returncode == 0 and p.stdout: return p.stdout
    except Exception: pass
    return kode

def kilder_fra_kort(raa, slug):
    """Serverens pakke har kildekort med den oprindelige TypeScript (sourcesContent). Giver {sti: kode} for funktionens egne filer
    (index.ts og ../_shared/*), eller {} når pakken ikke har kort."""
    t = raa.decode("utf-8", "ignore"); ud = {}
    for m in re.finditer(r'\{"version":3,"sources":\["((?:source/|' + re.escape(slug) + r'/)([^"]*))"\],"sourcesContent":\[', t):
        try: v, _ = json.JSONDecoder().raw_decode(t, m.end())
        except ValueError: continue
        rel = m.group(2) if m.group(1).startswith("source/") else m.group(1)
        if rel.startswith(slug + "/"): rel = rel[len(slug) + 1:]          # med delte filer er roden én mappe højere: modul-mail/index.ts
        elif rel != "index.ts": rel = "../" + rel                        # _shared/mail-kunder.ts ligger ved siden af funktionen
        ud.setdefault(rel, v)
    return ud

def hele_ens(repo_kode, server_kode):
    return ren(uden_typer(repo_kode)) == ren(uden_typer(server_kode))

def ens(repo_kode, server_kode):
    a, b = ren(uden_typer(repo_kode)), ren(server_kode)
    if not b: return False
    a = a[a.find("Deno.serve"):] if "Deno.serve" in a else a
    b = b[b.find("Deno.serve"):]
    hale = a[-80:]; k = b.find(hale)
    if k < 0: return False
    return b[:k + len(hale)] == a

def hent_server(slug, token):
    req = urllib.request.Request(f"https://api.supabase.com/v1/projects/{REF}/functions/{slug}/body", headers={"Authorization": "Bearer " + token, "User-Agent": "Energida sikkerhedschefen"})
    with urllib.request.urlopen(req, timeout=60) as r: return r.read()

def liste_server(token):
    req = urllib.request.Request(f"https://api.supabase.com/v1/projects/{REF}/functions", headers={"Authorization": "Bearer " + token, "User-Agent": "Energida sikkerhedschefen"})
    with urllib.request.urlopen(req, timeout=60) as r: return [f["slug"] for f in json.loads(r.read())]

# KENDTE FORSKELLE (Le Chef 19/12, løfte 18): en funktion, hvor det er valgt, at serveren kører en anden udgave end repoet. Den er kun
# kendt, så længe serveren kører PRÆCIS den gemte udgave i tools/sikkerhedschefen/kendte_forskelle/<navn>.ts — ændrer serveren sig, fejler den igen.
KENDTE = {"instagram-maaling": "repoets rettelse 12/12 er ikke lagt op; serveren har Verify JWT TIL og afviser kald uden login (Le Chef 19/12)"}

def _kendt(repo, f, server_kode, hel):
    q = os.path.join(repo, "tools", "sikkerhedschefen", "kendte_forskelle", f + ".ts")
    if f not in KENDTE or not os.path.exists(q) or server_kode is None: return False
    k = open(q, encoding="utf-8").read()
    return hele_ens(k, server_kode) if hel else ens(k, server_kode)

def koer(repo, hent=None, token_fil=os.path.expanduser("~/.supabase/access-token"), liste=None):
    """Begge veje (12/12): hver funktion i repoet skal køre på serveren i samme udgave, OG hver funktion på serveren skal ligge i repoet
    (10 funktioner kørte kun på serveren; to af dem var slettet fra repoet ved en overskrivning 26/11)."""
    mappe = os.path.join(repo, "supabase", "functions")
    if not os.path.isdir(mappe): return [Resultat(18, NAVN, IKKE_TESTET, "supabase/functions findes ikke")]
    if hent is None:
        if not os.path.exists(token_fil): return [Resultat(18, NAVN, IKKE_TESTET, "Idas login-fil til Management API mangler")]
        tok = open(token_fil).read().strip(); hent = lambda slug: hent_server(slug, tok)
        if liste is None: liste = lambda: liste_server(tok)
    afviger, ikke, ok, kendt = [], [], [], []
    i_repo = {f for f in os.listdir(mappe) if not f.startswith("_") and os.path.exists(os.path.join(mappe, f, "index.ts"))}
    kun_server = []
    if liste is not None:
        try: kun_server = sorted(set(liste()) - i_repo)
        except Exception as e: ikke.append(f"listen over serverens funktioner kunne ikke hentes ({type(e).__name__})")
    for f in sorted(os.listdir(mappe)):
        p = os.path.join(mappe, f, "index.ts")
        if f.startswith("_") or not os.path.exists(p): continue
        try: raa = hent(f)
        except urllib.error.HTTPError as e:
            (afviger if e.code == 404 else ikke).append(f"{f}: {'findes ikke på serveren' if e.code == 404 else 'svar ' + str(e.code)}"); continue
        except Exception as e: ikke.append(f"{f}: kunne ikke hentes ({type(e).__name__})"); continue
        kort = kilder_fra_kort(raa, f)
        if kort.get("index.ts") is not None:
            # 12/12: HELE filen sammenlignes (også hjælpefunktioner over Deno.serve) + de delte filer, funktionen bruger
            forskel = [] if hele_ens(open(p, encoding="utf-8").read(), kort["index.ts"]) else ["index.ts"]
            for rel, kode in kort.items():
                if rel == "index.ts": continue
                q = os.path.normpath(os.path.join(mappe, f, rel))
                if not os.path.exists(q) or not hele_ens(open(q, encoding="utf-8").read(), kode): forskel.append(rel)
            if forskel == ["index.ts"] and _kendt(repo, f, kort["index.ts"], True): kendt.append(f); continue
            (afviger.append(f + (" (" + ", ".join(forskel) + ")" if forskel != ["index.ts"] else "")) if forskel else ok.append(f)); continue
        sk = kilde_fra_server(raa)
        if sk is None: ikke.append(f"{f}: serverens kode kunne ikke læses"); continue
        if ens(open(p, encoding="utf-8").read(), sk): ok.append(f)
        elif _kendt(repo, f, sk, False): kendt.append(f)
        else: afviger.append(f)
    fejl = []
    if afviger: fejl.append("serveren kører en anden udgave end repoet: " + ", ".join(afviger))
    if kun_server: fejl.append("kører kun på serveren, ikke i repoet: " + ", ".join(kun_server))
    if fejl: return [Resultat(18, NAVN, FEJLET, " · ".join(fejl))]
    if ikke: return [Resultat(18, NAVN, IKKE_TESTET, " · ".join(ikke)[:500])]
    return [Resultat(18, NAVN, BESTAAET, f"{len(ok)} funktioner ens" + "".join(f" · kendt forskel: {x} ({KENDTE[x]})" for x in kendt))]

if __name__ == "__main__":
    import sys
    rod = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    for r in koer(rod): print(f"{r.tilstand:<11} · {r.loefte:>2} · {r.navn}" + (f" · {r.detalje}" if r.detalje else ""))
