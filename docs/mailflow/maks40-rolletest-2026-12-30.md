# MAKS40 · mail-outlook v7 → v8 · rolletest (skrevet FØR oplægning, Mails-tråden 30/12)

Ændring: én linje efter filtreringen og prøvetællingen: over 40 rigtige modtagere → 400 »Højst 40 modtagere ad gangen lige nu. Intet er sendt.«, før mail_outlook/mail_spor skrives og før Microsoft kaldes. Konstanten MAKS_NU = 40. Ingen ny tabel, ingen SQL, ingen ny hemmelighed, RLS uændret. krop.js uændret (9b26bbe6). Ny index.ts: sha256 03d5d7a093a25d98.

Kontraktens seks linjer (uændret undtagen linje 6): 1 Verify JWT TIL · 2 kun administratorer · 3 getUser + er_admin() som kalderen · 4 service-role kun som HMAC-nøgle · 5 samme tabeller · 6 lofter: 40 rigtige modtagere pr. tryk (nyt), 250 kontakt-id'er pr. kald, 280 pr. døgn.

| Rolle / kald | Forventet | Hvordan |
|---|---|---|
| Uden login | 401, intet sendt | curl uden Authorization efter oplægning |
| Offentlig nøgle som token | 401 | curl med anon-nøglen |
| Forfalsket token | 401 | curl med et opdigtet JWT |
| Kunde (ikke admin) | 403 | IKKE MÅLT uden kundelogin; i prøven MAKS40 (efterlignet er_admin = false) |
| Admin, 41 eller 152 modtagere | 400 med teksten, 0 rækker i mail_outlook og mail_spor, 0 kald til Microsoft | prøven MAKS40 (den rigtige index.ts i Node) |
| Admin, 40 modtagere | sendes som før, én adresse i Til, ingen cc/bcc | prøven MAKS40 |
| Admin, »Kun mig«, proev, »Send en prøve til mig« | som før | prøven MAKS40 |

Efter oplægning måles: version, ACTIVE, Verify JWT til, kilden lig grenen (sha index.ts i loggen), 401 tre gange, tællingerne i mail_outlook og mail_spor uændrede. Ingen mail sendes ved målingen. 0 testdata.
Fortryd: læg v7 (leadregel-4063, 1df647c5, index.ts 5f848c55) op igen.
