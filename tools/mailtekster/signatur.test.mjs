// SIGNATUR-KILDE (Chef 30/12: »Ida vil have den 100 % som i Outlook«): SIGNATUR i krop.js skal være Idas egen signatur ORDRET fra
// tools/mailtekster/signatur-original.html (kopi af hendes rå kilde på Macen), fra <div id="ms-outlook-mobile-signature"> til dens slut.
// Tilladt forskel: de fem cid'er hedder vores navne (i rækkefølge), og Outlooks tilfældige id="img-…" og data-outlook-id er udeladt. Alt andet sammenlignes
// tag for tag, attribut for attribut (også img: width, height, style, alt) og tekst for tekst.
// Kør: node tools/mailtekster/signatur.test.mjs   (krop-sti kan gives som argument)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const her = fileURLToPath(new URL(".", import.meta.url));
const arg = process.argv[2] || "", kropSti = /\.js$/.test(arg) ? arg : (arg ? arg + "/" : her + "../../") + "supabase/functions/mail-outlook/krop.js";
const { SIGNATUR, SIGNATUR_CID } = await import(new URL("file://" + kropSti));
let fejl = 0, n = 0; const ok = (b, t) => { n++; if (!b) { fejl++; console.log("FEJL " + t); } };

const kilde = readFileSync(her + "signatur-original.html", "utf8");
const a = kilde.indexOf('<div id="ms-outlook-mobile-signature">');
ok(a > -1, "kilden har ikke ms-outlook-mobile-signature");
// slutningen: tæl <div …> og </div> fra starten
let i = a, dyb = 0, slut = -1; const re = /<\/?div\b[^>]*>/gi; re.lastIndex = a;
for (let m; (m = re.exec(kilde)); ) { dyb += m[0][1] === "/" ? -1 : 1; if (dyb === 0) { slut = m.index + m[0].length; break; } }
ok(slut > a, "kildens signatur slutter ikke");
const del = (h) => { const ud = []; const t = /<(\/?)([a-z0-9]+)((?:\s+[a-z-]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/gi;
  for (let m; (m = t.exec(h)); ) {
    if (m[4] !== undefined) { const s = m[4].replace(/\s+/g, " "); if (s.trim()) ud.push("tekst:" + s.trim()); continue; }
    const at = {}; for (const x of (m[3] || "").matchAll(/([a-z-]+)(?:="([^"]*)")?/gi)) at[x[1].toLowerCase()] = x[2] ?? "";
    ud.push((m[1] ? "/" : "") + m[2].toLowerCase() + (m[1] ? "" : " " + JSON.stringify(Object.keys(at).sort().map((k) => [k, at[k]])))); }
  return ud; };
let cid = 0; const forventet = del(kilde.slice(a, slut).replace(/\r\n/g, "\n")).map((x) => {
  if (!/^img /.test(x)) return x.replace(/,\["data-outlook-id","[^"]*"\]|\["data-outlook-id","[^"]*"\],?/g, "");
  return x.replace(/,?\["id","img-[^"]*"\]/, "").replace(/\["src","cid:[^"]*"\]/, () => '["src","cid:' + SIGNATUR_CID[cid++] + '"]'); });
const vores = del(String(SIGNATUR));
ok(cid === 5 && SIGNATUR_CID.length === 5, "kilden har ikke fem billeder i SIGNATUR_CID's rækkefølge");
ok(vores.length === forventet.length, "antal dele: vores " + vores.length + ", Idas " + forventet.length);
for (let k = 0; k < Math.max(vores.length, forventet.length); k++) if (vores[k] !== forventet[k]) { ok(false, "del " + k + ":\n  vores: " + vores[k] + "\n  Idas:  " + forventet[k]); if (fejl > 6) break; }
// img for sig: målene står, som Ida har dem
const img = (h) => [...h.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0].replace(/\s+id="img-[^"]*"/, "").replace(/src="cid:[^"]*"/, "src"));
ok(JSON.stringify(img(String(SIGNATUR))) === JSON.stringify(img(kilde.slice(a, slut))), "img-linjerne er ikke Idas (mål, stil, alt)");
ok(!/data-outlook-id|id="img-/.test(SIGNATUR), "Outlooks tilfældige id'er er med");
ok(/Trankjær Jessen/.test(SIGNATUR) && /Adfærdscoach/.test(SIGNATUR) && !/Ã|�/.test(SIGNATUR), "æ/ø/å er ikke rigtige");
console.log(fejl ? "SIGNATUR-KILDE FEJL " + fejl + " af " + n : "SIGNATUR-KILDE OK " + n + " tjek");
process.exit(fejl ? 1 : 0);
