// IDAS FIRE BETINGELSER (Ida 19/12 via Le Chef: »Ja, begge funktioner må være offentligt tilgængelige, forudsat at …«).
// Kører repoets kilder (= serverens, tjekket af tjek_udrulning) med falsk Stripe, falsk database og falsk Meta. Intet net, intet skrives.
// Brug: node prove_afklaring.mjs <repo>   → én JSON-linje {"B1":[fejl…],"B2":[…],"B3":[…],"B4":[…]}
import fs from 'node:fs'; import path from 'node:path'; import m from 'node:module'
const repo = process.argv[2], F = n => path.join(repo, 'supabase', 'functions', n, 'index.ts')
const fejl = { B1: [], B2: [], B3: [], B4: [] }, T = (b, k, t) => { if (!b) fejl[k].push(t) }
const strip = s => m.stripTypeScriptTypes(s, { mode: 'strip' })
let kald = [], handler
globalThis.Deno = { serve: h => { handler = h }, env: { get: k => k === 'SUPABASE_URL' ? 'https://db.test' : 'NOEGLE' } }
const last = async fil => { handler = null; await import('data:text/javascript,' + encodeURIComponent(strip(fs.readFileSync(fil, 'utf8'))) + '%0A//' + Math.random()); return handler }
const svar = (o, s = 200) => new Response(JSON.stringify(o), { status: s })

// ---------- afklaring-booking ----------
const SID = 'cs_live_' + 'a'.repeat(30)
const betalt = () => ({ id: SID, livemode: true, mode: 'payment', status: 'complete', payment_status: 'paid', payment_link: 'plink_1UnyIBAgaTm6lsOTwjOygL6r', amount_total: 349500, currency: 'dkk',
  payment_intent: { id: 'pi_abc123', status: 'succeeded', amount_received: 349500, currency: 'dkk', latest_charge: { paid: true, refunded: false, amount_refunded: 0, disputed: false } } })
let stripeSession, reserveSvar, loftSvar
globalThis.fetch = async (url, o = {}) => { url = String(url); kald.push({ url, o })
  if (url.includes('api.stripe.com/v1/checkout/sessions/')) return svar(stripeSession)
  if (url.endsWith('/rpc/afklaring_booking_loft')) return svar(loftSvar)
  if (url.endsWith('/rpc/afklaring_reserve')) { const b = JSON.parse(o.body); return svar(b.u ? b.u : reserveSvar) }
  if (url.includes('calendly.com/users/me')) return svar({ resource: { scheduling_url: 'https://calendly.com/kontakt-energida', uri: 'https://api.calendly.com/users/x' } })
  if (url.includes('calendly.com/one_off_event_types')) return svar({ resource: { type: 'AdhocEventType', secret: true, kind: 'solo', active: true, duration: 180, name: 'Personlig afklaring', scheduling_url: 'https://calendly.com/d/abc-123' } })
  return svar(null, 404) }
const booking = await last(F('afklaring-booking'))
const book = async () => { kald = []; return handler === booking ? booking(new Request('https://f/afklaring-booking?session_id=' + SID, { headers: { 'x-forwarded-for': '1.2.3.4' } })) : null }
const reserveret = () => kald.some(k => k.url.endsWith('/rpc/afklaring_reserve')), link = () => kald.some(k => k.url.includes('one_off_event_types'))
loftSvar = 'ok'; reserveSvar = 'issue'
// B1: kun en Stripe-session, der er HENTET fra Stripe, gennemført, betalt, rigtigt beløb og link, ikke refunderet/tvist
for (const [navn, ret] of [['status ikke complete', s => s.status = 'open'], ['payment_status ikke paid', s => s.payment_status = 'unpaid'], ['forkert beløb', s => s.amount_total = 100],
  ['forkert betalingslink', s => s.payment_link = 'plink_andet'], ['testtilstand', s => s.livemode = false], ['refunderet', s => s.payment_intent.latest_charge.refunded = true],
  ['tvist', s => s.payment_intent.latest_charge.disputed = true], ['betalingen ikke gennemført', s => s.payment_intent.status = 'processing'], ['andet id end det sendte', s => s.id = 'cs_live_' + 'b'.repeat(30)]]) {
  stripeSession = betalt(); ret(stripeSession); const r = await book()
  T(r && r.status >= 400 && !reserveret(), 'B1', 'booking godtog en session med ' + navn + ' (svar ' + (r && r.status) + ')') }
stripeSession = betalt(); let r = await book()
T(kald.some(k => k.url.includes('api.stripe.com/v1/checkout/sessions/' + SID) && /Bearer NOEGLE/.test(JSON.stringify(k.o.headers || {}))), 'B1', 'booking spørger ikke selv Stripe om sessionen med serverens nøgle')
T(r && r.status === 303 && reserveret(), 'B1', 'en gyldig betaling gav ikke et bookinglink (svar ' + (r && r.status) + ') — prøven måler ikke det, den skal')
// B2: et bookinglink laves kun, når basen siger 'issue' (første gang); ellers samme link eller stop
reserveSvar = 'locked'; r = await book(); T(r && r.status >= 400 && !link(), 'B2', 'booking lavede et nyt bookinglink, selv om betalingen allerede var brugt')
reserveSvar = 'https://calendly.com/d/gammel-1'; r = await book(); T(r && r.status === 303 && !link() && r.headers.get('location') === 'https://calendly.com/d/gammel-1', 'B2', 'en brugt betaling fik ikke sit eget link igen, men et nyt')
const gate = (fs.readdirSync(path.join(repo, 'supabase', 'sql')).filter(f => /afklaring-booking-gate/.test(f)).map(f => fs.readFileSync(path.join(repo, 'supabase', 'sql', f), 'utf8'))[0] || '')
T(/payment_hash text primary key/.test(gate) && /session_hash text unique not null/.test(gate), 'B2', 'reservationen har ikke unik nøgle på betaling og session (supabase/sql/*afklaring-booking-gate.sql)')
T(/insert into afklaring_private\.reservation[^;]*on conflict do nothing;\s*if found then return 'issue'/.test(gate), 'B2', 'afklaring_reserve indsætter ikke atomisk (on conflict do nothing → issue kun første gang)')
// B4 booking: loftet spørges FØR Stripe, og 'loft' stopper med 429
loftSvar = 'loft'; stripeSession = betalt(); r = await book()
T(kald.some(k => k.url.endsWith('/rpc/afklaring_booking_loft')), 'B4', 'afklaring-booking har intet loft på antal kald (afklaring_booking_loft kaldes ikke)')
T(r && r.status === 429 && !kald.some(k => k.url.includes('api.stripe.com')), 'B4', 'afklaring-booking spørger Stripe, selv om loftet er nået (svar ' + (r && r.status) + ')')

