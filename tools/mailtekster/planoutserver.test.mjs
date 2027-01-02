// PLANOUTSERVER (Chef 1/1; buddet planlaeg-ny-mail.md › Spærrer og Brugtabel; Chefs tre huller i den gamle vej mail_planlagt + mail-ur).
// Kører mail-outlooks RIGTIGE index.ts i Node (typerne strippes) med en falsk database (med unikt indeks på mail_spor (mail_id, email), som på live) og et falsk Microsoft Graph og Brevo.
// Intet net, intet skrives nogen steder. Hvert punkt køres på den rigtige kode (skal bestå) og på en variant, hvor netop det punkt er fjernet (skal falde):
//   ADGANG      kun uret: uden login, appens nøgle, kunde og admin → 401 på art "plan"; uret med nøglen eller et service_role-JWT for projektet → 200; krop med modtagere/tekst → 400
//   PROEV       uret med proev: kun tal, intet skrevet, intet sendt
//   ATOMISK     to kørsler samtidig: kun den ene tager planen, og ingen får mailen to gange
//   PORTIONER   100 modtagere → 40 + 40 + 20 i tre kørsler, så »sendt«
//   TEKST1      teksten rettes i planen efter portion 1 → portion 2 og 3 får stadig den første tekst (Chef a)
//   HALVT       kørslen dør midt i portionen → planen står »sender«; efter 10 min tager uret den op igen (Chefs hul 1) og sender KUN til dem uden mail_spor-række; den uvisse sendes aldrig igen
//   AFMELDT     afmeldt efter Planlæg → ikke sendt, talt som afmeldt
//   FORNAVN     {fornavn} i teksten og kontakt uden fornavn → springes over, talt
//   SMAA        adresser skrives med små bogstaver; samme adresse med store/små bogstaver får mailen én gang
//   DOEGN       døgnloftet 280: sender op til loftet, holder pause (naeste_kl), status bliver »sender«
//   MS3         intet token fra Microsoft: forsøg 1, 2, 3 → »fejl« med årsagen og præcis én intern besked til kontakt@ via Brevo
//   GRAPH5XX    Graph svarer 503 midt i: portionen stopper, modtageren står med fejl og sendes ikke igen automatisk; de øvrige sendes i næste kørsel
//   ANNULLER    annulleret midt i portionen: ingen nye mail_spor-rækker, det sendte bliver stående
//   PROEVIGEN   »Prøv igen« efter delvis (admin: delvis → venter): kun modtageren med fejl får mailen igen; den usikre og de sendte får den ikke (Chef 1/1)
//   SIGNATUR    mangler signaturen: »fejl«, før noget sendes, og den interne besked
//   LISTEFEJL   (Chef 2/1) kan afmeldte, mail_spor eller døgntællingen ikke læses: intet sendes, planen låses op, og næste slag sender (afmeldte får den aldrig)
//   AFMSIDE     (Chef 2/1) 1.500 afmeldte: ALLE læses side for side — den afmeldte efter de første 1.000 får ikke mailen (den falske base giver højst 1.000 rækker pr. kald, som live)
//   TID         (Chef 2/1) efter 100 s tages ingen ny modtager: 40 modtagere á 3 s → 34 i første kørsel (status »sender«, naeste_kl sat), resten i næste, så »sendt«
//   --- r3 (Sikkerhedschefens liste 2/1; den falske base har nu de samme påkrævede kolonner som live) ---
//   PLANAF      kopien i mail_outlook gemmes (sendt_af = planens oprettet_af; uret har ingen auth.uid()), og mailen går ud
//   USIKKER     500, 502, 504, netfejl og timeout fra Microsoft: modtageren står usikker og får ALDRIG mailen igen — heller ikke efter »Prøv igen«
//   NUL         0 sendte bliver aldrig »sendt«: alle sprunget over eller tom liste = »fejl« med »Ingen kunne få mailen«
//   SEN         mere end 6 timer forsinket: sendes ikke, »fejl« med »Blev ikke sendt til tiden«; efter et bevidst »Prøv igen« (proev_igen_kl) sendes den
//   KONTAKTID   samme kontakt får aldrig mailen to gange, selv om adressen rettes mellem portionerne
//   ANNULFEJL   annulleret, lige før planen ender i »fejl«: ingen intern besked, intet skrevet
//   FORSOEG     alle fejlveje (kontakter, kopi, netfejl) tæller; efter 3 forsøg »fejl« med beskeden — intet hænger i »sender«
//   --- r4 (Chef 2/1) ---
//   EVIG        mail_spor-insert fejler af en anden grund end 23505, eller en hel portion giver ingen fremgang: tæller som svigt, »fejl« efter 3 — aldrig i ring hvert 5. min.
//   EVIGIGEN    samme ved »Prøv igen«: fejler opdateringen af den gamle række, tæller det som svigt
//   DELVIS      ender et svigt efter 3 forsøg, og nogen har fået mailen: »delvis« med samme besked
//   VEDIKKE     0 sendt, men usikre: »Ved ikke, om mailen kom frem« (planen og den interne mail)
//   AFMGLID     de afmeldte hentes side for side med gte på sidste adresse: en afmelding, der fjernes imens, skubber ingen ud af listen
//   AFMSTOP     en fuld side uden ny adresse: listen stoppes, intet sendes
//   --- r4 (Sikkerhedschefen 2/1, efter at have læst r3) ---
//   SENPAUSE    6-timers-grænsen gælder også en plan, der står »sender« efter døgnloftets pause (naeste_kl); nogen fik mailen = »delvis«, »Blev ikke sendt til tiden«
//   DOEDTAL     en død kørsel slutter med tallene fra mail_spor (15 fik mailen = 15, ikke 0 af 0)
//   TAELFEJL    kan mail_spor ikke tælles, står der »Ved ikke, hvor mange der fik mailen« — aldrig 0
//   SENDTFOER   sendt_at skrives lige efter 202, før opslaget i Sendt (som får 10 s)
//   UVENTET     en uventet fejl viser kun »Noget gik galt hos os«; loggen har hverken adresser eller id'er
//   SRPERSON    service_role-tjekket slår en bruger op, der ikke findes (nul-uuid): intet persondata i svaret
//   SQLTEKST    fortryd-2 låser tabellen før optællingen · rolletesten sætter forsoeg = 2, afviser user_metadata.rolle = 'admin' og svarer i ÉN select · hovedets linje 5 nævner sletningen og Auth
//   --- r5 (Chef 2/1, efter at have læst 4f9a4c2d) ---
//   UKENDTTAL   kan mail_spor ikke tælles, står der »Sendt: ukendt« i mailen til Ida — aldrig »0 af 0«
//   FEMTENAF    efter en død første kørsel: »Sendt: 15 af 20« (totalen er kontakter_laast), aldrig »15 af 0«
//   RING20      løber de 100 s ud, før første modtager nås, tæller det som svigt: 20 slag ender i »fejl« med besked, ikke »sender« med 0 forsøg
//   LANGSOM250  en langsom plan på 250 (100 s pr. portion) med fremgang hver gang bliver stadig »sendt«
//   KOPIANNUL   (Chef 2/1) annulleret, lige da kopien er lavet: den tomme række i mail_outlook slettes igen (ingen mail_spor peger på den), intet sendt
// Brug: node planoutserver.test.mjs [repo-rod]
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const ROD = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const KILDE = path.join(ROD, 'supabase', 'functions', 'mail-outlook');
const KOER = path.join(path.dirname(fileURLToPath(import.meta.url)), '.koer-planout-' + process.pid);
const NOEGLE = 'hemmelig-til-prøven';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const jwt = (o) => b64({ alg: 'HS256' }) + '.' + b64(o) + '.underskrift';
const MIN = 6e4; const ADMIN_ID = '0a0a0a0a-0000-4000-8000-00000000ad01';
const srJwt = (ref) => jwt({ role: 'service_role', ref }).replace(/\.underskrift$/, '.gyldig');   /* prøvens »ægte« service_role-JWT: kun den godtager den falske Supabase Auth */

