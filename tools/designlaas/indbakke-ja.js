// INDBAKKE-JA · spærre for fejlen fundet 8/12 i gennemgangen af Idas Indbakke i Backstage.
// Fejlen: det lille ark på en flise under »Opgaver fra kunder« blev bygget af Indbakkens egen liste, men »Ja«/»Nej« slog op
// med samme nummer i en ANDEN liste (window.__VENTER), som Hjem og Kunder skriver om. Var den liste hentet igen i mellemtiden
// i en anden rækkefølge, kunne »Ja« godkende et andet opslag end det, arket viste.
// Prøven kører appens egen bf3IbArk uden browser: listen byttes om, efter Indbakken er tegnet, og »Ja« og »Nej« skal stadig
// ramme det opslag, arket viser. Brug: node tools/designlaas/indbakke-ja.js [index.html] → »SELE INDBAKKEJA OK« / »… FEJL« (exit 1).
const fs = require("fs"), vm = require("vm"), path = require("path");
const s = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "..", "index.html"), "utf8");
const iV = s.indexOf("function bf3IbVent(i, ja) {"), iA = s.indexOf("function bf3IbArk(i) {"), i0 = iV >= 0 && iV < iA ? iV : iA, i1 = s.indexOf("function bf3IbNoteArk(id) {", i0);
if (i0 < 0 || i1 < 0) { console.log("SELE INDBAKKEJA FEJL: fandt ikke bf3IbArk"); process.exit(1); }
const ramt = []; let ark = null, tegnet = 0;
const ctx = { window: {}, String, Array, esc: x => String(x), bf3ValgArk(t, rk) { ark = { t, rk }; }, godkKoeAabn() {}, indbakkeTegn() { tegnet++; },
  venterJa(i) { ramt.push(["ja", (ctx.window.__VENTER[i] || {}).id]); }, venterNej(i) { ramt.push(["nej", (ctx.window.__VENTER[i] || {}).id]); } };
vm.createContext(ctx); vm.runInContext(s.slice(i0, i1), ctx);
const A = { id: "A", kode: "K1", slags: "godkend", titel: "Opslag A", ja: "Godkend", nej: "Send retur" }, B = { id: "B", kode: "K2", slags: "godkend", titel: "Opslag B", ja: "Godkend", nej: "Send retur" };
const fund = [];
function tryk(navn) { const k = ark.rk.find(r => r[0] === navn); if (!k) { fund.push("arket mangler »" + navn + "«"); return; } vm.runInContext(k[1], ctx); }
// 1) samme liste: skal ramme A
ctx.window.__BF3_IB_VENTER = [A, B]; ctx.window.__VENTER = ctx.window.__BF3_IB_VENTER; vm.runInContext("bf3IbArk(0)", ctx); tryk("Godkend");
if (String(ramt[ramt.length - 1]) !== "ja,A") fund.push("uændret liste: »Godkend« på Opslag A ramte " + ramt[ramt.length - 1]);
// 2) listen er hentet igen i omvendt rækkefølge (nye objekter): arket for A skal stadig ramme A
ctx.window.__VENTER = [Object.assign({}, B), Object.assign({}, A)]; vm.runInContext("bf3IbArk(0)", ctx);
if (ark.t !== "Opslag A") fund.push("arket viser " + ark.t);
tryk("Godkend"); if (String(ramt[ramt.length - 1]) !== "ja,A") fund.push("listen byttet om: arket viste Opslag A, men »Godkend« ramte opslag " + (ramt[ramt.length - 1] || [])[1]);
tryk("Send retur"); if (String(ramt[ramt.length - 1]) !== "nej,A") fund.push("listen byttet om: arket viste Opslag A, men »Send retur« ramte opslag " + (ramt[ramt.length - 1] || [])[1]);
// 3) opslaget findes ikke længere: intet må rammes
const foer = ramt.length; ctx.window.__VENTER = [Object.assign({}, B)]; vm.runInContext("bf3IbArk(0)", ctx); tryk("Godkend");
if (ramt.length !== foer) fund.push("opslaget var væk fra listen, men »Godkend« ramte alligevel opslag " + ramt[ramt.length - 1][1]);
if (fund.length) { console.log("SELE INDBAKKEJA FEJL (" + fund.length + " fund):\n  " + fund.join("\n  ")); process.exit(1); }
console.log("SELE INDBAKKEJA OK (»Ja« og »Nej« rammer det opslag, arket viser, også når listen er hentet igen)");
