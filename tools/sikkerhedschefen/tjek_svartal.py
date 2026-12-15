"""SIKKERHEDSCHEFEN · LØFTE 25 · KUNDENS SVAR GÅR ALDRIG TABT (Ida 15/12 via Le Chef: »det er enormt vigtigt at kunden altid har adgang til hendes redskaber og for alt i verden skal hendes svar aldrig gå tabt«).
Hver nat tælles — KUN tal, aldrig indhold, kun læsning — for hver kunde (kode · person): sete lektioner, svar, afkrydsede opgaver, stjerner, noter, modulafslutninger og de private svar (lektion_svar_privat pr. kode).
Tallene gemmes i ~/Energida-byg-logs/svartal/<dato>.json og sammenlignes med den seneste tidligere nat. Falder ét tal, er det FEJLET med kunden og tallet — det står øverst i morgenrapporten til Ida.
Læsevejen er den samme som tjek_adskillelse (Supabase' Management API med login-filen; ingen CLI, tokenet vises aldrig).
Kør: python3 tools/sikkerhedschefen/tjek_svartal.py [--forrige <fil>]   (--forrige: modprøven med en opdigtet forrige nat)"""
import os, sys, json, glob, datetime
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
NAVN = "Kundernes svar, redskaber og fremdrift falder aldrig fra nat til nat"
MAPPE = os.path.expanduser("~/Energida-byg-logs/svartal")
Q = """select 'skema' as kilde, kode, navn,
 count(*) filter (where skema like 'lektion_set_%') as sete,
 count(*) filter (where skema like 'lektion_svar_%') as svar,
 count(*) filter (where skema like 'lektion_gjort_%') as gjort,
 count(*) filter (where skema like 'lektion_feedback_%') as stjerner,
 count(*) filter (where skema = 'lektion_noter') as noter,
 count(*) filter (where skema = 'modul_afslutning') as modulafsl
from public.skema_svar where navn <> 'config' and (skema like 'lektion_%' or skema = 'modul_afslutning') group by kode, navn
union all
select 'privat', coalesce(u.raw_app_meta_data->>'kode', u.raw_user_meta_data->>'kode', '?'), u.id::text, 0, count(*), 0, 0, 0, 0
from public.lektion_svar_privat p left join auth.users u on u.id = p.bruger_id group by 2, 3"""
FELTER = ("sete", "svar", "gjort", "stjerner", "noter", "modulafsl")

def taelling():
    from sikkerhedschefen.tjek_adskillelse import koer_sql
    d = json.loads(koer_sql(Q))
    if not isinstance(d, list): raise ValueError(str(d)[:200])
    return {r["kilde"] + "|" + str(r["kode"]) + "|" + str(r["navn"]): {k: int(r[k] or 0) for k in FELTER} for r in d}

def sammenlign(nu, foer):
    fald = []
    for k, gl in foer.items():
        ny = nu.get(k, {f: 0 for f in FELTER})
        for f in FELTER:
            if ny.get(f, 0) < gl.get(f, 0):
                kilde, kode, navn = k.split("|", 2)
                fald.append("%s · %s: %s faldt fra %d til %d" % (kode, "privat (en person)" if kilde == "privat" else navn, f, gl[f], ny.get(f, 0)))
    return fald

def koer(repo=None, forrige=None):
    if not os.path.exists(os.path.expanduser("~/.supabase/access-token")): return [Resultat(25, NAVN, IKKE_TESTET, "ingen læsevej til basen (login-filen mangler)")]
    try: nu = taelling()
    except Exception as e: return [Resultat(25, NAVN, IKKE_TESTET, "basen svarede ikke: " + str(e)[:150])]
    os.makedirs(MAPPE, exist_ok=True); idag = datetime.date.today().isoformat()
    if forrige: foerfil = forrige
    else:
        tid = sorted(f for f in glob.glob(os.path.join(MAPPE, "*.json")) if os.path.basename(f) < idag + ".json")
        foerfil = tid[-1] if tid else None
        json.dump(nu, open(os.path.join(MAPPE, idag + ".json"), "w"), ensure_ascii=False)
    if not foerfil: return [Resultat(25, NAVN, BESTAAET, "første nat: %d kunde-personer talt, intet at sammenligne med endnu" % len(nu))]
    fald = sammenlign(nu, json.load(open(foerfil)))
    if fald: return [Resultat(25, NAVN, FEJLET, "ALARM — %d tal er faldet siden %s: %s" % (len(fald), os.path.basename(foerfil)[:10], " · ".join(fald[:12])))]
    return [Resultat(25, NAVN, BESTAAET, "")]

if __name__ == "__main__":
    a = sys.argv[1:]; fo = a[a.index("--forrige") + 1] if "--forrige" in a else None
    for x in koer(forrige=fo): print(x.tilstand, "·", x.navn, "·", x.detalje)
