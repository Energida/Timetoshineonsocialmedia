// AFKLARING-BOOKING · lagt op af Codex 18/12 (hændelsesloggen »Personlig afklaring«); repoet = serverens udgave, hentet 19/12 af fejltraaden. De seks linjer følger her.
// JWT off: redirect from Stripe, no Energida login.
// Caller: paid checkout for Personlig afklaring only.
// Auth: verify Stripe live status, link, DKK amount, charge and refunds.
// Service role: only calls afklaring_reserve after validation.
// Data: payment/session fingerprints, UUID, timestamp, private one-use URL.
// Cost: normal quotas, one Calendly meeting link per payment.
// LOFT (19/12, Idas betingelse 4): højst 30 opslag pr. IP pr. time og 600 i alt pr. time (afklaring_booking_loft, kun hash af IP + timen), FØR Stripe spørges.
// UDRULNING: KUN efter supabase/sql/2026-12-19-afklaring-signal-loft.sql og en grøn rolletest.
const dkDate=days=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Copenhagen'}).format(new Date(Date.now()+days*86400000))
const sha=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('')
const env=k=>Deno.env.get(k)
async function api(url,key,body=null,extra={}){
const r=await fetch(url,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+env(key),'Content-Type':'application/json',...extra},body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(9000)})
if(!r.ok)throw Error(String(r.status));return r.json()}
Deno.serve(async req=>{
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex'}
const fail=(n=403)=>new Response('Vi kan ikke åbne din booking lige nu. Betal ikke igen. Kontakt kontakt@energida.dk, hvis du har betalt.',{status:n,headers})
const id=new URL(req.url).searchParams.get('session_id')
if(req.method!=='GET'||!/^cs_live_[a-zA-Z0-9]{20,150}$/.test(id))return fail()
let step=0
try{
const ip=(req.headers.get('x-forwarded-for')||'').split(',')[0].trim()||'ukendt'
const loft=await api(env('SUPABASE_URL')+'/rest/v1/rpc/afklaring_booking_loft','SUPABASE_SERVICE_ROLE_KEY',{ipkey:await sha('afklaring-booking:'+ip+':'+Math.floor(Date.now()/3600000))},{apikey:env('SUPABASE_SERVICE_ROLE_KEY')})
if(loft!=='ok')return fail(429)
const x=await api('https://api.stripe.com/v1/checkout/sessions/'+id+'?expand[]=payment_intent.latest_charge','STRIPE_LAES_NOEGLE')
const pi=x.payment_intent,ch=pi?.latest_charge
if(x.id!==id||x.livemode!==true||x.mode!=='payment'||x.status!=='complete'||x.payment_status!=='paid'||x.payment_link!=='plink_1UnyIBAgaTm6lsOTwjOygL6r'||x.amount_total!==349500||x.currency!=='dkk'||!/^pi_[a-zA-Z0-9]+$/.test(pi?.id)||pi.status!=='succeeded'||pi.amount_received!==349500||pi.currency!=='dkk'||ch?.paid!==true||ch.refunded!==false||ch.amount_refunded!==0||ch.disputed!==false)return fail()
step=1
const p=await sha(pi.id),s=await sha(id),c=crypto.randomUUID(),cal='CALENDLY_BOOKING_TOKEN',k='SUPABASE_SERVICE_ROLE_KEY'
const user=(await api('https://api.calendly.com/users/me',cal)).resource
if(user.scheduling_url!=='https://calendly.com/kontakt-energida')return fail()
const reserve=u=>api(env('SUPABASE_URL')+'/rest/v1/rpc/afklaring_reserve',k,{p,s,c,u},{apikey:env(k)})
step=2
let dest=await reserve(null)
if(dest==='issue'){
step=3
const body={name:'Personlig afklaring',host:user.uri,duration:180,timezone:'Europe/Copenhagen',date_setting:{type:'date_range',start_date:dkDate(1),end_date:dkDate(60)},location:{kind:'custom',location:'Online – jeg sender mødelinket'}}
const r=(await api('https://api.calendly.com/one_off_event_types',cal,body)).resource
if(r.type!=='AdhocEventType'||r.secret!==true||r.kind!=='solo'||r.active!==true||r.duration!==180||r.name!==body.name||!r.scheduling_url) return fail()
step=4
dest=await reserve(r.scheduling_url)
}
if(!new RegExp('^https://calendly[.]com/d/[a-zA-Z0-9_-]+(/[a-zA-Z0-9_-]+)?$').test(dest))return fail(409)
return new Response(null,{status:303,headers:{...headers,Location:dest}})
}catch(e){console.log('booking stage',step);return fail(503)}
})