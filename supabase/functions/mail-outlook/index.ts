// MAIL-OUTLOOK · Edge Function "mail-outlook"   (Hurtigsporet 19/12; v10 med { art: "plan" } PLANOUT 2/1 — IKKE lagt op; rolletesten i docs/mailflow/planout-rolletest-2027-01-02.md er defineret før oplægning)
//
// Ida 19/12 via Le Chef, ordret: »den største drøm for mig er faktisk at mails bliver funktionelt for mig, så jeg kan sende en mail via mails i systemet og så tracke på dem! Men hvor kunden oplever at det er en almindelig outlook!!«
// Backstage › Mails › »Mails via Outlook« sender som Idas egen Microsoft 365-postkasse (kontakt@energida.dk) via Microsoft Graph: hendes afsender, ingen »via«, ingen skabelon,
// mailen ligger i Sendt, svar lander i hendes Outlook. Brevo-vejen (mail-udsend) er urørt.
//
// Deploy: af den tråd, der må lægge op. Verify JWT TIL — aldrig --no-verify-jwt.
//
// SIKKERHEDSKONTRAKTENS SEKS LINJER (§3):
//   1. Verify JWT: TIL.
//   2. Hvem må kalde den: kun administratorer (er_admin() spurgt SOM kalderen, §4 — mønsteret fra mail-udsend/kunde-admin).
//      { art: "plan" } (PLANOUT): KUN databasens ur (pg_cron via pg_net med »mail_ur_noegle« fra Vault, som mail-ur). Admin, kunde, appens nøgle og uden login: 401.
//   3. Egen authorization: ja — kalderens token → getUser + er_admin() skal svare true, ellers 401/403. Modtagerne vælges ALDRIG som frie adresser:
//      kalderen sender kontakt-id'er (uuid), og adresserne slås op i contacts SOM kalderen (RLS). »til: mig« sender kun til kalderens egen login-mail.
//      art "plan": Authorization skal være funktionens egen SUPABASE_SERVICE_ROLE_KEY (konstant tid) eller et JWT med rollen service_role for dette projekt (porten har tjekket
//      underskriften, fordi Verify JWT er TIL), ellers 401, og databasen røres ikke. Kroppen må kun være { art, proev }: modtagere, emne og tekst kommer KUN fra mail_outlook_plan,
//      som kun en admin kan skrive i (RLS er_admin() + vagten mail_outlook_plan_vagt).
//   4. Service-role: NEJ til data i alle tilstande undtagen art "plan". SUPABASE_SERVICE_ROLE_KEY bruges som hemmelighed til at underskrive pixel-/link-adresser (HMAC),
//      så mail-spor kan bevise, at adressen kom fra os. Den forlader aldrig funktionen.
//      art "plan": JA — nødvendig, fordi der ikke er en indlogget kalder (som mail-ur). Snæver adgangskontrol foran (linje 3).
//   5. Når (som kalderen, under RLS): contacts (læse id, email, status, source, kontaktperson, kunde, mail_ok, spor_ok), mail_afmeldt (læse),
//      mail_outlook (skrive én række pr. mail), mail_spor (skrive/opdatere én række pr. modtager), mail_signatur (læse de fem signaturbilleder). Microsoft Graph med GRAPH_TENANT_ID/GRAPH_CLIENT_ID/
//      GRAPH_CLIENT_SECRET (sat af Ida; Claude ser dem aldrig) og KUN Exchange-rollerne »Application Mail.Send« og »Application Mail.ReadBasic« afgrænset til
//      kontakt@energida.dk: sendMail, og læsning af afsender/tid/samtale-id i Sendt og Indbakke — aldrig mailenes indhold.
//      art "plan" (service-role): mail_outlook_plan (læse planer, hvis tid er nået · skrive status/resultat/låsefelterne — vagten tillader uret venter → sender → sendt/delvis/fejl),
//      mail_outlook (én række pr. plan med kopien af emne og tekst), mail_spor (læse/skrive for netop den mail), contacts (læse de samme felter for planens kontakt-id'er),
//      mail_afmeldt (læse), mail_signatur (læse). Brevo (BREVO_API_KEY) KUN til én intern besked til kontakt@energida.dk, når en plan fejler.
//   6. Direkte omkostning: nej — Graph er med i Microsoft 365; den interne besked går via Brevo Free. Lofter: 40 rigtige modtagere pr. tryk (MAKS40) og pr. urkørsel, 250 kontakt-id'er pr. kald/plan,
//      280 pr. døgn (målt i mail_spor), én mail ad gangen (Exchange tillader 30/min), én plan pr. urkørsel, 3 forsøg pr. plan.
//
// Tilstande:  { emne, tekst, til, kontakter: [uuid] }  → sender, svarer { ok, mail_id, sendt, sprunget, fejl }
//             { proev: true, til, kontakter }         → sender intet, svarer med hvor mange der får den, og hvor mange der spores
//             { art: "proeve", emne, tekst, kontakter: [uuid?] } → sender KUN til kalderens egen login-mail, flettet med den første kontakts fornavn; intet gemmes (MAILOUT2, Ida 21/12)
//             { art: "svar", mail_id }                → læser Idas indbakke via Graph og sætter svaret_at (kun afsender + tid)
//             { art: "plan", proev? }                 → KUN uret: sender én portion (højst 40) af den ældste plan, hvis tid er nået; proev: kun tal, intet skrives eller sendes
//             { art: "aabn", spor_id }                → D1 (Chef 30/12): giver KUN webLink til modtagerens svar (samme erSvar), og kun en https-adresse på Outlooks egne domæner.
//                                                        Læser, skriver intet; emne, indhold og afsender sendes ikke med. Række uden svar → 404.
// UKENDELIG FRA OUTLOOK (Ida 19/12: »kunden må på ingen måde kunne se det ikke er en outlook mail og signaturen skal være ens«): mailen bygges i krop.js som Outlook selv
//   (Aptos 12 pt, én <div> pr. linje), Idas signatur 1:1 med inline cid-billeder, klik og pixel over b2b.energida.dk/l/… (Cloudflare-proxy), ingen List-Unsubscribe,
//   ingen afmeldingslink og ingen stop-sætning (Ida 21/12: »intet sted skal man kunne se, at den er sendt ud til flere, eller den er automatisk«). Graph sendMail sætter ingen X-Mailer; afsender er postkassens eget navn.
// SPORING (Idas svar 21/12 via Le Chef: »Klik hos alle kunder«): omskrevne links (klik og besøg på hjemmesiden) hos ALLE modtagere; pixlen (åbninger) KUN hos
//   contacts.spor_ok === true (»Må spores« på CRM-kortet, standard nej). mail_spor.spores = kopi af spor_ok i afsendelsesøjeblikket og styrer kun åbninger.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";
import { bygMail, erSvar, outlookLink, SIGNATUR, SIGNATUR_CID } from "./krop.js";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
function svar(x: unknown, status: number) { return new Response(JSON.stringify(x), { status, headers: { ...cors, "Content-Type": "application/json" } }); }
const POSTKASSE = "kontakt@energida.dk", AFSENDER = "Ida Jessen - Energida";   /* som i Idas egne mails (Le Chef 19/12) */
/* LEADREGEL (Chef 30/12, MÅLT: Ida omdøbte »Lead« til »Ikke kontaktet«, og så krævede serveren ikke længere ja): reglen er vendt om. Kun de kendte kundestatusser slipper for ja-kravet; alt andet, også tomt og fremtidige navne, er lead. */
const KUNDE_STATUS = ["kunde", "aktiv", "passiv", "afsluttet"];
const MAKS_KALD = 250, MAKS_DOEGN = 280, MAKS_NU = 40;   /* MAKS_NU: højst pr. tryk, indtil portionerne er lagt op */
const UUID = /^[0-9a-f-]{36}$/i;

