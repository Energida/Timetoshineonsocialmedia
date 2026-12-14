/* AKTESC — »HVAD LAVEDE DU HER?« (#aktPop) TAGER ESC OG KLIK-IGENNEM (Hans og Mette 14/12): 1) Esc, mens kortet står, lukker hverken kortet eller opgaven bagved (1440: lukkede opgaven);
   2) et dobbelttryk på »Tilføj«: det andet tryk, lige efter at kortet er lukket, når ikke frem til det bagved — fx »Værktøjskassen« i bundmenuen på telefonen, som smed kunden ud af opgaven;
   3) efter 400 ms virker tryk igen. Måles på kundens 2.3 med dagens kort og med de tre slukkede forslag, hvis de findes (AKT_FORSLAG). Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var aaben = function () { var lv = document.getElementById('lekVis'); return !!(lv && lv.classList.contains('on')); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { dagensKortLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }); m.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    var l = rdLek('synlig'); LEK_OEV = null; lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
    var d1 = rdPlus(rdIdag(), -2); rdRet(function (d) { d.dage = [d1]; d.p = []; }, false); try { KT_DAG_TLF = d1; } catch (e) {} ktTil(String(l.id), 3); await V(1200);
    var udg = [''].concat(typeof AKT_FORSLAG !== 'undefined' ? ['A', 'B', 'C'] : []);
    for (var ui = 0; ui < udg.length; ui++) { var u = udg[ui], nv = u ? 'forslag ' + u : 'dagens kort';
      try { if (typeof AKT_FORSLAG !== 'undefined') AKT_FORSLAG = u; } catch (e) {}
      if (!aaben()) { LEK_OEV = null; lekOevFortsaet(l.id); await V(600); try { lekOevForbi(); } catch (e) {} ktTil(String(l.id), 3); await V(900); }
      try { AKT_TAENDT = true; } catch (e) {} aktAabn(d1, 600); await V(400);
      /* 1) Esc */
      var ta = document.querySelector('#aktPop select, #aktPop button'); if (ta) ta.focus();
      (document.activeElement || document).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })); await V(300);
      tjek(!!document.getElementById('aktPop'), nv + ': Esc lukkede kortet (det lukker kun på × eller Tilføj)');
      tjek(aaben(), nv + ': Esc lukkede opgaven bag kortet');
      if (!aaben()) { LEK_OEV = null; lekOevFortsaet(l.id); await V(600); try { lekOevForbi(); } catch (e) {} ktTil(String(l.id), 3); await V(900); }
      if (!document.getElementById('aktPop')) { aktAabn(d1, 600); await V(300); }
      /* 2) dobbelttryk: Tilføj, og straks et tryk på det, der står bag kortet */
      aktKat('Arbejde'); await V(150); aktVaelg(0); await V(150);
      var kn = document.querySelector('#aktPop .akt-k.r'), r = kn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var vk = [].find.call(document.querySelectorAll('button, a, [onclick]'), function (e) { var q = e.getBoundingClientRect(); return /Værktøjskassen/.test(e.textContent || '') && q.width > 0 && !e.closest('#aktPop'); });
      var naaet = 0, lyt = function () { naaet++; }; document.addEventListener('click', lyt, false);
      window.__AKT_SKJOLD_PROEVE = true;   /* prøvens tryk er ikke »rigtige« (isTrusted): skjoldet tager dem som rigtige under målingen */
      kn.click();
      tjek(!document.getElementById('aktPop'), nv + ': Tilføj lukkede ikke kortet');
      var bag = document.elementFromPoint(x, y); if (bag) bag.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y }));
      if (vk) { var vq = vk.getBoundingClientRect(); if (x >= vq.left && x <= vq.right && y >= vq.top && y <= vq.bottom && vk !== bag && !vk.contains(bag)) vk.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); }   /* fingeren rammer samme punkt som Tilføj: Værktøjskassen tæller kun, hvis den ligger dér (skjold v2 lukker tryk andre steder igennem med vilje) */
      await V(250);
      tjek(naaet === 1, nv + ': andet tryk lige efter Tilføj nåede frem til siden bag kortet (' + (naaet - 1) + ' gange)' + (bag ? ' — »' + String(bag.className || bag.tagName).slice(0, 30) + '«' : ''));
      tjek(aaben(), nv + ': andet tryk smed kunden ud af opgaven' + (vk ? ' (»Værktøjskassen«)' : ''));
      /* 2b) et tryk uden for kortets plads går igennem med det samme */
      var udenfor = 0, lu = function () { udenfor++; }; document.addEventListener('click', lu, false); aktAabn(d1, 600); await V(200); var kq = document.querySelector('#aktPop .akt-pop').getBoundingClientRect(); document.querySelector('#aktPop .akt-x').click(); var ux = kq.left > 30 ? 10 : Math.min(innerWidth - 5, kq.right + 10), uy = kq.top > 30 ? 10 : kq.bottom + 10; (document.elementFromPoint(ux, uy) || document.body).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: ux, clientY: uy })); await V(50); document.removeEventListener('click', lu, false);
      tjek(udenfor === 2, nv + ': et tryk uden for kortets plads blev slugt lige efter, at kortet lukkede (' + udenfor + ')');
      /* 3) efter 400 ms virker tryk igen */
      await V(400); var foer = naaet; document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); await V(50);
      tjek(naaet === foer + 1, nv + ': tryk virker ikke igen 650 ms efter, at kortet er lukket');
      document.removeEventListener('click', lyt, false);
      if (!aaben()) { LEK_OEV = null; lekOevFortsaet(l.id); await V(600); try { lekOevForbi(); } catch (e) {} ktTil(String(l.id), 3); await V(900); }
    }
    try { aktLuk(); LEK_OEV = null; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { window.__AKT_SKJOLD_PROEVE = false; } catch (e) {}
  fejl.slice(0, 30).forEach(function (x) { console.log('SELE AKTESC FEJL ' + B + ': ' + x); });
  console.log('SELE AKTESC ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek (Esc og dobbelttryk i »Hvad lavede du her?«)'));
})();
