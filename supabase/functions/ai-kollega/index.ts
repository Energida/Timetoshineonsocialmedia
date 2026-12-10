// ===== SIKKERHEDSKONTRAKTEN §3 — DE SEKS LINJER (9/12) =====
// 1. Verify JWT: TIL.
// 2. Hvem må kalde: kun en indlogget bruger (kunde eller administrator). Appens offentlige nøgle afvises (401).
// 3. Egen adgangskontrol: kalderens token slås op hos Supabase Auth (/auth/v1/user), før indholdet læses.
// 4. Service-role: nej.
// 5. Tabeller og data: ingen. Funktionen læser kun det, kalderen sender (briefens felter).
// 6. Direkte omkostning: JA — hvert kald koster AI-forbrug hos Anthropic. Derfor login først.
// Supabase Edge Function: ai-kollega
// Content makker i briefen: hooks, cover-tekst, caption og grammatiktjek.
// Plus Manus-quizzens "Bed om et bud" og "Spoerg mig" (opgave: manus_forslag) — 1. august.
// Opret i Supabase Dashboard -> Edge Functions -> Deploy new function -> navn: ai-kollega
// Kraever secret: ANTHROPIC_API_KEY (Dashboard -> Edge Functions -> Secrets)
// OPDATERET 31/7: hele briefen laeses foer svaret, AI'en skriver ALDRIG hashtags,
// og der er kommet en grammatik-opgave.
// OPDATERET 2/8 (ret-arket): Succesraketten er kollegaens filter, formatet routes
// (reel/karrusel/stille), foerste hook er dens bedste bud, karruseller faar slides,
// og den siger hvad der manglede i stedet for at digte det.

