// NYHEDSBREV-TILMELD · Edge Function "nyhedsbrev-tilmeld"
//
// Tilmeldingen til nyhedsbrevet »Hvad skal jeg poste?« fra energida.dk (Ida 3/12: »På energida.dk« · »Ja, 100% det sidste.
// Det skal være så simpelt for mig som muligt.« · »Ja, byg den«). Sendes fra samme system som forløbsmailene (Brevo + basen).
//
// To trin:
//   { trin: "tilmeld", email, navn?, ja: true }  → sender ÉN bekræftelsesmail med et underskrevet link. Intet gemmes som tilmeldt.
//   { trin: "bekraeft", k }                      → linket fra mailen (kaldt af knappen på b2b.energida.dk/bekraeft.html).
//                                                   Først her bliver personen skrevet op.
//
// Deploy: Claude via Supabase Management API (aldrig CLI). Verify JWT: FRA — se linje 1.
//
// SIKKERHEDSKONTRAKTENS SEKS LINJER (§3):
//   1. Verify JWT: FRA — dokumenteret undtagelse: den, der skriver sig op på energida.dk, har intet login.
//   2. Hvem må kalde den: alle. »tilmeld« kan kun udløse én fast mail til den adresse, der står i kaldet (højst én pr. adresse
//      pr. døgn, højst 60 bekræftelsesmails pr. døgn i alt). »bekraeft« kræver en gyldig underskrift, som kun denne funktion kan lave.
//   3. Egen authorization: ja — »bekraeft«: underskriften og udløbet (7 dage) tjekkes som det ALLERFØRSTE; uden dem røres basen
//      ikke (401). »tilmeld«: ingen frie tekster når mailen eller basen — adressen valideres, navnet renses, mailens tekst er fast.
//      Svaret afslører aldrig, om en adresse findes i forvejen.
//   4. Service-role: ja, snævert. »tilmeld«: kun tælle i mail_log og skrive én logrække. »bekraeft«: kun efter gyldig underskrift.
//      Nøglen bruges også som hemmelighed til underskriften (HMAC) og forlader aldrig funktionen.
//   5. Når: mail_log (tælle + én række pr. bekræftelsesmail) · nyhedsbrev_tilmelding (én række pr. bekræftet link) ·
//      contacts (finde adressen; sætte mail_ok = true, eller oprette én række med kilden »Hvad skal jeg poste?«) ·
//      mail_afmeldt (fjerne adressen, når personen selv har bekræftet en ny tilmelding). Intet andet.
//   6. Direkte omkostning: nej — Brevo Free (300 mails/dag delt med forløbsmailene). Loft: 60 bekræftelsesmails pr. døgn,
//      og ingen, hvis der er sendt 280 mails i alt det sidste døgn (målt i mail_log).
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

