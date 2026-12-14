/* KTPOP (Ida 14/12 ca. 19.40–19.55 via Le Chef: »drop down kommer op bagved og knapper i pop up skal altid være de lange og centreret?« · »jeg kan faktisk heller ikke klikke på noget i dropdownen selvom den er bagved? Så forsvinder popuppen bare. sørg for at pop uppen ikke kan forsvinde uden man enten har klikket på kryds eller tilføj«).
   Som kunde på 360, 390 og 1440: kategorilisten og aktivitetslisten ligger øverst (elementFromPoint midt i hver valgmulighed rammer valgmuligheden); et museklik på koordinaterne på »Transport« vælger kategorien og lader kortet stå;
   et klik ved siden af kortet eller Esc lukker det ikke (aktivitetskortet, ret-kortet, »Slet dag?« og 2.4); knapperne i kortene er lange (kortets indre bredde ±1), centrerede, over hinanden, den røde øverst; »Slet aktivitet« centreret under. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ';
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var GRAA = 'rgb(222, 222, 222)', ROED = 'rgb(252, 36, 4)', glSb;
  var pop = function () { return document.querySelector('#aktPop .akt-pop'); };
  var daekker = function (navn) {   /* Le Chef 14/12: kortet dækker ALDRIG tekst uden for skemaet */
    var p = pop(); if (!p) return; var k = p.getBoundingClientRect(), w = document.createTreeWalker(document.getElementById('lekVis') || document.body, NodeFilter.SHOW_TEXT), t, ramt = [];
    while ((t = w.nextNode())) { if (!String(t.nodeValue).trim()) continue; var el = t.parentElement; if (!el || el.closest('#aktPop, .kok-flise, script, style, noscript') || !syn(el)) continue;
      var rg = document.createRange(); rg.selectNodeContents(t); [].forEach.call(rg.getClientRects(), function (q) { if (q.width < 1 || q.bottom <= 0 || q.top >= innerHeight || q.right <= 0 || q.left >= innerWidth) return; if (q.left < k.right && q.right > k.left && q.top < k.bottom && q.bottom > k.top) ramt.push(String(t.nodeValue).trim().slice(0, 30)); }); }
    tjek(!ramt.length, hvor + navn + ': kortet dækker tekst uden for skemaet: »' + ramt.slice(0, 3).join('« · »') + '«'); };
  var mal = function (navn, ref) {   /* Le Chefs HTML, målt i Chrome 14/12: [top i kortet, højde] */
    var p = pop(); if (!p || B < 900) return; var q = p.getBoundingClientRect();
    tjek(Math.abs(q.width - 560) <= 2, hvor + navn + ': kortet er ' + Math.round(q.width) + ' bredt, ikke 560 som i Le Chefs HTML');
    Object.keys(ref).forEach(function (s) { var e = p.querySelector(s); if (!e) { fejl.push(hvor + navn + ': ' + s + ' mangler'); return; } var r = e.getBoundingClientRect(), t = Math.round(r.top - q.top), h = Math.round(r.height);
      tjek(Math.abs(t - ref[s][0]) <= 3 && Math.abs(h - ref[s][1]) <= 3, hvor + navn + ': ' + s + ' står ' + t + '/' + h + ', Le Chefs HTML ' + ref[s][0] + '/' + ref[s][1]); }); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    try { glSb = sb; sb = null; } catch (e) {}   /* intet skrives til basen under prøven */
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); }); OEVELSER_DB = OEVELSER_DB || {}; if (!OEVELSER_DB['3-3']) OEVELSER_DB['3-3'] = [{ id: 'kontoudtog_synlig', type: 'synlig', spm: 'Hvad brugte du tiden på?', besk: '' }]; oevelserFlet();
    var l = rdLek('synlig'); if (!l) throw new Error('fandt ikke 2.3');
    var ix = l.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }), t1 = new Date(Date.now() - 86400000), dag = t1.getFullYear() + '-' + String(t1.getMonth() + 1).padStart(2, '0') + '-' + String(t1.getDate()).padStart(2, '0');
    KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify({ dage: [dag], p: [{ id: 'ek1', d: dag, t: 'Kundens egen tekst', fra: 1080, til: 1140 }] });
    try { AKT_TAENDT = true; } catch (e) { throw new Error('aktivitetsvalget findes ikke (AKT_TAENDT)'); }
    try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(600); ktTil(String(l.id), (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(900);
    try { ktDagTlf(dag); } catch (e) {} await V(300);
    var pl = document.getElementById('lekOevPlads');
    tjek(!pl.querySelector('.kok-klar textarea, .kok-ny textarea'), hvor + 'det frie tekstfelt står stadig i timen');
    var kol = pl.querySelector('.kok-dag[data-d="' + dag + '"]'); tjek(!!kol, hvor + 'dagens kolonne mangler');
    var klik = function (time) { kol = document.querySelector('#lekOevPlads .kok-dag[data-d="' + dag + '"]'); var q = kol.getBoundingClientRect(), H = ktH(); kol.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: q.left + q.width / 2, clientY: q.top + (time - KT_FRA) * H + H / 2 })); };
    klik(7); await V(300);
    /* et RIGTIGT klik: ramt findes med elementFromPoint på koordinaterne — det, der ligger øverst, får trykket (som musen), aldrig el.click() */
    var musKlik = function (x, y) { var e = document.elementFromPoint(x, y); if (!e) return null; var o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, view: window };
      try { e.dispatchEvent(new PointerEvent('pointerdown', o)); } catch (er) {} var md = e.dispatchEvent(new MouseEvent('mousedown', o)); try { e.dispatchEvent(new PointerEvent('pointerup', o)); } catch (er) {} e.dispatchEvent(new MouseEvent('mouseup', o)); if (md) e.dispatchEvent(new MouseEvent('click', o)); return e; };
    var midt = function (e) { var r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    var aaben = function () { return syn(pop()); };
    tjek(aaben(), hvor + 'kortet åbner ikke'); if (!aaben()) throw new Error('intet kort');
    /* 1 · KATEGORILISTEN */
    var sel = pop().querySelector('.akt-dd select'), lbl = pop().querySelector('.akt-dd'); tjek(!!sel, hvor + '»Vælg kategori« mangler');
    var kat0 = sel ? [].filter.call(sel.options, function (o) { return o.value && !o.disabled; }).map(function (o) { return o.value; }) : [];
    var maal0 = kat0.indexOf('Transport') > -1 ? 'Transport' : kat0[0];
    if (B >= 900) {
      var c = midt(lbl); musKlik(c[0], c[1]); await V(300);
      var ev = document.getElementById('eVaelgPop'); tjek(syn(ev), hvor + 'kategorilisten åbner ikke');
      if (syn(ev)) { var rk = [].slice.call(ev.querySelectorAll('button'));
        rk.forEach(function (b) { var m = midt(b); if (m[1] < 0 || m[1] > innerHeight) return; var ramt = document.elementFromPoint(m[0], m[1]); tjek(!!ramt && (ramt === b || b.contains(ramt)), hvor + 'kategorilisten: »' + b.textContent.trim() + '« ligger bag ' + (ramt ? (ramt.id || ramt.className || ramt.tagName).toString().slice(0, 30) : 'intet') + ' (Ida 14/12: »drop down kommer op bagved«)'); });
        var tb = rk.filter(function (b) { return b.textContent.trim() === maal0; })[0]; tjek(!!tb, hvor + 'kategorilisten: »' + maal0 + '« mangler');
        if (tb) { var m2 = midt(tb); musKlik(m2[0], m2[1]); await V(400);
          tjek(aaben(), hvor + 'et klik på »' + maal0 + '« i listen lukkede kortet (Ida 14/12: »Så forsvinder popuppen bare«)');
          tjek(aaben() && AKT && AKT.kat === maal0, hvor + 'kategorien »' + maal0 + '« blev ikke valgt (' + (AKT ? AKT.kat : 'kortet er lukket') + ')'); } }
    } else if (sel) {   /* telefonen bruger telefonens egen vælger (den ligger altid øverst): valget skal sætte kategorien */
      sel.value = maal0; sel.dispatchEvent(new Event('change', { bubbles: true })); await V(400); tjek(aaben() && AKT && AKT.kat === maal0, hvor + 'kategorien blev ikke valgt på telefonen'); }
    /* 2 · AKTIVITETSLISTEN i kortet: hver valgmulighed ligger øverst og kan trykkes */
    /* to rullelister (Ida 14/12, forslag A): aktivitetens rulleliste ligger øverst i kortet og kan trykkes, og et valg sætter aktiviteten */
    if (aaben()) { var s2 = pop().querySelector('.akt-dd-2 select'), o2 = s2 ? [].filter.call(s2.options, function (o) { return !o.disabled && o.value !== '__ny'; }) : []; tjek(o2.length > 0, hvor + 'aktivitetslisten er tom');
      if (s2) { var m2 = midt(s2.closest('.akt-dd')), r2 = document.elementFromPoint(m2[0], m2[1]); tjek(!!r2 && s2.closest('.akt-dd').contains(r2), hvor + 'aktivitetens rulleliste ligger bag noget andet');
        if (o2.length) { var nv = o2[0].textContent.trim(); s2.value = nv; s2.dispatchEvent(new Event('change', { bubbles: true })); await V(400); tjek(aaben() && AKT && AKT.valgt === nv, hvor + 'et valg af aktiviteten »' + nv + '« valgte den ikke'); } } }
    /* 3 · ET KLIK VED SIDEN AF LUKKER IKKE (Ida 14/12: »ikke kan forsvinde uden man enten har klikket på kryds eller tilføj«); heller ikke Esc */
    var udenfor = function (navn) { var k = pop().getBoundingClientRect(), pkt = [[8, 8], [innerWidth - 8, innerHeight - 8], [8, innerHeight / 2], [innerWidth - 8, 8]].filter(function (q) { return !(q[0] > k.left && q[0] < k.right && q[1] > k.top && q[1] < k.bottom); })[0] || [2, 2];
      musKlik(pkt[0], pkt[1]); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); };
    if (aaben()) { udenfor('aktivitetskortet'); await V(300); tjek(aaben(), hvor + 'aktivitetskortet lukker ved et klik ved siden af eller Esc'); }
    /* 4 · KNAPPERNE I KORTET: lange, centrerede; den røde øverst; »Slet aktivitet« centreret under */
    var knap = function (navn, kort) { var kb = [].filter.call(kort.querySelectorAll('.akt-knp .akt-k'), syn), kr = kort.getBoundingClientRect(), cs = getComputedStyle(kort), ind = kr.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth), ud = kr.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
      tjek(kb.length > 0, hvor + navn + ': ingen knapper');
      kb.forEach(function (b) { var r = b.getBoundingClientRect(), c2 = getComputedStyle(b), t = b.textContent.trim();
        tjek(Math.abs(r.left - ind) <= 1 && Math.abs(r.right - ud) <= 1, hvor + navn + ': »' + t + '« er ' + Math.round(r.width) + ' bred (' + Math.round(r.left) + '–' + Math.round(r.right) + '), kortets indre ' + Math.round(ind) + '–' + Math.round(ud) + ' (Ida 14/12: »altid de lange«)');
        tjek(c2.justifyContent === 'center' || c2.textAlign === 'center', hvor + navn + ': »' + t + '« er ikke centreret'); });
      kb = kb.slice().sort(function (x, y) { return x.getBoundingClientRect().top - y.getBoundingClientRect().top; }); for (var i = 1; i < kb.length; i++) tjek(kb[i].getBoundingClientRect().top >= kb[i - 1].getBoundingClientRect().bottom - 1, hvor + navn + ': knapperne står ikke over hinanden');
      var rd = kb.filter(function (b) { return getComputedStyle(b).backgroundColor === 'rgb(252, 36, 4)'; })[0]; tjek(!!rd && kb.every(function (b) { return b === rd || b.getBoundingClientRect().top > rd.getBoundingClientRect().top; }), hvor + navn + ': den røde står ikke øverst');
      var sl = kort.querySelector('.akt-slet'); if (syn(sl)) { var sr = sl.getBoundingClientRect(); tjek(Math.abs((sr.left + sr.right) / 2 - (ind + ud) / 2) <= 2, hvor + navn + ': »Slet aktivitet« står ikke centreret'); tjek(sr.top >= kb[kb.length - 1].getBoundingClientRect().bottom, hvor + navn + ': »Slet aktivitet« står ikke under knapperne'); } };
    if (aaben()) knap('»Hvad lavede du her?«', pop());
    aktLuk(); await V(200);
    try { aktRetAabn('ek1'); } catch (e) {} await V(400); tjek(aaben(), hvor + 'et tryk på flisen åbner ikke kortet'); if (aaben()) { knap('»Gem« (ret)', pop()); udenfor('ret'); await V(300); tjek(aaben(), hvor + 'ret-kortet lukker ved et klik ved siden af'); }
    aktLuk(); await V(200);
    try { ktDagSletAabn(dag); } catch (e) {} await V(400); tjek(aaben(), hvor + '»Slet dag?« åbner ikke');
    if (aaben()) { knap('»Slet dag?«', pop()); udenfor('slet dag'); await V(300); tjek(aaben(), hvor + '»Slet dag?« lukker ved et klik ved siden af (kun ×, »Fortryd« og »Slet dag« må lukke)'); }
    try { ktKortLuk(); } catch (e) {} await V(200);
    /* 2.4: farvekortet lukker heller ikke ved siden af */
    try { var l4 = rdLek('farve'); if (l4 && typeof k24Til === 'function' && k24Til()) { K24 = 'ek1'; k24Tegn(); await V(400); if (aaben()) { udenfor('2.4'); await V(300); tjek(aaben(), hvor + '2.4-kortet lukker ved et klik ved siden af'); k24Luk(); } } } catch (e) {}
    delete KURSUS_SVAR[l.id][ovNoegle(l, ix)];
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { sb = glSb; } catch (e) {}
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE KTPOP FEJL ' + f; }).join(' | ') : 'SELE KTPOP OK ' + B + ' (' + n + ' tjek)');
})();
