// YGTLINJE (Mails-tråden 28/12, Chefs ordre, REN FEJL set ved 390: velkomstmailens overskrift stod »Velkommen til dit YOU / GOT THIS forløb.«).
// Idas regel 26/12: forløbsnavnet YOU GOT THIS står altid på én linje og deles aldrig. Ingen Chrome, intet net, intet sendes.
// 1 · afsenderen af velkomstmailen (mail-send) holder hvert synligt
//     »YOU GOT THIS« samlet i <span style="white-space:nowrap;"> — i flisens overskrift, brødtekst, overskriftsblok, knap, kolonne og trin
// 2 · intet ændres inde i et tag (links, alt, stil), og navnet pakkes aldrig to gange
// 3 · appens fire kopier af mailsHtml (forhåndsvisningen i Backstage) går gennem den samme mailsEtNavn, så det, Ida ser, er det, kunden får
// Linjebruddet er målt i Chrome ved 320, 360, 390 og 600 med Idas gemte tekster (~/Energida-byg-logs/ygtlinje/maal.py).
import fs from "node:fs"; import path from "node:path";
const ROD = process.argv[2] || ".";
const fejl = []; let tjek = 0; const ok = (b, t) => { tjek++; if (!b) fejl.push(t); };
// Kun mail-send er med nu (målt i mail_log 28/12: af kundemails med navnet går kun velkomsten ud; login har det ikke). modul-mail, profil-mail og forloeb-mails
// gamle skabelon er slukkede; de tilføjes her, når de tændes, så repo og server stadig er ens (stripe-koeb, modul-mail, forloeb-mail, profil-mail er urørte).
const AFS = ["supabase/functions/mail-send/index.ts"];
const SPAN = '<span style="white-space:nowrap;">YOU GOT THIS</span>';
const M = { emne: "Dit YOU GOT THIS forløb er klar", forhaandstekst: "Velkommen til YOU GOT THIS", fliser: [
  { t: "hero" },
  { et: "Velkommen til dit YOU GOT THIS forløb.", tekst: "Hej {navn}\n\nDu er nu en del af YOU GOT THIS.", knap: "Start YOU GOT THIS", efter: "Kærlig hilsen fra YOU GOT THIS" },
  { t: "overskrift", tekst: "Dit YOU GOT THIS forløb" },
  { t: "knap", tekst: "Åbn YOU GOT THIS", link: "https://b2b.energida.dk/" },
  { t: "trin", kol: [{ navn: "YOU GOT THIS i dag", trin: [{ ik: "plus", tekst: "Se YOU GOT THIS" }] }] },
] };
const synlige = h => (h.match(/YOU GOT THIS(?![^<>]*>)/g) || []).length;
for (const f of AFS) {
  const s = fs.readFileSync(path.join(ROD, f), "utf8");
  const a = s.search(/^function esc\(/m), b0 = s.search(/^(export )?function mailsHtml(Raa)?\(m, o\) \{\n/m);
  let b = -1; if (b0 > -1) { const r = /\n\}\n/g; r.lastIndex = b0; const x = r.exec(s); b = x ? x.index + 3 : -1; }
  const efter = b > -1 ? s.slice(b) : "";
  let blok = a > -1 && b > a ? s.slice(a, b) : "";
  // indpakningen og hjælperen står lige efter den rå skabelon
  const w = /^\/\* YGTLINJE[^\n]*\n(function mailsEtNavn[^\n]*\n)(export )?function mailsHtml\(m, o\) \{ return mailsEtNavn\(mailsHtmlRaa\(m, o\)\); \}\n/m.exec(efter);
  if (w) blok += w[0];
  else if (/^function mailsHtmlRaa\(/m.test(blok)) { blok += "function mailsHtml(m, o) { return mailsHtmlRaa(m, o); }\n"; ok(false, "1 · " + f + ": mailsHtml går ikke gennem mailsEtNavn lige efter skabelonen"); }
  blok = blok.replace(/^export /gm, "").replace(/\((s|c)\s*:\s*(any|string)\)/g, "($1)").replace(/\s+as\s+any\b/g, "").replace(/\(s\s+\)/g, "(s)").replace(/\(c\s+\)/g, "(c)");
  let mh = null; try { mh = new Function(blok + "\nreturn mailsHtml;")(); } catch (e) { fejl.push("0 · " + f + ": skabelonen kan ikke indlæses: " + e.message.slice(0, 80)); continue; }
  const h = mh(M, { navn: "Mette", kollegakode: "YGT-PROEVE", knapUrl: "https://b2b.energida.dk/" });
  const n = synlige(h), p = h.split(SPAN).length - 1;
  ok(n >= 7, "1 · " + f + ": prøvemailen viser kun " + n + " gange YOU GOT THIS (forventet mindst 7)");
  ok(n === p, "1 · " + f + ": " + (n - p) + " af " + n + " synlige »YOU GOT THIS« kan deles over to linjer (ingen nowrap)");
  const iTag = h.match(/<[^<>]*<span[^\n]{0,60}/);
  if (iTag) console.log("  (i tag) " + iTag[0].slice(0, 120));
  ok(!iTag && !h.includes('nowrap;">' + SPAN), "2 · " + f + ": navnet er pakket inde i et tag eller to gange");
}
const app = fs.readFileSync(path.join(ROD, "index.html"), "utf8");
const kopier = (app.match(/^function mailsHtml\(m, o\) \{/gm) || []).length, indp = (app.match(/^function mailsHtml\(m, o\) \{ return mailsEtNavn\(mailsHtmlRaa\(m, o\)\); \}$/gm) || []).length;
ok(kopier >= 1 && kopier === indp, "3 · appen: " + (kopier - indp) + " af " + kopier + " kopier af mailsHtml går ikke gennem mailsEtNavn");
ok((app.match(/^function mailsHtmlRaa\(m, o\) \{/gm) || []).length === kopier, "3 · appen: antallet af rå skabeloner passer ikke med indpakningerne");
const hj = (app.match(/^function mailsEtNavn\(h\) \{[^\n]*$/gm) || []);
ok(hj.length >= 1 && new Set(hj).size === 1 && hj[0].includes(SPAN.replace(/"/g, "\"")), "3 · appen: mailsEtNavn mangler eller er ikke ens");
if (fejl.length) { console.log("SELE YGTLINJE FEJL: " + fejl.length + " fund af " + tjek + " tjek"); fejl.forEach(x => console.log("  " + x)); process.exit(1); }
console.log("SELE YGTLINJE OK: " + tjek + " tjek — YOU GOT THIS står samlet i velkomstmailen (mail-send) og i appens forhåndsvisning");
