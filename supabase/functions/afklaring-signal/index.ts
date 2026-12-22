// AFKLARING-SIGNAL · Edge Function "afklaring-signal" — lagt op af Codex 18/12 ca. 19.30 (fundet af morgentjekket 19/12; repoet = serverens udgave)
// Landingssiden energida.dk gemmer her et samtykke til Meta-maaling, foer kunden betaler Personlig afklaring. stripe-koeb sender bagefter
// ét Purchase-signal, hvis koebet er betalt. Den er offentlig af natur (som en pixel).
//
// DE SEKS LINJER · sikkerhedskontraktens §3
// 1. VERIFY JWT: FRA. Dokumenteret undtagelse: kalderen er en besoegende paa landingssiden uden login.
// 2. HVEM MAA KALDE DEN: alle. Origin skal vaere https://energida.dk, POST, application/json og hoejst 1 KB — det stopper browsere
//    fra andre sider, men IKKE et script, der saetter Origin selv.
// 3. EGEN AUTHORIZATION: ingen ud over formatet: op »create« kraever choice 'meta-purchase-v1' og et klik-id paa 10–500 tegn
//    [a-zA-Z0-9_-]; op »revoke« kraever en UUID-reference. Svaret er kun en ny tilfaeldig reference; intet laeses tilbage.
// 4. SERVICE-ROLE: JA, kun til RPC afklaring_signal_opret_v2 (create) og afklaring_signal_v1 (revoke).
// 5. RAEKKEVIDDE: afklaring_signal.refs (reference, fbc, user agent) og afklaring_signal.ip_tael (hash af IP + timen) via
//    afklaring_signal_opret_v2 (create) og afklaring_signal_v1 (revoke).
//    Ingen navne, mails eller rå IP.
// 6. OMKOSTNING: ingen direkte; ét RPC-kald pr. kald. LOFT (19/12, AFKLARING-SIGNAL-LOFT): hoejst 3 samtykker pr. klik-id og 20 pr. IP
//    pr. time og 300 i alt pr. time — ellers 429. IP gemmes kun som hash af IP + timen og ryddes efter en time.
// UDRULNING: KUN efter supabase/sql/2026-12-19-afklaring-signal-loft.sql og en groen rolletest (tools/sikkerhedschefen/rolletest-afklaring-signal.sql).
const origin='https://energida.dk'
const sha=async(x:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('')
Deno.serve(async req=>{
 const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type','cache-control':'no-store','content-type':'application/json'}
 const result=(status:number,obj:unknown=null)=>new Response(status===204?null:JSON.stringify(obj),{status,headers})
 if(req.headers.get('origin')!==origin)return result(403)
 if(req.method==='OPTIONS')return result(204)
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length')||9999)>1024)return result(400)
 try {
 const tekst=await req.text()
 if(tekst.length>1024)return result(400)
 const b=JSON.parse(tekst)
 const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
 const rpc=async(navn:string,params:unknown)=>{
 const r=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/'+navn,{method:'POST',headers:{apikey:key,authorization:'Bearer '+key,'content-type':'application/json'},body:JSON.stringify(params),redirect:'error',signal:AbortSignal.timeout(5000)})
 return r.ok?await r.json():null
 }
 if(b.op==='revoke'&&typeof b.ref==='string'&&/^[a-f0-9-]{36}$/.test(b.ref))return result(await rpc('afklaring_signal_v1',{op:'revoke',k:b.ref})===true?204:503)
 if(b.op!=='create'||b.choice!=='meta-purchase-v1'||typeof b.click!=='string'||!/^[a-zA-Z0-9_-]{10,500}$/.test(b.click))return result(400)
 const browser=(req.headers.get('user-agent')||'').slice(0,512)
 if(!browser)return result(400)
 const ip=(req.headers.get('x-forwarded-for')||'').split(',')[0].trim()||'ukendt'
 const ipkey=await sha('afklaring-signal:'+ip+':'+Math.floor(Date.now()/3600000))
 const k=crypto.randomUUID()
 const svar=await rpc('afklaring_signal_opret_v2',{k,clickid:'fb.1.'+Date.now()+'.'+b.click,browser,ipkey})
 return svar==='ok'?result(200,{ref:k}):svar==='loft'?result(429):result(503)
 }catch{return result(400)}
})
