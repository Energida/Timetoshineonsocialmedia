/* AKTKATSKIFT (Ida 17/12 via Le Chef, ordret: »Hvis man først har valgt arbejde men det ikke var den rigtige kategori - så kan man ikke gå tilbage - så er man nødt til at lukke den ned og klikke på kalenderen igen«).
   »Hvad lavede du her?« i 2.3's skema og i Mine redskaber › Kontoudtoget: kunden vælger kategorien »Arbejde« (et rigtigt tryk på feltet, som kunden gør — husets rulleliste på computeren, telefonens vælger på 390),
   skifter kategori, MENS aktivitetslisten står foldet ud (Idas billede), og igen efter at have valgt en aktivitet, før »Tilføj«; også i Studio »som kunde« med det røde bånd (Idas adresse). Kunden skifter så kategori til »Transport« i samme kort: feltet kan åbnes igen, der kan vælges andet, »Vælg aktivitet« er nulstillet, listen er Transports, og »Tilføj« gemmer under Transport. 390 og 1440. Intet gemmes i basen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0, kast = [], gemt = [];
  window.addEventListener('error', function (e) { kast.push(String(e.message).slice(0, 80)); });
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  /* et tryk som kundens: mus ned/op/klik på det element, der står øverst i feltets midte */
  var tryk = async function (el) { var r = el.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 60), y = r.top + r.height / 2, t = document.elementFromPoint(x, y) || el;
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (ty) { t.dispatchEvent(new MouseEvent(ty, { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y })); }); await V(350); return t; };
  var katFelt = function () { var p = document.querySelector('#aktPop .akt-pop'); return p && p.querySelector('.akt-dd:not(.akd-felt)'); };
  var vaelgKat = async function (navn, hvor) {
    var f = katFelt(); tjek(syn(f), hvor + ': feltet »Vælg kategori« ses ikke'); if (!f) return false;
    var sel = f.querySelector('select'), top = await tryk(f);
    var ep = document.getElementById('eVaelgPop');
    if (ep && syn(ep)) { var rk = [].find.call(ep.querySelectorAll('button'), function (b) { return ren(b.textContent) === navn; }); tjek(!!rk, hvor + ': »' + navn + '« står ikke i kategorilisten'); if (rk) { await tryk(rk); } else { try { eVaelgLuk(); } catch (e) {} } }
    else if (sel && (top === sel || f.contains(top))) { /* telefonen: vælgeren er feltets egen (native) — kunden vælger i den */ sel.value = navn; sel.dispatchEvent(new Event('change', { bubbles: true })); await V(350); }
    else { tjek(false, hvor + ': et tryk på »Vælg kategori« åbner ikke listen (øverst i feltet: ' + (top ? (top.className || top.tagName) : '–') + ')'); return false; }
    var f2 = katFelt(); tjek(!!f2 && ren(f2.textContent).indexOf(navn) === 0, hvor + ': feltet viser ikke »' + navn + '« efter valget (' + ren(f2 && f2.textContent).slice(0, 30) + ')'); return true; };
  var forloeb = async function (hvor) {
    var pop = document.querySelector('#aktPop .akt-pop'); tjek(!!pop, hvor + ': »Hvad lavede du her?« åbnede ikke — prøven måler ikke det, den skal'); if (!pop) return;
    await vaelgKat('Arbejde', hvor);
    tjek(AKT && AKT.kat === 'Arbejde', hvor + ': kategorien blev ikke Arbejde');
    var arb = aktLinjer('Arbejde'), tra = aktLinjer('Transport');
    var fl = [].filter.call(document.querySelectorAll('#aktPop .akd-rul .akd-fl, #aktPop .akd-fl'), syn); if (!fl.length) { var af = document.querySelector('#aktPop .akd-felt'); if (af) { await tryk(af); fl = [].filter.call(document.querySelectorAll('#aktPop .akd-fl'), syn); } }
    tjek(fl.length > 0, hvor + ': Arbejdes aktivitetsliste kom ikke frem');
    /* Idas billede (Le Chef 17/12): »Arbejde« valgt og »Vælg aktivitet« FOLDET UD — kunden trykker på kategorifeltet igen, mens listen står åben */
    if (AKT && AKT.liste) { var okA = await vaelgKat('Transport', hvor + ' (listen åben)');
      tjek(AKT && AKT.kat === 'Transport', hvor + ': med aktivitetslisten åben kan kunden ikke skifte fra Arbejde til Transport (kategori: ' + (AKT && AKT.kat) + ')');
      tjek(!!document.querySelector('#aktPop .akt-pop'), hvor + ': kortet lukkede, da kunden trykkede på kategorien med listen åben');
      if (AKT && AKT.kat === 'Transport') { var visA = [].filter.call(document.querySelectorAll('#aktPop .akd-fl'), syn).map(function (b) { return ren(b.textContent); }); tjek(!visA.length || visA.every(function (t) { return tra.indexOf(t) > -1; }), hvor + ' (listen åben): listen er ikke Transports efter skiftet'); }
      await vaelgKat('Arbejde', hvor + ' (tilbage)'); fl = [].filter.call(document.querySelectorAll('#aktPop .akd-fl'), syn); if (!fl.length) { var af0 = document.querySelector('#aktPop .akd-felt'); if (af0) { await tryk(af0); fl = [].filter.call(document.querySelectorAll('#aktPop .akd-fl'), syn); } } }
    else tjek(false, hvor + ': aktivitetslisten stod ikke foldet ud efter valget af kategori (Idas billede viser den åben)');
    if (fl[0]) await tryk(fl[0]);
    tjek(!!(AKT && AKT.valgt), hvor + ': ingen aktivitet blev valgt under Arbejde');
    /* SKIFT: Arbejde → Transport i samme kort */
    var ok = await vaelgKat('Transport', hvor);
    tjek(!!document.querySelector('#aktPop .akt-pop'), hvor + ': kortet lukkede ved skiftet (skal blive i samme boks)');
    tjek(AKT && AKT.kat === 'Transport', hvor + ': kunden kan ikke skifte fra Arbejde til Transport (kategori: ' + (AKT && AKT.kat) + ')');
    if (!ok || !AKT || AKT.kat !== 'Transport') return;
    tjek(!AKT.valgt && !AKT.ny, hvor + ': »Vælg aktivitet« er ikke nulstillet efter skiftet (' + AKT.valgt + ')');
    var af2 = document.querySelector('#aktPop .akd-felt'); tjek(!!af2 && /Vælg aktivitet/.test(ren(af2.textContent)), hvor + ': aktivitetsfeltet viser ikke »Vælg aktivitet« efter skiftet');
    var vis = [].filter.call(document.querySelectorAll('#aktPop .akd-fl'), syn).map(function (b) { return ren(b.textContent); }); if (!vis.length && af2) { await tryk(af2); vis = [].filter.call(document.querySelectorAll('#aktPop .akd-fl'), syn).map(function (b) { return ren(b.textContent); }); }
    tjek(vis.length > 0 && vis.every(function (t) { return tra.indexOf(t) > -1; }), hvor + ': listen er ikke Transports (' + vis.slice(0, 3).join(' | ') + ')');
    tjek(!vis.some(function (t) { return arb.indexOf(t) > -1 && tra.indexOf(t) < 0; }), hvor + ': Arbejdes aktiviteter står stadig i listen');
    var rk = [].find.call(document.querySelectorAll('#aktPop .akd-fl'), syn); if (rk) await tryk(rk); var valgtT = AKT && AKT.valgt;
    try { if (typeof ktredPaa === 'function' && ktredPaa() && !AKT.f) { var fb = document.querySelector('#aktPop [data-f], #aktPop .ktred-f button'); if (fb) await tryk(fb); } } catch (e) {}
    var tf = [].find.call(document.querySelectorAll('#aktPop .akt-k.r'), syn); tjek(!!tf, hvor + ': »Tilføj« mangler'); if (tf) await tryk(tf); await V(400);
    var p = null; try { p = (rdSvar('synlig').p || []).find(function (x) { return x && x.t === valgtT; }); } catch (e) {}
    tjek(!!p && p.kat === 'Transport', hvor + ': »Tilføj« gemte ikke under Transport (' + (p ? p.kat : 'intet gemt') + ')');
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }); m.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet(); KT_TRIN = {};
    tjek(aktFaelles().some(function (k) { return k.navn === 'Arbejde'; }) && aktFaelles().some(function (k) { return k.navn === 'Transport'; }), 'kategorierne Arbejde og Transport findes ikke — prøven måler ikke det, den skal');
    var l = rdLek('synlig'); LEK_OEV = null; lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
    var d1 = rdPlus(rdIdag(), -2); rdRet(function (d) { d.dage = [d1]; d.p = []; }, false); try { KT_DAG_TLF = d1; } catch (e) {} ktTil(String(l.id), (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2 ? 4 : 3)); await V(1200);
    AKT_TAENDT = true; try { turLuk(); } catch (e) {}
    aktAabn(d1, 600); await V(500); await forloeb('2.3');
    try { aktLuk(); } catch (e) {}
    /* Mine redskaber › Kontoudtoget (samme kort) */
    try { lukLektion(); } catch (e) {} await V(300);
    if (typeof mredKtAabn === 'function') { try { KT_DAG_TLF = d1; } catch (e) {} mredKtAabn(); await V(1000);
      rdRet(function (d) { d.p = []; }, false); try { aktAabn(d1, 660); } catch (e) {} await V(500);
      if (document.querySelector('#aktPop .akt-pop')) await forloeb('Mine redskaber'); else tjek(false, 'Mine redskaber: »Hvad lavede du her?« kunne ikke åbnes i Kontoudtoget');
      try { aktLuk(); } catch (e) {} }
    /* STUDIO »SOM KUNDE« (Idas adresse: admin …#somkunde=IDALIVETEST2026&fane=12&lektion=4-1, med det røde Content Studio-bånd) */
    try { SOM_KUNDE = 'IDALIVETEST2026'; } catch (e) {} try { sessionStorage.removeItem('somkunde_bar_skjult'); } catch (e) {} try { somKundeBanner(); } catch (e) {}
    tjek(!!document.getElementById('somKundeBar'), 'Studio som kunde: det røde bånd kom ikke frem — prøven måler ikke det, den skal');
    LEK_OEV = null; lekOevFortsaet(l.id); await V(800); try { lekOevForbi(); } catch (e) {} await V(300);
    rdRet(function (d) { d.dage = [d1]; d.p = []; }, false); ktTil(String(l.id), (typeof KT_VEJL2 !== 'undefined' && KT_VEJL2 ? 4 : 3)); await V(1200);
    aktAabn(d1, 720); await V(500); await forloeb('Studio som kunde · 2.3');
    try { aktLuk(); } catch (e) {} try { var bar = document.getElementById('somKundeBar'); if (bar) bar.remove(); SOM_KUNDE = ''; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  tjek(!kast.length, 'kast: ' + kast.join(' | '));
  console.log(fejl.length ? 'SELE AKTKATSKIFT FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.join(' | ') : 'SELE AKTKATSKIFT OK ' + B + ' (' + n + ' tjek)');
})();
