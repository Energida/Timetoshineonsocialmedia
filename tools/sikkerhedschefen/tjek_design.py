"""LØFTE 9 · DESIGNPORTEN. R10 (sikkerhedsplanen del 1, Idas klik 9/12): morgentjekket starter ALDRIG koer.sh — en port nummer to på Macen,
mens byggetrådens port kører, strider mod CLAUDE.md. I stedet læses portens eget resultat for netop den udgave, der står i index.html:
 1. Byggetrådens port på Macen (port_resultat.py: v<udgave>-<aftryk af index.html>.json): grøn = BESTÅET, rød = FEJLET.
 2. GitHub (den fulde port): GitHub lægger kun en commit i grenen »produktion«, når porten er grøn. Står produktion på samme commit som HEAD = BESTÅET.
 Ellers IKKE TESTET »porten er ikke set grøn på v…«. Kun læsning; intet hentes, intet startes."""
import os, subprocess
from .resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET
from . import port_resultat

def _git(repo, *a):
    try:
        r = subprocess.run(["git", "-C", repo, *a], capture_output=True, text=True, timeout=10)
        return r.stdout.strip() if r.returncode == 0 else None
    except Exception: return None

def tjek_design(repo, mappe_=port_resultat.MAPPE, git=_git):
    navn = "Designporten"
    try: v, h = port_resultat.udgave_og_aftryk(repo)
    except Exception as e: return Resultat(9, navn, IKKE_TESTET, f"index.html kunne ikke læses: {e}")
    p = port_resultat.sti(repo, mappe_)
    if os.path.exists(p):
        try:
            import json; d = json.load(open(p, encoding="utf-8"))
            if d.get("resultat") == "ROED": return Resultat(9, navn, FEJLET, f"porten var rød på v{v} ({d.get('tid')}, commit {d.get('commit')}, exit {d.get('exit')})")
            if d.get("resultat") == "GROEN": return Resultat(9, navn, BESTAAET, f"porten var grøn på v{v} ({d.get('tid')}, commit {d.get('commit')}, Macen)")
        except Exception as e: return Resultat(9, navn, IKKE_TESTET, f"portens resultat kunne ikke læses: {e}")
    head = git(repo, "rev-parse", "HEAD"); prod = git(repo, "rev-parse", "origin/produktion")
    if head and prod and head == prod: return Resultat(9, navn, BESTAAET, f"GitHubs port var grøn på v{v}: commit {head[:7]} står i produktion")
    return Resultat(9, navn, IKKE_TESTET, f"porten er ikke set grøn på v{v}: ingen portresultat for denne index.html på Macen, og produktion står på {(prod or '?')[:7]}, ikke {(head or '?')[:7]}")
