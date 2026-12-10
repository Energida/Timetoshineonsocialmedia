// ===== SIKKERHEDSKONTRAKTEN §3 — DE SEKS LINJER (9/12) =====
// 1. Verify JWT: TIL.
// 2. Hvem må kalde: kun en indlogget bruger (kunde eller administrator). Appens offentlige nøgle afvises (401).
// 3. Egen adgangskontrol: kalderens token slås op hos Supabase Auth (/auth/v1/user), før indholdet læses.
// 4. Service-role: nej.
// 5. Tabeller og data: ingen. Funktionen læser kun det, kalderen sender (profil, brand, søjler og svar).
// 6. Direkte omkostning: JA — hvert kald koster AI-forbrug hos Anthropic. Derfor login først.
// Supabase Edge Function: ide-quiz
// Opret i Supabase Dashboard -> Edge Functions -> Deploy new function -> navn: ide-quiz
// Kraever secret: ANTHROPIC_API_KEY (Dashboard -> Edge Functions -> Secrets)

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
    const { profil = {}, brand = {}, soejler = [], svar = {} } = await req.json();

    const soejleTekst = soejler.map((t) =>
      `- "${t.navn}" (formaal: ${t.formaal || "?"}; foelelse: ${t.foelelse || "?"}; serie: ${t.serie || "ingen"}; type: ${t.type || "?"})`
    ).join("\n");

    const prompt = `Du er content-makker for en dansk lokal butik. Lav konkrete content-ideer ud fra butikkens strategi og ejerens svar.

BUTIKKEN:
- Saelger: ${profil.saelger || "?"}
- By: ${profil.by || "?"}
- Ansatte: ${profil.ansatte || "?"}
- Webshop: ${profil.webshop === true ? "ja" : profil.webshop === false ? "nej (CTA = ind i butikken)" : "?"}

BRANDSTRATEGI:
- Why/drivkraft (deres VAERDIER): ${brand.why || "?"}
- USP: ${brand.usp || "?"}
- Analyse/tone: ${brand.analyse || "?"}

INDHOLDSSOEJLER:
${soejleTekst}

EJERENS SVAR (tavle-sessionen):
- Maalgruppens kalender naeste 4 uger: ${svar.kalender || "-"}
- Saesonens paavirkning: ${svar.saeson || "-"}
- Det kunderne spoerger om i butikken: ${svar.spoergsmaal || "-"}
- Solgte ekstra meget af sidste aar: ${svar.sidsteaar || "-"}
- Det de selv er vilde med: ${svar.vilde || "-"}

HAARDE REGLER:
1. Lav 2-3 ideer PR. soejle. Brug soejlens PRAECISE navn i feltet "soejle".
2. PRODUKT-soejlen: hver ide skal fremhaeve et produkt, der UNDERSTOETTER deres USP - sig i "hvorfor" hvordan iden beviser USP'en. Aldrig bare "vis varen".
3. PEOPLE FOLLOW PEOPLE-soejlen: ideerne skal udspringe af deres VAERDIER (why/drivkraften) - mennesker og holdninger, ikke varer.
4. BEHOVS-soejlen: tag udgangspunkt i kalender/saeson/kundespoergsmaal - "kender du det?"-foelelsen.
5. Titler paa dansk, talesprog, maks 10-12 ord, ingen emojis, ingen udraabstegn. Skal kunne siges hoejt af ejeren.
6. "hvorfor" er EN kort saetning: hvorfor denne ide er aktuel/rigtig lige nu.
7. IKKE SALG som tone - hjaelp, uddan, underhold.`;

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
                ideer: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      titel: { type: "string" },
                      soejle: { type: "string" },
                      hvorfor: { type: "string" },
                    },
                    required: ["titel", "soejle", "hvorfor"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["ideer"],
              additionalProperties: false,
            },
          },
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message ?? res.status);
    const tekst = (data.content ?? []).find((b) => b.type === "text")?.text ?? "{}";
    const ud = JSON.parse(tekst);
    return new Response(JSON.stringify(ud), { headers: { ...cors, "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...cors, "content-type": "application/json" } });
  }
});