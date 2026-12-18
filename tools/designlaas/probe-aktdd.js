/* AKTDD — AKTIVITETSLISTEN I 2.3 (Ida 15/12: »opret ny aktivitet skal markes tydeligere send mig 3 designforslag af den dropdown - gerne i pinteresstil«; hun valgte forslag C: »denne«).
   Med Idas aktiviteter i Driftsudgifter (6 + »Opret ny aktivitet« = 7 rækker): ingen rulleliste (select) til aktiviteten; aktiviteterne står i én samlet liste som »Vælg kategori« (AKTLISTE, Ida 17/12 — vælter forslag C's enkelte fliser; POPSLOER måler listens række mod kategorilisten),
   kun manualens farver, intet uden for kortet; »Opret ny aktivitet« er en bred hvid knap med rød kant og plus, fast under listen og synlig uden at rulle;
   et tryk vælger aktiviteten og lukker listen, feltet åbner den igen med den valgte markeret (aldrig rødt), og »Opret ny aktivitet« åbner »Navn på aktiviteten«. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var MANUAL = ["rgb(252, 36, 4)", "rgb(244, 247, 250)", "rgb(201, 219, 231)", "rgb(248, 248, 248)", "rgb(222, 222, 222)", "rgb(104, 104, 104)", "rgb(255, 255, 255)", "rgb(26, 26, 26)"];
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.kursusGem = async function () { return true; };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }); m.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    var l = rdLek('synlig'); LEK_OEV = null; lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
    var d1 = rdPlus(rdIdag(), -2); rdRet(function (d) { d.dage = [d1]; d.p = []; }, false); try { KT_DAG_TLF = d1; } catch (e) {} ktTil(String(l.id), (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2 ? 4 : 3)); await V(1200);
    AKT_TAENDT = true; try { turLuk(); } catch (e) {}
    var KAT = aktKat7() ? 'Praktiske opgaver' : 'Driftsudgifter', idas = (aktFaelles().find(function (k) { return k.navn === KAT; }) || {}).akt || [];   /* AKTKAT7 tændt (Idas klik 15/12): Driftsudgifter hedder »Praktiske opgaver«; listen er den, kunden ser */
    var synlig = function (e) { return e && e.getBoundingClientRect().height > 0.5; };
    var linjer = function (e) { var r = document.createRange(); r.selectNodeContents(e); return r.getClientRects().length; };
    aktAabn(d1, 600); await V(300); aktKat(KAT); await V(400);
    var kort = document.querySelector('#aktPop .akt-pop'), kq = kort.getBoundingClientRect(), liste = document.querySelector('#aktPop .akd');
    tjek(!!liste, 'listen folder sig ikke ud, når kategorien er valgt');
    tjek(!document.querySelector('#aktPop .akt-dd-2 select'), 'aktiviteten vælges stadig i en rulleliste');
    if (liste) {
      var fl = [].filter.call(liste.querySelectorAll('.akd-fl'), synlig), navne = fl.map(function (e) { return e.textContent.trim(); });
      tjek(navne.join('|') === idas.join('|'), 'aktiviteterne er ikke Idas i rækkefølge (' + navne.join(' · ') + ')');
      var ny = liste.querySelector('.akd-nyk'); tjek(!!ny && ny.textContent.trim() === 'Opret ny aktivitet', '»Opret ny aktivitet« mangler');
      tjek(liste.querySelectorAll('.akd-nyk').length === 1 && !liste.querySelector('.akd-ny'), '»Opret ny aktivitet« står mere end ét sted');
      tjek(fl.length + (ny ? 1 : 0) >= 7, 'færre end 7 rækker');
      var alle = fl.concat(ny ? [ny] : []);
      alle.forEach(function (e) { var c = getComputedStyle(e), q = e.getBoundingClientRect(), t = e.textContent.trim();
        if (e === ny) tjek(['Top', 'Right', 'Bottom', 'Left'].every(function (k) { return Math.abs(parseFloat(c['border' + k + 'Width']) - 1) < 0.01; }), '»' + t + '« har ikke en ramme på 1 px hele vejen rundt');
        if (e !== ny) { tjek(parseFloat(c.borderTopWidth) === 0 && parseFloat(c.borderLeftWidth) === 0 && c.boxShadow === 'none', '»' + t + '« står som en flise med egen ramme eller skygge (AKTLISTE 17/12: én samlet liste som »Vælg kategori«)'); }
        tjek(q.height >= 44, '»' + t + '« er lavere end 44 px');
        tjek(q.left >= kq.left - 0.5 && q.right <= kq.right + 0.5, '»' + t + '« går ud over kortet');
        tjek(e.scrollWidth <= e.clientWidth + 1, '»' + t + '« er for bred til sin flise');
        tjek(linjer(e.querySelector('span:last-child') || e) <= 2, '»' + t + '« står på mere end to linjer');
        tjek(c.fontWeight !== '700' && c.fontWeight !== '600', '»' + t + '« står med fed Poppins');
        [e].concat([].slice.call(e.querySelectorAll('*'))).forEach(function (x) { var s = getComputedStyle(x); ['color', 'backgroundColor', 'borderTopColor'].forEach(function (k) { var v = s[k]; if (!v || /rgba\(0, 0, 0, 0\)|transparent/.test(v) || (k === 'borderTopColor' && parseFloat(s.borderTopWidth) === 0)) return; tjek(MANUAL.indexOf(v) > -1, '»' + t + '« har en farve uden for manualen: ' + k + ' ' + v); }); });
      });
      var rulR = liste.querySelector('.akd-rul'), klip = function (e) { var q = e.getBoundingClientRect(), r = { top: q.top, bottom: q.bottom, left: q.left, right: q.right }; if (rulR && rulR.contains(e)) { var rr = rulR.getBoundingClientRect(); r.top = Math.max(r.top, rr.top); r.bottom = Math.min(r.bottom, rr.bottom); } return r; };
      for (var i = 0; i < alle.length; i++) for (var j = i + 1; j < alle.length; j++) { var a = klip(alle[i]), b = klip(alle[j]); if (a.bottom <= a.top || b.bottom <= b.top) continue; var lod = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top), vand = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        if (lod > 0 && vand > 0) tjek(false, '»' + alle[i].textContent.trim() + '« og »' + alle[j].textContent.trim() + '« overlapper');
        else if (vand > 0 && (alle[i] === ny || alle[j] === ny)) tjek(Math.min(Math.abs(b.top - a.bottom), Math.abs(a.top - b.bottom)) >= 7.5, 'under 8 px luft mellem »' + alle[i].textContent.trim() + '« og »' + alle[j].textContent.trim() + '«'); }
      if (ny) { kort.scrollTop = 0; var nq = ny.getBoundingClientRect(), kq2 = kort.getBoundingClientRect(), nc = getComputedStyle(ny);
        tjek(nq.top >= kq2.top - 0.5 && nq.bottom <= kq2.bottom + 0.5 && nq.bottom <= innerHeight + 0.5 && nq.top >= 0, '»Opret ny aktivitet« kan ikke ses uden at rulle');
        tjek(liste.lastElementChild === ny, '»Opret ny aktivitet« står ikke nederst under listen');
        tjek(nc.backgroundColor === 'rgb(255, 255, 255)' && nc.borderTopColor === 'rgb(252, 36, 4)' && nc.color === 'rgb(252, 36, 4)', '»Opret ny aktivitet« er ikke en hvid knap med rød kant og rød tekst');
        tjek(!!ny.querySelector('svg'), '»Opret ny aktivitet« har intet plus');
        tjek(Math.abs(nq.width - liste.getBoundingClientRect().width) <= 1, '»Opret ny aktivitet« er ikke fuld bredde');
        tjek(!rulR || nq.top - rulR.getBoundingClientRect().bottom >= 8, 'ingen luft over »Opret ny aktivitet«'); }
      fl[1].click(); await V(250);
      tjek(AKT.valgt === idas[1] && !document.querySelector('#aktPop .akd'), 'et tryk på en aktivitet vælger den ikke og lukker ikke listen');
      tjek(((document.querySelector('#aktPop .akd-felt') || {}).textContent || '').trim() === idas[1], 'feltet viser ikke den valgte aktivitet');
      document.querySelector('#aktPop .akd-felt').click(); await V(250);
      tjek(!!document.querySelector('#aktPop .akd'), 'feltet åbner ikke listen igen');
      var vf = [].find.call(document.querySelectorAll('#aktPop .akd-fl.valgt'), synlig); tjek(!!vf && vf.textContent.trim() === idas[1], 'den valgte aktivitet er ikke markeret i listen');
      if (vf) tjek(getComputedStyle(vf).borderTopColor !== 'rgb(252, 36, 4)', 'den valgte har rød ramme (intet rødt om det valgte, 14/12)');
      document.querySelector('#aktPop .akd-nyk').click(); await V(250);
      tjek(AKT.ny && !!document.getElementById('aktFelt') && /Navn på aktiviteten/.test(document.querySelector('#aktPop').innerText), '»Opret ny aktivitet« åbner ikke »Navn på aktiviteten«');
    }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { try { aktLuk(); } catch (e) {} }
  tjek(typeof AKT_DD === 'undefined', 'kontakten AKT_DD findes stadig — C er appens liste (Ida 15/12)');
  fejl.slice(0, 40).forEach(function (x) { console.log('SELE AKTDD FEJL ' + B + ': ' + x); });
  console.log('SELE AKTDD ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek (aktivitetslisten, forslag C)'));
})();
