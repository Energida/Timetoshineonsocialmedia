/* UNDERTEKST24 (Idas svar 29/12 via Chef: »Ja, ret til 24 timer«): rækken for påmindelsen om adgangskode i Backstage › Mails skal sige det, serveren gør.
   profil-mail sender først, når købet er 24 timer gammelt (flow.js: koebTid < 86400000 → for-tidligt). Navnet, udløseren og underteksten (MAILS_STD 48t) siger derfor 24 timer.
   Tjek: 1 hvornaar siger 24 timer efter købet · 2 ingen »48 timer efter købet« i appen · 3 profil-mail venter præcis 24 timer · 4 rækken findes præcis én gang med id »48t«
         5 navn er »24 timer uden adgangskode« · 6 udl er det samme · 7 »48 timer uden adgangskode« står ingen steder i appen eller prøverne
         8 DESIGNLÅS: den gamle v2835-linje står urørt, og Idas daterede linje står lige under. Ingen Chrome, intet net. */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const rod = process.argv[2] || ".";
const app = readFileSync(join(rod, "index.html"), "utf8");
const flow = readFileSync(join(rod, "supabase/functions/profil-mail/flow.js"), "utf8");
const laas = readFileSync(join(rod, "DESIGNLÅS.md"), "utf8").split("\n");
const NAVN = "24 timer uden adgangskode", GL = "48 timer uden adgangskode";
const fund = [];
const r = app.match(/\{ id: "48t", udl: "[^"]*", navn: "[^"]*", hvornaar: "[^"]*"/g) || [];
if (r.length !== 1) fund.push("4 · rækken 48t findes " + r.length + " gange i MAILS_STD");
const f = (k) => (r.length ? (r[0].match(new RegExp(k + ': "([^"]*)"')) || [])[1] || "" : "");
if (!/^24 timer efter købet\b/.test(f("hvornaar"))) fund.push("1 · 48t.hvornaar siger »" + f("hvornaar") + "«, men profil-mail sender 24 timer efter købet");
if (/48 timer efter købet/.test(app)) fund.push("2 · »48 timer efter købet« står stadig i appen");
if (!/koebTid\s*<\s*86400000\)\s*return nej\('for-tidligt'\)/.test(flow)) fund.push("3 · profil-mail venter ikke længere præcis 24 timer — ret rækken efter serveren");
if (f("navn") !== NAVN) fund.push("5 · 48t.navn er »" + f("navn") + "«, Ida sagde »" + NAVN + "«");
if (f("udl") !== NAVN) fund.push("6 · 48t.udl er »" + f("udl") + "«, Ida sagde »" + NAVN + "«");
const steder = [["index.html", app]].concat(readdirSync(join(rod, "tools/designlaas")).filter((n) => /^probe-.*\.js$/.test(n)).map((n) => ["tools/designlaas/" + n, readFileSync(join(rod, "tools/designlaas", n), "utf8")]));
steder.forEach(([n, s]) => { if (s.indexOf(GL) >= 0) fund.push("7 · »" + GL + "« står stadig i " + n); });
const i = laas.findIndex((l) => l.startsWith("## v2835 (19/10)"));
if (i < 0 || laas[i].indexOf(GL) < 0) fund.push("8 · den gamle v2835-linje i DESIGNLÅS er ændret eller væk (den må ikke røres)");
else if (!laas.slice(i + 1, i + 3).some((l) => /^\*\*Rettet 29\/12 \(UNDERTEKST24/.test(l) && l.indexOf("»Ja, ret til 24 timer«") >= 0 && l.indexOf(NAVN) >= 0)) fund.push("8 · Idas daterede linje (29/12, »Ja, ret til 24 timer«) står ikke lige under v2835 i DESIGNLÅS");
if (fund.length) { console.log("SELE UNDERTEKST24 FEJL: " + fund.length + " fund"); fund.forEach((x) => console.log("  " + x)); process.exit(1); }
console.log("SELE UNDERTEKST24 OK: 8 tjek — rækken hedder »" + NAVN + "« og siger 24 timer efter købet, som profil-mail gør; låsen har Idas daterede linje");
