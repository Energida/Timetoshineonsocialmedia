/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* STREGER OGSÅ OPPE VED DATOERNE I KONTOUDTOGETS KALENDER (Ida 11/12: »Det, der er fejlen, det er, at der ikke er opdelinger oppe ved datoerne, at der ikke er streger deroppe.«).
   Som kunde på 390 og 1440: i 2.3 (eksemplet og kundens egen kalender) har hver datocelle i hovedet samme lodrette streg til venstre som dagens kolonne under den. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], maalt = 0;
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; };
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    var lek = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    ['Det synlige forbrug', 'Farver på dit kontoudtog'].forEach(function (t, i) { ll[i].titel = t; });
    ll.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet(); KT_TRIN = {};
    var l3 = lek('synlig'), ix = l3.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), d1 = rdPlus(rdIdag(), -2), d2 = rdPlus(rdIdag(), -1);
    KURSUS_SVAR[l3.id] = KURSUS_SVAR[l3.id] || {}; KURSUS_SVAR[l3.id][ovNoegle(l3, ix)] = JSON.stringify({ dage: [d1, d2], p: [{ id: 'a1', d: d1, t: 'Gåtur', fra: 585, til: 645, tid: '09.45–10.45' }, { id: 'a2', d: d2, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00' }] });
    var maal = function (hvor) {
      if (innerWidth < 900) return;   /* telefonen viser datoerne som faner, én dag ad gangen — ingen kolonner at dele */
      var kk = [].filter.call(document.querySelectorAll('#lekOevPlads .kok-kal'), function (k) { return k.getBoundingClientRect().height > 0; });
      kk.forEach(function (k) {
        var hov = k.querySelector('.kok-hov'), dag = k.querySelector('.kok-krop .kok-dag'); if (!hov || !dag) return;
        var skal = getComputedStyle(dag).borderLeftWidth;
        [].filter.call(hov.children, function (c) { return !c.classList.contains('kok-gut'); }).forEach(function (c, i) { if (!c.getBoundingClientRect().width) return; maalt++; var w = getComputedStyle(c).borderLeftWidth; if (w !== skal) fejl.push(hvor + (k.classList.contains('kok-eks') ? ' (eksemplet)' : '') + ': datocelle ' + (i + 1) + ' »' + c.textContent.trim().replace(/\s+/g, ' ').slice(0, 14) + '« har streg ' + w + ' til venstre, dagen under har ' + skal); });
      });
    };
    lekOevFortsaet(l3.id); await V(900); ktTil(l3.id, 2); await V(700); maal('2.3 side 2');
    ktTil(l3.id, 3); await V(700); maal('2.3 side 3');
    if (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2) { ktTil(l3.id, 4); await V(700); maal('2.3 side 4'); }   /* kalenderen står på side 4, når vejledningen har sin egen side (tændt 14/12) */
    /* 2.4 viser kontoudtoget som en liste pr. dag (farveHtml · rd-fdag), ikke som kolonner — der er ingen datorække at dele */
    if (innerWidth >= 900 && maalt < 6) fejl.push('fandt ingen datoceller at måle på computeren');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE KOKSTREG FEJL ' + innerWidth + ': ' + f); });
  console.log('SELE KOKSTREG ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + innerWidth + ' (' + maalt + ' datoceller målt)');
})();
