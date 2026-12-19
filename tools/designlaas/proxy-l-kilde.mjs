/* PROXYEN PÅ EGET DOMÆNE (Ida 19/12 via Le Chef: »kunden må på ingen måde kunne se det ikke er en outlook mail«). Repoets første Cloudflare Pages Function.
   Kører functions/l/[[sti]].js med opdigtede svar fra mail-spor (Node 24 har Cloudflares Request/Response/fetch). Intet net, ingen Chrome, under ét sekund.
   Stopper porten, hvis: en anden sti end /l/k og /l/o kalder mail-spor; et Location, der ikke er https, eller andre headers sendes videre; Supabases fejltekst kan nå modtageren;
   der er hemmeligheder i filen; der ligger andre Pages Functions end denne; eller _routes.json lader Cloudflare køre kode uden for /l/*.
   Modprøvet 19/12: faldt på den første udgave (2 fejl: 404 fra mail-spor gik igennem til modtageren), består nu. */
import fs from "node:fs"; import path from "node:path";
const ROD = process.argv[2] || ".";
const fil = path.join(ROD, "functions/l/[[sti]].js");
let fejl0 = 0; const ok0 = (b, t) => { if (!b) { console.log("FEJL " + t); fejl0++; } };
const alle = []; (function g(d) { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? g(p) : alle.push(path.relative(ROD, p)); } })(path.join(ROD, "functions"));
ok0(alle.join("|") === "functions/l/[[sti]].js", "der ligger andre Pages Functions end functions/l/[[sti]].js: " + alle.join(", "));
let ruter = null; try { ruter = JSON.parse(fs.readFileSync(path.join(ROD, "_routes.json"), "utf8")); } catch (e) {}
ok0(ruter && JSON.stringify(ruter.include) === '["/l/*"]', "_routes.json mangler eller lader Cloudflare køre kode uden for /l/*");
if (fejl0) { console.log("SELE PROXYL FEJL: " + fejl0); process.exit(1); }
const src = fs.readFileSync(fil, "utf8");
const mod = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
let kald = [], svar = null, fejl = 0;
globalThis.fetch = async (u, o) => { kald.push([u, o && o.redirect]); if (svar === "kast") throw new Error("net"); return svar; };
const U = "0f8fad5b-d9cb-469f-a165-70867728950e", T = "a".repeat(32);
async function k(sti, metode = "GET") { kald = []; const d = sti.replace(/^\/l\//, "").split("/").filter(Boolean); return mod.onRequest({ request: new Request("https://b2b.energida.dk" + sti, { method: metode }), params: { sti: d } }); }
let n = 2; function ok(b, t) { n++; if (!b) { console.log("FEJL " + t); fejl++; } }
svar = new Response(null, { status: 302, headers: { Location: "https://energida.dk/plan", "Set-Cookie": "x=1", "Access-Control-Allow-Origin": "*" } });
let r = await k(`/l/k/${U}/${T}/0`);
ok(r.status === 302 && r.headers.get("Location") === "https://energida.dk/plan", "klik: 302 til det link, mail-spor gav");
ok(kald.length === 1 && kald[0][0] === `https://eikcvvppuphnananxcvp.supabase.co/functions/v1/mail-spor?s=${U}&t=${T}&a=k&i=0` && kald[0][1] === "manual", "klik: kun ét kald til mail-spor med s,t,a,i og redirect manual");
ok(!r.headers.get("Set-Cookie") && !r.headers.get("Access-Control-Allow-Origin") && /no-store/.test(r.headers.get("Cache-Control")), "klik: ingen andre headers sendes videre, no-store");
svar = new Response(new Uint8Array([71, 73, 70]), { status: 200, headers: { "Content-Type": "image/gif" } });
r = await k(`/l/o/${U}/${T}.gif`);
ok(r.status === 200 && r.headers.get("Content-Type") === "image/gif" && kald[0][0].endsWith(`s=${U}&t=${T}&a=o`), "pixel: gif tilbage, a=o uden i");
svar = new Response(null, { status: 302, headers: { Location: "javascript:alert(1)" } });
r = await k(`/l/k/${U}/${T}/1`);
ok(!r.headers.get("Location"), "klik: et Location, der ikke er https, sendes aldrig videre");
for (const s of ["/l/k/x/y/z", `/l/k/${U}/${T}/1000`, `/l/k/${U}/${T}`, `/l/o/${U}/${T}.png`, "/l/noget-andet", "/l/", `/l/k/${U}/${T}/0/ekstra`, `/l/k/${U}/${"g".repeat(32)}/0` ])
{ svar = new Response(null, { status: 302, headers: { Location: "https://ond.dk" } }); r = await k(s.split("?")[0]); ok(r.status === 302 && r.headers.get("Location") === "https://energida.dk/" && kald.length === 0, "fremmed sti → energida.dk, mail-spor kaldes ikke: " + s); }
svar = new Response(null, { status: 302, headers: { Location: "https://energida.dk/plan" } }); r = await k(`/l/k/${U}/${T}/0?u=https://ond.dk`.split("?")[0]); ok(!/ond\.dk/.test(kald[0][0]), "en ?u= i adressen sendes aldrig videre til mail-spor");
svar = new Response('{"code":"NOT_FOUND","message":"Requested function was not found"}', { status: 404, headers: { "Content-Type": "application/json" } });
r = await k(`/l/k/${U}/${T}/0`); ok(r.status === 302 && r.headers.get("Location") === "https://energida.dk/", "mail-spor ikke lagt op (404): klik → energida.dk, ingen Supabase-tekst");
svar = new Response('{"code":"NOT_FOUND"}', { status: 404 }); r = await k(`/l/o/${U}/${T}.gif`); ok(r.status === 204 && !(await r.text()), "mail-spor ikke lagt op (404): pixel → 204 uden tekst");
r = await k(`/l/k/${U}/${T}/0`, "POST"); ok(r.status === 405 && kald.length === 0, "POST → 405, intet kald");
svar = "kast"; r = await k(`/l/k/${U}/${T}/0`); ok(r.status === 302 && r.headers.get("Location") === "https://energida.dk/", "mail-spor nede: klik → energida.dk");
r = await k(`/l/o/${U}/${T}.gif`); ok(r.status === 204, "mail-spor nede: pixel → 204");
ok(!/service_role|SUPABASE_|Deno\.env|env\./.test(src), "ingen hemmeligheder eller miljøvariabler i filen");
if (fejl) { console.log("SELE PROXYL FEJL: " + fejl); process.exit(1); } else console.log("SELE PROXYL OK: " + n + " tjek — /l/k og /l/o til mail-spor, alt andet til energida.dk, ingen Supabase-tekst, kun /l/* kører kode");
