# mail-spor v3 · TRIN 1 · hentninger (rolletest skrevet 30/12 FØR koden)

Idas ord via Chef: »kan vi gøre noget så åbningerne bliver mere præcise?«. Hendes nej til 60-sekunders-reglen: »Det kan jo godt være, hvis man sidder ved sin mail … at man åbner den med det samme … Så det synes jeg er lidt farligt.« Derfor slettes intet, og der rettes intet bagudrettet.

## Det, der ændres
- Ny kolonne `mail_spor.hentninger jsonb not null default '[]'`.
- mail-spor v3 lægger HVER hentning af pixlen til som `{ "at": <tid>, "art": "ukendt" }`, højst 20 pr. række. En ny lægges kun til, hvis der er gået mindst 5 sek. siden den sidste.
- Tilføjelsen sker i ÉN sætning i basen (`mail_spor_hentning(id, art)`), så to samtidige hentninger ikke kan overskrive hinanden. Rækkelåsen gør dem til to efter hinanden, og 5-sekundersreglen og loftet på 20 tjekkes igen på den nyeste version.
- I trin 1 er arten altid »ukendt«. Et `art=` i adressen bliver IGNORERET (trin 2 tilføjer, at ordet kun godtages fra vores egen Cloudflare-del).
- `aabnet_at`, klik og svar er præcis som i dag, så appen på 4064 er uændret.
- Kun rækker med `spores = true`. Virker også på mails, der allerede er sendt, fordi pixel-adressen er den samme.

## Seks linjer (ændret ift. v2)
4. Service-role: ja, kun efter gyldig underskrift: læse én række, sætte aabnet_at/klikket_at/klik som før, og kalde `mail_spor_hentning` for netop den række.
5. Når: mail_spor (som før) + kolonnen hentninger på den ene række. Gemmer stadig ingen IP, ingen browser og intet fingeraftryk. Kun tidspunkt og ordet »ukendt«.
Linje 1–3 og 6 er uændrede.

## Roller og forventet udfald
| # | Kald | Forventet | Hvordan |
|---|---|---|---|
| 1 | Pixel uden/forkert underskrift (GET) | pixel, INTET læst eller skrevet | prøven SPOR3 |
| 2 | POST/PUT/DELETE uden underskrift | 401, intet skrevet | prøven + curl efter oplægning |
| 3 | Gyldig underskrift, POST | 405, intet skrevet | prøven |
| 4 | Gyldig pixel, spores = true, første gang | aabnet_at sat (som i dag) + 1 hentning | prøven |
| 5 | Samme pixel 3 sek. senere | ingen ny hentning, aabnet_at uændret | prøven |
| 6 | Samme pixel 6 sek. senere og 300 sek. senere | 3 hentninger i rækkefølge, aabnet_at = den første | prøven |
| 7 | 25 hentninger med 6 sek. imellem | højst 20 | prøven |
| 8 | To hentninger på samme tid | præcis én ny (5-sekundersreglen), aldrig tabt eller dobbelt | prøven (to kald samtidigt) + SQL-prøven i én transaktion, der rulles tilbage |
| 9 | Pixel med `&art=person` | gemmes som »ukendt« | prøven |
| 10 | spores = false | ingen hentning, ingen aabnet_at (som i dag) | prøven |
| 11 | Klik (gyldigt) | som i dag: klikket_at, klik, aabnet_at kun ved spores; ingen hentning | prøven |
| 12 | Ukendt række (gyldig underskrift) | pixel, intet skrevet | prøven |
| 13 | `mail_spor_hentning` kaldt af anon / authenticated | afvist (execute kun for service_role) | SQL med rollerne i én transaktion, rulles tilbage (0 testdata) |
| 14 | Appen 4064 | uændret: læser ikke hentninger | koden: appens select nævner ikke kolonnen |

## Rækkefølge ved oplægningen
SQL-filen (kolonne + funktion + rettigheder) FØRST, så mail-spor v3. v3 uden kolonnen ville fejle stille ved hentningen, men svarer stadig med pixlen og sætter aabnet_at som før.
## Fortryd
mail-spor v2 (bb6748d7) op igen. Så, hvis ønsket: `drop function public.mail_spor_hentning(uuid,text); alter table public.mail_spor drop column hentninger;`
