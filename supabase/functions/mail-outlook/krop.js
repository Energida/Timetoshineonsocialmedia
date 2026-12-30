// MAIL-OUTLOOK · krop.js — bygger mailen, så modtageren ikke kan se, at den ikke er skrevet i Outlook (Ida 19/12 via Le Chef, ordret:
// »kunden må på ingen måde kunne se det ikke er en outlook mail og signaturen skal være ens«). Ren funktion uden netværk: bruges af index.ts og af prøven (prøve-krop.mjs).
//
// - Brødtekst som Outlook skriver den: én <div> pr. linje i Aptos 12 pt, tom linje = <div><br></div>.
// - Links: teksten er præcis den, Ida skrev. Hos ALLE modtagere går href over Energidas eget domæne (b2b.energida.dk/l/k/…), aldrig over supabase.co (Ida 21/12 via Le Chef: »Klik hos alle kunder«).
// - Pixel: 1×1 fra b2b.energida.dk/l/o/… — KUN hos modtagere med flueben i »Må spores« (contacts.spor_ok).
// - Afmelding: ingen linje i nogen mail (Ida 21/12: »intet sted skal man kunne se, at den er sendt ud til flere, eller den er automatisk«). Svarer kunden »stop«, afmelder Ida med ét tryk i Backstage.
// - Signaturen sættes på 1:1 fra Idas egen (signatur.html med cid:-billeder), aldrig skrevet om.
export const EGET = "https://b2b.energida.dk";
export const FONT = "direction:ltr; font-family:Aptos,Arial,Helvetica,sans-serif; font-size:12pt; color:rgb(0,0,0)";   /* ordret fra Idas mail 17/12 */
/* Idas signatur 1:1 fra hendes mail 17/12 (id="ms-outlook-mobile-signature"). Connectoren havde fjernet <img>; de fem billeder står som cid:, og Ida lægger dem ind
   én gang i Mails via Outlook › Signatur (tabellen mail_signatur). Billedmålene (120 / 14 / logo højst 192 bredt) er cellernes mål i hendes HTML. */
