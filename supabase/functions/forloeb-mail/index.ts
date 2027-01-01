// @ts-nocheck
// FORLOEB-MAIL · Edge Function "forloeb-mail"   ·   LAGT OP SLUKKET 21/12-2026 (Idas »Ja, læg dem op slukket«) · SENDER INTET, FØR IDA TÆNDER EN MAIL
//
// Ida 8/12: »Implementér det endelige emailflow for YOU GOT THIS … Opret de nye mails og den reviderede velkomst som kladder …
// Test reglerne uden at sende til rigtige kunder. Vent med at sætte de nye og ændrede mails i drift, til jeg har godkendt dem.«
//
// Databasens ur (pg_cron) kalder funktionen hver time. Den ser på hver person med en YOU GOT THIS-tilmelding og vælger HØJST ÉN mail:
// den, personens situation kalder på LIGE NU. Intet ligger i kø — derfor kan en påmindelse ikke komme, efter at kunden har taget skridtet,
// og fjernet adgang får alt til at bortfalde af sig selv. Hver mail sendes kun, når Ida har TÆNDT netop den i Backstage › Mails
// (mail_tekster.<id>.aktiv === true), og kun for hændelser EFTER det tidspunkt, hun tændte den (mail_tekster.<id>.taendt) — så en
// aktivering aldrig giver en bunke bagudrettede mails.
//
// Deploy (FØRST efter Idas ja): Management API eller dashboardet. Verify JWT TIL — aldrig --no-verify-jwt.
//
// SIKKERHEDSKONTRAKTENS SEKS LINJER (§3):
//   1. Verify JWT: TIL.
//   2. Hvem må kalde den: kun databasens ur (pg_cron via pg_net) med service-role-nøglen fra Vault (»mail_ur_noegle«, den samme som mail-ur
//      bruger; Ida har selv lagt den ind). Ingen ny hemmelighed. Ingen bruger, kunde eller admin kan kalde den med sit eget login.
//   3. Egen authorization: JA — Authorization skal være funktionens egen SUPABASE_SERVICE_ROLE_KEY (konstant tid) eller et JWT med rollen
//      service_role for dette projekt (underskriften er tjekket af porten, fordi Verify JWT er TIL). Ellers 401, og databasen røres ikke.
//      Kalderen kan intet vælge: ingen modtagere, ingen tekst. Eneste input er { proev: true } (med som_taendt, som_taendt_fra, som_undtag og uden_puls),
//      som INTET sender, intet gemmer og kun svarer med tal. Uden proev ignoreres de tre felter.
//   4. Service-role: JA — der er ingen indlogget kalder at spørge som. Snæver adgangskontrol foran (linje 3); nøglen forlader aldrig funktionen.
//   5. Når (LÆSER): virksomhedskoder · skema_svar (kunde_def, ygt_start, adgangskode_valgt, inden_start, app_brug, app_puls (kun .t, kun travlt), lektion_set_*,
//      lektion_sidst_vist, lektion_visdage, ENERGIDA/Ida/mail_tekster inkl. travlt.undtag og travlt.undtag_tid) · lektioner + produkt_lektioner · lektion_oevelser »ygt:dage« ·
//      contacts (kun YOU GOT THIS-køb og testkøb: email, source, kommentar, created_at) · auth.users (listUsers) · mail_afmeldt · mail_log.
//      SKRIVER: mail_log (én række pr. sendt mail). auth: generateLink type »invite« til en bruger, der ALDRIG har valgt adgangskode
//      (nyt profillink til mail 2). §6: der sættes aldrig en adgangskode, og en bruger med profil røres aldrig.
//   6. Direkte omkostning: nej — Brevo Free (300 mails/dag delt). Lofter: 40 mails pr. kald og 280 sendte pr. døgn målt i mail_log.
//      Samme mail aldrig to gange til samme adresse (det unikke indeks mail_log_en_gang; pladsen tages FØR afsendelsen).
// ROLLETEST (defineret FØR deploy, §8): uden Authorization → 401 · med appens offentlige nøgle → 401 · med et kunde-login → 401 ·
//   med et admin-login → 401 · uret med { proev: true } → 200 med tal og 0 nye rækker i mail_log. TRAVLTUNDTAG 1/1: testen kalder ALDRIG uden proev
//   (fire mails er tændt, så et kald uden proev kunne sende). Se travlt-undtag/rolletest-travltundtag.py.
// ============================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

function svar(x: unknown, status: number) { return new Response(JSON.stringify(x), { status, headers: { "Content-Type": "application/json" } }); }
function ens(a: string, b: string) { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
function maerk(html: string, kampagne: string) {
  return html.replace(/href="(https:\/\/(?:[a-z0-9-]+\.)*energida\.dk[^"]*)"/gi, function (_m, url: string) {
    if (/[?&]utm_medium=/.test(url)) return 'href="' + url + '"';
    const [uden, hash] = url.split("#");
    const ny = uden + (uden.indexOf("?") >= 0 ? "&" : "?") + "utm_source=brevo&utm_medium=email&utm_campaign=" + encodeURIComponent(kampagne);
    return 'href="' + ny + (hash != null ? "#" + hash : "") + '"';
  });
}

/* ===== MAILENS HTML — samme kode som Backstage › Mails (mailsHtml i index.html), så det sendte er det, Ida ser i forhåndsvisningen ===== */
function esc(s: any) { return (s || "").toString().replace(/[&<>"]/g, (c: string) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" } as any)[c]); }
const MAILS_STD_FOTO = "https://b2b.energida.dk/mail/hero.jpg";
function mailsHarIndhold(m) { return (m.fliser || []).some(function (f) { return String(f.tekst || "").trim() || String(f.forslag || "").trim() || f.src || (f.t === "knap" && String(f.tekst || "").trim()); }); }
function mailsTekstHtml(t, midt, ekstra) {
  /* PLACERING (Idas klik 15/11, artifact K41jEYGPbRSJY2fYPys9dx): true/"center" = midt, "right" = højre, ellers venstre. ekstra = afsnittets egen stil (skrift, størrelse, fed, kursiv, farve) */
  const al = (midt === true || midt === "center") ? "center" : midt === "right" ? "right" : "left";
  ekstra = ekstra || "";
  /* KURSIV · LINK · PUNKTER (Idas klik 15/11): *ord* = kursiv, [ord](https://…) = link (kun https), en blok, hvor hver linje starter med »- « = punkter. Alt andet er tekst. */
  const fmt = function (x) { return esc(x).replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)<>"]+)\)/g, '<a href="$2" style="color:#FC2404;text-decoration:underline;">$1</a>').replace(/\*\*([^*\n]+)\*\*/g, '<b style="font-weight:600;">$1</b>').replace(/(^|[\s(>])\*([^*\n]+)\*(?=[\s.,;:!?)<]|$)/g, '$1<em>$2</em>'); };
  return String(t || "").split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) {
    const l = p.split("\n"); if (l.every(function (x) { return /^\s*[-•]\s+/.test(x); })) return '<ul style="margin:0 0 12px;padding-left:22px;font-size:15px;line-height:1.6;color:#1A1A1A;text-align:left;' + ekstra + '">' + l.map(function (x) { return '<li style="margin:0 0 4px;">' + fmt(x.replace(/^\s*[-•]\s+/, "")) + '</li>'; }).join("") + '</ul>';
    return '<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#1A1A1A;text-align:' + al + ';' + ekstra + '">' + fmt(p).replace(/\n/g, "<br>") + '</p>';
  }).join("");
}
/* STIL PR. AFSNIT (Idas klik 15/11): f.s = { font: "serif", str: S|M|L|XL, fed: true|false, kursiv, farve: sort|graa|roed, just: ""|center|right,
   og på knapper og skillestreger kf (farve), lg (kort|halv|hel), form (""|kant|streg), tk (tykkelse) }. Kun skrifter, der findes i alle mailprogrammer. */
const MAILS_FARVER = { sort: "#1A1A1A", graa: "#686868", roed: "#FC2404", lys: "#DEDEDE" };
/* OVERSKRIFTER I MAILS ER DIDOT (Ida 20/11: »sørg for at alle mails bruger mine fonte«); Georgia, hvor mailprogrammet ikke har Didot */
const MAILS_OVF = "font-family:Didot,'Bodoni 72','Bodoni MT',Georgia,serif;";
const MAILS_TRIN_IK = { net: 1, del: 1, plus: 1, prikker: 1 };
function mailsStilCss(s, art) {
  s = s || {}; const c = [];
  if (s.font === "serif") c.push("font-family:Georgia,'Times New Roman',serif");
  const str = ({ tekst: { S: 13, M: 15, L: 18, XL: 22 }, ov: { S: 16, M: 20, L: 26, XL: 32 }, knap: { S: 14, M: 17, L: 20, XL: 24 } }[art] || {})[s.str || ""];
  if (str) c.push("font-size:" + str + "px");
  if (s.fed === true) c.push("font-weight:600"); else if (s.fed === false) c.push("font-weight:400");
  if (s.kursiv) c.push("font-style:italic");
  if (art !== "knap" && MAILS_FARVER[s.farve] && s.farve !== "lys") c.push("color:" + MAILS_FARVER[s.farve]);
  return c.length ? c.join(";") + ";" : "";
}
function mailsPlacering(f) { const j = f && f.s && f.s.just; return j === "center" || j === "right" ? j : (f && f.midt ? "center" : "left"); }
/* FORHÅNDSTEKSTEN UNDER EMNET I INDBAKKEN (Ida 22/11: »Tilføj en særskilt previewtekst til velkomstmailen … uden at blive et synligt afsnit i mailen«).
   Mailens felt »forhaandstekst« (Idas egen tekst i mail_tekster) lægges som en skjult linje først i mailen. Indbakken viser den under emnet; i den åbnede mail ses den ikke.
   Fyldet efter teksten holder mailens første synlige ord ude af indbakkens linje. Uden tekst skrives intet. Samme funktion i appens forhåndsvisning (index.html). */
