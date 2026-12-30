// MAKS40 (Chef 30/12, MÅLT: én mail tog 2,3 sek., Supabase afbryder efter 150 sek. ≈ 65 modtagere → »kunne ikke sendes«, selv om mange fik den, og et nyt tryk sender dobbelt).
// Kører mail-outlooks RIGTIGE index.ts i Node (typerne strippes) med en efterlignet database og en efterlignet Microsoft Graph. Intet net, intet skrives nogen steder.
// 1 · 41 og 152 rigtige modtagere afvises med 400 og den klare tekst, FØR noget gemmes, og uden ét kald til Microsoft (heller ikke login)
// 2 · 40 sendes: 40 mails, hver med præcis én adresse i Til og ingen cc/bcc  3 · 41 kontakter, hvoraf én er uden mail = 40 rigtige → sendes (det er modtagerne, der tælles)
// 4 · »Kun mig«, prøvetællingen (proev) og »Send en prøve til mig« virker som før  5 · uden login 401, ikke-admin 403
// Brug: node maks40.test.mjs [repo-rod]   (uden rod: dette repo)
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const ROD = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const KILDE = path.join(ROD, 'supabase', 'functions', 'mail-outlook');
const KOER = path.join(path.dirname(fileURLToPath(import.meta.url)), '.koer-maks40-' + process.pid);
let n = 0; const fejl = []; const ok = (b, t) => { n++; if (!b) fejl.push(t); };
fs.rmSync(KOER, { recursive: true, force: true }); fs.mkdirSync(KOER, { recursive: true });
try {
  fs.copyFileSync(path.join(KILDE, 'krop.js'), path.join(KOER, 'krop.js'));
  fs.writeFileSync(path.join(KOER, 'package.json'), '{"type":"module"}');
  fs.writeFileSync(path.join(KOER, 'sb.mjs'), 'export function createClient() { return globalThis.__db(); }');
  fs.writeFileSync(path.join(KOER, 'fn.ts'), fs.readFileSync(path.join(KILDE, 'index.ts'), 'utf8').replace('"npm:@supabase/supabase-js@2"', '"./sb.mjs"'));
  let haandter = null, S = null;
  globalThis.Deno = { serve: (h) => { haandter = h; }, env: { get: (k) => ({ SUPABASE_URL: 'https://x.invalid', SUPABASE_ANON_KEY: 'a', SUPABASE_SERVICE_ROLE_KEY: 'hemmelig-til-prøven', GRAPH_TENANT_ID: 't', GRAPH_CLIENT_ID: 'c', GRAPH_CLIENT_SECRET: 's' })[k] } };
  const setT = globalThis.setTimeout; globalThis.setTimeout = (f, ms) => setT(f, 0);
  const PNG = 'A'.repeat(120);
  const nyS = (kontakter, admin = true) => ({ kontakter, admin, skrevet: [], graph: [], login: 0 });
  globalThis.__db = () => ({
    auth: { getUser: async () => ({ data: { user: { email: 'ida@eksempel.invalid' } }, error: null }) },
    rpc: async () => ({ data: S.admin, error: null }),
    from: (t) => { const q = { t, op: 'select' }; const k = {};
      ['select', 'in', 'eq', 'not', 'gte', 'order', 'limit', 'is', 'maybeSingle'].forEach((m) => { k[m] = () => k; });
      k.insert = (v) => { q.op = 'insert'; S.skrevet.push(t + '.insert'); return k; }; k.update = (v) => { q.op = 'update'; S.skrevet.push(t + '.update'); return k; };
      k.single = () => k;
      k.then = (a, b) => { let d = [];
        if (t === 'contacts') d = S.kontakter; else if (t === 'mail_signatur') d = ['foto', 'ikon-telefon', 'ikon-mail', 'ikon-web', 'logo'].map((navn) => ({ navn, type: 'image/png', data: PNG }));
        if (q.op === 'insert') d = { id: crypto.randomUUID() }; if (q.op === 'update') d = [{ id: 'x' }];
        return Promise.resolve({ data: d, error: null, count: 0 }).then(a, b); };
      return k; } });
  globalThis.fetch = async (u, o) => { u = String(u);
    if (/login\.microsoftonline/.test(u)) { S.login++; return new Response(JSON.stringify({ access_token: 'tok' }), { status: 200 }); }
    if (/\/sendMail$/.test(u)) { S.graph.push(JSON.parse(o.body)); return new Response('', { status: 202 }); }
    return new Response(JSON.stringify({ value: [] }), { status: 200 }); };
  await import(pathToFileURL(path.join(KOER, 'fn.ts')).href);
  ok(typeof haandter === 'function', 'funktionen startede ikke');
  const kald = async (krop, jwt = 'jwt') => { const r = await haandter(new Request('https://x.invalid/', { method: 'POST', headers: jwt ? { Authorization: 'Bearer ' + jwt } : {}, body: JSON.stringify(krop) })); return { st: r.status, j: await r.json() }; };
  const kon = (antal, udenMail = 0) => Array.from({ length: antal }, (_, i) => ({ id: crypto.randomUUID(), email: i < udenMail ? '' : 'p' + i + '@eksempel.invalid', status: 'Kunde', source: '', kontaktperson: 'Person ' + i, kunde: 'Butik ' + i, mail_ok: true, spor_ok: false }));
  const send = (k, ekstra = {}) => kald(Object.assign({ emne: 'Godt nytår', tekst: 'Hej {fornavn},\n\nVi ses.', til: 'udvalgte', kontakter: k.map((x) => x.id) }, ekstra));
  const TEKST = 'Højst 40 modtagere ad gangen lige nu. Intet er sendt.';
  for (const antal of [41, 152]) {
    S = nyS(kon(antal)); const r = await send(S.kontakter);
    ok(r.st === 400 && r.j.fejl === TEKST, antal + ' modtagere: ' + r.st + ' ' + JSON.stringify(r.j));
    ok(!S.skrevet.length, antal + ' modtagere: ' + S.skrevet.length + ' skrivninger før afvisningen (første: ' + S.skrevet[0] + ')');
    ok(!S.graph.length && !S.login, antal + ' modtagere: Microsoft blev kaldt (' + S.graph.length + ' mails, ' + S.login + ' login)');
  }
  S = nyS(kon(40)); let r = await send(S.kontakter);
  ok(r.st === 200 && r.j.sendt === 40, '40 modtagere sendes ikke: ' + r.st + ' ' + JSON.stringify(r.j));
  ok(S.graph.length === 40 && S.graph.every((g) => g.message.toRecipients.length === 1 && !g.message.ccRecipients && !g.message.bccRecipients), '40: ikke præcis én adresse i Til / cc eller bcc');
  ok(new Set(S.graph.map((g) => g.message.toRecipients[0].emailAddress.address)).size === 40, '40: en adresse fik den to gange');
  S = nyS(kon(41, 1)); r = await send(S.kontakter);
  ok(r.st === 200 && r.j.sendt === 40, '41 kontakter, én uden mail (= 40 rigtige) blev afvist: ' + r.st + ' ' + JSON.stringify(r.j));
  S = nyS(kon(152)); r = await send(S.kontakter, { proev: true });
  ok(r.st === 200 && r.j.faar === 152 && !S.graph.length, 'prøvetællingen (proev) virker ikke som før: ' + JSON.stringify(r.j));
  S = nyS([]); r = await kald({ emne: 'Prøve', tekst: 'Hej', til: 'mig' });
  ok(r.st === 200 && r.j.sendt === 1 && S.graph.length === 1, '»Kun mig« virker ikke: ' + JSON.stringify(r.j));
  S = nyS(kon(1)); r = await kald({ art: 'proeve', emne: 'Prøve', tekst: 'Hej', kontakter: [S.kontakter[0].id] });
  ok(r.st === 200 && S.graph.length === 1 && S.graph[0].message.toRecipients[0].emailAddress.address === 'ida@eksempel.invalid', '»Send en prøve til mig« virker ikke: ' + JSON.stringify(r.j));
  S = nyS(kon(41)); r = await send(S.kontakter, {}); r = await kald({ emne: 'x', tekst: 'y', til: 'udvalgte', kontakter: [] }, '');
  ok(r.st === 401, 'uden login: ' + r.st);
  S = nyS(kon(5), false); r = await send(S.kontakter);
  ok(r.st === 403 && !S.graph.length, 'ikke-admin: ' + r.st);
} catch (e) { fejl.push('prøven stoppede: ' + (e && e.stack || e)); }
fs.rmSync(KOER, { recursive: true, force: true });
console.log(fejl.length ? 'MAKS40 FEJL: ' + fejl.length + ' af ' + n + '\n' + fejl.slice(0, 8).join('\n') : 'MAKS40 OK ' + n + ' tjek'); process.exit(fejl.length ? 1 : 0);
