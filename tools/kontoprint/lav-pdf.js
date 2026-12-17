/* KONTOUDTOGET TIL PRINT (Ida 17/12 via Le Chef: »har du lavet printversionen til kontoudtoget som skal vedlægges som pdf til kontoudtoget og farvelæg kontoudtoget?«)
   Idas rettelser 17/12: »fjern energida øverst og sæt logo ind nederst centreret« · »vende arket på højkant, og så kun tage en dag ad gangen … der mangler … den der vejledning …
   der behøves jo ikke at være noget med, at de skal printe, når de skal farvelægge det … det er vigtigt i den printede version, at der kommer et eksempel på en dag, altså i samme layout,
   så bare et højformat med en dag med eksemplerne på«.
   Laver ÉN PDF, materialer/lav-dit-kontoudtog.pdf (opgave 2.3), A4 på højkant, Idas logo (SD/logo-original.png: hjertet i sort, navnet »energida« i rødt — Ida 17/12: »Mit navn, Energida, skal være det, der står med rød, og min hjerte skal være den, der står med sort«) nederst i midten på hver side:
     side 1   vejledningen: Idas spørgsmål og tekst fra Studio til 2.3, ordret (ida-tekst.json = lektion_oevelser 3-3, spm og ret_ind, læst 17/12; afsnit som idaAfsnit i appen)
     side 2   eksemplet: én dag i samme layout, udfyldt med eksemplets første dag fra appen (ktEksempel2, Man 30 nov.) — overskrift = bjælken over eksemplet (»Eksempel på et kontoudtog«)
     side 3–5 tre tomme dage (Idas tekst: »vælg 3 dage«): »Dato« og timerne 06.00–22.00
   Kør:  node tools/kontoprint/lav-pdf.js   (fra repo-roden) */
const { chromium } = require('/Users/idajessen/.npm/_npx/a78846c3c5730f70/node_modules/playwright');
const path = require('path'), fs = require('fs');
const ROD = path.resolve(__dirname, '..', '..');
const IDA = JSON.parse(fs.readFileSync(path.join(__dirname, 'ida-tekst.json'), 'utf8'))['3-3'];
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.join(ROD, 'SD', 'logo-original.png')).toString('base64');
const NAVN = 'Lav dit kontoudtog', EKS_BAAND = 'Eksempel på et kontoudtog', EKS_DATO = 'Man 30 nov.';
const EKS = [[6, 7, 'Gjorde børnene klar'], [7, 8, 'Madpakker og aflevering'], [8, 9, 'Kørte på arbejde'], [9, 10, 'Åbnede butikken'], [10, 12, 'Kunder i butikken'], [12, 13, 'Frokost ved computeren'], [13, 14, 'Kundemøde med Hanne'], [14, 15, 'Varebestilling'], [15, 16, 'Mails'], [16, 17, 'Hentede børn'], [17, 18, 'Forældresamtale'], [18, 19, 'Indkøb og aftensmad'], [19, 20, 'Vasketøj'], [20, 21, 'Opslag til Instagram'], [21, 22, 'Serie på sofaen']];   /* ktEksempel2, første dag */
const FRA = 6, TIL = 22, RK = 12.2;   /* timerne som kontoudtoget i appen (KT_FRA/KT_TIL); RK = en times højde i mm */
const kl = t => String(t).padStart(2, '0') + '.00';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const afsnit = v => String(v || '').replace(/\r/g, '').split(/\n[ \t]*\n\s*/).map(x => x.trim()).filter(Boolean).map(x => '<p>' + esc(x).replace(/\n/g, '<br>') + '</p>').join('');

function dag(titel, dato, poster) {
  const timer = []; for (let t = FRA; t < TIL; t++) timer.push(t);
  const fl = (poster || []).map(p => '<div class="fl" style="top:calc(' + ((p[0] - FRA) * RK) + 'mm + 0.8mm);height:calc(' + ((p[1] - p[0]) * RK) + 'mm - 1.6mm);"><span>' + esc(p[2]) + '</span></div>').join('');
  return '<section class="side"><h1>' + esc(titel) + '</h1><span class="streg"></span><p class="spm">' + esc(IDA.spm) + '</p>'
    + '<div class="dato"><span>Dato</span><span class="dlinje">' + (dato ? esc(dato) : '') + '</span></div>'
    + '<div class="skema"><div class="tider">' + timer.map(t => '<div class="rk"><span class="kl">' + kl(t) + '</span></div>').join('') + '<span class="kl slut">' + kl(TIL) + '</span></div>'
    + '<div class="kol">' + timer.map(() => '<div class="rk"></div>').join('') + fl + '</div></div>'
    + '<img class="logo" src="' + LOGO + '" alt="Energida"></section>';
}

