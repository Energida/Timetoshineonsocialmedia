/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
(function () { var t = setInterval(function () { try { if (typeof startOvelse === 'function' && !startOvelse.__forbi) { var g = startOvelse; startOvelse = function () { try { if (LEK_OEV) LEK_OEV.forbi = true; } catch (e) {} return g.apply(this, arguments); }; startOvelse.__forbi = 1; clearInterval(t); } } catch (e) {} }, 10); })();
/* SVARET SENDES TIL SERVEREN MED DET SAMME (gennemgangen af Modul 2, 11/12, fund 3): i 2.4–2.8 sendte Videre først svaret efter 2,5 sekunder, fordi redskaberne ikke har #ovelseSvar.
   Som kunde på 390 og 1440: et svar skrives i 2.6, og Videre trykkes. Inden 400 ms skal svaret være sendt. Prøvedata: afsendelsen fanges, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [];
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; };
    var sendt = []; window.skemaSvarSkriv = function (k, svar) { sendt.push(JSON.stringify(svar)); return Promise.resolve(true); };
    try { if (!currentKode) currentKode = 'PROEVE'; } catch (e) {}
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = m.lektioner;
    ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Hvad gør du med dit overblik?'].forEach(function (t, i) { ll[i].titel = t; }); ll.forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); oevelserFlet();
    var lek = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var sat = function (t, o) { var l = lek(t); var ix = l.ovelse.findIndex(function (x) { return x && x.type === t; }); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, ix)] = JSON.stringify(o); };
    var d1 = rdPlus(rdIdag(), -1), la = lek('aendre');
    sat('synlig', { dage: [d1], p: [{ id: 'g1', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00' }] });
    sat('farve', { f: { g1: { f: 'r' } } }); sat('aendre', { valgt: 'g1', akt: 'Bogføring' });
    lekOevFortsaet(la.id); await V(1000); RD_SIDE.aendre = 1; lekOevTegn(); await V(600);
    var f = document.getElementById('rd_hvad'); if (!f) throw new Error('fandt ikke feltet på side 2');
    f.value = 'Tidspres hele dagen'; f.dispatchEvent(new Event('input', { bubbles: true })); await V(50); sendt.length = 0;
    var vi = [].find.call(document.querySelectorAll('.lk-oev-kn button'), function (b) { return /^Videre/.test(b.textContent.trim()); }); if (!vi) throw new Error('fandt ikke Videre');
    vi.click(); await V(400);
    if (!sendt.some(function (s) { return s.indexOf('Tidspres hele dagen') > -1; })) fejl.push('svaret var ikke sendt til serveren 400 ms efter Videre (' + sendt.length + ' afsendelser)');
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE STRAKS FEJL ' + innerWidth + ': ' + f); });
  console.log('SELE STRAKS ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK') + ' ' + innerWidth);
})();
