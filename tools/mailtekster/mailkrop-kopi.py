#!/usr/bin/env python3
"""SIGNATURVIS · kopien af mail-outlooks krop.js i index.html (Ida 30/12 via Chef: »… så jeg kan se præcis det samme som kunden ser?«).
Bygger blokken MAILKROP ordret fra supabase/functions/mail-outlook/krop.js; kun »export « tages af. »tjek« = exit 1, hvis index.html ikke er kopien."""
import os, re, sys
ROD = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
def blok():
    k = open(os.path.join(ROD, "supabase", "functions", "mail-outlook", "krop.js"), encoding="utf-8").read()
    k = re.sub(r"^export (const|function) ", r"\1 ", k, flags=re.M)
    return "const MAILKROP = (function () {\n// MAILKROP-START\n" + k.rstrip("\n") + "\n// MAILKROP-SLUT\nreturn { bygMail: bygMail, flet: flet, SIGNATUR: SIGNATUR, SIGNATUR_CID: SIGNATUR_CID };\n})();"
def main():
    p = os.path.join(ROD, "index.html"); s = open(p, encoding="utf-8").read()
    m = re.search(r"const MAILKROP = \(function \(\) \{\n// MAILKROP-START\n.*?// MAILKROP-SLUT\n[^\n]*\n\}\)\(\);", s, re.S)
    ny = blok()
    if sys.argv[1:] == ["tjek"]:
        if not m or m.group(0) != ny: print("MAILKROP-KOPI FEJL: index.html er ikke en ordret kopi af mail-outlook/krop.js"); sys.exit(1)
        print("MAILKROP-KOPI OK"); return
    if not m:
        i = s.index("const MAILOUT_START = ")
        s = s[:i] + "/* SIGNATURVIS: mail-outlooks egen krop.js ordret (tools/mailtekster/mailkrop-kopi.py) — visningen i »Ny mail« er den mail, serveren bygger */\n" + ny + "\n" + s[i:]
    else:
        s = s[:m.start()] + ny + s[m.end():]
    open(p, "w", encoding="utf-8").write(s); print("MAILKROP-KOPI skrevet")
main()