export const SIGNATUR_CID = ["foto", "ikon-telefon", "ikon-mail", "ikon-web", "logo"];
export const SIGNATUR = "<div id=\"ms-outlook-mobile-signature\"><p style=\"direction:ltr; text-align:left; text-indent:0px; line-height:20px; text-transform:none; margin:0px\">De bedste hilsner</p><table style=\"text-align:left; color:rgb(0,0,0); box-sizing:border-box; border-collapse:collapse; border-spacing:0px\"><tbody><tr><td style=\"text-align:left; padding-top:18px; padding-right:20px; vertical-align:top; width:120px\"><img src=\"cid:foto\" width=\"120\" alt=\"\" style=\"display:block; width:120px; height:auto; border:0\"></td><td style=\"text-align:left; padding-top:18px; vertical-align:top\"><table style=\"text-align:left; box-sizing:border-box; border-collapse:collapse; border-spacing:0px\"><tbody><tr><td style=\"text-align:left; line-height:24px; color:rgb(26,26,26); width:192.328125px; height:24px\"><div style=\"text-align:left; line-height:24px; font-family:Arial,Helvetica,sans-serif; font-size:20px\"><b>Ida Trankjær Jessen</b></div></td></tr><tr><td style=\"text-align:left; line-height:18px; padding-top:3px; color:rgb(111,107,102); width:192.328125px; height:39px\"><div style=\"text-align:left; line-height:18px; font-family:Arial,Helvetica,sans-serif; font-size:13px\">Kreativ formidler<br />Health- og Adfærdscoach</div></td></tr><tr><td style=\"text-align:left; padding-top:12px\"><table style=\"text-align:left; box-sizing:border-box; border-collapse:collapse; border-spacing:0px\"><tbody><tr><td style=\"text-align:left; padding-right:8px; vertical-align:middle; width:14px\"><img src=\"cid:ikon-telefon\" width=\"14\" height=\"14\" alt=\"\" style=\"display:block; width:14px; height:14px; border:0\"></td><td style=\"text-align:left; line-height:19px; vertical-align:middle; color:rgb(26,26,26)\"><div style=\"text-align:left; line-height:19px; font-family:Arial,Helvetica,sans-serif; font-size:13px; color:rgb(26,26,26)\"><a href=\"tel:+4528603036\" style=\"color:rgb(26,26,26); text-decoration:none\">+45 28 60 30 36</a></div></td></tr><tr><td style=\"text-align:left; padding-right:8px; vertical-align:middle; width:14px\"><img src=\"cid:ikon-mail\" width=\"14\" height=\"14\" alt=\"\" style=\"display:block; width:14px; height:14px; border:0\"></td><td style=\"text-align:left; line-height:19px; vertical-align:middle; color:rgb(26,26,26)\"><div style=\"text-align:left; line-height:19px; font-family:Arial,Helvetica,sans-serif; font-size:13px; color:rgb(26,26,26)\"><a href=\"mailto:kontakt@energida.dk\" style=\"color:rgb(26,26,26); text-decoration:none\">kontakt@energida.dk</a></div></td></tr><tr><td style=\"text-align:left; padding-right:8px; vertical-align:middle; width:14px\"><img src=\"cid:ikon-web\" width=\"14\" height=\"14\" alt=\"\" style=\"display:block; width:14px; height:14px; border:0\"></td><td style=\"text-align:left; line-height:19px; vertical-align:middle; color:rgb(26,26,26)\"><div style=\"text-align:left; line-height:19px; font-family:Arial,Helvetica,sans-serif; font-size:13px; color:rgb(26,26,26)\"><a href=\"https://energida.dk/\" style=\"color:rgb(26,26,26); text-decoration:none\">energida.dk</a></div></td></tr></tbody></table></td></tr><tr><td style=\"text-align:left; padding-top:12px\"></td></tr><tr><td style=\"text-align:left; background-color:rgb(255,255,255); padding-top:14px\"><div style=\"direction:ltr; text-align:left; font-family:Arial,Helvetica,sans-serif; font-size:14px; color:rgb(0,0,0)\"><a href=\"https://energida.dk/\" style=\"text-decoration:none\"><img src=\"cid:logo\" alt=\"Energida\" style=\"display:block; max-width:192px; height:auto; border:0\"></a></div></td></tr></tbody></table></td></tr></tbody></table><div style=\"direction:ltr; text-align:left; text-indent:0px; line-height:20px; text-transform:none; margin:0px; font-family:Arial,Helvetica,sans-serif; font-size:14px; color:rgb(26,26,26)\"><br /></div></div>";
export const STOP_SAETNING = "Vil du ikke have flere mails fra mig, så svar bare »stop«.";
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* {fornavn} (og det gamle {navn}) flettes; mangler fornavnet, forsvinder ordet og mellemrummet foran: »Hej {fornavn},« → »Hej,«. Samme regel som mailOutFlet i index.html. */
export function flet(t, n) { n = String(n || "").trim(); return String(t || "").replace(/( ?)\{(fornavn|navn)\}/g, (_m, mel) => (n ? mel + n : "")); }
/* MAILLINK (Ida 30/12 via Chef: »hvad gør jeg for at kunne tracke på aktiviteten i de mails jeg sender ud? hvis jeg fx gerne vil sende en mail på www.succesfulddetaildrift.dk/intro«):
   et link er 1) http(s)://… eller 2) www.… eller 3) en ren adresse på vores egne domæner (succesfulddetaildrift.dk, energida.dk og deres underdomæner) med eller uden sti.
   Aldrig en del af en mailadresse eller af et andet ord (intet @, bogstav, punktum, skråstreg eller bindestreg lige foran). Punktum, komma m.m. sidst hører ikke med.
   Linkene findes i den RÅ tekst (Chef 30/12, MÅLT: på esc'et tekst blev "…" til &quot; i adressen); hvert stykke esc'es bagefter. Et link stopper ved mellemrum, " < > og danske/typografiske anførselstegn. */
export const LINK_RE = /https?:\/\/[^\s<>"»«“”„]+|(?<![@\w.\/-])(?:www\.[a-z0-9-]+(?:\.[a-z0-9-]+)+|(?:[a-z0-9-]+\.)*(?:succesfulddetaildrift|energida)\.dk)(?![\w@-])(?:[\/?#][^\s<>"»«“”„]*)?/gi;
export function sporLink(sid, t, i) { return EGET + "/l/k/" + sid + "/" + t + "/" + i; }
export function sporPixel(sid, t) { return EGET + "/l/o/" + sid + "/" + t + ".gif"; }

