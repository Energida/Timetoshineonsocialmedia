/* M2FARVEORD (ekstern test af Modul 2 16/12, QA16): 2.4's intro (Idas Studio-tekst) sagde »Rød: Aktiviteten tog din energi«, mens farvekortet sagde »Rød: Aktiviteten drænede dig for energi.« (kodens ord).
   Farvekortet skal bruge farvelinjerne ordret fra opgavens tekst i Studio (ret_ind); uden dem kodens ord som før. 390 og 1440. Prøvedata i hukommelsen, intet gemmes. */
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
    var TT = ['Det synlige forbrug', 'Farver på dit kontoudtog', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'];   /* selen har fire lektioner i modulet: 2.3 · 2.4 · 2.7 · 2.8 */
    TT.forEach(function (t, k) { ll[k].titel = t; }); oevelserFlet();
    var lekT = function (t) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === t; }); }); };
    var d1 = rdPlus(rdIdag(), -1), ls = lekT('synlig'); ll.forEach(function (x) { delete KURSUS_SVAR[x.id]; delete KURSUS_GJORT[x.id]; });
    if (ls) { var ix = ls.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); KURSUS_SVAR[ls.id] = {}; KURSUS_SVAR[ls.id][ovNoegle(ls, ix)] = JSON.stringify({ dage: [d1], p: [{ id: 'a1', d: d1, t: 'Stod i butikken', fra: 540, til: 720, tid: '09.00–12.00', f: 'r' }, { id: 'a2', d: d1, t: 'Lavede mad', fra: 780, til: 840, tid: '13.00–14.00', f: '' }] }); }
    var tilSidst = async function (l) { try { LEK_OEV = null; OVELSE = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} try { visLektion(l.id); } catch (e) {} await V(700); lekOevFortsaet(l.id); await V(900);
      for (var s = 0; s < 16; s++) { var b = kn(), done = b.filter(function (x) { return x.getAttribute('data-ov') === 'done'; })[0]; if (done) return done;
        [].forEach.call(pl().querySelectorAll('textarea'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvesvar'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        [].forEach.call(pl().querySelectorAll('.rd-input, input[type=text]'), function (t) { if (syn(t) && !t.value) { t.value = 'Prøvetanke'; t.dispatchEvent(new Event('input', { bubbles: true })); } });
        var roed = b.filter(function (x) { return /\broed\b/.test(x.className); }).pop(); if (!roed) return null; roed.click(); await V(800); } return null; };



    var it = rdItem('farve'); tjek(!!it, '2.4 findes ikke på prøvefladen');
    if (it) { var post = { id: 'fo1', s: 'tid', d: d1, t: 'Lavede mad', kat: '', fra: 780, til: 840, tid: '13.00–14.00', f: '' }, aegte = window.k24Post; k24Post = function () { return post; };
      var laes = async function () { try { k24Aabn('fo1'); } catch (e) {} await V(300); var r = [].map.call(document.querySelectorAll('#aktPop .k24-v .k24-vt'), function (x) { return ren(x.textContent); }); try { k24Luk(); } catch (e) {} await V(150); return r; };
      var gl = it.ret_ind; it.ret_ind = 'Om lidt ser du dit kontoudtog igen.\n\nRød: Aktiviteten tog din energi\nGul: Aktiviteten tog energi, men er en nødvendighed.\nGrøn: Aktiviteten gav dig energi.\n\nVær ærlig over for dig selv.';
      var a = await laes(); tjek(a.length === 3, 'farvekortet har ikke tre farver (' + a.length + ')');
      tjek(a.indexOf('Rød: Aktiviteten tog din energi') > -1, 'rød: kortet siger »' + (a.filter(function (x) { return /^Rød/.test(x); })[0] || '') + '«, ikke Idas »Rød: Aktiviteten tog din energi«');
      tjek(a.indexOf('Gul: Aktiviteten tog energi, men er en nødvendighed.') > -1, 'gul: kortet siger »' + (a.filter(function (x) { return /^Gul/.test(x); })[0] || '') + '«, ikke Idas tekst');
      tjek(a.indexOf('Grøn: Aktiviteten gav dig energi.') > -1, 'grøn: kortet følger ikke Idas tekst');
      var ind = [].map.call(document.querySelectorAll('#lekOevPlads .rd-ind'), function (x) { return ren(x.textContent); }).join(' ');
      delete it.ret_ind; var b0 = await laes();
      tjek(b0.indexOf('Rød: ' + KONTO_F.r.besk) > -1 && b0.indexOf('Gul: ' + KONTO_F.y.besk) > -1, 'uden Studio-tekst bruger kortet ikke kodens ord (' + b0.join(' | ') + ')');
      if (gl !== undefined) it.ret_ind = gl; k24Post = aegte; }
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE M2FARVEORD FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE M2FARVEORD FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE M2FARVEORD OK ' + B + ' (' + n + ' tjek)');
})();