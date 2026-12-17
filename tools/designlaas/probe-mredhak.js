/* MREDHAK (Ida 17/12, video fra »Se som kunde« på computer: »dette hak sker når jeg klikker på mine redskaber. husk at teksten i coverbilledet skal følge med. slet popppunsoverskriften Energi - det skal i stedet stå i coveret: Mine redskaber - energi«).
   Som YOU GOT THIS-kunde med alt åbent på 390 og 1440. Hvert billede (requestAnimationFrame) fra trykket og 1,5 sek. frem måles:
   - 1440: intet menupunkt i sidemenuen flytter sig eller blinker (samme top og samme punkter i hvert billede, fra før trykket til efter), og ingen pil står i menuen på noget tidspunkt.
   - coveret siger »Mine redskaber – Energi« / »– Strategi« / »– Resultat« i den valgte afdeling og skifter med, når kunden trykker på en anden afdeling; aldrig et forkert navn i et mellembillede efter det første skift.
   - ingen Poppins-overskrift (»Energi« …) under coveret; siden viser kun den valgte afdeling.
   - 390: samme cover og ingen overskrift via Mere-menuen. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var tx = function (e) { return String(((e && (e.querySelector('.sn-tekst') || e)) || {}).textContent || '').replace(/\s+/g, ' ').trim(); };
  var klik = function (e) { e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); };
  var cover = function () { var c = document.querySelector('.screen.active > .mb-baand .mb-navn'); return c && syn(c) ? tx(c) : ''; };
  var AFD = { energi: 'Energi', strategi: 'Strategi', resultat: 'Resultat' };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; }); }); window.pubErPubliceret = function () { return true; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true });
    try { SOM_KUNDE = ''; } catch (e) {} MRED_MENU = true; SN_MR_LUKKET = false; SN_FL_LUKKET = false;
    buildSideNav(CURRENT_DEF); try { buildBottomNav(CURRENT_DEF); } catch (e) {} showTab(3); await V(800);
    var sideMaal = function () { var sn = document.getElementById('sideNav'); return [].filter.call(sn.querySelectorAll('.sn-item'), syn).map(function (e) { return tx(e) + '@' + Math.round(e.getBoundingClientRect().top); }).join('|'); };
    var pile = function () { var sn = document.getElementById('sideNav'); return [].filter.call(sn.querySelectorAll('.sn-fl-pil, .sn-vk-pil, .sn-mr-pil'), syn).length + [].filter.call((document.getElementById('burgerItems') || document.createElement('i')).querySelectorAll('.sn-fl-pil, .sn-vk-pil, .sn-mr-pil'), syn).length; };
    var film = async function (gør, ms) { var bil = [], slut = performance.now() + ms, k = true; var f = function () { bil.push({ m: B >= 900 ? sideMaal() : '', p: pile(), c: cover() }); if (k) requestAnimationFrame(f); }; bil.push({ m: B >= 900 ? sideMaal() : '', p: pile(), c: cover() }); requestAnimationFrame(f); gør(); while (performance.now() < slut) await V(50); k = false; await V(30); return bil; };
    var tjekSide = function (afd, hvor) {
      var skal = 'Mine redskaber – ' + AFD[afd]; T(cover() === skal, hvor + ': coveret siger »' + cover() + '«, skal være »' + skal + '«');
      var hs = [].filter.call(document.querySelectorAll('.screen.active .mred h2.hf-dh'), syn).map(tx); T(!hs.length, hvor + ': Poppins-overskrift under coveret: »' + hs.join(' | ') + '«');
      var sek = [].filter.call(document.querySelectorAll('.screen.active .mred-afd'), syn).map(function (s) { return s.id.replace('mredAfd-', ''); }); T(sek.length === 1 && sek[0] === afd, hvor + ': siden viser afdelingerne »' + sek.join(',') + '«, skal være kun ' + afd);
      T(document.documentElement.scrollWidth <= innerWidth + 1, hvor + ': vandret rul');
    };
    if (B >= 900) {
      var sn = document.getElementById('sideNav'), mM = sn.querySelector(':scope > .sn-item[data-k="dmr"]');
      T(!!mM, '1440: Mine redskaber findes ikke i sidemenuen');
      var faer = sideMaal();
      var bil = await film(function () { klik(mM); }, 1500);
      var efter = bil[bil.length - 1].m, foer = bil[0].m;
      var forskellige = bil.map(function (b) { return b.m; }).filter(function (m, i, a) { return a.indexOf(m) === i; });
      T(forskellige.length <= 2, '1440: menuen hopper i klikket på Mine redskaber (' + forskellige.length + ' forskellige stillinger i ' + bil.length + ' billeder)');
      var flyt = function (a, b) { var A = {}, d = []; a.split('|').forEach(function (x) { var i = x.lastIndexOf('@'); A[x.slice(0, i)] = +x.slice(i + 1); }); b.split('|').forEach(function (x) { var i = x.lastIndexOf('@'), k = x.slice(0, i); if (k in A && Math.abs(A[k] - (+x.slice(i + 1))) > 0.5) d.push(k + ' ' + A[k] + '→' + x.slice(i + 1)); }); return d; };
      var fl = flyt(foer, efter); T(!fl.length, '1440: menupunkter flytter sig ved klikket: ' + fl.slice(0, 4).join(', '));
      T(bil.every(function (b) { return b.p === 0; }), '1440: en pil står i menuen under klikket (' + Math.max.apply(null, bil.map(function (b) { return b.p; })) + ')');
      var c1 = bil.map(function (b) { return b.c; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
      T(!c1.some(function (c) { return /^Mine redskaber/.test(c) && c !== 'Mine redskaber – Energi'; }), '1440: coveret viser et forkert navn undervejs: »' + c1.join(' → ') + '« (teksten i coveret skal følge med)');
      tjekSide('energi', '1440 efter Mine redskaber');
      var on = [].filter.call(sn.querySelectorAll('.sn-item.on'), syn).map(tx); T(on.length === 1 && on[0] === 'Energi', '1440: markeret efter Mine redskaber: ' + (on.join(' | ') || 'intet'));
      for (var a of ['strategi', 'resultat', 'energi']) {
        var b1 = [].find.call(document.querySelectorAll('#snMredUnder .sn-item'), function (b) { return tx(b) === AFD[a]; }); if (!b1) { fejl.push('1440: ' + AFD[a] + ' findes ikke'); continue; }
        var bil2 = await film(function () { klik(b1); }, 900);
        var fl2 = flyt(bil2[0].m, bil2[bil2.length - 1].m); T(!fl2.length, '1440: menupunkter flytter sig ved ' + AFD[a] + ': ' + fl2.slice(0, 3).join(', '));
        T(bil2.every(function (b) { return b.p === 0; }), '1440: en pil står i menuen ved ' + AFD[a]);
        tjekSide(a, '1440 i ' + AFD[a]);
      }
    } else {
      for (var a2 of ['energi', 'strategi']) {
        toggleBurger(); await V(500);
        var bk = [].find.call(document.querySelectorAll('#burgerItems .burger-item'), function (b) { return syn(b) && b.textContent.trim() === AFD[a2]; });
        T(!!bk, '390: ' + AFD[a2] + ' findes ikke i Mere'); if (bk) { bk.click(); await V(900); }
        try { if (document.getElementById('burgerMenu').classList.contains('open')) toggleBurger(); } catch (e) {} await V(300);
        tjekSide(a2, '390 i ' + AFD[a2]);
      }
      try { mredAabn(); } catch (e) {} await V(800); tjekSide('energi', '390 Mine redskaber');
    }
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  console.log(fejl.length ? 'SELE MREDHAK FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 10).join(' | ') : 'SELE MREDHAK OK ' + B + ' (' + n + ' tjek)');
}, 2500);
