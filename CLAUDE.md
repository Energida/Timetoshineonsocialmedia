> **SKRIV DANSK — ALTID (Ida 19/11: »SKRIV DANSK! Lås det alle steder. Vil ikke se engelsk igen!!!!«).** Hvert ord Ida kan se er dansk: svar, statuslinjer undervejs, billedtekster, spørgsmål, knapper og kommandobeskrivelser. Kun kode og filnavne må stå som de er.

> **Rører din ændring database, auth, storage eller Edge Functions?
> Læs `ENERGIDA SECURITY CONTRACT.md` i denne mappe FØRST. Den er bindende.**

> **Rører din ændring noget, kunden ser (en side, en popup, en knap)?
> Læs `DESIGNLÅS.md` i denne mappe FØRST. Den seneste lås vinder, og låsning er fejning.**

> **INTET BYGGES UDEN OM DESIGNLÅSEN OG SIKKERHEDSCHEFEN (Ida 18/11).** Før der bygges noget nyt: buddet siger, hvilke af husets dele hvert element er, og sikkerhedschefen har set, hvilke data det rører. Porten STOPPER afvigelser. Se regel 5 i `../CLAUDE.md` afsnit 0a.

> **1:1-KONTROL FØR HVERT NUMMER (Ida 7/12 kl. ca. 12.00, ordret: »hvordan kan det ske vi ikke har en sådan fast kontrol??? Det skal vi have OMGÅENDE det har jeg da bedt om FLERE gange«).**
> Intet nummer lægges ud, før UX-politiet har holdt det BYGGEDE op mod det GODKENDTE (tegningen og Idas ord) på 390 og 1440 og skrevet rapporten `tools/designlaas/kontrol/<nummer>.md` med linjerne »UDGAVE <nummer>« og »1:1-KONTROL: …«, hver afvigelse med målte tal, og hvad der ikke er målt. Porten (`koer.sh`) er rød uden rapporten — også hos GitHub. Ida får afvigelserne sammen med beskeden om, at nummeret er ude; en afvigelse, kunden kan se, rettes før udlægning eller går til Ida som klik.

> **KUN BYGGETRÅDEN LÆGGER UD — ÉN UDGAVE AD GANGEN (Ida 7/12 kl. 11.15, ordret: »det skal du simpelthen få stoppet! INGEN andre tråde må komme med ændringer så den nuværende kørsel laves om. INGEN. Hvert nummer skal udgives live hurtigst mulig. dette skal skrives tydeligt så det ikke kan ske!!«).**
> 1. **Kun byggetråden (»Appen: bygger og lægger ud«) committer til og pusher `dashboard-og-database`.** Ingen anden tråd pusher, heller ikke en lille rettelse, heller ikke med Idas ja hos sig selv.
> 2. **Alle andre tråde afleverer en patch** mod den nyeste top i Ny chefs notemappe + én linje i `port-koe.md` (hvad, Idas ord/klik, hvad der er målt). Byggetråden lægger den ud som sit eget nummer.
> 3. **Mens en udgave er på vej** (fra byggetrådens port starter, til `version.txt` viser nummeret på b2b og admin): ingen anden port, ingen `koer.sh`, ingen nedbrudsmåling, ingen tunge Chrome-målinger på Macen, og intet push. `pgrep -f koer.sh` og sidste linje i `port-koe.md` læses, før noget startes.
> 4. **Ét nummer = én ting, og det går hele vejen til live, før det næste skubbes.** Køen og rækkefølgen står i `port-koe.md` og i `GODKENDT MEN IKKE UDE.md`; kun Ida ændrer rækkefølgen.

