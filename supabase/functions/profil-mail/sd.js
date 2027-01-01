// SUCCESFULD DETAILDRIFT · mailskabelonen (Idas valg 26/12: »3« om »Bud 2 i tre variationer« — 3 · Overskriften over kassen).
// SLUKKET: bruges kun, når SD_SKABELON i render.js er true (kræver Idas klik på det byggede og kundeporten).
// Idas ord undervejs, ordret: »Fjern succesfuld detaildrift by Energida hernede og samle resten på én linje.« (foden) ·
// »… ærgerligt, mit Energida-logo ikke er der … succesfuld detaildrift i samme farve … You Got This havde en rød farve, sådan at det træder i karakter.« ·
// »#EAF2F7 Kan du tilpasse den lyseblå farve i mailen med denne?« (kassen; kun mails).
// Hvid side og hvidt kort · »Succesfuld Detaildrift« i Didot-stakken, #1A1A1A, »BY ENERGIDA« under · 1 px #DEDEDE · overskriften på hvidt over kassen,
// hele »YOU GOT THIS« i rød #FC2404, opret og udelt · lyseblå kasse med skarpe hjørner, der kun rummer teksten og den røde firkantede knap med pil ·
// »Er der noget, der driller? …« på hvidt · Energidas hjertelogo (mail/logo.png) · foden på én linje. Ingen fotos: hero og billeder tegnes ikke.
// Samme flisemodel som husets mails, så forløbsmailene bærer skabelonen uden tekstændringer:
//   overskrift = m.overskrift · ellers første flises »et« · ellers et afsnit, der KUN er **fed** tekst (flyttes op) · ellers emnet.
//   kassen = tekst (+ efter) og under; knappen står sidst i kassen.
//   linjen under kassen = m.fod; tom fod og en knap i mailen giver husets standardlinje; ingen knap = ingen linje (teksten beder selv om svar).
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROED = '#FC2404', SORT = '#1A1A1A', STREG = '#DEDEDE', GRAA = '#686868', KASSE = '#EAF2F7';
// Didot findes kun på Mac og iPhone; Outlook og Gmail på Windows viser Georgia. Poppins indlæses kun i Apple Mail; ellers Arial.
const DIDOT = "font-family:'Energida Didot Regular',Didot,'Bodoni 72','Bodoni MT',Georgia,'Times New Roman',serif;";
const POPPINS = 'font-family:Poppins,Arial,Helvetica,sans-serif;';
const LOGO = 'https://b2b.energida.dk/mail/logo.png';
const DRILLER = 'Er der noget, der driller? Så svar på denne mail - jeg hjælper dig gerne.';
const FOD = 'Kontakt@energida.dk · +45 28 60 30 36 · Holstebrovej 80, 6950 Ringkøbing · CVR: 45114651';
const okLink = u => /^https:\/\/[^\s"<>]+$/.test(String(u || ''));
const fmt = x => esc(x)
  .replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)<>"]+)\)/g, `<a href="$2" style="color:${SORT};text-decoration:underline;">$1</a>`)
  .replace(/\*\*([^*\n]+)\*\*/g, '<b style="font-weight:600;">$1</b>')
  .replace(/(^|[\s(>])\*([^*\n]+)\*/g, '$1<i>$2</i>')
  .replace(/YOU GOT THIS/g, '<span style="white-space:nowrap;">YOU GOT THIS</span>');   // forløbsnavnet deles aldrig over to linjer, heller ikke i brødteksten (Ida 26/12)
const afsnit = t => String(t || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
// SKRIFTEN (LÅST af Ida 26/12, gælder alle mails i skabelonen): »du må gerne lave hej hejdi større« → hilsenen 22 px, Poppins 400 ·
// »kan du ikke gøre brødteksten mere let og lækker i teksten som min hjemmeside??« → brødtekst Poppins 300, 16 px, linjehøjde 1,8, 16 px mellem afsnit.
const P = `${POPPINS}font-size:16px;font-weight:300;line-height:1.8;color:${SORT};`;
const HEJ = `${POPPINS}font-size:22px;font-weight:400;line-height:1.3;color:${SORT};`;
// UNDEROVERSKRIFT (LÅST af Ida 26/12, mail 2: »flyt underoverskriften tættere på teksten under så man kan se det er 2 afsnit«): Poppins 18 px/400, 24 px luft over, 2 px under.
const UNDER = `${POPPINS}font-size:18px;font-weight:400;line-height:1.4;color:${SORT};`;
// EMOJI ALDRIG ALENE (Ida 26/12: »det er da en gang rod«, en ✨ stod alene på en linje): en emoji sidst i et afsnit bindes med hårde mellemrum til de to sidste ord,
// som i Idas låste mail 4 (»til&nbsp;dig&nbsp;✨«). Hilsenen og »Kærlig hilsen …« står som i de låste filer. Ingen ord ændres.
const EMOJI_SIDST = /(\S+) (\S+) ((?:\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\p{Extended_Pictographic}]*)+)$/u;
const bindEmoji = h => h.replace(EMOJI_SIDST, '$1&nbsp;$2&nbsp;$3');
function afsnitHtml(liste) {
  return liste.map((p, i) => {
    if (p && typeof p === 'object') return `<p style="margin:24px 0 2px;${UNDER}">${fmt(p.under)}</p>`;   // en flises overskrift = underoverskrift
    const sidst = i === liste.length - 1, mg = sidst ? 'margin:0;' : 'margin:0 0 16px;', l = p.split('\n');
    if (i === 0 && l.length === 1 && /^Hej\b/.test(p)) return `<p style="${mg}${HEJ}">${fmt(p)}</p>`;   // hilsenen øverst i kassen
    if (l.every(x => /^\s*[-•]\s+/.test(x))) return `<ul style="${mg}padding-left:20px;${P}">` + l.map(x => `<li style="margin:0 0 4px;">${fmt(x.replace(/^\s*[-•]\s+/, ''))}</li>`).join('') + '</ul>';
    const x = fmt(p).replace(/\n/g, '<br>');
    return `<p style="${mg}${P}">${/^Kærlig hilsen/.test(p) ? x : bindEmoji(x)}</p>`;
  }).join('');
}
// Forløbsnavnet står altid samlet, i én farve og opret (Ida 26/12: aldrig delt; hele navnet i rød er godt).
// Idas låste mail 4 (26/12 ca. 22.00) har navnet i overskriftens egen sorte farve, samlet med hårde mellemrum: m.navnSort = true.
const ovHtml = (t, sort) => esc(t).replace(/\n/g, '<br>').replace(/YOU GOT THIS/g, sort ? 'YOU&nbsp;GOT&nbsp;THIS' : `<span style="color:${ROED};font-style:normal;font-weight:400;white-space:nowrap;">YOU&nbsp;GOT&nbsp;THIS</span>`);

export function sdMailHtml(m, o = {}) {
  m = m || {};
  const navn = String(o.navn ?? '').trim() || '{navn}';
  const sub = t => String(t || '').replace(/\{navn\}/g, navn).replace(/\{kollegakode\}/g, o.kollegakode || '{kollegakode}').replace(/\{lektion\}/g, o.lektion || '{lektion}');
  // ingen fotos i den nye identitet · »vis: 'uden-0.4'« (Idas lås 26/12, mail 2): flisen står kun, når kunden IKKE har gennemført lektion 0.4 (o.mangler04 === true)
  const fliser = (m.fliser || []).filter(f => f && f.t !== 'hero' && f.t !== 'billede' && !(f.vis === 'uden-0.4' && o.mangler04 !== true));
  let ov = String(m.overskrift || '').trim();
  const forste = fliser.find(f => !f.t);
  if (!ov && forste && String(forste.et || '').trim()) ov = String(forste.et).trim();
  let fjern = null;
  if (!ov && forste) { const a = afsnit(forste.tekst); const i = a.findIndex(p => /^\*\*[^*\n]+\*\*$/.test(p)); if (i >= 0 && i <= 1) { ov = a[i].slice(2, -2).trim(); fjern = a[i]; } }
  if (!ov) ov = String(m.emne || '').trim();
  // kassen: tekst (+ efter) og under fra hver tekstflise; knappen sidst
  let ind = [], knap = null;
  for (const f of fliser) {
    if (f.t === 'knap') { if (!knap && String(f.tekst || '').trim()) knap = { tekst: f.tekst, link: f.link }; continue; }
    if (f.t) continue;   // streg og andre særlige fliser hører ikke til i kassen
    if (f !== forste && String(f.et || '').trim()) ind.push({ under: String(f.et).trim() });
    ind = ind.concat(afsnit(f.tekst).filter(p => p !== fjern), afsnit(f.efter), afsnit(f.under));
    if (!knap && String(f.knap || '').trim()) knap = { tekst: f.knap, link: f.knapLink };
  }
  ind = ind.map(x => typeof x === 'string' ? sub(x) : { under: sub(x.under) });
  const link = okLink(o.knapUrl) ? o.knapUrl : (knap && okLink(knap.link) ? knap.link : 'https://b2b.energida.dk/');
  const fod = typeof m.fod === 'string' && m.fod.trim() ? m.fod.trim() : (knap ? DRILLER : '');
  const forh = String(m.forhaandstekst || '').trim();
  const rk = (p, x, al) => `<tr><td class="sd-ind"${al ? ' align="center" bgcolor="#FFFFFF"' : ''} style="padding:${p};${al ? 'background:#FFFFFF;' : ''}">${x}</td></tr>`;
  return '<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">'
    + '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap" rel="stylesheet">'
    + `<title>${esc(m.emne || '')}</title>`
    + '<style>body{margin:0;padding:0;background:#FFFFFF}@media (max-width:520px){.sd-ind{padding-left:24px!important;padding-right:24px!important}.sd-ov{font-size:34px!important}.sd-yder{padding:12px 0 24px!important}.sd-kasse{padding:36px 20px 28px!important}.sd-knap{width:100%!important}.sd-knap a{display:block!important;text-align:center!important;padding-left:12px!important;padding-right:12px!important}}</style></head>'
    + '<body bgcolor="#FFFFFF" style="margin:0;padding:0;background:#FFFFFF;">'
    + (forh ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#FFFFFF;">${esc(sub(forh))}${'&#8204;&nbsp;'.repeat(300)}</div>` : '')
    + '<table role="presentation" width="100%" bgcolor="#FFFFFF" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;"><tr><td class="sd-yder" bgcolor="#FFFFFF" align="center" style="padding:32px 16px 48px;background:#FFFFFF;">'
    + '<table class="sd-kort" role="presentation" width="600" bgcolor="#FFFFFF" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-collapse:separate;">'
    + rk('28px 48px 24px', `<div style="margin:0;${DIDOT}font-size:27px;font-weight:400;font-style:normal;line-height:1.1;letter-spacing:-0.02em;color:${SORT};">Succesfuld Detaildrift</div><div style="margin:7px 0 0;${POPPINS}font-size:11px;font-weight:500;line-height:1.4;letter-spacing:0.2em;text-transform:uppercase;color:${SORT};">BY ENERGIDA</div>`)
    + rk('0 48px', `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" bgcolor="${STREG}" style="height:1px;line-height:1px;font-size:0;background:${STREG};">&nbsp;</td></tr></table>`)
    + (ov ? rk('36px 48px 0', `<div class="sd-ov" role="heading" aria-level="1" style="margin:0;${DIDOT}font-size:40px;font-weight:400;line-height:1.04;letter-spacing:-0.035em;color:${SORT};">${ovHtml(sub(ov), m.navnSort === true)}</div>`) : '')
    + rk('28px 48px 0', `<table role="presentation" width="100%" bgcolor="${KASSE}" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:${KASSE};border-collapse:separate;border-radius:0;"><tr><td class="sd-kasse" bgcolor="${KASSE}" style="padding:36px 48px 40px;background:${KASSE};border-radius:0;">`
      + afsnitHtml(ind)
      + (knap ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="30" style="height:30px;line-height:30px;font-size:0;">&nbsp;</td></tr></table>'
        + `<table class="sd-knap" role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr><td bgcolor="${ROED}" align="center" style="background:${ROED};border-radius:0;"><a href="${esc(link)}" style="display:inline-block;padding:16px 28px;${POPPINS}font-size:15px;font-weight:400;line-height:1.45;letter-spacing:-0.02em;color:#FFFFFF;text-decoration:none;border-radius:0;">${esc(sub(knap.tekst))}&nbsp;&nbsp;&nbsp;<span style="font-size:19px;line-height:1;">&rarr;</span></a></td></tr></table>` : '')
      + '</td></tr></table>')
    + (fod ? rk('28px 48px 0', `<p style="margin:0;${POPPINS}font-size:14px;font-weight:300;line-height:1.6;color:${SORT};">${fmt(sub(fod))}</p>`) : '')
    + rk('36px 48px 0', `<img src="${esc(o.logo || LOGO)}" width="116" alt="energida" style="display:block;margin:0 auto;width:116px;height:auto;border:0;">`, true)
    + `<tr><td class="sd-ind" align="center" style="padding:16px 8px 32px;text-align:center;"><p style="margin:0;text-align:center;${POPPINS}font-size:11px;line-height:1.7;color:${GRAA};">${FOD}</p></td></tr>`
    + (o.afmeld ? `<tr><td class="sd-ind" align="center" style="padding:0 8px 28px;text-align:center;"><p style="margin:0;text-align:center;${POPPINS}font-size:11px;line-height:1.6;color:${GRAA};">Vil du ikke have flere mails? <a href="${o.afmeld === true ? '{afmeld}' : esc(o.afmeld)}" style="color:${GRAA};text-decoration:underline;">Afmeld her</a></p></td></tr>` : '')
    + '</table></td></tr></table></body></html>';
}
