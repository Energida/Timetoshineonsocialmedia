// SENDNU-ENS (Chef 1/1: »Idas ›Send nu‹ må ikke ændre sig. Vis med en prøve, at samme input giver samme Graph-kald og samme krop, linje for linje, før og efter.«)
// Kører den GAMLE mail-outlook (udgaven før PLANOUT = v9 på serveren) og den NYE (arbejdstræet) i Node med samme falske database og samme falske Graph,
// og optager hvert svar, hvert kald ud (adresse, metode, hoveder, krop) og hver databaseoperation (tabel, kæde af kald med værdier og filtre) som linjer. Linjerne skal være ens.
// Kun tidsstempler maskeres; id'er er faste (tæller), så også HMAC-underskrifterne i links og pixel sammenlignes.
// Faldet: en variant af den NYE, hvor »Send nu«s Graph-krop er ændret (saveToSentItems false), skal give forskel.
// Den gamle udgave ligger fast i tools/mailtekster/fast/mail-outlook-v9.ts.txt og skal have serverens v9-sha256 (målt af Chef 1/1); ellers stopper prøven.
// SENDNU-AFMELDT (Chef 2/1): linjen, hvor de afmeldte hentes, sammenlignes som »alle afmeldte → antal« (den nye henter side for side); alt andet linje for linje som før.
//   To nye forløb SKAL falde på v9 og bestå på den nye: »opslaget fejler« (udvalgte, gruppe og proev: intet sendt, ingen række, Idas besked ordret) og »1001 afmeldte« (den afmeldte efter de første 1000 får ikke mailen).
// Brug: node sendnuens.test.mjs [repo-rod] [gammel index.ts]
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath, pathToFileURL } from 'url';
const ROD = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const GAMMEL = process.argv[3] || path.join(ROD, 'tools', 'mailtekster', 'fast', 'mail-outlook-v9.ts.txt');
const V9 = '03d5d7a093a25d987ed068e0ed0cae17351a824d08dfbc71d322d3e3ce36763a';
const KILDE = path.join(ROD, 'supabase', 'functions', 'mail-outlook');
const KOER = path.join(path.dirname(fileURLToPath(import.meta.url)), '.koer-sendnu-' + process.pid);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const JWT = b64({ alg: 'HS256' }) + '.' + b64({ role: 'authenticated', sub: 'ida' }) + '.u';
const maske = (s) => String(s).replace(/\d{4}-\d\d-\d\dT\d\d(:|%3A)\d\d(:|%3A)\d\d(\.\d+)?Z/g, '<TID>');

