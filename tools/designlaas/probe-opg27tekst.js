/* OPG27TEKST (Ida 15/12 kl. 08.1x via Le Chef, set i Studio: »her skal du også bare fjerne de konkrete tanker den forsslår så det også kun er tekst«): 2.7 (Opgave 13) foreslår ALDRIG tanker —
   kun Idas tekst og skrivefeltet med mikrofon, på alle sider, hos kunden og i Studios forhåndsvisning. Et gammelt 2.7-svar valgt fra 2.6 står som tekst, aldrig som rød flise.
   Samtidig: Studio viser de NYE 2.5–2.8 (M2X), ikke de gamle (2.6 med tanker og farver, 2.7 med tankevalg). M2X tændt, som kunde; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, ROED = 'rgb(252, 36, 4)';
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var glSb; try { glSb = sb; sb = null; } catch (e) {}
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    var TT = { synlig: 'Det synlige forbrug', farve: 'Farver på dit kontoudtog', aendre: 'Hvad gør du med dit overblik?', usynlig: 'Det usynlige forbrug og Tanketurneringen', vedantager: 'Er jeg fair over for mig selv?', kontrol: 'Kan jeg gøre noget ved det?' };
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); }), ll = mm.lektioner, glT = ll.map(function (x) { return x.titel; }), glSvar = JSON.stringify(KURSUS_SVAR);
    var brug = function (h) { ll.forEach(function (x, i) { x.titel = glT[i]; x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); h.forEach(function (t, i) { ll[i].titel = TT[t]; }); oevelserFlet(); };
    var d1 = rdPlus(rdIdag(), -1);
    var sv = function (t, o) { var l = rdLek(t); if (!l) return; KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, 0)] = JSON.stringify(o); try { var k = ovelseKladdeHent(); if (k[l.id]) delete k[l.id]; localStorage.setItem(ovelseKladdeKey(), JSON.stringify(k)); } catch (e) {} };
    var forslag = function (rod, hvor) {
      tjek(!rod.querySelector('.m2x-v, .rd-post, .rd-tankevalg, .rd-vaelg .rd-chip, [onclick*="rdTankeVaelg"]'), hvor + ': 2.7 foreslår tanker at vælge');
      [].forEach.call(rod.querySelectorAll('.m2x-fl, .rd-post, .kok-fl, button, .rd-chip'), function (e) { var c = getComputedStyle(e); if (c.backgroundColor === ROED && !/Videre|Marker opgave|Gem|Forrige|senere/.test(e.textContent)) tjek(false, hvor + ': en rød flise »' + ren(e.textContent).slice(0, 40) + '« står i 2.7'); });
      tjek(!/Får jeg kunder nok/.test(rod.textContent), hvor + ': en anden tanke fra 2.6 står som forslag');
    };
    brug(['synlig', 'usynlig', 'vedantager', 'kontrol']);
    var l6 = rdLek('usynlig'), l7 = rdLek('vedantager'); if (!l6 || !l7) throw new Error('fandt ikke 2.6/2.7');
    tjek(m2xTil(), 'M2X er ikke tændt i koden (2.5–2.8 står i den gamle udgave)');
    /* 2.6 har gamle tanker i svaret (fra før refleksionen) — de må ikke komme frem som forslag i 2.7 */
    sv('usynlig', { p: [{ id: 't1', d: d1, t: 'Bekymring om regnskabet', f: 'r', sam: '' }, { id: 't2', d: d1, t: 'Får jeg kunder nok i januar?', f: 'r', sam: '' }] });
    var aabn = async function (l) { try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; OVELSE = null; } catch (e) {} lekOevFortsaet(l.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(700); return document.getElementById('lekOevPlads'); };
    var naeste = async function () { var b = [].find.call(document.querySelectorAll('.lk-oev-kn button'), function (x) { return /^Videre/.test(ren(x.textContent)) && x.getBoundingClientRect().height > 0; }); if (!b) return false; b.click(); await V(700); return true; };
    /* A · kunden uden svar: kun tekst og skrivefelt med mikrofon */
    sv('vedantager', {}); var pl = await aabn(l7); forslag(pl, 'kunden side 1');
    var r27 = typeof m2Refl === 'function' && m2Refl('vedantager');   /* M2REFL (Ida 17/12): 2.7 er en ren refleksion uden felt — M2REFL tjekker den side */
    var f = document.getElementById('rd_tanke'); tjek(r27 ? !f : !!f && !!f.parentElement.querySelector('button, [class*="tale"]'), 'kunden side 1: intet skrivefelt med mikrofon til tanken');
    /* B · et gammelt 2.7-svar valgt fra 2.6 på id: teksten står i feltet og øverst som tekst — aldrig som rød flise */
    sv('vedantager', { tanke: 'Bekymring om regnskabet', tid: 't1', tvalgt: 'Bekymring om regnskabet', ved: 'v' }); pl = await aabn(l7);
    f = document.getElementById('rd_tanke'); tjek(r27 ? !f && !/Bekymring om regnskabet/.test(pl.textContent) : !!f && f.value === 'Bekymring om regnskabet', 'gammelt svar: teksten står ikke i skrivefeltet (' + (f ? f.value : 'intet felt') + ')'); forslag(pl, 'gammelt svar side 1');
    for (var s = 2; s <= 4 && await naeste(); s++) { pl = document.getElementById('lekOevPlads'); forslag(pl, 'gammelt svar side ' + s); var r = pl.querySelector('.m2x-ref .m2x-fl'); tjek(!!r && /Bekymring om regnskabet/.test(r.textContent) && getComputedStyle(r).backgroundColor !== ROED, 'gammelt svar side ' + s + ': tanken står ikke øverst som tekst (eller står rød)'); }
    /* C · Studio: alle 2.7's sider uden forslag og uden rød flise; 2.5–2.8 i den nye udgave */
    KURSUS_SVAR = JSON.parse(glSvar); sv('usynlig', { p: [{ id: 't1', d: d1, t: 'Bekymring om regnskabet', f: 'r', sam: '' }] });
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:800px;opacity:0'; document.body.appendChild(box);
    var studioSider = function (l) { var ud = []; KBU.lekId = l.id; KBU.oev = null; for (var w = 1; w < 12; w++) { KBU.wySide = w; kbuOpgTegn(); if (KBU.wySide !== w) break; var e = document.getElementById('kbuOpg'), c = e.cloneNode(true); ud.push(c); } return ud.slice(0, -1); };   /* uden »gennemført« */
    var s7 = studioSider(l7); tjek(s7.length >= (r27 ? 1 : 4), 'Studio viser ' + s7.length + ' af 2.7\'s sider');
    s7.forEach(function (c, i) { box.appendChild(c); forslag(c.querySelector('.kw-1til1') || c, 'Studio 2.7 side ' + (i + 2)); tjek(!/Bekymring om regnskabet|Får jeg kunder/.test((c.querySelector('.kw-1til1') || c).textContent), 'Studio 2.7 side ' + (i + 2) + ': Studio viser en konkret tanke (Ida 15/12: »så det også kun er tekst«)'); tjek(!!c.querySelector('.rd.m2x'), 'Studio 2.7 side ' + (i + 2) + ': den gamle udgave af 2.7 står i Studio'); c.remove(); });
    var ny = { aendre: '.rd.m2x', usynlig: '.rd.m2x.u26r', vedantager: '.rd.m2x', kontrol: '.rd.m2x' };
    brug(['synlig', 'farve', 'aendre', 'usynlig']); ['aendre', 'usynlig'].forEach(function (t) { var l = rdLek(t); studioSider(l).forEach(function (c, i) { tjek(!!c.querySelector(ny[t]), 'Studio ' + t + ' side ' + (i + 2) + ': den gamle udgave står i Studio'); }); });
    var s6 = studioSider(rdLek('usynlig')); tjek(s6.length === 1 && !s6[0].querySelector('.u26-farver, .m2x-tf, .kok-kal, .rd-post'), 'Studio 2.6: den gamle udgave med tanker, farver eller kalender står i Studio (' + s6.length + ' sider)');
    brug(['synlig', 'usynlig', 'vedantager', 'kontrol']); studioSider(rdLek('kontrol')).forEach(function (c, i) { tjek(!!c.querySelector(ny.kontrol), 'Studio kontrol side ' + (i + 2) + ': den gamle udgave står i Studio'); tjek(!c.querySelector('.m2x-v, .rd-post'), 'Studio 2.8 side ' + (i + 2) + ': 2.8 foreslår tanker'); });
    box.remove();
    ll.forEach(function (x, i) { x.titel = glT[i]; }); KURSUS_SVAR = JSON.parse(glSvar); KBU.oev = null; oevelserFlet();
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { if (glSb !== undefined) sb = glSb; } catch (e) {}
  fejl.forEach(function (x) { console.log('SELE OPG27TEKST FEJL ' + B + ': ' + x); });
  console.log(fejl.length ? 'SELE OPG27TEKST FEJL ' + B + ' (' + fejl.length + ' fund)' : 'SELE OPG27TEKST OK ' + B + ' (' + n + ' tjek)');
})();