async function hmac(tekst: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(tekst)));
  return Array.from(s).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
function rens(t: string) { return String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string)); }

/* IDAS SIGNATUR 1:1 (Ida 19/12: »signaturen skal være ens«): HTML'en står ordret i krop.js (SIGNATUR, fra hendes mail 17/12). De fem billeder lægger Ida ind én gang
   i Mails via Outlook › Signatur (tabellen mail_signatur, kun admin under RLS — læses her SOM kalderen). De sættes på som inline-vedhæftninger med samme cid, som Outlook
   selv gør. Mangler ét billede: intet sendes. */
async function signaturHent(db: any) {
  const { data, error } = await db.from("mail_signatur").select("navn,type,data").in("navn", SIGNATUR_CID);
  if (error || !Array.isArray(data)) return null;
  const bilag: any[] = [];
  for (const c of SIGNATUR_CID) {
    const r = (data as any[]).find((x) => x.navn === c);
    if (!r || !/^image\/(png|jpeg)$/.test(String(r.type)) || !/^[A-Za-z0-9+/=]{100,}$/.test(String(r.data))) return null;
    bilag.push({ "@odata.type": "#microsoft.graph.fileAttachment", name: c + (r.type === "image/png" ? ".png" : ".jpg"), contentType: r.type, contentBytes: r.data, isInline: true, contentId: c });
  }
  return { html: SIGNATUR, bilag };
}

