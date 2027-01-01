// TRAVLT5 (Mails-tråden 28/12, Chefs ordre efter Idas ord på stemmen: »Det er jo ikke tidsbegrænset, men så lad os gå med 5. Dage.«).
// forloeb-mails regler køres som de står (REGLER-START … REGLER-SLUT), uden database, uden net og uden afsendelse.
// 1 · en kunde, der har åbnet en lektion, ikke er færdig og har været væk i 5 dage, får »Jeg ved godt, du har travlt.« — efter 4 dage ikke
// 2 · aldrig til en, der er færdig, har afmeldt, allerede har fået den, aldrig har åbnet en lektion (det er 7d-mailen), venter på et låst modul, eller er test/admin
// 3 · én mail pr. pause: har pausen fået en anden påmindelse, kommer travlt ikke; er travlt sendt, kommer der ingen anden påmindelse, før kunden har været aktiv igen
// 4 · slukket travlt ændrer intet i flowet (modul 0- og fortsæt-mailene kommer som før), og tændingen gælder kun pauser efter tændingen (indfasning)
// 5 · travlt-mailens tekst antyder ingen tidsgrænse (YOU GOT THIS er ikke tidsbegrænset, Ida 28/12)
import fs from "node:fs"; import path from "node:path";
const ROD = process.argv[2] || ".";
const fejl = []; let tjek = 0; const ok = (b, t) => { tjek++; if (!b) fejl.push(t); };
const fm = fs.readFileSync(path.join(ROD, "supabase/functions/forloeb-mail/index.ts"), "utf8");
const a = fm.indexOf("/* ===== REGLER-START"), b = fm.indexOf("/* ===== REGLER-SLUT ===== */");
let R = null; try { R = new Function(fm.slice(a, b) + "\nreturn { vaelgMail, FM_DAGE };")(); } catch (e) { fejl.push("0 · reglerne kan ikke indlæses: " + e.message); }
const D = 864e5, NU = Date.parse("2026-12-30T11:15:00Z");
const L = [{ id: "1-a", modulNr: "1", titel: "Velkommen", udgivet: true }, { id: "1-b", modulNr: "1", titel: "Resultat", udgivet: true },
           { id: "2-a", modulNr: "2", titel: "Hvem er du?", udgivet: true }, { id: "3-a", modulNr: "3", titel: "Modul 2", udgivet: true }];
const cfg = (taendt, fra) => ({ lektioner: L, dag: {}, dato: {}, efter: {}, mails: Object.fromEntries(taendt.map(id => [id, { aktiv: true, taendt: fra == null ? 1 : fra }])) });
const kunde = (o) => Object.assign({ email: "x@eksempel.dk", fornavn: "Mette", adgang: true, harProfil: true, adgangTid: NU - 40 * D, start: "2026-11-20", skemaTid: NU - 39 * D,
  set: {}, vist: {}, aktivTid: 0, log: [{ mail_id: "velkomst", tid: NU - 40 * D, status: "sendt" }] }, o);
