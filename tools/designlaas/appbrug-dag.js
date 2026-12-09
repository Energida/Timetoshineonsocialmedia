// APPBRUG-DAG · spærre for fejlen 8/12 (Ida: »jeg forstår simpelthen ikke hvorfor jeg hele tiden ser mia inde …«).
// Fejlen: kundens app noterede kun »var i appen i dag« (app_brug), når siden blev indlæst. Lod kunden appen stå åben i flere dage,
// kom hun op under »Inde lige nu« (pulsen), mens kundekortet blev ved med at sige »Sidst aktiv for 3 dage siden«.
// Prøven kører appens egne funktioner appBrugLog og pulsStart uden browser: dag 1 indlæses appen, dag 4 rører kunden den igen
// uden genindlæsning. Kravet: app_brug har fået BEGGE dage, og pulsen er skrevet dag 4.
// Brug: node tools/designlaas/appbrug-dag.js [sti til index.html]   → skriver »SELE APPBRUGDAG OK« eller »… FEJL« (exit 1).
const fs = require("fs"), vm = require("vm"), path = require("path");
const fil = process.argv[2] || path.join(__dirname, "..", "..", "index.html");
const s = fs.readFileSync(fil, "utf8");
function klip(start, slut) { const i = s.indexOf(start); if (i < 0) throw new Error("fandt ikke: " + start); const j = s.indexOf(slut, i); if (j < 0) throw new Error("fandt ikke slutningen: " + slut); return s.slice(i, j); }
let kode;
try { kode = klip("async function appBrugLog() {", "// Rydder op i kundens visning") + "\n" + klip("let PULS_TIMER = null;", "async function mailKlikSend() {"); }
catch (e) { console.log("SELE APPBRUGDAG FEJL: " + e.message); process.exit(1); }
const base = {};   // skema → svar
let nu = new Date("2026-12-05T17:00:00Z").getTime();
const tikkere = [];
function tabel() { const q = { _f: {}, _op: "select", _svar: null,
  select() { if (this._op === "insert" || this._op === "update") return this._slut(); return this; }, eq(k, v) { this._f[k] = v; return this; }, limit() { return this._slut(); }, maybeSingle() { return this._slut(true); },
  update(x) { this._op = "update"; this._svar = x.svar; return this; }, insert(x) { this._op = "insert"; this._f = { skema: x.skema }; this._svar = x.svar; return this._slut(); },
  _slut(en) { const sk = this._f.skema; if (this._op === "update") { if (!(sk in base)) return Promise.resolve({ data: [], error: null }); base[sk] = JSON.parse(JSON.stringify(this._svar)); return Promise.resolve({ data: [{ kode: "K" }], error: null }); }
    if (this._op === "insert") { base[sk] = JSON.parse(JSON.stringify(this._svar)); return Promise.resolve({ data: [{ kode: "K" }], error: null }); }
    const r = sk in base ? { svar: JSON.parse(JSON.stringify(base[sk])), kode: "K" } : null; return Promise.resolve({ data: en ? r : (r ? [r] : []), error: null }); },
  then(a, b) { return this._slut().then(a, b); } }; return q; }
class FDate extends Date { constructor(...a) { if (a.length) super(...a); else super(nu); } static now() { return nu; } }
const win = { addEventListener() {} };
const ctx = { Date: FDate, JSON, Object, Array, String, Number, Math, Promise, console, window: win, document: { hidden: false, addEventListener() {} },   /* 3564: 3560 lytter efter timeupdate på document; prøvens kunstige document skal kunne tage imod lytteren (kravene er uændrede) */ localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  sb: { from: tabel }, currentKode: "K", CURRENT_NAVN: "Prøve Person", SOM_KUNDE: false, DEPLOY: "b2b", fejlTilIda() {}, mailKlikSend() {},
  datoDK() { return new FDate().toISOString().slice(0, 10); }, setInterval(f) { tikkere.push(f); return 1; }, clearInterval() {}, setTimeout, };
ctx.globalThis = ctx; vm.createContext(ctx);
const vent = () => new Promise(r => setTimeout(r, 30));
(async () => {
  try {
    vm.runInContext(kode, ctx);
    await vm.runInContext("appBrugLog()", ctx); vm.runInContext("pulsStart()", ctx); await vent();
    const dag1 = Object.keys(base.app_brug || {}).filter(d => /^\d{4}-/.test(d));
    nu = new Date("2026-12-08T09:46:00Z").getTime();          // tre dage senere, appen står stadig åben
    win.__PULS_RORT = nu;                                       // kunden rører appen
    tikkere.forEach(f => f()); await vent(); await vent();
    const dage = Object.keys(base.app_brug || {}).filter(d => /^\d{4}-/.test(d)).sort();
    const puls = String((base.app_puls || {}).t || "").slice(0, 10);
    const fund = [];
    if (dag1.join() !== "2026-12-05") fund.push("dag 1 blev ikke noteret ved indlæsning (" + dag1.join() + ")");
    if (puls !== "2026-12-08") fund.push("pulsen blev ikke skrevet dag 4 (" + puls + ")");
    if (dage.indexOf("2026-12-08") < 0) fund.push("kunden var inde 8/12 uden genindlæsning, men app_brug har kun " + (dage.join(", ") || "ingen dage") + " — kundekortet ville sige »Sidst aktiv for 3 dage siden«");
    if (String((base.app_brug || {})._sidst || "").slice(0, 10) !== "2026-12-08") fund.push("_sidst blev ikke flyttet til 8/12");
    if ((base.app_brug || {})["2026-12-08"] > 1) fund.push("dagen blev talt mere end én gang");
    /* samme dag, endnu en puls: dagen må ikke tælles igen */
    nu += 4 * 60000; win.__PULS_RORT = nu; tikkere.forEach(f => f()); await vent(); await vent();
    if ((base.app_brug || {})["2026-12-08"] > 1) fund.push("dagen blev talt igen ved næste puls samme dag");
    if (fund.length) { console.log("SELE APPBRUGDAG FEJL (" + fund.length + " fund):\n  " + fund.join("\n  ")); process.exit(1); }
    console.log("SELE APPBRUGDAG OK (dag noteret ved indlæsning og igen dag 4 uden genindlæsning; én gang pr. dag)"); process.exit(0);
  } catch (e) { console.log("SELE APPBRUGDAG FEJL: " + String(e && e.stack || e).slice(0, 400)); process.exit(1); }
})();