// ---------- afklaring-signal ----------
let signalSvar = 'ok'
globalThis.fetch = async (url, o = {}) => { url = String(url); kald.push({ url, o, b: o.body ? JSON.parse(o.body) : null }); return svar(url.endsWith('afklaring_signal_v1') ? true : signalSvar) }
const signal = await last(F('afklaring-signal'))
const send = async b => { kald = []; const body = JSON.stringify(b); return signal(new Request('https://f/afklaring-signal', { method: 'POST', body, headers: { origin: 'https://energida.dk', 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(body)), 'user-agent': 'UA', 'x-forwarded-for': '1.2.3.4' } })) }
// B3: samtykket gemmes kun med det udtrykkelige valg 'meta-purchase-v1'
r = await send({ op: 'create', click: 'abcdefghijk' }); T(r.status === 400 && !kald.length, 'B3', 'afklaring-signal gemte et samtykke uden valget meta-purchase-v1')
r = await send({ op: 'create', choice: 'meta-purchase-v1', click: 'abcdefghijk' }); T(r.status === 200, 'B3', 'afklaring-signal gemte ikke et gyldigt samtykke — prøven måler ikke det, den skal')
// B4 signal: loftet
T(kald.some(k => k.url.endsWith('afklaring_signal_opret_v2')), 'B4', 'afklaring-signal har intet loft på antal kald (afklaring_signal_opret_v2 kaldes ikke)')
signalSvar = 'loft'; r = await send({ op: 'create', choice: 'meta-purchase-v1', click: 'abcdefghijk' }); T(r.status === 429, 'B4', 'afklaring-signal svarer ikke 429, når loftet er nået (' + r.status + ')')

// ---------- stripe-koeb: Meta-signalet kræver samtykke ----------
const sk = fs.readFileSync(F('stripe-koeb'), 'utf8'), a = sk.indexOf('async function purchaseId'), b = sk.indexOf('export async function sendMeta')
T(a > 0 && b > a, 'B3', 'stripe-koeb har ikke længere purchaseId/purchase før sendMeta — prøven kan ikke finde samtykke-kontrollen')
if (a > 0 && b > a) {
  const purchase = new Function(strip(sk.slice(a, b)).replace('export async function purchase', 'async function purchase') + '\nreturn purchase')()
  const cs = { id: 'cs_live_x', payment_link: 'plink_1UnyIBAgaTm6lsOTwjOygL6r', livemode: true, status: 'complete', payment_status: 'paid', mode: 'payment', currency: 'dkk', amount_total: 349500, client_reference_id: 'eg1_r',
    payment_intent: { id: 'pi_1', status: 'succeeded', currency: 'dkk', amount_received: 349500, amount: 349500, latest_charge: { paid: true, refunded: false, amount_refunded: 0, disputed: false, status: 'succeeded', captured: true, currency: 'dkk', amount: 349500, amount_captured: 349500 } } }
  const ev = { type: 'checkout.session.completed', livemode: true, created: 1734600000, data: { object: { id: 'cs_live_x' } } }
  const ok = { ref: 'eg1_r', marketing: true, revoked: false, fbc: 'fb.1.1.x', ua: 'UA' }
  let sendt = 0; const lev = { once: async () => { sendt++; return true } }
  for (const [navn, c] of [['intet samtykke', null], ['trukket tilbage', { ...ok, revoked: true }], ['uden marketing-samtykke', { ...ok, marketing: false }], ['samtykke til et andet køb', { ...ok, ref: 'eg1_andet' }], ['uden klik-id', { ...ok, fbc: '' }]]) {
    sendt = 0; await purchase(ev, cs, c, lev).catch(() => false); T(sendt === 0, 'B3', 'stripe-koeb sendte Meta-signalet med ' + navn) }
  sendt = 0; await purchase(ev, cs, ok, lev).catch(() => false)
  T(sendt === 1, 'B3', 'stripe-koeb sendte ikke signalet med gyldigt samtykke — prøven måler ikke det, den skal (købskravene i purchase kan have ændret sig)')
  const rs = sk.slice(sk.indexOf('async function routeSignal'))
  T(/const consent=await rpc\('claim'\)\s*\n?\s*if\(!consent\)return/.test(rs) && rs.indexOf("if(!consent)return") < rs.indexOf('sendMeta('), 'B3', 'stripe-koeb henter ikke samtykket (claim) og stopper uden det, før Meta kaldes')
}
console.log(JSON.stringify(fejl))
