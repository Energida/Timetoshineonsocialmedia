# FAERDIGUD · mail 5 af 5 fjernet (26/12)

Idas ordre kl. 19.06, ordret: »slet mail 5 af 5«. Mailen er »Hvad tager du med dig?« (id `faerdig`, dagen efter sidste lektion).

## Målt før
- `mail_log`: 0 rækker med »faerdig« i mail_id. Ingen kunde har fået den.
- `mail_tekster`: ingen »faerdig«-nøgle. Den har aldrig været tændt.

## Ændret (oven på FASTUD)
- index.html: rækken `faerdig` er fjernet fra MAILS_STD, nøglen fra MAILS_DAGE0, og id'et fra MAILS_AFSENDER-listen.
- **Lagt op 27/12 kl. 14.48 af Le Chef som forloeb-mail version 4** efter Idas eget »Ja, læg den op« (rolletest 11 af 11 før og efter, 0 nye rækker i mail_log). Repoets fil er byte-ens med serverens (sha256 65688128…). forloeb-mail: `faerdig` er fjernet fra FM_DAGE, FM_FAGLIGE og MAIL_STD. Reglen »MAIL 8« er erstattet af `if (!mangler.length) return intet("forloebet-gennemfoert");`, så et gennemført forløb giver ingen mail, heller ikke »Fortsæt, hvor du slap«.
- Spærre FAERDIGUD (probe-faerdigud.js) måler, at mailen er væk begge steder, og at de fire andre forløbsmails står der.

## Ikke lagt op
- (Overhalet 27/12: serveren kører nu version 4 uden `fast` og `faerdig`.)
- Prøverne MAILSLISTE, AUTOMAIL2 og FASTUD tæller mailene. Deres tal er rettet efter Idas eget klik 27/12 kl. ca. 11 (»Ja, ret kontrollen«, via Le Chef): MAILSLISTE præcis 3+10+3, AUTOMAIL2 og FASTUD fire forløbsmails.
