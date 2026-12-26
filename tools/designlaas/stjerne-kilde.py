#!/usr/bin/env python3
# STJERNE SIDST I EN VÆLGER (spærre for fejlen 10/12: 3567 blev rød to gange hos GitHub, fordi rødtekst-reglen sluttede på » *«).
# En CSS-vælger, der slutter på et »*« efter et mellemrum (efterkommer), prøves af browseren på HVERT element ved hver stilberegning.
# Det gør alle sider tungere; kalenderen blev 15–18 % langsommere på GitHubs maskine (lokalt kun +0,2 %, så det skal fanges i kilden).
# Der står 43 sådanne vælgere fra før 10/12. Loftet er 43: et nyt »… *« giver FEJL. Loftet må kun sænkes (strengere), aldrig hæves uden Idas klik.
import re,sys
LOFT=43
p=sys.argv[1] if len(sys.argv)>1 else "index.html"
s=open(p,encoding="utf-8").read()
css="\n".join(["".join(_g) for _g in re.findall(r"<style[^>]*>(.*?)</style>|<script type=\"text/x-css\"[^>]*>(.*?)</script>",s,flags=re.S)])
css=re.sub(r"/\*.*?\*/","",css,flags=re.S)
fund=[]
for m in re.finditer(r"([^{}]+)\{[^{}]*\}",css):
    for sel in m.group(1).split(","):
        sel=sel.strip()
        if re.search(r"[^>+~\s]\s+\*$",sel) or re.search(r"\)\s+\*$",sel): fund.append(sel)
# :is()/:where() YDERST I EN VÆLGER (10/12: 3567 blev rød fjerde gang — rødtekst-reglen sluttede på »> :is(.bs3-et, …)«; så sorterer browseren den ikke efter klasse og prøver den på hvert element). Loft 8 (dem fra før 10/12).
LOFT_IS=8
isfund=[]
for m in re.finditer(r"([^{}]+)\{[^{}]*\}",css):
    for x in re.split(r",(?![^()]*\))",m.group(1)):
        x=x.strip()
        if re.search(r"(^|[\s>+~]):(is|where)\([^()]*\)$",x): isfund.append(x)
if len(isfund)>LOFT_IS:
    print("STJERNE FEJL: %d vælgere ender på :is()/:where() (loft %d). Skriv klasserne ud som hver sin vælger."%(len(isfund),LOFT_IS)); sys.exit(1)
if len(fund)>LOFT:
    print("STJERNE FEJL: %d vælgere slutter på » *« (loft %d). Et »*« sidst gør hver stilberegning tungere på alle sider — skriv de elementer, reglen skal ramme, i stedet."%(len(fund),LOFT))
    sys.exit(1)
print("STJERNE OK: %d vælgere slutter på » *« (loft %d) og %d på :is()/:where() (loft %d), ingen nye"%(len(fund),LOFT,len(isfund),LOFT_IS))
