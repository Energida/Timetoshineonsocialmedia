/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* EN SKREVET TANKE I 2.5 GÅR ALDRIG TABT (med M2T: som kladde i feltet, kontrolpunkt 6 — se nederst) (gennemgangen af Modul 2, 11/12, fund 1): kunden skriver en tanke uden at trykke på en farve og trykker »Jeg gør det senere«.
   Appen siger »Dit svar er gemt«, så tanken skal stå der, når opgaven åbnes igen. Som kunde på 390 og 1440. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [];
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Det usynlige forbrug og Tanketurneringen'].forEach(function (t, i) { ll[i].titel = t; }); ll.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
    var lek = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var sat = function (t, o) { var l = lek(t); var ix = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify(o); };
    var d1 = rdPlus(rdIdag(), -1);
    sat('synlig', { dage: [d1], p: [{ id: 'g1', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00' }] });
    var lu = lek('usynlig'); if (!lu) throw new Error('ingen lektion med usynlig');
    var M2XU = (function () { try { return m2xTil(); } catch (e) { return false; } })(), FID = M2XU ? 'rd_refl' : 'rdNyHvad';   /* M2X (Ida 15/12 »Ja, læg det ud«): 2.6 er én refleksionsflise — løftet er det samme: det skrevne går aldrig tabt */
    var aabn = async function () { lekOevFortsaet(lu.id); await V(1000); var pl = document.getElementById('lekOevPlads'), g = pl && pl.querySelector('.rd-handle'); if (g && !document.getElementById(FID)) { g.click(); await V(1000); } };
    await aabn();
    if (M2XU && typeof m2Refl === 'function' && m2Refl('usynlig')) { if (document.getElementById(FID)) fejl.push('2.6 har stadig et skrivefelt (Ida 17/12: ren refleksion)'); throw 'REFL'; }   /* U26REF (Ida 17/12): 2.6 har intet felt, så intet skrevet kan gå tabt — gamle svar ligger urørt (U26REF) */
    var h = document.getElementById(FID); if (!h) throw new Error('fandt ikke feltet [' + (M2XU ? 'refleksionen' : 'Skriv tanken') + ']');
    h.value = 'Skulle have ringet til mor'; h.dispatchEvent(new Event('input', { bubbles: true }));
    var sen = document.querySelector('#lekOevPlads [data-ov="senere"], [data-ov="senere"]'); if (!sen) throw new Error('fandt ikke »Jeg gør det senere«');
    sen.click(); await V(1200);
    var svar = (function () { try { var k = JSON.parse(localStorage.getItem(ovelseKladdeKey()) || '{}'); return JSON.stringify(k[lu.id] || {}); } catch (e) { return ''; } })();
    if (svar.indexOf('Skulle have ringet til mor') < 0) fejl.push('tanken står ikke i kladden efter »Jeg gør det senere« (' + svar.slice(0, 120) + ')');
    await aabn();
    var vist = [].map.call(document.querySelectorAll('#lekOevPlads .rd-post'), function (p) { return p.textContent.replace(/\s+/g, ' ').trim(); }).join(' | '), felt = (document.getElementById(FID) || {}).value || '';
    /* 13/12 (Le Chef afgør efter »den seneste ordre vinder«): med Modul 2 efter kundetesten (M2T) gælder Idas kontrolpunkt 6 — en tanke tilføjes kun ved »Tilføj tanke«, så den skrevne
       tekst står som kladde i feltet og IKKE i listen. Kernen i fund 1 holder: teksten må aldrig forsvinde. Uden M2T gælder fund 1 som før: tanken står i listen. */
    var m2t = (function () { try { return m2tTil(); } catch (e) { return false; } })();
    if (M2XU) { if (felt !== 'Skulle have ringet til mor') fejl.push('refleksionen står ikke i feltet, da opgaven åbnes igen (felt=' + (felt || 'tomt') + ')'); }
    else if (m2t) {
      if (felt !== 'Skulle have ringet til mor') fejl.push('den skrevne tekst står ikke som kladde i feltet, da opgaven åbnes igen (felt=' + (felt || 'tomt') + ' · tanker=' + (vist || 'ingen') + ')');
      if (vist.indexOf('Skulle have ringet til mor') > -1) fejl.push('kladden står som tanke i listen uden klik på »Tilføj tanke« (kontrolpunkt 6)');
    } else if (vist.indexOf('Skulle have ringet til mor') < 0) fejl.push('tanken er væk, da opgaven åbnes igen (tanker=' + (vist || 'ingen') + ' · felt=' + (felt || 'tomt') + ')');
  } catch (e) { if (e !== 'REFL') fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE USYNTANKE FEJL ' + innerWidth + ': ' + f); });
  console.log('SELE USYNTANKE ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + innerWidth);
})();