async function graphToken() {
  const t = Deno.env.get("GRAPH_TENANT_ID"), c = Deno.env.get("GRAPH_CLIENT_ID"), s = Deno.env.get("GRAPH_CLIENT_SECRET");
  if (!t || !c || !s) return null;
  const r = await fetch("https://login.microsoftonline.com/" + encodeURIComponent(t) + "/oauth2/v2.0/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: c, client_secret: s, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }) });
  if (!r.ok) return null; const j = await r.json(); return j.access_token as string;
}
const G = "https://graph.microsoft.com/v1.0/users/" + encodeURIComponent(POSTKASSE);

/* ============================================================================
   PLANOUT · { art: "plan" } (Idas ønske 1/1 via Chef; buddet planlaeg-ny-mail.md: Serverdelen, Chefs tre tilføjelser, Brugtabel)
   · kun uret (ens/rolleSR som mail-ur) · kroppen må kun være { art, proev }
   · planen tages atomisk (kun én kørsel får den); en kørsel, der døde (laast_kl ældre end 10 min), tages op igen — mail_spor afgør, hvem der mangler
   · kopien af emne og tekst laves én gang i mail_outlook, og ALLE portioner bygger mailen fra kopien (Chef a)
   · modtagerne vurderes igen ved hver portion (afmeldt, mail_ok, leadregel, gyldig adresse, og {fornavn} uden fornavn = springes over)
   · aldrig samme adresse to gange: adressen med små bogstaver + unikt indeks mail_spor (mail_id, email) + alle, der har en række (sendt, fejl eller uvis), springes over
   · højst 40 pr. kørsel og døgnloftet 280 (pause til naeste_kl) · Microsoft svigter: 3 forsøg, så »fejl« og én intern besked via Brevo
   ============================================================================ */
const PLAN_LAAS_MIN = 10, PLAN_FORSOEG = 3, PLAN_PR_KOERSEL = 1;
/* PLANTID (Chef 2/1): Supabase stopper funktionen efter 150 s; 40 modtagere × mindst 1,5 s + opslag ligger tæt på. Efter 100 s tages ingen ny modtager — næste slag tager resten */
const PLAN_TID_MS = 100000, PLAN_SIDE = 1000;
function ens(a: string, b: string) {   /* konstant tid (som mail-ur) */
  if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0;
}
async function planIntern(p: any, besked: string, tal: any) {
  const brevo = Deno.env.get("BREVO_API_KEY"); if (!brevo) return "ingen-brevo";
  const e = (t: unknown) => rens(String(t ?? ""));
  const html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#1A1A1A;"><p><b>Den planlagte mail blev ikke sendt færdig.</b></p><p>Emne: ' + e(p.emne) + '</p><p>Årsag: ' + e(besked) +
    '</p><p>Sendt: ' + e(tal.sendt || 0) + ' af ' + e(tal.i_alt || 0) + '</p><p>Åbn Backstage › Mails › Sendte mails for at se hvem og prøve igen.</p></div>';
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ sender: { name: "Energida", email: "Kontakt@energida.dk" }, to: [{ email: POSTKASSE }], subject: "Blev ikke sendt · " + String(p.emne || "").slice(0, 150), htmlContent: html }) });
    return r.ok ? "sendt" : "fejl " + r.status;
  } catch (_e) { return "fejl"; }
}
async function planKoer(req: Request, krop: any) {
  const noegleSR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const kaldt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const rolleSR = (function () { try { const d = JSON.parse(atob(kaldt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); return d && d.role === "service_role" && d.ref === "eikcvvppuphnananxcvp"; } catch (_e) { return false; } })();
  if (!ens(kaldt, noegleSR) && !rolleSR) return svar({ fejl: "Ingen adgang." }, 401);
  if (Object.keys(krop).some((k) => k !== "art" && k !== "proev")) return svar({ fejl: "Uret sender kun { art, proev }." }, 400);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, noegleSR);
  const nu = () => new Date().toISOString();
  const start = Date.now();
  const t0 = nu(), doedLaas = new Date(Date.now() - PLAN_LAAS_MIN * 6e4).toISOString();
  const { data: kand, error: kFejl } = await db.from("mail_outlook_plan").select("id,status,mail_outlook_id,send_kl,naeste_kl,laast_kl,kontakter").in("status", ["venter", "sender"]).lte("send_kl", t0).order("send_kl").limit(20);
  if (kFejl) return svar({ fejl: "Kunne ikke læse planerne." }, 500);
  const klar = ((kand || []) as any[]).filter((r) => (!r.naeste_kl || r.naeste_kl <= t0) && (!r.laast_kl || r.laast_kl < doedLaas));
  if (krop.proev) return svar({ ok: true, proev: true, klar: klar.length, modtagere: klar.map((r) => (r.kontakter || []).length) }, 200);
  const ud: any[] = [];
  for (const r0 of klar.slice(0, PLAN_PR_KOERSEL)) {
    /* 1 · TAG PLANEN: kun den kørsel, hvis update rammer rækken, sender */
    const { data: taget } = await db.from("mail_outlook_plan").update({ status: "sender", laast_kl: nu() }).eq("id", r0.id).in("status", ["venter", "sender"]).lte("send_kl", nu())
      .or("laast_kl.is.null,laast_kl.lt." + doedLaas).or("naeste_kl.is.null,naeste_kl.lte." + nu()).select("*");
    const p = taget && (taget as any[])[0]; if (!p) continue;
    const opd = async (felter: any) => { const u = await db.from("mail_outlook_plan").update(felter).eq("id", p.id).eq("status", "sender").select("id"); return !!(u.data && (u.data as any[]).length); };
    /* 2 · KOPIEN (Chef a): emne og tekst fryses én gang i mail_outlook; modtagerne fryses i kontakter_laast */
    let mailId = (p.mail_outlook_id || null) as string | null;
    let ids: string[] = Array.isArray(p.kontakter_laast) ? p.kontakter_laast.map((x: unknown) => String(x)) : [];
    if (!mailId) {
      ids = (Array.from(new Set((p.kontakter || []).map((x: unknown) => String(x)).filter((x: string) => UUID.test(x)))) as string[]).slice(0, MAKS_KALD);
      const ny = await db.from("mail_outlook").insert({ emne: String(p.emne || "").replace(/[\r\n]/g, " ").trim().slice(0, 200), tekst: String(p.tekst || "").trim(), til: String(p.til || ""), antal: ids.length }).select("id").single();
      if (ny.error || !ny.data) { await opd({ laast_kl: null }); ud.push({ id: p.id, fejl: "kopien kunne ikke gemmes" }); continue; }
      mailId = ny.data.id as string;
      if (!(await opd({ mail_outlook_id: mailId, kontakter_laast: ids }))) {
        /* PLANKOPI (Chef 2/1): planen blev annulleret, lige da kopien var lavet — så står en tom mail under Sendte mails. Kopien slettes igen, men kun hvis ingen mail_spor peger på den */
        const { count: nSpor, error: nF } = await db.from("mail_spor").select("id", { count: "exact", head: true }).eq("mail_id", mailId);
        if (!nF && !nSpor) await db.from("mail_outlook").delete().eq("id", mailId);
        ud.push({ id: p.id, fejl: "planen blev annulleret" }); continue;
      }
    }
    /* PRØV IGEN (Chef 1/1): planen stod »venter« med en kopi, altså fejl/delvis → venter. Kun rækker med fejl (ikke sendt, ikke usikker) må sendes igen — de mærkes »prøv igen« */
    if (r0.status === "venter" && r0.mail_outlook_id) await db.from("mail_spor").update({ fejl: "prøv igen" }).eq("mail_id", mailId).is("sendt_at", null).not("fejl", "is", null);
    const { data: kopi, error: kopiF } = await db.from("mail_outlook").select("emne,tekst,til").eq("id", mailId).maybeSingle();
    if (kopiF) { await opd({ laast_kl: null }); ud.push({ id: p.id, fejl: "kopien kunne ikke læses" }); continue; }
    const emne = String(kopi?.emne || "").trim(), tekst = String(kopi?.tekst || "");
    const til = String(p.til || ""), gruppe = til !== "udvalgte" && til !== "mig";
    const slutFejl = async (besked: string, tal: any) => { const intern = await planIntern(p, besked, tal); await opd({ status: "fejl", resultat: { ...tal, besked, intern }, laast_kl: null, sendt_kl: nu() }); ud.push({ id: p.id, status: "fejl", besked, intern }); };
    const fornavn = (k: any) => String(k?.kontaktperson || "").trim().split(/\s+/)[0] || "";
    const kraeverNavn = /\{(fornavn|navn)\}/.test(tekst);
    /* 3 · MODTAGERNE NU (afmeldt imens, mail_ok, leadregel, adresse, fornavn) — samme regel som »Send nu« og Til-feltet */
    const sprunget = { udenMail: 0, afmeldt: 0, ikkeJa: 0, udenFornavn: 0 }; const alle: any[] = [];
    if (ids.length) {
      const { data: kontakter, error: kkF } = await db.from("contacts").select("id,email,status,source,kontaktperson,kunde,mail_ok,spor_ok").in("id", ids);
      if (kkF) { await opd({ laast_kl: null }); ud.push({ id: p.id, fejl: "kontakterne kunne ikke læses" }); continue; }
      /* PLANAFM (Chef 2/1): fejler hentningen af afmeldte, sendes intet (planen låses op, og næste slag prøver igen, som ved contacts). ALLE rækker hentes, side for side (ikke kun de første 1000) */
      const afmeldt = new Set<string>(); let afmFejl = true;
      for (let fra = 0; fra < 200 * PLAN_SIDE; fra += PLAN_SIDE) {
        const { data: afm, error: afmF } = await db.from("mail_afmeldt").select("email").order("email").range(fra, fra + PLAN_SIDE - 1);
        if (afmF || !Array.isArray(afm)) break;
        (afm as any[]).forEach((x) => afmeldt.add(String(x.email).trim().toLowerCase()));
        if ((afm as any[]).length < PLAN_SIDE) { afmFejl = false; break; }
      }
      if (afmFejl) { await opd({ laast_kl: null }); ud.push({ id: p.id, fejl: "de afmeldte kunne ikke læses" }); continue; }
      const sete = new Set<string>();
      for (const k of (kontakter || []) as any[]) {
        const e = String(k.email || "").trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { sprunget.udenMail++; continue; }
        if (sete.has(e)) continue; sete.add(e);
        if (afmeldt.has(e)) { sprunget.afmeldt++; continue; }
        const erLead = KUNDE_STATUS.indexOf(String(k.status || "").trim().toLowerCase()) < 0 && String(k.source || "").trim() !== "Gamle kunder";
        if (k.mail_ok === false || (erLead && k.mail_ok !== true)) { sprunget.ikkeJa++; continue; }
        if (kraeverNavn && !fornavn(k)) { sprunget.udenFornavn++; continue; }
        alle.push({ id: k.id, email: e, navn: fornavn(k), spores: k.spor_ok === true });
      }
    }
    const tael = async () => {
      const { data: sp, error: spF } = await db.from("mail_spor").select("id,email,sendt_at,fejl").eq("mail_id", mailId);
      if (spF || !Array.isArray(sp)) return null;   /* kan mail_spor ikke læses, vides ikke, hvem der har fået mailen: intet sendes */
      const rk = sp as any[]; const igen = new Map(rk.filter((x) => !x.sendt_at && x.fejl === "prøv igen").map((x) => [String(x.email).trim().toLowerCase(), String(x.id)]));
      const har = new Set(rk.map((x) => String(x.email).trim().toLowerCase()).filter((e) => !igen.has(e)));
      return { har, igen, sendt: rk.filter((x) => x.sendt_at).length, fejl: rk.filter((x) => !x.sendt_at && x.fejl).length, usikker: rk.filter((x) => !x.sendt_at && !x.fejl).length };
    };
    let t: any = await tael();
    if (!t) { await opd({ laast_kl: null }); ud.push({ id: p.id, fejl: "mail_spor kunne ikke læses" }); continue; }
    const resultat = (x: any) => ({ i_alt: alle.length, sendt: x.sendt, fejl: x.fejl, usikker: x.usikker, sprunget });
    if (!emne || !tekst) { await slutFejl("Mailen manglede emne eller tekst.", resultat(t)); continue; }
    const rest = alle.filter((m) => !t.har.has(m.email));
    if (!rest.length) {
      const slut = t.fejl || t.usikker ? (t.sendt ? "delvis" : "fejl") : "sendt";
      if (slut === "fejl") { await slutFejl("Ingen fik mailen", resultat(t)); continue; }
      await opd({ status: slut, resultat: resultat(t), laast_kl: null, sendt_kl: nu(), forsoeg: 0 }); ud.push({ id: p.id, status: slut, ...resultat(t) }); continue;
    }
    /* 4 · DØGNLOFTET (280): pause til der er plads, fortsæt selv */
    const doegn = new Date(Date.now() - 864e5).toISOString();
    const { count, error: cF } = await db.from("mail_spor").select("id", { count: "exact", head: true }).not("sendt_at", "is", null).gte("sendt_at", doegn);
    if (cF || typeof count !== "number") { await opd({ laast_kl: null }); ud.push({ id: p.id, fejl: "døgnloftet kunne ikke tælles" }); continue; }
    const plads = Math.max(0, MAKS_DOEGN - count);
    if (!plads) {
      const { data: foerste } = await db.from("mail_spor").select("sendt_at").not("sendt_at", "is", null).gte("sendt_at", doegn).order("sendt_at").limit(1);
      const naeste = new Date(Date.parse(String(((foerste || []) as any[])[0]?.sendt_at || nu())) + 864e5 + 6e4).toISOString();
      await opd({ naeste_kl: naeste, laast_kl: null, resultat: { ...resultat(t), naeste } }); ud.push({ id: p.id, status: "pause", naeste }); continue;
    }
    /* 5 · MICROSOFT OG SIGNATUR: intet token = forsøg; mangler signaturen = fejl, før noget (mere) sendes */
    const tok = await graphToken();
    const sig = tok ? await signaturHent(db) : null;
    if (tok && !sig) { await slutFejl("Signaturen mangler. Læg de fem billeder i Signatur.", resultat(t)); continue; }
    const msSvigt = async () => {
      const f = (Number(p.forsoeg) || 0) + 1, tal = resultat((await tael()) || t);
      if (f >= PLAN_FORSOEG) { await opd({ forsoeg: f }); await slutFejl("Microsoft-adgangen virker ikke", tal); }
      else { await opd({ forsoeg: f, laast_kl: null, resultat: { ...tal, besked: "Microsoft svarede ikke · prøver igen" } }); ud.push({ id: p.id, status: "prøver igen", forsoeg: f }); }
    };
    if (!tok) { await msSvigt(); continue; }
    /* 6 · PORTIONEN: højst 40, én ad gangen, som »Send nu« (pladsen i mail_spor tages, før Graph kaldes; links gemmes før afsendelsen) */
    let ms = false, stoppet = false, tiden = false;
    for (const m of rest.slice(0, Math.min(MAKS_NU, plads))) {
      if (Date.now() - start > PLAN_TID_MS) { tiden = true; break; }   /* PLANTID: ingen ny modtager efter 100 s */
      const { data: st } = await db.from("mail_outlook_plan").select("status").eq("id", p.id).maybeSingle();
      if (!st || (st as any).status !== "sender") { stoppet = true; break; }   /* annulleret undervejs: resten stoppes, det sendte bliver stående */
      let sid = "";
      if (t.igen.has(m.email)) {   /* Prøv igen: den gamle række genbruges (unikt indeks); »prøv igen« fjernes, før Graph kaldes — dør kørslen her, står den som usikker og sendes aldrig igen */
        const gi = await db.from("mail_spor").update({ fejl: null }).eq("id", t.igen.get(m.email)!).eq("fejl", "prøv igen").is("sendt_at", null).select("id");
        if (gi.error || !gi.data || (gi.data as any[]).length !== 1) continue; sid = String((gi.data as any[])[0].id);
      } else {
        const rk = await db.from("mail_spor").insert({ mail_id: mailId, kontakt_id: m.id, navn: m.navn, email: m.email, spores: m.spores }).select("id").single();
        if (rk.error || !rk.data) continue;   /* unikt indeks: adressen har allerede en række for denne mail — aldrig to gange */
        sid = rk.data.id as string;
      }
      const hm = await hmac("spor:" + sid);
      const { html, links } = bygMail({ tekst, navn: m.navn, gruppe, signatur: sig!.html, spor: { sid, t: hm, pixel: m.spores === true } });
      { const lk = await db.from("mail_spor").update({ links }).eq("id", sid).select("id"); if (lk.error || !lk.data || (lk.data as any[]).length !== 1) { await db.from("mail_spor").update({ fejl: "links ikke gemt" }).eq("id", sid); continue; } }
      const foer = new Date(Date.now() - 5000).toISOString();
      const r = await fetch(G + "/sendMail", { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
        body: JSON.stringify({ message: { subject: emne, from: { emailAddress: { name: AFSENDER, address: POSTKASSE } }, body: { contentType: "HTML", content: html }, toRecipients: [{ emailAddress: { address: m.email } }], attachments: sig!.bilag }, saveToSentItems: true }) });
      if (r.status !== 202) { await db.from("mail_spor").update({ fejl: "graph " + r.status }).eq("id", sid); if (r.status >= 500 || r.status === 401 || r.status === 403 || r.status === 429) { ms = true; break; } continue; }
      let samtale: string | null = null, beskedId: string | null = null;
      try {
        await new Promise((x) => setTimeout(x, 1500));
        const q = G + "/mailFolders/sentitems/messages?$select=conversationId,internetMessageId,toRecipients,subject,sentDateTime&$top=10&$orderby=sentDateTime desc&$filter=" + encodeURIComponent("sentDateTime ge " + foer);
        const g = await fetch(q, { headers: { Authorization: "Bearer " + tok } });
        if (g.ok) { const j = await g.json(); const f = (j.value || []).find((x: any) => x.subject === emne && (x.toRecipients || []).some((y: any) => String(y?.emailAddress?.address || "").toLowerCase() === m.email)); if (f) { samtale = f.conversationId; beskedId = f.internetMessageId; } }
      } catch (_e) { /* svar kan så ikke ses for denne modtager; mailen er sendt */ }
      await db.from("mail_spor").update({ sendt_at: nu(), graph_samtale_id: samtale, graph_besked_id: beskedId }).eq("id", sid);
    }
    t = (await tael()) || t;
    if (stoppet) { ud.push({ id: p.id, status: "annulleret", ...resultat(t) }); continue; }
    if (ms) { await msSvigt(); continue; }
    const mangler = alle.filter((m) => !t.har.has(m.email)).length;
    if (mangler) { await opd({ laast_kl: null, forsoeg: 0, resultat: resultat(t), ...(tiden ? { naeste_kl: nu() } : {}) }); ud.push({ id: p.id, status: "sender", ...(tiden ? { tiden: true } : {}), ...resultat(t) }); continue; }
    const slut = t.fejl || t.usikker ? (t.sendt ? "delvis" : "fejl") : "sendt";
    if (slut === "fejl") { await slutFejl("Ingen fik mailen", resultat(t)); continue; }
    await opd({ status: slut, resultat: resultat(t), laast_kl: null, sendt_kl: nu(), forsoeg: 0 });
    ud.push({ id: p.id, status: slut, ...resultat(t) });
  }
  return svar({ ok: true, planer: ud }, 200);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return svar({ fejl: "Brug POST." }, 405);
  /* PLANOUT: { art: "plan" } går sin egen vej (kun uret) — alt andet nedenfor er uændret (prøven SENDNU-ENS måler det) */
  { let kig: any = null; try { kig = await req.clone().json(); } catch (_e) { kig = null; } if (kig && typeof kig === "object" && kig.art === "plan") return await planKoer(req, kig); }
  const jwt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return svar({ fejl: "Du er ikke logget ind." }, 401);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: "Bearer " + jwt } } });
  const { data: bruger, error: bFejl } = await db.auth.getUser(jwt);
  if (bFejl || !bruger?.user) return svar({ fejl: "Du er ikke logget ind." }, 401);
  const { data: erAdmin, error: aFejl } = await db.rpc("er_admin");
  if (aFejl) return svar({ fejl: "Kunne ikke slå din adgang op." }, 401);
  if (erAdmin !== true) return svar({ fejl: "Kun administratorer kan sende mails." }, 403);

  let krop: any = {}; try { krop = await req.json(); } catch (_e) { return svar({ fejl: "Mailen manglede." }, 400); }

  /* ÅBN (plan for Mails punkt D1, Chefs afgørelse 30/12: ingen ny kolonne, ingen SQL): linket hentes, når Ida trykker. Kun læsning; intet skrives. */
  if (krop.art === "aabn") {
    const sporId = String(krop.spor_id || ""); if (!UUID.test(sporId)) return svar({ fejl: "Ukendt modtager." }, 400);
    const { data: r } = await db.from("mail_spor").select("id,email,graph_samtale_id,graph_besked_id,svaret_at,sendt_at").eq("id", sporId).maybeSingle();
    if (!r) return svar({ fejl: "Ukendt modtager." }, 404);
    if (!r.svaret_at || !r.graph_samtale_id) return svar({ fejl: "Der er intet svar at åbne." }, 404);
    const tok = await graphToken(); if (!tok) return svar({ fejl: "ikke-klar" }, 503);
    const q = G + "/messages?$select=from,receivedDateTime,internetMessageId,parentFolderId,subject,webLink&$top=25&$filter=" + encodeURIComponent("conversationId eq '" + String(r.graph_samtale_id).replace(/'/g, "''") + "'");
    const g = await fetch(q, { headers: { Authorization: "Bearer " + tok } }); if (!g.ok) return svar({ fejl: "Outlook svarede ikke." }, 502);
    let sendtMappe = ""; const sm = await fetch(G + "/mailFolders/sentitems?$select=id", { headers: { Authorization: "Bearer " + tok } }); if (sm.ok) sendtMappe = String((await sm.json()).id || "");
    const fra = erSvar((await g.json()).value || [], { email: r.email, beskedId: r.graph_besked_id, sendtAt: r.sendt_at, sendtMappe });
    const link = fra ? outlookLink(fra.webLink) : "";
    if (!link) return svar({ fejl: "Svaret kunne ikke findes i Outlook." }, 404);
    return svar({ ok: true, link }, 200);
  }

  /* SVAR: læs Idas indbakke (kun afsender, tid og samtale) — Mail.ReadBasic */
  if (krop.art === "svar") {
    const mailId = String(krop.mail_id || ""); if (!UUID.test(mailId)) return svar({ fejl: "Ukendt mail." }, 400);
    const { data: rk } = await db.from("mail_spor").select("id,email,graph_samtale_id,graph_besked_id,svaret_at,sendt_at").eq("mail_id", mailId).not("graph_samtale_id", "is", null).is("svaret_at", null);
    if (!rk || !rk.length) return svar({ ok: true, nye: 0 }, 200);
    const tok = await graphToken(); if (!tok) return svar({ fejl: "ikke-klar" }, 503);
    let nye = 0, sendtMappe = "";
    for (const r of rk as any[]) {
      /* MAILLINK (Chef 30/12, LÆST: »Kun mig« fik svaret_at ét sekund efter afsendelsen — den sendte mail selv og dens kopi i Indbakken har samme afsender som modtageren).
         Et svar er nu kun en mail i samtalen, der IKKE er den sendte (internetMessageId ≠ graph_besked_id), ikke ligger i Sendt, er modtaget efter sendt_at og ikke er et autosvar.
         Den tidligste af dem tæller, med dens eget tidspunkt. Mail.ReadBasic giver ingen headere, så et autosvar kendes på emnet. */
      const q = G + "/messages?$select=from,receivedDateTime,internetMessageId,parentFolderId,subject&$top=25&$filter=" + encodeURIComponent("conversationId eq '" + String(r.graph_samtale_id).replace(/'/g, "''") + "'");
      const g = await fetch(q, { headers: { Authorization: "Bearer " + tok } }); if (!g.ok) continue;
      if (!sendtMappe) { const sm = await fetch(G + "/mailFolders/sentitems?$select=id", { headers: { Authorization: "Bearer " + tok } }); if (sm.ok) sendtMappe = String((await sm.json()).id || ""); }
      const j = await g.json(); const fra = erSvar(j.value || [], { email: r.email, beskedId: r.graph_besked_id, sendtAt: r.sendt_at, sendtMappe });
      if (fra) { const u = await db.from("mail_spor").update({ svaret_at: fra.receivedDateTime }).eq("id", r.id).select("id"); if (u.data && u.data.length) nye++; }
    }
    return svar({ ok: true, nye }, 200);
  }

  const emne = String(krop.emne || "").replace(/[\r\n]/g, " ").trim().slice(0, 200);
  const tekst = String(krop.tekst || "").trim();
  const til = String(krop.til || "");
  if (!emne || !tekst || tekst.length > 50000) return svar({ fejl: "Mailen manglede emne eller tekst." }, 400);
  const fornavn = (k: any) => String(k?.kontaktperson || "").trim().split(/\s+/)[0] || "";

  /* PRØVE TIL IDA SELV (MAILOUT2): kun til kalderens egen login-mail, flettet med den første kontakts fornavn (slået op SOM kalderen under RLS); ingen sporing, intet i mail_outlook/mail_spor */
  if (krop.art === "proeve") {
    const mig = String(bruger.user.email || "").toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mig)) return svar({ fejl: "Din login-mail mangler." }, 400);
    const id = (Array.isArray(krop.kontakter) ? krop.kontakter : []).map((v: unknown) => String(v)).find((v: string) => UUID.test(v));
    let navn = "Ida"; if (id) { const { data: kk } = await db.from("contacts").select("kontaktperson").eq("id", id).maybeSingle(); navn = fornavn(kk); }
    const tok = await graphToken(); if (!tok) return svar({ fejl: "ikke-klar" }, 503);
    const sig = await signaturHent(db); if (!sig) return svar({ fejl: "Læg de fem billeder i Signatur først. Intet er sendt." }, 503);
    const { html } = bygMail({ tekst, navn, gruppe: false, signatur: sig.html, spor: null });
    const r = await fetch(G + "/sendMail", { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
      body: JSON.stringify({ message: { subject: emne, from: { emailAddress: { name: AFSENDER, address: POSTKASSE } }, body: { contentType: "HTML", content: html }, toRecipients: [{ emailAddress: { address: mig } }], attachments: sig.bilag }, saveToSentItems: false }) });
    return r.status === 202 ? svar({ ok: true, proeve: true }, 200) : svar({ fejl: "graph " + r.status }, 502);
  }

  let ud: any[] = []; const sprunget = { udenMail: 0, afmeldt: 0, ikkeJa: 0 };
  if (til === "mig") {
    ud = [{ id: null, email: String(bruger.user.email || "").toLowerCase(), navn: "Ida", spores: true }];   /* MAILLINK (Chef 30/12): »Kun mig« måler åbninger, så Ida kan prøve det hele på sig selv; »Send en prøve til mig« (art proeve) er uden sporing */
  } else {
    const ids = Array.from(new Set((Array.isArray(krop.kontakter) ? krop.kontakter : []).map((x: unknown) => String(x)).filter((x: string) => UUID.test(x))));
    if (!ids.length) return svar({ fejl: "Ingen modtagere." }, 400);
    if (ids.length > MAKS_KALD) return svar({ fejl: "Højst " + MAKS_KALD + " modtagere ad gangen." }, 400);
    const { data: kontakter, error: kFejl } = await db.from("contacts").select("id,email,status,source,kontaktperson,kunde,mail_ok,spor_ok").in("id", ids);
    if (kFejl) return svar({ fejl: "Kunne ikke læse kontakterne." }, 500);
    const { data: afm } = await db.from("mail_afmeldt").select("email"); const afmeldt = new Set((afm || []).map((x: any) => String(x.email).toLowerCase()));
    const sete = new Set<string>();
    for (const k of (kontakter || []) as any[]) {
      const e = String(k.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { sprunget.udenMail++; continue; }
      if (sete.has(e)) continue; sete.add(e);
      if (afmeldt.has(e)) { sprunget.afmeldt++; continue; }
      const erLead = KUNDE_STATUS.indexOf(String(k.status || "").trim().toLowerCase()) < 0 && String(k.source || "").trim() !== "Gamle kunder";
      if (k.mail_ok === false || (erLead && k.mail_ok !== true)) { sprunget.ikkeJa++; continue; }
      ud.push({ id: k.id, email: e, navn: fornavn(k), spores: k.spor_ok === true });   /* kun fornavnet — aldrig firmanavnet i »Hej {fornavn}« (MAILOUT2) */
    }
  }
  if (krop.proev) return svar({ ok: true, proev: true, faar: ud.length, spores: ud.filter((m) => m.spores).length, sprunget }, 200);
  /* MAKS40 (Chef 30/12, MÅLT: én mail tog 2,3 sek.; Supabase afbryder efter 150 sek., altså ved ca. 65 modtagere — så står der »kunne ikke sendes«, selv om mange har fået den,
     og et nyt tryk sender dobbelt). Indtil udsendelse i portioner er lagt op: over 40 rigtige modtagere afvises, FØR noget gemmes eller sendes. 40 × 2,3 sek. ≈ 92 sek. */
  if (ud.length > MAKS_NU) return svar({ fejl: "Højst " + MAKS_NU + " modtagere ad gangen lige nu. Intet er sendt." }, 400);
  if (!ud.length) return svar({ ok: true, sendt: 0, sprunget, fejl: 0 }, 200);

  const doegn = new Date(Date.now() - 864e5).toISOString();
  const { count } = await db.from("mail_spor").select("id", { count: "exact", head: true }).not("sendt_at", "is", null).gte("sendt_at", doegn);
  if ((count || 0) + ud.length > MAKS_DOEGN) return svar({ fejl: "Det sidste døgn er der sendt " + (count || 0) + " mails via Outlook. Send resten i morgen." }, 429);

  const tok = await graphToken(); if (!tok) return svar({ fejl: "ikke-klar" }, 503);
  const sig = await signaturHent(db); if (!sig) return svar({ fejl: "Læg de fem billeder i Signatur først. Intet er sendt." }, 503);
  const gruppe = til !== "udvalgte" && til !== "mig";   /* 1:1-mail: ingen afmeldingssætning (Le Chef 19/12) */
  const ny = await db.from("mail_outlook").insert({ emne, tekst, til, antal: ud.length }).select("id").single();
  if (ny.error || !ny.data) return svar({ fejl: "Mailen kunne ikke gemmes." }, 500);
  const mailId = ny.data.id as string;

  let sendt = 0, fejl = 0;
  for (const m of ud) {
    const rk = await db.from("mail_spor").insert({ mail_id: mailId, kontakt_id: m.id, navn: m.navn, email: m.email, spores: m.spores }).select("id").single();
    if (rk.error || !rk.data) { fejl++; continue; }
    const sid = rk.data.id as string, t = await hmac("spor:" + sid);
    const { html, links } = bygMail({ tekst, navn: m.navn, gruppe, signatur: sig.html, spor: { sid, t, pixel: m.spores === true } });
    /* MAILLINK (Chef 30/12, LÆST): links blev først gemt efter afsendelsen og 1,5 sek. ventetid, så et tidligt klik landede på forsiden. Nu gemmes de, FØR mailen sendes. */
    { const lk = await db.from("mail_spor").update({ links }).eq("id", sid).select("id"); if (lk.error || !lk.data || lk.data.length !== 1) { fejl++; await db.from("mail_spor").update({ fejl: "links ikke gemt" }).eq("id", sid); continue; } }
    const foer = new Date(Date.now() - 5000).toISOString();
    const r = await fetch(G + "/sendMail", { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
      body: JSON.stringify({ message: { subject: emne, from: { emailAddress: { name: AFSENDER, address: POSTKASSE } }, body: { contentType: "HTML", content: html }, toRecipients: [{ emailAddress: { address: m.email } }], attachments: sig.bilag }, saveToSentItems: true }) });
    if (r.status !== 202) { fejl++; await db.from("mail_spor").update({ fejl: "graph " + r.status }).eq("id", sid); continue; }
    sendt++;
    /* Find den sendte mail i Sendt (Mail.ReadBasic: kun afsender, modtager, tid og samtale-id) for at kunne se svar */
    let samtale: string | null = null, beskedId: string | null = null;
    try {
      await new Promise((x) => setTimeout(x, 1500));
      const q = G + "/mailFolders/sentitems/messages?$select=conversationId,internetMessageId,toRecipients,subject,sentDateTime&$top=10&$orderby=sentDateTime desc&$filter=" + encodeURIComponent("sentDateTime ge " + foer);
      const g = await fetch(q, { headers: { Authorization: "Bearer " + tok } });
      if (g.ok) { const j = await g.json(); const f = (j.value || []).find((x: any) => x.subject === emne && (x.toRecipients || []).some((y: any) => String(y?.emailAddress?.address || "").toLowerCase() === m.email)); if (f) { samtale = f.conversationId; beskedId = f.internetMessageId; } }
    } catch (_e) { /* svar kan så ikke ses for denne modtager; mailen er sendt */ }
    await db.from("mail_spor").update({ sendt_at: new Date().toISOString(), graph_samtale_id: samtale, graph_besked_id: beskedId }).eq("id", sid);
  }
  return svar({ ok: true, mail_id: mailId, sendt, sprunget, fejl }, 200);
});
