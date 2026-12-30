// MAIL-SPOR · Edge Function "mail-spor"   (v3 30/12, IKKE lagt op: hver hentning af pixlen gemmes i mail_spor.hentninger — rolletest i docs/mailflow/hentninger-rolletest-2026-12-30.md)
//   (v2 22/12: underskriften tjekkes før metoden — anonymt POST/PUT/DELETE = 401. Lagt op af Claude, Mails-tråden)
//
// Åbninger (pixel) og klik (omskrevne links) i mails sendt med mail-outlook. Idas svar 21/12 via Le Chef (»Klik hos alle kunder«): klik gemmes hos ALLE modtagere;
// åbninger KUN på rækker med spores = true (kopi af contacts.spor_ok, »Må spores« på CRM-kortet). Et klik sætter aldrig aabnet_at på en række uden spores.
// Hver adresse er ?s=<mail_spor.id>&t=<HMAC>&a=o (åbnet) eller &a=k&i=<nr> (klik på link nr. i).
//
// Deploy: af den tråd, der må lægge op. Verify JWT: FRA — se linje 1.
//
// SIKKERHEDSKONTRAKTENS SEKS LINJER (§3):
//   1. Verify JWT: FRA — dokumenteret undtagelse: mailprogrammer henter pixel og følger links uden login. I stedet bevises hvert kald med en underskrift
//      (HMAC af »spor:<id>«), som kun mail-outlook kan lave (mønsteret fra mail-afmeld).
//   2. Hvem må kalde den: alle — men kun med en gyldig underskrift for præcis den modtagerrække.
//   3. Egen authorization: ja — underskriften tjekkes som det ALLERFØRSTE i konstant tid, før metoden; databasen røres først bagefter.
//      Forkert/manglende: GET/HEAD = pixel/forsiden, alle andre metoder = 401. Intet læst, intet skrevet. Gyldig underskrift med anden metode end GET/HEAD = 405.
//      Klik sender KUN videre til et link, der er gemt på netop den række (mail_spor.links[i], https) — aldrig til en adresse fra kaldet (ingen åben omdirigering).
//   4. Service-role: ja, kun efter gyldig underskrift, kun til at læse én række (spores, links, klik) og sætte klikket_at/klik (alle) og aabnet_at (kun spores) første gang,
//      og (v3) kalde mail_spor_hentning for netop den række (én atomar sætning; execute kun for service_role).
//   5. Når: mail_spor (læse spores + links + klik for én række; skrive aabnet_at, klikket_at og klik = første klik pr. link; v3: lægge {at, art} til hentninger, højst 20,
//      mindst 5 sek. imellem, kun spores). Intet andet. Gemmer ingen IP, ingen browser, intet fingeraftryk. Arten er i trin 1 altid »ukendt«; et art= i adressen ignoreres.
//   6. Direkte omkostning: nej.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const GIF = Uint8Array.from(atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"), (c) => c.charCodeAt(0));
const FORSIDE = "https://energida.dk";
const UUID = /^[0-9a-f-]{36}$/i;
function pixel() { return new Response(GIF, { status: 200, headers: { "Content-Type": "image/gif", "Cache-Control": "no-store, max-age=0" } }); }
function videre(u: string) { return new Response(null, { status: 302, headers: { Location: u, "Cache-Control": "no-store" } }); }
async function hmac(tekst: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(tekst)));
  return Array.from(s).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
function ens(a: string, b: string) { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

Deno.serve(async (req) => {
  const u = new URL(req.url);
  const s = u.searchParams.get("s") || "", t = u.searchParams.get("t") || "", a = u.searchParams.get("a") || "", i = Number(u.searchParams.get("i"));
  const erKlik = a === "k", hent = req.method === "GET" || req.method === "HEAD";
  /* UNDERSKRIFTEN FØRST — før metoden, før indholdet og før databasen (løfte 18, 22/12: et anonymt POST svarede 405 og kom forbi kontrollen).
     Uden gyldig underskrift: 401 for alt andet end GET/HEAD; et mailprogram, der henter pixel eller følger et link, får stadig pixel/forsiden. */
  if (!UUID.test(s) || !ens(t, await hmac("spor:" + s))) return hent ? (erKlik ? videre(FORSIDE) : pixel()) : new Response("Ingen adgang.", { status: 401 });
  if (!hent) return new Response("Brug GET.", { status: 405 });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: r } = await db.from("mail_spor").select("id,spores,links,klik,aabnet_at,klikket_at").eq("id", s).maybeSingle();
  if (!r) return erKlik ? videre(FORSIDE) : pixel();
  const links: string[] = Array.isArray(r.links) ? r.links : [];
  const maal = erKlik && Number.isInteger(i) && i >= 0 && i < links.length && /^https:\/\//.test(String(links[i])) ? String(links[i]) : FORSIDE;
  const nu = new Date().toISOString(), aabnOk = r.spores === true;   /* åbninger kun med »Må spores« i afsendelsesøjeblikket; klik hos alle (Ida 21/12) */
  /* MAILOUT2 (Ida 21/12: »vigtigst af alt … hvad de klikker på«): første klik pr. link gemmes som { i, at } i mail_spor.klik */
  const klik: any[] = Array.isArray(r.klik) ? r.klik : [];
  const nyKlik = erKlik && maal !== FORSIDE && !klik.some((x) => x && x.i === i);
  if (erKlik && (!r.klikket_at || nyKlik)) {
    const opd: Record<string, unknown> = { klikket_at: r.klikket_at || nu, klik: nyKlik ? klik.concat([{ i, at: nu }]).slice(0, 50) : klik };
    if (aabnOk && !r.aabnet_at) opd.aabnet_at = nu;
    await db.from("mail_spor").update(opd).eq("id", s);
  } else if (!erKlik && a === "o" && aabnOk && !r.aabnet_at) await db.from("mail_spor").update({ aabnet_at: nu }).eq("id", s);
  /* HENTNINGER (v3, Chef 30/12): hver hentning af pixlen gemmes (tid + art), atomart i basen. Trin 1: arten er altid »ukendt« — intet fra adressen godtages.
     Fejler kaldet (fx før SQL-filen er kørt), svarer funktionen stadig med pixlen, og aabnet_at er sat som før. */
  if (!erKlik && a === "o" && aabnOk) { try { await db.rpc("mail_spor_hentning", { p_id: s, p_art: "ukendt" }); } catch (_e) { /* som v2 */ } }
  return erKlik ? videre(maal) : pixel();
});
