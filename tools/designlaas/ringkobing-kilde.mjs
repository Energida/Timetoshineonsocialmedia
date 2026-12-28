// RINGKOBING (Chef 28/12 på Idas ord: »en ny neutral en, der hedder Ringkøbing med O, sådan at den også virker fremadrettet på samme måde som den anden«).
// stripe-koeb mærker et YOU GOT THIS-køb med rabatkoden RINGKOBING som »Ringkøbing Handelsforening«, præcis som RINGKOBING2026, og intet andet i tabellen er ændret.
// Ingen Chrome, intet net, intet køb. Kører tabellen og opslagslinjen fra kilden.
import fs from "node:fs"; import path from "node:path";
const ROD = process.argv[2] || ".";
const fejl = []; let tjek = 0; const ok = (b, t) => { tjek++; if (!b) fejl.push(t); };
const src = fs.readFileSync(path.join(ROD, "supabase/functions/stripe-koeb/index.ts"), "utf8");
const tm = src.match(/const KODE_FORENING: Record<string, string> = (\{[^}\n]*\});/);
const lm = src.match(/const forening = (\(erYGT && KODE_FORENING\[String\(rabatInfo\.kode \|\| ""\)\.trim\(\)\.toUpperCase\(\)\]\) \|\| String\(md\.forening \?\? ""\)\.trim\(\));/);
ok(!!tm, "1 · KODE_FORENING findes ikke i stripe-koeb"); ok(!!lm, "1 · opslagslinjen for foreningen er ændret");
if (tm && lm) {
  const T = JSON.parse(tm[1]);
  ok(JSON.stringify(Object.keys(T).sort()) === JSON.stringify(["JEGERIDASVEN", "JEGERVIGTIGFORIDA", "RINGKOBING", "RINGKOBING2026"]), "2 · tabellen har ikke præcis de fire koder (" + Object.keys(T).join(",") + ")");
  ok(T.RINGKOBING2026 === "Ringkøbing Handelsforening" && T.JEGERVIGTIGFORIDA === "Gamle kunder" && T.JEGERIDASVEN === "Ven", "2 · en af de gamle koder er ændret");
  const forening = (kode, erYGT, mdF) => new Function("KODE_FORENING", "rabatInfo", "erYGT", "md", "return " + lm[1] + ";")(T, { kode }, erYGT, { forening: mdF });
  ok(forening("RINGKOBING", true, "Gamle kunder") === "Ringkøbing Handelsforening", "3 · et YOU GOT THIS-køb med RINGKOBING mærkes ikke Ringkøbing Handelsforening");
  ok(forening(" ringkobing ", true, "") === "Ringkøbing Handelsforening", "3 · koden med små bogstaver og mellemrum mærkes ikke");
  ok(forening("RINGKOBING2026", true, "Gamle kunder") === "Ringkøbing Handelsforening", "3 · RINGKOBING2026 mærkes ikke længere");
  ok(forening("RINGKOBING", false, "") === "", "3 · et køb, der ikke er YOU GOT THIS, mærkes af koden");
  ok(forening("RINGKØBING", true, "Gamle kunder") === "Gamle kunder", "3 · en ukendt kode ændrer linkets mærke");
}
fejl.forEach(f => console.log("SELE RINGKOBING FEJL: " + f));
console.log(fejl.length ? "SELE RINGKOBING FEJL: " + fejl.length + " fund af " + tjek + " tjek" : "SELE RINGKOBING OK: " + tjek + " tjek — RINGKOBING mærkes som RINGKOBING2026, tabellen ellers uændret");
process.exit(fejl.length ? 1 : 0);