/* o: { tekst, navn, gruppe (bool), signatur (Idas HTML), spor: null | { sid, t, pixel (bool) } }  →  { html, links } */
export function bygMail(o) {
  const links = [];
  const linje = (l) => {
    if (!l.trim()) return '<div style="' + FONT + '"><br /></div>';
    let i = 0;   /* klik pr. link: links[i] gemmes på modtagerens række; mail-spor skriver { i, at } i mail_spor.klik */
    let ind = "", fra = 0;
    for (const m of l.matchAll(LINK_RE)) {
      const rigtig = m[0].replace(/[.,;:!?')]+$/, ""), slut = m.index + rigtig.length;   /* punktum, komma, apostrof og slutparentes sidst hører ikke med */
      if (!rigtig || /^https?:\/\/$/i.test(rigtig)) continue;
      let href = /^https?:\/\//i.test(rigtig) ? rigtig : "https://" + rigtig;   /* MAILLINK: »www.…« og vores egne domæner uden https bliver et https-link; teksten står, som Ida skrev den */
      if (o.spor && /^https:\/\//.test(href)) { links.push(href); href = sporLink(o.spor.sid, o.spor.t, links.length - 1); }
      i++; ind += esc(l.slice(fra, m.index)) + '<a href="' + esc(href) + '">' + esc(rigtig) + '</a>'; fra = slut;
    }
    ind += esc(l.slice(fra));
    return '<div style="' + FONT + '">' + ind + '</div>';
  };
  const tekst = flet(String(o.tekst || "").replace(/\r\n?/g, "\n"), o.navn);
  let krop = tekst.split("\n").map(linje).join("\n");
  /* Ida 21/12: »intet sted skal man kunne se, at den er sendt ud til flere, eller den er automatisk« — derfor ingen stop-sætning, heller ikke i gruppemails (o.gruppe ignoreres). */
  krop += "\n" + linje("") + "\n" + String(o.signatur == null ? SIGNATUR : o.signatur);
  if (o.spor && o.spor.pixel === true) krop += '\n<img src="' + esc(sporPixel(o.spor.sid, o.spor.t)) + '" width="1" height="1" alt="" style="width:1px;height:1px;border:0">';
  const html = '<html><head>\n<meta http-equiv="Content-Type" content="text/html; charset=utf-8">\n</head>\n<body>\n' + krop.replace(/\n/g, "") + '\n</body>\n</html>';
  return { html, links };
}

/* MAILLINK (Chef 30/12): hvilken mail i samtalen er modtagerens svar? Ren funktion, så prøven kan måle den uden Graph.
   l = Graph-beskeder { from, receivedDateTime, internetMessageId, parentFolderId, subject }; o = { email, beskedId, sendtAt, sendtMappe }. Giver den tidligste rigtige, ellers null. */
export const AUTOSVAR_RE = /^\s*(automatisk svar|automatic reply|autosvar|auto[- ]?reply|out of office|fraværende|ikke til stede)\b/i;
export function erSvar(l, o) {
  const mail = String(o.email || "").trim().toLowerCase(), efter = Date.parse(o.sendtAt || ""), id = String(o.beskedId || "");
  return (Array.isArray(l) ? l : []).filter((m) => {
    if (String(m?.from?.emailAddress?.address || "").trim().toLowerCase() !== mail) return false;
    if (id && String(m.internetMessageId || "") === id) return false;   /* den sendte mail selv, også kopien i Indbakken, når Ida skriver til sig selv */
    if (o.sendtMappe && String(m.parentFolderId || "") === o.sendtMappe) return false;
    const t = Date.parse(m.receivedDateTime || ""); if (!Number.isFinite(t) || !Number.isFinite(efter) || t <= efter) return false;
    return !AUTOSVAR_RE.test(String(m.subject || ""));
  }).sort((a, b) => Date.parse(a.receivedDateTime) - Date.parse(b.receivedDateTime))[0] || null;
}

/* D1 (Chef 30/12): kun et https-link på Outlooks egne domæner sendes videre til appen; alt andet bliver "". */
export const OUTLOOK_VAERTER = ["outlook.office.com", "outlook.office365.com", "outlook.live.com"];
export function outlookLink(u) {
  try { const x = new URL(String(u || "")); return x.protocol === "https:" && !x.username && !x.password && OUTLOOK_VAERTER.includes(x.hostname.toLowerCase()) ? x.href : ""; } catch (_e) { return ""; }
}

/* Alle værter i href/src, så prøven kan se, at der ingen fremmede domæner er */
export function vaerter(html) {
  const ud = new Set(); String(html).replace(/(?:href|src)="([^"]+)"/g, (_m, u) => { const m = /^https?:\/\/([^/?#]+)/i.exec(u); if (m) ud.add(m[1].toLowerCase()); else if (/^cid:/i.test(u)) ud.add("cid"); return ""; });
  return Array.from(ud);
}
