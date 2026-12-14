/* OPGKNAP — KNAPRÆKKEN FLUGTER MED FLISEN, FAST AFSTAND, MENUENS SKRIFT, INGEN SCROLL I EN OPGAVE (Ida 14/12 via Le Chef: »knapperne står stadig udenfor kassen og afstanden er ikke ok.
   lav teksten i opgavebeskrivelserne samme størrelse som teksten i menuen. Man må aldrig skulle scrolle i en opgavebeskrivelse«).
   På hver opgaveside — forsiden, beskrivelsen og for 2.3 også eksemplet og kontoudtoget — hos kunden og i Studio, på 390 og 1440:
   1) knaprækken (.lk9-under) har samme venstre og højre kant som flisen lige over den (±1 px), 2) afstanden fra flisens bund til knaprækken er afstandslåsens 16 px på computeren og 12 på telefonen (±1),
   3) beskrivelsens brødtekst har lektionsmenuens skriftstørrelse og linjehøjde (.lks-ln, målt hos kunden), 4) flisen og intet i den scroller (scrollHeight ≤ clientHeight, ingen max-height).
   Faldt på 3671 (eksemplet 1440: flisen 600–1360, knaprækken 600–1408, 44 px imellem; telefonen 28 px; Studio på telefonen 16 px; beskrivelsen 13,5–17 px mod menuens 14), består med rettelsen. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, AFST = innerWidth < 900 ? 12 : 16;   /* afstandslåsen 14/12: 16 px på computeren, 12 på telefonen */
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05; };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var DASH = document.body.classList.contains('dash-mode') || /vis=dash/.test(String(top.location.search || ''));
  var MENU = { fs: 14, lh: 19.6 };   /* Studio har ingen lektionsmenu: hos kunden måles menuens .lks-ln, og den skal være dette (14/19,6 på 3671) */
  var flise = function (rod, kn) { var k = kn.getBoundingClientRect(), bedst = null;
    [].forEach.call(rod.querySelectorAll('*'), function (e) { if (!syn(e) || e === kn || e.contains(kn) || kn.contains(e)) return; var c = getComputedStyle(e), r = e.getBoundingClientRect();
      if (r.width < 150 || r.height < 60 || /rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || parseFloat(c.borderTopLeftRadius) < 8) return;
      if (r.bottom > k.top + 1 || r.bottom < k.top - 80 || r.right < k.left || r.left > k.right) return;
      if (!bedst || r.width > bedst.getBoundingClientRect().width + 0.5) bedst = e; }); return bedst; };
  var maal = function (rod, hvor, beskr) {
    var kn = [].filter.call(rod.querySelectorAll('.lk9-under'), syn)[0]; tjek(!!kn, hvor + ': ingen knaprække'); if (!kn) return;
    if (innerWidth < 768) {   /* Ida 14/12: »knapper på mobilen skal også altid være de brede og stå over hinanden« — fuld bredde, én pr. linje; rød øverst · Gem ændringer · Jeg gør det senere · Forrige nederst */
      var kb = [].filter.call(kn.children, syn), kr = kn.getBoundingClientRect();
      kb.forEach(function (b) { var r = b.getBoundingClientRect(); tjek(Math.abs(r.left - kr.left) <= 1 && Math.abs(r.right - kr.right) <= 1, hvor + ': »' + ren(b.textContent) + '« er ' + Math.round(r.width) + ' bred, knaprækken ' + Math.round(kr.width) + ' (telefonen: fuld bredde)'); });
      kb.forEach(function (b, i) { kb.forEach(function (c, j) { if (j > i && Math.abs(b.getBoundingClientRect().top - c.getBoundingClientRect().top) < 4) tjek(false, hvor + ': »' + ren(b.textContent) + '« og »' + ren(c.textContent) + '« står på samme linje (telefonen: over hinanden)'); }); });
      var rk = function (b) { return /roed/.test(b.className) ? 0 : /kt-gem/.test(b.className) ? 1 : b.getAttribute('data-ov') === 'senere' ? 2 : /lsi-forrige/.test(b.className) ? 9 : 5; }, sort = kb.slice().sort(function (x, y) { return x.getBoundingClientRect().top - y.getBoundingClientRect().top; });
      for (var q = 1; q < sort.length; q++) tjek(rk(sort[q - 1]) <= rk(sort[q]), hvor + ': rækkefølgen er ' + sort.map(function (b) { return ren(b.textContent); }).join(' / ') + ' (rød øverst, »Forrige« nederst)'); }
    var f = flise(rod, kn); tjek(!!f, hvor + ': ingen flise over knaprækken'); if (!f) return;
    var fr = f.getBoundingClientRect(), k = kn.getBoundingClientRect();
    tjek(Math.abs(fr.left - k.left) <= 1 && Math.abs(fr.right - k.right) <= 1, hvor + ': knaprækken ' + Math.round(k.left) + '–' + Math.round(k.right) + ' flugter ikke med flisen ' + Math.round(fr.left) + '–' + Math.round(fr.right));
    tjek(Math.abs(k.top - fr.bottom - AFST) <= 1, hvor + ': afstanden fra flisen til knaprækken er ' + Math.round(k.top - fr.bottom) + ' px (skal ' + AFST + ')');
    var cf = getComputedStyle(f); tjek(f.scrollHeight <= f.clientHeight + 1 || cf.overflowY === 'visible', hvor + ': flisen scroller (' + f.scrollHeight + '/' + f.clientHeight + ')');
    if (beskr) { tjek(cf.maxHeight === 'none', hvor + ': flisen har max-height ' + cf.maxHeight); tjek(!/auto|scroll/.test(cf.overflowY), hvor + ': flisen har overflow ' + cf.overflowY); }
    [].forEach.call(f.querySelectorAll('*'), function (e) { if (!syn(e)) return; var c = getComputedStyle(e); if (/auto|scroll|hidden|clip/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 40 && ren(e.innerText).length > 40) tjek(false, hvor + ': »' + ren(e.innerText).slice(0, 30) + '« scroller inde i flisen (' + e.scrollHeight + '/' + e.clientHeight + ')'); });
    if (beskr) { var bl = [].filter.call(f.querySelectorAll('*'), function (e) { if (!syn(e) || e.closest('.lsi-t, .lsi-e-rk, .lsi-hvem, .lsi-hvem-spm, button, .lk-oev-kn, .kok-eks-baand')) return false; var tx = [].map.call(e.childNodes, function (x) { return x.nodeType === 3 ? x.textContent : ''; }).join(''); return ren(tx).length > 30; });
      bl.forEach(function (e) { var c = getComputedStyle(e), fs = parseFloat(c.fontSize), lh = parseFloat(c.lineHeight); tjek(Math.abs(fs - MENU.fs) < 0.3 && Math.abs((isNaN(lh) ? fs * 1.2 : lh) - MENU.lh) < 0.3, hvor + ': brødteksten »' + ren(e.innerText).slice(0, 26) + '« er ' + c.fontSize + '/' + c.lineHeight + ' (menuen ' + MENU.fs + 'px/' + MENU.lh + 'px)'); }); } };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var mm0 = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === EB_MODUL; }); }); if (mm0) mm0.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet();
    var ks = rdLek('synlig'); tjek(!!ks, 'kontoudtogets lektion (2.3) findes ikke');
    if (!DASH) {
      var alle = KURSUS_LEKTIONER.filter(function (x) { try { return lksHarOev(x); } catch (e) { return false; } });
      tjek(alle.length > 0, 'ingen lektion med en opgave');
      for (var i = 0; i < alle.length; i++) { var l = alle[i], hvor = 'kunden, lektion ' + lekVisNr(l.id);
        try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l.id); await V(700); var rod = document.getElementById('lekMain') || document.body;
        if (i === 0) { var ln = [].filter.call(document.querySelectorAll('.lks-ln'), syn)[0]; tjek(!!ln, 'lektionsmenuen (.lks-ln) blev ikke fundet'); if (ln) { var cl = getComputedStyle(ln); tjek(Math.abs(parseFloat(cl.fontSize) - MENU.fs) < 0.3 && Math.abs(parseFloat(cl.lineHeight) - MENU.lh) < 0.3, 'menuens tekst er ' + cl.fontSize + '/' + cl.lineHeight + ' (prøven forventer ' + MENU.fs + '/' + MENU.lh + ')'); } }
        maal(rod, hvor + ', forsiden', false);
        var vb = [].filter.call(document.querySelectorAll('.lk-oev-kn .lk-pil.roed'), syn).pop(); if (vb && document.querySelector('.lk-opg-forside')) { vb.click(); await V(700); maal(rod, hvor + ', beskrivelsen', true); }
        if (ks && String(l.id) === String(ks.id)) { for (var t = 2; t <= 3; t++) { if (t === 3) { try { rdRet(function (d) { if (!ktDage(d).length) d.dage = [rdPlus(rdIdag(), -1)]; }, false); } catch (e) {} }   /* kontoudtoget måles med én dag: uden dage er der ingen flise (Ida 14/12: »denne knap skal heller ikke være i en flise?«; KTFLISE måler den tomme start) */ try { ktTil(String(l.id), t); } catch (e) {} await V(900); maal(rod, hvor + (t === 2 ? ', eksemplet' : ', kontoudtoget'), false); } } }
    } else if (ks) {
      var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:absolute;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px'; document.body.appendChild(box);
      try { KBU.lekId = ks.id; KBU.oev = null;
        for (var s = 0; s < 4; s++) { KBU.wySide = s; kbuOpgTegn(); await V(500); var el = document.getElementById('kbuOpg'); maal(el, 'Studio 2.3, side ' + (s + 1), s === 1); }
      } finally { box.remove(); }
    }
    try { LEK_OEV = null; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.slice(0, 40).forEach(function (x) { console.log('SELE OPGKNAP FEJL ' + B + ': ' + x); });
  console.log('SELE OPGKNAP ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek (' + (DASH ? 'Studio' : 'kunden') + ')'));
})();
