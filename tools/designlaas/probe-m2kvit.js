/* M2KVIT (brugertestene af Modul 2 16/12, Birgit og Hans/Mette: efter »Marker opgave som færdig« sprang appen direkte til næste lektion uden kvittering, så kunden ikke vidste, om opgaven var gemt):
   hver opgave i Modul 2, der går videre af sig selv (2.3, 2.6, 2.7), skal efter den røde knap vise husets kvittering »Opgaven er gennemført.« og åbne næste lektion; modulets sidste opgave (2.8) viser Idas modulpopup eller kvitteringen. 390 og 1440. Prøvedata, intet gemmes. */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  var kn = function () { return [].filter.call(document.querySelectorAll('.lk-oev-kn button'), syn); };
  var pl = function () { return document.getElementById('lekOevPlads') || document.body; };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { sb = null; } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (q) { return String(q.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner;
    var TT = ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'];   /* selen har fire lektioner i modulet: 2.3 · 2.6 · 2.7 · 2.8 (som 26VIDERE) */
    TT.forEach(function (t, k) { ll[k].titel = t; }); oevelserFlet();
    var lekT = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var d1 = rdPlus(rdIdag(), -1), ls = lekT('synlig'); ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; delete KURSUS_GJORT[x.id]; });
    if (ls) { var ix = ls.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); KURSUS_SVAR[ls.id] = {}; KURSUS_SVAR[ls.id][ovNoegle(ls, ix)] = JSON.stringify({ dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00', f: 'r' }, { id: 'a2', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00', f: 'y' }] }); }
    var tilSidst = async function (l) { try { LEK_OEV = null; OVELSE = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} try { visLektion(l.id); } catch (e) {} await V(700); lekOevFortsaet(l.id); await V(900);
      for (var s = 0; s < 16; s++) { var b = kn(), done = b.filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0]; if (done) return done;
        [].forEach.call(pl().querySelectorAll('textarea'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvesvar'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        [].forEach.call(pl().querySelectorAll('.rd-input, input[type=text]'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvetanke'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var roed = b.filter(function (x) { return /\broed\b/.test(x.className); }).pop(); if (!roed) return null; roed.click(); await V(800); } return null; };

    var kvit = function () { var k = document.getElementById('husKvit'); return k && syn(k) ? ren(k.textContent) : ''; };
    for (var t of ['synlig', 'usynlig', 'vedantager', 'kontrol']) { var lx = lekT(t); tjek(!!lx, t + ' findes ikke på prøvefladen'); if (!lx) continue;
      if (t === 'usynlig') { var iu = lx.ovelse.findIndex(function (x) { return x && x.type === 'usynlig'; }); KURSUS_SVAR[lx.id] = {}; KURSUS_SVAR[lx.id][ovNoegle(lx, iu)] = JSON.stringify({ p: [{ id: 'u1', d: d1, t: 'Bekymring om regnskabet', f: 'r', sam: 'Om aftenen' }], refl: 'Prøverefleksion' }); }
      var a = kursusLektionerAktive(), nxt = (a[a.findIndex(function (x) { return x.id === lx.id; }) + 1] || {}).id;
      var d = await tilSidst(lx); tjek(!!d, t + ': sidste side blev ikke nået'); if (!d) continue;
      [].forEach.call(pl().querySelectorAll('textarea, .rd-input, input[type=text]'), function (q) { if (syn(q) && !q.value) { q.value = 'Prøvesvar'; q.dispatchEvent(new Event('input', { bubbles: true })); } }); await V(200);
      d = kn().filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0] || d; var k0 = document.getElementById('husKvit'); if (k0) k0.remove();
      d.click(); var set = '', sidst = !nxt;
      for (var w = 0; w < 40; w++) { await V(100); set = kvit(); if (set && (sidst || String(LEK_AABEN) !== String(lx.id))) break; }
      var pop = [].some.call(document.querySelectorAll('[id^=modulAfsl], .modul-afsl, #lekPop.on'), syn);
      tjek(!!KURSUS_GJORT[lx.id], t + ': opgaven blev ikke markeret som færdig');
      if (sidst) tjek(pop || /gennemført/.test(set), t + ' (modulets sidste): hverken modulpopup eller kvittering efter den røde knap');
      else { tjek(String(LEK_AABEN) === String(nxt), t + ': næste lektion åbnede ikke (åben ' + LEK_AABEN + ', næste ' + nxt + ')'); tjek(set === 'Opgaven er gennemført.', t + ': ingen kvittering efter »' + ren(d.textContent) + '« (så: »' + set + '«)'); }
      try { LEK_OEV = null; OVELSE = null; } catch (e) {} await V(2600); }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE M2KVIT FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE M2KVIT FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE M2KVIT OK ' + B + ' (' + n + ' tjek)');
})();