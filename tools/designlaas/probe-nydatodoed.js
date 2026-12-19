/* NYDATODOED (sikkerhedschefens løfte 8, Indbakken: »Nej, ny dato« (opslagNyDatoAabn('p2'), fane 23) uden synlig virkning): appen henter idéerne igen, og et kort i Indbakken, der var tegnet før, pegede på et
   opslag, der ikke stod i listen længere — trykket gjorde ingenting. A · »Nej, ny dato« på et gammelt kort: Indbakken tegnes om (kortet forsvinder), og det siges ærligt · B · kontrol: på et frisk kort åbner arket
   »Hvornår lægger du den op?« som før. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); };
  var glB = window.husBesked, glI = IDEER.slice(), besk = [];
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} var to = document.getElementById('turOverlay'); if (to) to.remove();
    window.husBesked = function (t) { besk.push(String(t)); }; try { husBesked = window.husBesked; } catch (e) {}
    var y = new Date(); y.setDate(y.getDate() - 1);
    var ny = function (id) { return mapIdeRow({ id: id, kode: 'HINGES2026', titel: 'Strikvest i går ' + id, status: 'Planlagt', soejle: 'Produkt', type: 'Reel', dato: huIso(y), brief: { tid: '10:00' }, created_at: new Date().toISOString() }); };
    var knap = function (id) { return [].filter.call(document.querySelectorAll('[onclick*="opslagNyDatoAabn"]'), function (b) { return b.getClientRects().length && (b.getAttribute('onclick') || '').indexOf("'" + id + "'") > -1; })[0] || null; };
    var arkAabent = function () { return [].some.call(document.querySelectorAll('body *'), function (e) { return e.children.length === 0 && /Hvornår lægger du den op\?/.test(e.textContent || '') && e.getClientRects().length > 0; }); };
    /* A */
    IDEER.length = 0; IDEER.push(ny('ndA')); showTab(23); try { indbakkenAaben(); } catch (e) {} await V(1200);
    var a = knap('ndA'); T(!!a, 'A · »Nej, ny dato« står ikke i Indbakken — prøven måler ikke det, den skal');
    IDEER.length = 0; IDEER.push(ny('ndA2')); besk.length = 0;   /* idéerne er hentet igen */
    if (a) { a.click(); await V(700); T(!knap('ndA'), 'A · tryk på »Nej, ny dato« på et gammelt kort gjorde ingenting (kortet står der stadig)'); T(besk.indexOf('Opslaget kunne ikke findes. Prøv igen.') > -1, 'A · intet blev sagt (beskeder: ' + JSON.stringify(besk) + ')'); }
    try { arkLuk(true); } catch (e) {} try { closeModal(); } catch (e) {}
    /* B */
    IDEER.length = 0; IDEER.push(ny('ndB')); try { indbakkenAaben(); } catch (e) {} await V(900);
    var b = knap('ndB'); if (b) { b.click(); await V(700); }
    T(!!b && arkAabent(), 'B · kontrol: »Nej, ny dato« på et frisk kort åbnede ikke »Hvornår lægger du den op?«');
    try { OPSLAG_DATO = null; arkLuk(true); } catch (e) {} try { closeModal(); } catch (e) {}
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  finally { window.husBesked = glB; try { husBesked = glB; } catch (e) {} IDEER.length = 0; glI.forEach(function (x) { IDEER.push(x); }); }
  console.log('SELE NYDATODOED ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
