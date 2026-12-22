/* KTRED (Ida 17/12 via Le Chef, ordret: »du skal slet ikke bruge rød, gul og grøn til noget som helst andet, end når man skal farvelægge kontoudtoget. Og kontoudtoget, det skal være et redskab, man kan
   vende tilbage til og vælge en ny dag. Og udfylde det og farvelægge det. Og så skal der bare stå tidligere kontoudtog over i siden, helt enkelt.«): Kontoudtoget i Mine redskaber, helt enkelt.
   Prøven kræver:
   1) TÆNDT i koden (KTRED === true, Idas klik »Ja, læg det ud« 17/12); slukket (kun i prøven) er siden som før.
   2) Tændt: »Ny dag« øverst er den ENESTE røde knap; kalenderen viser ÉN dag (2.3's kalender), aktiviteterne i kundens farver — også en GAMMEL farve, der kun står i 2.4's række;
      ingen talfliser, ingen timer, ingen energiplan; rød/gul/grøn findes KUN på aktiviteterne (og i aktivitetens farvekort); »Gem ændringer« (hvid) under dagen.
   3) »Tidligere kontoudtog« i siden (1440: til højre for dagen; 390: under), datoerne som en enkel liste; et tryk åbner dagen.
   4) Et tryk på en aktivitet åbner kortet med de tre farver; »Gem« skriver farven på posten i 2.3's svar (samme kilde); en ny aktivitet med farve står i 2.3's svar.
   5) »Ny dag«: en ny dato bliver en ny dag i 2.3's svar og vises; de andre dage står i listen. BEGGE VEJE med lektion 2.4. Gamle svar skrives aldrig om.
   6) Store grimme data (40 dage, lange ord): ingen vandret rul, alt inden for skærmen; uden kontoudtog står kun »Ny dag«. Ingen kast. 390 og 1440. Prøvedata, intet sendes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, fejlJs = [];
  window.addEventListener('error', function (e) { fejlJs.push(String(e.message).slice(0, 90)); });
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var LANG = 'Ekstraordinærgeneralforsamlingsforberedelsesmødereferatgennemlæsning og så en meget lang sætning med æøå, emoji 🙂 og <b>tegn</b> & "citater" ';
  var MANUAL = ['rgb(252, 36, 4)', 'rgb(244, 247, 250)', 'rgb(201, 219, 231)', 'rgb(248, 248, 248)', 'rgb(222, 222, 222)', 'rgb(104, 104, 104)', 'rgb(255, 255, 255)', 'rgb(26, 26, 26)', 'rgba(0, 0, 0, 0)'];
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    window.kursusGem = async function () { return true; }; try { window.skemaSvarSkriv = async function () { return true; }; } catch (e) {} try { window.aktForslagSend = async function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; }); }); window.pubErPubliceret = function () { return true; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true });
    try { buildBottomNav(CURRENT_DEF); } catch (e) {}   /* MREDKUNYGT 22/12: selens kunde (HINGES2026, forløb) har ikke Mine redskaber; menuen bygges for YOU GOT THIS-kunden, så body.mred-paa står som hos en rigtig YOU GOT THIS-kunde ved login */
    tjek(KTRED === true, 'kontakten KTRED er ikke tændt (Idas klik »Ja, læg det ud« 17/12)'); KTRED = false;   /* slukket-tilstanden måles stadig */
    if (!rdLek('synlig') || !rdLek('farve')) {   /* portens kunde har ikke Studios opgaver: prøven lægger 2.3 og 2.4 på Modul 2's første lektioner (som probe-farvekilde.js) */
      var m2 = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
      var ll = m2.lektioner; ll[0].ovelse = [{ type: 'synlig', id: 'prv-synlig' }]; ll[1].ovelse = [{ type: 'farve', id: 'prv-farve' }]; ll.forEach(function (x) { KURSUS_SET[x.id] = true; });
      KURSUS_LEKTIONER = KURSUS_MODULER.flatMap(function (x) { return x.lektioner; }); }
    var l3 = rdLek('synlig'), l4 = rdLek('farve');
    if (!l3 || !l4) { console.log('SELE KTRED FEJL ' + B + ': portens kunde har ikke opgaverne 2.3 og 2.4'); return; }
    var ix = l3.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), n3 = ovNoegle(l3, ix), i4 = l4.ovelse.findIndex(function (x) { return x && x.type === 'farve'; }), n4 = ovNoegle(l4, i4);
    var d1 = rdPlus(rdIdag(), -3), d2 = rdPlus(rdIdag(), -2);
    var saet = function (p, gl) { try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {} OVELSE = null; KURSUS_SVAR[l3.id] = {}; KURSUS_SVAR[l3.id][n3] = JSON.stringify({ dage: [d1, d2], p: p }); KURSUS_SVAR[l4.id] = {}; if (gl) KURSUS_SVAR[l4.id][n4] = JSON.stringify({ f: gl }); };
    var post3 = function (id) { var d = rdJson(Object.assign({}, KURSUS_SVAR[l3.id] || {}, ovelseKladdeHent()[l3.id] || {})[n3]); return (d.p || []).find(function (x) { return String(x.id) === id; }) || null; };
    saet([{ id: 'a', d: d1, t: 'Morgenmad', fra: 420, til: 480, f: 'g' }, { id: 'b', d: d1, t: 'Kundemøde', fra: 540, til: 660 }, { id: 'c', d: d2, t: 'Bogføring', fra: 600, til: 720, f: 'y' }], { b: { f: 'r' } });   /* b har kun en gammel farve i 2.4's række */
    /* 1) slukket */
    mredKtAabn(); await V(700);
    var sl = document.querySelector('#screen6 .mred-kt');
    tjek(!!sl && /Lav et nyt kontoudtog/.test(sl.textContent) && !document.querySelector('.ktred-tal'), 'slukket: siden er ikke som i dag');
    /* 2) tændt */
    var ROED = 'rgb(252, 36, 4)', FARVER = ['rgb(252, 36, 4)', 'rgb(245, 184, 0)', 'rgb(0, 200, 83)'];
    var roede = function () { return [].filter.call(document.querySelectorAll('#screen6 .ktred button, #screen6 .ktred a'), function (b) { var r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !b.closest('.kok-fl') && getComputedStyle(b).backgroundColor === ROED; }); };
    var farveUden = function () { var u = []; [].forEach.call(document.querySelectorAll('#screen6 .ktred, #screen6 .ktred *'), function (e) { if (e.closest('.kok-fl')) return; var c = getComputedStyle(e); if (e.classList.contains('mred-roed')) return; if (FARVER.indexOf(c.backgroundColor) > -1 || FARVER.indexOf(c.borderTopColor) > -1 && c.borderTopWidth !== '0px' || FARVER.indexOf(c.color) > -1) u.push((e.className || e.tagName) + ' ' + (FARVER.indexOf(c.backgroundColor) > -1 ? c.backgroundColor : c.color)); }); return u; };
    var dagVist = function () { return [].map.call(document.querySelectorAll('#screen6 .ktred .kok-dag[data-d]'), function (e) { return e.getAttribute('data-d'); }); };
    var liste = function () { return [].map.call(document.querySelectorAll('#screen6 .ktred-side .ktred-dato'), function (e) { return e.textContent.trim(); }); };
    KTRED = true; KT_DAG_TLF = d1; mredKtAabn(); await V(900);
    var R = roede(); tjek(R.length === 1 && /^Ny dag$/.test(R[0].textContent.trim()), 'den eneste røde knap er ikke »Ny dag« (' + R.map(function (b) { return b.textContent.trim(); }).join(' · ') + ')');
    var kal = document.querySelector('#screen6 .ktred-kal'); tjek(!!kal && R[0] && R[0].getBoundingClientRect().bottom <= kal.getBoundingClientRect().top + 1, '»Ny dag« står ikke øverst over dagen');
    tjek(dagVist().join() === d1, 'kalenderen viser ikke kun den valgte dag (' + dagVist().join() + ')');
    tjek(!document.querySelector('.ktred-tal, .ktred-fl, .rd-fordeling') && !/\d+\s*t\b|timer|energiplan/i.test(document.querySelector('#screen6 .ktred').innerText.replace(/\d\d\.\d\d/g, '')), 'der står talfliser, timer eller en energiplan');
    var fu = farveUden(); tjek(!fu.length, 'rød, gul eller grøn uden for aktiviteterne: ' + fu.slice(0, 3).join(' | '));
    [].forEach.call(document.querySelectorAll('.ktred, .ktred *'), function (e) { var c = getComputedStyle(e); if (e.closest('.kok-fl') || e.classList.contains('mred-roed')) return; if (MANUAL.indexOf(c.backgroundColor) < 0) fejl.push('farve uden for manualen: ' + c.backgroundColor + ' på ' + e.className); });
    var fb = document.querySelector('.ktred .kok-fl[data-id="b"]');
    tjek(!!fb && getComputedStyle(fb).backgroundColor === ROED, 'kundens gamle farve (rød i 2.4) står ikke på Kundemødet i redskabet');
    var gk = [].find.call(document.querySelectorAll('#screen6 .ktred button'), function (b) { return b.textContent.trim() === 'Gem ændringer'; });
    tjek(!!gk && getComputedStyle(gk).backgroundColor === 'rgb(255, 255, 255)' && gk.getBoundingClientRect().top >= kal.getBoundingClientRect().bottom - 1, '»Gem ændringer« står ikke hvid under dagen');
    /* 3) tidligere kontoudtog */
    var sd = document.querySelector('#screen6 .ktred-side'), h = sd && sd.querySelector('.hf-dh');
    tjek(!!h && h.textContent.trim() === 'Tidligere kontoudtog', 'overskriften »Tidligere kontoudtog« mangler');
    tjek(liste().join() === rdDagNavn(d2), 'listen viser ' + liste().join(' · ') + ' (skal være ' + rdDagNavn(d2) + ')');
    if (sd && kal) { var rs = sd.getBoundingClientRect(), rk = kal.getBoundingClientRect();
      if (B >= 900) tjek(rs.left >= rk.right - 1 && rs.top < rk.bottom, '1440: listen står ikke i siden til højre for dagen');
      else tjek(rs.top >= rk.bottom - 1, '390: listen står ikke under dagen'); }
    var dl = [].find.call(document.querySelectorAll('.ktred-dato'), function (b) { return b.textContent.trim() === rdDagNavn(d2); }); if (dl) { dl.click(); await V(500); }
    tjek(dagVist().join() === d2 && liste().join() === rdDagNavn(d1), 'et tryk i listen åbner ikke dagen (' + dagVist().join() + ' · liste ' + liste().join(' · ') + ')');
    if (gk) { var gk2 = [].find.call(document.querySelectorAll('#screen6 .ktred button'), function (b) { return b.textContent.trim() === 'Gem ændringer'; }); if (gk2) { gk2.click(); await V(200); tjek(/Gemt/.test(gk2.textContent), '»Gem ændringer« svarer ikke'); } }
    KT_DAG_TLF = d1; ktredVis(d1); await V(400);
    /* 4) kortet med farverne */
    aktRetAabn('a'); await V(400);
    var kn = document.querySelectorAll('#aktPop .ktred-lst .k24-v');
    tjek(kn.length === 3, 'kortet har ' + kn.length + ' farver (skal være 3)');
    tjek(!!document.querySelector('#aktPop .akt-slet'), 'kortet mangler »Slet aktivitet«');
    ktredFarve('r'); await V(100); aktTilfoej(); await V(400);
    tjek((post3('a') || {}).f === 'r', 'farven fra kortet står ikke på posten i 2.3\'s svar (' + JSON.stringify(post3('a')) + ')');
    tjek((post3('a') || {}).t === 'Morgenmad', 'aktivitetens tekst ændrede sig');
    tjek(!!post3('b') && !Object.prototype.hasOwnProperty.call(post3('b'), 'f') && (rdJson(KURSUS_SVAR[l4.id][n4]).f || {}).b.f === 'r', 'Kundemødets gamle farve blev skrevet om eller slettet');
    aktAabn(d1, 840); await V(300); AKT.kat = (aktFaelles()[0] || { navn: 'Arbejde' }).navn; AKT.valgt = 'Prøveaktivitet'; AKT.tekst = 'Prøveaktivitet'; ktredFarve('g'); await V(100);
    tjek(document.querySelectorAll('#aktPop .ktred-lst .k24-v').length === 3, 'det nye kort har ikke farvevalget');
    aktTilfoej(); await V(400);
    var ny = (rdJson(Object.assign({}, KURSUS_SVAR[l3.id], ovelseKladdeHent()[l3.id] || {})[n3]).p || []).find(function (x) { return x.t === 'Prøveaktivitet'; });
    tjek(!!ny && ny.f === 'g' && ny.d === d1 && ny.fra === 840, 'den nye aktivitet står ikke i 2.3\'s svar med farven (' + JSON.stringify(ny) + ')');
    tjek(!farveUden().length && roede().length === 1, 'efter farvelægning står farver eller røde knapper uden for aktiviteterne');
    /* 5) Ny dag */
    var d3 = rdPlus(rdIdag(), -1); KT_VAELG = 'ny'; ktVaelgDato(d3); await V(500);
    var sv3 = rdJson(Object.assign({}, KURSUS_SVAR[l3.id], ovelseKladdeHent()[l3.id] || {})[n3]);
    tjek(ktDage(sv3).indexOf(d3) > -1 && ktDage(sv3).indexOf(d1) > -1 && ktDage(sv3).indexOf(d2) > -1, '»Ny dag« lagde ikke dagen til i 2.3\'s svar (' + ktDage(sv3).join() + ')');
    tjek(dagVist().join() === d3 && liste().length === 2, 'den nye dag vises ikke, eller listen har ikke de to andre (' + dagVist().join() + ' · ' + liste().join(' · ') + ')');
    tjek(ktRk(sv3).length === 4, 'aktiviteter forsvandt ved »Ny dag« (' + ktRk(sv3).length + ')');
    /* begge veje */
    showTab(3); await V(300);
    tjek(!OVELSE || !OVELSE.mred, 'redskabets opgave blev ikke lukket, da siden blev forladt');
    tjek(kontoHent().p.some(function (p) { return p.id === 'a' && p.f === 'r'; }), 'lektionens kontoudtog (kontoHent) har ikke redskabets farve');
    KT_DAG_TLF = d1; var h24 = farveHtml(l4.ovelse[i4], ''), m24 = /data-id="a" data-f="([a-z]*)"/.exec(h24);
    tjek(!!m24 && m24[1] === 'r', 'lektion 2.4 viser ikke redskabets farve (' + (m24 ? m24[1] : 'ingen flise') + ')');
    tjek(k24SkrivPost('c', 'g'), '2.4 kunne ikke skrive farven');
    KT_DAG_TLF = d2; mredKtAabn(); await V(900);
    var fc = document.querySelector('.ktred .kok-fl[data-id="c"]');
    tjek(!!fc && fc.getAttribute('data-f') === 'g', 'farven fra 2.4 står ikke i redskabet (' + (fc ? fc.getAttribute('data-f') : 'ingen flise') + ')');
    /* 6) store grimme data */
    var p = []; for (var i = 0; i < 40; i++) { var dg = rdPlus(rdIdag(), -i - 1); for (var k = 0; k < 6; k++) p.push({ id: 'g' + i + '_' + k, d: dg, t: LANG.slice(0, 20 + k * 25), fra: 360 + k * 150, til: 360 + k * 150 + 120, f: ['r', 'y', 'g', ''][k % 4] }); }
    showTab(3); await V(200); saet(p); var sv40 = rdJson(KURSUS_SVAR[l3.id][n3]); sv40.dage = p.map(function (x) { return x.d; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(); KURSUS_SVAR[l3.id][n3] = JSON.stringify(sv40);
    KT_DAG_TLF = ''; mredKtAabn(); await V(1200);
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, 'vandret rul på siden med 40 dage (' + document.documentElement.scrollWidth + ' > ' + innerWidth + ')');
    [].forEach.call(document.querySelectorAll('.ktred-kal, .ktred-side, .ktred-dato, .ktred-top button, .ktred-gem button'), function (e) { var r = e.getBoundingClientRect(); tjek(r.left >= -0.5 && r.right <= innerWidth + 0.5, 'over skærmkanten: ' + e.className + ' ' + Math.round(r.left) + '–' + Math.round(r.right)); });
    tjek(dagVist().length === 1 && liste().length === 39, '40 dage: ' + dagVist().length + ' dag(e) vist og ' + liste().length + ' i listen (skal være 1 og 39)');
    tjek(!farveUden().length && roede().length === 1, '40 dage: farver eller røde knapper uden for aktiviteterne');
    /* tomt: kun »Ny dag« */
    showTab(3); await V(200); try { localStorage.removeItem(ovelseKladdeKey()); OVELSE_KLADDE = null; } catch (e) {} KURSUS_SVAR[l3.id] = {}; KURSUS_SVAR[l4.id] = {}; OVELSE = null; mredKtAabn(); await V(800);
    var R0 = roede(); tjek(R0.length === 1 && R0[0].textContent.trim() === 'Ny dag' && !document.querySelector('#screen6 .ktred-kal .kok-dag') && !liste().length, 'uden kontoudtog: der står mere end »Ny dag« (' + R0.length + ' røde, ' + dagVist().length + ' dage)');
    showTab(3); KTRED = true;
    tjek(!fejlJs.length, 'kast: ' + fejlJs.join(' | '));
    console.log(fejl.length ? 'SELE KTRED FEJL ' + B + ': ' + fejl.length + ' fund — ' + fejl.slice(0, 10).join(' · ') : 'SELE KTRED OK ' + B + ': ' + n + ' målinger');
  } catch (e) { console.log('SELE KTRED FEJL ' + B + ': kast ' + String(e && e.stack || e).slice(0, 300)); }
}, 1500);
