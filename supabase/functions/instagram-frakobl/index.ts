// INSTAGRAM-FRAKOBL · Edge Function "instagram-frakobl"
// Kunden trykker "Afbryd forbindelsen" i appen. Funktionen sletter KUNDENS EGEN forbindelse (brugernavn + token)
// i ig_forbindelser. Maalingerne (ig_maalinger) roeres ikke.
//
// DE SEKS LINJER · sikkerhedskontraktens paragraf 3
// 1. VERIFY JWT: TIL. Kunden er logget ind, naar hun trykker Afbryd.
// 2. HVEM MAA KALDE DEN: en indlogget bruger med et virksomhed_id.
// 3. EGEN AUTHORIZATION: JA. getUser(jwt) slaar identiteten op paa KALDERENS eget token; virksomhed_id laeses af
//    app_metadata (aldrig user_metadata). Moenstret er instagram-forbind.
// 4. SERVICE-ROLE: JA, men kun til EN sletning i ig_forbindelser, efter at identiteten er verificeret.
//    Filteret er kalderens EGET virksomhed_id, aldrig noget fra kaldets krop.
// 5. RAEKKEVIDDE: ig_forbindelser, kun kalderens EGEN raekke. Ingen andre tabeller. Kroppen laeses ikke.
// 6. OMKOSTNING: nej. Ingen kald til Meta.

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

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // HVEM RINGER? Anon-noeglen er ogsaa et gyldigt token (paragraf 3), saa identiteten slaas op paa kalderens eget token.
  const jwt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return svar({ fejl: "Du er ikke logget ind." }, 401);

  const { data: kalder, error: kalderFejl } = await admin.auth.getUser(jwt);
  if (kalderFejl || !kalder?.user) return svar({ fejl: "Dit login kunne ikke bekræftes." }, 401);

  const vid = String(
    ((kalder.user.app_metadata ?? {}) as Record<string, unknown>).virksomhed_id ?? "",
  ).trim();
  if (!vid) {
    return svar({
      fejl: "Din konto er ikke koblet til en virksomhed, så der er ingen forbindelse at afbryde.",
    }, 403);
  }

  // SLET KALDERENS EGEN FORBINDELSE. .select() og tael raekkerne (paragraf 5).
  const { data: slettet, error: sletFejl } = await admin
    .from("ig_forbindelser")
    .delete()
    .eq("virksomhed_id", vid)
    .select("virksomhed_id");

  if (sletFejl) {
    return svar({ fejl: "Forbindelsen blev ikke afbrudt: " + sletFejl.message }, 500);
  }

  return svar({ ok: true, afbrudt: Array.isArray(slettet) && slettet.length > 0 }, 200);
});
