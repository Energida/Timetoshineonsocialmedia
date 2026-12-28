// REALTID (19/11): koerer en side i headless Chrome i RIGTIG tid (ingen --virtual-time-budget), saa et frys i appen ogsaa er et frys i maalingen.
// Brug: node realtid.mjs <chrome> <url> <bredde> <hoejde> <sekunder> [film.dir]
// Skriver den foerste konsol-linje, der starter med "@@", og slutter. Med film.dir gemmes hvert billede (screencast) som JPG med tid i navnet.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { PORT_ARG, egenPort } from "./egen-chrome.mjs";   // PORTVAGT 28/12: aldrig en anden målings Chrome
const [chrome, url, b, h, sek, filmDir] = process.argv.slice(2);
if (String(chrome || "").indexOf("/Applications/Google Chrome.app") > -1) { console.log("REALTID: peger på Idas egen Chrome.app — brug Chrome for Testing i ~/Energida-byg-logs/maale-chrome (Ida 15/12)"); process.exit(1); }   // MAALE_CHROME_VAGT
if (typeof WebSocket === "undefined") { console.log("REALTID: Node " + process.version + " har ingen WebSocket — kræver Node 22 eller nyere"); process.exit(1); }
const prof = mkdtempSync(join(tmpdir(), "rt-prof-"));
const NOEGLE = randomBytes(8).toString("hex");   // PORTVAGT: engangsnøgle i siden — svaret tæller kun fra den side, der bærer den
const c = spawn(chrome, ["--use-mock-keychain", "--password-store=basic", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", PORT_ARG, `--user-data-dir=${prof}`, `--window-size=${b},${h}`, "about:blank"], { stdio: "ignore" });
const slut = (kode) => { try { c.kill("SIGKILL"); } catch {} setTimeout(() => { try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(kode); }, 300); };
setTimeout(() => { console.log("REALTID: tiden løb ud"); slut(1); }, (parseInt(sek, 10) + 20) * 1000);
const port = await egenPort(prof);
if (!port) { console.log("REALTID: Chrome startede ikke (ingen DevToolsActivePort i målingens egen profil)"); slut(1); }
let mal = null;
for (let i = 0; i < 60 && !mal && port; i++) { await new Promise((r) => setTimeout(r, 250)); try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); mal = l.find((x) => x.type === "page"); } catch {} }
if (!mal) { console.log("REALTID: Chrome startede ikke"); slut(1); }
const ws = new WebSocket(mal.webSocketDebuggerUrl);
let id = 0; const venter = new Map();
const send = (method, params = {}) => new Promise((ok) => { const n = ++id; venter.set(n, ok); ws.send(JSON.stringify({ id: n, method, params })); });
let n = 0;
ws.onmessage = async (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && venter.has(m.id)) { venter.get(m.id)(m.result); venter.delete(m.id); return; }
  if (m.method === "Runtime.consoleAPICalled") {
    const t = (m.params.args || []).map((a) => a.value).join(" ");
    if (String(t).startsWith("@@")) { const k = await send("Runtime.evaluate", { expression: "window.__RT_NOEGLE || \"\"", returnByValue: true }); if (!k || !k.result || k.result.value !== NOEGLE) { console.log("REALTID: svaret kom ikke fra målingens egen side (engangsnøglen mangler) — intet svar"); slut(1); return; } console.log(t); slut(0); }
    if (String(t).startsWith("FILM ")) console.log(t);
    if (String(t).startsWith("STRUP NU") && process.env.HAK_STRUP_EFTER) { await send("Emulation.setCPUThrottlingRate", { rate: +process.env.HAK_STRUP }); console.log("STRUP SAT " + process.env.HAK_STRUP); }   /* HAKFORB16 (16/12): CPU'en sættes ned, først når appen er startet */
  }
  if (m.method === "Page.screencastFrame") {
    send("Page.screencastFrameAck", { sessionId: m.params.sessionId });
    if (filmDir) writeFileSync(join(filmDir, String(++n).padStart(5, "0") + "-" + Math.round((m.params.metadata.timestamp || 0) * 1000) + ".jpg"), Buffer.from(m.params.data, "base64"));
  }
};
ws.onopen = async () => {
  await send("Runtime.enable"); await send("Page.enable"); await send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__RT_NOEGLE = " + JSON.stringify(NOEGLE) + ";" }); if (process.env.HAK_STRUP && !process.env.HAK_STRUP_EFTER) await send("Emulation.setCPUThrottlingRate", { rate: +process.env.HAK_STRUP });   /* hakket 12/12: CPU'en sat ned, som GitHubs langsommere maskine — så hakket fanges på Macen før udgivelsen */
  await send("Emulation.setDeviceMetricsOverride", { width: +b, height: +h, deviceScaleFactor: 1, mobile: +b < 900 });
  if (filmDir) { mkdirSync(filmDir, { recursive: true }); await send("Page.startScreencast", { format: "jpeg", quality: 60, everyNthFrame: 1, maxWidth: +b, maxHeight: +h }); }
  await send("Page.navigate", { url });
};
