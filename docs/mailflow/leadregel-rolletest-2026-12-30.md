# LEADREGEL · rolletest for mail-outlook, mail-udsend, mail-ur (defineret 30/12, FØR oplægning)

Chef 30/12 (MÅLT): Ida omdøbte »Lead« til »Ikke kontaktet«. LEAD_STATUS kendte kun »lead, ikke sendt, kontaktet, ikke igang«, så de tre funktioner regnede 235 kontakter for kunder og krævede ikke deres ja. Intet er sendt eller planlagt.

## Ændringen (én linje + listen i hver funktion; intet andet)
`LEAD_STATUS` → `KUNDE_STATUS = ["kunde","aktiv","passiv","afsluttet"]`, og `erLead = status ikke i KUNDE_STATUS && kilde ≠ "Gamle kunder"`. Alt ukendt, tomt eller omdøbt er lead, så en ny omdøbning er sikker. mail-outlook er v6 byte for byte bortset fra de linjer (krop.js uændret).

## Hvem skifter side (MÅLT 30/12, kun læsende tælling, ingen adresser)
| Status | Kontakter | Med mail | Ja | Nej | Uden svar | Gamle kunder | Lead i dag → efter | Får i dag, ikke efter |
|---|---|---|---|---|---|---|---|---|
| Ikke kontaktet | 235 | 172 | 156 | 0 | 16 | 12 | nej → ja | **5** |
| Kunde | 51 | 38 | 0 | 0 | 38 | 0 | nej → nej | 0 |
| Afsluttet | 34 | 14 | 0 | 0 | 14 | 0 | nej → nej | 0 |
| Kontaktet | 4 | 3 | 0 | 0 | 3 | 3 | ja → ja | 0 |
| Aktiv | 3 | 1 | 0 | 0 | 1 | 0 | nej → nej | 0 |
| Passiv | 3 | 0 | 0 | 0 | 0 | 0 | nej → nej | 0 |
Ingen kontakt har tom status i dag. Ingen får mails efter, der ikke fik før. De 5 = Ikke kontaktet med mail, uden ja og ikke fra Gamle kunder.

## Prøve før oplægning (MÅLT lokalt)
tools/mailtekster/leadregel.test.mjs kører hver funktions egen regel: 63 tjek, faldt på 4063/v6 med 15 fund.
- omdøbt/ukendt/tom status uden ja → springes over
- kunde/aktiv/passiv/afsluttet uden svar → får
- nej → altid springes over, også kunder og Gamle kunder
- Gamle kunder uden svar → får (som i dag)
- lead med ja → får

## Rolletest efter oplægning (uden at sende til kunder)
| Rolle | Kald | Forventet |
|---|---|---|
| anon | hver funktion | 401 |
| kunde A / B | hver funktion | 403 |
| admin | mail-outlook `{proev:true, til:"kontakter", kontakter:[<en af de 5>]}` | 0 får, sprunget.ikkeJa 1 (sender intet) |
| admin | mail-outlook `{proev:true, ...[<Kunde uden svar>]}` | 1 får |
| admin | mail-outlook `{proev:true, ...[<Ikke kontaktet fra Gamle kunder uden svar>]}` | 1 får |
| admin | mail-udsend `{proev:true, kontakter:[<en af de 5>, <Kunde uden svar>]}` | faar 1, sprunget.ikkeJa 1 (sender intet) |
| admin | mail-ur | har ingen prøvevej: kun 401/403; reglen er målt i prøven (samme linje som de to andre) |
Testdata: ingen. Prøven sender intet.

## Lægges op
Chef ad Management-vejen efter Idas klik: mail-outlook, mail-udsend, mail-ur. Ingen SQL, ingen secrets.
