#!/usr/bin/env python3
# STJERNE SIDST I EN VÆLGER (spærre for fejlen 10/12: 3567 blev rød to gange hos GitHub, fordi rødtekst-reglen sluttede på » *«).
# En CSS-vælger, der slutter på et »*« efter et mellemrum (efterkommer), prøves af browseren på HVERT element ved hver stilberegning.
# Det gør alle sider tungere; kalenderen blev 15–18 % langsommere på GitHubs maskine (lokalt kun +0,2 %, så det skal fanges i kilden).
# Der står 43 sådanne vælgere fra før 10/12. Loftet er 43: et nyt »… *« giver FEJL. Loftet må kun sænkes (strengere), aldrig hæves uden Idas klik.
import re,sys
LOFT=43
p=sys.argv[1] if len(sys.argv)>1 else "index.html"
s=open(p,encoding="utf-8").read()
css="\n".join(re.findall(r"<style[^>]*>(.*?)</style>",s,flags=re.S))
css=re.sub(r"/\*.*?\*/","",css,flags=re.S)
fund=[]
for m in re.finditer(r"([^{}]+)\{[^{}]*\}",css):
    for sel in m.group(1).split(","):
        sel=sel.strip()
        if re.search(r"[^>+~\s]\s+\*$",sel) or re.search(r"\)\s+\*$",sel): fund.append(sel)
if len(fund)>LOFT:
    print("STJERNE FEJL: %d vælgere slutter på » *« (loft %d). Et »*« sidst gør hver stilberegning tungere på alle sider — skriv de elementer, reglen skal ramme, i stedet."%(len(fund),LOFT))
    sys.exit(1)
print("STJERNE OK: %d vælgere slutter på » *« (loft %d, ingen nye)"%(len(fund),LOFT))