function mailsForhaandstekst(m) {
  const t = String((m && m.forhaandstekst) || "").replace(/\s+/g, " ").trim().slice(0, 200);
  if (!t) return "";
  const sikker = t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return '<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;font-size:1px;line-height:1px;">' + sikker + "&#847;&zwnj;&nbsp;".repeat(60) + "</div>";
}
function mailsHtml(m, o) {
  o = o || {};
  const navn = o.navn || "{navn}";
  /* {kollegakode}: forhaandsvisningen faar en eksempelkode; serveren skriver kundens egen kode ind pr. modtager. */
  const sub = function (t) { return String(t || "").replace(/\{navn\}/g, navn).replace(/\{kollegakode\}/g, o.kollegakode || "{kollegakode}").replace(/\{lektion\}/g, o.lektion || "{lektion}"); };
  const heroRk = function (foerst) { const u = esc(m.foto && m.foto !== "ingen" ? m.foto : MAILS_STD_FOTO); return '<tr><td class="ind" style="padding:' + (foerst ? '0 16px' : '16px 16px 0') + ';"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="hero" background="' + u + '" bgcolor="#1A1A1A" height="380" style="background:#1A1A1A url(\'' + u + '\') center/cover no-repeat;height:380px;"></td></tr></table></td></tr>'; };
  const harHero = (m.fliser || []).some(function (f) { return f && f.t === "hero"; });
  const knapHtml = function (tekst, link, s, al) {
    /* KNAPPEN (Idas klik 15/11): farve, længde (kort = efter teksten · halv · hele bredden), form (rund · firkantet · kun kant), skrift og placering */
    s = s || {}; const farve = MAILS_FARVER[s.kf] || "#FC2404", kant = s.form === "streg", rad = s.form === "kant" ? "8px" : "999px";
    const tfarve = kant ? farve : (s.kf === "lys" ? "#1A1A1A" : "#ffffff");
    const bred = s.lg === "kort" ? "" : s.lg === "halv" ? "50%" : "100%";
    return '<table role="presentation"' + (bred ? ' width="' + bred + '"' : '') + ' align="' + al + '" cellpadding="0" cellspacing="0" border="0"' + (bred ? ' style="width:' + bred + ';"' : '') + '><tr><td align="center" bgcolor="' + (kant ? "#ffffff" : farve) + '" style="border-radius:' + rad + ';' + (kant ? 'border:2px solid ' + farve + ';' : '') + '"><a href="' + esc(link) + '" style="display:block;padding:15px ' + (bred ? '20px' : '32px') + ';font-family:Poppins,Arial,sans-serif;font-size:17px;color:' + tfarve + ';text-decoration:none;border-radius:' + rad + ';' + mailsStilCss(s, "knap") + '">' + esc(tekst) + '</a></td></tr></table>';
  };
  const fl = (m.fliser || []).map(function (f, fi) {
    if (f.t === "hero") return m.foto === "ingen" ? '' : heroRk(fi === 0);   /* det store foto står, hvor Ida har flyttet det (15/11) */
    if (f.t === "streg") { const s = f.s || {}, al = mailsPlacering(f), b = s.lg === "kort" ? "30%" : s.lg === "halv" ? "50%" : "100%", tk = Math.max(1, Math.min(6, parseInt(s.tk, 10) || 1)), fv = MAILS_FARVER[s.kf] || "#DEDEDE";
      return '<tr><td class="ind" align="' + al + '" style="padding:20px 16px 4px;"><table role="presentation" width="' + b + '" align="' + al + '" cellpadding="0" cellspacing="0" border="0" style="width:' + b + ';"><tr><td height="' + tk + '" bgcolor="' + fv + '" style="height:' + tk + 'px;line-height:' + tk + 'px;font-size:0;background:' + fv + ';">&nbsp;</td></tr></table></td></tr>'; }   /* SKILLESTREG (Idas klik 15/11) */
    if (f.t === "overskrift") return String(f.tekst || "").trim() ? '<tr><td class="ind" style="padding:16px 16px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #DEDEDE;border-radius:16px;"><tr><td class="fl" style="padding:32px;font-family:Poppins,Arial,sans-serif;"><div style="' + MAILS_OVF + 'font-size:26px;font-weight:400;line-height:1.2;color:#1A1A1A;text-align:' + mailsPlacering(f) + ';' + mailsStilCss(f.s, "ov") + '">' + esc(sub(f.tekst)) + '</div></td></tr></table></td></tr>' : '';
    if (f.t === "billede") { if (!f.src) return ''; const halv = f.bredde === "halv", lk = String(f.link || "").trim();   /* bredde og link (Idas klik 15/11) */
      const img = '<img src="' + esc(f.src) + '" width="' + (halv ? 284 : 568) + '" alt="" style="display:block;' + (halv ? 'margin:0 auto;width:50%;max-width:284px;' : 'width:100%;max-width:568px;') + 'height:auto;border:0;">';
      return '<tr><td class="ind"' + (halv ? ' align="center"' : '') + ' style="padding:16px 16px 0;">' + (/^https:\/\/[^\s"<>]+$/.test(lk) ? '<a href="' + esc(lk) + '" style="display:block;">' + img + '</a>' : img) + '</td></tr>'; }
    if (f.t === "knap") return String(f.tekst || "").trim() ? '<tr><td class="ind" align="' + mailsPlacering(f) + '" style="padding:16px 16px 0;">' + knapHtml(f.tekst, String(f.link || "").trim() || "https://energida.dk/", f.s, mailsPlacering(f)) + '</td></tr>' : '';
    const al = mailsPlacering(f), st = mailsStilCss(f.s, "tekst");
    let ind = "";
    if (f.et) ind += '<div style="' + MAILS_OVF + 'font-size:26px;font-weight:400;line-height:1.2;color:#1A1A1A;text-align:' + al + ';margin:0 0 12px;">' + esc(f.et) + '</div>';   /* OVERSKRIFT I FLISEN (Ida 20/11): Didot 26, ingen streg under */
    ind += mailsTekstHtml(sub(f.tekst), al, st);
    if (f.t === "trin") {
      /* TRIN (Idas klik 20/11, artifact Q4Ga5KLR6YgVJmCNVmFiUk): iPhone og Android side om side, lyseblå symbolfelter, ingen tal og ingen skillestreger; på telefonen står de under hinanden */
      const kol = (f.kol || []).filter(function (k) { return k && (String(k.navn || "").trim() || (k.trin || []).some(function (x) { return x && String(x.tekst || "").trim(); })); });
      ind += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' + kol.map(function (k, ki) {
        const tr = (k.trin || []).filter(function (x) { return x && String(x.tekst || "").trim(); });
        return '<td class="kol' + (ki ? ' kol2' : '') + '" width="' + Math.floor(100 / kol.length) + '%" valign="top" style="padding:12px ' + (ki < kol.length - 1 ? '16px' : '0') + ' 0 ' + (ki ? '16px' : '0') + ';">'
          + '<div style="font-size:16px;font-weight:600;line-height:1.3;color:#1A1A1A;margin:0 0 16px;">' + esc(k.navn || "") + '</div>'
          + '<table role="presentation" cellpadding="0" cellspacing="0" border="0">' + tr.map(function (x, xi) {
            return (xi ? '<tr><td width="40" align="center" style="width:40px;font-size:0;line-height:0;"><div style="width:1px;height:16px;background:#DEDEDE;margin:0 auto;font-size:0;line-height:0;">&nbsp;</div></td><td style="font-size:0;line-height:0;">&nbsp;</td></tr>' : '')
              + '<tr><td width="40" valign="middle" style="width:40px;"><img src="https://b2b.energida.dk/mail/ik-' + (MAILS_TRIN_IK[x.ik] ? x.ik : "plus") + '.png" width="40" height="40" alt="" style="display:block;width:40px;height:40px;border:0;"></td><td valign="middle" style="padding-left:12px;font-size:15px;line-height:1.35;color:#1A1A1A;">' + esc(sub(x.tekst)) + '</td></tr>'; }).join("")
          + '</table></td>'; }).join("") + '</tr></table>';
    }
    if (String(f.forslag || "").trim()) {
      ind += o.marker
        ? '<div style="margin:2px 0 12px;padding-left:12px;border-left:2px solid #DEDEDE;"><div style="font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:#686868;margin-bottom:4px;">Ikke dine ord</div><div style="color:#686868;">' + mailsTekstHtml(sub(f.forslag)).replace(/color:#1A1A1A/g, "color:#686868") + '</div></div>'
        : mailsTekstHtml(sub(f.forslag), al, st);
    }
    /* KODEN (Ida 20/11: »kollegakoden skal centreres«): midt i et lyseblåt felt med etiket over; teksten bagefter (f.efter) står under feltet */
    const efter = String(f.efter || "").trim(), harK = String(f.kode || "").trim();
    if (f.harKode) ind += '<div style="background:#F4F7FA;border:1px solid #DEDEDE;border-radius:12px;padding:16px 24px;margin:12px 0 ' + (efter ? '24px' : '0') + ';text-align:center;"><div style="font-size:13px;line-height:1.3;color:#686868;">' + (/kollegakode/.test(String(f.kode || "")) ? "Din kollegakode" : "Din kode") + '</div><div style="font-size:24px;line-height:1.2;letter-spacing:3px;font-weight:600;color:' + (harK ? '#1A1A1A' : '#FC2404') + ';margin-top:4px;">' + (harK ? esc(sub(f.kode)) : (o.marker ? "Koden mangler" : "")) + '</div></div>';
    if (efter) ind += mailsTekstHtml(sub(f.efter), al, st);
    /* KNAPPEN I FLISEN (Ida 20/11: knappen skal kunne stå i tekstfeltet): eget link (f.knapLink), ellers mailens */
    if (f.knap) { const kl = String(f.knapLink || "").trim(); ind += '<div style="padding-top:8px;">' + knapHtml(f.knap, /^https:\/\/[^\s"<>]+$/.test(kl) ? kl : (o.knapUrl || "https://b2b.energida.dk/"), f.ks, (f.ks && f.ks.lg === "kort") ? al : "center") + '</div>'; }
    if (String(f.under || "").trim()) ind += '<div style="padding-top:24px;">' + mailsTekstHtml(sub(f.under), al, st) + '</div>';   /* TEKST UNDER KNAPPEN (emailflowet 8/12): underskriften står i samme flise som knappen, ikke i en flise for sig */
    if (f.lille) ind += '<p style="margin:14px 0 0;font-size:12px;line-height:1.6;color:#686868;text-align:center;">' + esc(f.lille) + '</p>';
    { const k = ind.lastIndexOf("margin:0 0 12px;"); if (k >= 0 && ind.slice(k).indexOf("<div") < 0 && ind.slice(k).indexOf("<table") < 0) ind = ind.slice(0, k) + "margin:0;" + ind.slice(k + 16); }
    return '<tr><td class="ind" style="padding:16px 16px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #DEDEDE;border-radius:16px;"><tr><td class="fl" style="padding:32px;font-family:Poppins,Arial,sans-serif;">' + ind + '</td></tr></table></td></tr>';
  }).join("");

  const tom = !mailsHarIndhold(m) ? '<tr><td class="ind" style="padding:16px 16px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #DEDEDE;border-radius:16px;"><tr><td class="fl" style="padding:32px;font-family:Poppins,Arial,sans-serif;font-size:15px;color:#FC2404;">Dine ord mangler</td></tr></table></td></tr>' : "";
  return '<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">'
    + '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">'
    + '<style>body{margin:0;padding:0;background:#F8F8F8} @media (max-width:520px){.ind{padding-left:12px!important;padding-right:12px!important} .firma{white-space:normal!important} .fsep{display:block;height:0;overflow:hidden;font-size:0} .hero{height:240px!important} .fl{padding:24px!important} .kol{display:block!important;width:100%!important;padding-left:0!important;padding-right:0!important} .kol2{padding-top:24px!important}}</style></head>'
    + '<body style="margin:0;padding:0;background:#F8F8F8;">' + mailsForhaandstekst(m) + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F8F8F8;"><tr><td align="center" style="padding:16px 0 32px;">'
    + '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">'
    + (m.foto === "ingen" || harHero ? '' : heroRk(true))   /* »Fjern« (Idas klik 15/11): foto = "ingen"; ligger fotoet i listen, står det dér */
    + fl + tom
    + '<tr><td align="center" style="padding:28px 16px 0;font-family:Poppins,Arial,sans-serif;">' + ((typeof m.fod === "string" ? m.fod.trim() : "Er der noget, der driller? Så svar på denne mail, eller skriv til support@energida.dk.") ? '<p style="margin:0 0 24px;font-size:14px;color:#1A1A1A;">' + esc(typeof m.fod === "string" ? m.fod.trim() : "Er der noget, der driller? Så svar på denne mail, eller skriv til support@energida.dk.") + '</p>' : '')
    + '<img src="https://b2b.energida.dk/mail/logo.png" width="60" alt="Energida" style="display:block;margin:0 auto 14px;width:60px;height:auto;border:0;">'
    + '<p class="firma" style="margin:0;font-size:10.5px;line-height:1.7;color:#686868;white-space:nowrap;"><span style="white-space:nowrap;">support@energida.dk · +45 28 60 30 36</span><span class="fsep"> · </span><span style="white-space:nowrap;">Holstebrovej 80, 6950 Ringkøbing · CVR: 45114651</span></p></td></tr>'
    + (o.afmeld ? '<tr><td align="center" style="padding:14px 16px 0;font-family:Poppins,Arial,sans-serif;"><p style="margin:0;font-size:11px;line-height:1.6;color:#686868;">Vil du ikke have flere mails fra Energida? <a href="' + (o.afmeld === true ? '{afmeld}' : '#') + '" style="color:#686868;text-decoration:underline;">Afmeld her</a></p></td></tr>' : '')   /* AFMELDING (23/10): kun i mails, der sendes til kunder/leads — mail-udsend skriver det personlige link ind i {afmeld} */
    + '</table></td></tr></table></body></html>';
}
/* ===== SLUT PÅ MAILENS HTML ===== */

/* ===== REGLER-START — ren logik uden database og uden afsendelse. Prøves af tools/forloebmail/test-regler.js (samme tekst, ord for ord). ===== */
const TIME = 3600e3, DOEGN = 24 * TIME;
/* Mailens id i Backstage › Mails → forsinkelse i dage, når Ida ikke har valgt andet (mail_tekster.<id>.tid.dage) */
const FM_DAGE = { "48t": 1, "7d": 2, modul0: 3, til11: 2, fortsaet: 7, travlt: 5 };   /* TRAVLT 28/12 (Ida: »så lad os gå med 5. Dage.«) */   /* FAERDIGUD 26/12 (Ida: »slet mail 5 af 5«): »Hvad tager du med dig?« er fjernet. */   /* FASTUD 26/12: »Sidder du fast et sted?« er fjernet (Ida: »denne mail hader jeg alt ved - fjern den«) */
const FM_FAGLIG_AFSTAND = 48 * TIME;   /* mindst 48 timer mellem to faglige påmindelser */
const FM_FAGLIGE = /^ygt-(start|m0:|til-1-1|fortsaet:|travlt$)/;
const YGT_DAG_STD = { "1": 0, "2": 0, "3": 7, "4": 14, "5": 21, "6": 28, "7": 35, "8": 42, "9": 49, "10": 56, "11": 63 };
const LINK_FORSIDE = "https://b2b.energida.dk/";
function fmLekLink(id) { return /^[0-9]+-[0-9a-z]+$/i.test(String(id || "")) ? LINK_FORSIDE + "#fane=12&lektion=" + encodeURIComponent(id) : LINK_FORSIDE; }
function fmModulNr(lekId) { const m = String(lekId || "").match(/^(\d+)-/); return m ? m[1] : ""; }
function fmMs(x) { if (x == null || x === "") return null; if (typeof x === "number") return x; const t = Date.parse(String(x)); return isNaN(t) ? null : t; }
function fmPlusDage(iso, n) { const p = String(iso).split("-").map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }
function fmDatoDK(ms) { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms)); }
function fmTimeDK(ms) { const t = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Copenhagen", hour: "2-digit", hour12: false }).format(new Date(ms)); return parseInt(t, 10) % 24; }
/* midnat dansk tid for en dato (til »modulet åbnede den dag«) — sommertid tåles: der prøves begge forskydninger */
function fmDagStartMs(iso) { for (const h of [22, 23]) { const t = Date.parse(fmPlusDage(iso, -1) + "T" + h + ":00:00Z"); if (fmDatoDK(t) === iso) return t; } return Date.parse(iso + "T00:00:00Z"); }

/* Hvornår åbner modulet for denne kunde? Samme regel som appens ygtModulAabner: dato fra Studio, ellers dage efter kundens start;
   »efter« = når forrige modul er gennemført. Svarer med tidspunktet (ms), eller null = ikke åbent endnu. */
function fmModulAaben(nr, p, cfg, nu) {
  const k = String(nr), std = YGT_DAG_STD[k];
  if (std == null) return null;
  if (std === 0) return p.adgangTid || 0;
  /* et modul, hvor kunden har gjort en lektion færdig, låses aldrig igen (appens regel 22/10) */
  const faerdigHer = cfg.lektioner.filter(function (l) { return l.modulNr === k && p.set[l.id]; }).map(function (l) { return p.set[l.id]; });
  if (faerdigHer.length) return Math.min.apply(null, faerdigHer);
  if (cfg.efter && cfg.efter[k]) {
    const forrige = String(parseInt(k, 10) - 1), fl = cfg.lektioner.filter(function (l) { return l.modulNr === forrige; });
    if (!fl.length || !fl.every(function (l) { return p.set[l.id]; })) return null;
    return Math.max.apply(null, fl.map(function (l) { return p.set[l.id]; }));
  }
  const d = cfg.dato && cfg.dato[k], n = (cfg.dag && cfg.dag[k] != null) ? cfg.dag[k] : std;
  let iso = null;
  if (d) iso = (p.start && d < p.start) ? p.start : d; else if (p.start) iso = fmPlusDage(p.start, n);
  if (!iso) return null;
  const t = fmDagStartMs(iso);
  return t <= nu ? t : null;
}

/* PERSONENS SITUATION → HØJST ÉN MAIL.
   p   = { email, fornavn, admin, spaerret, test, afmeldt, adgang, adgangFejl, harProfil, profilMailTid, adgangTid, skemaTid, skemaFra, start,
           set:{lekId:ms}, vist:{lekId:ms}, aktivTid, log:[{mail_id, tid, status}] }
   cfg = { lektioner:[{id, modulNr, titel, udgivet}] i forløbets rækkefølge, dag, dato, efter, mails:{id:{aktiv, taendt(ms), dage}}, alleTaendt, udenIndfasning }
   Svar: { mail, mailId, link, lektion, grund }  (mail = null: intet sendes; grund siger hvorfor) */
/* UNDTAGET · cfg.travltUndtag = [bruger-id] eller [{ id, tid }]; cfg.travltUndtagTid = hvornår listen blev gemt. Kunden er undtaget, når id'et står
   på listen, og pausen begyndte senest, da undtagelsen blev skrevet. Uden nogen tid er kunden undtaget (den sikre side: hellere ingen mail end en forkert). */
function fmUndtaget(p, cfg, pauseFra) {
  const l = Array.isArray(cfg && cfg.travltUndtag) ? cfg.travltUndtag : [];
  for (const x of l) {
    const id = x && typeof x === "object" ? x.id : x;
    if (!p || !p.id || String(id || "") !== String(p.id)) continue;
    const tid = fmMs(x && typeof x === "object" ? x.tid : null) || (cfg.travltUndtagTid != null ? cfg.travltUndtagTid : null);
    if (tid == null || pauseFra <= tid) return true;
  }
  return false;
}
/* Kunden er undtaget fra travlt: hun får den mail, reglen ellers ville give (som om travlt var slukket), eller ingen med grunden »undtaget«. */
function vaelgMail(p, nu, cfg) {
  const spor = { undtaget: false };
  const v = vaelgMail0(p, nu, cfg, spor);
  if (!spor.undtaget) return v;
  return v.mail ? Object.assign({}, v, { undtagetTravlt: true }) : { mail: null, grund: "undtaget" };
}
function vaelgMail0(p, nu, cfg, spor) {
  const intet = function (grund) { return { mail: null, grund: grund }; };
  const sendtLog = (p.log || []).filter(function (r) { return r.status === "sendt"; });
  const harFaaet = function (id) { return sendtLog.some(function (r) { return r.mail_id === id; }); };
  const naar = function (id) { const r = sendtLog.filter(function (x) { return x.mail_id === id; }).map(function (x) { return x.tid; }); return r.length ? Math.max.apply(null, r) : null; };
  const dage = function (id) { const m = (cfg.mails || {})[id] || {}; const n = parseInt(m.dage, 10); return (isNaN(n) ? FM_DAGE[id] : Math.max(0, Math.min(30, n))) * DOEGN; };
  /* Tændt af Ida — og hændelsen skal ligge EFTER, at hun tændte mailen (indfasning: ingen bagudrettede mails) */
  const maa = function (id, haendelseTid) {
    if (cfg.alleTaendt) return cfg.udenIndfasning || cfg.indfasFra == null || (haendelseTid != null && haendelseTid >= cfg.indfasFra);
    const m = (cfg.mails || {})[id]; if (!m || m.aktiv !== true || !m.taendt) return false;
    return haendelseTid != null && haendelseTid >= m.taendt;
  };
  const valg = function (mail, mailId, haendelseTid, ekstra) {
    if (harFaaet(mailId)) return intet("allerede-sendt");
    if (!maa(mail, haendelseTid)) return intet(((cfg.mails || {})[mail] || {}).aktiv === true || cfg.alleTaendt ? "foer-indfasning" : "slukket");
    return Object.assign({ mail: mail, mailId: mailId, grund: "send" }, ekstra || {});
  };

  if (!p || !p.email) return intet("ingen-mail");
  if (p.admin) return intet("admin");
  if (p.test) return intet("test");                         /* eksplicit markeret testordre eller testprofil — aldrig rabatkoden alene */
  if (p.spaerret) return intet("spaerret");
  if (!p.adgang && !p.adgangFejl) return intet("ingen-adgang");   /* annulleret, refunderet eller fjernet adgang: alt bortfalder */

  /* ---- 1 · ADGANGSMAILS HAR FØRSTEPRIORITET ---- */
  if (p.adgangFejl) {
    /* Kunden har gjort sit, men adgangen mangler: ALDRIG mailen om manglende profil. Intern opfølgning til Ida, én gang. */
    return valg("adgangsfejl", "ygt-adgangsfejl", p.fejlTid != null ? p.fejlTid : nu, { intern: true, fejl: p.adgangFejl });
  }
  if (!p.harProfil) {
    if (p.profilMailTid == null) return intet("ingen-profilmail");          /* intet køb at følge op på */
    if (nu - p.profilMailTid < dage("48t")) return intet("venter-profil");
    return valg("48t", "ygt-profil-24t", p.profilMailTid, { nytProfillink: true });
  }
  if (!harFaaet("velkomst")) {
    /* »Dit YOU GOT THIS-forløb er klar«: også til en eksisterende profil, der får adgang — uden at blive bedt om at oprette en ny */
    return valg("velkomst_ny", "velkomst", p.adgangTid, { link: fmLekLink(cfg.lektioner.length ? cfg.lektioner[0].id : "") });
  }

  /* ---- 2 · FAGLIGE PÅMINDELSER: én ad gangen, mindst 48 timer imellem ---- */
  if (p.afmeldt) return intet("afmeldt");
  const sidstFaglig = sendtLog.filter(function (r) { return FM_FAGLIGE.test(r.mail_id); }).map(function (r) { return r.tid; });
  const forTaet = sidstFaglig.length && nu - Math.max.apply(null, sidstFaglig) < FM_FAGLIG_AFSTAND;

  const L = cfg.lektioner, m0 = L.filter(function (l) { return l.modulNr === "1"; }), resten = L.filter(function (l) { return l.modulNr !== "1"; });
  if (!L.length || !m0.length) return intet("ingen-lektioner");
  const roert = function (l) { return !!(p.set[l.id] || p.vist[l.id]); };
  const aktiv = Math.max(p.aktivTid || 0, p.adgangTid || 0);
  const faglig = function (mail, mailId, haendelseTid, ekstra) { const v = valg(mail, mailId, haendelseTid, ekstra); return (v.mail && forTaet) ? intet("for-taet-paa-forrige") : v; };

  /* MAIL 4 · 0.1 er aldrig åbnet (en registreret åbning eller en færdig lektion tæller — ikke »nul færdige«) */
  if (!L.some(roert)) {
    if (p.adgangTid == null || nu - p.adgangTid < dage("7d")) return intet("venter-foerste-lektion");
    return faglig("7d", "ygt-start", p.adgangTid, { link: fmLekLink(m0[0].id), lektion: m0[0].titel });
  }
  /* TRAVLT (Ida 28/12 på stemmen: »Det er jo ikke tidsbegrænset, men så lad os gå med 5. Dage.«): kunden er gået i stå — har åbnet en lektion, er ikke færdig og har været væk i 5 dage.
     Én gang i alt (ygt-travlt). Aldrig til en, der er færdig, har afmeldt (stoppet ovenfor), venter på et låst modul, eller hvis pausen allerede har fået en påmindelse.
     Er travlt slukket, går flowet videre som før. Er den sendt i denne pause, kommer der ingen anden påmindelse, før kunden har været aktiv igen (én mail pr. pause). Spærre: TRAVLT5. */
  const tNaeste = (function () {
    const mg = L.filter(function (l) { return !p.set[l.id]; }); if (!mg.length) return null;
    const pb = L.filter(function (l) { return p.vist[l.id] && !p.set[l.id]; }).sort(function (a, b) { return p.vist[b.id] - p.vist[a.id]; })[0], n = pb || mg[0];
    return (!n.udgivet || fmModulAaben(n.modulNr, p, cfg, nu) == null || (!p.skemaFra && p.skemaTid == null && n.modulNr !== "1")) ? null : n;
  })();
  /* TRAVLTAKTIV (Chef 1/1): appens puls (app_puls.t, hvert 3. minut, mens kunden har appen åben) tæller som aktivitet — KUN for travlt.
     Pausen begynder ved det seneste af lektionsaktivitet og puls. De fire andre mails regner som før (aktiv uden puls). Spærre: TRAVLTUNDTAG. */
  const tAktiv = cfg.udenPuls ? aktiv : Math.max(aktiv, p.pulsTid || 0);   /* uden_puls: kun i prøvetilstanden, så forskellen kan måles */
  const tSendt = naar("ygt-travlt");
  if (tSendt != null && tSendt >= aktiv) return intet("travlt-sendt");
  if (tNaeste && tSendt == null && nu - tAktiv >= dage("travlt") && !sidstFaglig.some(function (t) { return t >= tAktiv; })) {
    /* UNDTAGET (Chef 1/1, Idas svar: nogle skal ikke have den): mail_tekster.travlt.undtag. Gælder kun travlt og kun den pause, kunden stod i, da
       undtagelsen blev skrevet. Bliver kunden aktiv igen bagefter, gælder den almindelige regel. Der skrives intet i mail_log. */
    if (fmUndtaget(p, cfg, tAktiv)) spor.undtaget = true;
    else { const v = faglig("travlt", "ygt-travlt", tAktiv, { link: fmLekLink(tNaeste.id), lektion: tNaeste.titel }); if (v.mail) return v; }
  }
  const m0Mangler = m0.filter(function (l) { return !p.set[l.id]; });
  const efterM0 = resten.some(roert);

  /* MAIL 5 · begyndt på modul 0, noget tilbage, 3 dage uden aktivitet */
  if (m0Mangler.length && !efterM0) {
    if (nu - aktiv < dage("modul0")) return intet("i-gang-modul-0");
    const n = m0Mangler[0];
    /* MAIL 2 (LÅST af Ida 26/12): afsnittet om de to reels i 0.4 står kun, når 0.4 ikke er gennemført. 0.4 findes på titlen »Resultat« i modul 0, ikke på pladsen; findes den ikke, udelades afsnittet. */
    const l04 = m0.find(function (l) { return /Resultat/.test(l.titel); });
    return faglig("modul0", "ygt-m0:" + n.id, aktiv, { link: fmLekLink(n.id), lektion: n.titel, mangler04: !!(l04 && !p.set[l04.id]) });
  }

  /* MAIL 6 · modul 0 gennemført, 1.1 åben og aldrig åbnet. De 48 timer regnes fra det seneste af: modul 0 færdigt · 1.1 blev tilgængelig */
  const l11 = resten[0];
  if (!m0Mangler.length && l11 && !efterM0) {
    const m0Faerdig = Math.max.apply(null, m0.map(function (l) { return p.set[l.id]; }));
    const modulTid = fmModulAaben(l11.modulNr, p, cfg, nu);
    const skemaTid = p.skemaFra ? 0 : p.skemaTid;                 /* startskemaet låser modul 1 og frem, til det er udfyldt */
    if (!l11.udgivet || modulTid == null || skemaTid == null) return intet("venter-paa-1-1");   /* aldrig en mail ind i låst indhold */
    const tilg = Math.max(m0Faerdig, modulTid, skemaTid);
    if (nu - tilg < dage("til11")) return intet("har-tid-til-1-1");
    return faglig("til11", "ygt-til-1-1", tilg, { link: fmLekLink(l11.id), lektion: l11.titel });
  }

  /* Hele forløbet gennemført: ingen mail. FAERDIGUD 26/12 (Ida: »slet mail 5 af 5«): »Hvad tager du med dig?« er fjernet; »Fortsæt, hvor du slap« sendes heller ikke. */
  const mangler = L.filter(function (l) { return !p.set[l.id]; });
  if (!mangler.length) return intet("forloebet-gennemfoert");

  /* MAIL 7 · i gang med 1.1 eller senere, en åben lektion at fortsætte med, 7 dage uden aktivitet */
  const paabegyndt = L.filter(function (l) { return p.vist[l.id] && !p.set[l.id]; }).sort(function (a, b) { return p.vist[b.id] - p.vist[a.id]; })[0];
  let her = paabegyndt || null;
  if (!her) {
    const n = mangler[0];                                         /* næste lektion efter det, der er færdigt */
    const laast = !n.udgivet || fmModulAaben(n.modulNr, p, cfg, nu) == null || (!p.skemaFra && p.skemaTid == null && n.modulNr !== "1");
    if (laast) return intet("afventer-naeste-modul");             /* en kunde, der venter på næste modul, får ingen mail om at fortsætte */
    her = n;
  }
  if (nu - aktiv < dage("fortsaet")) return intet("i-gang");
  const fId = "ygt-fortsaet:" + her.id, fTid = naar(fId);
  if (fTid == null) return faglig("fortsaet", fId, aktiv, { link: fmLekLink(her.id), lektion: her.titel });
  /* FASTUD 26/12: der kommer ingen opfølgning efter »Fortsæt, hvor du slap« (»Sidder du fast et sted?« er fjernet efter Idas ordre). Én mail pr. pause og sted. */
  return intet(aktiv > fTid ? "i-gang-igen" : "fortsaet-sendt");
}

/* RÅ RÆKKER → PERSONER. Én person = ét login på en YOU GOT THIS-kode (eller et YOU GOT THIS-køb, hvis login mangler adgang).
   raa = { nu, koder:[{kode,forloeb,aktiv}], defs:{KODE:kunde_def}, start:{KODE:iso}, brugere:[{id,email,created_at,last_sign_in_at,email_confirmed_at,
           banned_until, app:{kode,rolle}, meta:{navn,hilsen}}], raekker:[{kode,navn,skema,svar,created_at}], koeb:[{email,source,kommentar,created_at}],
           log:[{email,mail_id,status,created_at}], afmeldt:[email] } */
/* FORNAVN (Chef 1/1: en kunde skrev sit navn med store bogstaver, og mailen ville begynde »Hej KIM«). Kun hilsenen i mailen; navnet i basen røres ikke.
   Hele navnet med store bogstaver og mindst tre bogstaver: kun det første stort (KIM → Kim). Hver del af et bindestregsnavn for sig (ANNE-METTE → Anne-Mette).
   En del med kun små bogstaver får stort begyndelsesbogstav (kim → Kim). Blandede navne (McKenzie) står, som kunden skrev dem. Gælder alle forløbsmails. Spærre: FORNAVN. */
function fmFornavn(n) {
  n = String(n || ""); if (!n) return "";
  const b = n.replace(/[^\p{L}]/gu, "");
  const store = b.length >= 3 && b === b.toUpperCase() && b !== b.toLowerCase();
  return n.split("-").map(function (d) {
    if (!d) return d;
    if (store) d = d.toLowerCase();
    return d === d.toLowerCase() ? d.charAt(0).toUpperCase() + d.slice(1) : d;
  }).join("-");
}
function samlPersoner(raa) {
  const nu = raa.nu, STOR = function (x) { return String(x || "").trim().toUpperCase(); }, lille = function (x) { return String(x || "").trim().toLowerCase(); };
  const kodeInfo = {};
  (raa.koder || []).forEach(function (k) { kodeInfo[STOR(k.kode)] = k; });
  const erYgtKode = function (K) {
    const k = kodeInfo[K], d = (raa.defs || {})[K];
    return !!(k && k.aktiv !== false && /^(YOU GOT THIS|Gratis kursusadgang)/i.test(String(k.forloeb || "")) && d && d.type === "kursus" && !d.lukket);
  };
  const logPr = {}; (raa.log || []).forEach(function (r) { const e = lille(r.email); (logPr[e] = logPr[e] || []).push({ mail_id: String(r.mail_id || ""), status: r.status, tid: fmMs(r.created_at) }); });
  const afmeldt = {}; (raa.afmeldt || []).forEach(function (e) { afmeldt[lille(e)] = true; });
  const koebPr = {}, testKoder = {};
  (raa.koeb || []).forEach(function (c) {
    const e = lille(c.email), kk = (String(c.kommentar || "").match(/Kode:\s*([A-Z0-9ÆØÅ_-]{4,40})/i) || [])[1];
    if (String(c.source || "") === "Testlink") { if (kk) testKoder[STOR(kk)] = true; if (e) (koebPr[e] = koebPr[e] || []).push({ test: true, tid: fmMs(c.created_at) }); return; }
    if (e) (koebPr[e] = koebPr[e] || []).push({ test: false, tid: fmMs(c.created_at), kode: kk ? STOR(kk) : "" });
  });
  /* rækker pr. kode: skemaet (pr. kode), og pr. kode+navn: fremdriften */
  const skemaTid = {}, prNavn = {}, prMail = {};
  (raa.raekker || []).forEach(function (r) {
    const K = STOR(r.kode), t = fmMs(r.created_at), s = String(r.skema || "");
    if (s === "inden_start" || s === "inden_workshoppen") { if (skemaTid[K] == null || t < skemaTid[K]) skemaTid[K] = t; return; }
    if (s === "adgangskode_valgt") { const e = lille(r.navn), tt = fmMs(r.svar && r.svar.tid) || t; const n = K + "|" + e; if (prMail[n] == null || tt < prMail[n]) prMail[n] = tt; return; }
    const n = K + "|" + lille(r.navn), o = (prNavn[n] = prNavn[n] || { set: {}, vist: {}, aktiv: 0 });
    if (s.indexOf("lektion_set_") === 0) { const id = s.slice(12); if (!(r.svar && r.svar.set === false)) { if (o.set[id] == null || t < o.set[id]) o.set[id] = t; if (t > o.aktiv) o.aktiv = t; } return; }
    if (s === "lektion_sidst_vist" && r.svar && typeof r.svar === "object") { Object.keys(r.svar).forEach(function (id) { const tt = fmMs(r.svar[id]); if (tt) { if (!o.vist[id] || tt > o.vist[id]) o.vist[id] = tt; if (tt > o.aktiv) o.aktiv = tt; } }); return; }
    if (s === "lektion_visdage" && r.svar && typeof r.svar === "object") { Object.keys(r.svar).forEach(function (id) { const dg = Array.isArray(r.svar[id]) ? r.svar[id].filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); }).sort() : []; if (dg.length) { const tt = fmDagStartMs(dg[dg.length - 1]) + 12 * TIME; if (!o.vist[id]) o.vist[id] = tt; if (tt > o.aktiv && tt <= nu) o.aktiv = tt; } }); return; }
    if (s === "app_puls") { const tt = fmMs(r.svar && r.svar.t); if (tt && tt <= nu && tt > (o.puls || 0)) o.puls = tt; return; }   /* TRAVLTAKTIV: kun travlt bruger den */
    if (s === "app_brug" || s === "login") { if (t > o.aktiv) o.aktiv = t; }
  });

  const ud = [], setMedBruger = {};
  (raa.brugere || []).forEach(function (u) {
    const e = lille(u.email); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return;
    setMedBruger[e] = true;
    const app = u.app || {}, meta = u.meta || {}, K = STOR(app.kode), d = (raa.defs || {})[K] || null;
    const koeb = (koebPr[e] || []), ygtKoeb = koeb.filter(function (k) { return !k.test; });
    const erYgt = !!K && erYgtKode(K);
    if (!erYgt && !ygtKoeb.length) return;                        /* ikke en YOU GOT THIS-tilmelding */
    const log = logPr[e] || [];
    const pmail = log.filter(function (r) { return r.status === "sendt" && /^login:/.test(r.mail_id); }).map(function (r) { return r.tid; });
    const valgt = prMail[K + "|" + e];
    const harProfil = valgt != null || !!u.last_sign_in_at;
    const profilTid = valgt != null ? valgt : fmMs(u.last_sign_in_at);
    const defTid = d && d.__oprettet ? fmMs(d.__oprettet) : null;   /* kunde_def-rækkens created_at: hvornår koden fik sit kort */
    const fr = prNavn[K + "|" + lille(meta.navn)] || { set: {}, vist: {}, aktiv: 0 };
    const p = {
      email: e, id: u.id, kode: K, fornavn: fmFornavn(String(meta.hilsen || meta.navn || "").replace(/[^\p{L}\p{N}\s'-]/gu, "").trim().split(/\s+/)[0] || ""),
      admin: String(app.rolle || "") === "admin",
      spaerret: !!(u.banned_until && fmMs(u.banned_until) > nu),
      /* TEST: kun eksplicitte mærker — kundekortets test, testprofilen »Alt åbent«, et køb via testlinket. Aldrig rabatkoden. */
      test: !!((d && (d.test === true || d.alt_aabent === true)) || testKoder[K] || (koeb.length && koeb.every(function (k) { return k.test; }))),
      afmeldt: !!afmeldt[e],
      adgang: erYgt, adgangFejl: null, fejlTid: null,
      harProfil: harProfil,
      profilMailTid: pmail.length ? Math.min.apply(null, pmail) : null,
      adgangTid: harProfil ? Math.max(profilTid || 0, defTid || 0) || null : null,
      skemaFra: !!(d && d.skema === false && d.type !== "kursus"), skemaTid: skemaTid[K] != null ? skemaTid[K] : null,
      start: (raa.start || {})[K] || null,
      set: fr.set, vist: fr.vist, aktivTid: fr.aktiv || null, pulsTid: fr.puls || null, log: log,
    };
    /* ADGANGSFEJL: en bekræftet ordre og en profil, men ingen virkende adgang til forløbet */
    if (!erYgt && ygtKoeb.length && harProfil) {
      p.adgangFejl = !K ? "Profilen har ingen kode" : (!kodeInfo[K] ? "Koden findes ikke" : (kodeInfo[K].aktiv === false || (d && d.lukket) ? null : "Koden giver ikke adgang til YOU GOT THIS"));
      p.fejlTid = Math.max.apply(null, ygtKoeb.map(function (k) { return k.tid || 0; }));
      if (!p.adgangFejl) return;                                  /* koden er lukket med vilje (annulleret/refunderet): alt bortfalder */
    }
    if (!erYgt && !p.adgangFejl) return;
    ud.push(p);
  });
  return ud;
}
/* ===== REGLER-SLUT ===== */

/* Kladdernes standardtekster — de samme som MAILS_STD i index.html (Backstage › Mails). Idas egen rettelse i mail_tekster vinder altid. */
const MAIL_STD: Record<string, any> = {"48t":{"foto":"ingen","fod":"","fra":"Ida fra Energida","emne":"Mangler du at komme ind i YOU GOT THIS?","fliser":[{"et":"","tekst":"Hej {navn}\n\nDin plads i YOU GOT THIS står klar. Du skal bare lige oprette din profil, så er du inde.\n\nLinket i min første mail virker kun i 24 timer, så her får du et helt nyt.","knap":"Opret min profil","under":"Driller det? Svar bare på mailen her. Det er mig selv, der sidder i den anden ende, og jeg hjælper dig ind.\n\nKærlig hilsen\nIda"}],"forhaandstekst":"Her er et helt nyt link, så du kan oprette din profil."},"velkomst_ny":{"emne":"Dit YOU GOT THIS-forløb er klar","foto":"https://eikcvvppuphnananxcvp.supabase.co/storage/v1/object/public/mail-billeder/mail/mwp43n5u-dkd2fa.jpg","fod":"Gem gerne denne mail, så du altid kan finde den igen.","fra":"Ida fra Energida","forhaandstekst":"Her er din adgang, dit første skridt og hjælpen til at komme i gang.","fliser":[{"et":"","tekst":"Hej {navn}\n\nVelkommen til YOU GOT THIS. Jeg er virkelig glad for, at du er med.\n\nDu starter i modul 0. Det er introduktionen: fem lektioner, der får dig godt fra start.\n\nAlt det praktiske står længere nede. Begynd bare her 👇🏻","knap":"Start modul 0","knapLink":"https://b2b.energida.dk/#fane=12&lektion=1-1"},{"t":"billede","src":"https://eikcvvppuphnananxcvp.supabase.co/storage/v1/object/public/mail-billeder/mail/mwwnu249-2nitmq.jpg"},{"et":"","ks":{"lg":"kort"},"knap":"Gå til dit forløb","tekst":"Dit Content Studio hvor dit forløb er samlet er nu klar. Du kan altid finde det på [b2b.energida.dk](https://b2b.energida.dk/).\n\nLog ind med din e-mail og den adgangskode, du valgte. \nKan du ikke huske den? Tryk »Glemt adgangskode?« på login-siden.\n\n**Tip:** Gem b2b.energida.dk som favoritter eller bogmærke på din computer, så du let kan finde adgangen næste gang.","knapLink":"https://b2b.energida.dk/"},{"et":"Dit første skridt","tekst":"Start med Modul 0 og Modul 1 som nu er åbne.\nNæste lektion åbner når du har gennemført den forrige.\n\nModulerne åbner herfra med 7 dages interval, så du har tid til at reflektere og implementere ugens indhold.\n\nSæt tid af til ugens lektioner i din kalender og skab dig et rart rum hvor du har ro omkring dig.\n\n **Tip:** Brug høretelefoner til lektionerne for fuld fokus og udbytte."},{"t":"trin","et":"Få web-appen ned på din telefon","kol":[{"navn":"iPhone","trin":[{"ik":"net","tekst":"Kopiér b2b.energida.dk, og åbn den i Safari"},{"ik":"del","tekst":"Tryk på Del, og rul ned"},{"ik":"plus","tekst":"Vælg »Føj til hjemmeskærm«"}]},{"navn":"Android","trin":[{"ik":"net","tekst":"Kopiér b2b.energida.dk, og åbn den i Chrome"},{"ik":"prikker","tekst":"Tryk på menuen med de tre prikker"},{"ik":"plus","tekst":"Vælg »Føj til startskærm«"}]}],"tekst":"Så har du den altid ved hånden, og det får du brug for undervejs i forløbet."},{"et":"Du kan give 2 kollegaer adgang","kode":"{kollegakode}","efter":"**Lad os passe på hinanden**\n\nLigesom du gerne vil passe på din forretning, vil jeg også gerne passe på min. Derfor håber jeg, at du ikke deler dit login med andre ♥️","tekst":"I dit køb har du 3 adgange. Derfor kan du dele kollegakoden nedenfor med 2 kollegaer du vil give adgang til forløbet.\n\nDine kollegaer går ind på b2b.energida.dk, klikker på »Jeg har en kode« og opretter deres egen profil - præcis som dig.","harKode":true},{"s":{"fed":false},"et":"Hvem kan se dine svar?","ks":{"lg":"kort"},"knap":"Læs om personlig sparring","tekst":"**Dit indledende spørgeskema**\n\nDet kan jeg se, så jeg kender dit udgangspunkt og det, du ønsker at få ud af forløbet.\n\n**Del 1 · Energi -** Dine personlige svar er private.\n\n**Del 2 · Strategi -** Jeg kan se dine svar, i tilfælde af du ønsker personlig sparring, så jeg kan guide dig bedst mulig.\n\n**Del 3  · Resultat -** Jeg kan se dine svar, i tilfælde af du ønsker personlig sparring, så jeg kan guide dig bedst mulig.\n\nVed hver opgave står der, hvem der kan se dit svar: »Kun dig« eller »Ida kan se«. Så du aldrig er i tvivl.\n\nVi er alle forskellige og har forskellige måder at udvikle os på. Hvis du vil have mig ved din side undervejs, kan du læse mere om Personlig sparring her 👇🏻","knapLink":"https://energida.dk/succesfulddetaildrift/#personlig-sparring"},{"t":"hero"},{"et":"Bare kald mig IT-Ida","tekst":"Jeg har helt selv bygget Content Studio (lidt stolt😂). Derfor må du endelig sige til, hvis du savner noget, har en god idé, eller noget driller.\n\nSvar bare på denne mail - then I'm on it🫡\n\n**Rigtig god fornøjelse!**\n\nKærlig hilsen\nIda"}]},"7d":{"foto":"ingen","fod":"","fra":"Ida fra Energida","emne":"Hvad hvis det ikke er tid du mangler?","fliser":[{"et":"","tekst":"Hej {navn} 🌸\n\nDu har travlt. Butikken skal passes, kunderne skal have svar, og sociale medier ender nederst på listen.\n\nMåske ligger der billeder på din telefon, som aldrig blev lagt op. Måske poster du trofast, uden at det kan mærkes i kassen.\n\nMen hvad hvis det ikke er tid, du mangler? Det handler den første video om ✨\n\nKlik på knappen nedenfor, så kommer du direkte til videoen 👇🏻\n\nKærlig hilsen Ida ❤️","knap":"Se den første video","knapLink":"https://b2b.energida.dk/#fane=12&lektion=1-1"}],"forhaandstekst":"Du har travlt. Butikken skal passes, og sociale medier ender nederst på listen."},"modul0":{"foto":"ingen","fod":"","fra":"Ida fra Energida","emne":"Fortsæt, hvor du slap","fliser":[{"et":"","tekst":"Hej {navn} 🌸\n\nHvor er det dejligt, at du er i gang ✨\n\nDu er på vej mod en strategi til sociale medier, som vi bygger sammen ud fra dine egne svar. Så du aldrig mere skal bekymre dig om, hvad du skal poste.\n\nUndervejs får du redskaber, der viser dig, hvor din tid og energi forsvinder hen. Og til sidst får du din egen drejebog: hele strategien samlet, lige til at printe og bruge i hverdagen."},{"et":"Hvad venter på dig?","vis":"uden-0.4","tekst":"I modul 0 viser jeg dig to reels, der er klippet af præcis de samme optagelser. Den ene fik over 90.000 visninger, den anden under 1.000, og du får at vide hvorfor."},{"et":"","tekst":"Klik på knappen nedenfor, så fortsætter du lige dér, hvor du slap 👇🏻\n\nKærlig hilsen Ida ❤️","knap":"Fortsæt, hvor jeg slap"}],"forhaandstekst":"Her er det, du har i vente."},"til11":{"foto":"ingen","fod":"","fra":"Ida fra Energida","emne":"Modul 1 er nu klar til dig","fliser":[{"et":"","tekst":"Hej {navn} 🌸\n\nModul 0 er i hus, og modul 1 er nu klar til dig ✨"},{"et":"Det kan du glæde dig til i Modul 1","tekst":"I modul 1 handler det om dig. For det, du lægger op på sociale medier, skal ikke kun passe til forretningen. Det skal også passe til dig, så det bliver let at gå i gang med.\n\nDu finder ud af, hvad der gør netop dig glad. Og du får Shinebarometeret, et redskab, der viser dig, hvornår du har overskud, og hvornår du er ved at løbe tør for energi."},{"et":"","tekst":"Klik på knappen nedenfor, så kommer du direkte til modul 1 👇🏻\n\nKærlig hilsen Ida ❤️","knap":"Gå til modul 1","knapLink":"https://b2b.energida.dk/#fane=12&lektion=2-1"}],"forhaandstekst":"Det kan du glæde dig til."},"fortsaet":{"foto":"ingen","fod":"","fra":"Ida fra Energida","emne":"Her slap du i YOU GOT THIS","navnSort":true,"fliser":[{"et":"","tekst":"Hej {navn} 🌸\n\nDin næste lektion hedder »{lektion}«, og den ligger klar til dig ✨\n\nKlik på knappen nedenfor, så kommer du direkte til lektionen 👇🏻\n\nKærlig hilsen Ida ❤️","knap":"Fortsæt, hvor jeg slap"}],"forhaandstekst":"Din næste lektion står klar."},"travlt":{"foto":"ingen","fod":"","fra":"Ida fra Energida","emne":"Jeg ved godt, du har travlt.","fliser":[{"et":"","tekst":"Hej {navn}\n\nJeg ved godt, du har travlt. Måske var det lige præcis derfor, du startede på YOU GOT THIS.\n\nEr det svært at finde tid, så prøv at booke en tid til det i din kalender.\n\nDer er ingen, der har sagt, at du skal tage et helt modul ad gangen. Du kan tage det i lige præcis dit tempo.\n\nKærlig hilsen Ida","knap":"Fortsæt, hvor jeg slap","knapLink":"https://b2b.energida.dk/"}],"forhaandstekst":"Du kan tage det i lige præcis dit tempo."}};
/* ===== SD-SKABELON (Idas valg 26/12 »3«; tekster LÅST 26/12 mail 1–4) — ORDRET KOPI af supabase/functions/profil-mail/sd.js. Spærren SDFORLOEB holder de to ens. =====
   Bruges KUN til flowets fire faglige mails (7d, modul0, til11, fortsaet), så det sendte er Idas låste mail. Alle andre mails bruger mailsHtml som før. */
const SD_FORLOEB = ["7d", "modul0", "til11", "fortsaet", "travlt"];   /* »travlt« (LÅST af Ida 26/12): reglen (5 dage, Ida 28/12) står i vaelgMail; den sendes kun, når Ida har tændt den. */
const sdMailHtml = (function () {
// SUCCESFULD DETAILDRIFT · mailskabelonen (Idas valg 26/12: »3« om »Bud 2 i tre variationer« — 3 · Overskriften over kassen).
// SLUKKET: bruges kun, når SD_SKABELON i render.js er true (kræver Idas klik på det byggede og kundeporten).
// Idas ord undervejs, ordret: »Fjern succesfuld detaildrift by Energida hernede og samle resten på én linje.« (foden) ·
// »… ærgerligt, mit Energida-logo ikke er der … succesfuld detaildrift i samme farve … You Got This havde en rød farve, sådan at det træder i karakter.« ·
// »#EAF2F7 Kan du tilpasse den lyseblå farve i mailen med denne?« (kassen; kun mails).
// Hvid side og hvidt kort · »Succesfuld Detaildrift« i Didot-stakken, #1A1A1A, »BY ENERGIDA« under · 1 px #DEDEDE · overskriften på hvidt over kassen,
// hele »YOU GOT THIS« i rød #FC2404, opret og udelt · lyseblå kasse med skarpe hjørner, der kun rummer teksten og den røde firkantede knap med pil ·
// »Er der noget, der driller? …« på hvidt · Energidas hjertelogo (mail/logo.png) · foden på én linje. Ingen fotos: hero og billeder tegnes ikke.
// Samme flisemodel som husets mails, så forløbsmailene bærer skabelonen uden tekstændringer:
//   overskrift = m.overskrift · ellers første flises »et« · ellers et afsnit, der KUN er **fed** tekst (flyttes op) · ellers emnet.
//   kassen = tekst (+ efter) og under; knappen står sidst i kassen.
//   linjen under kassen = m.fod; tom fod og en knap i mailen giver husets standardlinje; ingen knap = ingen linje (teksten beder selv om svar).
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROED = '#FC2404', SORT = '#1A1A1A', STREG = '#DEDEDE', GRAA = '#686868', KASSE = '#EAF2F7';
// Didot findes kun på Mac og iPhone; Outlook og Gmail på Windows viser Georgia. Poppins indlæses kun i Apple Mail; ellers Arial.
const DIDOT = "font-family:'Energida Didot Regular',Didot,'Bodoni 72','Bodoni MT',Georgia,'Times New Roman',serif;";
const POPPINS = 'font-family:Poppins,Arial,Helvetica,sans-serif;';
const LOGO = 'https://b2b.energida.dk/mail/logo.png';
const DRILLER = 'Er der noget, der driller? Så svar på denne mail - jeg hjælper dig gerne.';
const FOD = 'Kontakt@energida.dk · +45 28 60 30 36 · Holstebrovej 80, 6950 Ringkøbing · CVR: 45114651';
const okLink = u => /^https:\/\/[^\s"<>]+$/.test(String(u || ''));
const fmt = x => esc(x)
  .replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)<>"]+)\)/g, `<a href="$2" style="color:${SORT};text-decoration:underline;">$1</a>`)
  .replace(/\*\*([^*\n]+)\*\*/g, '<b style="font-weight:600;">$1</b>')
  .replace(/(^|[\s(>])\*([^*\n]+)\*/g, '$1<i>$2</i>')
  .replace(/YOU GOT THIS/g, '<span style="white-space:nowrap;">YOU GOT THIS</span>');   // forløbsnavnet deles aldrig over to linjer, heller ikke i brødteksten (Ida 26/12)
const afsnit = t => String(t || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
// SKRIFTEN (LÅST af Ida 26/12, gælder alle mails i skabelonen): »du må gerne lave hej hejdi større« → hilsenen 22 px, Poppins 400 ·
// »kan du ikke gøre brødteksten mere let og lækker i teksten som min hjemmeside??« → brødtekst Poppins 300, 16 px, linjehøjde 1,8, 16 px mellem afsnit.
const P = `${POPPINS}font-size:16px;font-weight:300;line-height:1.8;color:${SORT};`;
const HEJ = `${POPPINS}font-size:22px;font-weight:400;line-height:1.3;color:${SORT};`;
// UNDEROVERSKRIFT (LÅST af Ida 26/12, mail 2: »flyt underoverskriften tættere på teksten under så man kan se det er 2 afsnit«): Poppins 18 px/400, 24 px luft over, 2 px under.
const UNDER = `${POPPINS}font-size:18px;font-weight:400;line-height:1.4;color:${SORT};`;
// EMOJI ALDRIG ALENE (Ida 26/12: »det er da en gang rod«, en ✨ stod alene på en linje): en emoji sidst i et afsnit bindes med hårde mellemrum til de to sidste ord,
// som i Idas låste mail 4 (»til&nbsp;dig&nbsp;✨«). Hilsenen og »Kærlig hilsen …« står som i de låste filer. Ingen ord ændres.
const EMOJI_SIDST = /(\S+) (\S+) ((?:\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\p{Extended_Pictographic}]*)+)$/u;
const bindEmoji = h => h.replace(EMOJI_SIDST, '$1&nbsp;$2&nbsp;$3');
function afsnitHtml(liste) {
  return liste.map((p, i) => {
    if (p && typeof p === 'object') return `<p style="margin:24px 0 2px;${UNDER}">${fmt(p.under)}</p>`;   // en flises overskrift = underoverskrift
    const sidst = i === liste.length - 1, mg = sidst ? 'margin:0;' : 'margin:0 0 16px;', l = p.split('\n');
    if (i === 0 && l.length === 1 && /^Hej\b/.test(p)) return `<p style="${mg}${HEJ}">${fmt(p)}</p>`;   // hilsenen øverst i kassen
    if (l.every(x => /^\s*[-•]\s+/.test(x))) return `<ul style="${mg}padding-left:20px;${P}">` + l.map(x => `<li style="margin:0 0 4px;">${fmt(x.replace(/^\s*[-•]\s+/, ''))}</li>`).join('') + '</ul>';
    const x = fmt(p).replace(/\n/g, '<br>');
    return `<p style="${mg}${P}">${/^Kærlig hilsen/.test(p) ? x : bindEmoji(x)}</p>`;
  }).join('');
}
// Forløbsnavnet står altid samlet, i én farve og opret (Ida 26/12: aldrig delt; hele navnet i rød er godt).
// Idas låste mail 4 (26/12 ca. 22.00) har navnet i overskriftens egen sorte farve, samlet med hårde mellemrum: m.navnSort = true.
const ovHtml = (t, sort) => esc(t).replace(/\n/g, '<br>').replace(/YOU GOT THIS/g, sort ? 'YOU&nbsp;GOT&nbsp;THIS' : `<span style="color:${ROED};font-style:normal;font-weight:400;white-space:nowrap;">YOU&nbsp;GOT&nbsp;THIS</span>`);

function sdMailHtml(m, o = {}) {
  m = m || {};
  const navn = String(o.navn ?? '').trim() || '{navn}';
  const sub = t => String(t || '').replace(/\{navn\}/g, navn).replace(/\{kollegakode\}/g, o.kollegakode || '{kollegakode}').replace(/\{lektion\}/g, o.lektion || '{lektion}');
  // ingen fotos i den nye identitet · »vis: 'uden-0.4'« (Idas lås 26/12, mail 2): flisen står kun, når kunden IKKE har gennemført lektion 0.4 (o.mangler04 === true)
  const fliser = (m.fliser || []).filter(f => f && f.t !== 'hero' && f.t !== 'billede' && !(f.vis === 'uden-0.4' && o.mangler04 !== true));
  let ov = String(m.overskrift || '').trim();
  const forste = fliser.find(f => !f.t);
  if (!ov && forste && String(forste.et || '').trim()) ov = String(forste.et).trim();
  let fjern = null;
  if (!ov && forste) { const a = afsnit(forste.tekst); const i = a.findIndex(p => /^\*\*[^*\n]+\*\*$/.test(p)); if (i >= 0 && i <= 1) { ov = a[i].slice(2, -2).trim(); fjern = a[i]; } }
  if (!ov) ov = String(m.emne || '').trim();
  // kassen: tekst (+ efter) og under fra hver tekstflise; knappen sidst
  let ind = [], knap = null;
  for (const f of fliser) {
    if (f.t === 'knap') { if (!knap && String(f.tekst || '').trim()) knap = { tekst: f.tekst, link: f.link }; continue; }
    if (f.t) continue;   // streg og andre særlige fliser hører ikke til i kassen
    if (f !== forste && String(f.et || '').trim()) ind.push({ under: String(f.et).trim() });
    ind = ind.concat(afsnit(f.tekst).filter(p => p !== fjern), afsnit(f.efter), afsnit(f.under));
    if (!knap && String(f.knap || '').trim()) knap = { tekst: f.knap, link: f.knapLink };
  }
  ind = ind.map(x => typeof x === 'string' ? sub(x) : { under: sub(x.under) });
  const link = okLink(o.knapUrl) ? o.knapUrl : (knap && okLink(knap.link) ? knap.link : 'https://b2b.energida.dk/');
  const fod = typeof m.fod === 'string' && m.fod.trim() ? m.fod.trim() : (knap ? DRILLER : '');
  const forh = String(m.forhaandstekst || '').trim();
  const rk = (p, x, al) => `<tr><td class="sd-ind"${al ? ' align="center" bgcolor="#FFFFFF"' : ''} style="padding:${p};${al ? 'background:#FFFFFF;' : ''}">${x}</td></tr>`;
  return '<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">'
    + '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap" rel="stylesheet">'
    + `<title>${esc(m.emne || '')}</title>`
    + '<style>body{margin:0;padding:0;background:#FFFFFF}@media (max-width:520px){.sd-ind{padding-left:24px!important;padding-right:24px!important}.sd-ov{font-size:34px!important}.sd-yder{padding:12px 0 24px!important}.sd-kasse{padding:36px 20px 28px!important}.sd-knap{width:100%!important}.sd-knap a{display:block!important;text-align:center!important;padding-left:12px!important;padding-right:12px!important}}</style></head>'
    + '<body bgcolor="#FFFFFF" style="margin:0;padding:0;background:#FFFFFF;">'
    + (forh ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#FFFFFF;">${esc(sub(forh))}${'&#8204;&nbsp;'.repeat(300)}</div>` : '')
    + '<table role="presentation" width="100%" bgcolor="#FFFFFF" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;"><tr><td class="sd-yder" bgcolor="#FFFFFF" align="center" style="padding:32px 16px 48px;background:#FFFFFF;">'
    + '<table class="sd-kort" role="presentation" width="600" bgcolor="#FFFFFF" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-collapse:separate;">'
    + rk('28px 48px 24px', `<div style="margin:0;${DIDOT}font-size:27px;font-weight:400;font-style:normal;line-height:1.1;letter-spacing:-0.02em;color:${SORT};">Succesfuld Detaildrift</div><div style="margin:7px 0 0;${POPPINS}font-size:11px;font-weight:500;line-height:1.4;letter-spacing:0.2em;text-transform:uppercase;color:${SORT};">BY ENERGIDA</div>`)
    + rk('0 48px', `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" bgcolor="${STREG}" style="height:1px;line-height:1px;font-size:0;background:${STREG};">&nbsp;</td></tr></table>`)
    + (ov ? rk('36px 48px 0', `<div class="sd-ov" role="heading" aria-level="1" style="margin:0;${DIDOT}font-size:40px;font-weight:400;line-height:1.04;letter-spacing:-0.035em;color:${SORT};">${ovHtml(sub(ov), m.navnSort === true)}</div>`) : '')
    + rk('28px 48px 0', `<table role="presentation" width="100%" bgcolor="${KASSE}" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:${KASSE};border-collapse:separate;border-radius:0;"><tr><td class="sd-kasse" bgcolor="${KASSE}" style="padding:36px 48px 40px;background:${KASSE};border-radius:0;">`
      + afsnitHtml(ind)
      + (knap ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="30" style="height:30px;line-height:30px;font-size:0;">&nbsp;</td></tr></table>'
        + `<table class="sd-knap" role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr><td bgcolor="${ROED}" align="center" style="background:${ROED};border-radius:0;"><a href="${esc(link)}" style="display:inline-block;padding:16px 28px;${POPPINS}font-size:15px;font-weight:400;line-height:1.45;letter-spacing:-0.02em;color:#FFFFFF;text-decoration:none;border-radius:0;">${esc(sub(knap.tekst))}&nbsp;&nbsp;&nbsp;<span style="font-size:19px;line-height:1;">&rarr;</span></a></td></tr></table>` : '')
      + '</td></tr></table>')
    + (fod ? rk('28px 48px 0', `<p style="margin:0;${POPPINS}font-size:14px;font-weight:300;line-height:1.6;color:${SORT};">${fmt(sub(fod))}</p>`) : '')
    + rk('36px 48px 0', `<img src="${esc(o.logo || LOGO)}" width="116" alt="energida" style="display:block;margin:0 auto;width:116px;height:auto;border:0;">`, true)
    + `<tr><td class="sd-ind" align="center" style="padding:16px 8px 32px;text-align:center;"><p style="margin:0;text-align:center;${POPPINS}font-size:11px;line-height:1.7;color:${GRAA};">${FOD}</p></td></tr>`
    + (o.afmeld ? `<tr><td class="sd-ind" align="center" style="padding:0 8px 28px;text-align:center;"><p style="margin:0;text-align:center;${POPPINS}font-size:11px;line-height:1.6;color:${GRAA};">Vil du ikke have flere mails? <a href="${o.afmeld === true ? '{afmeld}' : esc(o.afmeld)}" style="color:${GRAA};text-decoration:underline;">Afmeld her</a></p></td></tr>` : '')
    + '</table></td></tr></table></body></html>';
}

return sdMailHtml;
})();
/* ===== SD-SKABELON-SLUT ===== */
const MAKS_KALD = 40, MAKS_DOEGN = 280;
const SVAR_TIL = { email: "support@energida.dk", name: "Ida fra Energida" };   /* svar er en handling i mail 2, 7 og 8: support@ er et alias på Kontakt@ (målt 8/12), så svarene lander i Idas overvågede indbakke (Ida 8/12: »rette mailen i alle e-mailsene til support@energida.dk«) */

async function alle(db: any, byg: (fra: number, til: number) => any) {
  const ud: any[] = [];
  for (let fra = 0; fra < 200000; fra += 1000) { const { data, error } = await byg(fra, fra + 999); if (error) throw new Error(error.message); ud.push(...(data || [])); if (!data || data.length < 1000) break; }
  return ud;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return svar({ fejl: "Brug POST." }, 405);
  const noegleSR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const kaldt = String(req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const rolleSR = (function () { try { const d = JSON.parse(atob(kaldt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); return d && d.role === "service_role" && d.ref === "eikcvvppuphnananxcvp"; } catch (_e) { return false; } })();
  if (!ens(kaldt, noegleSR) && !rolleSR) return svar({ fejl: "Ingen adgang." }, 401);
  let krop: any = {}; try { krop = await req.json(); } catch (_e) { krop = {}; }
  const proev = !!(krop && krop.proev === true);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, noegleSR);
  const nu = Date.now();
  try {
    /* Idas mails: er NOGEN af flowets mails tændt? Ellers læses intet om kunderne. */
    const { data: mt } = await db.from("skema_svar").select("svar").eq("kode", "ENERGIDA").eq("navn", "Ida").eq("skema", "mail_tekster").limit(1);
    const gemt: any = mt && mt.length && mt[0].svar && typeof mt[0].svar === "object" ? mt[0].svar : {};
    const mails: Record<string, any> = {};
    for (const id of Object.keys(MAIL_STD)) { const g = gemt[id] || {}; mails[id] = { aktiv: g.aktiv === true, taendt: fmMs(g.taendt), dage: g.tid && g.tid.dage }; }
    /* »48t« EJES AF profil-mail (Idas spørgsmål 21/12: »48 timer uden adgangskode (funktionen profil-mail)«). Her er den altid slukket,
       så kunden aldrig får to profilpåmindelser, hvis Ida tænder »48t«. Den interne adgangsfejl fulgte »48t« og er derfor også slukket. */
    mails["48t"] = { aktiv: false, taendt: null, dage: mails["48t"] && mails["48t"].dage };
    mails.adgangsfejl = mails["48t"];
    /* »velkomst_ny« afløser den gamle velkomst, men kun sammen med ændringen i mail-send, som IKKE er lagt op (21/12). Indtil da altid slukket her,
       så kunden aldrig får to velkomster. */
    mails["velkomst_ny"] = { aktiv: false, taendt: null, dage: mails["velkomst_ny"] && mails["velkomst_ny"].dage };
    /* SOM TÆNDT (SDMAIL 28/12): kun i prøvetilstanden. { proev: true, som_taendt: [...] } regner, som om Ida tændte netop de mails i dette øjeblik
       (aktiv + taendt = nu, præcis det hendes klik skriver). Svaret er kun tal; intet sendes, intet gemmes. Viser, hvem en tænding ville ramme bagud: skal være 0. */
    /* SOM TÆNDT FRA (Chef 1/1): { proev: true, som_taendt: [...], som_taendt_fra: "2026-11-01" } regner, som om Ida havde tændt mailene på netop det tidspunkt.
       Så kan det præcise antal måles på serveren før tændingen. Kun i prøvetilstanden; tidspunktet skal ligge før nu. */
    const somFra = proev && krop.som_taendt_fra != null ? fmMs(krop.som_taendt_fra) : null;
    if (proev && krop.som_taendt_fra != null && (somFra == null || somFra > nu)) return svar({ fejl: "som_taendt_fra skal være et tidspunkt før nu." }, 400);
    if (proev && Array.isArray(krop.som_taendt)) for (const id of krop.som_taendt) if (SD_FORLOEB.indexOf(String(id)) > -1) mails[String(id)] = Object.assign({}, mails[String(id)], { aktiv: true, taendt: somFra != null ? somFra : nu });
    if (!proev && !Object.keys(mails).some((id) => mails[id].aktiv && mails[id].taendt)) return svar({ ok: true, sendt: 0, grund: "slukket" }, 200);
    if (!proev && (fmTimeDK(nu) < 8 || fmTimeDK(nu) >= 20)) return svar({ ok: true, sendt: 0, grund: "uden-for-dagen" }, 200);   /* kun mellem 08 og 20, dansk tid */

    const { data: koder, error: kF } = await db.from("virksomhedskoder").select("kode,forloeb,aktiv"); if (kF) throw new Error("koder");
    const ygtKoder = (koder || []).filter((k: any) => /^(YOU GOT THIS|Gratis kursusadgang)/i.test(String(k.forloeb || ""))).map((k: any) => String(k.kode || "").toUpperCase());
    const cfgR = ygtKoder.length ? await alle(db, (a, b) => db.from("skema_svar").select("kode,skema,svar,created_at").eq("navn", "config").in("skema", ["kunde_def", "ygt_start"]).in("kode", ygtKoder).range(a, b)) : [];
    const defs: Record<string, any> = {}, start: Record<string, string> = {};
    for (const r of cfgR) { const K = String(r.kode || "").toUpperCase(); if (r.skema === "kunde_def") defs[K] = Object.assign({}, r.svar || {}, { __oprettet: r.created_at }); else { const d = String((r.svar && r.svar.dato) || ""); if (/^\d{4}-\d{2}-\d{2}$/.test(d) && (!start[K] || d < start[K])) start[K] = d; } }
    const raekker = ygtKoder.length ? await alle(db, (a, b) => db.from("skema_svar").select("kode,navn,skema,svar,created_at").in("kode", ygtKoder).or("skema.in.(adgangskode_valgt,inden_start,inden_workshoppen,app_brug,app_puls,login,lektion_sidst_vist,lektion_visdage),skema.like.lektion_set_%").order("id").range(a, b)) : [];
    const koeb = await alle(db, (a, b) => db.from("contacts").select("email,source,kommentar,created_at").or("source.like.YOU GOT THIS%,source.eq.Testlink").order("created_at").range(a, b));
    const log = await alle(db, (a, b) => db.from("mail_log").select("email,mail_id,status,created_at").or("mail_id.like.ygt-%,mail_id.like.login:%,mail_id.eq.velkomst").order("created_at").range(a, b));
    const { data: afm } = await db.from("mail_afmeldt").select("email");
    const brugere: any[] = [];
    for (let side = 1; side <= 50; side++) { const { data, error } = await db.auth.admin.listUsers({ page: side, perPage: 200 }); if (error) throw new Error("logins"); const b = (data && data.users) || []; for (const u of b as any[]) brugere.push({ id: u.id, email: u.email, created_at: u.created_at, last_sign_in_at: u.last_sign_in_at, email_confirmed_at: u.email_confirmed_at, banned_until: u.banned_until, app: u.app_metadata || {}, meta: u.user_metadata || {} }); if (b.length < 200) break; }

    /* Forløbets lektioner i rækkefølge. Værktøjskassen (modul 11) er opslagsværk og tæller ikke som forløb. »Udgivet« = lektionen har sin video. */
    const { data: pl } = await db.from("produkt_lektioner").select("lektion_id,sortering").eq("produkt_id", "yougotthis").order("sortering");
    const { data: lk } = await db.from("lektioner").select("id,titel,skjult,video_link");
    const lekPr: Record<string, any> = {}; (lk || []).forEach((l: any) => { lekPr[l.id] = l; });
    const lektioner = (pl || []).map((x: any) => lekPr[x.lektion_id]).filter((l: any) => l && !l.skjult && fmModulNr(l.id) !== "11" && YGT_DAG_STD[fmModulNr(l.id)] != null)
      .map((l: any) => ({ id: l.id, modulNr: fmModulNr(l.id), titel: String(l.titel || ""), udgivet: !!String(l.video_link || "").trim() }));
    const gT: any = gemt.travlt && typeof gemt.travlt === "object" ? gemt.travlt : {};
    const cfg: any = { lektioner, dag: {}, dato: {}, efter: {}, mails, alleTaendt: proev && krop.alle === true, udenIndfasning: proev && krop.alle === true,
      travltUndtag: Array.isArray(gT.undtag) ? gT.undtag.slice(0, 2000) : [], travltUndtagTid: fmMs(gT.undtag_tid) };
    /* SOM UNDTAGET (kun prøvetilstanden): { som_undtag: [bruger-id] } regner med netop de undtagelser, gemt i dette øjeblik. Svaret er stadig kun tal. */
    if (proev && krop.uden_puls === true) cfg.udenPuls = true;   /* UDEN PULS (kun prøve): regner travlt som før pulsen, så det kan måles, hvor mange pulsen tager fra */
    if (proev && Array.isArray(krop.som_undtag)) { cfg.travltUndtag = krop.som_undtag.slice(0, 2000).map((x: any) => String(x || "")); cfg.travltUndtagTid = nu; }
    try { const { data: dg } = await db.from("lektion_oevelser").select("spm").eq("lektion_id", "ygt:dage").limit(1); const o: any = dg && dg.length ? dg[0].spm : null;
      if (o && typeof o === "object") { for (const k of Object.keys(o)) { const n = parseInt(o[k], 10); if (YGT_DAG_STD[k] > 0 && !isNaN(n) && n >= 0 && n <= 400) cfg.dag[k] = n; }
        if (o.dato && typeof o.dato === "object") for (const k of Object.keys(o.dato)) { if (/^\d{4}-\d{2}-\d{2}$/.test(String(o.dato[k] || ""))) cfg.dato[k] = String(o.dato[k]); }
        if (o.efter && typeof o.efter === "object") for (const k of Object.keys(o.efter)) { if (o.efter[k] === true) cfg.efter[k] = true; } } } catch (_e) { /* standarden gælder */ }

    const personer = samlPersoner({ nu, koder, defs, start, brugere, raekker, koeb, log, afmeldt: (afm || []).map((x: any) => x.email) });
    const tal: Record<string, number> = {}, grunde: Record<string, number> = {}, ud: any[] = [];
    let undtaget = 0;
    for (const p of personer) { const v = vaelgMail(p, nu, cfg); if (v.undtagetTravlt || v.grund === "undtaget") undtaget++; if (v.mail) { tal[v.mail] = (tal[v.mail] || 0) + 1; ud.push({ p, v }); } else grunde[v.grund] = (grunde[v.grund] || 0) + 1; }
    if (proev) return svar({ ok: true, proev: true, personer: personer.length, ville_faa: tal, intet: grunde, travlt_undtaget: undtaget }, 200);   /* kun tal — aldrig navne eller adresser */
    if (!ud.length) return svar({ ok: true, sendt: 0 }, 200);

    const { count } = await db.from("mail_log").select("id", { count: "exact", head: true }).eq("status", "sendt").gte("created_at", new Date(nu - DOEGN).toISOString());
    const plads = Math.max(0, Math.min(MAKS_KALD, MAKS_DOEGN - (count || 0)));
    const brevo = Deno.env.get("BREVO_API_KEY"); if (!brevo) return svar({ fejl: "ikke-klar" }, 503);
    ud.sort((a, b) => (a.v.mail === "adgangsfejl" || a.v.mail === "48t" || a.v.mail === "velkomst_ny" ? 0 : 1) - (b.v.mail === "adgangsfejl" || b.v.mail === "48t" || b.v.mail === "velkomst_ny" ? 0 : 1));   /* adgangsmails først */
    let sendt = 0, fejl = 0, venter = 0;
    for (const { p, v } of ud) {
      if (sendt + fejl >= plads) { venter++; continue; }
      const intern = v.mail === "adgangsfejl", til = intern ? "kontakt@energida.dk" : p.email;
      const mailId = intern ? "ygt-adgangsfejl:" + p.id : v.mailId;
      const g = gemt[v.mail] || {}, std = MAIL_STD[v.mail] || {};
      const m: any = { emne: String(g.emne || "").trim() || std.emne, foto: g.foto || std.foto || "", fliser: Array.isArray(g.fliser) && g.fliser.length ? g.fliser : std.fliser, fod: typeof g.fod === "string" ? g.fod : std.fod, forhaandstekst: typeof g.forhaandstekst === "string" ? g.forhaandstekst : (std.forhaandstekst || "") };
      let emne = intern ? "Adgangsfejl · " + p.email : m.emne, html = "";
      if (intern) {
        const e = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as any)[c]);
        html = '<div style="background:#F8F8F8;padding:24px 16px;font-family:Poppins,Arial,sans-serif;color:#1A1A1A;"><div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DEDEDE;border-radius:16px;padding:28px;"><p style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#686868;margin:0 0 6px;">Adgangsfejl · YOU GOT THIS</p><p style="font-size:18px;margin:0 0 14px;">' + e(p.email) + '</p><p style="font-size:14px;line-height:1.6;margin:0 0 18px;">Kunden har en bekræftet ordre og en profil, men kan ikke komme ind i forløbet: ' + e(v.fejl) + '. Kunden har ikke fået en mail om det.</p><a href="https://admin.energida.dk/" style="display:inline-block;background:#FC2404;color:#FFFFFF;text-decoration:none;font-size:14px;line-height:48px;height:48px;padding:0 26px;border-radius:999px;">Åbn Backstage</a></div></div>';
      } else {
        let link = v.link || LINK_FORSIDE;
        if (v.nytProfillink) {
          /* NYT, GYLDIGT PROFILLINK (mail 2): kun til en bruger, der ALDRIG har valgt adgangskode. Der sættes intet kodeord (§6). Fejler det, sendes mailen ikke. */
          const { data: lnk, error: lF } = await db.auth.admin.generateLink({ type: "invite", email: p.email, options: { redirectTo: "https://b2b.energida.dk" } });
          const th = String(lnk?.properties?.hashed_token || "");
          if (lF || !th) { fejl++; try { await db.from("mail_log").insert({ email: til, mail_id: mailId, emne, status: "fejl", fejl: "Kunne ikke lave et nyt profillink" }); } catch (_e) { /* loggen må ikke vælte kørslen */ } continue; }
          link = "https://b2b.energida.dk/#opret=" + encodeURIComponent(th) + "&m=" + encodeURIComponent(p.email);
        }
        /* en naturlig hilsen uden fornavn: »Hej« i stedet for »Hej {navn}« */
        const fl = (m.fliser || []).filter((f: any) => !(f && f.harKode && !p.kode) && !(f && f.vis === "uden-0.4" && v.mangler04 !== true)).map((f: any) => {   /* »uden-0.4«: kun når 0.4 mangler (mail 2) */
          const x = Object.assign({}, f);
          for (const n of ["tekst", "efter", "forslag"]) if (typeof x[n] === "string" && !p.fornavn) x[n] = x[n].replace(/(Hej|Kære)[ \t]+\{navn\}/g, "$1");
          return x;
        });
        const mx = Object.assign({}, m, { fliser: fl });
        if (SD_FORLOEB.indexOf(v.mail) > -1) {
          /* Idas låste mail i SD-skabelonen. Uden fornavn er »Hej {navn}« allerede blevet til »Hej« ovenfor; et {navn} andre steder falder bort. */
          html = sdMailHtml(Object.assign({}, mx, { navnSort: (g.navnSort === true || std.navnSort === true) }), { navn: p.fornavn || "", knapUrl: link, lektion: v.lektion || "din næste lektion", mangler04: v.mangler04 === true });   /* SDNAVN 28/12: mail 4 har »YOU GOT THIS« i overskriftens sorte farve (Idas lås); v5 tabte det, fordi m kun bærer fem felter */
          if (!p.fornavn) html = html.replace(/\{navn\}/g, "");
        } else html = mailsHtml(mx, { navn: p.fornavn || " ", kollegakode: p.kode, knapUrl: link, lektion: v.lektion || "din næste lektion" });
        html = v.nytProfillink ? html : maerk(html, mailId.split(":")[0]);   /* profillinket bærer en engangsnøgle i #-delen og mærkes ikke */
      }
      /* pladsen tages FØRST: det unikke indeks (mail_id + adresse) afviser nr. 2 — dublerede kørsler giver aldrig to mails */
      const krav = await db.from("mail_log").insert({ email: til, mail_id: mailId, emne, status: "sendt" }).select("id");
      if (krav.error || !krav.data || !krav.data.length) continue;
      const rid = krav.data[0].id;
      let ok = false, besked: string | null = null, bid: string | null = null;
      try {
        const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ sender: { name: intern ? "Energida Backstage" : (String(g.fra || std.fra || "Energida").replace(/[\r\n<>"]/g, "").slice(0, 60) || "Energida"), email: "Kontakt@energida.dk" }, replyTo: SVAR_TIL, to: [{ email: til }], subject: emne, htmlContent: html, tags: ["forloeb", String(v.mail).slice(0, 40)] }) });
        let j: any = null; try { j = await r.json(); } catch (_e) { j = null; }
        ok = r.ok; bid = j && j.messageId ? String(j.messageId) : null; if (!r.ok) besked = "Brevo " + r.status + (j && j.message ? ": " + String(j.message).slice(0, 200) : "");
      } catch (e) { besked = String(e).slice(0, 200); }
      if (ok) { sendt++; await db.from("mail_log").update({ brevo_id: bid }).eq("id", rid); }
      else { fejl++; await db.from("mail_log").update({ status: "fejl", fejl: besked }).eq("id", rid); }
    }
    return svar({ ok: true, sendt, fejl, venter }, 200);
  } catch (e) { return svar({ fejl: "Kørslen fejlede: " + String(e && (e as any).message || e).slice(0, 120) }, 500); }
});
