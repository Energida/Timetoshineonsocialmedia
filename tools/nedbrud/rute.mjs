// NEDBRUDSPORTEN · RUTEN (Ida 1/12: »aldrig nedbrud« — intet ud uden grøn nedbrudsport med store rigtige datasæt).
// Kører kundeappen i headless Chrome i RIGTIG tid som en telefon (390 × 844, skærmtæthed 3, berøring) og trykker sig gennem
// Forside → Idébanken (rul) → en idé → Kalenderen (rul) → en Story → Tilbage → et opslag → Tilbage, to gange i træk.
// Efter hvert tryk måles: den længste blok (ms), om siden falder til ro (ingen ændringer i siden og ingen tegnesløjfe i 5 sek.),
// hvor mange rammer (iframes) siden har, om der er hentet noget fra Instagram eller TikTok, og hvor meget hukommelse Chrome bruger.
//   node rute.mjs <chrome> <url> <ud.json> [fuld|ideer]
// Kræver WebSocket (Node 22+, eller Node 20 med --experimental-websocket).
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PORT_ARG, egenPort } from "../sikkerhedschefen/lag2/egen-chrome.mjs";   // PORTVAGT 28/12: aldrig en anden målings Chrome

const [chrome, url, udFil, slags = "fuld"] = process.argv.slice(2);
if (typeof WebSocket === "undefined") { console.log("NEDBRUD RUTE: Node " + process.version + " har ingen WebSocket"); process.exit(2); }
const B = 390, H = 844, ROLIG_FRA = 1500, ROLIG_TIL = 6500, BLOK_VINDUE = 3000;
const prof = mkdtempSync(join(tmpdir(), "nedbrud-prof-"));
const c = spawn(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--mute-audio", "--autoplay-policy=no-user-gesture-required",
  "--disable-features=site-per-process,IsolateOrigins,Translate,OptimizationHints,MediaRouter", "--disable-site-isolation-trials", "--no-first-run", "--disable-extensions",
  PORT_ARG, `--user-data-dir=${prof}`, `--window-size=${B},${H}`, "about:blank"], { stdio: "ignore" });
let slutter = false;
const slut = (kode) => { if (slutter) return; slutter = true; try { c.kill("SIGKILL"); } catch {} setTimeout(() => { try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(kode); }, 400); };
setTimeout(() => { console.log("NEDBRUD RUTE: tiden løb ud (8 min.)"); slut(1); }, 8 * 60 * 1000);
const vent = (ms) => new Promise((r) => setTimeout(r, ms));

const port = await egenPort(prof);
if (!port) { console.log("NEDBRUD RUTE: Chrome startede ikke (ingen DevToolsActivePort i målingens egen profil)"); slut(1); }
let side = null, browser = null;
for (let i = 0; i < 80 && !side && port; i++) { await vent(250); try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); side = l.find((x) => x.type === "page"); browser = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; } catch {} }
if (!side) { console.log("NEDBRUD RUTE: Chrome startede ikke"); slut(1); }

function forbind(wsUrl, ved) {
  return new Promise((ok) => {
    const ws = new WebSocket(wsUrl); let id = 0; const v = new Map();
    const send = (method, params = {}) => new Promise((r) => { const n = ++id; v.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
    ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && v.has(m.id)) { v.get(m.id)(m.result || { fejl: m.error }); v.delete(m.id); return; } if (ved) ved(m, send); };
    ws.onopen = () => ok(send);
  });
}

