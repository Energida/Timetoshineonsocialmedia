import {mailsHtml} from './basis.js';
import {sdMailHtml} from './sd.js';
// SD_SKABELON (Idas valg 26/12: »3« · Succesfuld Detaildrift-skabelonen, sd.js): SLUKKET, til Ida har klikket det byggede og kundeporten er passeret.
// Tændt bærer profilpåmindelsen Idas egen tekst (11/12, bevaret under »tidligere«, når C er gemt oven på den) i den nye skabelon.
export const SD_SKABELON = false;
// C er et lag over husets eksisterende renderer; alle afsnit bevares.
export function mailsProfilHtml(m,o={}) {
  if(SD_SKABELON){const k=(m&&m.design==='profil-c'&&m.tidligere)?{...m.tidligere,emne:m.tidligere.emne||m.emne}:m;if(o.knapUrl!=null&&!/^https:\/\/[^\s"<>]+$/.test(String(o.knapUrl)))throw Error('Ugyldigt knaplink');return sdMailHtml(k,o)}
  const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const link=String(o.knapUrl||(m.fliser||[]).find(f=>f.t==='knap')?.link||'https://b2b.energida.dk/');
  if(!/^https:\/\/[^\s"<>]+$/.test(link))throw Error('Ugyldigt knaplink');
  const fliser=[];
  for(const f of m.fliser||[]){
    const x={...f};
    if(x.t==='knap')x.link=link;
    // Låst af Ida: også en knap tilføjet via tekstværktøjet står uden for kortet.
    if(x.knap){const b={t:'knap',tekst:x.knap,link,s:{...(x.ks||{}),lg:'kort'}};delete x.knap;delete x.knapLink;delete x.ks;fliser.push(x,b)}else fliser.push(x);
  }
  let html=mailsHtml({...m,design:null,fliser},{...o,knapUrl:link});
  for(const f of fliser)if(f.et)html=html.replace('>'+esc(f.et)+'</div>','>'+esc(f.et).replace(/\n/g,'<br>')+'</div>');
  html=html.replace(/<div style="font-family:Didot,([^\"]*)font-size:26px;([^\"]*)line-height:1\.2;/g,'<div class="profil-title" style="font-family:Didot,$1font-size:34px;$2line-height:1.12;')
    .replace(/margin:0 0 12px;(?=">Dit forløb)/g,'margin:0 0 16px;')
    .replace(/<tr><td class="ind" align="(left|center|right)" style="padding:16px 16px 0;">(?=<table role="presentation")/g,'<tr><td class="cta" align="$1" style="padding:20px 48px 0;">')
    .replace(/padding:15px 32px;/g,'padding:16px 28px;')
    .replace(/font-size:14px;color:#1A1A1A;/g,'font-size:14px;line-height:1.6;color:#1A1A1A;')
    .replace('</style>','.fl{padding:36px 32px!important}@media(max-width:520px){.fl{padding:28px 24px!important}.profil-title{font-size:28px!important}.cta{padding-left:36px!important;padding-right:36px!important}}</style>');
  return html;
}