> **HVER FEJL LUKKES MED EN SPÆRRE — GÆLDER ALLE TRÅDE (Ida 8/12 kl. ca. 09.55, ordret: »Jeg vil gerne have, at du laver en ordre til systemet og alle tråde, at hver eneste gang vi finder en fejl, at vi finder ud af, hvordan er fejlen opstået, og sørger for, at vores sikkerhedskontrol og at vores byggeprotokol, at det bliver opdateret, sådan at vi ikke laver de samme fejl igen, så vi grundigt, inden vi lægger noget nyt ud, sikrer, at vi i hvert fald ikke laver de samme fejl.«)**
> 1. **Hver gang en fejl findes** (af Ida, en kunde, en tråd, porten eller sikkerhedstjekket), skrives den samme tur i `/Users/idajessen/Desktop/SoMe App/FEJL OG SPÆRRER.md`: hvad fejlen var, **hvordan den opstod**, og **hvorfor porten og sikkerhedstjekket ikke fangede den**.
> 2. **Fejlen er først lukket, når der er en spærre:** en prøve i porten (`tools/designlaas/`), et løfte hos sikkerhedschefen (`tools/sikkerhedschefen/`) eller — kun hvis det ikke kan måles — en linje i byggeprotokollen her. Spærren skal være set falde på fejlen og bestå på rettelsen. Rettelsen og spærren går ud i samme nummer, eller spærren står som åben i fejlloggen med navn på den, der skylder den.
> 3. **Før hvert nummer lægges ud,** læser byggetråden afsnittet »Åbne spærrer« i fejlloggen og 1:1-rapporten siger i én linje, at tidligere fejl på de berørte sider er tjekket (»TIDLIGERE FEJL: …«).
> 4. En prøve må gøres **strengere** på denne ordre uden nyt klik. At **lempe eller fjerne** en prøve kræver stadig Idas klik.
> 5. Andre tråde afleverer spærren sammen med patchen. En patch, der retter en fejl uden spærre eller uden linje i fejlloggen, sendes tilbage.

> **FEJL ER DAGENS PRIORITET 1 — GÆLDER ALLE TRÅDE (Ida 8/12 kl. ca. 10.30, ordret: »hvordan sikrer vi at de fejl der bliver fundet bliver dagens prioritet 1??«; hendes klik: »Ja, lås den«).**
> 1. **Fejl går forrest i køen.** Alt under »Åbne spærrer« i `FEJL OG SPÆRRER.md` og hvert fejlet løfte i morgenens sikkerhedsrapport lægges ud før nyt design og nye ønsker.
> 2. **Dagen starter med fejlene.** Byggetråden læser sikkerhedsrapporten og fejlloggen som det første og skriver dagens rækkefølge i `port-koe.md` med fejlene øverst.
> 3. **Hvert fejlet løfte får en række i fejlloggen samme morgen,** med navn på den tråd, der retter det.
> 4. **Nyt går kun foran en fejl,** hvis fejlen venter på Idas klik, eller Ida selv siger, at noget andet skal først.
> 5. **Ida får ét tal hver morgen:** hvor mange fejl der er åbne, og hvor mange der blev lukket i går.

> **BILLEDSIDER TIL IDA LAVES KUN MED VÆRKTØJET (spærre efter fejlen 8/12; Ida: »tjekker du ikke igennem designlåsen før du viser mig noget? … 1 ekstra returbesked på alt er jo sindssygt hvad det koster i tid og brug«).** Hvert skærmbillede tages med `~/Energida-byg-logs/vaerktoej/udsnit.js` (samme luft på alle fire sider), og siden laves med `python3 ~/Energida-byg-logs/vaerktoej/billedside.py`. Den nægter at lave siden, hvis noget er skåret over, hvis »nu«-billedet har en sort eller mørk streg, ramme eller flade, eller hvis en flade ikke står i farvemanualen. Ingen billedside skrives i hånden, ingen kant eller ramme lægges om et skærmbillede, og intet sendes til Ida uden linjen »BILLEDSIDE OK«. Gælder alle tråde.

