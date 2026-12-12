// ============================================================================
// INSTAGRAM-FORBIND · Edge Function "instagram-forbind"
//
// Bytter Metas engangskode til et long-lived token og gemmer det i
// ig_forbindelser. Kunden trykker Forbind i appen, Meta sender hende tilbage
// med en kode, og den kode kommer hertil.
//
// Deploy: Supabase -> Edge Functions -> New function, navn: instagram-forbind
//         Secrets: INSTAGRAM_APP_ID · INSTAGRAM_APP_SECRET · INSTAGRAM_REDIRECT_URI
//         "Verify JWT" skal staa TIL.
//
// ---------------------------------------------------------------------------
// DE SEKS LINJER · sikkerhedskontraktens §3
//
// 1. VERIFY JWT: TIL. Kunden er logget ind, naar hun trykker Forbind.
// 2. HVEM MAA KALDE DEN: en indlogget bruger med et virksomhed_id.
// 3. EGEN AUTHORIZATION: JA. getUser(jwt) slaar identiteten op paa KALDERENS
//    eget token, og virksomhed_id laeses af app_metadata. Moenstret er
//    opret-workout-bruger. ALDRIG signup-med-kode.
// 4. SERVICE-ROLE: JA, men kun til selve skrivningen i ig_forbindelser, og
//    foerst efter at identiteten er verificeret.
// 5. RAEKKEVIDDE: ig_forbindelser, kun kalderens EGEN raekke.
// 6. OMKOSTNING: nej. Meta tager ikke betaling for disse kald.
//
// ---------------------------------------------------------------------------
// HVORFOR app_metadata OG IKKE user_metadata
//
// user_metadata kan brugeren SELV redigere. Laeste vi ejerskabet der, kunne en
// indlogget kunde skrive sig ind i en anden virksomhed og overtage dennes
// Instagram-forbindelse. Det var praecis dén fejl, der tvang et kort tilbage
// 7. august. app_metadata kan kun serveren skrive i.
//
// App-hemmeligheden staar ALDRIG i denne fil og aldrig i index.html (§4).
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function svar(x: unknown, status: number) {
  return new Response(JSON.stringify(x), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return svar({ fejl: "Brug POST." }, 405);

  const appId = Deno.env.get("INSTAGRAM_APP_ID") ?? "";
  const appHemmelighed = Deno.env.get("INSTAGRAM_APP_SECRET") ?? "";
  const redirect = Deno.env.get("INSTAGRAM_REDIRECT_URI") ?? "";
  if (!appId || !appHemmelighed || !redirect) {
    return svar({ fejl: "Serveren mangler sine Instagram-nøgler." }, 500);
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // --- 1) HVEM RINGER? ----------------------------------------------------
  // "Verify JWT" har allerede afvist kald uden gyldigt token, men vi skal vide
  // HVEM det er — ikke bare at det er nogen. Rollen "authenticated" har ALLE,
  // ogsaa kunder og klipperen; rollen alene er derfor ikke adgangskontrol.
  const jwt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return svar({ fejl: "Du er ikke logget ind." }, 401);

  const { data: kalder, error: kalderFejl } = await admin.auth.getUser(jwt);
  if (kalderFejl || !kalder?.user) return svar({ fejl: "Dit login kunne ikke bekræftes." }, 401);

  const vid = String(
    ((kalder.user.app_metadata ?? {}) as Record<string, unknown>).virksomhed_id ?? "",
  ).trim();
  if (!vid) {
    // Siges HOEJT. En tavs afvisning ville sende kunden i ring uden at vide hvorfor.
    return svar({
      fejl: "Din konto er ikke koblet til en virksomhed endnu. Sig det til Ida — forbindelsen ejes af virksomheden, ikke af koden.",
    }, 403);
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return svar({ fejl: "Ugyldigt kald." }, 400); }

  const engangskode = String(body.code ?? "").trim();
  if (!engangskode) return svar({ fejl: "Der kom ingen kode med fra Instagram." }, 400);

  // --- 2) ENGANGSKODE -> KORT TOKEN ---------------------------------------
  const kortSvar = await fetch("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: appId,
      client_secret: appHemmelighed,
      grant_type: "authorization_code",
      redirect_uri: redirect,
      code: engangskode,
    }),
  });
  const kort = await kortSvar.json().catch(() => null);
  if (!kortSvar.ok || !kort?.access_token) {
    // Metas egen besked tages med. Uden den staar man med "det gik galt" og
    // ingen mulighed for at finde ud af hvorfor.
    return svar({ fejl: "Instagram afviste koden: " + (kort?.error_message ?? kortSvar.status) }, 400);
  }

  // --- 3) KORT TOKEN -> LONG-LIVED (60 dage) ------------------------------
  // Uden dette skridt udloeber forbindelsen efter en time, og kunden ville
  // opdage det foerst ved naeste maaling.
  const langSvar = await fetch(
    "https://graph.instagram.com/access_token?" + new URLSearchParams({
      grant_type: "ig_exchange_token",
      client_secret: appHemmelighed,
      access_token: String(kort.access_token),
    }),
  );
  const lang = await langSvar.json().catch(() => null);
  if (!langSvar.ok || !lang?.access_token) {
    return svar({ fejl: "Kunne ikke forlænge forbindelsen: " + (lang?.error?.message ?? langSvar.status) }, 400);
  }

  const token = String(lang.access_token);
  const levetid = Number(lang.expires_in ?? 0);
  const udloeber = levetid > 0 ? new Date(Date.now() + levetid * 1000).toISOString() : null;

  // --- 4) HVEM ER KONTOEN? ------------------------------------------------
  // Brugernavnet er det eneste, kunden faar at se om sin forbindelse. Uden det
  // ville hun ikke kunne se, OM hun har koblet den rigtige konto paa.
  const migSvar = await fetch(
    "https://graph.instagram.com/me?" + new URLSearchParams({
      fields: "id,username",
      access_token: token,
    }),
  );
  const mig = await migSvar.json().catch(() => null);
  if (!migSvar.ok || !mig?.id) {
    return svar({ fejl: "Kunne ikke læse kontoen hos Instagram: " + (mig?.error?.message ?? migSvar.status) }, 400);
  }

  // --- 5) GEM — KUN PAA KALDERENS EGEN RAEKKE -----------------------------
  // virksomhed_id kommer fra TOKENET, aldrig fra body. Kom det fra body,
  // kunne enhver indlogget kunde skrive i en andens raekke.
  //
  // GEM KRAEVER KVITTERING (§5): Postgres kaster ikke ved en afvist skrivning
  // — den rammer nul raekker og svarer error = null. Derfor .select() og
  // raekketaelling.
  const { data: gemt, error: gemFejl } = await admin
    .from("ig_forbindelser")
    .upsert({
      virksomhed_id: vid,
      ig_bruger_id: String(mig.id),
      brugernavn: String(mig.username ?? ""),
      token,
      token_udloeber: udloeber,
      forbundet_dato: new Date().toISOString(),
    }, { onConflict: "virksomhed_id" })
    .select("virksomhed_id");

  if (gemFejl || !gemt || !gemt.length) {
    return svar({ fejl: "Forbindelsen blev ikke gemt: " + (gemFejl?.message ?? "nul rækker skrevet") }, 500);
  }

  // Tokenet sendes ALDRIG tilbage. Kunden faar at vide, at hun er forbundet,
  // og til hvilket brugernavn — ikke hemmeligheden bag.
  return svar({
    ok: true,
    brugernavn: String(mig.username ?? ""),
    udloeber,
  }, 200);
});
