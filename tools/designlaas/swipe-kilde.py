#!/usr/bin/env python3
"""SWIPE OP MÅ IKKE RULLE SIDEN BAGVED (spærre for fejlen 9/12, Ida: »det er når jeg swiper op på 1. side på min app tøm hovedet hvor de
kommer op - så virker det ikek ved første klik«). Dagens kort (#dagensKort) ligger fast over hele skærmen og åbner Tøm hovedet, når man
swiper op. Med touch-action:pan-y lod kortet telefonen rulle siden BAG kortet med (MÅLT i testkopien af 3556: 494 px og 45 rulle-hændelser
under ét swipe). På iPhone glider siden så videre, når Tøm hovedet kommer op, og iPhonen bruger det første tryk til at stoppe glidningen.
Prøven læser index.html og kræver, at hver regel for selve #dagensKort, der sætter touch-action, siger none, og at mindst én gør det.
Brug: python3 swipe-kilde.py index.html"""
import re, sys
s = open(sys.argv[1], encoding="utf-8").read()
regler, i = [], 0
while True:
    i = s.find("#dagensKort", i)
    if i < 0: break
    start = max(s.rfind("{", 0, i), s.rfind("}", 0, i), s.rfind(";", 0, i), s.rfind("\n", 0, i)) + 1
    aab = s.find("{", i); luk = s.find("}", aab) if aab >= 0 else -1
    naeste = i + 11
    if aab < 0 or luk < 0 or s.find("\n", i, aab) >= 0 and s[i:aab].count("\n") > 3:
        i = naeste; continue
    vaelger, krop = s[start:aab], s[aab + 1:luk]
    if "#dagensKort" in vaelger and "{" not in vaelger:
        if any(re.search(r'#dagensKort\s*$', v.strip()) for v in vaelger.split(",")):
            for t in re.findall(r'touch-action\s*:\s*([^;!}]+)', krop):
                regler.append((s.count("\n", 0, i) + 1, t.strip()))
    i = max(naeste, luk if vaelger.count("#dagensKort") else naeste)
fejl = [(l, t) for l, t in regler if t != "none"]
for l, t in fejl:
    print("SWIPE FEJL: linje %d: #dagensKort har touch-action:%s — siden bagved ruller med, når der swipes op, og iPhonen sluger første tryk i Tøm hovedet" % (l, t))
if not regler:
    print("SWIPE FEJL: ingen regel sætter touch-action:none på #dagensKort")
if not fejl and regler:
    print("SWIPE OK: #dagensKort holder selv på swipet (%d regel/regler, alle touch-action:none)" % len(regler))
