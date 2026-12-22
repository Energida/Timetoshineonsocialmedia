// Serverens købslog og app_metadata afgør identiteten. Ingen input fra en offentlig kalder.
export function profilSnapshot(x) {
  if (!x || x.opslagOk !== true || !x.purchase || !x.user || !x.def || !Array.isArray(x.rows)) return null;
  const p=x.purchase,u=x.user,d=x.def,am=u.app_metadata||{},md=u.user_metadata||{};
  const email=String(u.email||'').trim().toLowerCase(),kode=String(am.kode||'').trim().toUpperCase();
  if(!u.id||!am.virksomhed_id||!kode||!email||email!==String(p.email||'').trim().toLowerCase())return null;
  if(!/^login:cs_[A-Za-z0-9_]+$/.test(String(p.mail_id||'')))return null;
  const koebTid=Date.parse(p.created_at),kontoTid=Date.parse(u.created_at);
  // Kun den første invitation ved købet, ikke eksisterende kunder eller en senere genudsendelse.
  if(!Number.isFinite(koebTid)||!Number.isFinite(kontoTid)||Math.abs(koebTid-kontoTid)>600000)return null;
  if(d.type!=='kursus'||String(d.forloeb||'').toUpperCase()!=='YOU GOT THIS')return null;
  return {opslagOk:true,nu:x.nu,aktiveretTid:x.aktiveretTid,koebTid,kontoId:u.id,kode,email,
    navn:String(md.hilsen||md.navn||d.stripe_navn||'').trim().split(/\s+/)[0],produkt:'yougotthis',nytKoeb:true,
    test:d.test===true||d.aktiv===false,profilFaerdig:md.velkomst_set===true,
    kodeValgt:x.rows.some(r=>r.skema==='adgangskode_valgt'&&String(r.navn||'').trim().toLowerCase()===email),sendtFoer:x.sendtFoer};
}
