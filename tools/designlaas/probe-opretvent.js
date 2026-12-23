/* OPRETVENT (REN FEJL, UX-trådens mobil-runde 23/12, fund 3): efter »Opret« i plussets guide stod arket ca. 2 sek. uden svar. Som kunde på 390 og 1440 med en langsom base (1,5 sek. pr. skrivning):
   lige efter tryk på »Opret« er knappen slukket og siger »Opretter …«; et ekstra tryk giver ikke et ekstra opslag; bagefter er der præcis ét. Går oprettelsen galt, og arket står, får knappen sit ord igen. Selens egne data. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ark = function () { var m = document.getElementById('bsFlytMenu'); return m && getComputedStyle(m).display !== 'none' && m.querySelector('.ftf-ark') ? m : null; };
  var antal = function () { return (IDEER || []).length; };
  var trinNavn = function () { var F = window.__FTF; return F ? F.trin[F.i] : ''; };
  /* svar på trinnet, der står, og gå videre — til navnet */
  var svarOgVidere = async function () {
    var t = trinNavn(), m = ark(); if (!m) return false;
    if (t === 'titel') return true;
    if (t === 'postes') { try { var d = new Date(); d.setDate(d.getDate() + 3); var di = document.getElementById('ftfDato'); if (di && !di.value) di.value = huIso(d); if (!FTF_DATO) FTF_DATO = huIso(d); } catch (e) {} }   /* computerens datofelt læses ved Næste */
    else if (t === 'format') { var r = [].find.call(m.querySelectorAll('button, .ark-chip'), function (x) { return /^(Reel|Karrusel|Opslag)$/.test((x.textContent || '').trim()) && x.getClientRects().length; }); if (r) r.click(); else if (!FTF_FORMAT) FTF_FORMAT = 'Reel'; }
    else if (t === 'soejle') { var sj = m.querySelector('.sa-chips .ark-chip'); if (sj) sj.click(); if (!SOEJLE_ARK_VALG) SOEJLE_ARK_VALG = '__ingen'; }
    else if (t === 'hvad') { FTF_HVAD = 'opslag'; }
    else if (t === 'opstory') { FTF_OPSTORY = 'opslag'; }
    await V(350); if (trinNavn() === t && ark()) { briefFtfNaeste(); await V(800); }
    return !!ark();
  };
  var roed = function () { var m = ark(); return m && [].find.call(m.querySelectorAll('.ark-knap-roed'), function (b) { return /briefFtfNaeste\(\)/.test(b.getAttribute('onclick') || '') && b.getClientRects().length; }); };
  var tilNavn = async function (iso) { showTab(8); await V(700); kalOpret(iso); await V(1800); for (var s = 0; s < 6 && ark() && trinNavn() !== 'titel'; s++) await svarOgVidere(); var f = ark() && ark().querySelector('#ftfTitel'); return f; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    var d = new Date(); d.setDate(d.getDate() + 2); var iso = huIso(d);
    /* langsom base: hver skrivning venter 1,5 sek. */
    var a0 = window.ideAdd, u0 = window.ideUpdate;
    window.ideAdd = async function () { await V(1500); return a0.apply(this, arguments); };
    window.ideUpdate = async function () { await V(1500); return u0.apply(this, arguments); };
    var f = await tilNavn(iso);
    T(!!f, 'guiden nåede ikke »Giv opslaget et navn« — prøven måler ikke det, den skal');
    if (f) {
      var nv = 'OV prøve ' + B; f.value = nv; f.dispatchEvent(new Event('input', { bubbles: true })); FTF_TITEL = nv; await V(200);
      var k = roed(); var ord = k ? k.textContent.trim() : '', vent = /^Opret/.test(ord) ? 'Opretter …' : 'Gemmer …'; T(!!k && /^(Opret|Gem)$/.test(ord), 'den røde knap på sidste trin hedder »' + ord + '« (skal være »Opret« eller »Gem«)');
      if (k) { k.click(); await V(250);
        var k2 = roed();
        T(!!k2 && k2.disabled, 'knappen er ikke slukket lige efter »Opret« (arket ' + (ark() ? 'står' : 'er væk') + ')');
        T(!!k2 && k2.textContent.trim() === vent, 'knappen siger »' + (k2 && k2.textContent.trim()) + '« lige efter tryk på »' + ord + '« (skal være »' + vent + '«)');
        if (k2) { k2.click(); try { briefFtfNaeste(); } catch (e) {} }
        await V(6000);
        var x = (IDEER || []).filter(function (y) { return y && y.titel === nv && !/^story$/i.test(String(y.type || '')); });
        T(x.length === 1, '»Opret« med ekstra tryk gav ' + x.length + ' opslag (skal være 1)');
      }
    }
    window.ideAdd = a0; window.ideUpdate = u0;
    try { bsFlytLuk(); } catch (e) {} await V(800);
    /* oprettelsen går galt, arket står: knappen får sit ord igen */
    var s0 = window.briefSoejleArkStart; window.briefSoejleArkStart = async function () { await V(600); return; };
    var f2 = await tilNavn(iso);
    if (f2) { f2.value = 'OV fejl ' + B; FTF_TITEL = f2.value; await V(200); var k3 = roed(), ord3 = k3 ? k3.textContent.trim() : ''; if (k3) { k3.click(); await V(200); T(roed() && roed().disabled, 'fejl-vejen: knappen slukkes ikke'); await V(1200);
      var k4 = roed(); T(!!k4 && !k4.disabled && k4.textContent.trim() === ord3, 'fejl-vejen: knappen får ikke sit ord igen (»' + (k4 && k4.textContent.trim()) + '«, ' + (k4 && k4.disabled ? 'slukket' : 'tændt') + ')'); } }
    else T(false, 'fejl-vejen: guiden nåede ikke navnet');
    window.briefSoejleArkStart = s0;
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  try { bsFlytLuk(); } catch (e) {}
  console.log('SELE OPRETVENT ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') + '\nSELE OPRETVENT FEJLET ' + fejl.length + ' ' + B : 'OK ' + n + ' ' + B + ': »Opret« viser, at det arbejder'));
}, 0);
