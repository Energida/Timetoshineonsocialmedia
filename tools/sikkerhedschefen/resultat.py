from dataclasses import dataclass
BESTAAET, FEJLET, IKKE_TESTET = "BESTÅET", "FEJLET", "IKKE TESTET"

@dataclass
class Resultat:
    loefte: int
    navn: str
    tilstand: str
    detalje: str = ""
    kilde: str = ""   # R1 (9/12): hvilket tjek leverede resultatet (sættes af samlet.py)

def samlet(resultater):
    t = [r.tilstand for r in resultater]
    if FEJLET in t: return FEJLET
    if IKKE_TESTET in t: return IKKE_TESTET
    return BESTAAET

# FÆLLES TOLKNING AF BROWSERENS TJEK (PORTSAMMENSTØD / TJEKHAK-KEYERROR, Le Chef 28/12: »samme mønster i de 20 andre tjek rettes ét fælles sted, ikke 20«).
# Et tjek fra browseren skal have »navn« og »ok«. Mangler et af dem (fx svaret fra en anden målings driver, hvor tjek har »tilstand«), er det en tydelig
# »ingen måling«-FEJL — aldrig BESTÅET og aldrig et styrt (KeyError). loefte=None: løftet læses i tjekket selv (t["loefte"]). Spærre: PORTVAGT del 2.
def et_tjek(t, loefte, navn):
    l = loefte if loefte is not None else (t.get("loefte", 0) if isinstance(t, dict) else 0)
    if not isinstance(t, dict) or "ok" not in t or not t.get("navn"):
        return Resultat(l, "browserens svar", FEJLET, "ingen måling: et tjek mangler »ok« eller »navn« (" + repr(t)[:160] + ")")
    return Resultat(l, navn(t), BESTAAET if t["ok"] else FEJLET, "" if t["ok"] else str(t.get("detalje") or "uden detalje"))

def fra_tjek(d, loefte, navn):
    return [et_tjek(t, loefte, navn) for t in ((d or {}).get("tjek") or [])]
