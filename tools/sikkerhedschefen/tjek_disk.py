"""FRI DISK I MORGENRAPPORTEN (Le Chef 15/12, efter at disken løb tom to gange samme dag: 197 MB fri kl. ca. 20).
Viser fri plads på datadisken hver morgen; under 5 GB er det ALARM (løftet FEJLET), for så kan portens Chrome-kørsler og seler ikke længere skrives.
vurder(fri_bytes) -> ("OK"|"ALARM", tekst) prøves af spærren OPRYDNING (tjek_oprydning.py)."""
import os, shutil
GRAENSE_GB = 5.0

def vurder(fri):
    gb = fri / 1e9
    if gb < GRAENSE_GB: return "ALARM", "ALARM: kun %.1f GB fri på disken (grænsen er %.0f GB) — ryd op, før porten kører" % (gb, GRAENSE_GB)
    return "OK", "%.1f GB fri på disken" % gb

def koer(sti="/System/Volumes/Data"):
    from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET
    if not os.path.exists(sti): sti = os.path.expanduser("~")
    t, tekst = vurder(shutil.disk_usage(sti).free)
    return [Resultat(58, "Fri disk: " + tekst, BESTAAET if t == "OK" else FEJLET, tekst)]
