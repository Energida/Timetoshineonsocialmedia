// TALE-TEKST · Edge Function "tale-tekst"
//
// Ida 19/12 via Le Chef (vej 2): »Mic virker ik« i appen fra iPhonens hjemmeskærm. iOS giver ingen talegenkendelse til web-apps på hjemmeskærmen
// (WebKit 225298), så husets mikrofon kunne kun sætte fokus i feltet. Nu optager appen lyden med MediaRecorder og sender den hertil; funktionen
// sender lyden videre til en tale-til-tekst-tjeneste og giver teksten tilbage. Kun når kontakten TALESERVER_TAENDT er tændt i appen.
//
// SIKKERHEDSKONTRAKTENS SEKS LINJER (§3):
//   1. Verify JWT: TIL.
//   2. Hvem må kalde den: enhver indlogget bruger — Ida og kunderne. Appens offentlige nøgle (anon) er ikke et login og afvises (401).
//   3. Egen authorization: ja — kalderens token slås op hos Supabase Auth (/auth/v1/user), FØR lyden læses. Derefter loftet pr. bruger
//      (rpc tale_kald_tael, som kalderen: 30 kald pr. time og 150 pr. døgn) og loftet over længden (højst 4 MB lyd ≈ 2 minutter; appen stopper selv ved 2 min).
//   4. Service-role: NEJ.
//   5. Tabeller og data: kalder kun rpc public.tale_kald_tael (security definer), der skriver kalderens auth.uid() og et tidspunkt i
//      tale_private.kald og sletter rækker ældre end 2 døgn. Lyden og teksten gemmes INGEN steder — hverken i basen, i storage eller i loggen.
//   6. Direkte omkostning: JA — hvert kald koster hos tale-tjenesten (OpenAI, pr. minut lyd). Derfor login først, loft pr. bruger og loft over længden.
//
// Databehandler: lyden forlader telefonen og går via Supabase (EU) til OpenAI (USA), som skriver teksten og ikke bruger API-data til træning.
// Kræver secret: OPENAI_API_KEY (Supabase › Edge Functions › Secrets) — sættes af Ida selv. Uden den svarer funktionen 503 og appen siger det.
// ============================================================================

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
function svar(x: unknown, status: number) { return new Response(JSON.stringify(x), { status, headers: { ...cors, "Content-Type": "application/json" } }); }

const MAKS_BYTES = 4 * 1024 * 1024;
const TYPER: Record<string, string> = { "audio/mp4": "tale.m4a", "audio/x-m4a": "tale.m4a", "audio/aac": "tale.m4a", "audio/webm": "tale.webm", "audio/ogg": "tale.ogg", "audio/mpeg": "tale.mp3", "audio/wav": "tale.wav" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return svar({ fejl: "Brug POST." }, 405);

  /* ADGANG FØRST — før lyden læses og før tjenesten kaldes */
  const jwt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return svar({ fejl: "Du er ikke logget ind." }, 401);
  const url = Deno.env.get("SUPABASE_URL") ?? "", anon = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const hvem = await fetch(url + "/auth/v1/user", { headers: { Authorization: "Bearer " + jwt, apikey: anon } });
  if (!hvem.ok) return svar({ fejl: "Du er ikke logget ind." }, 401);
  const bruger = await hvem.json().catch(() => null);
  if (!bruger || !bruger.id) return svar({ fejl: "Du er ikke logget ind." }, 401);

  /* LÆNGDEN — før noget læses ind */
  const type = String(req.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!TYPER[type]) return svar({ fejl: "Lyden har et format, der ikke kan bruges." }, 415);
  const laengde = Number(req.headers.get("content-length") ?? "0");
  if (!laengde || laengde > MAKS_BYTES) return svar({ fejl: "Optagelsen er for lang." }, 413);

  /* LOFTET PR. BRUGER — som kalderen, ingen service-role */
  const tael = await fetch(url + "/rest/v1/rpc/tale_kald_tael", { method: "POST", headers: { Authorization: "Bearer " + jwt, apikey: anon, "Content-Type": "application/json" }, body: "{}" });
  if (!tael.ok) return svar({ fejl: "Kunne ikke tjekke loftet." }, 500);
  const maa = await tael.json().catch(() => false);
  if (maa !== true) return svar({ fejl: "For mange optagelser lige nu. Prøv igen om lidt." }, 429);

  const noegle = Deno.env.get("OPENAI_API_KEY") ?? "";
  if (!noegle) return svar({ fejl: "Tale til tekst er ikke sat op endnu." }, 503);

  const lyd = await req.arrayBuffer();
  if (!lyd.byteLength || lyd.byteLength > MAKS_BYTES) return svar({ fejl: "Optagelsen er for lang." }, 413);

  const form = new FormData();
  form.append("file", new Blob([lyd], { type }), TYPER[type]);
  form.append("model", "gpt-4o-mini-transcribe");
  form.append("language", "da");
  form.append("response_format", "json");
  const r = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + noegle }, body: form });
  if (!r.ok) return svar({ fejl: "Talen kunne ikke blive til tekst." }, 502);
  const d = await r.json().catch(() => null);
  const tekst = String((d && d.text) || "").trim().slice(0, 8000);
  return svar({ tekst }, 200);   /* intet gemmes: hverken lyd eller tekst */
});
