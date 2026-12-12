# Hurtigsporet: en rettelse live på ca. 20 minutter

**Ida skal gøre én ting:** klikke ja eller nej til planen. Siger du ja, skal du også lægge én fil op på GitHub én gang (se »Sådan tændes det«). Indtil da er alt slukket, og udgivelsen kører som i dag.

## Sådan er det i dag (målt 11/12, de sidste 30 kørsler)
- Én maskine kører alle 123 prøver efter hinanden. En grøn kørsel tager **45–70 minutter**.
- Falder én prøve, køres det hele igen. Så tager det **90–187 minutter**.
- 12 af de sidste 30 kørsler blev aflyst, fordi et nyt skub kom, og 10 var røde. Mindst fire af de røde faldt på nedbrudsprøvens tidsmåling (+12 til +23 %), to på STUDIO-prøven og to på OPGNAVN. Kun 7 var grønne.
- Kørslen for v3621 var rød uden en eneste årsag i noterne. Der stod kun »exit code 1«.

## Sådan bliver det
1. **Prøverne kører side om side.** `koer.sh` deles i 8 grupper: nedbrud · gem og sikkerhed · seks designgrupper med 390 og 1440 i hver. Hver gruppe har sin egen maskine. Tiden bliver den længste gruppe i stedet for summen. **Målt på Macen 11/12 (v3622, én gruppe ad gangen):** summen var 55 minutter. Den længste gruppe er nedbrud med 15,6 minutter, og hver designgruppe tager ca. 3 minutter. **Omregnet til GitHub:** nedbrud kører i rigtig tid og tager det samme som på Macen. Andre prøver er ca. 1,9 gange langsommere end på Macen, og hver maskine skal bruge ca. 3 minutter til at starte. **Det giver ca. 20 minutter fra skub til live**, mod 45–70 i dag. Falder nedbrud første gang og består anden gang, bliver det ca. 36 minutter. I dag ville det have været op til 187. Tallet er omregnet, ikke målt på GitHub, fordi nøglen ikke må lægge workflow-filer op (se nederst). Første rigtige kørsel bliver målingen. Prøverne er de samme. Ingen er ændret, og ingen er sprunget over.
2. **Porten blokerer altid.** Syntaks og versionsnummer, gem-prøverne, sikkerhedschefens modprøver og kontraktens §8, nedbrud og ALLE designprøver på 390 og 1440. Det er flere end »kun de ændrede skærme«, fordi alt ligger i `index.html`, og fordi det alligevel ikke tager længere tid. Hver skærm måles altså stadig af DEN STØRSTE REGEL.
3. **Efter udgivelsen** venter GitHub, til `version.txt` viser det nye nummer. Så kører den de prøver, der aldrig er blevet målt på GitHub (hakjægeren, mellemtilstandene og briefen i rigtig tid, som kræver en nyere Node) og karantænen. Falder de, kommer en rød note med det samme, og så følger en rettelse eller en tilbagerulning.
4. **Tilbagerulning med ét skub:** `bash tools/hurtigspor/tilbagerul.sh` lægger den forrige grønne version tilbage på `produktion`. Med et nummer, fx `… tilbagerul.sh 3620`, lægges netop den tilbage. Hver grøn udgivelse får mærket `udgivet/<nummer>`. Skubbet bruger `--force-with-lease` og lykkes kun, hvis ingen har udgivet imens. `dashboard-og-database` røres ikke.
5. **Karantæne for ustabile prøver** (`tools/hurtigspor/karantaene.json`). Prøven kører stadig og melder, men den spærrer ikke de andre. Kravene er: en række i fejlloggen, Idas klik, højst 7 dage og derefter blokerer den igen. En gem-, sikkerheds- eller nedbrudsprøve kan aldrig komme i karantæne. En prøve, der forsvinder fra `koer.sh`, stopper porten (`kendte-proever.txt`). Prøver må aldrig bare slettes.
6. **Ét skub aflyser aldrig et andet.** Hver commit har sin egen kørsel, og ingen står i kø bag en rød. Udgivelsen skubber aldrig med magt: kommer et nyere skub først, er det ældre allerede med i det.
7. **Hvert fund bliver en rød note** med gruppens navn (`::error`). Falder en gruppe uden en eneste FEJL-linje, står dens sidste linjer i noten. En gruppe, der kun er grøn i andet forsøg, markeres »ustabil«, så prøven bliver rettet.

Målingen fandt to forhold i den gamle port, som hurtigsporet retter: (a) SELE UX skriver sine fund uden ordet FEJL (»fliser med kant paa computeren · hf-blok«). Derfor stod v3621 kun med »exit code 1«. Nu bliver de til røde noter. Selve prøven er stadig forældet efter din lås om kanter og skal rettes i byggetråden. (b) et fund i APPBRUG-DAG blev slugt, fordi `HERO_OK=1` blev sat igen længere nede. I hurtigsporet stopper fundet porten.

## Sådan tændes det (efter dit ja)
- **Du lægger filen op én gang.** GitHub afviser Macens nøgle, når den skal ændre workflow-filer. Derfor skal du lægge `.github/workflows/hurtigspor.yml` op på GitHub (Add file › Upload på `dashboard-og-database`) eller give nøglen rettigheden »workflow«.
- Tråden lægger så filen `tools/hurtigspor/TAENDT` ud og ændrer `designlaas.yml`, så den kun kører, når man beder om det. Den gamle port findes altså stadig.
- Én ændring pr. udgivelse, som i dag (CLAUDE.md »Rettelser ud samme dag«).

Bygget slukket på grenen `claude/hurtigsporet-0c7636` (oven på `dashboard-og-database` v3622). Intet er skubbet til `dashboard-og-database` eller `produktion`. Forsøget på at skubbe målegrenen `hurtigspor-maaling/1` blev afvist af GitHub (workflow-rettighed), så intet ligger på GitHub.
