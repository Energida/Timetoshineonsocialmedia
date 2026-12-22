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
export function sporLink(sid, t, i) { return EGET + "/l/k/" + sid + "/" + t + "/" + i; }
export function sporPixel(sid, t) { return EGET + "/l/o/" + sid + "/" + t + ".gif"; }

/* o: { tekst, navn, gruppe (bool), signatur (Idas HTML), spor: null | { sid, t, pixel (bool) } }  →  { html, links } */
export function bygMail(o) {
  const links = [];
  const linje = (l) => {
    if (!l.trim()) return '<div style="' + FONT + '"><br /></div>';
    let i = 0;   /* klik pr. link: links[i] gemmes på modtagerens række; mail-spor skriver { i, at } i mail_spor.klik */
    const ind = esc(l).replace(/https?:\/\/[^\s<]+/g, (u) => {
      const rigtig = u.replace(/&amp;/g, "&").replace(/[.,;:!?)»]+$/, ""), hale = u.slice(esc(rigtig).length);
      let href = rigtig;
      if (o.spor && /^https:\/\//.test(rigtig)) { links.push(rigtig); href = sporLink(o.spor.sid, o.spor.t, links.length - 1); }
      i++; return '<a href="' + esc(href) + '">' + esc(rigtig) + '</a>' + hale;
    });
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

/* Alle værter i href/src, så prøven kan se, at der ingen fremmede domæner er */
export function vaerter(html) {
  const ud = new Set(); String(html).replace(/(?:href|src)="([^"]+)"/g, (_m, u) => { const m = /^https?:\/\/([^/?#]+)/i.exec(u); if (m) ud.add(m[1].toLowerCase()); else if (/^cid:/i.test(u)) ud.add("cid"); return ""; });
  return Array.from(ud);
}
