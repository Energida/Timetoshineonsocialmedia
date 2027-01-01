// SDFORLOEB (Mails-tråden 28/12, Le Chefs ordre »Gør SDMAIL klar til at gå ud i dag«): forloeb-mail sender flowets fire faglige mails
// (7d, modul0, til11, fortsaet) i Idas skabelon og med hendes LÅSTE tekster fra 26/12. Ingen Chrome, intet net.
// 1 · skabelonen i forloeb-mail er en ordret kopi af supabase/functions/profil-mail/sd.js
// 2 · de fire mails giver præcis det HTML, der blev målt byte for byte mod Idas låste filer (LAAST-af-Ida-2612-mail1..4) — sha256 herunder
// 3 · afsenderen bruger skabelonen netop til de fire, og alle andre mails bruger mailsHtml som før
// 4 · »som_taendt« virker kun i prøvetilstanden (proev), så et kald aldrig kan tænde en mail
// 5 · mail 2: reels-afsnittet falder bort, når 0.4 er gennemført
// 7 · travlt (LÅST 26/12) vælges ét sted, gennem faglig() — kun når Ida har tændt den (reglen: TRAVLT5)
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
const ROD = process.argv[2] || ".";
const fejl = []; let tjek = 0; const ok = (b, t) => { tjek++; if (!b) fejl.push(t); };
const fm = fs.readFileSync(path.join(ROD, "supabase/functions/forloeb-mail/index.ts"), "utf8");
const sdJs = fs.readFileSync(path.join(ROD, "supabase/functions/profil-mail/sd.js"), "utf8");
const a = fm.indexOf("/* ===== SD-SKABELON"), b = fm.indexOf("/* ===== SD-SKABELON-SLUT ===== */");
ok(a > -1 && b > a, "1 · forloeb-mail har ingen SD-skabelon");
const blok = a > -1 && b > a ? fm.slice(a, b) : "";
ok(blok.includes(sdJs.replace("export function sdMailHtml", "function sdMailHtml")), "1 · skabelonen i forloeb-mail er ikke en ordret kopi af profil-mail/sd.js");
let sd = null; try { sd = new Function(blok + "\nreturn sdMailHtml;")(); } catch (e) { fejl.push("1 · skabelonen kan ikke indlæses: " + e.message); }
let STD = {};
try { const i = fm.indexOf("const MAIL_STD"), j = fm.indexOf("{", i); let d = 0, k = j; for (; k < fm.length; k++) { if (fm[k] == "{") d++; if (fm[k] == "}") { d--; if (!d) break; } } STD = JSON.parse(fm.slice(j, k + 1)); } catch (e) { fejl.push("2 · MAIL_STD kan ikke læses"); }
const LAAST = {
  "7d": ["Hvad hvis det ikke er tid du mangler?", "", "65449eefac86ad2e68eb3cb103e0ea14c726185d477b0731a134bbd3928886cc"],
  modul0: ["Fortsæt, hvor du slap", "", "aa82ac09c5d5378a7751f559c74d890e21d918cbab9d0c4b0a8532efe8036d35"],
  til11: ["Modul 1 er nu klar til dig", "", "4713296f78a07ad7feea3e0bb8e4ddd43d61795da5c42458b885dce62c29bc08"],
  fortsaet: ["Her slap du i YOU GOT THIS", "Hvem er du?", "e45a74f83581c1d9805516bfb330378b7485c9eb0c449f372c3eace4863ef76e"],
  travlt: ["Jeg ved godt, du har travlt.", "", "2e21b1697cfc4fea6803708125ecfbc14a2460ec1a2e5c38a8c099ee30860e04"],   // LÅST 26/12; målt mod travlt-udkast-2612.html: tekst, opbygning og links ens, stil = Idas senere låse
};
for (const id of Object.keys(LAAST)) {
  const [emne, lek, sha] = LAAST[id];
  ok(STD[id] && STD[id].emne === emne, "2 · " + id + " har ikke Idas låste emne »" + emne + "«");
  if (sd && STD[id]) { const h = sd(STD[id], { navn: "Heidi", knapUrl: "https://b2b.energida.dk/", lektion: lek, mangler04: true });
    ok(crypto.createHash("sha256").update(h).digest("hex") === sha, "2 · " + id + " er ikke længere byte for byte Idas låste mail"); }
}
ok(/const SD_FORLOEB = \["7d", "modul0", "til11", "fortsaet", "travlt"\];/.test(fm), "3 · SD_FORLOEB er ikke præcis de fire faglige mails og travlt");
// 7 · TRAVLT: reglen (5 dage, Ida 28/12 »så lad os gå med 5. Dage.«) vælger travlt ét sted og kun gennem faglig(), så den kun sendes, når Ida har tændt den. Selve reglen holdes af TRAVLT5.
ok((fm.match(/(faglig|valg)\("travlt"/g) || []).length === 1 && /faglig\("travlt", "ygt-travlt", tAktiv,/.test(fm), "7 · travlt vælges ikke præcis ét sted gennem faglig()");
ok(/if \(SD_FORLOEB\.indexOf\(v\.mail\) > -1\) \{\s*\/\*[^]*?\*\/\s*html = sdMailHtml\((?:mx|Object\.assign\(\{\}, mx, \{ navnSort: [^\n]*?\}\)), \{[^}]*mangler04: v\.mangler04 === true \}\);/.test(fm), "3 · afsenderen sender ikke de fire i skabelonen");
ok(/\} else html = mailsHtml\(mx, /.test(fm), "3 · de andre mails bruger ikke længere mailsHtml");
const st = fm.match(/^.*som_taendt.*$/gm) || [];
ok(st.length > 0 && st.filter(l => !/^\s*(\/\*|\*|\/\/)/.test(l) && !/^\s+\(aktiv/.test(l)).every(l => /\bproev && [^\n]*krop\.som_taendt/.test(l)), "4 · som_taendt kan bruges uden for prøvetilstanden");   // TRAVLTUNDTAG 1/1: også som_taendt_fra, altid bag »proev &&«
if (sd && STD.modul0) { const med = sd(STD.modul0, { navn: "Heidi", mangler04: true }), uden = sd(STD.modul0, { navn: "Heidi", mangler04: false });
  ok(/reels/i.test(med) && !/reels/i.test(uden), "5 · mail 2's reels-afsnit følger ikke 0.4"); }
// 6 · SDNAVN (28/12): afsenderens EGNE linjer (m bygges som i udsendelsen, så skabelonkaldet) giver Idas låste mail — v5 tabte navnSort i mail 4
try {
  const mLinje = (fm.match(/const m: any = (\{ emne: String\(g\.emne[^\n]*\});/) || [])[1];
  const kald = (fm.match(/html = (sdMailHtml\([^\n]*?\}\));/) || [])[1];
  ok(!!mLinje && !!kald, "6 · udsendelsens linjer for m og skabelonkaldet findes ikke");
  if (mLinje && kald && sd) for (const id of Object.keys(LAAST)) {
    const [, lek, sha] = LAAST[id];
    const byg = new Function("sdMailHtml", "g", "std", "p", "v", "link", "const m = " + mLinje + "; const mx = Object.assign({}, m, { fliser: m.fliser }); return " + kald + ";");
    const h = byg(sd, {}, STD[id], { fornavn: "Heidi" }, { lektion: lek, mangler04: true }, "https://b2b.energida.dk/");
    ok(crypto.createHash("sha256").update(h).digest("hex") === sha, "6 · " + id + " sendes ikke som Idas låste mail (afsenderens egne linjer)");
  }
} catch (e) { fejl.push("6 · udsendelsen kunne ikke efterlignes: " + e.message); }
fejl.forEach(f => console.log("SELE SDFORLOEB FEJL: " + f));
console.log(fejl.length ? "SELE SDFORLOEB FEJL: " + fejl.length + " fund af " + tjek + " tjek" : "SELE SDFORLOEB OK: " + tjek + " tjek");
process.exit(fejl.length ? 1 : 0);