function html() {
  const vejl = '<section class="side"><h1>' + esc(IDA.spm) + '</h1><span class="streg"></span><div class="tekst">' + afsnit(IDA.ret_ind) + '</div><img class="logo" src="' + LOGO + '" alt="Energida"></section>';
  return '<!doctype html><html lang="da"><head><meta charset="utf-8"><title>' + esc(NAVN) + '</title>'
    + '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500&display=swap" rel="stylesheet">'
    + '<style>@page{size:A4 portrait;margin:16mm 16mm 12mm;} *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}'
    + 'body{margin:0;font-family:Poppins,Helvetica,Arial,sans-serif;color:#1A1A1A;font-weight:300;}'
    + '.side{position:relative;height:268mm;overflow:hidden;page-break-after:always;break-after:page;} .side:last-child{page-break-after:auto;break-after:auto;}'
    + '.logo{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:17mm;width:auto;}'
    + 'h1{font:400 26pt/1.1 Didot,"Bodoni MT","Playfair Display",serif;margin:0;}'
    + '.streg{display:block;width:14mm;height:2px;background:#FC2404;margin:3.5mm 0 3.5mm;}'
    + '.spm{font-size:11.5pt;margin:0;}'
    + '.tekst{font-size:11.5pt;line-height:1.55;max-width:165mm;} .tekst p{margin:0 0 4mm;}'
    + '.dato{display:flex;align-items:flex-end;gap:3mm;margin:7mm 0 4mm 15mm;font-size:9.5pt;color:#686868;font-weight:400;}'
    + '.dlinje{flex:1;border-bottom:0.3mm solid #686868;height:6mm;color:#1A1A1A;font-weight:300;font-size:11pt;padding-left:1mm;}'
    + '.skema{display:grid;grid-template-columns:15mm 1fr;}'
    + '.rk{height:' + RK + 'mm;border-top:0.3mm solid #D6D6D6;}'
    + '.kol{position:relative;} .kol .rk:last-of-type{border-bottom:0.3mm solid #D6D6D6;}'
    + '.kol .rk{position:relative;} .kol .rk::after{content:"";position:absolute;left:0;right:0;top:50%;border-top:0.2mm solid #EAEAEA;}'
    + '.tider .rk{border-top:none;} .kl{font-size:8pt;line-height:1;color:#686868;position:relative;top:-1.9mm;font-weight:400;} .kl.slut{display:block;}'
    + '.fl{position:absolute;left:1.2mm;right:1.2mm;background:#F7F7F7;border:0.3mm solid #DEDEDE;border-radius:2.2mm;display:flex;align-items:center;padding:0 4mm;font-size:10.5pt;font-weight:400;z-index:1;}'
    + '</style></head><body>' + vejl + dag(EKS_BAAND, EKS_DATO, EKS) + dag(NAVN) + dag(NAVN) + dag(NAVN) + '</body></html>';
}

(async () => {
  const b = await chromium.launch({ executablePath: '/Users/idajessen/Energida-byg-logs/maale-chrome/maale-chrome.sh', headless: true, args: ['--use-mock-keychain', '--password-store=basic'] });
  try {
    const p = await b.newPage();
    await p.setContent(html(), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.emulateMedia({ media: 'print' });
    const ud = path.join(ROD, 'materialer', 'lav-dit-kontoudtog.pdf');
    await p.pdf({ path: ud, preferCSSPageSize: true, printBackground: true });
    const n = await p.evaluate(() => document.fonts.check('300 12px Poppins'));
    console.log('PDF OK: ' + ud + (n ? ' · Poppins indlæst' : ' · ADVARSEL: Poppins mangler'));
  } finally { await b.close(); }
})().catch(e => { console.error('PDF FEJL: ' + e.message); process.exit(1); });
