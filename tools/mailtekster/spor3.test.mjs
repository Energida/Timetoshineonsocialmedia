// SPOR3 · mail-spor v3 trin 1 · hentninger (rolletest nr. 1–12, 14). Kører uden net; basen er efterlignet, og rpc'en følger SQL-filens regler.
// Atomariteten (nr. 8) bevises i basen med SQL-prøven; her måles, at funktionen aldrig selv læser-og-skriver listen.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const ROD = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const KILDE = path.join(ROD, 'supabase', 'functions', 'mail-spor');
const KOER = path.join(path.dirname(fileURLToPath(import.meta.url)), '.koer-spor3-' + process.pid);
let n = 0; const fejl = []; const ok = (b, t) => { n++; if (!b) fejl.push(t); };
fs.rmSync(KOER, { recursive: true, force: true }); fs.mkdirSync(KOER, { recursive: true });
try {
  fs.writeFileSync(path.join(KOER, 'package.json'), '{"type":"module"}');
  fs.writeFileSync(path.join(KOER, 'sb.mjs'), 'export function createClient() { return globalThis.__db(); }');
  const kilde = fs.readFileSync(path.join(KILDE, 'index.ts'), 'utf8');
  fs.writeFileSync(path.join(KOER, 'fn.ts'), kilde.replace('"npm:@supabase/supabase-js@2"', '"./sb.mjs"'));
  let haandter = null; const NOEGLE = 'hemmelig-til-prøven';
  globalThis.Deno = { serve: (h) => { haandter = h; }, env: { get: (k) => ({ SUPABASE_URL: 'https://x.invalid', SUPABASE_SERVICE_ROLE_KEY: NOEGLE })[k] } };
  /* ---- efterlignet base med eget ur ---- */
  let NU = Date.parse('2026-12-30T10:00:00Z'); const RD = Date; globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(NU); } static now() { return NU; } };
  const iso = () => new RD(NU).toISOString();
  const DB = { mail_spor: [] }; const skriv = []; let rpcFejl = false;
  const q = (t) => { const f = []; let op = 'select', val = null, en = 0;
    const k = { select: () => k, eq: (c, v) => { f.push((r) => String(r[c]) === String(v)); return k; }, update: (v) => { op = 'update'; val = v; return k; }, maybeSingle: () => { en = 2; return k; },
      then: (a, b) => Promise.resolve(kor()).then(a, b) };
    const kor = () => { const ud = DB[t].filter((r) => f.every((g) => g(r))); if (op === 'update') { skriv.push(Object.keys(val)); ud.forEach((r) => Object.assign(r, val)); return { data: null, error: null }; }
      return { data: en ? (ud[0] ? JSON.parse(JSON.stringify(ud[0])) : null) : ud, error: null }; };
    return k; };
  const rpc = async (navn, p) => { skriv.push(['rpc:' + navn]); if (rpcFejl) return { data: null, error: { message: 'function does not exist' } };
    const r = DB.mail_spor.find((x) => x.id === p.p_id); if (!r || r.spores !== true) return { data: false, error: null }; const h = r.hentninger || (r.hentninger = []);
    if (h.length >= 20) return { data: false, error: null }; if (h.length && Date.parse(h[h.length - 1].at) > NU - 5000) return { data: false, error: null };
    h.push({ at: iso(), art: ['person', 'filter'].includes(p.p_art) ? p.p_art : 'ukendt' }); return { data: true, error: null }; };
  globalThis.__db = () => ({ from: q, rpc });
  await import(pathToFileURL(path.join(KOER, 'fn.ts')).href);
  const { createHmac } = await import('crypto'); const t = (id) => createHmac('sha256', NOEGLE).update('spor:' + id).digest('hex').slice(0, 32);
  const kald = async (qs, metode = 'GET') => { const r = await haandter(new Request('https://x.invalid/mail-spor?' + qs, { method: metode })); return { st: r.status, type: r.headers.get('content-type'), loc: r.headers.get('location') }; };
  const ny = (o) => { const r = Object.assign({ id: crypto.randomUUID(), spores: true, links: ['https://energida.dk/a'], klik: [], aabnet_at: null, klikket_at: null, sendt_at: '2026-12-30T09:59:55Z', hentninger: [] }, o || {}); DB.mail_spor.push(r); return r; };
  const px = (r, ekstra = '') => kald('s=' + r.id + '&t=' + t(r.id) + '&a=o' + ekstra);
  // 1–3 · underskrift og metode
  const A = ny(); let x = await kald('s=' + A.id + '&t=' + '0'.repeat(32) + '&a=o'); ok(x.st === 200 && /gif/.test(x.type) && !skriv.length, '1 · forkert underskrift skrev noget: ' + JSON.stringify(skriv));
  x = await kald('s=' + A.id + '&a=o', 'POST'); ok(x.st === 401 && !skriv.length, '2 · POST uden underskrift: ' + x.st);
  x = await kald('s=' + A.id + '&t=' + t(A.id) + '&a=o', 'POST'); ok(x.st === 405 && !skriv.length, '3 · POST med underskrift: ' + x.st);
  // 4–6 · hver hentning, 5 sek. imellem, aabnet_at som i dag
  x = await px(A); ok(x.st === 200 && A.aabnet_at === '2026-12-30T10:00:00.000Z' && A.hentninger.length === 1 && A.hentninger[0].art === 'ukendt', '4 · første hentning: ' + JSON.stringify([A.aabnet_at, A.hentninger]));
  NU += 3000; await px(A); ok(A.hentninger.length === 1, '5 · en hentning 3 sek. efter blev gemt');
  NU += 3000; await px(A); NU += 294000; await px(A);
  ok(A.hentninger.length === 3 && A.hentninger[1].at === '2026-12-30T10:00:06.000Z' && A.hentninger[2].at === '2026-12-30T10:05:00.000Z' && A.aabnet_at === '2026-12-30T10:00:00.000Z', '6 · tidlig og sen hentning: ' + JSON.stringify([A.aabnet_at, A.hentninger.map((h) => h.at)]));
  // 7 · højst 20
  const B = ny(); for (let i = 0; i < 25; i++) { NU += 6000; await px(B); } ok(B.hentninger.length === 20, '7 · mere end 20: ' + B.hentninger.length);
  // 8 · to på samme tid: præcis én
  const C = ny(); NU += 60000; await Promise.all([px(C), px(C)]); ok(C.hentninger.length === 1, '8 · to samtidige gav ' + C.hentninger.length);
  ok(!/hentninger\s*:/.test(kilde.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')) && /rpc\("mail_spor_hentning"/.test(kilde), '8 · funktionen læser og skriver selv listen (ikke atomart)');
  // 9 · art fra adressen ignoreres
  const D = ny(); await px(D, '&art=person'); ok(D.hentninger.length === 1 && D.hentninger[0].art === 'ukendt', '9 · art fra adressen blev godtaget: ' + JSON.stringify(D.hentninger));
  // 10 · uden spores
  const E = ny({ spores: false }); await px(E); ok(!E.aabnet_at && !E.hentninger.length, '10 · en række uden spores fik åbning/hentning');
  // 11 · klik som i dag
  const F = ny(); x = await kald('s=' + F.id + '&t=' + t(F.id) + '&a=k&i=0'); ok(x.st === 302 && x.loc === 'https://energida.dk/a' && F.klikket_at && F.aabnet_at && F.klik.length === 1 && !F.hentninger.length, '11 · klik ændret: ' + JSON.stringify([x.st, x.loc, F.klik, F.hentninger]));
  const F2 = ny({ spores: false }); await kald('s=' + F2.id + '&t=' + t(F2.id) + '&a=k&i=0'); ok(F2.klikket_at && !F2.aabnet_at, '11 · klik uden spores satte aabnet_at');
  // 12 · ukendt række
  const id12 = crypto.randomUUID(), foer = skriv.length; x = await kald('s=' + id12 + '&t=' + t(id12) + '&a=o'); ok(x.st === 200 && skriv.length === foer, '12 · ukendt række skrev noget');
  // rpc fejler (SQL ikke kørt): pixel og aabnet_at som v2
  rpcFejl = true; const G = ny(); x = await px(G); ok(x.st === 200 && /gif/.test(x.type) && G.aabnet_at, 'fejl i rpc ødelagde pixlen eller aabnet_at'); rpcFejl = false;
  // SQL-filen: atomar sætning, 5 sek., 20, kun spores, kun service_role
  const sql = fs.readFileSync(path.join(ROD, 'supabase', 'sql', '2026-12-30-spor-hentninger.sql'), 'utf8');
  ok(/update public\.mail_spor[\s\S]*hentninger = hentninger \|\|/.test(sql) && /spores = true/.test(sql) && /< 20/.test(sql) && /interval '5 seconds'/.test(sql), 'SQL · tilføjelsen er ikke én sætning med reglerne');
  ok(/revoke all on function public\.mail_spor_hentning\(uuid, text\) from public, anon, authenticated/.test(sql) && /grant execute[^;]*to service_role;/.test(sql) && !/security definer/i.test(sql), 'SQL · andre end service_role kan kalde funktionen');
  // 14 · appen læser ikke kolonnen (4064 uændret)
  const app = fs.readFileSync(path.join(ROD, 'index.html'), 'utf8'); ok(!/mail_spor[^\n]{0,300}hentninger|hentninger[^\n]{0,40}(aabnet|mail_spor)/.test(app), '14 · appen læser kolonnen hentninger');
} catch (e) { fejl.push('prøven stoppede: ' + (e && e.stack || e)); }
fs.rmSync(KOER, { recursive: true, force: true });
console.log(fejl.length ? 'SPOR3 FEJL: ' + fejl.length + ' af ' + n + '\n' + fejl.join('\n') : 'SPOR3 OK ' + n + ' tjek'); process.exit(fejl.length ? 1 : 0);