// ALT UDEFRA STOPPES: Instagram og TikTok får lokkesiden (den koster hukommelse som en rigtig indlejring); alt andet udefra et tomt svar.
const udefra = [], sidefejl = []; let lokkeHtml = null; let iTryk = "";
const pg = await forbind(side.webSocketDebuggerUrl, async (m, send) => {
  if (m.method === "Runtime.exceptionThrown") { const d = m.params.exceptionDetails || {}; sidefejl.push((iTryk || "start") + ": " + String((d.exception && d.exception.description) || d.text || "").split("\n")[0].slice(0, 160)); return; }
  if (m.method === "Inspector.targetCrashed") { sidefejl.push("SIDEN GIK NED (" + iTryk + ")"); return; }
  if (m.method !== "Fetch.requestPaused") return;
  const u = m.params.request.url, rid = m.params.requestId;
  if (/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u) || /^(data|blob|about):/.test(u)) return send("Fetch.continueRequest", { requestId: rid });
  if (/instagram\.com|cdninstagram|tiktok\.com|tiktokcdn/.test(u)) {
    udefra.push({ url: u.slice(0, 120), trin: iTryk, slags: m.params.resourceType });
    if (lokkeHtml === null) { try { lokkeHtml = await (await fetch(new URL("lokkeside.html", url))).text(); } catch { lokkeHtml = "<p>lokke</p>"; } }
    return send("Fetch.fulfillRequest", { requestId: rid, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/html; charset=utf-8" }], body: Buffer.from(lokkeHtml).toString("base64") });
  }
  return send("Fetch.fulfillRequest", { requestId: rid, responseCode: 204, responseHeaders: [{ name: "Content-Length", value: "0" }], body: "" });
});
const br = await forbind(browser);

// MÅLEREN I SIDEN: lange blokke (longtask), ændringer i siden (MutationObserver) og appens egne tegnekald (requestAnimationFrame) med tid.
const MAALER = `(function(){ if (window.top !== window || window.__NB) return; const NB = window.__NB = { lt: [], mut: [], raf: [] };
  try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { NB.lt.push([Math.round(e.startTime), Math.round(e.duration)]); }); }).observe({ type: "longtask", buffered: true }); } catch (e) {}
  const ro = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = function (f) { NB.raf.push(Math.round(performance.now())); if (NB.raf.length > 20000) NB.raf.splice(0, 10000); return ro(f); };
  const start = function () { try { new MutationObserver(function (l) { const t = Math.round(performance.now()); for (const r of l) { NB.mut.push([t, r.type + (r.attributeName ? ":" + r.attributeName : ""), (r.target && (r.target.id || r.target.className || r.target.nodeName) + "").slice(0, 40)]); } if (NB.mut.length > 40000) NB.mut.splice(0, 20000); }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); } catch (e) {} };
  start(); })();`;

await pg("Page.enable"); await pg("Runtime.enable"); await pg("Inspector.enable");
await pg("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
await pg("Emulation.setDeviceMetricsOverride", { width: B, height: H, deviceScaleFactor: 3, mobile: true });
await pg("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await pg("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" });
await pg("Page.addScriptToEvaluateOnNewDocument", { source: MAALER });
await pg("Page.navigate", { url });

const ev = async (expr) => { const r = await pg("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); return r && r.result ? r.result.value : undefined; };

// HUKOMMELSE: alle Chromes sideprocesser (renderer) lagt sammen, målt af styresystemet (RSS), som telefonen selv tæller.
async function hukommelse() {
  try {
    const info = await br("SystemInfo.getProcessInfo");
    const pids = (info.processInfo || []).filter((p) => p.type === "renderer").map((p) => p.id);
    if (!pids.length) return 0;
    const ud = execFileSync("ps", ["-o", "rss=", "-p", pids.join(",")]).toString();
    // siden og alle dens rammer ligger i ÉN proces (rammerne er ikke skilt ud); Chromes tomme reserveproces tælles ikke med
    return Math.round(Math.max(0, ...ud.split("\n").map((x) => +x.trim() || 0)) / 1024);
  } catch { return 0; }
}
let top = 0, sampler = null;

// KLAR: appen har tegnet, og tæppet er væk.
let klar = false;
for (let i = 0; i < 120 && !klar; i++) { await vent(250); klar = await ev(`typeof showTab === "function" && document.readyState === "complete" && !!document.querySelector("#bottomNav button")`); }
if (!klar) { console.log("NEDBRUD RUTE: appen blev aldrig klar"); slut(1); }
await vent(3500);
await ev(`try { turLuk(); } catch (e) {} try { dagensKortLuk(); } catch (e) {} 1`);
await vent(1000);
const start_hukommelse = await hukommelse(); top = start_hukommelse;
sampler = setInterval(async () => { const m = await hukommelse(); if (m > top) top = m; }, 400);

// ET TRYK: find elementet, rul det ind, tryk midt på det (mus ned/op = et rigtigt klik), og mål de næste 6,5 sekunder.
const synligt = (sel, filter = "true") => `(function(){ const l = [...document.querySelectorAll(${JSON.stringify(sel)})].filter(function (e) { const r = e.getBoundingClientRect(); return e.offsetParent && r.width > 0 && r.height > 0 && (${filter}); });
  const e = l.find(function (x) { const r = x.getBoundingClientRect(); return r.top >= 60 && r.bottom <= innerHeight - 90; }) || l[0]; if (!e) return null;
  let r = e.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 90) { e.scrollIntoView({ block: "center" }); r = e.getBoundingClientRect(); }
  return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 30)) }; })()`;

async function tryk(navn, find) {
  iTryk = navn;
  const p = await ev(find);
  if (!p) return { navn, fundet: false };
  await vent(150);
  const t0 = await ev(`performance.now()`);
  await pg("Input.dispatchMouseEvent", { type: "mouseMoved", x: p.x, y: p.y });
  await pg("Input.dispatchMouseEvent", { type: "mousePressed", x: p.x, y: p.y, button: "left", clickCount: 1 });
  await pg("Input.dispatchMouseEvent", { type: "mouseReleased", x: p.x, y: p.y, button: "left", clickCount: 1 });
  return efter(navn, t0);
}
async function rul(navn, ticks = 14) {
  iTryk = navn;
  const t0 = await ev(`performance.now()`);
  for (let i = 0; i < ticks; i++) { await pg("Input.dispatchMouseEvent", { type: "mouseWheel", x: B / 2, y: H / 2, deltaX: 0, deltaY: 700 }); await vent(120); }
  return efter(navn, t0);
}
async function efter(navn, t0) {
  await vent(ROLIG_TIL + 200);
  const r = await ev(`(function(){ const NB = window.__NB || { lt: [], mut: [], raf: [] }; const t0 = ${t0};
    const blokke = NB.lt.filter(function (x) { return x[0] + x[1] >= t0 && x[0] <= t0 + ${BLOK_VINDUE}; });
    const mut = NB.mut.filter(function (x) { return x[0] >= t0 + ${ROLIG_FRA} && x[0] <= t0 + ${ROLIG_TIL}; });
    const raf = NB.raf.filter(function (x) { return x >= t0 + ${ROLIG_FRA} && x <= t0 + ${ROLIG_TIL}; });
    const hvor = {}; mut.forEach(function (m) { const k = m[1] + " " + m[2]; hvor[k] = (hvor[k] || 0) + 1; });
    const fr = [...document.querySelectorAll("iframe")];
    const ude = fr.filter(function (f) { const s = f.getAttribute("src") || ""; return /^https?:/.test(s) && s.indexOf(location.origin) !== 0; });
    NB.lt = NB.lt.filter(function (x) { return x[0] > t0; }); NB.mut = []; NB.raf = [];
    return { blok: blokke.reduce(function (a, x) { return Math.max(a, x[1]); }, 0), blokke_i_alt: blokke.reduce(function (a, x) { return a + x[1]; }, 0),
      uro: mut.length, uro_sen: mut.filter(function (x) { return x[0] >= t0 + 4500; }).length, tegnekald_sen: raf.filter(function (x) { return x >= t0 + 4500; }).length, uro_tid: mut.length ? [mut[0][0] - Math.round(t0), mut[mut.length - 1][0] - Math.round(t0)] : [], uro_hvor: Object.entries(hvor).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3).map(function (e) { return e[0] + " ×" + e[1]; }),
      tegnekald: raf.length, rammer: fr.length, rammer_udefra: ude.length, skaerm: (document.querySelector(".screen.active") || {}).id || "", dom: document.getElementsByTagName("*").length }; })()`);
  const m = await hukommelse(); if (m > top) top = m;
  const ud = Object.assign({ navn, fundet: true, hukommelse: m }, r || {});
  console.log("NEDBRUD TRYK " + JSON.stringify(ud));
  return ud;
}

const KORT_STORY = `/story/i.test(e.innerText.slice(0, 40))`, KORT_OPSLAG = `!/story/i.test(e.innerText.slice(0, 40)) && /openBriefSide/.test(e.getAttribute("onclick") || "")`;
async function runde(n) {
  const t = [];
  t.push(await tryk(`${n}: Forsiden`, synligt("#bn-d3")));
  t.push(await tryk(`${n}: Idébanken`, synligt("#bn-d2")));
  t.push(await rul(`${n}: rul i Idébanken`));
  t.push(await tryk(`${n}: en idé`, synligt(".ibn-ide")));
  t.push(await tryk(`${n}: Kalenderen`, synligt("#bn-d8")));
  t.push(await rul(`${n}: rul i Kalenderen`, 6));
  if (slags === "fuld") {
    t.push(await tryk(`${n}: en Story`, synligt(".hu-kort, .kal-kort, [onclick*=openBriefSide]", KORT_STORY)));
    t.push(await tryk(`${n}: Tilbage`, synligt(".cover-tilbage")));
    t.push(await tryk(`${n}: et opslag`, synligt(".hu-kort, .kal-kort, [onclick*=openBriefSide]", KORT_OPSLAG)));
    t.push(await tryk(`${n}: Tilbage`, synligt(".cover-tilbage")));
  }
  t.push(await tryk(`${n}: Forsiden igen`, synligt("#bn-d3")));
  await pg("HeapProfiler.enable"); await pg("HeapProfiler.collectGarbage"); await vent(1500);
  // 16/12 (M4 og 3770): det, siden HOLDER FAST i, maales ogsaa direkte efter oprydningen — JavaScript-hukommelsen og antal elementer. Processens RSS svinger
  // 40–70 MB mellem to runder af SAMME udgave (3769 maalt +73 og +63 MB), mens JS (8→9 MB) og elementerne (12906→12909) staar stille.
  let js_mb = 0, dom = 0; try { const h = await pg("Runtime.getHeapUsage"); js_mb = Math.round(((h && h.usedSize) || 0) / 104857.6) / 10; dom = await ev("document.getElementsByTagName('*').length") || 0; } catch {}
  return { trin: t, hukommelse_efter: await hukommelse(), js_mb, dom };
}

const r1 = await runde(1);
const r2 = await runde(2);
clearInterval(sampler);
const ud = { url, slags, start_hukommelse, chrome: (await br("Browser.getVersion")).product, runde1: r1, runde2: r2, top_hukommelse: top, udefra, sidefejl };
writeFileSync(udFil, JSON.stringify(ud, null, 1));
console.log("NEDBRUD RUTE FÆRDIG top " + top + " MB · runde 1 " + r1.hukommelse_efter + " MB · runde 2 " + r2.hukommelse_efter + " MB · udefra " + udefra.length);
slut(0);
