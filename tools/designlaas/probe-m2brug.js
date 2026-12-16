/* M2BRUG (Le Chef for Ida 16/12, nr. 15 fra brugertestene: »vejledningen i 2.3 har ingen blyant« · låsen »Alt kan rettes i Studio« 14/12): når Ida har GEMT en tekst i Studio
   (ret_<nøgle> på 2.3's redskab, som live: ret_ind og ret_brug), står hver tekst i Studio stadig i et felt med blyant — også brugsvejledningen ved skemaet. Feltet viser hendes gemte ord,
   og kunden ser de samme ord. Før 16/12 viste ktBrugHtml den gemte vejledning direkte i Studio og sprang mærket over, så blyanten forsvandt. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var glSb; try { glSb = sb; sb = null; } catch (e) {}
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return String(y.id).split('-')[0] === EB_MODUL; }); });
    mm.lektioner[0].titel = 'Det synlige forbrug'; mm.lektioner.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, B) + 'px;opacity:0;pointer-events:none'; document.body.appendChild(box);
    var mangler = function (rod) { var ud = [];
      var w = document.createTreeWalker(rod, NodeFilter.SHOW_TEXT, null), x;
      while ((x = w.nextNode())) { var t = ren(x.nodeValue); if (!t || !/[A-Za-zÆØÅæøå0-9]/.test(t)) continue; var p = x.parentElement; if (!p || !p.getClientRects().length) continue;
        var cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        if (p.closest('[contenteditable="true"], [data-felt], svg')) continue;
        /* KUNDENS DATA, ikke Idas tekst: tal (opgavens nummer, procenter), kalenderens klokkeslæt, ugedage og datoer, og aktiviteterne i kalenderens blokke fra eksempelkunden (kbuRdEksempel). 2.3's eksempeldag (.kok-flise-eks) er Idas tekst og skal have blyant (Le Chef for Ida 15/12) */
        if (/^[0-9\s.,:%–-]+$/.test(t) || p.closest('.kok-gut, .kok-dh, .afr-pct, .m2x-flt, .m2x-flu') || (p.closest('.kok-fl .kok-t') && !p.closest('.kok-flise-eks'))) continue;
        ud.push(t.slice(0, 50)); }
      return ud; };
    var l = rdLek('synlig'), it = rdItem('synlig'); tjek(!!(l && it), '2.3 blev ikke fundet');
    var VEJL = 'Prøvevejledning: Tryk på »Vælg dag«.\n\nAndet afsnit af vejledningen', IND = 'Prøvebeskrivelse af opgaven';
    var gl = { brug: it.ret_brug, ind: it.ret_ind }; it.ret_brug = VEJL; it.ret_ind = IND;
    var fandt = 0, sider = 0;
    KBU.lekId = l.id; KBU.oev = null;
    for (var w = 0; w < 10; w++) { KBU.wySide = w; try { kbuOpgTegn(); } catch (e) { fejl.push('Studio side ' + (w + 1) + ' kunne ikke tegnes (' + e.message + ')'); break; } if (KBU.wySide !== w) break; await V(40);
      var ks = document.querySelector('#kbuOpg .kw-kundeside'); if (!ks) continue; sider++;
      var m = mangler(ks); tjek(!m.length, '2.3 Studio side ' + (w + 1) + ' med Idas gemte tekster: uden blyant »' + m.slice(0, 5).join('« · »') + '«');
      [].forEach.call(ks.querySelectorAll('[contenteditable="true"]'), function (e) { if (/Prøvevejledning/.test(e.textContent)) { fandt++;
        tjek(/Andet afsnit af vejledningen/.test(e.textContent), 'vejledningens blyant viser ikke hele Idas gemte tekst (' + ren(e.textContent).slice(0, 60) + ')');
        tjek(!/Enter/.test(e.getAttribute('onkeydown') || ''), 'vejledningens felt tager ikke imod linjeskift (Enter)');
        var fe = e.getAttribute('data-felt') || ((e.closest('[data-felt]') || {}).getAttribute ? e.closest('[data-felt]').getAttribute('data-felt') : ''); tjek(fe === 'ret_brug', 'vejledningens blyant gemmer ikke som ret_brug (' + fe + ')'); } }); }
    tjek(sider >= 3, 'Studio viste kun ' + sider + ' sider i 2.3');
    tjek(fandt >= 1, 'brugsvejledningen ved skemaet har ingen blyant i Studio, når Ida har gemt sin tekst');
    var kh = ''; try { kh = ktBrugHtml(); } catch (e) { kh = ''; } var dv = document.createElement('div'); dv.innerHTML = kh;
    tjek(/Prøvevejledning/.test(dv.textContent) && dv.querySelectorAll('p').length === 2, 'kunden ser ikke Idas gemte vejledning i to afsnit (' + ren(dv.textContent).slice(0, 60) + ')');
    tjek(!/\u2058/.test(kh), 'kunden ser et Studio-mærke i vejledningen');
    if (gl.brug === undefined) delete it.ret_brug; else it.ret_brug = gl.brug; if (gl.ind === undefined) delete it.ret_ind; else it.ret_ind = gl.ind;
    box.remove();
  } catch (e) { fejl.push('proeven brød ned: ' + e.message); }
  try { sb = glSb; } catch (e) {}
  if (fejl.length) { console.log('SELE M2BRUG FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek)'); fejl.forEach(function (f) { console.log('SELE M2BRUG FEJL ' + B + ': ' + f); }); }
  else console.log('SELE M2BRUG OK ' + B + ' (' + n + ' tjek)');
})();
