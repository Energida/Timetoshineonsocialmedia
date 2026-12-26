/* KTFLISE — KALENDEREN I 2.3: »GEM ÆNDRINGER«, ÉN SKRIFTSTØRRELSE, INGEN TEKST SKÅRET OVER, INGEN LYSEBLÅ POST (Ida 14/12 om live, kontoudtoget med 6 dage på 1440:
   »jeg mangler gem ændringer som knap! og hvad sker der for en million forskellige tekststørrelser ikl de blå??«). Som kunde og i Studio på 390 og 1440, med mange poster af forskellig længde og en tom dag:
   1) knaprækken har en hvid »Gem ændringer« med grå ramme (samme knap som »Jeg gør det senere«) mellem »Jeg gør det senere« og den røde »Marker opgave som færdig«; den røde er den eneste røde; et tryk viser »Gemt«,
   2) al tekst i kalenderens fliser (også »Hvad lavede du her?«) har eksemplets skrift, 12 px / 16 px — ingen skrumpning,
   3) ingen tekst er skåret over midt i en linje: hver tekst viser hele linjer inden for sin flise, og for lang tekst slutter med »…«,
   4) ingen flise er lyseblå; den tomme post er hvid med grå ramme #DEDEDE og »Hvad lavede du her?« i grå #686868.
   5) SLET (Ida 14/12: »man kan ikke slette fliserne??« · »nu har jeg markeret n flise+?? ingen slet??«): et tryk på HVER flise åbner kortet, og »Slet aktivitet« står synligt nederst; det sletter med det samme,
      og flisen er væk, også når kalenderen tegnes forfra; på telefonen sletter et swipe; ingen skraldespand,
   6) SLET DAG (Ida 14/12: »slet dag er slet ikke kundevenligt - ingen kan da gætte det«): et synligt gråt × på hvert dagshoved uden hover (telefonen: den valgte dag, mindst 32 px);
      tryk åbner »Slet [ugedag] [dato]?« med »Dagens aktiviteter slettes også.«, hvid »Fortryd« og rød »Slet dag« (fuld bredde på telefonen); den gamle »Fjern dagen« er væk; dagen er væk efter ny tegning,
   7) BREDDERNE (Ida 14/12 ved ca. 670 px: kalenderkassen gik ud over kanten, og knaprækken var skåret over): intet går ud over siden, og knaprækken er hel — koer.sh måler 390, 600, 700, 900, 1024 og 1440.
   Faldt på 3673 (skrift 9–12,5 px, lyseblå post #F4F7FA, ingen »Gem ændringer«), består med rettelsen. Prøvedata, intet gemmes. */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, FS = 12, LH = 16;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var DASH = document.body.classList.contains('dash-mode') || /vis=dash/.test(String(top.location.search || ''));
  var TEKST = ['Morgenmad', 'Morgenmad og gøre børn klar til skole og børnehave', 'Kørte på arbejde', 'I butikken med kunder, varebestilling, bogføring og telefonen der ringede hele tiden', 'Frokost', 'Kundemøde med Hanne om den nye kollektion og priserne til foråret', 'Mails', 'Hentede børn', 'Aftensmad', 'Ryddede op i køkkenet og lagde vasketøj sammen før sengetid', 'Serie', 'Opslag til Instagram om ugens tilbud'];
  var maal = async function (rod, hvor, kunde) {
    var kal = rod.querySelector('.kok-kal'); tjek(!!kal, hvor + ': kalenderen står der ikke'); if (!kal) return;
    /* Le Chef for Ida 14/12: »29 no…« — ingen dag skæres over i fanerækken på telefonen; hver fane står helt inde, og intet i fanen er skåret */
    [].forEach.call(kal.querySelectorAll('.kok-faner'), function (fr0) { if (!syn(fr0)) return; var Rb = fr0.getBoundingClientRect(), R0 = { left: Rb.left + fr0.clientLeft, right: Rb.left + fr0.clientLeft + fr0.clientWidth };   /* ruden = det, man ser: inden for kanten (15/12: en fane under den 1 px kant tæller ikke som set) */
      var plk = [].find.call(fr0.children, function (k) { return !k.classList.contains('kok-dh'); }), HV = plk && syn(plk) ? plk.getBoundingClientRect().left : R0.right;
      [].forEach.call(fr0.children, function (k) { if (!syn(k)) return; var r = k.getBoundingClientRect(); if (k.classList.contains('kok-dh') && (r.right <= R0.left + 1 || r.left >= HV - 1)) { var PL = plk && syn(plk) ? plk.getBoundingClientRect() : null; [].forEach.call(k.querySelectorAll('.uge-dn, .uge-dato'), function (t) { if (!syn(t)) return; var tr = t.getBoundingClientRect();
          var vl = Math.max(tr.left, R0.left), vr = Math.min(tr.right, R0.right), ude = vr - vl <= 1, bag = PL && vl >= PL.left - 0.5 && vr <= PL.right + 0.5;   /* den del, ruden viser, skal ligge helt bag knappen */   /* helt uden for ruden, eller helt dækket af »Tilføj dag« (den hvide afdækning over og under den) */
          tjek(ude || bag, hvor + ': »' + ren(t.textContent) + '« fra en fane bag »Tilføj dag« kan ses (' + Math.round(tr.left) + '–' + Math.round(tr.right) + ' mod ruden ' + Math.round(R0.left) + '–' + Math.round(R0.right) + (PL ? ', knappen ' + Math.round(PL.left) + '–' + Math.round(PL.right) : '') + ')'); }); return; }   /* rullet ud af ruden eller bag »Tilføj dag«: må ikke ses */
        tjek(r.left >= R0.left - 1 && r.right <= (k.classList.contains('kok-dh') ? HV : R0.right) + 1, hvor + ': fanen »' + ren(k.textContent).slice(0, 14) + '« er skåret af fanerækken (' + Math.round(r.right - R0.right) + ' px ude)');
        [].forEach.call(k.querySelectorAll('.uge-dn, .uge-dato'), function (t) { if (!syn(t)) return; tjek(t.scrollWidth <= t.clientWidth + 1 || t.getBoundingClientRect().right <= r.right + 1, hvor + ': »' + ren(t.textContent) + '« er skåret over i fanen'); var tr = t.getBoundingClientRect(); tjek(tr.right <= r.right + 1 && tr.left >= r.left - 1, hvor + ': »' + ren(t.textContent) + '« stikker ud af sin fane'); }); }); });
    var fl = [].filter.call(kal.querySelectorAll('.kok-fl'), syn), AK0 = false; try { AK0 = aktTil(); } catch (e) {} if ((kunde !== false || /fyldt/.test(hvor)) && !(AK0 && /tomme/.test(hvor))) tjek(fl.length >= (/tomme/.test(hvor) ? 1 : 6), hvor + ': kun ' + fl.length + ' fliser i kalenderen');
    fl.forEach(function (f) { var cf = getComputedStyle(f), fr = f.getBoundingClientRect(), bund = fr.bottom - parseFloat(cf.borderBottomWidth) - 0.5;
      var bg = cf.backgroundColor.match(/\d+/g).map(Number); tjek(!(bg[2] > bg[0] + 4), hvor + ': en flise er lyseblå (' + cf.backgroundColor + ')');
      [].forEach.call(f.querySelectorAll('.kok-t'), function (t) {
        /* Le Chef for Ida 14/12: »G..«, »M.« og »E…« kan ikke læses — kan det første hele ord ikke stå i flisen, viser flisen ingen tekst; ellers står det første ord helt */
        var o0 = 0; try { var tw0 = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), n0 = tw0.nextNode(), m0 = n0 && /\S+/.exec(n0.nodeValue); if (m0) { var r0 = document.createRange(); r0.setStart(n0, m0.index); r0.setEnd(n0, m0.index + m0[0].length); o0 = r0.getBoundingClientRect().width; } } catch (e) {}
        var cw0 = t.clientWidth || (t.getBoundingClientRect().width), sk0 = getComputedStyle(t).visibility === 'hidden';
        if (cw0 > 0 && o0 > 0) { if (sk0) tjek(o0 > cw0 + 0.5, hvor + ': »' + ren(t.textContent).slice(0, 24) + '« er skjult, selv om det første ord kan stå (' + Math.round(o0) + '/' + Math.round(cw0) + ' px)'); else tjek(o0 <= cw0 + 0.5, hvor + ': »' + ren(t.textContent).slice(0, 24) + '« viser kun en bid af det første ord (' + Math.round(o0) + ' px ord i ' + Math.round(cw0) + ' px flise) — ingen fliser med ét bogstav og prikker'); }
        if (!syn(t)) return; var c = getComputedStyle(t), fs = parseFloat(c.fontSize), lh = parseFloat(c.lineHeight), tr = t.getBoundingClientRect(), x = ren(t.textContent).slice(0, 24);
        tjek(Math.abs(fs - FS) < 0.3 && Math.abs(lh - LH) < 0.3, hvor + ': »' + x + '« er ' + c.fontSize + '/' + c.lineHeight + ' (skal ' + FS + '/' + LH + ' som eksemplet)');
        var vis = Math.min(tr.bottom, bund) - tr.top, lin = Math.round(vis / lh); tjek(lin >= 1 && Math.abs(vis - lin * lh) < 1.5, hvor + ': »' + x + '« er skåret over midt i en linje (' + Math.round(vis) + ' px synligt, linjen er ' + lh + ')');
        tjek(tr.bottom <= bund + 1 || Math.abs((bund - tr.top) / lh - Math.round((bund - tr.top) / lh)) < 0.1, hvor + ': »' + x + '« går ud over flisens bund');
        tjek(((t.scrollWidth <= t.clientWidth + 1) || (c.textOverflow === 'ellipsis' && c.whiteSpace === 'nowrap' && c.display === 'block')) && tr.right <= fr.right + 0.5, hvor + ': »' + x + '« er skåret af i siden uden »…« (' + t.scrollWidth + '/' + t.clientWidth + ' px)');
        var tb9 = Math.min(tr.bottom, bund), tw9 = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), nd9; while ((nd9 = tw9.nextNode())) { var re9 = /\S+/g, m9; while ((m9 = re9.exec(nd9.nodeValue))) { var rg9 = document.createRange(); rg9.setStart(nd9, m9.index); rg9.setEnd(nd9, m9.index + m9[0].length);
          var tp9 = {}; [].forEach.call(rg9.getClientRects(), function (q) { if (q.width > 0.5 && q.top < tb9 - 1) tp9[Math.round(q.top)] = 1; }); tjek(Object.keys(tp9).length <= 1, hvor + ': ordet »' + m9[0] + '« er delt over to linjer (Ida 14/12: et ord deles aldrig)'); } }   /* Ida 14/12: »GENTES / T A – / Morge / nmad« */
        if (t.scrollHeight > t.clientHeight + 1) tjek(c.webkitLineClamp && c.webkitLineClamp !== 'none' || c.textOverflow === 'ellipsis', hvor + ': »' + x + '« er for lang og slutter ikke med »…«'); }); });
    var tom = [].filter.call(kal.querySelectorAll('.kok-klar'), syn)[0];
    var AKTV = false; try { AKTV = aktTil(); } catch (e) {}   /* med aktivitetsvalget (3674) har den tomme dag ingen post — et tryk på timen åbner kortet */
    if (kunde && !AKTV) { tjek(!!tom, hvor + ': den tomme dag har ingen post »Hvad lavede du her?«'); }
    if (tom) { var ct = getComputedStyle(tom); tjek(ct.backgroundColor === 'rgb(255, 255, 255)' && ct.borderTopColor === 'rgb(222, 222, 222)', hvor + ': den tomme post er ' + ct.backgroundColor + ' med kant ' + ct.borderTopColor + ' (skal hvid med #DEDEDE)');
      var ta = tom.querySelector('textarea'); if (ta) { var cta = getComputedStyle(ta), cp = getComputedStyle(ta, '::placeholder');
        tjek(Math.abs(parseFloat(cta.fontSize) - FS) < 0.3, hvor + ': »Hvad lavede du her?« er ' + cta.fontSize + ' (skal ' + FS + ')'); tjek(cp.color === 'rgb(104, 104, 104)', hvor + ': »Hvad lavede du her?« er ' + cp.color + ' (skal grå #686868)');
        var ir = [].filter.call(tom.querySelectorAll('*'), syn).map(function (e) { return getComputedStyle(e).backgroundColor; }).filter(function (b) { var m = b.match(/\d+/g).map(Number); return m.length >= 3 && (m.length < 4 || m[3] > 0) && m[2] > m[0] + 4; }); tjek(!ir.length, hvor + ': der er en lyseblå flade i den tomme post (' + ir[0] + ')');
        var gl = ta.value; ta.value = ta.getAttribute('placeholder') || ''; var sh = ta.scrollHeight, ch = ta.clientHeight, rr = ta.getBoundingClientRect(), tr2 = tom.getBoundingClientRect(); ta.value = gl;
        tjek(sh <= ch + 1 && rr.bottom <= tr2.bottom + 0.5, hvor + ': »' + (ta.getAttribute('placeholder') || '') + '« er skåret over (' + sh + '/' + ch + ' px)'); } }
    if (kunde !== undefined && !DASH) { var W = innerWidth, de = document.documentElement, kr0 = kal.getBoundingClientRect();
      tjek(de.scrollWidth <= W + 1, hvor + ': siden er bredere end vinduet (' + de.scrollWidth + ' > ' + W + ' px)');
      tjek(kr0.left >= -0.5 && kr0.right <= W + 0.5, hvor + ': kalenderkassen går ud over siden (' + Math.round(kr0.left) + '–' + Math.round(kr0.right) + ' af ' + W + ' px)');
      [].forEach.call(document.querySelectorAll('.lk-oev-kn button'), function (b) { if (!syn(b)) return; var r = b.getBoundingClientRect(), tx = ren(b.textContent);
        tjek(r.left >= -0.5 && r.right <= W + 0.5, hvor + ': knappen »' + tx + '« går ud over siden (' + Math.round(r.right) + ' > ' + W + ' px)');
        tjek(b.scrollWidth <= b.clientWidth + 1, hvor + ': knappen »' + tx + '« er skåret over (' + b.scrollWidth + '/' + b.clientWidth + ' px)'); }); }
    var kn = [].filter.call((rod.querySelector('.lk9-under') || rod).querySelectorAll(kunde ? 'button' : 'button, .kw-1kn'), syn)   /* M2BLYANT: i Studio er kundens knapper felter med blyant (div.kw-1kn) */, nv = kn.map(function (b) { return ren(b.textContent); });
    var gi = nv.indexOf('Gem ændringer'), si = nv.indexOf('Jeg gør det senere'), ri = nv.findIndex(function (x) { return /Marker opgave som færdig/.test(x); });
    tjek(gi > -1, hvor + ': knappen »Gem ændringer« mangler (knaprækken: ' + nv.join(' · ') + ')');
    if (gi > -1) { var g = kn[gi], cg = getComputedStyle(g); tjek(si < gi && gi < ri, hvor + ': »Gem ændringer« står ikke mellem »Jeg gør det senere« og den røde');
      var cs0 = si > -1 ? getComputedStyle(kn[si]) : null; tjek(cg.backgroundColor === 'rgb(255, 255, 255)' && (cs0 ? parseFloat(cg.borderTopWidth) === parseFloat(cs0.borderTopWidth) : parseFloat(cg.borderTopWidth) >= 1) && (function (m) { return m[0] === m[1] && m[1] === m[2]; })(cg.borderTopColor.match(/\d+/g)) && (!cs0 || (cs0.borderTopColor === cg.borderTopColor && cs0.backgroundColor === cg.backgroundColor && cs0.height === cg.height && cs0.fontSize === cg.fontSize)), hvor + ': »Gem ændringer« er ikke husets hvide knap med grå ramme som »Jeg gør det senere« (' + cg.backgroundColor + ' / ' + cg.borderTopColor + ' ' + cg.height + ' ' + cg.fontSize + (cs0 ? ' mod ' + cs0.backgroundColor + ' / ' + cs0.borderTopColor + ' ' + cs0.height + ' ' + cs0.fontSize : '') + ')');
      var roede = kn.filter(function (b) { return getComputedStyle(b).backgroundColor === 'rgb(252, 36, 4)'; }); tjek(roede.length === 1, hvor + ': ' + roede.length + ' røde knapper i rækken (skal være én)');
      var kr = rod.querySelector('.lk9-under'); if (kr) { var a = kr.getBoundingClientRect(); kn.forEach(function (b) { var r = b.getBoundingClientRect(); tjek(r.left >= a.left - 1 && r.right <= a.right + 1, hvor + ': »' + ren(b.textContent) + '« står uden for knaprækken'); }); }
      var rk = {}; kn.forEach(function (b) { var r = b.getBoundingClientRect(); (rk[Math.round(r.top)] = rk[Math.round(r.top)] || []).push(r); }); var tops = Object.keys(rk).map(Number).sort(function (x, y) { return x - y; });
      if (tops.length > 1) { var ka = kr ? kr.getBoundingClientRect() : null; tops.forEach(function (tp) { var rr = rk[tp], bred = rr.reduce(function (s9, r) { return s9 + r.width; }, 0); tjek(rr.length > 1 || !ka || rr[0].width >= ka.width - 2, hvor + ': en knap står alene på en række uden at fylde rækken (' + Math.round(bred) + ' af ' + (ka ? Math.round(ka.width) : '?') + ' px)'); }); }
      if (kunde) { g.click(); await V(250); var g2 = [].filter.call((rod.querySelector('.lk9-under') || rod).querySelectorAll('button'), syn).find(function (b) { return /Gem|Gemt/.test(b.textContent); }); tjek(!!g2 && /Gemt/.test(g2.textContent), hvor + ': et tryk på »Gem ændringer« viser ikke »Gemt« (' + (g2 ? ren(g2.textContent) : 'væk') + ')'); await V(2200); } } };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; if (x.id === '3-3') x.titel = 'Det synlige forbrug'; }); }); oevelserFlet();
    var l = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === 'synlig'; }); }); tjek(!!l, 'kontoudtogets lektion findes ikke'); if (!l) throw new Error('ingen lektion');
    var dage = [1, 2, 3, 4, 5, 6].map(function (k) { return rdPlus(rdIdag(), -20 + k); }), tomDag = rdPlus(rdIdag(), -12), p = [], id = 0;
    dage.forEach(function (d, di) { var fra = 360; TEKST.forEach(function (t, ti) { var len = [60, 30, 90, 60, 120, 45, 60][(ti + di) % 7]; if (fra + len > 1380) return; p.push({ id: 'pv' + (id++), d: d, t: 'TEST ' + String.fromCharCode(65 + ti) + ' – ' + t, fra: fra, til: fra + len, tid: ktTidTekst(fra, fra + len) }); fra += len; }); });
    p.push({ id: 'pl0', d: dage[2], t: 'GENTESTA – Morgenmad', fra: 360, til: 420, tid: '06.00–07.00' }, { id: 'pl1', d: dage[2], t: 'Ekstraordinærgeneralforsamlingsforberedelse og mails', fra: 360, til: 450, tid: '06.00–07.30' });   /* lange ord i smalle fliser (Idas billede 14/12) */
    var data = { dage: dage.concat([tomDag]).sort(), p: p };
    if (!DASH) {
      try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
      /* 8 · FØR DEN FØRSTE DAG (Ida 14/12: »denne knap skal heller ikke være i en flise?«): ingen flise, »Tilføj dag« frit, hvid med grå ramme; ingen rød knap */
      rdRet(function (d) { d.dage = []; d.p = []; }, false); ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(900);
      if (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2) {   /* NYT DESIGN (Ida 14/12 22.20–22.23, kundeport-klik »Ja, læg det ud«): uden dage står den røde »Vælg dag« inde i den hvide opgaveflise, og den er den eneste røde — vælter »Tilføj dag frit, hvid, ingen rød« */
        var tbt = [].filter.call(document.querySelectorAll('#lekMain .kok-tilfoej'), syn)[0]; tjek(!!tbt && ren(tbt.textContent) === 'Vælg dag', 'kunden uden dage: »Vælg dag« mangler');
        if (tbt) { var ctb = getComputedStyle(tbt); tjek(ctb.backgroundColor === 'rgb(252, 36, 4)', 'kunden uden dage: »Vælg dag« er ' + ctb.backgroundColor + ' (skal husets røde)');
          var fl8 = null; for (var an = tbt.parentElement; an && an.id !== 'lekMain'; an = an.parentElement) { var ca = getComputedStyle(an); if (ca.backgroundColor === 'rgb(255, 255, 255)' && (ca.boxShadow !== 'none' || (ca.borderTopColor === 'rgb(222, 222, 222)' && parseFloat(ca.borderTopWidth) >= 1))) { fl8 = an; break; } }
          tjek(!!fl8, 'kunden uden dage: »Vælg dag« står ikke i en hvid flise med ramme eller skygge'); }
        var rd8 = [].filter.call(document.querySelectorAll('#lekMain button, #lekMain .lk-pil'), function (b) { return syn(b) && getComputedStyle(b).backgroundColor === 'rgb(252, 36, 4)'; }); tjek(rd8.length === 1 && rd8[0] === tbt, 'kunden uden dage: de røde knapper er »' + rd8.map(function (b) { return ren(b.textContent); }).join(' · ') + '« (skal kun være »Vælg dag«)');
      } else {
        var tbt = [].filter.call(document.querySelectorAll('#lekMain .kok-tilfoej'), syn)[0]; tjek(!!tbt, 'kunden uden dage: »Tilføj dag« mangler');
        if (tbt) { var ctb = getComputedStyle(tbt); tjek(ctb.backgroundColor === 'rgb(255, 255, 255)' && ctb.borderTopColor === 'rgb(222, 222, 222)' && parseFloat(ctb.borderTopWidth) === 1, 'kunden uden dage: »Tilføj dag« er ' + ctb.backgroundColor + ' med kant ' + ctb.borderTopColor + ' (skal hvid med 1 px #DEDEDE)');
          for (var an = tbt.parentElement; an && an.id !== 'lekMain'; an = an.parentElement) { var ca = getComputedStyle(an); tjek(ca.boxShadow === 'none' && (ca.backgroundColor === 'rgba(0, 0, 0, 0)' || ca.backgroundColor === 'transparent') && !(parseFloat(ca.borderTopWidth) > 0 && parseFloat(ca.borderBottomWidth) > 0 && parseFloat(ca.borderLeftWidth) > 0), 'kunden uden dage: »Tilføj dag« står i en flise (' + (an.id || an.className).toString().slice(0, 40) + ': ' + ca.backgroundColor + ' · skygge ' + (ca.boxShadow === 'none' ? 'ingen' : 'ja') + ' · kant ' + ca.borderTopWidth + ')'); } }
        var rd8 = [].filter.call(document.querySelectorAll('#lekMain button, #lekMain .lk-pil'), function (b) { return syn(b) && getComputedStyle(b).backgroundColor === 'rgb(252, 36, 4)'; }); tjek(rd8.length === 0, 'kunden uden dage: ' + rd8.length + ' rød knap (»' + (rd8[0] ? ren(rd8[0].textContent) : '') + '«) — den eneste røde er »Marker opgave som færdig«');
      }
      tjek(![].some.call(document.querySelectorAll('#lekMain .kok-flise, #lekMain .kok-gitter'), syn), 'kunden uden dage: kalenderens flise står der allerede');
      rdRet(function (d) { d.dage = data.dage.slice(); d.p = data.p.slice(); }, false); KT_DAG_TLF = innerWidth < 900 ? tomDag : dage[0]; ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(1200);
      var rod = document.getElementById('lekMain') || document.body; await maal(rod, 'kunden, ' + (innerWidth < 900 ? 'den tomme dag' : 'syv dage'), true);
      if (innerWidth < 900) { KT_DAG_TLF = dage[1]; try { rdTegn(); } catch (e) {} await V(900); await maal(rod, 'kunden, en fyldt dag', false); KT_DAG_TLF = dage[2]; try { rdTegn(); } catch (e) {} await V(900); await maal(rod, 'kunden, dagen med lange ord', false); KT_DAG_TLF = dage[1]; try { rdTegn(); } catch (e) {} await V(700); }
      /* 5 · slet en flise */
      var TLF = innerWidth < 900, PP = function () { return document.getElementById('lekOevPlads') || document.getElementById('lekMain') || document.body; }, svar = function () { try { return rdSvar('synlig'); } catch (e) { return {}; } };
      var har = function (i) { return (svar().p || []).some(function (q) { return String(q.id) === i; }); }, pop = function () { return document.querySelector('#aktPop .akt-pop'); };
      var tryk = function (el) { var r = el.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + 10, clientY: r.top + Math.min(8, r.height / 2), pointerId: 1, button: 0, pointerType: 'mouse' }; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); };
      var knap = function (rx) { var m = pop(); return m ? [].find.call(m.querySelectorAll('button'), function (b) { return syn(b) && rx.test(ren(b.textContent)); }) : null; };
      var ids = [].filter.call(PP().querySelectorAll('.kok-kal:not(.kok-eks) .kok-fl[data-id]'), syn).map(function (f) { return f.dataset.id; }), set = 0;
      tjek(ids.length >= 6, 'kunden: kun ' + ids.length + ' fliser at prøve slet på');
      for (var k = 0; k < ids.length; k++) { var fe = PP().querySelector('.kok-fl[data-id="' + ids[k] + '"]'); if (!fe) continue; fe.scrollIntoView({ block: 'center' }); tryk(fe); await V(220);
        var sl = knap(/^Slet aktivitet$/); if (!sl) { tjek(false, 'kunden: et tryk på »' + ren(fe.textContent).slice(0, 24) + '« viser ikke »Slet aktivitet«'); continue; }
        var sr = sl.getBoundingClientRect(); tjek(sr.top >= 0 && sr.bottom <= innerHeight + 0.5 && sr.left >= 0 && sr.right <= innerWidth + 0.5, 'kunden: »Slet aktivitet« står uden for skærmen (' + Math.round(sr.top) + '–' + Math.round(sr.bottom) + ' af ' + innerHeight + ')');
        tjek(!pop().querySelector('.kok-slet, svg[class*="slet"], [class*="skrald"]'), 'kunden: kortet viser en skraldespand'); set++;
        if (k === 0) { var sid = ids[k]; sl.click(); await V(400); tjek(!pop(), 'kunden: kortet lukker ikke efter »Slet aktivitet«'); tjek(!har(sid), 'kunden: »Slet aktivitet« sletter ikke aktiviteten');
          ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(700); tjek(!PP().querySelector('.kok-fl[data-id="' + sid + '"]'), 'kunden: den slettede flise er der igen, når kalenderen tegnes forfra'); }
        else { var lx = pop() && pop().querySelector('.akt-x'); if (lx) lx.click(); await V(150); } }
      tjek(set === ids.length, 'kunden: ' + set + ' af ' + ids.length + ' fliser viste »Slet aktivitet«');
      /* 5b · det er AKTIVITETSVALGETS kort (Le Chef 14/12): kategori og aktivitetsfliser, den valgte markeret, ingen lyseblå felter */
      try { var K0 = aktFaelles()[0].navn, A0 = aktLinjer(K0)[0], kid = [].filter.call(PP().querySelectorAll('.kok-kal:not(.kok-eks) .kok-fl[data-id]'), syn)[0].dataset.id;
        rdRet(function (d) { (d.p || []).forEach(function (q) { if (String(q.id) === kid) { q.kat = K0; q.t = A0; } }); }, false); ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(700);
        var kf = PP().querySelector('.kok-fl[data-id="' + kid + '"]'); tryk(kf); await V(300); var m5 = pop();
        tjek(!!m5 && !!m5.querySelector('.akt-dd') && ren((m5.querySelector('.akt-dd span') || {}).textContent) === K0, 'kunden: kortet viser ikke aktivitetsvalgets kategori »' + K0 + '«');
        var vf = m5 && m5.querySelector('.akt-dd-2 .akt-dd > span'); tjek(!!vf && ren(vf.textContent) === A0, 'kunden: den valgte aktivitet »' + A0 + '« er ikke markeret i kortet');
        tjek(!!knap(/^Slet aktivitet$/), 'kunden: aktivitetsvalgets kort har ingen »Slet aktivitet«');
        [].forEach.call(m5 ? m5.querySelectorAll('*') : [], function (e) { if (!syn(e)) return; var b = getComputedStyle(e).backgroundColor.match(/\d+(\.\d+)?/g).map(Number); if (b.length >= 3 && (b.length < 4 || b[3] > 0) && b[2] > b[0] + 4 && b[1] > 200) tjek(false, 'kunden: kortet har en lyseblå flade (' + getComputedStyle(e).backgroundColor + ')'); });
        var lx5 = m5 && m5.querySelector('.akt-x'); if (lx5) lx5.click(); await V(150); } catch (e) { tjek(false, 'kunden: aktivitetsvalgets kort kunne ikke prøves (' + e.message + ')'); }
      if (TLF) { var sw = [].filter.call(PP().querySelectorAll('.kok-kal:not(.kok-eks) .kok-fl[data-id]'), syn)[0]; tjek(!!sw, 'kunden: ingen flise at swipe');
        if (sw) { var wid = sw.dataset.id, r0 = sw.getBoundingClientRect(), y = r0.top + r0.height / 2, o9 = function (x) { return { bubbles: true, clientX: x, clientY: y, pointerId: 2, button: 0, pointerType: 'touch' }; };
          sw.dispatchEvent(new PointerEvent('pointerdown', o9(r0.right - 10))); for (var q = 1; q <= 6; q++) { sw.dispatchEvent(new PointerEvent('pointermove', o9(r0.right - 10 - q * 25))); await V(16); } sw.dispatchEvent(new PointerEvent('pointerup', o9(r0.right - 160))); await V(600);
          tjek(!har(wid), 'kunden: swipe til venstre sletter ikke flisen på telefonen'); try { aktLuk(); } catch (e) {} } }
      /* 6 · slet dag med × */
      var hov = [].filter.call(PP().querySelectorAll('.kok-kal:not(.kok-eks) .kok-dh'), syn), mx = TLF ? hov.filter(function (h) { return h.classList.contains('on'); }) : hov;
      tjek(mx.length >= 1, 'kunden: ingen dagshoveder'); mx.forEach(function (h) { var x9 = h.querySelector('.kok-dx'), cx = x9 && getComputedStyle(x9), rx = x9 && x9.getBoundingClientRect();
        tjek(syn(x9) && cx.opacity !== '0', 'kunden: dagshovedet »' + ren(h.textContent).slice(0, 14) + '« har intet synligt ×');
        if (syn(x9)) { tjek(cx.borderTopColor === 'rgb(222, 222, 222)' && parseFloat(cx.borderTopWidth) === 1 && cx.boxShadow !== 'none' && cx.color === 'rgb(104, 104, 104)', 'kunden: ×\'et er ' + cx.color + ' med kant ' + cx.borderTopWidth + ' ' + cx.borderTopColor + ' og skygge ' + cx.boxShadow.slice(0, 40) + ' (skal grå #686868 med 1 px grå ramme #DEDEDE og tydelig skygge — GRÅLÅSEN VEJ B, Idas klik 26/12 »Ja, læg det ud«; vælter låsen 17/12 for ×\'et)');
          if (TLF) { var ib = -parseFloat(getComputedStyle(x9, '::before').top) || 0, tw = rx.width + 2 * ib, th = rx.height + 2 * ib; tjek(tw >= 32 && th >= 32, 'kunden: ×\'ets trykflade er ' + Math.round(tw) + '×' + Math.round(th) + ' px på telefonen (mindst 32)');
            var dn9 = h.querySelector('.uge-dn'), dr9 = dn9 && dn9.getBoundingClientRect(); if (dr9) tjek(rx.left >= dr9.right || rx.top >= dr9.bottom || rx.bottom <= dr9.top, 'kunden: ×\'et dækker ugedagen »' + ren(dn9.textContent) + '«'); }
          var hr = h.getBoundingClientRect(); tjek(rx.left >= hr.left - 0.5 && rx.right <= hr.right + 0.5 && rx.top >= hr.top - 0.5, 'kunden: ×\'et står uden for dagshovedet'); } });
      var dg = TLF ? (KT_DAG_TLF || dage[1]) : dage[2], hd = [].find.call(PP().querySelectorAll('.kok-dh'), function (h) { return syn(h) && h.querySelector('.kok-dx') && /Slet/.test(h.querySelector('.kok-dx').getAttribute('aria-label') || '') && (h.getAttribute('aria-label') || '') === rdDagNavn(dg); });
      tjek(!!hd, 'kunden: ×\'et på ' + dg + ' blev ikke fundet');
      if (hd) { hd.querySelector('.kok-dx').click(); await V(300); var m9 = pop(), dt9 = rdDato(dg), titel = 'Slet ' + RD_UGEDAG[dt9.getDay()].toLowerCase() + ' ' + dt9.getDate() + '. ' + RD_MD[dt9.getMonth()] + '?';
        tjek(!!m9 && ren((m9.querySelector('.akt-ti') || {}).textContent) === titel, 'kunden: kortet siger ikke »' + titel + '« (' + (m9 ? ren((m9.querySelector('.akt-ti') || {}).textContent) : 'intet kort') + ')');
        tjek(!!m9 && /Dagens aktiviteter slettes også\./.test(m9.textContent), 'kunden: kortet mangler »Dagens aktiviteter slettes også.«');
        var sd = knap(/^Slet dag$/), fo = knap(/^Fortryd$/); tjek(!!sd && getComputedStyle(sd).backgroundColor === 'rgb(252, 36, 4)', 'kunden: den røde »Slet dag« mangler'); tjek(!!fo && getComputedStyle(fo).backgroundColor === 'rgb(255, 255, 255)', 'kunden: den hvide »Fortryd« mangler');
        if (sd && TLF) { var ir9 = m9.getBoundingClientRect(), pl = parseFloat(getComputedStyle(m9).paddingLeft) + parseFloat(getComputedStyle(m9).paddingRight); tjek(sd.getBoundingClientRect().width >= ir9.width - pl - 4, 'kunden: »Slet dag« er ikke fuld bredde på telefonen'); }
        if (fo) { fo.click(); await V(250); tjek(!pop() && (svar().dage || []).indexOf(dg) > -1, 'kunden: »Fortryd« lukker ikke, eller dagen blev slettet'); }
        hd = [].find.call(PP().querySelectorAll('.kok-dh'), function (h) { return (h.getAttribute('aria-label') || '') === rdDagNavn(dg) && h.querySelector('.kok-dx'); });
        if (hd) { hd.querySelector('.kok-dx').click(); await V(300); var sd2 = knap(/^Slet dag$/); if (sd2) { sd2.click(); await V(500); } }
        tjek((svar().dage || []).indexOf(dg) < 0 && !(svar().p || []).some(function (q) { return q.d === dg; }), 'kunden: »Slet dag« sletter ikke dagen og dens aktiviteter');
        ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(700); tjek(![].some.call(PP().querySelectorAll('.kok-dh'), function (h) { return syn(h) && (h.getAttribute('aria-label') || '') === rdDagNavn(dg); }), 'kunden: den slettede dag er der igen, når kalenderen tegnes forfra'); }
      var d0 = (svar().dage || [])[0]; if (d0) { try { ktVaelgAabn(d0, null); } catch (e) {} await V(300); tjek(![].some.call(PP().querySelectorAll('button'), function (b) { return syn(b) && /^Fjern dagen$/.test(ren(b.textContent)); }), 'kunden: den gamle skjulte »Fjern dagen« står der stadig'); try { KT_VAELG = ''; rdTegn(); } catch (e) {} }
    } else {
      var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:absolute;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px'; document.body.appendChild(box);
      try { KBU.lekId = l.id; KBU.oev = null; KBU.wySide = (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2) ? 4 : 3; kbuOpgTegn(); await V(900); await maal(document.getElementById('kbuOpg'), 'Studio 2.3, kalendersiden', false); } finally { box.remove(); }
    }
    try { LEK_OEV = null; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.slice(0, 30).forEach(function (x) { console.log('SELE KTFLISE FEJL ' + B + ': ' + x); });
  console.log('SELE KTFLISE ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek (' + (DASH ? 'Studio' : 'kunden') + ')'));
})();
