# PLANOUT · mail_outlook_plan + mail-outlook v10 { art: "plan" } · rolletest (skrevet FØR oplægning, 1/1)

Ændring: ny tabel `mail_outlook_plan` med RLS (kun `er_admin()`) og vagten `mail_outlook_plan_vagt`, et pg_cron-ur `mail-outlook-plan` (*/5, som mail-ur: 288/288 det seneste døgn målt af Chef), og i mail-outlook en ny indgang `{ art: "plan" }`, som kun uret kan bruge. »Send nu«, proeve, svar og aabn er uændrede linje for linje (SENDNU-ENS).
Filer: `supabase/sql/2027-01-02-mail-outlook-plan.sql` · `…-plan-rolletest.sql` · `…-plan-fortryd-1-stop-uret.sql` · `…-plan-fortryd-2-fjern-tabellen.sql` · `2027-01-02-mail-spor-dubletter-laes.sql` · `supabase/functions/mail-outlook/index.ts` · prøverne `tools/mailtekster/planoutserver.test.mjs` og `sendnuens.test.mjs`.

Kontraktens seks linjer (i index.ts): 1 Verify JWT TIL · 2 kun administratorer; art plan kun uret · 3 getUser + er_admin() som kalderen; art plan: funktionens egen service-nøgle (konstant tid) eller service_role-JWT for projektet, ellers 401 · 4 service-role kun som HMAC-nøgle; art plan: ja (ingen indlogget kalder, som mail-ur) · 5 tabellerne + Brevo kun til én intern besked · 6 40 pr. kørsel, én plan pr. kørsel, 280 pr. døgn, 3 forsøg.

Det unikke indeks `mail_spor_mail_id_email_key` (mail_id, email) findes (Chef 1/1) og oprettes ikke igen. SQL-filen stopper, før noget oprettes, hvis det mangler; rolletesten viser det. Dubletter: `2027-01-02-mail-spor-dubletter-laes.sql` (kun læsning; Chef: 133 rækker, 133 unikke).

## A · Funktionen (efter oplægning; ingen mail sendes ved målingen)

| Rolle / kald | Forventet | Hvordan |
|---|---|---|
| Uden login, `{art:"plan"}` | 401 (porten) | curl uden Authorization |
| Offentlig nøgle som token, `{art:"plan"}` | 401, databasen røres ikke | curl med anon-nøglen |
| Admin-login, `{art:"plan"}` | 401 | IKKE MÅLT på live (kræver Idas token); i prøven PLANOUTSERVER › ADGANG |
| Kunde-login, `{art:"plan"}` | 401 | i prøven PLANOUTSERVER › ADGANG |
| service_role-JWT for et andet projekt | 401 | i prøven |
| Uret med `{art:"plan", proev:true}` | 200 med tal, intet skrevet, intet sendt | `select net.http_post(...)` med Vault-nøglen og proev; svaret i `net._http_response` |
| Uret med modtagere/tekst i kroppen | 400 | i prøven |
| Send nu, proeve, svar, aabn | som v9, linje for linje | SENDNU-ENS (17 forløb, 196 linjer, 14 Graph-afsendelser) |

## B · Tabellen og vagten

`supabase/sql/2027-01-02-mail-outlook-plan-rolletest.sql` i SQL-editoren (Chef sætter ADMIN_UID). Én transaktion, der rulles tilbage: 0 testdata. Svaret er de tilfælde, der ikke gav det forventede — 0 rækker = bestået.