const v = (p, c) => R ? R.vaelgMail(p, NU, c) : { mail: null, grund: "ingen regler" };
const væk = (dage, ekstra) => kunde(Object.assign({ vist: { "1-a": NU - dage * D }, aktivTid: NU - dage * D }, ekstra || {}));
if (R) {
  ok(R.FM_DAGE.travlt === 5, "1 · FM_DAGE.travlt er ikke 5");
  const T = cfg(["travlt"]);
  ok(v(væk(5), T).mail === "travlt" && v(væk(5), T).mailId === "ygt-travlt", "1 · 5 dage væk giver ikke travlt: " + v(væk(5), T).grund);
  ok(v(væk(9), T).mail === "travlt", "1 · 9 dage væk giver ikke travlt");
  ok(v(væk(4.9), T).mail === null, "1 · 4,9 dage væk giver alligevel en mail");
  ok(v(væk(6), T).link === "https://b2b.energida.dk/#fane=12&lektion=1-a", "1 · linket peger ikke på lektionen, kunden slap");
  const alle = { "1-a": NU - 50 * D, "1-b": NU - 49 * D, "2-a": NU - 48 * D, "3-a": NU - 47 * D };
  ok(v(kunde({ set: alle, vist: alle, aktivTid: NU - 47 * D }), T).mail === null, "2 · en færdig kunde får travlt");
  ok(v(væk(6, { afmeldt: true }), T).mail === null, "2 · en afmeldt kunde får travlt");
  const fået = væk(6, { log: [{ mail_id: "velkomst", tid: NU - 40 * D, status: "sendt" }, { mail_id: "ygt-travlt", tid: NU - 20 * D, status: "sendt" }] });
  ok(v(fået, T).mail === null, "2 · en kunde, der allerede har fået travlt, får den igen");
  ok(v(kunde({}), T).mail === null, "2 · en kunde, der aldrig har åbnet en lektion, får travlt");
  ok(v(kunde({}), cfg(["travlt", "7d"])).mail === "7d", "2 · den, der aldrig har åbnet en lektion, får ikke længere 7d-mailen");
  const m0 = { "1-a": NU - 9 * D, "1-b": NU - 8 * D };
  ok(v(kunde({ set: m0, vist: m0, aktivTid: NU - 8 * D, skemaTid: null }), T).mail === null, "2 · en kunde, der venter på et låst modul (startskemaet), får travlt");
  const nyStart = kunde({ adgangTid: NU - 6 * D, start: "2026-12-24", log: [{ mail_id: "velkomst", tid: NU - 6 * D, status: "sendt" }], set: { "1-a": NU - 5.9 * D, "1-b": NU - 5.8 * D, "2-a": NU - 5.7 * D }, vist: { "1-a": NU - 5.9 * D, "1-b": NU - 5.8 * D, "2-a": NU - 5.7 * D }, aktivTid: NU - 5.7 * D });   // modul 3 åbner 31/12
  ok(v(nyStart, T).mail === null, "2 · en kunde, der venter på næste modul (åbner dag 7), får travlt: " + v(nyStart, T).grund);
  ok(v(væk(6, { test: true }), T).mail === null && v(væk(6, { admin: true }), T).mail === null, "2 · en test- eller adminprofil får travlt");
  const m0Sendt = væk(6, { log: [{ mail_id: "velkomst", tid: NU - 40 * D, status: "sendt" }, { mail_id: "ygt-m0:1-a", tid: NU - 3 * D, status: "sendt" }] });
  ok(v(m0Sendt, cfg(["travlt", "modul0"])).mail === null, "3 · pausen havde fået modul 0-mailen, men travlt kommer alligevel");
  const tSendt = (dage) => kunde({ vist: { "2-a": NU - dage * D }, set: { "1-a": NU - 60 * D, "1-b": NU - 59 * D }, aktivTid: NU - dage * D, log: [{ mail_id: "velkomst", tid: NU - 40 * D, status: "sendt" }, { mail_id: "ygt-travlt", tid: NU - (dage - 5) * D, status: "sendt" }] });
  ok(v(tSendt(9), cfg(["travlt", "fortsaet"])).mail === null, "3 · efter travlt i samme pause kommer fortsæt-mailen alligevel");
  const igen = tSendt(9); igen.log[1].tid = NU - 20 * D; igen.aktivTid = NU - 8 * D; igen.vist["2-a"] = NU - 8 * D;
  ok(v(igen, cfg(["travlt", "fortsaet"])).mail === "fortsaet", "3 · aktiv igen efter travlt, 8 dage væk: fortsæt-mailen kommer ikke: " + v(igen, cfg(["travlt", "fortsaet"])).grund);
  ok(v(væk(4), cfg(["modul0"])).mail === "modul0", "4 · med travlt slukket kommer modul 0-mailen ikke som før");
  const f8 = kunde({ vist: { "2-a": NU - 8 * D }, set: { "1-a": NU - 60 * D, "1-b": NU - 59 * D }, aktivTid: NU - 8 * D });
  ok(v(f8, cfg(["fortsaet"])).mail === "fortsaet", "4 · med travlt slukket kommer fortsæt-mailen ikke som før");
  ok(v(væk(6), cfg([])).mail === null && v(væk(6), cfg([])).grund === "slukket", "4 · alt slukket, men der vælges alligevel noget");
  ok(v(væk(6), cfg(["travlt"], NU - D)).mail === null, "4 · en pause, der begyndte før tændingen, får travlt (ingen indfasning)");
}
const i = fm.indexOf('"travlt":{'), t = i > -1 ? fm.slice(i, fm.indexOf('"forhaandstekst"', i) + 80) : "";
ok(t.length > 100, "5 · travlt-mailens tekst findes ikke");
ok(!/udløb|tidsbegræns|deadline|frist|sidste chance|skynd|tiden løber|lukker|forsvinder|nå at|inden /i.test(t), "5 · travlt-mailen antyder en tidsgrænse");
if (fejl.length) { console.log("SELE TRAVLT5 FEJL: " + fejl.length + " fund af " + tjek + " tjek"); fejl.forEach(x => console.log("  " + x)); process.exit(1); }
console.log("SELE TRAVLT5 OK: " + tjek + " tjek — travlt efter 5 dage, én gang, aldrig til færdige, afmeldte eller dem, der har fået den; én mail pr. pause");
