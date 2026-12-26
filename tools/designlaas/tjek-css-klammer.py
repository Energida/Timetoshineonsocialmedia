"""CSS-KLAMMERNE GÅR OP (10/12): v3569 glemte at lukke en @media (max-width: 899px)-blok, og alle regler under den (Indbakken som Idébanken, v3570)
gjaldt derfor kun på telefonen. Tjekker hvert <style> i index.html: kommentarer og strenge fjernes, og { og } skal gå lige op uden at blive negative."""
import re, sys
s = open(sys.argv[1] if len(sys.argv) > 1 else "index.html", encoding="utf-8").read()
fund = []
# KENDT (10/12): en } for meget efter .ark-tags-valgte (v2224) sluger reglen »body.mb … background:#fff« lige efter. At genoplive den ændrer kundens baggrund og
# kræver Idas afgørelse — den står i FEJL OG SPÆRRER.md. Kun DENNE ene tåles; alle nye stopper porten.
KENDT = ["/* BAGGRUNDEN UNDER MARKBAANDET ER HVID"]
for m in re.finditer(r"<style[^>]*>(.*?)</style>|<script type=\"text/x-css\"[^>]*>(.*?)</script>", s, re.S):
    css = re.sub(r"/\*.*?\*/", lambda x: re.sub(r"[^\n]", " ", x.group(0)), m.group(1) if m.group(1) is not None else m.group(2), flags=re.S)
    css = re.sub(r'"(?:\\.|[^"\\\n])*"|\'(?:\\.|[^\'\\\n])*\'', lambda x: " " * len(x.group(0)), css)
    linje0 = s.count("\n", 0, m.start(1) if m.group(1) is not None else m.start(2)) + 1
    d, aaben = 0, []
    for i, ch in enumerate(css):
        if ch == "{": d += 1; aaben.append(i)
        elif ch == "}":
            d -= 1
            if aaben: aaben.pop()
            if d < 0 and any((m.group(1) if m.group(1) is not None else m.group(2))[i + 1:].lstrip().startswith(k) for k in KENDT): d = 0; continue
            if d < 0: fund.append("linje %d: en } for meget" % (linje0 + css.count("\n", 0, i))); d = 0
    for i in aaben: fund.append("linje %d: { lukkes aldrig (%s)" % (linje0 + css.count("\n", 0, i), css[max(0, css.rfind("\n", 0, i) + 1):i].strip()[:90]))
if fund: print("SELE CSSKLAMMER FEJL: " + " · ".join(fund[:5]) + (" (+%d)" % (len(fund) - 5) if len(fund) > 5 else "")); sys.exit(1)
print("SELE CSSKLAMMER OK: alle stilblokke i index.html går op")