> **HURTIGERE UD: SAMLEDE NUMRE, OG GITHUB ER DEN FULDE PORT (Ida 8/12 kl. ca. 12.15, ordret: »er det seriøst nødvendigt at ingen af de andre tråde skal være i bero for at du kan lægge ting ud? Jeg synes godt nok mine udgivelser går MARKANT langsommere end nogensinde før!«; hendes klik: »Ja, gør det sådan«). Denne lås er nyere end »ét nummer = én ting« og »koer.sh skal slutte med exit 0« lokalt og vinder, hvor de strider.**
> 1. **Rettelser må samles:** højst fire pr. nummer, og kun rettelser, Ida allerede har godkendt, og som hver for sig er set bestå deres egen prøve (spærre). Noget, der venter på Idas klik, kommer aldrig med i et samlet nummer.
> 2. **Nyt design og alt, der skal gennem kundeporten, går stadig ud alene** — ét nummer, én ting, med billederne og Idas klik.
> 3. **GitHub kører den fulde port.** På Macen køres kun de hurtige prøver: kildeprøverne og de prøver, der rører ændringen, hver set grøn på det præcise træ. Intet når kunderne, før GitHub er grøn. Rød hos GitHub: den rettelse, prøven peger på, tages ud, og resten skubbes igen samme tur.
> 4. **De andre tråde må bruge Chrome**, når byggetråden ikke selv måler; byggetråden skriver stadig »måler nu« / »fri« i `port-koe.md`, og kun byggetråden committer og pusher.
> 5. 1:1-rapporten har én linje pr. rettelse i nummeret (hvad, Idas ord/klik, hvad der er målt, og »TIDLIGERE FEJL«).

# DEPLOY: DEN AKTIVE CODE-TRÅD DEPLOYER (Ida 27. september 2026)

**Låsen fra 7. august (»kun sikkerhedstråden må committe og pushe«) er ophævet af Ida 27/9:** »Der er altid kun 1 aktiv code tråd og det er den der skal kunne gøre det.« RLS-oprydningen, som låsen beskyttede, er afsluttet; siden august har den aktive tråd deployet hver dag efter overleveringerne.

Denne fil ligger i repo-roden, fordi en tråd, der starter direkte her, ikke nødvendigvis indlæser `../CLAUDE.md`. Den fil gælder også.

## Sådan deployes

1. Design deployes kun efter Idas klik på det BYGGEDE, set på 390 og 1440 (`../CLAUDE.md` og `DESIGNLÅS.md`).
2. Bump `APP_VERSION`, `#versionsFod` og `version.txt` sammen.
3. `bash tools/designlaas/koer.sh` skal slutte med exit 0.
4. Commit og push med `ENERGIDA_SECURITY_DEPLOY=1` foran — **én git-kommando ad gangen**.
5. Vent, til `b2b.energida.dk/version.txt` viser den nye version, og se ændringen live.

## Det, der stadig gælder

- `.git/hooks/pre-commit` og `.git/hooks/pre-push` afviser commit og push uden `ENERGIDA_SECURITY_DEPLOY=1`. Krogene bliver stående som bremse mod utilsigtede commits.
- **`--no-verify` må ALDRIG bruges.**
- **Finder du uventede ændringer** i deployfilerne eller commits, du ikke selv har lavet: stop, og sig det til Ida. Overskriv intet.
- **`ENERGIDA SECURITY CONTRACT.md` gælder uændret.** Rører en ændring database, auth, storage eller Edge Functions, læses kontrakten først.

Historik: den oprindelige lås og baggrunden står i git-historikken for denne fil og i `../HÆNDELSESLOG - RLS (6.-7. august).md`. Grenen `parkeret-v1013-hjem-design-49b7654` er urørt.

# RETTELSER UD SAMME DAG (Ida 7. december 2026 · klik: »Ja, skriv dem ind«)

Idas ord: »hvordan undgår vi at rettelser fremover kommer ud azap og det ikke skal tage en uge?? hvordan sikrer vi at denne process aldrig gentager sig?!«