Deno.serve(async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  };
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Brug POST." }), { status: 405, headers: { ...cors, "content-type": "application/json" } });
  /* ===== ADGANG (9/12, sikkerhedstjekket K3; Idas klik »Ja, luk dem«) — FØR indholdet læses og før AI'en kaldes =====
     Appens offentlige nøgle er ikke et login (kontrakten §3). Kalderens token slås op hos Supabase Auth; kun en rigtig, indlogget bruger kommer videre. */
  const jwt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return new Response(JSON.stringify({ error: "Du er ikke logget ind." }), { status: 401, headers: { ...cors, "content-type": "application/json" } });
  try {
    const hvem = await fetch((Deno.env.get("SUPABASE_URL") ?? "") + "/auth/v1/user", { headers: { Authorization: "Bearer " + jwt, apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" } });
    const bruger = hvem.ok ? await hvem.json() : null;
    if (!bruger || !bruger.id) return new Response(JSON.stringify({ error: "Du er ikke logget ind." }), { status: 401, headers: { ...cors, "content-type": "application/json" } });
  } catch (_e) {
    return new Response(JSON.stringify({ error: "Dit login kunne ikke bekræftes." }), { status: 401, headers: { ...cors, "content-type": "application/json" } });
  }
  try {
    const b = await req.json();
    const {
      titel = "", beskrivelse = "", format = "", soejle = "", serie = "",
      formaal = "", greb = "", foelelse = "", handling = "", brand = {},
      cta = "", maalgruppe = "", hook = "", hookTekst = "", indhold = "",
      lyd = [], undertekster = "", opgave = "", tekst = "",
      // Manus-quizzen (1/8): Idas udkast sendes retur og kommer tilbage som et bud
      overskrift = "", hvorfor = "", kildehenv = "", kilde = "",
      lektion = "", manus = "", type = "",
      // "Spoerg mig": hendes kommentar er et spoergsmaal, ikke en note til hende selv
      spoergsmaal = "", naboer = "", forloeb = "",
      // Ret-arket 2/8: Succesraketten og formatsporet. Er de ikke med (gammel app),
      // opfoerer funktionen sig praecis som foer.
      raket = {}, formatspor = "",
    } = b;

    // ---------- GRAMMATIKTJEK ----------
    if (opgave === "grammatik") {
      const gPrompt = `Du er dansk korrekturlaeser. Ret stavning, tegnsaetning og grammatik i teksten herunder.

HAARDE REGLER:
- Bevar stemmen, ordvalget og laengden. Du omskriver IKKE og forbedrer ikke formuleringer.
- Bevar linjeskift og afsnit praecis som de staar.
- Bevar bevidste stilgreb: tankestreger, smaa bogstaver i starten af en linje, talesprog, bandeord.
- Roer ALDRIG hashtags, @-navne, tal, priser eller egennavne.
- Er der intet at rette, returnerer du teksten uaendret.

TEKSTEN:
${tekst}

Returner JSON: "rettet" = hele teksten med rettelser, "aendringer" = kort liste (max 6) over hvad du rettede, fx "kommafejl: 'nyligt, i' -> 'nyligt i'".`;
      const gRes = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": Deno.env.get("ANTHROPIC_API_KEY") ?? "",
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-opus-4-8",
          max_tokens: 2500,
          messages: [{ role: "user", content: gPrompt }],
          output_config: {
            format: {
              type: "json_schema",
              schema: {
                type: "object",
                properties: {
                  rettet: { type: "string" },
                  aendringer: { type: "array", items: { type: "string" } },
                },
                required: ["rettet", "aendringer"],
                additionalProperties: false,
              },
            },
          },
        }),
      });
      const gData = await gRes.json();
      if (!gRes.ok) throw new Error(gData?.error?.message ?? gRes.status);
      const gTekst = (gData.content ?? []).find((x) => x.type === "text")?.text ?? "{}";
      return new Response(gTekst, { headers: { ...cors, "content-type": "application/json" } });
    }

    // ---------- MANUS-QUIZZEN: et bud paa Idas eget udkast ----------
    // Hun skriver et udkast i quizzen og trykker "Bed om et bud". Svaret ERSTATTER intet:
    // det vises ved siden af hendes tekst, og hun vaelger selv. Derfor maa det aldrig komme
    // tilbage som "en bedre version" — det skal komme tilbage som HENDES saetning, faerdig.
    if (opgave === "manus_forslag" && String(spoergsmaal || "").trim()) {
      // Hun er i tvivl om noget ved forslaget - typisk om det hoerer til i netop det modul.
      // Svaret skal se lektionen som en del af HELHEDEN, ikke som et loesrevet stykke tekst.
      const sPrompt = `Ida bygger et forloeb om sociale medier til danske detailbutikker. Hun sidder med et forslag til en tilfoejelse i et af sine manuskripter og er i tvivl om noget. Svar hende.

SVAR SAADAN:
- Tag stilling. Hun spoerger for at faa en holdning, ikke en opremsning af muligheder. Anbefal noget.
- Vaer konkret om HVOR i forloebet noget hoerer hjemme, og hvorfor - brug lektionsnumrene.
- Er hun i tvivl om modulet, saa sig lige ud om du er enig, og peg paa det bedre sted, hvis der er et.
- Kort. Max 150 ord. Dansk. Ingen emojis, ingen floskler, ingen punktopstilling med fed skrift.
- Naevn ALDRIG en kunde eller virksomhed ved navn. Brug ALDRIG ordet "kursus" - sig forloebet eller lektionerne.
- Er du i tvivl, saa sig det. Du maa ikke opfinde indhold i lektioner, du ikke har faaet teksten paa.

HELE FORLOEBET, LEKTION FOR LEKTION:
${forloeb || "-"}

HUN STAAR PAA: ${lektion || "-"}
${naboer ? `NABOLEKTIONER: ${naboer}\n` : ""}${manus ? `LEKTIONENS MANUSKRIPT:\n"""\n${String(manus).slice(0, 8000)}\n"""\n` : ""}
FORSLAGET, DET HANDLER OM:
- Hvad: ${overskrift || "-"}
- Hvorfor det er foreslaaet: ${hvorfor || "-"}
- Kilde: ${kildehenv || "-"}${kilde === "idas_ord" ? " (hendes egne ord ordret)" : " (mit forslag)"}
- Teksten: ${tekst || "-"}

HENDES SPOERGSMAAL:
"""
${spoergsmaal}
"""

Returner JSON: "svar" = dit svar til hende.`;

      const sKald = (model: string) => fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": Deno.env.get("ANTHROPIC_API_KEY") ?? "",
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          max_tokens: 1500,
          messages: [{ role: "user", content: sPrompt }],
          output_config: {
            format: {
              type: "json_schema",
              schema: {
                type: "object",
                properties: { svar: { type: "string" } },
                required: ["svar"],
                additionalProperties: false,
              },
            },
          },
        }),
      });
      let sRes = await sKald("claude-opus-5");
      if (!sRes.ok) sRes = await sKald("claude-sonnet-5");
      const sData = await sRes.json();
      if (!sRes.ok) throw new Error(sData?.error?.message ?? sRes.status);
      const sTekst = (sData.content ?? []).find((x) => x.type === "text")?.text ?? "{}";
      return new Response(sTekst, { headers: { ...cors, "content-type": "application/json" } });
    }

    if (opgave === "manus_forslag") {
      const mPrompt = `Du hjaelper Ida med at faerdiggoere en passage til et manuskript, hun selv skal sige hoejt foran et kamera.

DET HER ER HENDES UDKAST. Din opgave er at goere det faerdigt i HENDES stemme - ikke at skrive det om til dit eget sprog.

HAARDE REGLER:
- Behold hendes ord, hendes billeder og hendes rytme. Retter du en formulering, skal det vaere fordi den er uklar eller ufaerdig - ikke fordi du kunne sige det pænere.
- Er saetningen afbrudt eller ender i et spoergsmaalstegn, hun ikke har svaret paa, saa faerdiggoer den i den retning, hun tydeligvis var paa vej.
- Samme laengde som udkastet, plus/minus lidt. Du udvider ikke.
- Dansk talesprog. Det skal kunne SIGES hoejt uden at snuble. Korte saetninger. Ingen indskudte bisaetninger i tre led.
- INGEN emojis. INGEN udraabstegn. Ingen marketingfloskler ("i en verden hvor", "det handler om", "noeglen til").
- Naevn ALDRIG en kunde eller virksomhed ved navn. Skriv "en butiksejer", "en kunde".
- Brug ALDRIG ordet "kursus". Sig "forloebet" eller "lektionerne".
- Tiltal seeren som "du".

LEKTIONEN: ${lektion || "-"}
${manus ? `MANUSKRIPTET, PASSAGEN SKAL IND I - ram den samme tone:\n"""\n${String(manus).slice(0, 6000)}\n"""\n` : ""}
HVAD PASSAGEN SKAL: ${overskrift || "-"}
${hvorfor ? `HVORFOR DEN SKAL MED: ${hvorfor}\n` : ""}${kildehenv ? `KILDE: ${kildehenv}${kilde === "idas_ord" ? " (det er hendes egne ord ordret - behandl dem varsomt)" : ""}\n` : ""}${type === "rettelse" ? "BEMAERK: passagen ERSTATTER en saetning i manuskriptet, saa den skal glide ind i saetningen omkring den.\n" : ""}
HENDES UDKAST:
"""
${tekst}
"""

Returner JSON: "forslag" = passagen faerdig, klar til at blive sagt hoejt. "hvad" = max 4 korte linjer om hvad du gjorde og hvorfor, fx "afsluttede den afbrudte saetning" eller "delte en lang saetning i to, saa den kan siges i eet aandedrag". Gjorde du intet, skriver du det.`;

      const kald = (model: string) => fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": Deno.env.get("ANTHROPIC_API_KEY") ?? "",
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          max_tokens: 2500,
          messages: [{ role: "user", content: mPrompt }],
          output_config: {
            format: {
              type: "json_schema",
              schema: {
                type: "object",
                properties: {
                  forslag: { type: "string" },
                  hvad: { type: "array", items: { type: "string" } },
                },
                required: ["forslag", "hvad"],
                additionalProperties: false,
              },
            },
          },
        }),
      });

      // Er den nyeste model ikke aaben paa noeglen, falder den tilbage — knappen maa ikke
      // doe paa et modelnavn.
      let mRes = await kald("claude-opus-5");
      if (!mRes.ok) mRes = await kald("claude-sonnet-5");
      const mData = await mRes.json();
      if (!mRes.ok) throw new Error(mData?.error?.message ?? mRes.status);
      const mTekst = (mData.content ?? []).find((x) => x.type === "text")?.text ?? "{}";
      return new Response(mTekst, { headers: { ...cors, "content-type": "application/json" } });
    }

    // ---------- HOOKS / COVER / CAPTION ----------
    // Drejebogens fire byggesten (Ida 2/8) — droemmekunden og vaerdierne laa i appen
    // hele tiden, men blev aldrig sendt. Der er intet at bygge, kun at give videre.
    const dk = (brand && brand.droemmekunde) ? brand.droemmekunde : {};
    const vaerdiDel = (brand && Array.isArray(brand.vaerdier) && brand.vaerdier.length)
      ? brand.vaerdier.map((v) => `- ${v.navn}: ${v.tekst}`).join("\n")
      : "";
    const brandDel = (brand && (brand.why || brand.usp || brand.analyse || (brand.droemmekunde && brand.droemmekunde.tekst) || (brand.vaerdier && brand.vaerdier.length)))
      ? `
KUNDENS DREJEBOG — brandfundamentets FIRE BYGGESTEN.
Alt, du foreslaar, skal tale ud fra dette. Det er DERES stemme, ikke en generisk butiks.

1. DRIVKRAFTEN — hvorfor forretningen findes:
${brand.why || "-"}

2. DROEMMEKUNDEN — den ene person, alt indhold laves til:
${dk.navn ? `Kunden hedder ${dk.navn}.` : ""}
${dk.tekst || "-"}
${(dk.situationer && dk.situationer.length) ? `Situationer, kunden staar i:\n${dk.situationer.map((x) => "- " + x).join("\n")}` : ""}
${dk.sekundaer ? `Sekundaer maalgruppe: ${dk.sekundaer}` : ""}

3. VAERDIERNE — det, forretningen goer sig umage med:
${vaerdiDel || "-"}

4. USP'EN — det, kun de kan:
${brand.usp || "-"}

Om forretningen og markedet: ${brand.analyse || "-"}

SAADAN BRUGER DU DEM: droemmekundens SITUATIONER er det mest konkrete, du har — de
siger, HVORNAAR indholdet er relevant, og et hook, der rammer en af dem, virker.
Vaerdierne bestemmer tonen, ikke ordene: skriv ALDRIG vaerdiernes navne i teksten.
Drivkraften og USP'en er filteret — de afgoer, hvilken vinkel der er deres, og hvilken
der kunne staa paa en hvilken som helst butik.
`
      : "";

    // Det, de ALLEREDE har svaret i briefen. Svaret skal bygge videre paa det — ikke opfinde noget nyt.
    const briefDel = [
      hook ? `- Hooket (foerste klip): ${hook}` : "",
      hookTekst ? `- Skaermtekst i hooket: ${hookTekst}` : "",
      indhold ? `- Indholdets opbygning: ${indhold}` : "",
      maalgruppe ? `- Opslaget taler til: ${maalgruppe}` : "",
      (lyd && lyd.length) ? `- Lyd: ${lyd.join(", ")}` : "",
      undertekster ? `- Undertekster: ${undertekster}` : "",
    ].filter(Boolean).join("\n");

    /* SAADAN BYGGES ET OPSLAG (ret-arket 2/8, punkt A1) — de tre trin som filter.
       OMDOEBT 1/9: blokken hed foer "Energidas contentmodel — Succesraketten", og det
       er ikke laengere sandt. Contentmodellen er HELE systemet (Energi · Strategi ·
       Resultat), og Succesraketten er ugens ARBEJDSGANG — ikke opbygningen af eet
       opslag. De tre trin er briefens indre struktur og faar INTET faellesnavn
       (Idas klik-valg 1/9: "det skal jo bare vaere briefens opbygning").
       Kollegaen blev altsaa fodret med den gamle model og formede hvert forslag
       efter den. */
    const rk = (raket && typeof raket === "object") ? raket : {};
    const trin = (x) => (x && x.navn) ? `${x.nr}. ${x.navn} — ${x.metode}. Maalet: ${x.maal}` : "";
    const raketDel = (rk.hook || rk.indhold || rk.caption)
      ? `
SAADAN BYGGES ET OPSLAG
Hvert felt hoerer til praecis eet af de tre trin:
- Hook og cover: ${trin(rk.hook) || "-"}
- Indholdet: ${trin(rk.indhold) || "-"}
- Caption og CTA: ${trin(rk.caption) || "-"}
Loes hver del for DENS trin. Et hook skal fange — det skal ikke ogsaa forklare eller
saelge. En caption skal foere til handling — den skal ikke gentage det, der allerede
har fanget og fastholdt. Skriv ALDRIG trinnets navn i selve forslaget; de tre trin er din
tankegang, ikke kundens tekst.`
      : "";

    // FORMATSPORET (ret-arket punkt C2) — reel, karrusel eller stillestaaende.
    const fLow = String(format || "").toLowerCase();
    const spor = String(formatspor || "").toLowerCase()
      || (fLow.indexOf("karrusel") > -1 ? "karrusel"
        : (fLow.indexOf("kort") > -1 && fLow.indexOf("reel") > -1) ? "kortreel"
        : fLow.indexOf("reel") > -1 ? "reel" : "stille");
    const erKarrusel = spor === "karrusel";
    const formatDel = erKarrusel
      ? `
FORMATET ER EN KARRUSEL
Foerste slide er baade forside og hook. Den staar stille, saa den maa rumme lidt mere
end en Reel — men skal stadig kunne afkodes hurtigt.
- Hovedoverskrift: sigt efter 4-10 ord, hoejst 12.
- Stoettelinje: hoejst 8 ord, og kun hvis overskriften har brug for praecisering.
- Undgaa afsnit paa foerste slide.
Foerste slide skal aabne en relevant tanke, kontrast eller udfordring, som goer naeste
slide noedvendig — uden at forklare hele indholdet.`
      : spor === "kortreel"
      ? `
FORMATET ER EN KORT-REEL
Det her er IKKE bare en kortere Reel. EEN teksthook staar paa skaermen HELE vejen
igennem — den skifter ikke undervejs — og til sidst kommer CTA'en. Typisk 5-8 sekunder.
- Der er KUN EET tekstfelt. Foreslaa aldrig to felter, sekventiel visning eller tekst,
  der aendrer sig undervejs. Det findes ikke i dette format.
- Hooket skal kunne holde til at blive laest FLERE GANGE. Det skal ikke bare stoppe
  scrollet — det skal stadig give mening og stadig vaere sandt, naar man har set paa det
  i seks sekunder. Et hook, der kun virker i et glimt, falder fra hinanden her.
- Sigt efter 4-8 ord. Ikke kortere for kortheden skyld, men kort nok til at kunne
  laeses i ro.
- Coverteksten ER som regel den samme tekst. Foreslaa kun en anden, hvis den fanger
  vaesentligt bedre i profiloversigten.
- Captionen baerer alt det, seks sekunder ikke naar at sige. Den maa gerne vaere
  laengere end ved en almindelig Reel.
- Videoen viser; teksten paastaar. Lad dem ikke sige det samme.`
      : spor === "reel"
      ? `
FORMATET ER EN REEL
Hooket er den samlede aabning: foerste klip, skaermtekst, en mundtlig aabning eller en
kombination. Vurder derfor aldrig teksten isoleret fra det visuelle.
- Skaermtekst: sigt efter 3-7 ord pr. tekstfelt, hoejst 10.
- Covertekst: sigt efter 2-5 ord, hoejst 7, hoejst to linjer.
- Gentag ikke det, billedet allerede fortaeller tydeligt.
Er foerste klip i sig selv staerkt og forstaaeligt, saa overvej, om teksten boer vaere
meget enkel eller helt undlades. Laeg aldrig mere tekst paa, blot fordi der er bedt om
hjaelp til et hook.`
      : `
FORMATET STAAR STILLE (opslag eller story)
Der er ingen bevaegelse til at fange oejet, saa teksten og motivet skal baere det alene.
Blikfanget skal goere emnet tydeligt med det samme.
- Skaermtekst: sigt efter 3-7 ord, hoejst 10.
- Covertekst: sigt efter 2-5 ord, hoejst 7.
Gentag ikke det, billedet allerede fortaeller.`;

    const prompt = `Du er content-makker for en dansk lokal butik. De er ved at bygge et opslag og har brug for forslag.
${brandDel}

OPSLAGET:
- Titel/ide: ${titel}
- Beskrivelse: ${beskrivelse || "-"}
- Format: ${format || "Reel"}
- Indholdssoejle: ${soejle} (serie: ${serie || "-"})
- Soejlens formaal: ${formaal || "-"} · Greb: ${greb || "-"}
- Maalgruppen skal foele: ${foelelse || "-"}

CTA — DET HER ER VALGT I BRIEFEN OG SKAL FOELGES:
- Maalgruppen skal: ${cta || handling || "-"}
Du maa ALDRIG foreslaa en anden handling end den. Skriver de "gemme opslaget", saa handler
captionens afslutning om at gemme det — ikke om at kommentere.

${briefDel ? `DET DE ALLEREDE HAR SKREVET I BRIEFEN — byg videre paa det, modsig det aldrig:\n${briefDel}\n` : ""}
${raketDel}
${formatDel}

OPGAVEN — lav praecis dette:
1. "hooks": ${erKarrusel ? "3 bud paa KARRUSELLENS FOERSTE SLIDE" : "3 bud paa aabningen"}. Det FOERSTE er dit bedste — de to andre er reelt forskellige vinkler, ikke omskrivninger af det samme.
2. "thumb": ${erKarrusel ? "EN kort kategori-linje over foerste slide, 2-4 ord. Er den overfloedig, skriv tom streng." : "EN covertekst"}.
3. "caption": EN caption. Foerste linje skal haenge sammen med opslaget — den maa ikke vaere et nyt hook, der konkurrerer med aabningen. Afslut med EEN handling, der matcher CTA'en ovenfor. Brug LINJESKIFT mellem afsnittene.
4. "begrundelse": EEN saetning om, hvorfor dit foerste hook er det staerkeste — sagt ud fra maalgruppen og soejlen, ikke ud fra sprogsmag.
5. "tip": ET kort, konkret tip til netop dette opslag (en saetning).
${erKarrusel ? '6. "slides": hele karrusellen slide for slide. Brug SAA FAA slides som muligt og saa mange som noedvendigt — forlaeng den aldrig kunstigt. Hver slide har EEN funktion. Hovedtekst hoejst 8-14 ord; broedtekst kun hvor den er noedvendig, 15-35 ord. Sidste slide afslutter og baerer CTA\'en.' : '6. "slides": tom liste — dette er ikke en karrusel.'}
7. "mangler": hoejst to punkter om oplysninger, du reelt manglede for at goere forslaget skarpere. Manglede der intet, saa tom liste. Opfind ALDRIG selv oplysningen.

HAARDE REGLER:
- Dansk talesprog, skal kunne siges hoejt af ejeren. Ingen udraabstegn, aldrig "koeb nu"-tone.
- INGEN EMOJIS. Kunden laegger dem selv ind bagefter med en knap, der er lavet til det.
- INGEN HASHTAGS. Skriv aldrig # — de vaelges fra kundens egen hashtagbank.
- Hooks maa ikke loese noget — de maa kun aabne. Foelelsen ovenfor skal kunne maerkes i alt.
- Produkt-, pakke- og ydelsesnavne skrives ord for ord som i materialet, ogsaa i versaler. Forkort og oversaet dem aldrig.
- Et TOMT felt ovenfor betyder, at oplysningen ikke er givet — ikke at den er uvigtig. Spring det over uden at naevne det, og udled aldrig indholdet af et tomt felt af de andre.
- Har kunden allerede skrevet noget, saa vurder det FOERST: er ideen god, saa behold og finpuds. Er den for lang, saa forkort. Loeser den ikke opgaven, saa foreslaa en anden retning. Ros aldrig ukritisk, og poler aldrig en staerk personlig formulering vaek.
- Undgaa formuleringer, der kunne staa paa hvad som helst: "det her aendrede alt", "du goer det forkert", "ingen taler om det her", "vent til du ser det". De maa kun bruges, hvis emnet samtidig er helt konkret.`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": Deno.env.get("ANTHROPIC_API_KEY") ?? "",
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-opus-4-8",
        max_tokens: 4000,
        messages: [{ role: "user", content: prompt }],
        output_config: {
          format: {
            type: "json_schema",
            schema: {
              type: "object",
              properties: {
                hooks: { type: "array", items: { type: "string" } },
                thumb: { type: "string" },
                caption: { type: "string" },
                begrundelse: { type: "string" },
                tip: { type: "string" },
                slides: { type: "array", items: { type: "object", properties: {
                  funktion: { type: "string" }, hovedtekst: { type: "string" }, broedtekst: { type: "string" },
                }, required: ["funktion", "hovedtekst", "broedtekst"], additionalProperties: false } },
                mangler: { type: "array", items: { type: "string" } },
              },
              required: ["hooks", "thumb", "caption", "begrundelse", "tip", "slides", "mangler"],
              additionalProperties: false,
            },
          },
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message ?? res.status);
    const svar = (data.content ?? []).find((x) => x.type === "text")?.text ?? "{}";
    return new Response(svar, { headers: { ...cors, "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...cors, "content-type": "application/json" } });
  }
});