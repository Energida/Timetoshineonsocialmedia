/* 26VIDERE (Ida 15/12 via Le Chef, billede af 2.6: »her ved 2.6 skal knappen hedde videre til næste lektion«):
   A · kundens sidste side i 2.6 (Det usynlige forbrug) har den røde »Videre til næste lektion« (data-ov=done) og ingen »Marker opgave som færdig« · de andre opgaver med sider (2.5, 2.7, 2.8) beholder »Marker opgave som færdig«
   B · et tryk gemmer og markerer opgaven som færdig (KURSUS_GJORT) og åbner næste lektion · C · Idas udgivne ord (ret_kn_naestelek) står på knappen · D · Studio: knappen har blyant på 2.6's sidste side. Prøvedata, intet gemmes. */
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
    var TT = ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'];
    TT.forEach(function (t, k) { ll[k].titel = t; }); oevelserFlet();
    var lekT = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var d1 = rdPlus(rdIdag(), -1), ls = lekT('synlig'); ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; delete KURSUS_GJORT[x.id]; });
    if (ls) { var ix = ls.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); KURSUS_SVAR[ls.id] = {}; KURSUS_SVAR[ls.id][ovNoegle(ls, ix)] = JSON.stringify({ dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00', f: 'r' }, { id: 'a2', d: d1, t: 'Bogføring', fra: 780, til: 840, tid: '13.00–14.00', f: 'y' }] }); }
    var tilSidst = async function (l) { try { LEK_OEV = null; OVELSE = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} try { visLektion(l.id); } catch (e) {} await V(700); lekOevFortsaet(l.id); await V(900);
      for (var s = 0; s < 16; s++) { var b = kn(), done = b.filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0]; if (done) return done;
        [].forEach.call(pl().querySelectorAll('textarea'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvesvar'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        [].forEach.call(pl().querySelectorAll('.rd-input, input[type=text]'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvetanke'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var roed = b.filter(function (x) { return /\broed\b/.test(x.className); }).pop(); if (!roed) return null; roed.click(); await V(800); } return null; };
    var lu = lekT('usynlig'); tjek(!!lu, '2.6 (usynlig) findes ikke på prøvefladen');
    if (lu) { var iu = lu.ovelse.findIndex(function (x) { return x && x.type === 'usynlig'; }); KURSUS_SVAR[lu.id] = {}; KURSUS_SVAR[lu.id][ovNoegle(lu, iu)] = JSON.stringify({ p: [{ id: 'u1', d: d1, t: 'Bekymring om regnskabet', f: 'r', sam: 'Om aftenen' }] }); }
    if (lu) {
      /* A */
      var d = await tilSidst(lu); tjek(!!d, '2.6: sidste side blev ikke nået');
      if (d) { tjek(ren(d.textContent) === 'Videre til næste lektion', '2.6: sidste røde knap hedder »' + ren(d.textContent) + '« (skal være »Videre til næste lektion«)');
        tjek(!kn().some(function (x) { return ren(x.textContent) === 'Marker opgave som færdig'; }), '2.6: »Marker opgave som færdig« står stadig på sidste side');
        /* C */
        var it = rdItem('usynlig'), gl = it.ret_kn_naestelek; it.ret_kn_naestelek = 'Prøve næste lektion'; try { lekOevTegn(); } catch (e) {} await V(400);
        tjek(kn().some(function (x) { return ren(x.textContent) === 'Prøve næste lektion' && x.getAttribute('data-ov') === 'done'; }), '2.6: Idas udgivne ord står ikke på knappen (' + kn().map(function (x) { return ren(x.textContent); }).join(' · ') + ')');
        it.ret_kn_naestelek = gl; try { lekOevTegn(); } catch (e) {} await V(400);
        /* B */
        var a = kursusLektionerAktive(), nxt = (a[a.findIndex(function (x) { return x.id === lu.id; }) + 1] || {}).id, d2 = kn().filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0];
        var hb = []; try { var glHb = husBesked; husBesked = function (t) { hb.push(t); }; } catch (e) {}
        [].forEach.call(pl().querySelectorAll('textarea, .rd-input, input[type=text]'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøverefleksion'; t.dispatchEvent(new Event('input', { bubbles: true })); } }); await V(200); d2 = kn().filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0];
        if (d2) { d2.click(); for (var w = 0; w < 30 && LEK_AABEN === lu.id; w++) await V(100); await V(300); }
        tjek(!!KURSUS_GJORT[lu.id], '2.6: et tryk på »Videre til næste lektion« markerer ikke opgaven som færdig (besked: ' + hb.join(' / ') + ' · svar: ' + JSON.stringify(OVELSE && OVELSE.svar).slice(0, 120) + ')');
        tjek(nxt && String(LEK_AABEN) === String(nxt), '2.6: et tryk åbner ikke næste lektion (åben: ' + LEK_AABEN + ', næste: ' + nxt + ')'); }
      /* D · Studio */
      var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, B) + 'px;opacity:0;pointer-events:none'; document.body.appendChild(box);
      KBU.lekId = lu.id; KBU.oev = null; var fundet = false; for (var w2 = 0; w2 < 14; w2++) { KBU.wySide = w2; try { kbuOpgTegn(); } catch (e) { break; } if (KBU.wySide !== w2) break; if (document.querySelector('#kbuOpg [data-felt="ret_kn_naestelek"]')) { fundet = true; tjek(!/Marker opgave som færdig/.test(document.querySelector('#kbuOpg .kw-kundeside').textContent), '2.6 i Studio: »Marker opgave som færdig« står ved siden af »Videre til næste lektion«'); } }
      tjek(fundet, '2.6 i Studio: »Videre til næste lektion« har ingen blyant');
      box.remove();
    }
    /* de andre opgaver med sider beholder »Marker opgave som færdig« */
    ['vedantager', 'kontrol'].forEach(function () {});
    for (var t of ['vedantager', 'kontrol']) { var lx = lekT(t); if (!lx) { tjek(false, t + ' findes ikke'); continue; } var dx = await tilSidst(lx); tjek(dx && ren(dx.textContent) === 'Marker opgave som færdig', t + ': sidste knap hedder »' + (dx ? ren(dx.textContent) : '—') + '« (skal stadig være »Marker opgave som færdig«)'); }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE 26VIDERE FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE 26VIDERE FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE 26VIDERE OK ' + B + ' (' + n + ' tjek)');
})();
