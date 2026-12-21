# Opsætning af database + GDPR-tjekliste

## Del 1 — Sådan kobler du databasen på (ca. 15 min)

1. **Opret konto** på [supabase.com](https://supabase.com) → "New project".
   - **Vælg region: EU (Frankfurt)** ← vigtigt for GDPR.
   - Vælg en database-adgangskode (gem den et sikkert sted).
2. **Opret tabellen**: gå til **SQL Editor → New query**, indsæt hele indholdet af
   [`supabase-setup.sql`](supabase-setup.sql) og tryk **Run**.
3. **Opret dit eget login**: **Authentication → Users → Add user** → skriv din
   e-mail + en adgangskode. Det er det login, du bruger til dashboardet.
4. **Hent dine nøgler**: **Project Settings → API**. Kopiér:
   - *Project URL* (fx `https://xxxx.supabase.co`)
   - *anon public* nøglen
5. **Sæt dem ind i appen**: åbn `index.html`, find de to linjer øverst og udfyld:
   ```js
   window.SUPABASE_URL = "https://xxxx.supabase.co";
   window.SUPABASE_ANON_KEY = "eyJhbGciOi...";
   ```
6. **Færdig.** Nu gemmes alle profiler i databasen. På `#admin` bliver du bedt om at
   logge ind, og kun du kan se kunderne — fra hvilken som helst enhed.

> Indtil felterne er udfyldt, kører appen videre på browserens localStorage (prototype),
> så du kan altid teste uden database.

### Godt at vide om sikkerhed
- `anon public`-nøglen **må** ligge i koden — den giver kun lov til at *oprette* en profil,
  ikke at læse andres. Læsning/redigering kræver dit login.
- Mulig fremtidig hærdning: spam-beskyttelse (fx Cloudflare Turnstile) på oprettelse,
  og at flytte AI-kaldet til en server-funktion så API-nøglen ikke tastes i browseren.

---

## Del 2 — GDPR-tjekliste

Koden er bygget **GDPR-klar** (EU-hosting, adgangsstyring, sletning, dataminimering).
Fuld compliance kræver også disse handlinger fra dig som **dataansvarlig**:

- [ ] **Databehandleraftale (DPA)** underskrevet med:
  - [ ] Supabase (findes under deres Legal/DPA — kan accepteres online)
  - [ ] Anthropic (AI-strategien sendes til deres API)
  - [ ] Crisp (chat-widgeten i appen)
  - [ ] OpenAI (tale til tekst, Edge Function `tale-tekst`, 19/12): lyden fra mikrofonen på iPhonens hjemmeskærm sendes via Supabase (EU) til OpenAI (USA), som skriver teksten. Intet gemmes hos os, hverken lyd eller tekst. Kun når kontakten `TALESERVER_TAENDT` er tændt. Overførsel til tredjeland: OpenAI's DPA + Data Privacy Framework.
  - [ ] Microsoft (Microsoft 365, Edge Function `mail-outlook`, 21/12): Mails via Outlook sender fra Idas egen postkasse kontakt@energida.dk via Microsoft Graph. Microsoft får modtagerens navn og mailadresse og selve mailen, som ligger i Idas Sendt-mappe som enhver anden mail. Funktionen læser kun afsender og tid på svar, aldrig svarenes indhold. Microsoft får kun det, der skal til for at sende: afsender, modtager, emne, tekst og signaturen. **Hvad vi gemmer:** emnet og teksten i `mail_outlook` og pr. modtager navn, mail, hvilke links der er klikket og hvornår, og om der er svaret, i `mail_spor`. Åbninger gemmes kun hos kontakter med »Må spores« = ja (`contacts.spor_ok`, standard nej). **Hvorfor:** Ida bad 21/12 om et »overblik over sendte og åbnede mails«, og det overblik kan ikke laves uden at gemme det sendte. **Hvem kan se det:** kun administratorer, sikret med RLS og `er_admin()`. Anonym, kunde A og kunde B får 0 rækker, og det er bevist i rolletesten før deploy. Der gemmes ingen IP, ingen browser og intet fingeraftryk. Dækket af Microsofts Products and Services DPA, som følger med Microsoft 365-abonnementet. Tjek selv, at dataplaceringen er EU: Microsoft 365 admin › Indstillinger › Organisationsindstillinger › Organisationsprofil › Dataplacering.
- [ ] **Databehandling i EU**: bekræft at Supabase-projektet er oprettet i EU-region.
- [ ] **Privatlivspolitik** tilgængelig i appen (hvad gemmes, hvorfor, hvor længe, rettigheder).
- [ ] **Samtykke** før en profil indsendes (afkrydsningsfelt + link til privatlivspolitik).
- [ ] **Cookie-samtykke** for Crisp-chatten (den sætter cookies).
- [ ] **Oplys om AI**: fortæl brugeren at input sendes til en AI-tjeneste (Anthropic, USA) —
  overførsel til tredjeland kræver retligt grundlag (SCC / Data Privacy Framework).
- [ ] **Dataminimering**: undlad at bede om mere personinfo end nødvendigt. Bed brugere om
  *ikke* at skrive følsomme personoplysninger i fritekst-felterne.
- [ ] **Rettigheder**: du kan allerede slette en profil (Slet-knappen). Hav en proces for
  indsigts- og sletteanmodninger.
- [ ] **Opbevaringsperiode**: beslut hvor længe profiler gemmes, og slet ældre data.

> ⚠️ Dette er praktisk vejledning, ikke juridisk rådgivning. Ved tvivl — især om DPA'er og
> tredjelandsoverførsler — så få det tjekket af en med GDPR-forstand. Datatilsynet (datatilsynet.dk)
> har gode vejledninger.
