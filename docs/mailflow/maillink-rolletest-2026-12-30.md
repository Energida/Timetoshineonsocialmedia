# MAILLINK · rolletest for mail-outlook (defineret 30/12, FØR oplægning)

Ida 30/12 via Chef: »hvad gør jeg for at kunne tracke på aktiviteten i de mails jeg sender ud? hvis jeg fx gerne vil sende en mail på www.succesfulddetaildrift.dk/intro«.

## Hvad ændres (kun mail-outlook; ingen tabel, kolonne, RLS eller secret)
- krop.js: `www.…` og rene adresser på succesfulddetaildrift.dk/energida.dk (og underdomæner) bliver https-links. De måles som de andre. Teksten står, som Ida skrev den. Punktum og komma sidst hører ikke med, og mailadresser røres ikke.
- index.ts: `mail_spor.links` gemmes, FØR mailen sendes. Kan de ikke gemmes, sendes intet til den modtager (fejl »links ikke gemt«).
- index.ts: »Kun mig« (`til: "mig"`) spores (pixel). »Send en prøve til mig« (`art: "proeve"`) er uændret uden sporing.
- index.ts + krop.js `erSvar`: et svar er aldrig den sendte mail selv (samme internetMessageId), aldrig i Sendt, aldrig før sendt_at og aldrig et autosvar (kendt på emnet, for Mail.ReadBasic giver ingen headere). Det tidligste rigtige svar tæller med sit eget tidspunkt.
- Appen: succesfulddetaildrift.dk tæller som hjemmeside i »Sådan gik det«.

## Rolletest (efter oplægning, før Ida bruger det; kun Idas egen postkasse)
| Rolle | Kald | Forventet |
|---|---|---|
| anon | `{art:"svar", mail_id}` og `{emne,tekst,til:"mig"}` | 401 |
| kunde A / kunde B | samme | 403 |
| admin | `{emne:"Prøve", tekst:"Se www.succesfulddetaildrift.dk/intro.", til:"mig"}` | 200, sendt 1. mail_spor.links = ["https://www.succesfulddetaildrift.dk/intro"] står på rækken, FØR sendt_at er sat. spores = true |
| admin | klik på linket i mailen (Ida selv) | lander på /intro; klikket_at sat |
| admin | `{art:"svar", mail_id}` lige efter afsendelsen | nye: 0 (den sendte mail tæller ikke) |
| admin | Ida svarer på mailen fra Outlook, så `{art:"svar"}` | nye: 1, svaret_at = svarets tid |
| admin | autosvar (Ida slår fravær til et øjeblik, eller en testadresse med autosvar) | tæller ikke |
| admin | svar fra en anden adresse (Idas egen anden postkasse) på en mail til den | tæller med sin tid |

- Testdata: rækkerne i mail_outlook/mail_spor fra prøverne er Idas egne mails til sig selv. Ida beslutter, om de bliver. Ingen mail til kunder.
- MÅLT 30/12 (lokalt): maillink.test.mjs, 18 tjek; faldt på 4063 med 11 fund.
- IKKE MÅLT: kald mod den udlagte funktion.

## Lægges op
`npx supabase@latest functions deploy mail-outlook --project-ref eikcvvppuphnananxcvp` (krop.js følger med). Ingen SQL, ingen secrets. mail-spor ændres ikke.
