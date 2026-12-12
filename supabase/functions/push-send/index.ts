// PUSH-SEND · Edge Function "push-send"
//
// Sender en notifikation til de telefoner, en kunde selv har sagt ja på (Ida 3/12: klik på »Push på telefonen«;
// »hvis jeg svarer Hanne … så hun får en besked i hendes indbakke«). Kaldes fra Backstage, når Ida svarer en kunde.
// Selve beskeden ligger i kundens indbakke i appen; push'en er kun et prik på skulderen (titel + kort tekst).
//
// Deploy: Claude via Supabase Management API (aldrig CLI). Verify JWT: TIL.
//
// SIKKERHEDSKONTRAKTENS SEKS LINJER (§3):
//   1. Verify JWT: TIL.
//   2. Hvem må kalde den: kun administratorer (er_admin() spurgt SOM kalderen — mønsteret fra mail-udsend).
//   3. Egen authorization: ja — kalderens token → getUser + er_admin() skal svare true, ellers 401/403.
//      Modtagerne vælges ALDRIG som frie adresser: kalderen sender en kundekode, og abonnementerne slås op
//      i push_abonnement SOM kalderen (under RLS).
//   4. Service-role: NEJ. Bruges slet ikke.
//   5. Når (som kalderen, under RLS): push_abonnement (læse kodens rækker; slette rækker, som telefonen har opsagt).
//      Intet andet.
//   6. Direkte omkostning: nej — web push er gratis. Loft: 20 enheder pr. kald, titel 80 tegn, tekst 200 tegn.
//
// Hemmeligheder (sættes af Ida selv i Supabase › Edge Functions › Secrets, aldrig af Claude):
//   VAPID_PRIVATE_KEY (hemmelig) og VAPID_PUBLIC_KEY (den offentlige halvdel; står også i appen).
// Mangler de, svarer funktionen 503 »ikke-klar« og sender intet.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
function svar(x: unknown, status: number) { return new Response(JSON.stringify(x), { status, headers: { ...cors, "Content-Type": "application/json" } }); }
const MAKS_ENHEDER = 20;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return svar({ fejl: "Brug POST." }, 405);
  const jwt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return svar({ fejl: "Du er ikke logget ind." }, 401);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: "Bearer " + jwt } } });
  const { data: bruger, error: brugerFejl } = await db.auth.getUser(jwt);
  if (brugerFejl || !bruger?.user) return svar({ fejl: "Du er ikke logget ind." }, 401);
  const { data: erAdmin, error: adminFejl } = await db.rpc("er_admin");
  if (adminFejl) return svar({ fejl: "Kunne ikke slå din adgang op." }, 401);
  if (erAdmin !== true) return svar({ fejl: "Kun administratorer kan sende notifikationer." }, 403);

  let krop: { kode?: string; titel?: string; tekst?: string; proev?: boolean } = {};
  try { krop = await req.json(); } catch (_e) { return svar({ fejl: "Beskeden manglede." }, 400); }
  const kode = String(krop.kode || "").trim().toUpperCase();
  const titel = String(krop.titel || "Energida").replace(/[\r\n]/g, " ").trim().slice(0, 80) || "Energida";
  const tekst = String(krop.tekst || "").replace(/[\r\n]+/g, " ").trim().slice(0, 200);
  if (!/^[A-Z0-9ÆØÅ_.-]{2,40}$/.test(kode)) return svar({ fejl: "Kunden manglede." }, 400);
  if (!tekst) return svar({ fejl: "Beskeden manglede." }, 400);

  /* Abonnementerne slås op SOM kalderen — aldrig frie adresser fra kaldet */
  const { data: abn, error: aFejl } = await db.from("push_abonnement").select("id,endpoint,p256dh,auth").eq("kode", kode).order("created_at", { ascending: false }).limit(MAKS_ENHEDER);
  if (aFejl) return svar({ fejl: "Kunne ikke læse kundens telefoner." }, 500);
  const enheder = (abn || []) as { id: string; endpoint: string; p256dh: string; auth: string }[];
  if (krop.proev) return svar({ ok: true, proev: true, enheder: enheder.length }, 200);
  if (!enheder.length) return svar({ ok: true, sendt: 0, enheder: 0 }, 200);

  const offentlig = Deno.env.get("VAPID_PUBLIC_KEY"), privat = Deno.env.get("VAPID_PRIVATE_KEY");
  if (!offentlig || !privat) return svar({ fejl: "ikke-klar" }, 503);
  try { webpush.setVapidDetails("mailto:Kontakt@energida.dk", offentlig, privat); } catch (_e) { return svar({ fejl: "ikke-klar" }, 503); }

  const last = JSON.stringify({ title: titel, body: tekst });
  let sendt = 0, fejl = 0, opsagt = 0;
  for (const e of enheder) {
    try {
      await webpush.sendNotification({ endpoint: e.endpoint, keys: { p256dh: e.p256dh, auth: e.auth } }, last, { TTL: 86400 });
      sendt++;
    } catch (x) {
      const kodeSvar = Number((x as { statusCode?: number })?.statusCode || 0);
      if (kodeSvar === 404 || kodeSvar === 410) { await db.from("push_abonnement").delete().eq("id", e.id); opsagt++; }
      else fejl++;
    }
  }
  return svar({ ok: true, sendt, fejl, opsagt, enheder: enheder.length }, 200);
});
