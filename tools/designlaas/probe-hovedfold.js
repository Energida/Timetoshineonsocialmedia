/* HOVEDFOLD (Ida 17/12 via Le Chef: »når jeg klikker på mine redskaber - så lukker menuen ikke sammen igen«; låsen 16/12: »Menuer med underpunkter kan ALTID foldes sammen og ud igen; det aktive punkt er altid markeret.«).
   YOU GOT THIS-kunde med alt åbent (som MENUPIL), sidemenuen på 1440, for Mine redskaber og Forløbet:
   - Fra en anden side (Forsiden) åbner et tryk siden med afsnittet foldet ud, som låsen fra 16/12 siger (MREDMENU, MENUPIL).
   - Står kunden i afsnittet, folder et tryk på hovedpunktet ALTID sammen uden sideskift, og et tryk mere folder ud (det var fejlen: inde i Mine redskaber foldede intet sammen).
   - Inde i afsnittet folder et tryk sammen og et tryk mere ud igen, uden sideskift.
   - Det aktive punkt er altid markeret med præcis ét synligt punkt — også når menuen er foldet sammen (så er det hovedpunktet).
   390: i Mere-menuen folder et tryk på Mine redskaber og Forløbet sammen og ud igen, og menuen bliver stående. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok && fejl.indexOf(B + ': ' + t) < 0) fejl.push(B + ': ' + t); }, kast = [];
  window.addEventListener('error', function (e) { kast.push(String(e.message).slice(0, 80)); });
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var tx = function (e) { return ((e.querySelector('.sn-tekst') || e).textContent || '').replace(/\s+/g, ' ').trim(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    window.pubErPubliceret = function () { return true; };
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; }); });
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: true });   /* som MENUPIL: YOU GOT THIS-kunde med Forløbet og Mine redskaber med underpunkter */
    try { SOM_KUNDE = ''; } catch (e) {} try { FORLOEB_MODULMENU = true; } catch (e) {} MRED_MENU = true;
    try { lukLektion(); } catch (e) {} buildSideNav(CURRENT_DEF); try { buildBottomNav(CURRENT_DEF); } catch (e) {} showTab(3); await V(600);
    var sn = document.getElementById('sideNav');
    var BJ = [{ k: 'dmr', u: 'snMredUnder', side: 6, navn: 'Mine redskaber' }, { k: 'd12', u: 'snForloebUnder', side: 12, navn: 'Forløbet' }];
    if (B >= 900) {
      var el = function (b) { return sn.querySelector(':scope > .sn-item[data-k="' + b.k + '"]'); };
      var under = function (b) { var u = document.getElementById(b.u); return syn(u) && [].some.call(u.querySelectorAll('.sn-item'), syn); };
      var mark = function () { return [].filter.call(sn.querySelectorAll('.sn-item.on'), syn).map(tx); };
      var tryk = async function (b) { var e = el(b); var r = e.getBoundingClientRect(); var m = document.elementFromPoint(r.left + Math.min(40, r.width / 3), r.top + r.height / 2); m = m && e.contains(m) ? m : e; m.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); await V(800); };
      for (var i = 0; i < BJ.length; i++) {
        var b = BJ[i]; if (!el(b) || !document.getElementById(b.u)) { T(false, b.navn + ' har ingen underpunkter i menuen — prøven måler ikke det, den skal'); continue; }
        b.navn = tx(el(b));
        /* fold ud inde i afsnittet, og gå så til Forsiden */
        if (b.k === 'dmr') { try { mredAabn(); } catch (e) {} } else { try { showTab(12); } catch (e) {} } await V(900);
        if (!under(b)) { await tryk(b); } T(under(b), b.navn + ' står ikke foldet ud i afsnittet');
        showTab(3); await V(700); T(under(b), b.navn + ' foldede sammen af sig selv, da kunden gik til Forsiden (prøvens udgangspunkt)');
        /* fra en anden side åbner et tryk siden med afsnittet foldet ud (låsen MREDMENU/MENUPIL 16/12 — uændret) */
        await tryk(b); T(current === b.side, 'et tryk på ' + b.navn + ' fra Forsiden åbner ikke siden'); T(under(b), 'et tryk på ' + b.navn + ' fra Forsiden lod afsnittet stå foldet sammen');
        var m1 = mark(); T(m1.length === 1, 'efter ' + b.navn + ' er åbnet, er markeret: ' + (m1.join(' | ') || 'intet'));
        await tryk(b); T(!under(b), 'inde i ' + b.navn + ' folder et tryk ikke sammen'); T(current === b.side, 'et tryk inde i ' + b.navn + ' sendte kunden væk');
        var m2 = mark(); T(m2.length === 1 && m2[0] === b.navn, 'sammenfoldet inde i ' + b.navn + ' er markeret: ' + (m2.join(' | ') || 'intet') + ' (skal være ' + b.navn + ')');
        await tryk(b); T(under(b), 'inde i ' + b.navn + ' folder et tryk mere ikke ud igen');
        var m3 = mark(); T(m3.length === 1, 'foldet ud igen i ' + b.navn + ' er markeret: ' + (m3.join(' | ') || 'intet'));
        /* LE CHEF 17/12 (Idas billede: Energi markeret under Mine redskaber, menuen foldede ikke sammen): kunden står på et UNDERPUNKT — trykket på underpunktet med et rigtigt klik —, så folder et tryk på hovedpunktet sammen uden sideskift og et tryk mere ud */
        var ups = [].filter.call(document.getElementById(b.u).querySelectorAll('.sn-item'), syn).slice(0, b.k === 'dmr' ? 3 : 1);
        if (!under(b)) await tryk(b);
        T(ups.length >= (b.k === 'dmr' ? 3 : 1), b.navn + ': fandt ikke underpunkterne (' + ups.length + ')');
        for (var j = 0; j < ups.length; j++) {
          var up = [].filter.call(document.getElementById(b.u).querySelectorAll('.sn-item'), syn)[j]; if (!up) { T(false, b.navn + ': underpunkt ' + (j + 1) + ' forsvandt'); continue; } var un = tx(up);
          up.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); await V(1000);
          var c0 = current, l0 = document.body.classList.contains('lek-open'), a0 = (typeof MRED_AFD !== 'undefined') ? MRED_AFD : '';
          if (!under(b)) { T(false, b.navn + ' foldede sammen, da kunden trykkede på ' + un); await tryk(b); }
          if (b.k === 'd12' && typeof FL_DEL !== 'undefined' && FL_DEL) {   /* Idas lås FLDELE 17/12: i en del fører »Forløbet« til alle fire dele (et sideskift); et tryk mere folder så sammen */
            await tryk(b); T(current === 12 && !FL_DEL, 'på delen ' + un + ' viste et tryk på Forløbet ikke alle fire dele (FLDELE)'); T(under(b), 'på delen ' + un + ' foldede Forløbet sammen i stedet for at vise alle fire dele (FLDELE)');
            c0 = current; l0 = document.body.classList.contains('lek-open'); }
          await tryk(b); T(!under(b), 'på underpunktet ' + un + ' folder et tryk på ' + b.navn + ' ikke sammen');
          T(current === c0 && document.body.classList.contains('lek-open') === l0 && ((typeof MRED_AFD !== 'undefined') ? MRED_AFD : '') === a0, 'på underpunktet ' + un + ' skiftede et tryk på ' + b.navn + ' side');
          var m4 = mark(); T(m4.length === 1 && m4[0] === b.navn, 'sammenfoldet på ' + un + ' er markeret: ' + (m4.join(' | ') || 'intet') + ' (skal være ' + b.navn + ')');
          await tryk(b); T(under(b), 'på underpunktet ' + un + ' folder et tryk mere på ' + b.navn + ' ikke ud');
          var m5 = mark(); T(m5.length === 1, 'foldet ud igen på ' + un + ' er markeret: ' + (m5.join(' | ') || 'intet'));
        }
        /* Forløbet: kunden står i en lektion */
        if (b.k === 'd12') { var lek = (KURSUS_LEKTIONER || [])[1]; if (lek) { try { visLektion(lek.id); } catch (e) {} await V(1200); try { lukLekPop(); } catch (e) {}
          if (!under(b)) await tryk(b);
          await tryk(b); T(!under(b), 'i en lektion folder et tryk på ' + b.navn + ' ikke sammen'); T(document.body.classList.contains('lek-open'), 'i en lektion lukkede et tryk på ' + b.navn + ' lektionen');
          var m6 = mark(); T(m6.length === 1 && m6[0] === b.navn, 'sammenfoldet i en lektion er markeret: ' + (m6.join(' | ') || 'intet') + ' (skal være ' + b.navn + ')');
          await tryk(b); T(under(b), 'i en lektion folder et tryk mere på ' + b.navn + ' ikke ud');
          try { lukLektion(); } catch (e) {} await V(400); } }
        showTab(3); await V(600);
      }
    } else {
      try { toggleBurger(); } catch (e) {} await V(700);
      for (var j = 0; j < BJ.length; j++) {
        var c = BJ[j], fk = function () { return [].find.call(document.querySelectorAll('#burgerItems .burger-fl'), function (x) { return syn(x) && tx(x) === c.navn; }); }, ant = function () { return [].filter.call(document.querySelectorAll('#burgerItems .burger-under'), syn).length; };
        var f = fk(); if (!f) { T(false, 'Mere-menuen har ikke ' + c.navn + ' med underpunkter'); continue; }
        var a0 = f.getAttribute('aria-expanded') === 'true'; f.click(); await V(500); f = fk();
        T(!!f && (f.getAttribute('aria-expanded') === 'true') === !a0, 'Mere-menuen: et tryk på ' + c.navn + ' folder ikke'); T(document.getElementById('burgerMenu').classList.contains('open'), 'Mere-menuen lukkede ved et tryk på ' + c.navn);
        if (f) { f.click(); await V(500); f = fk(); T(!!f && (f.getAttribute('aria-expanded') === 'true') === a0, 'Mere-menuen: et tryk mere på ' + c.navn + ' folder ikke tilbage'); }
      }
      try { toggleBurger(); } catch (e) {}
    }
  } catch (e) { fejl.push(B + ': prøven fejlede: ' + (e && e.message)); }
  T(!kast.length, 'kast: ' + kast.join(' | '));
  console.log(fejl.length ? 'SELE HOVEDFOLD FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 8).join(' | ') : 'SELE HOVEDFOLD OK ' + B + ' (' + n + ' tjek)');
}, 2500);