let S = null;
function nyS(o = {}) {
  let n = 0; const id = () => '00000000-0000-4000-8000-' + String(++n).padStart(12, '0');
  const kontakter = [
    { id: id(), email: 'Anna.Holm@Eksempel.INVALID', status: 'Kunde', source: '', kontaktperson: 'Anna Holm', kunde: 'Butik A', mail_ok: true, spor_ok: true },
    { id: id(), email: 'bo@eksempel.invalid', status: 'Lead', source: '', kontaktperson: 'Bo Dam', kunde: 'Butik B', mail_ok: null, spor_ok: false },
    { id: id(), email: 'cille@eksempel.invalid', status: 'Lead', source: '', kontaktperson: 'Cille', kunde: 'Butik C', mail_ok: true, spor_ok: false },
    { id: id(), email: 'dorte@eksempel.invalid', status: 'Kunde', source: '', kontaktperson: '', kunde: 'Butik D', mail_ok: true, spor_ok: true },
    { id: id(), email: 'ikke-en-mail', status: 'Kunde', source: '', kontaktperson: 'Erik', kunde: 'Butik E', mail_ok: true, spor_ok: false },
    { id: id(), email: 'frede@eksempel.invalid', status: 'Kunde', source: '', kontaktperson: 'Frede F', kunde: 'Butik F', mail_ok: true, spor_ok: false },
    { id: id(), email: 'gitte@eksempel.invalid', status: '', source: 'Gamle kunder', kontaktperson: 'Gitte G', kunde: 'Butik G', mail_ok: null, spor_ok: true },
  ];
  const T = { contacts: kontakter, mail_afmeldt: [{ email: 'Frede@eksempel.invalid' }], mail_outlook: [], mail_spor: [],
    mail_signatur: ['foto', 'ikon-telefon', 'ikon-mail', 'ikon-web', 'logo'].map((navn) => ({ navn, type: 'image/png', data: 'B'.repeat(100) + Buffer.from(navn).toString('base64').replace(/=/g, '') })) };
  return Object.assign({ T, id, spor: [], admin: true, bruger: true, tokenFejl: false, graphSvar: () => 202 }, o);
}
function from(t) {
  const kald = []; const q = { op: 'select', v: null, f: [], enkelt: false, tael: false, hoved: false };
  const k = {}; const rec = (m, a) => kald.push(m + '(' + maske(JSON.stringify(a)) + ')');
  k.select = (c, o) => { rec('select', [c, o]); if (q.op === 'select') { q.tael = !!(o && o.count); q.hoved = !!(o && o.head); } return k; };
  k.insert = (v) => { rec('insert', [v]); q.op = 'insert'; q.v = v; return k; }; k.update = (v) => { rec('update', [v]); q.op = 'update'; q.v = v; return k; };
  k.eq = (c, v) => { rec('eq', [c, v]); q.f.push((r) => String(r[c]) === String(v)); return k; };
  k.in = (c, l) => { rec('in', [c, l]); q.f.push((r) => l.map(String).includes(String(r[c]))); return k; };
  k.gte = (c, v) => { rec('gte', [c, v]); q.f.push((r) => r[c] != null && r[c] >= v); return k; };
  k.is = (c, v) => { rec('is', [c, v]); q.f.push((r) => r[c] == v); return k; };
  k.not = (c, op, v) => { rec('not', [c, op, v]); q.f.push((r) => r[c] != null); return k; };
  k.order = (c) => { rec('order', [c]); q.ord = c; return k; }; k.limit = (n) => { rec('limit', [n]); q.lim = n; return k; };
  k.single = () => { rec('single', []); q.enkelt = true; return k; }; k.maybeSingle = () => { rec('maybeSingle', []); q.enkelt = true; return k; };
  k.then = (a, b) => Promise.resolve().then(() => { const tab = S.T[t] = S.T[t] || []; const m = (r) => q.f.every((f) => f(r)); let d;
    if (q.op === 'insert') { const r = Object.assign({ id: S.id() }, JSON.parse(JSON.stringify(q.v))); tab.push(r); d = [r]; }
    else if (q.op === 'update') { d = tab.filter(m); d.forEach((r) => Object.assign(r, JSON.parse(JSON.stringify(q.v)))); }
    else { d = tab.filter(m);
      if (t === 'mail_afmeldt') { if (S.afmFejl) { S.spor.push('db ' + t + ' ' + kald.join('.') + ' → FEJL'); return { data: null, error: { message: 'nede (prøvens indgreb)' } }; }
        if (q.ord) d = d.slice().sort((x, y) => (x[q.ord] < y[q.ord] ? -1 : 1)); d = d.slice(0, q.lim != null ? Math.min(q.lim, 1000) : 1000); } }   /* som live: højst 1000 rækker pr. kald */
    const kopi = JSON.parse(JSON.stringify(d)); S.spor.push('db ' + t + ' ' + kald.join('.') + ' → ' + d.length);
    if (q.tael) return { data: q.hoved ? null : kopi, count: kopi.length, error: null };
    return { data: q.enkelt ? (kopi[0] || null) : kopi, error: null }; }).then(a, b);
  return k;
}
const alleId = (T) => T.contacts.map((k) => k.id);
const SCENARIER = [
  ['Send nu · udvalgte (kunde, lead uden ja, lead med ja, uden fornavn, ugyldig, afmeldt, gammel kunde)', () => nyS(), (T) => ({ emne: 'Godt nytår', tekst: 'Hej {fornavn},\n\nSe https://energida.dk/nyt her.\n\nKh Ida', til: 'udvalgte', kontakter: alleId(T) })],
  ['Send nu · gruppe (alle) med afmeldingssætning', () => nyS(), (T) => ({ emne: 'Nyt fra Energida', tekst: 'Hej {fornavn}\n\nTekst.', til: 'alle', kontakter: alleId(T) })],
  ['Send nu · kun mig', () => nyS(), () => ({ emne: 'Prøv selv', tekst: 'Hej {fornavn}', til: 'mig', kontakter: [] })],
  ['Send nu · proev (kun tal)', () => nyS(), (T) => ({ emne: 'x', tekst: 'y', til: 'udvalgte', kontakter: alleId(T), proev: true })],
  ['Send en prøve til mig (art proeve)', () => nyS(), (T) => ({ art: 'proeve', emne: 'Prøve', tekst: 'Hej {fornavn}', til: 'udvalgte', kontakter: [T.contacts[0].id] })],
  ['Send nu · Graph 500 for én', () => nyS({ graphSvar: (n) => (n === 2 ? 500 : 202) }), (T) => ({ emne: 'E', tekst: 'Hej {fornavn}', til: 'udvalgte', kontakter: alleId(T) })],
  ['Send nu · intet token', () => nyS({ tokenFejl: true }), (T) => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: [T.contacts[0].id] })],
  ['Send nu · signaturen mangler', () => { const s = nyS(); s.T.mail_signatur = s.T.mail_signatur.slice(1); return s; }, (T) => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: [T.contacts[0].id] })],
  ['Send nu · døgnloftet', () => { const s = nyS(); for (let i = 0; i < 279; i++) s.T.mail_spor.push({ id: 'g' + i, mail_id: 'g', email: 'g' + i + '@x.invalid', sendt_at: new Date().toISOString() }); return s; }, (T) => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: alleId(T) })],
  ['Send nu · over 40', () => { const s = nyS(); for (let i = 0; i < 45; i++) s.T.contacts.push({ id: s.id(), email: 'k' + i + '@x.invalid', status: 'Kunde', source: '', kontaktperson: 'K' + i, mail_ok: true }); return s; }, (T) => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: alleId(T) })],
  ['Send nu · uden emne', () => nyS(), () => ({ emne: '', tekst: 'T', til: 'udvalgte', kontakter: [] })],
  ['Send nu · ingen modtagere', () => nyS(), () => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: [] })],
  ['Send nu · ikke admin', () => nyS({ admin: false }), (T) => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: [T.contacts[0].id] })],
  ['Send nu · ugyldigt login', () => nyS({ bruger: false }), (T) => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: [T.contacts[0].id] })],
  ['Send nu · uden login', () => nyS(), (T) => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: [T.contacts[0].id] }), ''],
  ['Svar (art svar)', () => { const s = nyS(); s.T.mail_spor.push({ id: 's1', mail_id: '00000000-0000-4000-8000-000000000999', email: 'anna.holm@eksempel.invalid', graph_samtale_id: 'sam1', graph_besked_id: '<b1>', svaret_at: null, sendt_at: '2027-01-01T10:00:00Z' }); return s; }, () => ({ art: 'svar', mail_id: '00000000-0000-4000-8000-000000000999' })],
  ['Åbn (art aabn)', () => { const s = nyS(); s.T.mail_spor.push({ id: '00000000-0000-4000-8000-000000000998', mail_id: 'm', email: 'anna.holm@eksempel.invalid', graph_samtale_id: 'sam1', graph_besked_id: '<b1>', svaret_at: '2027-01-01T11:00:00Z', sendt_at: '2027-01-01T10:00:00Z' }); return s; }, () => ({ art: 'aabn', spor_id: '00000000-0000-4000-8000-000000000998' })],
];
const AFMELDT_DEL = /^db mail_afmeldt .* → (\d+)$/;
const ensLinje = (l) => String(l).replace(AFMELDT_DEL, 'db mail_afmeldt <alle afmeldte> → $1');
/* SENDNU-AFMELDT: de nye forløb (skal falde på v9, bestå på den nye) */
const BESKED = 'Kunne ikke hente de afmeldte. Ingen har fået mailen. Prøv igen.';
async function afmeldtProve(h) {
  const fund = []; let m = 0; const ok = (b, t) => { m++; if (!b) fund.push(t); };
  for (const [navn, krop] of [['udvalgte', (T) => ({ emne: 'E', tekst: 'Hej {fornavn}', til: 'udvalgte', kontakter: alleId(T) })], ['gruppe (alle)', (T) => ({ emne: 'E', tekst: 'Hej {fornavn}', til: 'alle', kontakter: alleId(T) })], ['proev', (T) => ({ emne: 'E', tekst: 'T', til: 'udvalgte', kontakter: alleId(T), proev: true })]]) {
    S = nyS({ afmFejl: true }); const r = await h(new Request('https://x.invalid/', { method: 'POST', headers: { Authorization: 'Bearer ' + JWT }, body: JSON.stringify(krop(S.T)) })); const j = await r.json();
    const skrev = S.spor.filter((l) => /^db mail_(outlook|spor) .*insert/.test(l)).length, sendt = S.spor.filter((l) => /\/sendMail /.test(l)).length;
    ok(!sendt && !skrev && j.fejl === BESKED && r.status >= 400, 'opslaget fejler · ' + navn + ': ' + sendt + ' sendt, ' + skrev + ' rækker, svar ' + r.status + ' ' + JSON.stringify(j).slice(0, 120));
  }
  S = nyS(); for (let i = 0; i < 1000; i++) S.T.mail_afmeldt.push({ email: 'a' + String(i).padStart(4, '0') + '@eksempel.invalid' }); S.T.mail_afmeldt.push({ email: 'zz-cille@eksempel.invalid' });
  S.T.contacts.find((k) => k.email === 'cille@eksempel.invalid').email = 'zz-cille@eksempel.invalid';
  const r = await h(new Request('https://x.invalid/', { method: 'POST', headers: { Authorization: 'Bearer ' + JWT }, body: JSON.stringify({ emne: 'E', tekst: 'Hej {fornavn}', til: 'udvalgte', kontakter: alleId(S.T) }) }));
  const til = S.spor.filter((l) => /\/sendMail /.test(l)).map((l) => (/"address":"([^"]+)"\}\}\]/.exec(l) || [])[1]).filter(Boolean);
  ok(r.status === 200 && !til.some((x) => /zz-cille/.test(x)) && til.length >= 1, '1001 afmeldte: den afmeldte efter de første 1000 fik mailen (' + til.join(',') + ')');
  return { m, fund };
}
async function indlaes(navn, kode) { const f = path.join(KOER, 'fn-' + navn + '.ts'); fs.writeFileSync(f, kode.replace('"npm:@supabase/supabase-js@2"', '"./sb.mjs"')); let h = null; globalThis.Deno.serve = (x) => { h = x; }; await import(pathToFileURL(f).href); return h; }
async function optag(h) {
  const ud = [];
  for (const [navn, lav, krop, tok] of SCENARIER) {
    S = lav(); const k = krop(S.T); const t = tok === undefined ? JWT : tok;
    const r = await h(new Request('https://x.invalid/', { method: 'POST', headers: t ? { Authorization: 'Bearer ' + t } : {}, body: JSON.stringify(k) }));
    ud.push('## ' + navn); S.spor.forEach((l) => ud.push(l)); ud.push('svar ' + r.status + ' ' + maske(await r.text()));
  }
  return ud;
}
const fejl = []; const setT = globalThis.setTimeout;
fs.rmSync(KOER, { recursive: true, force: true }); fs.mkdirSync(KOER, { recursive: true });
try {
  if (!fs.existsSync(GAMMEL)) throw new Error('den gamle index.ts mangler: ' + GAMMEL);
  if (!process.argv[3] && crypto.createHash('sha256').update(fs.readFileSync(GAMMEL)).digest('hex') !== V9) throw new Error('den faste v9-kopi har ikke serverens sha256 ' + V9);
  fs.copyFileSync(path.join(KILDE, 'krop.js'), path.join(KOER, 'krop.js'));
  fs.writeFileSync(path.join(KOER, 'package.json'), '{"type":"module"}');
  fs.writeFileSync(path.join(KOER, 'sb.mjs'), 'export function createClient(_u, noegle, o) { return globalThis.__klient(noegle, o); }');
  globalThis.Deno = { serve: () => {}, env: { get: (k) => ({ SUPABASE_URL: 'https://x.invalid', SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'sr-til-proeven', GRAPH_TENANT_ID: 't', GRAPH_CLIENT_ID: 'c', GRAPH_CLIENT_SECRET: 's', BREVO_API_KEY: 'b' })[k] } };
  globalThis.setTimeout = (f, _ms) => setT(f, 0);
  globalThis.__klient = (noegle, o) => { S.spor.push('klient ' + noegle + ' ' + JSON.stringify(o || null));
    return { auth: { getUser: async (j) => { S.spor.push('getUser ' + j); return S.bruger ? { data: { user: { email: 'Ida@Eksempel.invalid' } }, error: null } : { data: null, error: { message: 'nej' } }; } },
      rpc: async (f) => { S.spor.push('rpc ' + f); return { data: S.admin, error: null }; }, from: (t) => from(t) }; };
  globalThis.fetch = async (u, o) => { u = String(u); const body = o && o.body ? (typeof o.body === 'string' ? o.body : '[form ' + String(o.body) + ']') : '';
    S.spor.push('fetch ' + ((o && o.method) || 'GET') + ' ' + maske(u) + ' ' + maske(JSON.stringify((o && o.headers) || {})) + ' ' + maske(body));
    if (/login\.microsoftonline/.test(u)) return S.tokenFejl ? new Response('{}', { status: 500 }) : new Response(JSON.stringify({ access_token: 'tok' }), { status: 200 });
    if (/\/sendMail$/.test(u)) return new Response('', { status: S.graphSvar(S.spor.filter((l) => /\/sendMail /.test(l)).length) });
    if (/sentitems\/messages/.test(u)) return new Response(JSON.stringify({ value: [{ subject: 'Godt nytår', conversationId: 'c1', internetMessageId: '<m1>', toRecipients: [{ emailAddress: { address: 'anna.holm@eksempel.invalid' } }] }] }), { status: 200 });
    if (/mailFolders\/sentitems\?/.test(u)) return new Response(JSON.stringify({ id: 'SENDT' }), { status: 200 });
    if (/\/messages\?/.test(u)) return new Response(JSON.stringify({ value: [{ from: { emailAddress: { address: 'anna.holm@eksempel.invalid' } }, receivedDateTime: '2027-01-01T12:00:00Z', internetMessageId: '<svar>', parentFolderId: 'INDBAKKE', subject: 'SV: Godt nytår', webLink: 'https://outlook.office365.com/owa/?ItemID=AAA&exvsurl=1' }] }), { status: 200 });
    return new Response('{}', { status: 200 }); };
  const ny = fs.readFileSync(path.join(KILDE, 'index.ts'), 'utf8');
  const a = await optag(await indlaes('gammel', fs.readFileSync(GAMMEL, 'utf8')));
  const b = await optag(await indlaes('ny', ny));
  const graf = a.filter((l) => /\/sendMail /.test(l)).length;
  const forskel = []; for (let i = 0; i < Math.max(a.length, b.length); i++) if (ensLinje(a[i]) !== ensLinje(b[i])) forskel.push((i + 1) + ': FØR ' + String(a[i]).slice(0, 160) + '\n     EFTER ' + String(b[i]).slice(0, 160));
  if (forskel.length) fejl.push(forskel.length + ' linjer er forskellige:\n' + forskel.slice(0, 6).join('\n'));
  if (a.length < 100 || graf < 8) fejl.push('prøven optog for lidt (' + a.length + ' linjer, ' + graf + ' Graph-afsendelser)');
  console.log('SENDNU-ENS: ' + a.length + ' linjer før, ' + b.length + ' efter, ' + graf + ' Graph-afsendelser med hele kroppen, ' + SCENARIER.length + ' forløb · forskellige linjer: ' + forskel.length);
  const fra = 'saveToSentItems: true }) });\n    if (r.status !== 202) { fejl++;';
  if (ny.split(fra).length !== 2) fejl.push('faldet: stykket i »Send nu« findes ikke præcis én gang — prøven er forældet');
  else { const c = await optag(await indlaes('fald', ny.replace(fra, 'saveToSentItems: false }) });\n    if (r.status !== 202) { fejl++;'))); let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== c[i]) n++;
    if (!n) fejl.push('faldet: en ændret »Send nu«-krop gav ingen forskel'); else console.log('SENDNU-ENS FALD: »saveToSentItems: false« i Send nu gav ' + n + ' forskellige linjer'); }
  { const hg = await indlaes('gammel-afm', fs.readFileSync(GAMMEL, 'utf8')), hn = await indlaes('ny-afm', ny);
    const rg = await afmeldtProve(hg), rn = await afmeldtProve(hn);
    if (!rg.fund.length) fejl.push('SENDNU-AFMELDT: de nye forløb faldt IKKE på v9 — de måler ikke det, de skal');
    rn.fund.forEach((f) => fejl.push('SENDNU-AFMELDT: ' + f));
    console.log('SENDNU-AFMELDT: v9 ' + rg.fund.length + ' af ' + rg.m + ' faldt (' + rg.fund.map((f) => f.slice(0, 70)).join(' | ') + ') · ny ' + (rg.m - 0 - rn.fund.length) + ' af ' + rn.m + ' bestået'); }
  if (process.env.SENDNU_UD) { fs.writeFileSync(process.env.SENDNU_UD + '.foer.txt', a.join('\n') + '\n'); fs.writeFileSync(process.env.SENDNU_UD + '.efter.txt', b.join('\n') + '\n'); }
} catch (e) { fejl.push('prøven stoppede: ' + (e && e.stack || e)); }
globalThis.setTimeout = setT; fs.rmSync(KOER, { recursive: true, force: true });
console.log(fejl.length ? 'SENDNU-ENS FEJL:\n' + fejl.join('\n') : 'SENDNU-ENS OK'); process.exit(fejl.length ? 1 : 0);