// FEJLET SIKKERHEDSLØFTE 18 (27/12): den nye hjemmeside www.succesfulddetaildrift.dk må tilmelde til nyhedsbrevet (CORS). Lagt op af Codex 26/12 kl. 20.02, v14;
// repoet følger nu serveren. Kun CORS-svaret er ændret: hvem der må kalde, hvad der skrives, afsender og lofter er som før.
const OPRINDELSER = ["https://energida.dk", "https://www.energida.dk", "https://b2b.energida.dk", "https://www.succesfulddetaildrift.dk"];
function cors(req: Request) {
  const o = req.headers.get("Origin") || "";
  return { "Access-Control-Allow-Origin": OPRINDELSER.indexOf(o) >= 0 ? o : OPRINDELSER[0], "Vary": "Origin", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
}
function svar(req: Request, x: unknown, status: number) { return new Response(JSON.stringify(x), { status, headers: { ...cors(req), "Content-Type": "application/json" } }); }

/* Teksten ved fluebenet på siden. Den gemmes sammen med tilmeldingen som dokumentation for, hvad personen sagde ja til. */
const SAMTYKKE = "Ja tak, send mig »Hvad skal jeg poste?« én gang om måneden.";
const KILDE = "energida.dk";
const KONTAKT_KILDE = "Hvad skal jeg poste?";
const BEKRAEFT_SIDE = "https://b2b.energida.dk/bekraeft.html";
const MAIL_ID = "nyhedsbrev-bekraeft-";
const GYLDIG_MS = 7 * 864e5;
const MAKS_BEKRAEFT_DOEGN = 60, MAKS_DOEGN = 280;

function b64url(s: string) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function fraB64url(s: string) { try { return decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))); } catch (_e) { return ""; } }
async function underskrift(last: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("nyhedsbrev:" + last)));
  return Array.from(s).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function ens(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
function rens(t: string) { return String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string)); }
function gyldigMail(e: string) { return e.length >= 6 && e.length <= 254 && /^[^\s@<>"',;:\\]+@[^\s@<>"',;:\\]+\.[a-z0-9-]{2,}$/.test(e); }

function mailHtml(link: string) {
  /* Ordlyd og udseende godkendt af Ida 4/12 (»Ja, brug den«): »Du er næsten med«, knappen »Bekræft nyhedsbrev«, logoet nederst i den hvide kasse. */
  return '<!doctype html><html lang="da"><body style="margin:0;background:#F4F2EE;">' +
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Ét klik, så er du med.</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F2EE;"><tr><td align="center" style="padding:40px 16px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">' +
    '<tr><td style="background:#ffffff;border-radius:20px;padding:40px 26px 32px;font-family:Poppins,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#000000;text-align:center;">' +
    '<p style="margin:0 0 12px;font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#FC2404;">Du er næsten med</p>' +
    '<p style="margin:0 0 28px;font-family:Didot,\'Bodoni Moda\',\'Times New Roman\',serif;font-size:34px;line-height:1.15;color:#000000;">Hvad skal jeg poste?</p>' +
    '<table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr><td align="center" bgcolor="#FC2404" style="border-radius:999px;">' +
    '<a href="' + link + '" style="display:block;padding:17px 20px;font-family:Poppins,Helvetica,Arial,sans-serif;font-size:16px;font-weight:500;color:#ffffff;text-decoration:none;">Bekræft nyhedsbrev</a></td></tr></table>' +
    '<img src="https://b2b.energida.dk/mail/logo.png" width="84" alt="Energida" style="display:block;border:0;margin:36px auto 0;">' +
    '</td></tr>' +
    '<tr><td align="center" style="padding:18px 20px 0;font-family:Poppins,Helvetica,Arial,sans-serif;font-size:12.5px;line-height:1.6;color:#6F6B66;">Har du ikke bedt om det, skal du ikke gøre noget.<br>Kontakt@energida.dk</td></tr>' +
    '</table></td></tr></table></body></html>';
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return svar(req, { fejl: "Brug POST." }, 405);
  let krop: { trin?: string; email?: string; navn?: string; ja?: boolean; hjemmeside?: string; k?: string } = {};
  try { krop = await req.json(); } catch (_e) { return svar(req, { fejl: "Der manglede noget." }, 400); }

  /* ---------- TRIN 2 · BEKRÆFT (linket fra mailen) ---------- */
  if (krop.trin === "bekraeft") {
    const dele = String(krop.k || "").split(".");
    /* UNDERSKRIFTEN FØRST — basen røres ikke uden den */
    if (dele.length !== 2 || !/^[A-Za-z0-9_-]{10,900}$/.test(dele[0]) || !/^[0-9a-f]{64}$/.test(dele[1]) || !ens(await underskrift(dele[0]), dele[1])) return svar(req, { fejl: "Linket kunne ikke bekræftes." }, 401);
    let p: { e?: string; n?: string; i?: number } = {};
    try { p = JSON.parse(fraB64url(dele[0])); } catch (_e) { p = {}; }
    const email = String(p.e || "").trim().toLowerCase(), udstedt = Number(p.i || 0);
    if (!gyldigMail(email) || !udstedt) return svar(req, { fejl: "Linket kunne ikke bekræftes." }, 401);
    if (Date.now() - udstedt > GYLDIG_MS) return svar(req, { fejl: "udloebet" }, 410);
    const navn = String(p.n || "").trim().slice(0, 60) || null;

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error: tFejl } = await db.from("nyhedsbrev_tilmelding").upsert({ email, navn, tekst: SAMTYKKE, kilde: KILDE, anmodet: new Date(udstedt).toISOString() }, { onConflict: "email,anmodet", ignoreDuplicates: true });
    if (tFejl) return svar(req, { fejl: "Tilmeldingen kunne ikke gemmes. Prøv igen." }, 500);
    const moenster = email.replace(/[\\%_]/g, (c) => "\\" + c);
    const { data: findes, error: kFejl } = await db.from("contacts").select("id").ilike("email", moenster);
    if (kFejl) return svar(req, { fejl: "Tilmeldingen kunne ikke gemmes. Prøv igen." }, 500);
    if (findes && findes.length) {
      const { error } = await db.from("contacts").update({ mail_ok: true }).in("id", findes.map((x: any) => x.id));
      if (error) return svar(req, { fejl: "Tilmeldingen kunne ikke gemmes. Prøv igen." }, 500);
    } else {
      const { error } = await db.from("contacts").insert({ source: KONTAKT_KILDE, status: "Lead", email, kontaktperson: navn, mail_ok: true });
      if (error) return svar(req, { fejl: "Tilmeldingen kunne ikke gemmes. Prøv igen." }, 500);
    }
    /* Personen har selv bekræftet en ny tilmelding: en gammel afmelding gælder ikke længere */
    await db.from("mail_afmeldt").delete().eq("email", email);
    return svar(req, { ok: true }, 200);
  }

  /* ---------- TRIN 1 · TILMELD (feltet på energida.dk) ---------- */
  if (krop.trin !== "tilmeld") return svar(req, { fejl: "Der manglede noget." }, 400);
  const email = String(krop.email || "").trim().toLowerCase();
  if (!gyldigMail(email)) return svar(req, { fejl: "Skriv din e-mail." }, 400);
  if (krop.ja !== true) return svar(req, { fejl: "Sæt flueben først." }, 400);
  /* Usynligt felt, som kun robotter udfylder: svar pænt, send intet */
  if (String(krop.hjemmeside || "").trim()) return svar(req, { ok: true }, 200);
  const navn = String(krop.navn || "").replace(/[\r\n<>"&]/g, "").trim().split(/\s+/).slice(0, 3).join(" ").slice(0, 60);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const doegn = new Date(Date.now() - 864e5).toISOString();
  const { count: egne, error: f1 } = await db.from("mail_log").select("id", { count: "exact", head: true }).like("mail_id", MAIL_ID + "%").eq("email", email).eq("status", "sendt").gte("created_at", doegn);
  if (f1) return svar(req, { fejl: "Prøv igen om lidt." }, 500);
  /* Allerede fået bekræftelsesmailen det sidste døgn: samme svar, ingen ny mail */
  if ((egne || 0) > 0) return svar(req, { ok: true }, 200);
  const { count: bekr } = await db.from("mail_log").select("id", { count: "exact", head: true }).like("mail_id", MAIL_ID + "%").gte("created_at", doegn);
  const { count: alle } = await db.from("mail_log").select("id", { count: "exact", head: true }).eq("status", "sendt").gte("created_at", doegn);
  if ((bekr || 0) >= MAKS_BEKRAEFT_DOEGN || (alle || 0) >= MAKS_DOEGN) return svar(req, { fejl: "Prøv igen i morgen." }, 429);

  const noegle = Deno.env.get("BREVO_API_KEY"); if (!noegle) return svar(req, { fejl: "Prøv igen om lidt." }, 503);
  const last = b64url(JSON.stringify({ e: email, n: navn, i: Date.now() }));
  const link = BEKRAEFT_SIDE + "?k=" + last + "." + await underskrift(last);
  const mailId = MAIL_ID + new Date().toISOString().slice(0, 10), emne = "Bekræft nyhedsbrev";
  let status = "fejl", brevoId: string | null = null, besked: string | null = null;
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": noegle, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Energida", email: "Kontakt@energida.dk" },
        replyTo: { email: "Kontakt@energida.dk", name: "Energida" },
        to: [{ email }],
        subject: emne,
        htmlContent: mailHtml(link),
        tags: ["nyhedsbrev-bekraeft"],
      }),
    });
    let j: any = null; try { j = await r.json(); } catch (_e) { j = null; }
    if (r.ok) { status = "sendt"; brevoId = j && j.messageId ? String(j.messageId) : null; }
    else besked = "Brevo " + r.status + (j && j.message ? ": " + String(j.message).slice(0, 200) : "");
  } catch (x) { besked = String(x).slice(0, 200); }
  await db.from("mail_log").insert({ contact_id: null, email, mail_id: mailId, emne, status, brevo_id: brevoId, fejl: besked });
  if (status !== "sendt") return svar(req, { fejl: "Prøv igen om lidt." }, 502);
  return svar(req, { ok: true }, 200);
});
