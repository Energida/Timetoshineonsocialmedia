// FORNAVN (Mails-tråden 1/1, Chefs ordre: en kunde skrev sit navn med store bogstaver, og mailen ville begynde »Hej KIM«).
// forloeb-mails regler køres som de står (REGLER-START … REGLER-SLUT) gennem samlPersoner, uden database, uden net og uden afsendelse.
// 1 · hele navnet med store bogstaver (mindst tre): kun det første stort — KIM → Kim
// 2 · bindestregsnavne del for del — ANNE-METTE → Anne-Mette
// 3 · små bogstaver får stort begyndelsesbogstav — kim → Kim; blandede (McKenzie) og korte forkortelser (AL) står, som kunden skrev dem
import fs from "node:fs"; import path from "node:path";
const ROD = process.argv[2] || ".";
const fejl = []; let tjek = 0; const ok = (b, t) => { tjek++; if (!b) fejl.push(t); };
const fm = fs.readFileSync(path.join(ROD, "supabase/functions/forloeb-mail/index.ts"), "utf8");
const a = fm.indexOf("/* ===== REGLER-START"), b = fm.indexOf("/* ===== REGLER-SLUT ===== */");
let R = null; try { R = new Function(fm.slice(a, b) + "\nreturn { samlPersoner };")(); } catch (e) { fejl.push("0 · reglerne kan ikke indlæses: " + e.message); }
const D = 864e5, NU = Date.parse("2027-01-01T11:00:00Z");
const hilsen = (navn, hilsen) => {
  const raa = { nu: NU, koder: [{ kode: "YGT1", forloeb: "YOU GOT THIS", aktiv: true }], defs: { YGT1: { type: "kursus", __oprettet: new Date(NU - 40 * D).toISOString() } }, start: {},
    brugere: [{ id: "00000000-0000-0000-0000-00000000aaaa", email: "x@eksempel.dk", last_sign_in_at: new Date(NU - 40 * D).toISOString(), app: { kode: "YGT1" }, meta: Object.assign({ navn: navn }, hilsen != null ? { hilsen: hilsen } : {}) }],
    raekker: [], koeb: [], log: [], afmeldt: [] };
  const meta = raa.brugere[0].meta, foer = JSON.stringify(meta);
  const p = (R.samlPersoner(raa)[0] || {});
  return { fornavn: p.fornavn, urort: JSON.stringify(meta) === foer };
};
if (R) {
  const t = [["KIM HANSEN", null, "Kim", "1 · KIM"], ["ANNE-METTE JENSEN", null, "Anne-Mette", "2 · ANNE-METTE"], ["kim hansen", null, "Kim", "3 · kim"],
             ["anne-mette", null, "Anne-Mette", "3 · anne-mette"], ["McKenzie Lund", null, "McKenzie", "3 · McKenzie (blandet) står urørt"], ["AL Nielsen", null, "AL", "3 · AL (to bogstaver) står urørt"],
             ["Mette Holm", null, "Mette", "3 · Mette står urørt"], ["Kim Hansen", "SØREN", "Søren", "1 · hilsenen SØREN (går foran navnet)"], ["", null, "", "3 · intet navn giver ingen hilsen"]];
  for (const [navn, h, vent, tekst] of t) { const r = hilsen(navn, h); ok(r.fornavn === vent, tekst + ": blev »" + r.fornavn + "«, skal være »" + vent + "«"); ok(r.urort, tekst + ": kundens navn i data blev ændret"); }
}
ok(/fornavn: fmFornavn\(/.test(fm), "0 · samlPersoner sender ikke fornavnet gennem fmFornavn");
if (fejl.length) { console.log("SELE FORNAVN FEJL: " + fejl.length + " fund af " + tjek + " tjek"); fejl.forEach(x => console.log("  " + x)); process.exit(1); }
console.log("SELE FORNAVN OK: " + tjek + " tjek — KIM → Kim, ANNE-METTE → Anne-Mette, kim → Kim; blandede og korte navne urørt; kundens navn i data urørt");
