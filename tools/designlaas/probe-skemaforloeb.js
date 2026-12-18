/* SKEMAFORLOEB (morgentjekkets løfte 54, 18/12): en forløbskunde på telefonen, der åbnede spørgeskemaet, blev sendt til lektionssiden, og skemaet kom aldrig — kun kursuskunder har skemaet i lektionen.
   A · forløbskunde med Modul 0 set: skemaet står fremme med første spørgsmål (kursuskundens vej måles af SKEMAKVIT, SKEMADOER og de andre skemaprøver). Intet sendes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var synlig = function () { var k = [].filter.call(document.querySelectorAll('#swKrop'), function (e) { return e.offsetParent && e.getBoundingClientRect().height > 20; })[0]; return k ? String(k.innerText).replace(/\s+/g, ' ').slice(0, 80) : ''; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    if (!CURRENT_DEF) CURRENT_DEF = {};
    var gl = JSON.stringify(CURRENT_DEF), glSet = Object.assign({}, KURSUS_SET);
    try {
      var glA = window.kursusLektionerAktive, m0 = (KURSUS_LEKTIONER || []).filter(function (l) { return modulNrFor(l.id) === '1'; });
      if (!m0.length) fejl.push('prøven fandt ingen lektioner i Modul 0');
      window.kursusLektionerAktive = function () { var a = glA(); return a && a.length ? a : m0.map(function (l) { return Object.assign({}, l, { video: l.video || 'https://vimeo.com/1' }); }); };
      try { kursusLektionerAktive = window.kursusLektionerAktive; } catch (e) {}
      kursusLektionerAktive().forEach(function (l) { if (modulNrFor(l.id) === '1') KURSUS_SET[l.id] = true; });
      n++; if (!kursusLektionerAktive().length) fejl.push('ingen aktive lektioner');
      var kør = async function (typ) {
        CURRENT_DEF.type = typ; CURRENT_DEF.skema = true; if (typ === 'forloeb') { delete CURRENT_DEF.forloeb; CURRENT_DEF.pakke = 'igotyou'; }
        try { skemaWizLuk(); } catch (e) {} try { if (LEK_AABEN) lekLuk(); } catch (e) {} try { LEK_SKEMA = false; } catch (e) {} await V(200);
        openSkema('inden_start'); await V(1200); return synlig();
      };
      var a = await kør('forloeb');
      tjek(a.length > 10, 'A · ' + innerWidth + ': forløbskunden åbnede skemaet, men det står ikke fremme (LEK_SKEMA=' + LEK_SKEMA + ', SKEMA_KEY=' + SKEMA_KEY + ')');
      try { skemaWizLuk(); } catch (e) {} try { if (LEK_AABEN) lekLuk(); } catch (e) {}
    } finally { try { window.kursusLektionerAktive = glA; kursusLektionerAktive = glA; } catch (e) {} CURRENT_DEF = JSON.parse(gl); Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); Object.assign(KURSUS_SET, glSet); }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE SKEMAFORLOEB ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