### Alle statusskift (hvert tilladt og hvert afvist; 42501 = afvist af vagten)
| # | Fra → til | Uret (service_role) | Admin (er_admin) |
|---|---|---|---|
| S1 | venter → venter | afvist (42501) | TILLADT uden statusskift (Ret/Flyt kun på venter; set_kl altid) |
| S2 | venter → sender | TILLADT | afvist (42501) |
| S3 | venter → sendt | afvist (42501) | afvist (42501) |
| S4 | venter → delvis | afvist (42501) | afvist (42501) |
| S5 | venter → fejl | afvist (42501) | afvist (42501) |
| S6 | venter → annulleret | afvist (42501) | TILLADT — Annullér |
| S7 | sender → venter | afvist (42501) | afvist (42501) |
| S8 | sender → sender | TILLADT (mellem portioner) | TILLADT uden statusskift (Ret/Flyt kun på venter; set_kl altid) |
| S9 | sender → sendt | TILLADT | afvist (42501) |
| S10 | sender → delvis | TILLADT | afvist (42501) |
| S11 | sender → fejl | TILLADT | afvist (42501) |
| S12 | sender → annulleret | afvist (42501) | TILLADT — Stop resten |
| S13 | sendt → venter | afvist (42501) | afvist (42501) |
| S14 | sendt → sender | afvist (42501) | afvist (42501) |
| S15 | sendt → sendt | afvist (42501) | TILLADT uden statusskift (Ret/Flyt kun på venter; set_kl altid) |
| S16 | sendt → delvis | afvist (42501) | afvist (42501) |
| S17 | sendt → fejl | afvist (42501) | afvist (42501) |
| S18 | sendt → annulleret | afvist (42501) | afvist (42501) |
| S19 | delvis → venter | afvist (42501) | TILLADT — Prøv igen (som fejl → venter) |
| S20 | delvis → sender | afvist (42501) | afvist (42501) |
| S21 | delvis → sendt | afvist (42501) | afvist (42501) |
| S22 | delvis → delvis | afvist (42501) | TILLADT uden statusskift (Ret/Flyt kun på venter; set_kl altid) |
| S23 | delvis → fejl | afvist (42501) | afvist (42501) |
| S24 | delvis → annulleret | afvist (42501) | TILLADT — Annullér efter delvis |
| S25 | fejl → venter | afvist (42501) | TILLADT — Prøv igen (forsoeg og laast_kl nulstilles; gammelt send_kl afvises ikke) |
| S26 | fejl → sender | afvist (42501) | afvist (42501) |
| S27 | fejl → sendt | afvist (42501) | afvist (42501) |
| S28 | fejl → delvis | afvist (42501) | afvist (42501) |
| S29 | fejl → fejl | afvist (42501) | TILLADT uden statusskift (Ret/Flyt kun på venter; set_kl altid) |
| S30 | fejl → annulleret | afvist (42501) | TILLADT — Annullér efter »Blev ikke sendt« |
| S31 | annulleret → venter | afvist (42501) | TILLADT — Fortryd (kun når send_kl ligger frem; ellers 22023) |
| S32 | annulleret → sender | afvist (42501) | afvist (42501) |
| S33 | annulleret → sendt | afvist (42501) | afvist (42501) |
| S34 | annulleret → delvis | afvist (42501) | afvist (42501) |
| S35 | annulleret → fejl | afvist (42501) | afvist (42501) |
| S36 | annulleret → annulleret | afvist (42501) | TILLADT uden statusskift (Ret/Flyt kun på venter; set_kl altid) |

Ekstra på skiftene: annulleret → venter kræver send_kl frem (ellers 22023). fejl/delvis → venter afvises IKKE på et gammelt send_kl; vagten nulstiller forsoeg og laast_kl, og uret sender ved næste slag — kun til dem, der hverken har sendt_at i mail_spor eller står som usikker (række uden sendt_at og uden fejl).

### Appens kald (Mails-tråden 1/1) og alt andet

