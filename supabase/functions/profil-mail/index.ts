import { createClient } from 'npm:@supabase/supabase-js@2';
import { runProfilMail } from './ports.js';
// PROFIL-MAIL — sikkerhedskontraktens seks linjer:
// 1. Verify JWT: FRA, snæver cron-undtagelse; urhemmeligheden kontrolleres før al dataadgang.
// 2. Kalder: kun eksisterende databaseur med MODUL_MAIL_NOEGLE i x-ur-noegle.
// 3. Egen authorization: konstant-tids sammenligning, POST alene. Ingen modtager, token, køb eller HTML fra requesten.
// 4. Service-role: JA, kun efter kontrollen. Ingen nøgler udskrives eller sendes videre.
// 5. Læser mail_log, auth.users, virksomhedskoder, skema_svar/mail_tekster og kunde_def samt mail_afmeldt.
//    Skriver kun sin egen reservation/resultat i mail_log. Ingen credentials, brugere eller adgangsregler ændres.
// 6. Direkte omkostning: Brevo-messages, højst 200 pr. kørsel, konservativt 280 loggede forsøg pr. døgn.
// Deploy først efter migration, rolletest, klientens recovery-indgang og aktiveringsgrænse.
function samme(a,b){if(!a||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function svar(body,status){return new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}})}
Deno.serve(async req=>{
  const key=Deno.env.get('MODUL_MAIL_NOEGLE')||'';
  if(key.length<24)return svar({fejl:'ikke-klar'},503);
  if(!samme(String(req.headers.get('x-ur-noegle')||''),key))return svar({fejl:'Ingen adgang.'},401);
  if(req.method!=='POST')return svar({fejl:'Brug POST.'},405);
  try{
    const db=createClient(Deno.env.get('SUPABASE_URL'),Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
    return svar(await runProfilMail(db,{brevo:Deno.env.get('BREVO_API_KEY'),nu:Date.now()}),200);
  }catch{return svar({fejl:'Kontrollen kunne ikke gennemføres. Ingen automatisk gentagelse af reserverede forsøg.'},500)}
});
