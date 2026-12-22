import {sendProfilPaamindelse} from './flow.js';
import {profilSnapshot} from './snapshot.js';
import {mailsProfilHtml} from './render.js';
const MAIL_ID='profil-paamindelse';
const fail=()=>{throw Error('Opslaget kunne ikke bekræftes')};
const value=r=>{if(!r||r.error)fail();return r.data};
const pattern=email=>email.replace(/[\\%_]/g,'\\$&');
async function config(db){const r=value(await db.from('skema_svar').select('svar').eq('kode','ENERGIDA').eq('navn','Ida').eq('skema','mail_tekster').maybeSingle());return r?.svar?.['48t']||null}
export async function runProfilMail(db,options={}){
  const nu=Number(options.nu),g=await config(db);
  if(g?.aktiv!==true)return {ok:true,grund:'slukket',sendt:0};
  const aktiveretTid=Date.parse(g.aktiveretFra);
  if(!Number.isFinite(aktiveretTid)||aktiveretTid>nu)return {ok:false,grund:'aktiveringsgraense-mangler',sendt:0};
  if(g.design!=='profil-c'||!g.emne||!Array.isArray(g.fliser)||!g.fliser.some(f=>f.et&&f.tekst)||!g.fliser.some(f=>f.t==='knap'&&f.tekst))return {ok:false,grund:'mail-ikke-klar',sendt:0};
  if(!options.brevo)return {ok:false,grund:'brevo-mangler',sendt:0};
  // Kun købsinvitationer efter aktiveringen. Hver side læses i en stabil orden.
  const purchases=[];
  for(let page=0;page<100;page++){
    const rows=value(await db.from('mail_log').select('id,mail_id,email,created_at').like('mail_id','login:cs_%').gte('created_at',new Date(aktiveretTid).toISOString()).lte('created_at',new Date(nu-864e5).toISOString()).order('created_at').order('id').range(page*200,page*200+199));
    if(!Array.isArray(rows))fail();purchases.push(...rows);
    if(rows.length<200)break;if(page===99)throw Error('Købslisten kræver manuel kontrol');
  }
  if(!purchases.length)return {ok:true,grund:'ingen-forfaldne',sendt:0};
  const wanted=new Set(purchases.map(p=>String(p.email||'').trim().toLowerCase())),users=new Map();
  for(let page=1;page<=100;page++){
    const r=await db.auth.admin.listUsers({page,perPage:200});if(r.error||!Array.isArray(r.data?.users))fail();
    for(const u of r.data.users){const email=String(u.email||'').trim().toLowerCase();if(wanted.has(email)){if(users.has(email))fail();users.set(email,u)}}
    if(r.data.users.length<200)break;if(page===100)throw Error('Loginlisten kræver manuel kontrol');
  }
  const result={ok:true,sendt:0,sprunget:0,fejl:0};let attempts=0;
  for(const purchase of purchases){
    const email=String(purchase.email||'').trim().toLowerCase(),original=users.get(email);
    if(!original){result.sprunget++;continue}let ownClaim=null;
    const ports={
      async snapshot(){
        const fresh=await db.auth.admin.getUserById(original.id);if(fresh.error||!fresh.data?.user)fail();
        const user=fresh.data.user,kode=String(user.app_metadata?.kode||'').trim().toUpperCase(),virk=user.app_metadata?.virksomhed_id;
        if(!kode||!virk)return null;
        const vk=value(await db.from('virksomhedskoder').select('aktiv,virksomhed_id').eq('kode',kode).maybeSingle());
        if(!vk||vk.aktiv===false||vk.virksomhed_id!==virk)return null;
        const d=value(await db.from('skema_svar').select('svar').eq('kode',kode).eq('navn','config').eq('skema','kunde_def').maybeSingle());
        if(!d?.svar)return null;
        const rows=value(await db.from('skema_svar').select('navn,skema').eq('kode',kode).eq('skema','adgangskode_valgt').ilike('navn',pattern(email)));
        const logs=value(await db.from('mail_log').select('id,mail_id,status').ilike('email',pattern(email)).in('mail_id',[MAIL_ID,'velkomst']));
        const afmeldt=value(await db.from('mail_afmeldt').select('email').ilike('email',pattern(email)).maybeSingle());
        if(afmeldt)return null;
        const complete=logs.some(r=>r.mail_id==='velkomst'&&r.status==='sendt');
        const s=profilSnapshot({nu:Date.now(),aktiveretTid,purchase,user,def:d.svar,rows,opslagOk:true,sendtFoer:logs.some(r=>r.mail_id===MAIL_ID&&r.id!==ownClaim)});
        if(s&&complete)s.profilFaerdig=true;return s;
      },
      async enabled(){const fresh=await config(db);return fresh?.aktiv===true&&fresh.design==='profil-c'&&fresh.aktiveretFra===g.aktiveretFra},
      async capacity(){const r=await db.from('mail_log').select('id',{head:true,count:'exact'}).gte('created_at',new Date(Date.now()-864e5).toISOString());if(r.error||!Number.isFinite(r.count))fail();return r.count<280},
      async claim(x){
        // Den særskilte unikke profilregel gælder ALLE statusværdier. Ingen falsk 'sendt'-reservation.
        const r=await db.from('mail_log').insert({mail_id:MAIL_ID,email:x.email,emne:g.emne,status:'fejl',fejl:'Afsendelsen er reserveret; resultat afventer.'}).select('id');
        if(r.error?.code==='23505')return null;if(r.error||r.data?.length!==1)fail();ownClaim=r.data[0].id;attempts++;return ownClaim;
      },
      async finish(id,r){const sent=r.status==='sendt';const q=await db.from('mail_log').update({status:sent?'sendt':'fejl',brevo_id:r.brevo_id||null,fejl:sent?null:(r.status==='ukendt'?'Levering ukendt; må ikke gensendes automatisk. ':r.status==='sprunget'?'Sprunget over. ':'')+r.grund}).eq('id',id).eq('mail_id',MAIL_ID).select('id');if(q.error||q.data?.length!==1)fail()},
      auth:{generateLink:x=>db.auth.admin.generateLink(x)},
      async render(o){return {emne:g.emne,html:mailsProfilHtml(g,o)}},
      async send(mail){
        const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':options.brevo,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'Energida',email:'Kontakt@energida.dk'},replyTo:{name:'Ida - Energida',email:'kontakt@energida.dk'},to:[{email:mail.email}],subject:mail.emne,htmlContent:mail.html,tags:[MAIL_ID]})});
        let j=null;try{j=await r.json()}catch{}
        return {ok:r.ok,messageId:r.ok?String(j?.messageId||''):null,definitivtAfvist:!r.ok&&r.status>=400&&r.status<500};
      }
    };
    try{const r=await sendProfilPaamindelse(purchase.id,ports);if(r.sendt)result.sendt++;else if(['sprunget-over','allerede-behandlet','aendret-kunde'].includes(r.grund))result.sprunget++;else result.fejl++}catch{result.fejl++}
    if(attempts>=200)break;
  }
  return result;
}
