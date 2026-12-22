// Ren beslutning. Ingen netværk, kontooprettelse eller afsendelse.
function profilPaamindelse(x) {
  const nej=grund=>({send:false,grund});
  if(!x||x.opslagOk!==true) return nej('opslagsfejl');
  if(!x.kontoId||!x.kode||x.produkt!=='yougotthis'||x.nytKoeb!==true) return nej('ikke-nyt-ygt-koeb');
  if(![x.nu,x.koebTid,x.aktiveretTid].every(Number.isFinite)) return nej('mangler-tid');
  if(x.koebTid<x.aktiveretTid) return nej('foer-aktivering');
  if(x.nu-x.koebTid<86400000) return nej('for-tidligt');
  if(x.test!==false) return nej('tester-eller-uafklaret');
  if(x.profilFaerdig!==false) return nej('faerdig-eller-uafklaret');
  if(x.sendtFoer!==false) return nej('allerede-sendt-eller-uafklaret');
  if(typeof x.kodeValgt!=='boolean') return nej('kodevalg-uafklaret');
  return {send:true,link:x.kodeValgt?'login':'personligt'};
}


const MAIL_ID='profil-paamindelse';
const LOGIN='https://b2b.energida.dk/';
// Portene leveres af den autentificerede server. Ingen modtagere eller HTML fra offentlig request.
async function sendProfilPaamindelse(purchaseId,ports) {
  const resultat=(grund,sendt=false)=>({sendt,grund});
  const hent=async()=>{
    const s=await ports.snapshot(purchaseId);
    if(!s||!profilPaamindelse(s).send) return null;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s.email||''))) return null;
    return {...s,email:s.email.trim().toLowerCase()};
  };
  let s;try{s=await hent()}catch{return resultat('opslagsfejl')}
  if(!s)return resultat('sprunget-over');
  if(await ports.enabled()!==true)return resultat('slukket');
  if(await ports.capacity()!==true)return resultat('doegnloft');
  // Atomisk og varig reservation: unik pr. normaliseret mail, også ved fejl/ukendt levering.
  const claim=await ports.claim({mail_id:MAIL_ID,email:s.email,status:'sender'});
  if(!claim)return resultat('allerede-behandlet');
  let attempted=false;
  const slut=async(status,grund,brevoId)=>{
    await ports.finish(claim,{status,grund,brevo_id:brevoId||null});
    return resultat(grund,status==='sendt');
  };
  try {
    const frisk=await hent();
    if(!frisk||frisk.kontoId!==s.kontoId||frisk.kode!==s.kode||frisk.email!==s.email)return await slut('sprunget','aendret-kunde');
    s=frisk;let link=LOGIN;
    if(!s.kodeValgt){
      // Recovery kræver en eksisterende konto. Ingen kontooprettelse og intet password-kald.
      const r=await ports.auth.generateLink({type:'recovery',email:s.email,options:{redirectTo:LOGIN}});
      if(r.error||!r.data||r.data.user?.id!==s.kontoId||String(r.data.user.email||'').trim().toLowerCase()!==s.email)return await slut('fejl','linkfejl');
      const token=String(r.data.properties?.hashed_token||'');
      if(!/^[A-Za-z0-9_-]{10,200}$/.test(token))return await slut('fejl','linkfejl');
      link=LOGIN+'#opret='+encodeURIComponent(token)+'&m='+encodeURIComponent(s.email)+'&type=recovery';
    }
    // Sidste opslag stopper en profil, der blev færdig eller markeret tester under klargøringen.
    const sidste=await hent();
    if(!sidste||sidste.kontoId!==s.kontoId||sidste.email!==s.email||sidste.kode!==s.kode)return await slut('sprunget','aendret-kunde');
    if(sidste.kodeValgt)link=LOGIN;
    if(await ports.enabled()!==true)return await slut('sprunget','slukket');
    const mail=await ports.render({navn:sidste.navn||'',knapUrl:link});
    if(!mail||!mail.emne||!mail.html)return await slut('fejl','tom-mail');
    attempted=true;
    const r=await ports.send({email:s.email,emne:mail.emne,html:mail.html,tags:[MAIL_ID]});
    if(r.ok!==true)return await slut(r.definitivtAfvist===true?'fejl':'ukendt','brevo-fejl');
    return await slut('sendt','sendt',r.messageId);
  }catch{
    // Ingen rå fejl/tokens i loggen. Ved ukendt netværksresultat låses forsøget til manuel kontrol.
    try{return await slut(attempted?'ukendt':'fejl',attempted?'levering-ukendt':'klargoering-fejlede')}catch{return resultat('logfejl-kraever-kontrol')}
  }
}


export {profilPaamindelse,sendProfilPaamindelse};
