/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* v3552+ · KUNDETESTEN AF MODUL 2 (Ida 9/12: »Vil du sende 3 forskellige kunder igennem modul 2 og være kritiske og se om oplevelsen vissuelt og med opgaverne er 10 af 10 og at alt virker mest muligt brugervenligt«).
   Ni fejl, tre testkunder fandt på v3550, holdes lukket her: K1 »Gå til dit kontoudtog« åbner opgaven i lektionens flise (ikke den gamle helside) · K2 »Færdig« står grå i et tomt redskab · K3 ingen kasse at rulle i på computer ·
   K4 »Usikker« har luft i sin knap på telefon · K5 en åben tanke klipper ikke sin tekst, og skraldespanden står for sig · K6 felterne vokser med teksten · K7 2.5 viser kun røde som valg, og »ingen røde« tømmer den valgte aktivitet ·
   K8 tællerne står på én linje · K9 en tom kalender viser »Vælg en dato«. Køres som kunde på 390 og 1440 med prøvedata, som fjernes igen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tlf = innerWidth < 900;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    var glTitler = ll.map(function (x) { return x.titel; }), glSvar = JSON.stringify(KURSUS_SVAR), glSet = JSON.stringify(KURSUS_SET), glOev = LEK_OEV, glTrin = JSON.stringify(KT_TRIN);
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var lek = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var brug = function (a, b, c) { [TT.synlig, TT[a], TT[b || 'usynlig'], TT[c || 'kontrol']].forEach(function (t, i) { ll[i].titel = t; ll[i].video = ll[i].video || 'x'; KURSUS_SET[ll[i].id] = true; }); oevelserFlet(); KT_TRIN = {}; };
    var ryd = function () { ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; }); try { var kl = ovelseKladdeHent(); ll.forEach(function (x) { delete kl[x.id]; }); localStorage.setItem('ovelse_kladde_' + (currentKode || 'X'), JSON.stringify(kl)); } catch (e) {} OVELSE = null; };
    var sat = function (t, o) { var l = lek(t), ix = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify(o); };
    var d1 = rdPlus(rdIdag(), -1);
    var konto = function (farver) { sat('synlig', { dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00' }, { id: 'a2', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00' }, { id: 'a3', d: d1, t: 'Gåtur', fra: 960, til: 1020, tid: '16.00–17.00' }] }); if (farver && lek('farve')) sat('farve', { f: farver }); };
    var aabn = async function (t) { lekOevFortsaet(lek(t).id); await V(900); if (t === 'farve' && typeof RD_SIDE_N !== 'undefined' && RD_SIDE_N.farve > 1) { rdSideGaa('farve', RD_SIDE_N.farve - 1); await V(500); } return document.getElementById('lekOevPlads'); };   /* 2.4 i to sider (K24_DEL, Ida 14/12): kontoudtoget står på sidste side */
    var LANG = 'Hvad nu hvis momsen er forkert og jeg får en kæmpe regning fra Skat som jeg ikke kan betale, og det så bliver min egen skyld, fordi jeg ikke fik styr på bilagene i tide';

    /* K1 + K2 + K9 · tomt kontoudtog */
    brug('farve'); ryd();
    var pl = await aabn('farve'); var done = document.querySelector('.lk-oev-kn [data-ov=done]');
    tjek(!!pl && !!pl.querySelector('.rd-handle'), 'K1 2.4 uden kontoudtog viser ikke knappen »Gå til dit kontoudtog«');
    tjek(!!done && done.classList.contains('ov-tom'), 'K2 »Færdig« står ikke grå i en tom opgave (2.4 uden kontoudtog)');
    if (pl && pl.querySelector('.rd-handle')) { pl.querySelector('.rd-handle').click(); await V(1300);
      var pl2 = document.getElementById('lekOevPlads'), gl = [].filter.call(document.querySelectorAll('button'), function (b) { return /Gem mine svar/.test(b.textContent) && b.getBoundingClientRect().height > 0; });
      tjek(!!pl2 && pl2.getBoundingClientRect().height > 40 && ((typeof m2tTil === 'function' && m2tTil()) ? /Hvad brugte du tiden på\?/ : /Vælg tre af de seneste dage, og kig tilbage på, hvad du brugte din tid på/).test(pl2.innerText), 'K1 »Gå til dit kontoudtog« åbner ikke opgaven i lektionens flise');
      tjek(!gl.length, 'K1 »Gå til dit kontoudtog« åbner den gamle helside med »Gem mine svar«'); try { if (gl.length && typeof ovelseLuk === 'function') ovelseLuk(); } catch (e) {} }
    pl = await aabn('synlig'); ktTil(lek('synlig').id, (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(700); pl = document.getElementById('lekOevPlads'); var tb = pl && pl.querySelector('.kok-tilfoej');   /* opgaven åbner på første side (låsen; Ida 11/12) — K9 går selv til kalendertrinnet */
    /* Ida 9/12: »det skal være en knap der hedder tilføj dag« · »rød knap … først når dagen er valgt via kalender, så kommer dagen op« · »lav dette kalender design til det design vi bruger alle steder« */
    if (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2) tjek(!!tb && tb.textContent.trim() === 'Vælg dag' && getComputedStyle(tb).backgroundColor === 'rgb(252, 36, 4)' && tb.getBoundingClientRect().height >= 44, 'K9 den tomme start viser ikke den røde »Vælg dag« (Ida 14/12 22.22)');   /* tændt 14/12: vejledningssiden er den tomme start */
    else tjek(!!tb && tb.textContent.trim() === 'Tilføj dag' && getComputedStyle(tb).backgroundColor === 'rgb(255, 255, 255)' && getComputedStyle(tb).borderTopColor === 'rgb(222, 222, 222)' && tb.getBoundingClientRect().height >= 44, 'K9 en tom kalender viser ikke den hvide knap »Tilføj dag« med grå ramme (Ida 14/12: kun »Marker opgave som færdig« er rød)');
    tjek(!pl.querySelector('.kok-plus') && !pl.querySelector('.kok-krop'), 'K9 en tom kalender viser plusset eller et tomt gitter før dagen er valgt');
    if (tb) { tb.click(); await V(500); var ark = document.querySelector('#bsFlytMenu .dato-ark'); tjek(!!ark && ark.getBoundingClientRect().height > 100, 'K9 »' + (tb ? tb.textContent.trim() : 'Tilføj dag') + '« åbner ikke husets dato-ark');
      var fr = ark ? [].filter.call(ark.querySelectorAll('.dato-dag'), function (b) { return !b.disabled; }) : []; tjek(fr.length > 0, 'K9 dato-arket har ingen dage at vælge');
      if (ark) { var iD = rdIdag(); var fremtid = [].some.call(ark.querySelectorAll('.dato-dag:not([disabled])'), function (b) { var m = /'(\d{4}-\d{2}-\d{2})'/.exec(b.getAttribute('onclick') || ''); return m && m[1] > iD; }); if (!(typeof m2tTil === 'function' && m2tTil())) tjek(!fremtid, 'K9 dato-arket lader kunden vælge en dag, der ikke har været');   /* 13/12: med M2T må kommende dage vælges (Idas nye introduktion); M2KT måler det */ }
      datoArkVaelg(d1); await V(600); pl = document.getElementById('lekOevPlads'); if (typeof aktTil === 'function' && aktTil()) {   /* 14/12: aktivitetsvalget tændt — det frie felt er erstattet; den valgte dag kommer frem, og et tryk i den åbner »Hvad lavede du her?« */
        var kd = pl.querySelector('.kok-dag[data-d="' + d1 + '"]'); tjek(!!kd && !pl.querySelector('.kok-klar textarea'), 'K9 den valgte dag kommer ikke frem (uden det frie felt, som aktivitetsvalget erstatter)');
        if (kd) { var q9 = kd.getBoundingClientRect(); kd.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: q9.left + q9.width / 2, clientY: q9.top + 5 })); await V(400);
          tjek(/Hvad lavede du her\?/.test(((document.querySelector('#aktPop .akt-ti') || {}).textContent) || ''), 'K9 et tryk i den valgte dag åbner ikke »Hvad lavede du her?«'); try { aktLuk(); } catch (e) {} }
      } else tjek(!!pl.querySelector('.kok-dag[data-d="' + d1 + '"]') && !!pl.querySelector('.kok-klar textarea'), 'K9 den valgte dag kommer ikke frem med feltet »Hvad lavede du her?«');
      try { datoArkLuk(); } catch (e) {} }

    /* K2 + K4 + K5 · 2.6 med en dag og tanker */
    var ren = function (x) { return String(x || '').replace(/\s+/g, ' ').trim(); }, M2XP = typeof m2xTil === 'function' && m2xTil();   /* 15/12 (Idas klik »Ja, læg det ud«, M2X tændt): 2.6 er én refleksionsflise — et svar er refleksionen; tankerne, farverne og skraldespanden (K4/K5) findes ikke længere, og 2.5 har ingen »ingen røde« (Ida 14/12 19.30) — det nye layout måles af M2X, M2XRET og OPGDOBBELT */
    brug('farve'); ryd(); konto(); sat('usynlig', M2XP ? { refl: 'Er jeg for gammel til det her, og hvad tænker de andre' } : { p: [{ id: 't1', d: d1, t: 'Er jeg for gammel til det her, og hvad tænker de andre', f: 'u' }] });
    pl = await aabn('usynlig'); done = document.querySelector('.lk-oev-kn [data-ov=done]');
    tjek(!!done && !done.classList.contains('ov-tom'), 'K2 »Færdig« står grå, selv om opgaven har et svar (2.6)');
    if (tlf && !M2XP) { [].forEach.call(pl.querySelectorAll('.rd-ramme .rd-vaelg .rd-vk'), function (b) { var r = document.createRange(); r.selectNodeContents(b); var luft = (b.getBoundingClientRect().width - r.getBoundingClientRect().width) / 2; tjek(luft >= 5, 'K4 »' + b.textContent + '« har ' + luft.toFixed(1) + ' px luft i sin knap (mindst 5)'); });
      var po = pl.querySelector('.rd-poster .rd-post'); if (po) { po.click(); await V(500); } var aa = document.querySelector('#lekOevPlads .rd-post.aaben');
      tjek(!!aa, 'K5 tanken åbner ikke');
      if (aa) { var ti = aa.querySelector('.rd-post-t'), sl = aa.querySelector('.rd-slet').getBoundingClientRect(), bund = Math.max.apply(null, [].map.call(aa.querySelectorAll('.rd-vk'), function (b) { return b.getBoundingClientRect().bottom; }));
        tjek(ti.scrollWidth <= ti.clientWidth + 1, 'K5 den åbne tankes tekst er ' + (ti.scrollWidth - ti.clientWidth) + ' px bredere end kortet'); tjek(sl.top >= bund - 1, 'K5 skraldespanden står mellem farveknapperne'); } }

    /* K8 · tællerne */
    brug('farve'); ryd(); konto({ a1: { f: 'r' }, a2: { f: 'r' }, a3: { f: 'y' } }); pl = await aabn('farve');
    if (typeof k24Til === 'function' && k24Til()) {   /* 14/12 (Le Chef for Ida): 2.4 har ingen tællere — farverne står på 2.3's fliser. K8 kræver i stedet, at hver farve står på sin flise, og at der ikke står en tæller */
      tjek(!pl.querySelector('.rd-tal'), 'K8 2.4 viser stadig tællerne');
      var fF = { a1: 'rgb(252, 36, 4)', a2: 'rgb(252, 36, 4)', a3: 'rgb(245, 184, 0)' }; Object.keys(fF).forEach(function (id) { var e = pl.querySelector('.k24-flise .kok-fl[data-id="' + id + '"]'); tjek(!!e && getComputedStyle(e).backgroundColor === fF[id], 'K8 farven på ' + id + ' står ikke på flisen i 2.4'); });
    } else { var tal = pl.querySelectorAll('.rd-tal > span'); tjek(tal.length === 3 && Math.abs(tal[0].getBoundingClientRect().top - tal[2].getBoundingClientRect().top) < 3, 'K8 tællerne »røde · gule · grønne« står ikke på én linje'); }
    [].forEach.call(pl.querySelectorAll('.rd-fpost .rd-vk'), function (b, i) { if (!tlf || i > 3) return; var r = document.createRange(); r.selectNodeContents(b); var luft = (b.getBoundingClientRect().width - r.getBoundingClientRect().width) / 2; tjek(luft >= 4, 'K4 »' + b.textContent + '« i 2.4 har ' + luft.toFixed(1) + ' px luft i sin knap (mindst 4)'); });

    /* K7 · 2.5 */
    if (!M2XP) { brug('farve', 'aendre'); ryd(); konto({ a1: { f: 'y' }, a2: { f: 'y' }, a3: { f: 'g' } }); pl = await aabn('aendre');
    var ch = [].map.call(pl.querySelectorAll('.rd-chip'), function (b) { return b.textContent; });
    tjek(ch.length === 1 && /ingen røde/.test(ch[0]), 'K7 2.5 uden røde aktiviteter viser andre valg under »Vælg én rød aktivitet«: ' + ch.join(' | '));
    ryd(); konto({ a1: { f: 'r' }, a2: { f: 'y' } }); pl = await aabn('aendre'); aendreVaelg('a1'); await V(400); aendreIngen(); await V(400);
    var akt = document.getElementById('rd_akt'); tjek((typeof m2tTil === 'function' && m2tTil()) ? (!akt || !String(akt.value).trim()) : (!!akt && !String(akt.value).trim()), 'K7 »Jeg har ingen røde aktiviteter« lader den valgte aktivitet stå i feltet: ' + (akt ? akt.value : 'intet felt')); }

    /* K3 + K6 · 2.8 med en lang tanke */
    brug('farve', 'vedantager', 'kontrol'); ryd(); konto(); sat('vedantager', { tanke: LANG }); pl = await aabn('kontrol'); await V(300);
    var et8 = pl.querySelector('.lsi-e span'); tjek(!(et8 && /\d+\.\d+/.test(et8.textContent)), 'K10 etiketten viser et lektionsnummer: »' + (et8 ? et8.textContent : '') + '« (Ida 14/12)');
    if (M2XP) {   /* M2X: tanken fra 2.7 står øverst som flise på 2.8 — den må ikke klippe sin tekst; uden tanke i 2.7 skriver kunden den i ét felt, der vokser med teksten */
      var rf = pl.querySelector('.m2x-ref .m2x-fl'); tjek(!!rf && rf.scrollWidth <= rf.clientWidth + 1 && rf.scrollHeight <= rf.clientHeight + 2 && ren(rf.textContent).indexOf(ren(LANG).slice(0, 40)) > -1, 'K6 tanken fra 2.7 klipper sin tekst på 2.8 eller står der ikke');
      tjek(pl.querySelectorAll('textarea').length === 0, 'K10 2.8 viser tekstfelter på første side, selv om tanken kommer fra 2.7');
      sat('vedantager', {}); pl = await aabn('kontrol'); await V(300); var ta0 = document.getElementById('rd_tanke'); if (ta0) { ta0.value = LANG; ta0.dispatchEvent(new Event('input', { bubbles: true })); await V(300); }
      tjek([].filter.call(pl.querySelectorAll('textarea'), function (x) { return x.getBoundingClientRect().height > 0; }).length === 1, 'K10 2.8 uden tanke i 2.7 viser ikke ét tekstfelt');
      tjek(!!ta0 && ta0.scrollHeight <= ta0.clientHeight + 2, 'K6 feltet med tanken klipper teksten (' + (ta0 ? ta0.scrollHeight + ' px tekst i ' + ta0.clientHeight + ' px felt' : 'intet felt') + ')');
    } else {
    tjek(pl.querySelectorAll('textarea.rd-felt').length === 1, 'K10 2.8 viser ' + pl.querySelectorAll('textarea.rd-felt').length + ' tekstfelter på første side (ét pr. side)');
    var ta = document.getElementById('rd_tanke'); tjek(!!ta && ta.scrollHeight <= ta.clientHeight + 2, 'K6 feltet med tanken klipper teksten (' + (ta ? ta.scrollHeight + ' px tekst i ' + ta.clientHeight + ' px felt' : 'intet felt') + ')'); }
    if (!tlf) tjek(pl.scrollHeight <= pl.clientHeight + 4, 'K3 opgaven ligger i et rullevindue (' + pl.clientHeight + ' px synligt af ' + pl.scrollHeight + ')');

    /* ryd op */
    ryd(); try { var g = JSON.parse(glSvar); Object.keys(KURSUS_SVAR).forEach(function (q) { delete KURSUS_SVAR[q]; }); Object.keys(g).forEach(function (q) { KURSUS_SVAR[q] = g[q]; }); } catch (e) {}
    ll.forEach(function (x, i) { x.titel = glTitler[i]; }); try { oevelserFlet(); } catch (e) {} LEK_OEV = glOev; try { KT_TRIN = JSON.parse(glTrin); } catch (e) {}
    try { var gs = JSON.parse(glSet); Object.keys(KURSUS_SET).forEach(function (q) { if (!(q in gs)) delete KURSUS_SET[q]; }); } catch (e) {}
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE M2KUNDE FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE M2KUNDE FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE M2KUNDE OK " + innerWidth + ": de ni fejl fra kundetesten af Modul 2 er lukket (" + n + " tjek)");
})();