| Kald | Forventet |
|---|---|
| Opret `insert {id, emne, tekst, til, kontakter, send_kl, status:"venter"}` | ok; oprettet_af/created_at/rettet_at sættes af basen |
| Opret igen med samme id (dobbeltklik / to faner) | 23505 »allerede planlagt« |
| Opret med tid i fortiden | 22023 |
| Opret med status sender eller forsoeg | 42501 |
| Ret `update {emne, tekst, kontakter} .eq(status, venter)` | 1 række på venter; 0 rækker på sender; uden filter 42501 |
| Ret tekst på fejl · Ret på sender uden filter | PL001 (kopien findes) |
| Ret + annullér i ét (venter uden kopi) | 42501 |
| PLANRET (Chef 2/1): venter MED kopien (efter Prøv igen) — ret emne, tekst, til eller kontakter | **PL001** »Mailen er allerede i gang. Du kan kun flytte tidspunktet.« |
| Samme plan: flyt send_kl frem · til fortiden · annullér | ok · 22023 · ok |
| Flyt `update {send_kl} .eq(status, venter)` | ok; til fortiden 22023; på annulleret 42501 |
| Annullér `.in(status, [venter, fejl])` | ok |
| Fortryd `.eq(status, annulleret) .gt(send_kl, nu + 1 min)` | ok; uden appens filter og med passeret tid 22023 |
| Prøv igen på fejl og på delvis med gammelt send_kl | ok, forsoeg = 0 |
| Stop resten `.eq(status, sender)` | ok |
| Set `update {set_kl}` på fejl | ok |
| Admin sætter resultat, forsoeg, mail_outlook_id eller sendt_kl | 42501 |
| Admin sletter (venter eller annulleret) | 42501 — planer slettes ikke |
| Admin læser de 15 felter, appen læser | 1 række |
| Uret opretter · retter tekst · flytter send_kl · skifter kontakter_laast eller kopien · sletter | 42501 |
| Uret tager planen · sætter resultat/naeste_kl mellem portioner | ok |
| Kunde læser / annullerer | 0 rækker (RLS) |
| Kunde opretter · anon læser/opretter | 42501 |

## C · Serveren (PLANOUTSERVER, den rigtige index.ts i Node med falsk database med unikt indeks og falsk Graph/Brevo)

15 punkter: ADGANG, PROEV, ATOMISK (to kørsler samtidig), PORTIONER (100 → 40+40+20), TEKST1 (teksten fryses ved portion 1), HALVT (død kørsel tages op efter 10 min; den usikre sendes aldrig igen), AFMELDT (imens), FORNAVN, SMAA (små bogstaver; samme adresse én gang), DOEGN (280 → pause med naeste_kl), MS3 (3 forsøg → fejl + én intern besked), GRAPH5XX, ANNULLER (midt i), PROEVIGEN (efter delvis: kun modtageren med fejl; den usikre ikke), SIGNATUR.
Hvert punkt falder på v9 (15 af 15) og på sin egen variant (17 af 17), og består på grenen (61 tjek).

Tilføjet 2/1 (Chefs fire rettelser): LISTEFEJL (kan afmeldte, mail_spor eller døgntællingen ikke læses: intet sendes, planen låses op til næste slag), AFMSIDE (alle afmeldte læses side for side, også efter de første 1.000), TID (ingen ny modtager efter 100 s; resten i næste slag), KOPIANNUL (annulleret lige efter kopien: den tomme mail_outlook-række slettes igen, hvis ingen mail_spor peger på den). De fire falder på d2845d0f og på hver sin variant; 19 punkter, 23 af 23 varianter, 82 tjek.

**r3 (Sikkerhedschefens liste 2/1).** Den falske base har nu de påkrævede kolonner som live (mail_outlook: id, emne, tekst, til, antal, sendt_at, sendt_af · mail_spor: mail_id, email, spores, links, klik, hentninger). Nye punkter: PLANAF (kopien gemmes med sendt_af = planens oprettet_af), USIKKER (500/502/504, netfejl og timeout = usikker, aldrig igen), NUL (0 sendte = »fejl«, »Ingen kunne få mailen«), SEN (over 6 timer for sent = »Blev ikke sendt til tiden«; ikke efter et bevidst Prøv igen), KONTAKTID (samme kontakt aldrig to gange, selv med rettet adresse), ANNULFEJL (annulleret = ingen intern besked), FORSOEG (alle fejlveje tæller, efter 3 »fejl«), og ADGANG har fået det forfalskede service_role-token. 26 punkter, 32 af 32 varianter, 122 tjek. På d2845d0f falder 25 af 26 (PROEV består dér); med kun sendt_af rettet i d2845d0f falder hvert nyt punkt af sin egen grund.

