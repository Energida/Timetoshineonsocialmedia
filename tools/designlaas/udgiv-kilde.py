#!/usr/bin/env python3
"""ÉT UDGIV (Ida 10/12: »der må kun være 1 sted jeg skal klikke på udgiv! Alt andet er alt for riskkabelt.«).
Tæller Udgiv-knapperne i index.html: kun lektionens bjælke (kbuOpgUdgivNu) må udgive. Ingen anden knap, intet statusvalg og intet tekstfelt må kalde udgivelsen."""
import re, sys
s = open(sys.argv[1], encoding="utf-8").read(); fejl = []
knapper = re.findall(r'<button[^>]*>(?:<[^>]*>)*Udgiv(?: alle)?(?:<[^>]*>)*</button>', s)
uden = [k for k in knapper if "kbuOpgUdgivNu()" not in k]
if uden: fejl.append(f"{len(uden)} Udgiv-knap(per) uden for lektionens bjælke: " + " · ".join(k[:90] for k in uden))
if len(knapper) - len(uden) > 2: fejl.append(f"lektionens bjælke har {len(knapper) - len(uden)} Udgiv-knapper (højst 2: ny og gammel bjælke)")
kald = re.findall(r'onclick="[^"]*\b(bf3LekUdgiv|bf3UdgivAlle|kbuUdgiv)\(', s)
if kald: fejl.append(f"{len(kald)} klik kalder udgivelsen direkte ({', '.join(sorted(set(kald)))})")
def krop(navn):
    m = re.search(r'\n(?:async )?function ' + navn + r'\(.*?\n(?=(?:async )?function |/\*)', s, re.S); return m.group(0) if m else ""
if re.search(r'bf3LekUdgiv|kbuUdgiv\(', krop("kbuRetDirekte")): fejl.append("Gem-knappen under tekstfeltet udgiver stadig")
if re.search(r'bf3LekUdgiv|kbuUdgiv\(|KBS_TILSTAND = "udgiv"', krop("kbuStatusArk") + krop("lekStatusValgt") + krop("lekStatusOrd")): fejl.append("statusmenuen udgiver stadig")
kaldere = [m.start() for m in re.finditer(r'\bbf3LekUdgiv\(', s)]
tilladt = [krop(f) for f in ("kbuOpgUdgivNu", "bf3UdgivAlle", "bf3LekUdgiv")]
fremmede = [i for i in kaldere if not any(t and s.find(t) <= i < s.find(t) + len(t) for t in tilladt)]
if fremmede: fejl.append(f"bf3LekUdgiv kaldes {len(fremmede)} sted(er) uden for lektionens bjælke")
for f in fejl: print("UDGIV FEJL: " + f)
print("UDGIV FEJL: " + str(len(fejl)) + " fund" if fejl else f"UDGIV OK: kun lektionens bjælke udgiver ({len(knapper)} Udgiv-knap(per), begge i bjælken)")
sys.exit(1 if fejl else 0)
