// AFKLARING-SIGNAL-LOFT · kildeprøve (19/12): kører funktionen med en falsk database (intet net, intet skrives). Faldt på serverens udgave 18/12, består med loftet.  node tools/sikkerhedschefen/prove-afklaring-signal.mjs supabase/functions/afklaring-signal/index.ts
import fs from 'fs'; import m from 'module';
const src=m.stripTypeScriptTypes(fs.readFileSync(process.argv[2],'utf8'),{mode:'strip'});
let handler, kald=[]; let svarFra='ok';
globalThis.Deno={serve:h=>{handler=h},env:{get:k=>k==='SUPABASE_URL'?'https://x.supabase.co':'SR'}};
globalThis.fetch=async(url,o)=>{kald.push({url,body:JSON.parse(o.body)});const navn=url.split('/').pop();return new Response(JSON.stringify(navn==='afklaring_signal_v1'?true:svarFra),{status:200})};
await import('data:text/javascript,'+encodeURIComponent(src));
const R=(o={})=>{const body=o.m==='OPTIONS'?undefined:(o.b??JSON.stringify({op:'create',choice:'meta-purchase-v1',click:'abcdefghijk'}));return new Request('https://f/afklaring-signal',{method:o.m||'POST',headers:Object.assign({origin:'https://energida.dk','content-type':'application/json','user-agent':'UA','x-forwarded-for':'1.2.3.4, 5.6.7.8','content-length':String(body?Buffer.byteLength(body):0)},o.h||{}),body})};
const fejl=[]; const T=(b,t)=>{if(!b)fejl.push(t)};
T((await handler(R({h:{origin:'https://ond.dk'}}))).status===403,'fremmed origin ikke 403');
T((await handler(R({b:JSON.stringify({op:'create',choice:'x',click:'abcdefghijk'})}))).status===400,'forkert choice ikke 400');
T((await handler(R({b:JSON.stringify({op:'create',choice:'meta-purchase-v1',click:'abc'})}))).status===400,'for kort klik ikke 400');
T((await handler(R({b:'{"op":"create","pad":"'+'x'.repeat(1100)+'"}'}))).status===400,'over 1 KB ikke 400');
kald=[]; let r=await handler(R()); T(r.status===200&&/^[a-f0-9-]{36}$/.test((await r.json()).ref),'gyldigt create ikke 200 med ref');
const b=kald[0]?.body||{}; T(kald[0]?.url.endsWith('afklaring_signal_opret_v2'),'create kalder ikke v2'); T(Object.keys(b).sort().join()==='browser,clickid,ipkey,k','andre felter end de kendte: '+Object.keys(b)); T(/^[a-f0-9]{64}$/.test(b.ipkey)&&!JSON.stringify(b).includes('1.2.3.4'),'rå IP sendt');
svarFra='loft'; T((await handler(R())).status===429,'loft giver ikke 429');
svarFra=null; T((await handler(R())).status===503,'fejl giver ikke 503');
T((await handler(R({b:JSON.stringify({op:'revoke',ref:'00000000-0000-4000-8000-000000000000'})}))).status===204,'revoke ikke 204');
console.log(fejl.length?'SIGNALLOFT FEJL '+fejl.join(' ## '):'SIGNALLOFT OK (12 tjek)');