**r4 (Chef og Sikkerhedschefen 2/1).** Nye punkter, som alle falder på 5278a6b5 og består på r4: EVIG (mail_spor-insert fejler af anden grund end 23505, eller portionen giver ingen fremgang = svigt), EVIGIGEN (samme i Prøv igen-grenen), DELVIS (svigt efter 3 med nogen sendt = »delvis«), VEDIKKE (0 sendt, nogen usikre = »Ved ikke, om mailen kom frem«), AFMGLID og AFMSTOP (afmeldte hentes med order/limit/gte på sidste adresse, ikke range; en fuld side uden ny adresse = intet sendes), SENPAUSE (6-timers-grænsen også for »sender« efter døgnloftets pause), DOEDTAL og TAELFEJL (slutFejl tæller altid mail_spor; kan den ikke, »Ved ikke, hvor mange der fik mailen«), SENDTFOER (sendt_at før opslaget i Sendt, som har 10 s), UVENTET (»Noget gik galt hos os«; loggen uden adresser og id'er), SRPERSON (Auth-opslaget er nul-uuid'et: 404 = ægte service_role, intet persondata), SQLTEKST (fortryd-2 låser tabellen før optællingen · rolletesten sætter forsoeg = 2, afviser user_metadata.rolle = 'admin' og svarer i ÉN select · hovedets linje 5). 39 punkter, 46 af 46 varianter, 156 tjek.

**Hvorfor nul-uuid'et skiller service_role fra anon:** Auths admin-veje (`/auth/v1/admin/...`) tjekker tokenets underskrift og rollen (service_role) FØR selve opslaget. Et ægte service_role-token kommer igennem og får 404, fordi brugeren `00000000-0000-0000-0000-000000000000` ikke findes. anon-nøglen, et brugertoken og et token med forfalsket underskrift stoppes før opslaget med 401/403. Svaret indeholder aldrig en bruger. Livetest: forfalsket token → 401; funktionens egen nøgle → uret virker (404 hos Auth ses ikke af Ida).

Rolletesten (r3): hele `request.jwt.claims` for admin (`app_metadata.rolle = 'admin'`), kunde A, kunde B, anon og service_role med nye uuid'er — intet skal erstattes. Nye tilfælde: kunde B læser/retter/opretter, oprettet_af = auth.uid(), proev_igen_kl kun af vagten (admin og uret: 42501; Prøv igen stempler den).

## D · Appen: »Blev ikke sendt endnu« (Chefs hul 2)

Ingen kolonne: appen regner det ud — `status = 'venter' and send_kl < nu − 20 min`. Uret kører hvert 5. minut, så 20 minutter er fire slag uden svar.
`resultat.usikker` er et TAL (antal rækker i mail_spor uden sendt_at og uden fejl). Hvem det er, læses i mail_spor for `mail_outlook_id`.

## E · Efter oplægning måles (Chef)

1. Kontrol-select'en nederst i planfilen: rls_til = true, politikker = 1, aabne_politikker = 0, vagt = 1, unikt_indeks_mail_spor = 1, ur_job = 1.
2. Rolletest-SQL: 0 rækker i afvigelserne, testdata_tilbage = 0.
3. mail-outlook: version, ACTIVE, Verify JWT TIL, index.ts sha256 = grenens (se loggen), krop.js uændret (af5cd766…).
4. 401 uden login og med anon-nøglen på `{art:"plan"}`.
4b. **Forfalsket service_role-token** (rigtig payload `{"role":"service_role","ref":"eikcvvppuphnananxcvp"}`, forkert underskrift) på `{art:"plan"}` → 401 (Sikkerhedschefen 2/1). Funktionen spørger selv Supabase Auth med tokenet; porten (Verify JWT) afviser det også.
5. Uret med proev: 200 med `klar: 0` (ingen planer endnu) — ingen mail sendt; `select count(*) from mail_outlook` og `mail_spor` uændrede.
6. `cron.job_run_details` for mail-outlook-plan: ingen kald, så længe ingen plan er klar (where exists).
7. Send nu til »Kun mig« som før (Ida selv, hvis hun vil) — ellers er SENDNU-ENS målingen.

Fortryd: først `supabase/sql/2027-01-02-mail-outlook-plan-fortryd-1-stop-uret.sql` (kun uret), så — hvis tabellen også skal væk — `…-fortryd-2-fjern-tabellen.sql`, der selv stopper, hvis en plan venter eller sender, og læg mail-outlook v9 op igen (index.ts sha256 03d5d7a0…, fast kopi i `tools/mailtekster/fast/mail-outlook-v9.ts.txt`).
