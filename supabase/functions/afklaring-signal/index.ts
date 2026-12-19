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
// 4. SERVICE-ROLE: JA, kun til RPC afklaring_signal_v1 (create/revoke).
// 5. RAEKKEVIDDE: den tabel, afklaring_signal_v1 skriver i: reference (UUID), fbc (klik-id) og browserens user agent (hoejst 512 tegn).
//    Ingen navne, mails eller IP.
// 6. OMKOSTNING: ingen direkte; ét RPC-kald pr. kald. Intet loft endnu paa antal raekker — se den slukkede strammelse
//    (AFKLARINGSIGNAL-LOFT i noteskuffen 19/12).
const origin='https://energida.dk'
Deno.serve(async req=>{
 const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type','cache-control':'no-store','content-type':'application/json'}
 const result=(status:number,obj:unknown=null)=>new Response(status===204?null:JSON.stringify(obj),{status,headers})
 if(req.headers.get('origin')!==origin)return result(403)
 if(req.method==='OPTIONS')return result(204)
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length')||9999)>1024)return result(400)
 try {
 const b=await req.json()
 const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
 const rpc=async(params:unknown)=>{
 const r=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/afklaring_signal_v1',{method:'POST',headers:{apikey:key,authorization:'Bearer '+key,'content-type':'application/json'},body:JSON.stringify(params),redirect:'error',signal:AbortSignal.timeout(3500)})
 return r.ok && await r.json()===true
 }
 if(b.op==='revoke'&&/^[a-f0-9-]{36}$/.test(b.ref))return result(await rpc({op:'revoke',k:b.ref})?204:503)
 if(b.op!=='create'||b.choice!=='meta-purchase-v1'||typeof b.click!=='string'||!/^[a-zA-Z0-9_-]{10,500}$/.test(b.click))return result(400)
 const browser=req.headers.get('user-agent')?.slice(0,512)
 const k=crypto.randomUUID()
 const ok=await rpc({op:'create',k,clickid:'fb.1.'+Date.now()+'.'+b.click,browser})
 return ok?result(200,{ref:k}):result(503)
 }catch{return result(400)}
})
