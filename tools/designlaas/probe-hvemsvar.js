/* HVEMSVAR (Ida 15/12 via Le Chef, 2.5 »Vælg én af dine røde aktiviteter og undersøg …«: »når det er en reflektionsøvelse skal hvem kan se dit svar ikke være der - for der er ikke noget svar«):
   A · kunden: HVER side i HVER opgave i alle moduler — »Hvem kan se dit svar« ses, hvis og kun hvis kunden kan skrive eller lave noget, der gemmes, på siden (skrivefelt, 2.3's kalender, 2.4's farver)
   B · 2.5's første side (teksten over kontoudtoget) har intet mærke; 2.5's skrivesider har det
   C · Studio: samme regel på hver side i Modul 2's opgaver. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, stN = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (x) { if (!x) return false; var r = x.getBoundingClientRect(), c = getComputedStyle(x); return r.height > 0 && r.width > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var SVAR = 'textarea, input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), select, .kok-tilfoej, .kok-dag[onclick*="ktKlikDag("], [onclick*="k24Aabn("]';
  var maal = function (rod, hvor) { var hv = [].some.call(rod.querySelectorAll('.lsi-hvem, .lsi-hvem-spm'), syn), sv = [].some.call(rod.querySelectorAll(SVAR), syn);
    tjek(hv === sv, hvor + (sv ? ': kunden kan svare, men »Hvem kan se dit svar« mangler' : ': intet svar på siden, men »Hvem kan se dit svar« står der')); return { hv: hv, sv: sv, hvad: [].filter.call(rod.querySelectorAll(SVAR), syn).map(function (x) { return x.tagName + '.' + String(x.className).split(' ')[0]; }).slice(0, 4).join(',') }; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('.lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === EB_MODUL; }); });
    ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Hvad gør du med dit overblik?', 'Det usynlige forbrug og Tanketurneringen'].forEach(function (t, i) { if (mm.lektioner[i]) mm.lektioner[i].titel = t; });
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); }); oevelserFlet();
    var lekT = function (t) { return KURSUS_LEKTIONER.find(function (x) { return (x.ovelse || []).some(function (q) { return q && q.type === t; }); }); };
    var d1 = rdPlus(rdIdag(), -1), ls = lekT('synlig'), i1 = ls.ovelse.findIndex(function (q) { return q && q.type === 'synlig'; });
    KURSUS_SVAR[ls.id] = {}; KURSUS_SVAR[ls.id][ovNoegle(ls, i1)] = JSON.stringify({ dage: [d1], p: [{ id: 'a1', d: d1, t: 'Bogføring', fra: 540, til: 600, tid: '', f: 'r' }, { id: 'a2', d: d1, t: 'Gik en tur', fra: 660, til: 720, tid: '', f: 'g' }] });
    var ll = KURSUS_LEKTIONER.filter(function (x) { try { return lksHarOev(x) && !mgErGentagelig(x.id); } catch (e) { return false; } }), ae = lekT('aendre'), aeSider = [];
    for (var li = 0; li < ll.length; li++) { var l = ll[li]; try { delete KURSUS_GJORT[l.id]; } catch (e) {}
      visLektion(l.id); await V(600); LEK_OEV = null; OVELSE = null; RD_SIDE = {}; lekOevFortsaet(l.id); await V(800);
      for (var s = 0; s < 9; s++) { var pl = document.getElementById('lekOevPlads'); if (!pl) break;
        var r = maal(pl, 'kunden ' + lekVisNr(l.id) + ' side ' + (s + 1)); if (ae && l.id === ae.id) aeSider.push(r);
        [].forEach.call(pl.querySelectorAll('textarea'), function (t) { if (!t.value) { t.value = 'Prøve'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var vb = [].find.call(document.querySelectorAll('.lk-oev-kn button.roed, .lk-oev-kn .lk-pil.roed'), function (x) { return x.getAttribute('data-ov') !== 'done' && x.getBoundingClientRect().height > 0; }); if (!vb) break; vb.click(); await V(700); } }
    tjek(aeSider.length >= 2, '2.5: siderne blev ikke fundet (' + aeSider.length + ')');
    tjek(aeSider[0] && !aeSider[0].hv && !aeSider[0].sv, '2.5 side 1 (teksten over kontoudtoget): »Hvem kan se dit svar« står der, eller siden har et svarfelt (' + JSON.stringify(aeSider[0]) + ')');
    tjek(aeSider.slice(1).some(function (x) { return x.hv && x.sv; }), '2.5: skrivesiderne har ikke »Hvem kan se dit svar«');
    /* C · Studio */
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:absolute;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px'; document.body.appendChild(box);
    try { ['synlig', 'farve', 'aendre', 'usynlig', 'vedantager', 'kontrol'].forEach(function () {}); var typer = ['synlig', 'farve', 'aendre', 'usynlig', 'vedantager', 'kontrol'];
      for (var ti = 0; ti < typer.length; ti++) { var lt = lekT(typer[ti]); if (!lt) continue;
        for (var w = 0; w < 9; w++) { KBU.lekId = lt.id; KBU.oev = null; KBU.wySide = w; try { kbuOpgTegn(); } catch (e) { break; } await V(250); if (KBU.wySide !== w) break; var ks = document.querySelector('#kbuOpg .kw-kundeside'); if (!ks) continue;
          maal(ks, 'Studio ' + lekVisNr(lt.id) + ' side ' + (w + 1)); stN++; } } } finally { box.remove(); }
    tjek(stN >= 10, 'Studio: kun ' + stN + ' sider blev målt');
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE HVEMSVAR FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 12).map(function (f) { return 'SELE HVEMSVAR FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE HVEMSVAR OK ' + B + ' (' + n + ' tjek, ' + stN + ' Studio-sider)');
})();