1. **En rettelse går ud alene, samme dag.** En fejl lægges aldrig i samme udgave som noget, der venter på Idas klik. Én ting pr. udgave. Er rettelsen målt grøn, lægges den ud nu, ikke »sammen med resten«.
2. **Nyt bygges slukket på sin egen gren.** Nyt design og nye funktioner bygges på en gren for sig og bag en kontakt, der står slukket, til Ida har klikket ja til det byggede. Det flettes aldrig ind i en arbejdskopi, der bærer rettelser.
3. **Én kø til porten, og ingen bunker natten over.** Kun én tråd lægger ud og kører den tunge port (`koer.sh`, nedbrud, hakjægeren) ad gangen. Ingen arbejdskopi står med ucommittede ændringer natten over: enten er det lagt ud, eller også ligger det committet på sin egen gren og står på `GODKENDT MEN IKKE UDE.md`.
4. **Ingen ny dag med godkendt, der ikke er live (Ida 7/12: »vi må aldrig gå videre til en ny dag uden alt godkendt og bygget er live. Så skal det køres over natten! Jeg må ALDRIG stå op til noget der er bygget og jeg har godkendt som ikke er live.«).** Alt, Ida har godkendt, og som er bygget, lægges ud samme døgn. Når det ikke ud om dagen, kører tråden det om natten: port, commit, push og tjek af live-versionen, én udgave ad gangen. Tråden stopper ikke for natten, mens noget godkendt og bygget ikke er live. Kan noget ikke komme ud (rød port, noget der kræver Idas egen hånd), står det øverst i morgenens besked med årsagen og et link.
5. **DU er ansvarlig for at holde Ida opdateret (Ida 7/12: »skriv ind at DU er ansvarlig for at holde mig opdateret på hvis noget ikke er godkendt eller ikke bygget!!!«).** Tråden, Ida taler med, fortæller hende af sig selv, uden at hun spørger, hvad der ikke er godkendt, og hvad der ikke er bygget: hver gang noget ændrer sig, og samlet hver morgen. Hver ting med et klikbart link til netop den. Ida skal aldrig selv opdage, at noget ligger og venter.

Baggrund: 7/12 lå Lyd-rettelsen i briefen målt og grøn, men kunne ikke komme ud, fordi den lå i samme arbejdskopi som coverbilledet, Content Studio og andre ting, der ventede på klik, og trådene måtte holde pause for hinandens port.

# SUPABASE: DEN AKTIVE TRÅD LÆGGER SELV OP (Ida 30. september 2026 kl. ~01.15)

Idas ord: »er der noget vi kan gøre for at jeg ikke selv skal lægge de kort op?«. Hendes klik: **»Ja, via CLI«**. Det vælter reglen om, at Ida selv ændrer Edge Functions og kører SQL-kortene.

- Ida logger selv ind én gang med `npx supabase@latest login`. Tråden bruger det login, men ser aldrig tokenet.
- Tråden deployer selv Edge Functions (`npx supabase@latest functions deploy <navn> --project-ref eikcvvppuphnananxcvp`) og kører selv databaseændringer.
- **ALDRIG:** API-nøgler, hemmeligheder eller adgangskoder. Dem sætter Ida selv i Supabase › Edge Functions › Secrets. Tråden sætter aldrig en secret med en værdi.
- **`ENERGIDA SECURITY CONTRACT.md` gælder uændret.** Hver funktion skal have de seks linjer, rolletesten skal være defineret FØR deploy, og der må være 0 testdata tilbage.
- **Hver ændring skrives i `../HÆNDELSESLOG - Supabase (fra 30. september).md` samme tur:** hvad, hvornår, hvorfor og hvordan det er målt. Ida skal kunne se alt, der er lagt ud, bagefter.
- Kortet i Maskinrummet skrives stadig som dokumentation og markeres »Lagt op af Claude«.
