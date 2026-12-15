/* OPGKNAPALLE (Ida 14/12 22.12 via Le Chef: »alle opgaver, de skal også have gem ændringer, og den sidste knap skal aldrig være videre til næste lektion, men markere opgave som færdig, så den registreres jo.«)
   ALLE opgaver i Modul 1 og 2, som kunden går dem igennem (forsiden, beskrivelsen og hver side til den sidste), på 390 og 1440:
   1) hver side, hvor kunden kan skrive eller vælge, har »Gem ændringer« i knaprækken; 2) sidste side har den røde »Marker opgave som færdig« (data-ov=done), aldrig »Videre til næste lektion«.
   Faldt på 3681 (sidste side »Videre til næste lektion«, ingen »Gem ændringer« uden for 2.3). Prøvedata, intet gemmes. */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, ant = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05; };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var kn = function () { return [].filter.call(document.querySelectorAll('.lk-oev-kn button'), syn); };
  var pl = function () { return document.getElementById('lekOevPlads') || document.getElementById('lekMain') || document.body; };
  var kanSvare = function (p) { return [].some.call(p.querySelectorAll('textarea, input[type=text], input:not([type]), .kok-kal:not(.kok-eks) .kok-dag, .kok-kal:not(.kok-eks) .kok-fl, .rd-vaelg button, .m2x-lst button, .m2x-akt, .k24-fl, .ova-dag, #ovelseDage button, select'), function (e) { return syn(e) && !e.closest('.kok-eks, .lk-oev-kn, .lk-opg-forside'); }); };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    var glSvar = JSON.stringify(KURSUS_SVAR || {}), glGjort = JSON.stringify(KURSUS_GJORT || {});
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    oevelserFlet();
    var alle = KURSUS_LEKTIONER.filter(function (x) { try { return lksHarOev(x); } catch (e) { return false; } });
    tjek(alle.length > 3, 'for få opgaver i forløbet (' + alle.length + ')');
    /* 2.3–2.8 med Idas opgavetyper (prøvefladens Modul 2 har almindelige spørgsmål): to rækker som i M2KT, og et kontoudtog med én dag og tre aktiviteter */
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === EB_MODUL; }); }), ll = mm ? mm.lektioner : [], glT = ll.map(function (x) { return x.titel; });
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var lekT = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var satT = function (t, o) { var lx = lekT(t); if (!lx) return; var ix = lx.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[lx.id] = KURSUS_SVAR[lx.id] || {}; KURSUS_SVAR[lx.id][ovNoegle(lx, ix)] = JSON.stringify(o); };
    var d1 = rdPlus(rdIdag(), -1), grupper = [['synlig', 'farve', 'aendre', 'usynlig'], ['synlig', 'usynlig', 'vedantager', 'kontrol']];
    var gaa = async function (l, nr) {
      try { LEK_OEV = null; OVELSE = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {}
      lekOevFortsaet(l.id); await V(900); ant++;
      var sidst = null;
      for (var s = 0; s < 16; s++) { var p = pl(), hvor = nr + ', side ' + (s + 1);
        var b = kn(), done = b.filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0];
        if (kanSvare(p)) tjek(b.some(function (x) { return ren(x.textContent) === 'Gem ændringer'; }), hvor + ': kunden kan skrive eller vælge, men »Gem ændringer« mangler i knaprækken (' + b.map(function (x) { return ren(x.textContent); }).join(' · ') + ')');
        if (done && /\((farve|synlig)\)/.test(nr)) tjek(b.some(function (x) { return ren(x.textContent) === 'Gem ændringer'; }), hvor + ': kunden vælger farver/aktiviteter her, men »Gem ændringer« mangler (' + b.map(function (x) { return ren(x.textContent); }).join(' · ') + ')');
        if (done) { sidst = done; break; }
        [].forEach.call(p.querySelectorAll('textarea'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvesvar'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var roed = b.filter(function (x) { return /\broed\b/.test(x.className); }).pop();
        if (!roed) { tjek(false, hvor + ': ingen rød knap at gå videre med'); break; }
        var foer = ren(p.innerText).slice(0, 400) + '|' + ren(roed.textContent); roed.click(); await V(800);
        if (ren(pl().innerText).slice(0, 400) + '|' + ((kn().filter(function (x) { return /\broed\b/.test(x.className); }).pop() || {}).textContent || '') === foer) { tjek(false, hvor + ': »' + ren(roed.textContent) + '« førte ikke videre'); break; } }
      tjek(!!sidst, nr + ': sidste side blev ikke nået (ingen knap med data-ov=done)');
      var skal = /\(usynlig\)/.test(nr) ? 'Videre til næste lektion' : 'Marker opgave som færdig';   /* 2.6: Ida 15/12 »her ved 2.6 skal knappen hedde videre til næste lektion« (spærre 26VIDERE) */
      if (sidst) tjek(ren(sidst.textContent) === skal, nr + ': sidste sides røde knap hedder »' + ren(sidst.textContent) + '« (skal være »' + skal + '«)'); };
    for (var g = 0; g < grupper.length && ll.length >= 4; g++) {
      grupper[g].forEach(function (t, k) { ll[k].titel = TT[t]; ll[k].video = ll[k].video || 'x'; KURSUS_SET[ll[k].id] = true; }); oevelserFlet(); KT_TRIN = {}; RD_SIDE = {};
      ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; }); try { var kl = ovelseKladdeHent(); ll.forEach(function (x) { delete kl[x.id]; }); localStorage.setItem('ovelse_kladde_' + (currentKode || 'X'), JSON.stringify(kl)); } catch (e) {}
      satT('synlig', { dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00', f: 'r' }, { id: 'a2', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00', f: 'y' }, { id: 'a3', d: d1, t: 'Gåtur', fra: 960, til: 1020, tid: '16.00–17.00', f: 'g' }] });
      for (var q = 0; q < grupper[g].length; q++) { var t0 = grupper[g][q]; if (g === 1 && (t0 === 'synlig' || t0 === 'usynlig')) continue; var lq = lekT(t0); tjek(!!lq, t0 + ' findes ikke på prøvefladen'); if (lq) await gaa(lq, TT[t0] + ' (' + t0 + ')'); } }
    ll.forEach(function (x, k) { x.titel = glT[k]; }); oevelserFlet();
    alle = KURSUS_LEKTIONER.filter(function (x) { try { return lksHarOev(x) && !(x.ovelse || []).some(function (q) { return q && TT[q.type]; }); } catch (e) { return false; } });
    for (var i = 0; i < alle.length; i++) { var l = alle[i], nr = 'opgave i lektion ' + lekVisNr(l.id);
      try { LEK_OEV = null; OVELSE = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {}
      lekOevFortsaet(l.id); await V(900); ant++;
      var sidst = null, forrige = '';
      for (var s = 0; s < 16; s++) { var p = pl(), hvor = nr + ', side ' + (s + 1);
        var b = kn(), done = b.filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0];
        if (kanSvare(p)) tjek(b.some(function (x) { return ren(x.textContent) === 'Gem ændringer'; }), hvor + ': kunden kan skrive eller vælge, men »Gem ændringer« mangler i knaprækken (' + b.map(function (x) { return ren(x.textContent); }).join(' · ') + ')');
        if (done) { sidst = done; break; }
        [].forEach.call(p.querySelectorAll('textarea'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvesvar'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var roed = b.filter(function (x) { return /\broed\b/.test(x.className); }).pop();
        if (!roed) { tjek(false, hvor + ': ingen rød knap at gå videre med'); break; }
        var foer = ren(p.innerText).slice(0, 400) + '|' + ren(roed.textContent); roed.click(); await V(800);
        if (ren(pl().innerText).slice(0, 400) + '|' + ((kn().filter(function (x) { return /\broed\b/.test(x.className); }).pop() || {}).textContent || '') === foer) { tjek(false, hvor + ': »' + ren(roed.textContent) + '« førte ikke videre'); break; } }
      tjek(!!sidst, nr + ': sidste side blev ikke nået (ingen knap med data-ov=done)');
      if (sidst) tjek(ren(sidst.textContent) === 'Marker opgave som færdig', nr + ': sidste sides røde knap hedder »' + ren(sidst.textContent) + '« (skal være »Marker opgave som færdig«)'); }
    KURSUS_SVAR = JSON.parse(glSvar); KURSUS_GJORT = JSON.parse(glGjort); try { LEK_OEV = null; OVELSE = null; } catch (e) {}
  } catch (e) { fejl.push('prøven gik ned: ' + (e && e.message)); }
  fejl.slice(0, 40).forEach(function (x) { console.log('SELE OPGKNAPALLE FEJL ' + innerWidth + ': ' + x); });
  console.log('SELE OPGKNAPALLE ' + (fejl.length ? 'FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'OK ' + innerWidth + ': ' + ant + ' opgaver, ' + n + ' tjek'));
})();
