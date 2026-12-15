/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* GJORT (Hans og Mette 14/12 21.58, via Le Chef): den røde knap i 2.4 gjorde INGENTING — ovelseNaeste's vagt »tomt kan ikke afsluttes« så kun 3-4's eget svar, men 2.4's farver gemmes på 2.3's poster.
   Kørt som kunde på 390 og 1440: 2.3 → farve i 2.4 → rød knap → 3-4 udført og 2.5 åben; uden farver er knappen grå og siger, hvad der mangler; 2.5–2.8 afsluttes. Prøvedata fjernes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tlf = innerWidth < 900;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var tekst = function (el) { return el ? String(el.innerText || el.textContent || "").replace(/\s+/g, " ") : ""; };
  var har = function (el, t, hvor) { tjek(tekst(el).indexOf(t.replace(/\s+/g, " ")) > -1, hvor + ": Idas tekst står ikke ordret: »" + t.slice(0, 70) + "…«"); };
  var knap = function (rod, t) { return [].filter.call((rod || document).querySelectorAll("button"), function (b) { return b.textContent.trim() === t && b.getBoundingClientRect().height > 0; })[0]; };
  try {
    M2T_TAENDT = true; m2tAnvend();
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    var glTitler = ll.map(function (x) { return x.titel; }), glSvar = JSON.stringify(KURSUS_SVAR), glSet = JSON.stringify(KURSUS_SET), glOev = LEK_OEV, glTrin = JSON.stringify(KT_TRIN);
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var lek = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    /* seks opgaver i rækkefølge, som i modulet; en syvende lektion efter, så den sidste har »Videre til næste lektion« */
    /* testkoden har fire lektioner i modulet: først 2.3–2.6 (A), så 2.3 · 2.6 · 2.7 · 2.8 (B), så tanken kan følge med fra 2.6 til 2.7 og 2.8 */
    var saet = function (typer) { typer.forEach(function (t, i) { ll[i].titel = TT[t]; ll[i].video = ll[i].video || 'x'; KURSUS_SET[ll[i].id] = true; }); oevelserFlet(); KT_TRIN = {}; RD_SIDE = {}; };
    var A = ['synlig', 'farve', 'aendre', 'usynlig'], B = ['synlig', 'usynlig', 'vedantager', 'kontrol'], alle = function () { saet(A); };
    var ryd = function () { ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; }); try { var kl = ovelseKladdeHent(); ll.forEach(function (x) { delete kl[x.id]; }); localStorage.setItem('ovelse_kladde_' + (currentKode || 'X'), JSON.stringify(kl)); } catch (e) {} OVELSE = null; RD_SIDE = {}; RD_NY_F = ""; };
    var sat = function (t, o) { var l = lek(t), ix = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify(o); };
    var raa = function (t) { var l = lek(t), ix = l.ovelse.findIndex(function (x) { return x && x.type === t; }), k = ovNoegle(l, ix); var kl = {}; try { kl = ovelseKladdeHent()[l.id] || {}; } catch (e) {} return (OVELSE && mgBasisId(OVELSE.id) === l.id && OVELSE.svar[k] != null) ? OVELSE.svar[k] : (kl[k] != null ? kl[k] : ((KURSUS_SVAR[l.id] || {})[k] || "")); };
    var d1 = rdPlus(rdIdag(), -1);
    var konto = function (farver) { sat('synlig', { dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00' }, { id: 'a2', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00' }, { id: 'a3', d: d1, t: 'Gåtur', fra: 960, til: 1020, tid: '16.00–17.00' }] }); if (farver && lek('farve')) sat('farve', { f: farver }); };
    var aabn = async function (t) { LEK_OEV = null; OVELSE = null; RD_SIDE = {}; lekOevFortsaet(lek(t).id); await V(900); if (t === 'farve' && typeof RD_SIDE_N !== 'undefined' && RD_SIDE_N.farve > 1) { rdSideGaa('farve', RD_SIDE_N.farve - 1); await V(500); } return document.getElementById('lekOevPlads'); };   /* 2.4 i to sider (K24_DEL tændt 14/12): den røde knap står på sidste side */
    var pl = function () { return document.getElementById('lekOevPlads'); };
    var side = async function (t, d) { rdSideGaa(t, d); await V(500); return pl(); };
    var doneKn = function () { return document.querySelector('.lk-oev-kn [data-ov=done]'); };
    var rul = function (hvor) { tjek(document.documentElement.scrollWidth <= innerWidth + 1, hvor + ': siden ruller vandret (' + document.documentElement.scrollWidth + ' px)'); };
    try { window.kursusGem = async function () { return true; }; window.ovelseServerAuto = function () {}; } catch (e) {}
    var gjort = function (t) { var id = lek(t).id; return !!KURSUS_GJORT[id]; };
    var tryk = async function () { var k = doneKn(); if (k) { k.click(); } await V(1400); };
    /* 2.4 UDEN FARVER: knappen er grå og siger, hvad der mangler — aldrig stille */
    alle(); ryd(); delete KURSUS_GJORT[lek('farve').id]; konto(); var p = await aabn('farve'); await V(700);
    var k = doneKn(); tjek(!!k, '2.4: den røde knap mangler');
    if (k) { tjek(k.getAttribute('aria-disabled') === 'true', '2.4 uden farver: knappen står aktiv (rød), men intet er udfyldt'); try { var hb0 = document.getElementById('husBesked'); if (hb0) hb0.textContent = ''; } catch (e) {} await tryk();
      tjek(!gjort('farve'), '2.4 uden farver blev markeret færdig');
      var hb = document.getElementById('husBesked'); tjek(!!hb && hb.textContent.trim().length > 5, '2.4 uden farver: trykket er STILLE — ingen besked om, hvad der mangler'); }
    /* 2.4 MED EN FARVE: trykket markerer 3-4 udført, og 2.5 åbner */
    p = await aabn('farve'); await V(500); k24SkrivPost('a1', 'r'); try { ovDoneTjek(); } catch (e) {} await V(600);
    k = doneKn(); tjek(!!k && k.getAttribute('aria-disabled') === 'false', '2.4 med en farve: knappen er ikke aktiv');
    await tryk();
    tjek(gjort('farve'), '2.4 med en farve: den røde knap gjorde INGENTING — 3-4 er ikke i KURSUS_GJORT (Hans og Mette 14/12)');
    try { tjek(!lekLaastAfForrige(lek('aendre').id), '2.5 åbner ikke efter 2.4'); } catch (e) {}
    /* 2.5–2.8: svar givet → sidste side → rød knap → opgaven er udført */
    var SV = { aendre: { akt: 'Stod i butikken', hvad: 'Kunderne kom samtidig', aendring: 'Fast pause kl. 12' }, usynlig: (typeof m2xTil === 'function' && m2xTil()) ? { refl: 'Bekymret for regnskabet' } : { p: [{ id: 'u1', d: d1, t: 'Bekymret for regnskabet', f: 'r' }] },   /* 15/12: med M2X tændt er 2.6's svar refleksionen */ vedantager: { tanke: 'Jeg er bagud med regnskabet', ved: 'Jeg mangler to bilag', antager: 'At alt er galt' }, kontrol: { tanke: 'Jeg er bagud med regnskabet', kan: 'Sætte en time af fredag', handling: 'Ring til revisor' } };
    for (var gr of [['aendre', 'usynlig', A], ['vedantager', 'kontrol', B]]) {
      saet(gr[2]); ryd(); konto(['r', 'y', 'g']);
      for (var t of [gr[0], gr[1]]) { delete KURSUS_GJORT[lek(t).id]; sat(t, SV[t]); p = await aabn(t); for (var s = 0; s < 8 && !(doneKn() && doneKn().getBoundingClientRect().height > 0); s++) { try { rdSideGaa(t, 1); } catch (e) {} await V(400); }
        k = doneKn(); tjek(!!k, t + ': ingen rød afslutningsknap på sidste side'); if (k) { try { ovDoneTjek(); } catch (e) {} await V(300); tjek(k.getAttribute('aria-disabled') !== 'true', t + ': knappen er grå, selv om svaret er givet'); await tryk(); tjek(gjort(t), t + ': den røde knap gjorde INGENTING — opgaven er ikke i KURSUS_GJORT'); } }
    }
  } catch (e) { fejl.push('prøven gik ned: ' + String(e && e.message || e).slice(0, 140)); }
  try { ll.forEach(function (x, i) { x.titel = glTitler[i]; }); KURSUS_SVAR = JSON.parse(glSvar); KURSUS_SET = JSON.parse(glSet); KT_TRIN = JSON.parse(glTrin); LEK_OEV = glOev; } catch (e) {}
  console.log(fejl.length ? 'SELE GJORT FEJL ' + innerWidth + ': ' + fejl.length + ' fund · ' + fejl.slice(0, 6).join(' · ') : 'SELE GJORT OK ' + innerWidth + ': 2.4 kan markeres færdig, når en aktivitet har farve, og siger ellers hvad der mangler; 2.5–2.8 afsluttes (' + n + ' tjek)');
})();
