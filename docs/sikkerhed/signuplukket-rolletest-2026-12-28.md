# ROLLETEST · SIGNUPLUKKET (skrevet 28/12, FØR ændringen)

**Ændring:** `signup-med-kode` trin 2a. YOU GOT THIS-undtagelsen (kollegerne opretter sig med købekoden, højst 3) gælder kun for en kode med et køb bag, dvs. `virksomhed_id` er sat. Er der intet køb bag en YOU GOT THIS-kode, afvises et kald uden admin-token med 403 `lukket: true`, uanset `login_klar`.

**Anledning (MÅLT af Le Chef 28/12):** IDALIVETEST2026 står fire steder i den offentlige index.html. Koden er aktiv, forløbet er »YOU GOT THIS«, `login_klar` er false, der er ingen virksomhed og 0 logins. En fremmed kan derfor oprette op til 3 gratis logins i forløbet med koden fra kilden.

**MÅLT af Mails-tråden 28/12 (kun læsning):** af de 35 koder med forløbet »YOU GOT THIS« har 34 en `virksomhed_id`. Den eneste uden er IDALIVETEST2026. Rettelsen rammer altså ingen købt kode.

Ingen tabel, policy eller secret ændres. Kun funktionen ændres, og den kræver Idas eget klik for at blive lagt op.

## Testmarkør
Brugernavnet i hvert kald er `signuplukket-rolletest-2812-ugyldig`. Det har intet @ og kan ikke blive et login: `createUser` afviser det med 400. Adgangskoden er en tilfældig streng, der ikke gemmes.

## Roller og krav
1. **ANONYM (ingen token), POST med IDALIVETEST2026:**
   - FØR (set falde): svaret er IKKE 403 `lukket: true`. Kaldet slipper forbi 2a og standses først af det ugyldige brugernavn (400). Ingen bruger oprettes.
   - EFTER (set bestå): 403 med `lukket: true`.
2. **ANONYM, kontrolkode med køb:** en YOU GOT THIS-testkode med virksomhed og under 3 logins (TESTCLAUAN6N, 0 logins). Før og efter slipper kaldet forbi 2a og standses af brugernavnet (400, ikke 403). Købte koder er urørt.
3. **ANONYM, kode der ikke findes** (`SIGNUPLUKKETFINDESIKKE`): 400 »Koden er ikke gyldig« før og efter. Det viser, at måleren når frem og skelner.
4. **KUNDE A** (købt YOU GOT THIS-kode): antal logins på koden er det samme før og efter, og ingen række i auth.users er ændret. Kollegavejen (team, loftet på 3) er uændret for koder med køb (krav 2).
5. **KUNDE B / krydsadgang:** netop den vej, der lukkes. En fremmed kan ikke længere oprette et login i Idas testforløb med koden fra den offentlige fil (krav 1).
6. **ADMIN:** Ida kan fortsat oprette logins på IDALIVETEST2026 fra Backstage, fordi admin-grenen er uændret. IKKE MÅLT live: det kræver Idas eget token. Den falske database i spærren måler det.

## Tal, der skal være ens før og efter (målt 28/12)
- logins i alt (auth.users): 47
- koder i alt: 52
- brugere med testmarkøren: 0

## Spærre
`tools/designlaas/signuplukket-kilde.mjs` kører funktionens egen kode mod en falsk database. Den faldt på 4032 og består med rettelsen. Den står i koer.sh.

## Fortryd
Læg den forrige udgave af `supabase/functions/signup-med-kode/index.ts` op igen (4032).
