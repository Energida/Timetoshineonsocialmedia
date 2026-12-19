// /l/… på b2b.energida.dk · Cloudflare Pages Function (Hurtigsporet 19/12 — SLUKKET til mail-spor er lagt op og Ida har sagt ja til Mails via Outlook)
// Ida 19/12 via Le Chef: »kunden må på ingen måde kunne se det ikke er en outlook mail«. Klik og pixel i mails fra Mails via Outlook går derfor over Energidas eget
// domæne og aldrig over supabase.co. Denne fil sender kun kaldet videre til Edge Function »mail-spor« og giver svaret tilbage uændret.
//   /l/k/<mail_spor.id>/<underskrift>/<nr>   → klik på link nr. (302 til det link, der er gemt på rækken — mail-spor afgør målet, aldrig adressen her)
//   /l/o/<mail_spor.id>/<underskrift>.gif    → åbnet (1×1 gif)
// Svarer mail-spor med en fejl (fx før den er lagt op), ser modtageren aldrig Supabases fejltekst: klik → energida.dk, pixel → 204.
// Kun /l/* kører her (_routes.json); resten af b2b er stadig rene filer.
// Sikkerhed: ingen hemmeligheder, ingen database, intet gemt. Alt andet end de to faste former → energida.dk. Underskriften (HMAC) tjekkes af mail-spor før alt andet.
const SPOR = "https://eikcvvppuphnananxcvp.supabase.co/functions/v1/mail-spor";
const UUID = /^[0-9a-f-]{36}$/i, HEX = /^[0-9a-f]{32}$/i;
export async function onRequest({ request, params }) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405 });
  const d = Array.isArray(params.sti) ? params.sti : [];
  let q = null;
  if (d.length === 4 && d[0] === "k" && UUID.test(d[1]) && HEX.test(d[2]) && /^\d{1,3}$/.test(d[3])) q = "s=" + d[1] + "&t=" + d[2] + "&a=k&i=" + d[3];
  else if (d.length === 3 && d[0] === "o" && UUID.test(d[1]) && /^[0-9a-f]{32}\.gif$/i.test(d[2])) q = "s=" + d[1] + "&t=" + d[2].slice(0, 32) + "&a=o";
  if (!q) return Response.redirect("https://energida.dk/", 302);
  let r;
  try { r = await fetch(SPOR + "?" + q, { redirect: "manual" }); } catch (_e) { r = null; }
  if (!r || r.status >= 400) return d[0] === "k" ? Response.redirect("https://energida.dk/", 302) : new Response(null, { status: 204 });
  const h = new Headers({ "Cache-Control": "no-store, max-age=0" });
  const loc = r.headers.get("Location"); if (loc && /^https:\/\//.test(loc)) h.set("Location", loc);
  const ct = r.headers.get("Content-Type"); if (ct) h.set("Content-Type", ct);
  return new Response(r.status >= 300 && r.status < 400 ? null : r.body, { status: r.status, headers: h });
}