/* ---------- falsk database ---------- */
function nyDb() {
  const T = { mail_outlook_plan: [], mail_outlook: [], mail_spor: [], contacts: [], mail_afmeldt: [], mail_signatur: ['foto', 'ikon-telefon', 'ikon-mail', 'ikon-web', 'logo'].map((navn) => ({ navn, type: 'image/png', data: 'A'.repeat(120) })) };
  const log = [];
  const felt = (r, k) => r[k];
  const orTest = (r, s) => s.split(',').some((del) => { const [k, op, ...v] = del.split('.'); const val = v.join('.'); const x = felt(r, k);
    if (op === 'is' && val === 'null') return x == null; if (op === 'lt') return x != null && x < val; if (op === 'lte') return x != null && x <= val; if (op === 'eq') return String(x) === val; throw new Error('or ukendt ' + del); });
  const from = (t) => { const q = { t, op: 'select', f: [], v: null, ord: null, lim: null, enkelt: false, tael: false, hoved: false, vaelg: false };
    const k = {};
    k.select = (_c, o) => { if (q.op === 'select') { q.tael = !!(o && o.count); q.hoved = !!(o && o.head); } else q.vaelg = true; return k; };
    k.insert = (v) => { q.op = 'insert'; q.v = v; return k; }; k.update = (v) => { q.op = 'update'; q.v = v; return k; }; k.delete = () => { q.op = 'delete'; return k; };
    k.eq = (c, v) => { q.f.push((r) => String(felt(r, c)) === String(v)); return k; };
    k.in = (c, l) => { q.f.push((r) => l.map(String).includes(String(felt(r, c)))); return k; };
    k.lte = (c, v) => { q.f.push((r) => felt(r, c) != null && felt(r, c) <= v); return k; };
    k.lt = (c, v) => { q.f.push((r) => felt(r, c) != null && felt(r, c) < v); return k; };
    k.gte = (c, v) => { q.f.push((r) => felt(r, c) != null && felt(r, c) >= v); return k; };
    k.is = (c, v) => { q.f.push((r) => (v === null ? felt(r, c) == null : felt(r, c) === v)); return k; };
    k.not = (c, op, v) => { if (op === 'is' && v === null) q.f.push((r) => felt(r, c) != null); else throw new Error('not ukendt'); return k; };
    k.or = (s) => { q.f.push((r) => orTest(r, s)); return k; };
    k.order = (c) => { q.ord = c; return k; }; k.limit = (n) => { q.lim = n; return k; }; k.range = (a, b) => { q.rng = [a, b]; return k; };
    k.single = () => { q.enkelt = true; return k; }; k.maybeSingle = () => { q.enkelt = true; return k; };
    const koer = () => { const tab = T[t] = T[t] || []; const m = (r) => q.f.every((f) => f(r)); let d;
      if (S && S.kast && S.kast(t, q)) throw new Error('uventet (prøvens indgreb) p1@eksempel.invalid 0a0a0a0a-0000-4000-8000-00000000ad01');
      if (S && S.altid23505 && t === 'mail_spor' && q.op === 'insert') { log.push('23505 (prøvens indgreb)'); return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "mail_spor_mail_id_email_key"' } }; }
      if (S && S.fejl && S.fejl(t, q)) { log.push(t + '.' + q.op + ' FEJL'); return { data: null, count: null, error: { message: 'nede (prøvens indgreb)' } }; }
      if (q.op === 'insert') { const rk = (Array.isArray(q.v) ? q.v : [q.v]).map((x) => Object.assign({ id: crypto.randomUUID() }, JSON.parse(JSON.stringify(x))));
        const KRAV = { mail_outlook: ['id', 'emne', 'tekst', 'til', 'antal', 'sendt_at', 'sendt_af'], mail_spor: ['mail_id', 'email', 'spores', 'links', 'klik', 'hentninger'] }[t];
        const STD = { mail_outlook: { sendt_at: new Date().toISOString(), sendt_af: null /* standard auth.uid(): uret (service_role) har ingen */ }, mail_spor: { links: [], klik: [], hentninger: [] } }[t];
        if (STD) rk.forEach((r) => { for (const [kk, vv] of Object.entries(STD)) if (!(kk in r)) r[kk] = JSON.parse(JSON.stringify(vv)); });
        if (KRAV) for (const r of rk) { const mangler = KRAV.filter((kk) => r[kk] == null); if (mangler.length) { log.push('23502 ' + t + ' ' + mangler.join(',')); return { data: null, error: { code: '23502', message: 'null value in column "' + mangler[0] + '" of relation "' + t + '" violates not-null constraint' } }; } }
        if (t === 'mail_spor') for (const r of rk) if (tab.some((y) => y.mail_id === r.mail_id && y.email === r.email)) { log.push('23505 ' + r.email); return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "mail_spor_mail_id_email_key"' } }; }
        rk.forEach((r) => tab.push(r)); log.push(t + '.insert'); d = rk; if (S && S.efterIndsaet) S.efterIndsaet(t); }
      else if (q.op === 'update') { d = tab.filter(m); d.forEach((r) => Object.assign(r, JSON.parse(JSON.stringify(q.v)))); log.push(t + '.update ' + Object.keys(q.v).join(',') + ' → ' + d.length); }
      else if (q.op === 'delete') { d = tab.filter(m); T[t] = tab.filter((r) => !m(r)); }
      else { if (t === 'mail_afmeldt' && S && S.vedAfm) S.vedAfm(T, (S.nAfm = (S.nAfm || 0) + 1));
        d = tab.filter(m); if (q.ord) d = d.slice().sort((a, b) => (a[q.ord] < b[q.ord] ? -1 : 1)); if (q.lim != null) d = d.slice(0, q.lim);
        if (q.rng) d = d.slice(q.rng[0], q.rng[1] + 1); else if (!q.tael || !q.hoved) d = d.slice(0, 1000); }   /* som live: højst 1.000 rækker pr. kald */
      const kopi = JSON.parse(JSON.stringify(d));
      if (q.tael) return { data: q.hoved ? null : kopi, count: kopi.length, error: null };
      return { data: q.enkelt ? (kopi[0] || null) : kopi, error: null }; };
    k.then = (a, b) => new Promise((x) => setImmediate(x)).then(() => koer()).then(a, b);   /* ét skridt ad gangen, så to kørsler kan flettes */
    return k; };
  return { T, log, from };
}

/* ---------- én kørsel af funktionen (rigtig kode eller variant) ---------- */
let S = null;
async function indlaes(navn, kode) {
  const f = path.join(KOER, 'fn-' + navn + '.ts'); fs.writeFileSync(f, kode.replace('"npm:@supabase/supabase-js@2"', '"./sb.mjs"'));
  let h = null; globalThis.Deno.serve = (x) => { h = x; }; await import(pathToFileURL(f).href); return h;
}
function nyS(o = {}) {
  const db = nyDb();
  globalThis.__frem = 0;
  return Object.assign({ vedLogin: null,  db, graph: [], brevo: [], login: 0, tokenFejl: false, graphSvar: null, doerVed: null, foerSend: null, admin: true, bruger: true, fejl: null, efterIndsaet: null, tidPrSend: 0 }, o);
}
async function kald(h, krop, tok) {
  const r = await h(new Request('https://x.invalid/', { method: 'POST', headers: tok ? { Authorization: 'Bearer ' + tok } : {}, body: JSON.stringify(krop) }));
  return { st: r.status, j: await r.json() };
}
const ur = (h, ekstra = {}) => kald(h, Object.assign({ art: 'plan' }, ekstra), NOEGLE);
function kontakt(i, o = {}) { return Object.assign({ id: crypto.randomUUID(), email: 'p' + i + '@eksempel.invalid', status: 'Kunde', source: '', kontaktperson: 'Person' + i + ' Efternavn', kunde: 'Butik ' + i, mail_ok: true, spor_ok: false }, o); }
function plan(db, kontakter, o = {}) {
  const p = Object.assign({ id: crypto.randomUUID(), oprettet_af: ADMIN_ID, proev_igen_kl: null, emne: 'Godt nytår', tekst: 'Hej {fornavn},\n\nTekst nummer ét.', til: 'udvalgte', kontakter: kontakter.map((k) => k.id), send_kl: new Date(Date.now() - MIN).toISOString(), status: 'venter',
    mail_outlook_id: null, kontakter_laast: null, resultat: null, forsoeg: 0, laast_kl: null, naeste_kl: null, sendt_kl: null, set_kl: null }, o);
  kontakter.forEach((k) => db.T.contacts.push(k)); db.T.mail_outlook_plan.push(p); return p;
}
const haenger = (pr) => Promise.race([pr.then(() => false, () => false), new Promise((x) => setT(() => x(true), 300))]);   /* Supabase stopper kørslen: løftet kommer aldrig tilbage */
const modtagere = () => S.graph.map((g) => g.message.toRecipients[0].emailAddress.address);
const dobbelt = () => { const l = modtagere(); return l.filter((x, i) => l.indexOf(x) !== i); };

/* ---------- punkterne ---------- */
const PUNKTER = {
  async ADGANG(h, ok) {
    S = nyS(); plan(S.db, [kontakt(1)]);
    for (const [navn, tok] of [['uden login', ''], ['appens nøgle', jwt({ role: 'anon', ref: 'eikcvvppuphnananxcvp' })], ['kunde', jwt({ role: 'authenticated', sub: 'k' })], ['admin', jwt({ role: 'authenticated', sub: 'a', app_metadata: { rolle: 'admin' } })], ['service_role for et andet projekt', srJwt('andet')], ['forfalsket service_role uden gyldig underskrift', jwt({ role: 'service_role', ref: 'eikcvvppuphnananxcvp' })]]) {
      const r = await kald(h, { art: 'plan' }, tok); ok(r.st === 401, navn + ' på art plan: ' + r.st + ' (skal være 401)'); }
    ok(!S.graph.length && !S.db.log.some((l) => /insert|update/.test(l)), 'et afvist kald skrev eller sendte noget: ' + S.db.log.join(' | '));
    let r = await kald(h, { art: 'plan', proev: true }, srJwt('eikcvvppuphnananxcvp')); ok(r.st === 200, 'uret med service_role-JWT: ' + r.st);
    r = await kald(h, { art: 'plan', kontakter: [crypto.randomUUID()], tekst: 'x' }, NOEGLE); ok(r.st === 400 && !S.graph.length, 'krop med modtagere/tekst blev ikke afvist: ' + r.st);
  },
  async PROEV(h, ok) {
    S = nyS(); plan(S.db, [kontakt(1), kontakt(2)]); const r = await ur(h, { proev: true });
    ok(r.st === 200 && r.j.proev === true && r.j.klar === 1, 'proev gav ikke tal: ' + r.st + ' ' + JSON.stringify(r.j));
    ok(!S.graph.length && !S.login && !S.db.log.some((l) => /insert|update/.test(l)), 'proev skrev eller sendte: ' + S.graph.length + ' mails · ' + S.db.log.join(' | '));
  },
  async ATOMISK(h, ok) {
    S = nyS(); const p = plan(S.db, Array.from({ length: 10 }, (_, i) => kontakt(i)));
    const [a, b] = await Promise.all([ur(h), ur(h)]);
    const tog = [a, b].filter((r) => (r.j.planer || []).some((x) => x.id === p.id)).length;
    ok(tog === 1, 'to samtidige kørsler: ' + tog + ' tog planen (skal være 1)');
    ok(!dobbelt().length && S.graph.length === 10, 'to samtidige kørsler: ' + S.graph.length + ' mails, dobbelt: ' + dobbelt().join(','));
  },
  async PORTIONER(h, ok) {
    S = nyS(); const p = plan(S.db, Array.from({ length: 100 }, (_, i) => kontakt(i))); const pr = [];
    for (let i = 0; i < 3; i++) { const f = S.graph.length; await ur(h); pr.push(S.graph.length - f); }
    const rk = S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    ok(pr.join(',') === '40,40,20', '100 modtagere: portionerne var ' + pr.join(',') + ' (skal være 40,40,20)');
    ok(rk.status === 'sendt' && rk.resultat && rk.resultat.sendt === 100 && rk.sendt_kl, '100 modtagere: status ' + rk.status + ' ' + JSON.stringify(rk.resultat));
    ok(!dobbelt().length, '100 modtagere: dobbelt ' + dobbelt().length);
    ok(S.db.T.mail_outlook.length === 1, 'kopien af mailen blev lavet ' + S.db.T.mail_outlook.length + ' gange');
  },
  async TEKST1(h, ok) {
    S = nyS(); const p = plan(S.db, Array.from({ length: 60 }, (_, i) => kontakt(i)));
    await ur(h); S.db.T.mail_outlook_plan.find((x) => x.id === p.id).tekst = 'Hej {fornavn},\n\nTEKST NUMMER TO.'; await ur(h);
    const anden = S.graph.slice(40).filter((g) => /TEKST NUMMER TO/.test(g.message.body.content)).length;
    ok(S.graph.length === 60 && !anden && S.graph.slice(40).every((g) => /Tekst nummer ét/.test(g.message.body.content)), 'portion 2 fik den rettede tekst (' + anden + ' af ' + (S.graph.length - 40) + ')');
  },
  async HALVT(h, ok) {
    S = nyS({ doerVed: 21 }); const p = plan(S.db, Array.from({ length: 40 }, (_, i) => kontakt(i)));
    const doede = await haenger(ur(h));
    const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    ok(doede && rk().status === 'sender' && S.graph.length === 20, 'kørslen døde ikke som tænkt: ' + doede + ' ' + rk().status + ' ' + S.graph.length);
    S.doerVed = null; await ur(h);
    ok(S.graph.length === 20, 'planen blev taget op igen, mens den døde kørsel stadig var frisk (' + S.graph.length + ')');
    rk().laast_kl = new Date(Date.now() - 11 * MIN).toISOString(); await ur(h);
    ok(S.graph.length === 39, 'efter 10 min: ' + S.graph.length + ' sendt i alt (skal være 39: 20 + 19, den uvisse sendes aldrig igen)');
    ok(!dobbelt().length, 'halvt sendt: dobbelt ' + dobbelt().join(','));
    ok(['delvis'].includes(rk().status) && rk().resultat && rk().resultat.usikker === 1, 'halvt sendt: status ' + rk().status + ' ' + JSON.stringify(rk().resultat));
  },
  async AFMELDT(h, ok) {
    S = nyS(); const k = [kontakt(1), kontakt(2)]; plan(S.db, k); S.db.T.mail_afmeldt.push({ email: 'P2@eksempel.invalid' });
    await ur(h);
    ok(modtagere().join(',') === 'p1@eksempel.invalid', 'afmeldt imens fik mailen: ' + modtagere().join(','));
    const rk = S.db.T.mail_outlook_plan[0]; ok(rk.resultat && rk.resultat.sprunget.afmeldt === 1, 'afmeldt er ikke talt: ' + JSON.stringify(rk.resultat));
  },
  async FORNAVN(h, ok) {
    S = nyS(); plan(S.db, [kontakt(1), kontakt(2, { kontaktperson: '' })]); await ur(h);
    ok(modtagere().join(',') === 'p1@eksempel.invalid', 'kontakt uden fornavn fik mailen med {fornavn}: ' + modtagere().join(','));
    const rk = S.db.T.mail_outlook_plan[0]; ok(rk.resultat && rk.resultat.sprunget.udenFornavn === 1, 'uden fornavn er ikke talt: ' + JSON.stringify(rk.resultat));
  },
  async SMAA(h, ok) {
    S = nyS(); plan(S.db, [kontakt(1, { email: 'Anna.Holm@Eksempel.INVALID' }), kontakt(2, { email: 'anna.holm@eksempel.invalid' }), kontakt(3, { email: 'Bo@Eksempel.invalid' })]); await ur(h);
    ok(S.db.T.mail_spor.every((r) => r.email === r.email.toLowerCase()), 'mail_spor fik store bogstaver: ' + S.db.T.mail_spor.map((r) => r.email).join(','));
    ok(modtagere().every((x) => x === x.toLowerCase()) && S.graph.length === 2, 'samme adresse med store og små bogstaver: ' + modtagere().join(','));
  },
  async DOEGN(h, ok) {
    S = nyS(); const gl = new Date(Date.now() - 3600e3).toISOString();
    for (let i = 0; i < 270; i++) S.db.T.mail_spor.push({ id: crypto.randomUUID(), mail_id: 'gammel', email: 'g' + i + '@eksempel.invalid', sendt_at: gl });
    const p = plan(S.db, Array.from({ length: 30 }, (_, i) => kontakt(i))); await ur(h);
    const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    ok(S.graph.length === 10, 'døgnloftet: ' + S.graph.length + ' sendt (skal være 10 til loftet 280)');
    await ur(h);
    ok(S.graph.length === 10 && rk().status === 'sender' && rk().naeste_kl && rk().naeste_kl > new Date().toISOString(), 'døgnloftet: ingen pause — ' + S.graph.length + ' sendt, status ' + rk().status + ', naeste_kl ' + rk().naeste_kl);
    await ur(h); ok(S.graph.length === 10, 'døgnloftet: sendte under pausen (' + S.graph.length + ')');
  },
  async MS3(h, ok) {
    S = nyS({ tokenFejl: true }); const p = plan(S.db, [kontakt(1), kontakt(2)]); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id); const st = [];
    for (let i = 0; i < 4; i++) { await ur(h); st.push(rk().status + '/' + rk().forsoeg); }
    ok(st.slice(0, 3).join(' ') === 'sender/1 sender/2 fejl/3', 'Microsoft svigter: ' + st.join(' ') + ' (skal være sender/1 sender/2 fejl/3)');
    ok(rk().resultat && rk().resultat.besked === 'Microsoft-adgangen virker ikke', 'årsagen mangler: ' + JSON.stringify(rk().resultat));
    ok(S.brevo.length === 1 && S.brevo[0].to[0].email === 'kontakt@energida.dk', 'den interne besked: ' + S.brevo.length + ' ' + JSON.stringify(S.brevo.map((b) => b.to)));
    ok(!S.graph.length, 'noget blev sendt uden token');
  },
  async GRAPH5XX(h, ok) {
    S = nyS({ graphSvar: (n) => (n === 3 ? 503 : 202) }); const p = plan(S.db, Array.from({ length: 6 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await ur(h); const efter1 = S.graph.length;
    ok(efter1 === 3 && rk().status === 'sender' && rk().forsoeg === 1, '503 midt i: portionen stoppede ikke (' + efter1 + ' forsøgt, ' + rk().status + '/' + rk().forsoeg + ')');
    S.graphSvar = null; await ur(h);
    const l = modtagere(); ok(l.length === 6 && l.filter((x) => x === l[2]).length === 1, '503 midt i: modtageren med fejl blev sendt igen eller resten mangler: ' + l.join(','));
    ok(rk().status === 'delvis' && rk().resultat.fejl === 1, '503 midt i: slutstatus ' + rk().status + ' ' + JSON.stringify(rk().resultat));
  },
  async ANNULLER(h, ok) {
    S = nyS(); const p = plan(S.db, Array.from({ length: 20 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    S.foerSend = (n) => { if (n === 5) rk().status = 'annulleret'; };
    await ur(h);
    ok(S.graph.length === 5 && S.db.T.mail_spor.length === 5 && rk().status === 'annulleret', 'annulleret midt i: ' + S.graph.length + ' sendt, ' + S.db.T.mail_spor.length + ' mail_spor, status ' + rk().status);
  },
  async PROEVIGEN(h, ok) {
    S = nyS({ doerVed: 3, graphSvar: (n) => (n === 2 ? 400 : 202) }); const p = plan(S.db, Array.from({ length: 5 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await haenger(ur(h));   /* kørslen dør ved nr. 3: nr. 3 står usikker */
    S.doerVed = null; rk().laast_kl = new Date(Date.now() - 11 * MIN).toISOString(); await ur(h);
    const foer = modtagere().slice(); const sp = (e) => S.db.T.mail_spor.find((r) => r.email === e);
    ok(rk().status === 'delvis' && rk().resultat.fejl === 1 && rk().resultat.usikker === 1 && rk().resultat.sendt === 3, 'opstillingen: ' + rk().status + ' ' + JSON.stringify(rk().resultat));
    rk().status = 'venter'; rk().forsoeg = 0; rk().laast_kl = null; rk().proev_igen_kl = new Date().toISOString();   /* admin: Prøv igen (vagten tillader delvis → venter, nulstiller forsoeg og stempler proev_igen_kl) */
    await ur(h); const nye = modtagere().slice(foer.length);
    ok(nye.join(',') === 'p1@eksempel.invalid', 'Prøv igen sendte til ' + (nye.join(',') || 'ingen') + ' (skal kun være p1 med fejl; p2 er usikker)');
    ok(rk().status === 'delvis' && rk().resultat.sendt === 4 && rk().resultat.usikker === 1 && rk().resultat.fejl === 0, 'efter Prøv igen: ' + rk().status + ' ' + JSON.stringify(rk().resultat));
    ok(S.db.T.mail_spor.length === 5 && sp('p1@eksempel.invalid').sendt_at, 'efter Prøv igen: ' + S.db.T.mail_spor.length + ' mail_spor-rækker (skal være 5, én pr. adresse)');
  },
  async LISTEFEJL(h, ok) {
    for (const [navn, fejl] of [['afmeldte', (t) => t === 'mail_afmeldt'], ['mail_spor', (t, q) => t === 'mail_spor' && q.op === 'select' && !q.tael], ['døgntællingen', (t, q) => t === 'mail_spor' && q.op === 'select' && q.tael && q.hoved]]) {
      S = nyS({ fejl }); const p = plan(S.db, [kontakt(1), kontakt(2)]); S.db.T.mail_afmeldt.push({ email: 'p2@eksempel.invalid' }); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
      await ur(h);
      ok(!S.graph.length, navn + ' kunne ikke læses, men ' + S.graph.length + ' fik mailen: ' + modtagere().join(','));
      ok(rk().laast_kl == null && rk().status === 'sender', navn + ' kunne ikke læses: planen blev ikke låst op til næste slag (' + rk().status + ', laast_kl ' + rk().laast_kl + ')');
      S.fejl = null; await ur(h);
      ok(modtagere().join(',') === 'p1@eksempel.invalid' && rk().status === 'sendt', navn + ': næste slag sendte ikke rigtigt: ' + modtagere().join(',') + ' · ' + rk().status);
    }
  },
  async AFMSIDE(h, ok) {
    S = nyS(); const p = plan(S.db, [kontakt(1), kontakt(2)]);
    for (let i = 0; i < 1500; i++) S.db.T.mail_afmeldt.push({ email: 'a' + String(i).padStart(4, '0') + '@eksempel.invalid' });
    S.db.T.mail_afmeldt.push({ email: 'p1@eksempel.invalid' });   /* sorteres efter alle »a…« — står først på side 2 */
    await ur(h);
    ok(modtagere().join(',') === 'p2@eksempel.invalid', 'afmeldt efter de første 1.000 rækker fik mailen: ' + modtagere().join(','));
    const rk = S.db.T.mail_outlook_plan.find((x) => x.id === p.id); ok(rk.resultat && rk.resultat.sprunget.afmeldt === 1, 'afmeldt efter 1.000 er ikke talt: ' + JSON.stringify(rk.resultat));
  },
  async TID(h, ok) {
    S = nyS({ tidPrSend: 3000 }); const p = plan(S.db, Array.from({ length: 40 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await ur(h);
    ok(S.graph.length === 34 && rk().status === 'sender' && rk().naeste_kl && rk().laast_kl == null, 'efter 100 s: ' + S.graph.length + ' sendt i første kørsel (skal være 34), ' + rk().status + ', naeste_kl ' + rk().naeste_kl + ', laast_kl ' + rk().laast_kl);
    globalThis.__frem = 0; await ur(h);
    ok(S.graph.length === 40 && !dobbelt().length && rk().status === 'sendt', 'næste slag: ' + S.graph.length + ' i alt, dobbelt ' + dobbelt().length + ', ' + rk().status);
  },
  async PLANAF(h, ok) {
    S = nyS(); const p = plan(S.db, [kontakt(1), kontakt(2)]); await ur(h);
    const rk = S.db.T.mail_outlook_plan.find((x) => x.id === p.id), kp = S.db.T.mail_outlook[0];
    ok(kp && kp.sendt_af === ADMIN_ID, 'kopien blev ikke gemt med sendt_af = planens oprettet_af: ' + JSON.stringify(kp && { sendt_af: kp.sendt_af }) + ' · ' + S.db.log.filter((l) => /23502/.test(l)).join(' | '));
    ok(S.graph.length === 2 && rk.status === 'sendt', 'planen blev ikke sendt: ' + S.graph.length + ' sendt, ' + rk.status + ' · ' + JSON.stringify(rk.resultat));
  },
  async USIKKER(h, ok) {
    for (const kode of [500, 502, 504, 'net', 'timeout']) {
      S = nyS({ graphSvar: (n) => (n === 2 ? kode : 202) }); const p = plan(S.db, Array.from({ length: 3 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
      let doede = false; try { await ur(h); } catch (_e) { doede = true; }
      ok(!doede && rk().status === 'sender' && rk().laast_kl == null, kode + ': kørslen stoppede ikke pænt (' + (doede ? 'døde' : rk().status + ', laast_kl ' + rk().laast_kl) + ')');
      S.graphSvar = null; if (rk().laast_kl) rk().laast_kl = new Date(Date.now() - 11 * MIN).toISOString(); await ur(h);
      ok(rk().status === 'delvis' && rk().resultat && rk().resultat.usikker === 1 && rk().resultat.fejl === 0, kode + ': efter næste slag ' + rk().status + ' ' + JSON.stringify(rk().resultat));
      rk().status = 'venter'; rk().forsoeg = 0; rk().laast_kl = null; rk().proev_igen_kl = new Date().toISOString();   /* admin: Prøv igen */
      await ur(h);
      const l = modtagere(); ok(l.filter((x) => x === 'p1@eksempel.invalid').length === 1 && l.length === 3, kode + ': den usikre fik mailen igen (' + l.join(',') + ')');
    }
  },
  async NUL(h, ok) {
    S = nyS(); const a = plan(S.db, [kontakt(1, { mail_ok: false }), kontakt(2, { kontaktperson: '' })]); await ur(h);
    const ra = S.db.T.mail_outlook_plan.find((x) => x.id === a.id);
    ok(ra.status === 'fejl' && ra.resultat && ra.resultat.besked === 'Ingen kunne få mailen' && !S.graph.length, 'alle sprunget over: ' + ra.status + ' ' + JSON.stringify(ra.resultat));
    S = nyS(); const b = plan(S.db, []); await ur(h);
    const rb = S.db.T.mail_outlook_plan.find((x) => x.id === b.id);
    ok(rb.status === 'fejl' && rb.resultat && rb.resultat.besked === 'Ingen kunne få mailen', 'tom liste: ' + rb.status + ' ' + JSON.stringify(rb.resultat));
  },
  async SEN(h, ok) {
    S = nyS(); const p = plan(S.db, [kontakt(1)], { send_kl: new Date(Date.now() - 7 * 3600e3).toISOString() }); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await ur(h);
    ok(!S.graph.length && rk().status === 'fejl' && rk().resultat && rk().resultat.besked === 'Blev ikke sendt til tiden', '7 timer for sent: ' + S.graph.length + ' sendt, ' + rk().status + ' ' + JSON.stringify(rk().resultat));
    rk().status = 'venter'; rk().forsoeg = 0; rk().laast_kl = null; rk().proev_igen_kl = new Date().toISOString();   /* vagten stempler et bevidst »Prøv igen« */
    await ur(h);
    ok(S.graph.length === 1 && rk().status === 'sendt', 'efter et bevidst Prøv igen: ' + S.graph.length + ' sendt, ' + rk().status);
    S = nyS(); plan(S.db, [kontakt(1)], { send_kl: new Date(Date.now() - 5 * 3600e3).toISOString() }); await ur(h);
    ok(S.graph.length === 1, '5 timer for sent blev ikke sendt (' + S.graph.length + ')');
  },
  async KONTAKTID(h, ok) {
    S = nyS(); const k = Array.from({ length: 60 }, (_, i) => kontakt(i)); const p = plan(S.db, k); await ur(h);
    S.db.T.contacts.find((x) => x.id === k[0].id).email = 'ny0@eksempel.invalid'; await ur(h);
    ok(S.graph.length === 60 && !modtagere().includes('ny0@eksempel.invalid'), 'adressen rettet imens: ' + S.graph.length + ' mails, ny0 ' + (modtagere().includes('ny0@eksempel.invalid') ? 'fik den igen' : 'nej'));
  },
  async ANNULFEJL(h, ok) {
    S = nyS(); S.db.T.mail_signatur = S.db.T.mail_signatur.slice(1); const p = plan(S.db, [kontakt(1)]); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    S.vedLogin = () => { rk().status = 'annulleret'; }; await ur(h);
    ok(!S.brevo.length && rk().status === 'annulleret' && !rk().resultat, 'annulleret lige før fejl: ' + S.brevo.length + ' interne beskeder, ' + rk().status + ' ' + JSON.stringify(rk().resultat));
  },
  async FORSOEG(h, ok) {
    for (const [navn, o, besked] of [['kontakterne', { fejl: (t) => t === 'contacts' }, 'Kontakterne kunne ikke læses'], ['kopien', { fejl: (t, q) => t === 'mail_outlook' && q.op === 'insert' }, 'Kopien af mailen kunne ikke gemmes'], ['netfejl mod Microsoft', { loginKast: true }, null]]) {
      S = nyS(o); const p = plan(S.db, [kontakt(1)]); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id); const st = []; let doede = false;
      for (let i = 0; i < 4; i++) { try { await ur(h); } catch (_e) { doede = true; rk().laast_kl = new Date(Date.now() - 11 * MIN).toISOString(); } st.push(rk().status + '/' + rk().forsoeg); }
      ok(!doede && st.slice(0, 3).join(' ') === 'sender/1 sender/2 fejl/3', navn + ': ' + (doede ? 'kørslen døde · ' : '') + st.join(' ') + ' (skal være sender/1 sender/2 fejl/3)');
      ok(rk().status === 'fejl' && rk().resultat && rk().resultat.besked && (!besked || rk().resultat.besked === besked) && !S.graph.length, navn + ': slut ' + rk().status + ' ' + JSON.stringify(rk().resultat));
    }
  },
  async EVIG(h, ok) {
    for (const [navn, o, besked] of [['insert i mail_spor fejler (ikke 23505)', { fejl: (t, q) => t === 'mail_spor' && q.op === 'insert' }, 'Listen over modtagere kunne ikke skrives'], ['ingen fremgang (23505 hver gang)', { altid23505: true }, 'Ingen kom videre i portionen']]) {
      S = nyS(o); const p = plan(S.db, [kontakt(1), kontakt(2)]); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
      const st = []; for (let i = 0; i < 4; i++) { rk().laast_kl = null; await ur(h); st.push(rk().status + '/' + rk().forsoeg); }
      ok(st.slice(0, 3).join(' ') === 'sender/1 sender/2 fejl/3' && rk().resultat && rk().resultat.besked === besked, navn + ': ' + st.join(' ') + ' (skal være sender/1 sender/2 fejl/3) · ' + JSON.stringify(rk().resultat && rk().resultat.besked) + ' (skal være ' + besked + ')');
    }
  },
  async EVIGIGEN(h, ok) {
    S = nyS({ graphSvar: (n) => (n === 1 ? 400 : 202) }); const p = plan(S.db, [kontakt(1), kontakt(2)]); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await ur(h); rk().status = 'venter'; rk().forsoeg = 0; rk().laast_kl = null; rk().proev_igen_kl = new Date().toISOString();
    S.fejl = (t, q) => t === 'mail_spor' && q.op === 'update' && q.v && 'fejl' in q.v && q.v.fejl === null;
    const st = []; for (let i = 0; i < 4; i++) { rk().laast_kl = null; await ur(h); st.push(rk().status + '/' + rk().forsoeg); }
    ok(st.slice(0, 3).join(' ') === 'sender/1 sender/2 delvis/3' && rk().resultat && rk().resultat.besked === 'Listen over modtagere kunne ikke skrives', JSON.stringify(rk().resultat && rk().resultat.besked) + ' · Prøv igen, og den gamle række kan ikke skrives: ' + st.join(' ') + ' (skal være sender/1 sender/2 delvis/3)');
  },
  async DELVIS(h, ok) {
    S = nyS({ graphSvar: (n) => (n <= 2 ? 202 : 503) }); const p = plan(S.db, Array.from({ length: 6 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    for (let i = 0; i < 3; i++) { rk().laast_kl = null; await ur(h); }
    ok(rk().status === 'delvis' && rk().resultat && rk().resultat.besked === 'Microsoft-adgangen virker ikke' && rk().resultat.sendt === 2, '2 fik mailen, så 3 svigt: ' + rk().status + ' ' + JSON.stringify(rk().resultat));
  },
  async VEDIKKE(h, ok) {
    S = nyS({ graphSvar: () => 'net' }); const p = plan(S.db, [kontakt(1)]); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await ur(h); S.graphSvar = null; rk().laast_kl = null; await ur(h);
    const intern = JSON.stringify(S.brevo);
    ok(rk().status === 'fejl' && rk().resultat && rk().resultat.besked === 'Ved ikke, om mailen kom frem' && /Ved ikke, om mailen kom frem/.test(intern), '0 sendt, 1 usikker: ' + rk().status + ' ' + JSON.stringify(rk().resultat) + ' · intern: ' + (/Ved ikke/.test(intern) ? 'ja' : 'nej'));
  },
  async AFMGLID(h, ok) {
    S = nyS(); const p = plan(S.db, [kontakt(1), kontakt(2)]);
    for (let i = 0; i < 1000; i++) S.db.T.mail_afmeldt.push({ email: 'a' + String(i).padStart(4, '0') + '@eksempel.invalid' });
    S.db.T.mail_afmeldt.push({ email: 'p1@eksempel.invalid' });
    S.vedAfm = (T, n) => { if (n === 2) T.mail_afmeldt.shift(); };   /* én gen-tilmelder sig, lige mens side 2 hentes */
    await ur(h);
    ok(modtagere().join(',') === 'p2@eksempel.invalid', 'en afmelding fjernet imens skubbede p1 ud af listen: ' + modtagere().join(','));
  },
  async AFMSTOP(h, ok) {
    S = nyS(); const p = plan(S.db, [kontakt(1)]);
    for (let i = 0; i < 1500; i++) S.db.T.mail_afmeldt.push({ email: 'samme@eksempel.invalid' });
    await ur(h);
    const rk = S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    ok(!S.graph.length && rk.status === 'sender' && rk.forsoeg === 1, 'fuld side uden ny adresse: ' + S.graph.length + ' sendt, ' + rk.status + '/' + rk.forsoeg);
  },
  async SENPAUSE(h, ok) {
    S = nyS(); const p = plan(S.db, Array.from({ length: 45 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await ur(h);
    rk().send_kl = new Date(Date.now() - 8 * 3600e3).toISOString(); rk().naeste_kl = new Date(Date.now() - 7 * 3600e3).toISOString(); rk().laast_kl = null;
    await ur(h);
    ok(S.graph.length === 40 && rk().status === 'delvis' && rk().resultat && rk().resultat.besked === 'Blev ikke sendt til tiden' && rk().resultat.sendt === 40, 'pausen sluttede for 7 timer siden: ' + S.graph.length + ' sendt, ' + rk().status + ' ' + JSON.stringify(rk().resultat));
    S = nyS(); const q = plan(S.db, Array.from({ length: 45 }, (_, i) => kontakt(i))); const rq = () => S.db.T.mail_outlook_plan.find((x) => x.id === q.id);
    await ur(h); rq().send_kl = new Date(Date.now() - 8 * 3600e3).toISOString(); rq().naeste_kl = new Date(Date.now() - 5 * 3600e3).toISOString(); rq().laast_kl = null; await ur(h);
    ok(S.graph.length === 45 && rq().status === 'sendt', 'pausen sluttede for 5 timer siden: ' + S.graph.length + ' sendt, ' + rq().status);
  },
  async DOEDTAL(h, ok) {
    S = nyS({ doerVed: 16 }); const p = plan(S.db, Array.from({ length: 20 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await haenger(ur(h)); S.doerVed = null; rk().laast_kl = new Date(Date.now() - 11 * MIN).toISOString(); rk().forsoeg = 2; await ur(h);
    ok(rk().status === 'delvis' && rk().resultat && rk().resultat.sendt === 15 && rk().resultat.usikker === 1 && /Kørslen stoppede/.test(rk().resultat.besked), 'død kørsel efter 15: ' + rk().status + ' ' + JSON.stringify(rk().resultat));
  },
  async TAELFEJL(h, ok) {
    S = nyS({ doerVed: 16 }); const p = plan(S.db, Array.from({ length: 20 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await haenger(ur(h)); S.doerVed = null; rk().laast_kl = new Date(Date.now() - 11 * MIN).toISOString(); rk().forsoeg = 2;
    S.fejl = (t, q) => t === 'mail_spor' && q.op === 'select'; await ur(h);
    const r = rk().resultat || {};
    ok(/Ved ikke, hvor mange der fik mailen/.test(String(r.besked)) && r.sendt == null && /Ved ikke, hvor mange/.test(JSON.stringify(S.brevo)), 'mail_spor kunne ikke tælles: ' + rk().status + ' ' + JSON.stringify(r));
  },
  async SENDTFOER(h, ok) {
    S = nyS({ opslagHaenger: true }); plan(S.db, [kontakt(1)]);
    await haenger(ur(h));
    const r = S.db.T.mail_spor[0];
    ok(S.graph.length === 1 && r && r.sendt_at, 'opslaget i Sendt svarede aldrig: rækken ' + (r ? (r.sendt_at ? 'har sendt_at' : 'står uden sendt_at') : 'findes ikke'));
  },
  async UVENTET(h, ok) {
    const log = []; const ce = console.error; console.error = (...a) => log.push(a.join(' '));
    try {
      S = nyS({ kast: (t) => t === 'contacts' }); const p = plan(S.db, [kontakt(1)]); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
      await ur(h);
      ok(rk().resultat && rk().resultat.besked === 'Noget gik galt hos os · prøver igen', 'Ida ser: ' + JSON.stringify(rk().resultat && rk().resultat.besked));
      const l = log.join(' | ');
      ok(/uventet \(prøvens indgreb\)/.test(l) && !/@/.test(l) && !/0a0a0a0a-0000/.test(l), 'loggen: ' + l.slice(0, 200));
    } finally { console.error = ce; }
  },
  async SRPERSON(h, ok) {
    S = nyS(); const r = await kald(h, { art: 'plan', proev: true }, srJwt('eikcvvppuphnananxcvp'));
    const a = S.auth || [];
    ok(r.st === 200 && a.length === 1 && /\/auth\/v1\/admin\/users\/00000000-0000-0000-0000-000000000000$/.test(a[0]), 'service_role-tjekket: ' + r.st + ' · ' + a.join(', '));
  },
  async SQLTEKST(h, ok) {
    const sql = (f) => fs.readFileSync(path.join(ROD, 'supabase', 'sql', f), 'utf8');
    const f2 = sql('2027-01-02-mail-outlook-plan-fortryd-2-fjern-tabellen.sql'); const il = f2.search(/lock table public\.mail_outlook_plan/i), it = f2.indexOf('select count(*) into n');
    ok(il >= 0 && it > il, 'fortryd-2 låser ikke tabellen før optællingen');
    const rt = sql('2027-01-02-mail-outlook-plan-rolletest.sql');
    ok(/'admin sætter forsoeg'[^\n]*set forsoeg = 2 /.test(rt), 'rolletesten sætter forsoeg til samme tal som planen har');
    ok(/user_metadata', jsonb_build_object\('rolle', 'admin'\)/.test(rt) && /'kunde med user_metadata\.rolle = admin opretter', '42501'/.test(rt), 'rolletesten mangler kunden med user_metadata.rolle = admin');
    const hale = rt.slice(rt.indexOf('end $t$;'), rt.indexOf('rollback;')); ok((hale.match(/^select /gm) || []).length === 1, 'rolletesten svarer i ' + (hale.match(/^select /gm) || []).length + ' select (skal være én)');
    const hoved = fs.readFileSync(path.join(KILDE, 'index.ts'), 'utf8').split('//   6.')[0].split('//   5.')[1] || '';
    ok(/SLETTES/.test(hoved) && /Supabase Auth/.test(hoved), 'hovedets linje 5 nævner ikke sletningen i mail_outlook og opslaget hos Auth');
  },
  async UKENDTTAL(h, ok) {
    S = nyS(); const p = plan(S.db, Array.from({ length: 45 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await ur(h); S.fejl = (t, q) => t === 'mail_spor' && q.op === 'select';
    for (let i = 0; i < 4; i++) { rk().laast_kl = null; await ur(h); }
    const html = S.brevo.map((b) => b.htmlContent).join(' ');
    ok(rk().status === 'fejl' && /Sendt: ukendt af 45/.test(html) && !/Sendt: 0/.test(html), 'mail_spor kunne ikke tælles (40 fik mailen): ' + rk().status + ' · ' + ((/Sendt: [^<]*/.exec(html) || ['ingen intern mail'])[0]));
  },
  async FEMTENAF(h, ok) {
    S = nyS({ doerVed: 16 }); const p = plan(S.db, Array.from({ length: 20 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    await haenger(ur(h)); S.doerVed = null; rk().laast_kl = new Date(Date.now() - 11 * MIN).toISOString(); rk().forsoeg = 2; await ur(h);
    const html = S.brevo.map((b) => b.htmlContent).join(' ');
    ok(/Sendt: 15 af 20/.test(html) && rk().resultat && rk().resultat.i_alt === 20, 'død første kørsel efter 15: ' + ((/Sendt: [^<]*/.exec(html) || ['ingen intern mail'])[0]) + ' · i_alt ' + (rk().resultat && rk().resultat.i_alt));
  },
  async RING20(h, ok) {
    S = nyS(); S.vedLogin = () => { globalThis.__frem = (globalThis.__frem || 0) + 101000; };   /* de 100 s er gået, før første modtager nås */
    const p = plan(S.db, Array.from({ length: 5 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    for (let i = 0; i < 20; i++) { if (rk().status !== 'sender' && rk().status !== 'venter') break; rk().laast_kl = null; rk().naeste_kl = null; await ur(h); }
    globalThis.__frem = 0;
    ok(!S.graph.length && rk().status === 'fejl' && rk().forsoeg === 3 && rk().resultat && rk().resultat.besked === 'Ingen kom videre i portionen', '20 slag uden fremgang: ' + rk().status + '/' + rk().forsoeg + ' ' + JSON.stringify(rk().resultat && rk().resultat.besked));
  },
  async LANGSOM250(h, ok) {
    S = nyS({ tidPrSend: 3000 }); const p = plan(S.db, Array.from({ length: 250 }, (_, i) => kontakt(i))); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    let n = 0; for (; n < 30 && rk().status !== 'sendt' && rk().status !== 'fejl' && rk().status !== 'delvis'; n++) { rk().naeste_kl = null; await ur(h); }
    globalThis.__frem = 0;
    ok(rk().status === 'sendt' && S.graph.length === 250 && !dobbelt().length, 'langsom plan på 250: ' + rk().status + ', ' + S.graph.length + ' sendt efter ' + n + ' slag, dobbelt ' + dobbelt().length);
  },
  async KOPIANNUL(h, ok) {
    S = nyS(); const p = plan(S.db, [kontakt(1)]); const rk = () => S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    S.efterIndsaet = (t) => { if (t === 'mail_outlook') rk().status = 'annulleret'; };
    await ur(h);
    ok(!S.graph.length && rk().status === 'annulleret' && !rk().mail_outlook_id, 'annulleret ved kopien: ' + S.graph.length + ' sendt, ' + rk().status);
    ok(S.db.T.mail_outlook.length === 0, 'annulleret ved kopien: ' + S.db.T.mail_outlook.length + ' tom række står i mail_outlook (ses under Sendte mails)');
  },
  async SIGNATUR(h, ok) {
    S = nyS(); S.db.T.mail_signatur = S.db.T.mail_signatur.slice(1); const p = plan(S.db, [kontakt(1)]); await ur(h);
    const rk = S.db.T.mail_outlook_plan.find((x) => x.id === p.id);
    ok(rk.status === 'fejl' && !S.graph.length && S.brevo.length === 1, 'signaturen mangler: status ' + rk.status + ', ' + S.graph.length + ' sendt, ' + S.brevo.length + ' interne');
  },
};

/* ---------- varianter: hvert punkt fjernet ét ad gangen (skal falde på netop det punkt) ---------- */
const VARIANTER = [
  ['PROEV', 'if (krop.proev) return svar({ ok: true, proev: true, klar: klar.length,', 'if (false) return svar({ ok: true, proev: true, klar: klar.length,'],
  ['ATOMISK', '.in("status", ["venter", "sender"]).lte("send_kl", nu())\n      .or("laast_kl.is.null,laast_kl.lt." + doedLaas)', ''],
  ['PORTIONER', 'rest.slice(0, Math.min(MAKS_NU, plads))', 'rest.slice(0, plads)'],
  ['TEKST1', 'const emne = String(kopi?.emne || "").trim(), tekst = String(kopi?.tekst || "");', 'const emne = String(p.emne || "").trim(), tekst = String(p.tekst || "");'],
  ['HALVT', '.or("laast_kl.is.null,laast_kl.lt." + doedLaas)', '.or("laast_kl.is.null")'],
  ['HALVT', '(!r.laast_kl || r.laast_kl < doedLaas)', '(!r.laast_kl)'],
  ['FORNAVN', 'if (kraeverNavn && !fornavn(k)) { sprunget.udenFornavn++; continue; }', ''],
  ['MS3', 'const PLAN_LAAS_MIN = 10, PLAN_FORSOEG = 3,', 'const PLAN_LAAS_MIN = 10, PLAN_FORSOEG = 99,'],
  ['ANNULLER', 'if (!st || (st as any).status !== "sender") { stoppet = true; break; }', ''],
  ['PROEVIGEN', '.is("sendt_at", null).not("fejl", "is", null);', '.is("sendt_at", null);'],
  ['PROEVIGEN', 'if (r0.status === "venter" && r0.mail_outlook_id) await', 'if (false) await'],
  ['TID', 'if (Date.now() - start > PLAN_TID_MS) { tiden = true; break; }', ''],
  ['KOPIANNUL', 'if (!nF && !nSpor) await db.from("mail_outlook").delete().eq("id", mailId);', ''],
  ["ADGANG", "if (!ens(kaldt, noegleSR) && !(rolleSR && (await srGyldig(kaldt)))) return svar({ fejl: \"Ingen adgang.\" }, 401);", ""],
  ["ADGANG", "(rolleSR && (await srGyldig(kaldt)))", "rolleSR"],
  ["AFMELDT", "          if (afmeldt.has(e)) { sprunget.afmeldt++; continue; }\n          const erLead", "          const erLead"],
  ["SMAA", "const e = String(k.email || \"\").trim().toLowerCase();\n          if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(e)) { sprunget.udenMail++; continue; }\n          if (sete.has(e)) continue; sete.add(e);\n          if (afmeldt", "const e = String(k.email || \"\").trim();\n          if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(e)) { sprunget.udenMail++; continue; }\n          if (sete.has(e)) continue; sete.add(e);\n          if (afmeldt"],
  ["DOEGN", "const plads = Math.max(0, MAKS_DOEGN - count);\n      if (!plads) {", "const plads = MAKS_NU;\n      if (!plads) {"],
  ["GRAPH5XX", "if (r.status === 503 || r.status === 401 || r.status === 403 || r.status === 429) { ms = \"Microsoft-adgangen virker ikke\"; break; } continue; }", "continue; }"],
  ["LISTEFEJL", "if (!afmeldt) { await svigt(\"De afmeldte kunne ikke hentes\"); continue; }", "if (!afmeldt) continue;"],
  ["LISTEFEJL", "if (spF || !Array.isArray(sp)) return null;   /* kan mail_spor ikke læses, vides ikke, hvem der har fået mailen: intet sendes */\n        const rk = sp as any[]", "const rk = (sp || []) as any[]"],
  ["LISTEFEJL", "if (cF || typeof count !== \"number\") { await svigt(\"Døgnloftet kunne ikke tælles\"); continue; }", ""],
  ["AFMSIDE", "if ((data as any[]).length < PLAN_SIDE) return ud;", "return ud;"],
  ["SIGNATUR", "if (tok && !sig) { await slutFejl(\"Signaturen mangler. Læg de fem billeder i Signatur.\", tal); continue; }", "if (tok && !sig) continue;"],
  ["PLANAF", "antal: ids.length, sendt_af: p.oprettet_af }", "antal: ids.length }"],
  ["USIKKER", "if (!r || r.status === 500 || r.status === 502 || r.status === 504) { ms = \"Microsoft svarede ikke sikkert\"; break; }", "if (!r) throw new Error(\"net\");"],
   ["NUL", "if (!x.sendt) { await slutFejl(x.usikker ? \"Ved ikke, om mailen kom frem\" : alle.length ? \"Ingen fik mailen\" : \"Ingen kunne få mailen\", resultat(x)); return; }", "if (!x.sendt && (x.fejl || x.usikker)) { await slutFejl(\"Ingen fik mailen\", resultat(x)); return; }"],
  ["EVIG", "if (rk.error || !rk.data) { ms = \"Listen over modtagere kunne ikke skrives\"; break; }", "if (rk.error || !rk.data) continue;"],
  ["EVIG", "if (mangler(t).length && t.fremgang === fremFoer) { await svigt(\"Ingen kom videre i portionen\"); continue; }", ""],
  ["RING20", "if (mangler(t).length && t.fremgang === fremFoer) {", "if (mangler(t).length && !tiden && t.fremgang === fremFoer) {"],
  ["UKENDTTAL", "e(tal.sendt == null ? \"ukendt\" : tal.sendt)", "e(tal.sendt || 0)"],
  ["FEMTENAF", "      x.i_alt = iAlt;\n", ""],
  ["EVIGIGEN", "if (gi.error) { ms = \"Listen over modtagere kunne ikke skrives\"; break; }", ""],
  ["DELVIS", "const slut = Number(x.sendt) > 0 ? \"delvis\" : \"fejl\";", "const slut = \"fejl\";"],
  ["VEDIKKE", "x.usikker ? \"Ved ikke, om mailen kom frem\" : alle.length", "alle.length"],
  ["AFMGLID", "if (fra !== null) q = q.gte(\"email\", fra);", "if (fra !== null) q = q.range(side * PLAN_SIDE, side * PLAN_SIDE + PLAN_SIDE - 1);"],
  ["AFMSTOP", "if (ud.size === foer || sidste === fra) return null;", "if (side > 0 && (data as any[]).length === PLAN_SIDE && ud.size === foer) return ud;"],
  ["SEN", "if (Date.now() > frist) { await slutFejl(\"Blev ikke sendt til tiden\", (p.resultat as any) || tal); continue; }", ""],
  ["KONTAKTID", "const mangler = (x: any) => alle.filter((m) => !x.har.has(m.email) && !x.harK.has(m.id));", "const mangler = (x: any) => alle.filter((m) => !x.har.has(m.email));"],
  ["ANNULFEJL", "if (!st || (st as any).status !== \"sender\") { ud.push({ id: p.id, status: \"annulleret\" }); return; }", ""],
  ["FORSOEG", "if (kkF || !Array.isArray(kontakter)) { await svigt(\"Kontakterne kunne ikke læses\"); continue; }", "if (kkF || !Array.isArray(kontakter)) { await opd({ laast_kl: null }); continue; }"],
  ["FORSOEG", "await svigt(\"Noget gik galt hos os\");", "throw e;"],
  ["SENPAUSE", "Math.max(tid(p.send_kl), tid(p.proev_igen_kl), tid(p.naeste_kl))", "Math.max(tid(p.send_kl), tid(p.proev_igen_kl)) + (r0.status === \"venter\" ? 0 : 1e12)"],
  ["DOEDTAL", "      if (mailId) {\n        const { data: sp, error: spF }", "      if (mailId && false) {\n        const { data: sp, error: spF }"],
  ["TAELFEJL", "x = { ...x, sendt: null, fejl: null, usikker: null }; besked = besked + \". Ved ikke, hvor mange der fik mailen\";", "x = { ...x, sendt: 0 };"],
  ["SENDTFOER", "        await db.from(\"mail_spor\").update({ sendt_at: nu() }).eq(\"id\", sid);\n        let samtale", "        let samtale"],
  ["UVENTET", "await svigt(\"Noget gik galt hos os\");", "await svigt(\"Uventet fejl: \" + String((e as any)?.message || e).slice(0, 120));"],
  ["UVENTET", ".replace(/[^\\s@]+@[^\\s@]+/g, \"<adresse>\")", ""],
  ["SRPERSON", "\"/auth/v1/admin/users/\" + NUL_BRUGER", "\"/auth/v1/admin/users?page=1&per_page=1\""],
];

let n = 0; const fejl = [];
fs.rmSync(KOER, { recursive: true, force: true }); fs.mkdirSync(KOER, { recursive: true });
const setT = globalThis.setTimeout; const nuT = Date.now; Date.now = () => nuT() + (globalThis.__frem || 0);   /* TID: prøvens ur kan skrues frem */
try {
  fs.copyFileSync(path.join(KILDE, 'krop.js'), path.join(KOER, 'krop.js'));
  fs.writeFileSync(path.join(KOER, 'package.json'), '{"type":"module"}');
  fs.writeFileSync(path.join(KOER, 'sb.mjs'), 'export function createClient(_u, noegle, o) { return globalThis.__klient(noegle, o); }');
  globalThis.Deno = { serve: () => {}, env: { get: (k) => ({ SUPABASE_URL: 'https://x.invalid', SUPABASE_ANON_KEY: 'a', SUPABASE_SERVICE_ROLE_KEY: NOEGLE, GRAPH_TENANT_ID: 't', GRAPH_CLIENT_ID: 'c', GRAPH_CLIENT_SECRET: 's', BREVO_API_KEY: 'b' })[k] } };
  globalThis.setTimeout = (f, _ms) => setT(f, 0);
  globalThis.__klient = (_noegle, _o) => ({
    auth: { getUser: async () => (S.bruger ? { data: { user: { email: 'ida@eksempel.invalid' } }, error: null } : { data: null, error: { message: 'nej' } }) },
    rpc: async () => ({ data: S.admin, error: null }),
    from: (t) => S.db.from(t) });
  let sendN = 0;
  globalThis.fetch = async (u, o) => { u = String(u);
    if (/\/auth\/v1\/admin\/users/.test(u)) { (S.auth = S.auth || []).push(u); const tk = String((o && o.headers && o.headers.Authorization) || '');   /* som Supabase Auth: tokenet tjekkes før opslaget */
      if (!/\.gyldig$/.test(tk)) return new Response('{"msg":"invalid JWT"}', { status: 401 });
      if (/\/admin\/users\/00000000-0000-0000-0000-000000000000$/.test(u)) return new Response('{"code":"user_not_found"}', { status: 404 });
      return new Response(JSON.stringify({ users: [{ id: 'u1', email: 'person@eksempel.invalid' }] }), { status: 200 }); }
    if (/sentitems\/messages/.test(u) && S.opslagHaenger) return new Promise(() => {});   /* opslaget i Sendt svarer aldrig */
    if (/login\.microsoftonline/.test(u)) { S.login++; if (S.vedLogin) S.vedLogin(); if (S.loginKast) throw new TypeError('fetch failed (prøvens indgreb)'); return S.tokenFejl ? new Response('{}', { status: 500 }) : new Response(JSON.stringify({ access_token: 'tok' }), { status: 200 }); }
    if (/api\.brevo\.com/.test(u)) { S.brevo.push(JSON.parse(o.body)); return new Response('{}', { status: 201 }); }
    if (/\/sendMail$/.test(u)) { const nr = S.graph.length + 1; if (S.foerSend) S.foerSend(nr); if (S.doerVed && nr === S.doerVed) return new Promise(() => {});   /* kørslen stopper her (Supabase slår den ihjel) */
      if (S.tidPrSend) globalThis.__frem += S.tidPrSend;
      const st = S.graphSvar ? S.graphSvar(nr) : 202; S.graph.push(JSON.parse(o.body));
      if (st === 'net') throw new TypeError('fetch failed (prøvens indgreb)');
      if (st === 'timeout') throw new DOMException('The operation timed out (prøvens indgreb)', 'TimeoutError'); return new Response('', { status: st }); }
    return new Response(JSON.stringify({ value: [] }), { status: 200 }); };
  const rigtig = fs.readFileSync(path.join(KILDE, 'index.ts'), 'utf8');
  const kor = async (h, navn) => { const fund = []; let m = 0; const ok = (b, t) => { m++; if (!b) fund.push(t); };
    try { await PUNKTER[navn](h, ok); } catch (e) { fund.push('stoppede: ' + (e && e.message || e)); } return { m, fund }; };
  const h = await indlaes('rigtig', rigtig);
  const tal = [];
  for (const navn of Object.keys(PUNKTER)) { const r = await kor(h, navn); n += r.m; r.fund.forEach((f) => fejl.push(navn + ': ' + f)); tal.push(navn + ' ' + (r.fund.length ? 'FEJL' : 'OK')); }
  /* faldene */
  let vi = 0; const faldt = [];
  for (const [navn, fra, til] of VARIANTER) {
    vi++; n++;
    if (rigtig.split(fra).length !== 2) { fejl.push('variant ' + vi + ' (' + navn + '): stykket findes ikke præcis én gang i index.ts — prøven er forældet'); continue; }
    const hv = await indlaes('v' + vi, rigtig.replace(fra, til)); const r = await kor(hv, navn);
    if (!r.fund.length) fejl.push('variant ' + vi + ' (' + navn + ' fjernet) faldt IKKE — punktet måler ikke det, det skal');
    else faldt.push(navn + ': ' + r.fund[0].slice(0, 90));
  }
  /* repoets nuværende udgave uden art plan skal falde på alle punkter */
  const gammelSti = process.env.PLANOUT_GAMMEL;
  if (gammelSti) { const hg = await indlaes('gammel', fs.readFileSync(gammelSti, 'utf8')); let alle = 0, faldneG = 0;
    const navneG = [];
    for (const navn of Object.keys(PUNKTER)) { alle++; const r = await kor(hg, navn); if (r.fund.length) { faldneG++; navneG.push(navn + ' (' + r.fund[0].slice(0, 110) + ')'); } }
    console.log('PLANOUTSERVER GAMMEL: ' + faldneG + ' af ' + alle + ' punkter faldt på ' + gammelSti + '\n  ' + navneG.join('\n  ')); }
  console.log('PLANOUTSERVER PUNKTER: ' + tal.join(' · '));
  console.log('PLANOUTSERVER FALD: ' + faldt.length + ' af ' + VARIANTER.length + ' varianter faldt på deres punkt\n  ' + faldt.join('\n  '));
} catch (e) { fejl.push('prøven stoppede: ' + (e && e.stack || e)); }
globalThis.setTimeout = setT; Date.now = nuT;
fs.rmSync(KOER, { recursive: true, force: true });
console.log(fejl.length ? 'PLANOUTSERVER FEJL: ' + fejl.length + ' af ' + n + '\n' + fejl.slice(0, 20).join('\n') : 'PLANOUTSERVER OK ' + n + ' tjek'); process.exit(fejl.length ? 1 : 0);
