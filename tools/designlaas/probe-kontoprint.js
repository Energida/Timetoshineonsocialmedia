/* KONTOPRINT (Ida 17/12 via Le Chef: »har du lavet printversionen til kontoudtoget som skal vedlægges som pdf til kontoudtoget og farvelæg kontoudtoget?«).
   Som kunde på 390 og 1440:
   - KONTOPRINT_TIL skal stå true i udgaven (Idas »Ja, læg det ud« 17/12). Slukket i prøven: ingen »Materialer« på 2.3's beskrivelse eller 2.4's første side.
   - TÆNDT (Ida 17/12: kun 2.3): 2.4 har ingen »Materialer«; under Idas beskrivelse i 2.3 står »Materialer« med præcis én flise som lektionernes filer (.lfil: hvid, hjørner, skygge) — »Lav dit kontoudtog«, »PDF«, »Hent«, hver tekst rettet i Studio står hos kunden;
     flisen står efter Idas tekst og inden for skærmen; PDF'en findes (svarer 200 og begynder med %PDF), og »Hent« åbner netop den fil.
   Intet gemmes: skrivning til basen er slået fra under prøven. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ';
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; } catch (e) {}
    try { sb = null; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    OEVELSER_DB = OEVELSER_DB || {}; if (!OEVELSER_DB['3-3']) OEVELSER_DB['3-3'] = [{ id: 'kontoudtog_synlig', type: 'synlig', spm: 'Hvad brugte du tiden på?', besk: '', ret_ind: 'Du skal nu lave dit eget kontoudtog.' }];
    if (!OEVELSER_DB['3-4']) OEVELSER_DB['3-4'] = [{ id: 'kontoudtog_farver', type: 'farve', spm: 'Hvordan påvirkede aktiviteterne mon din energi?', besk: '', ret_ind: 'Om lidt ser du dit kontoudtog igen.' }]; oevelserFlet();
    try { K24_TAENDT = true; } catch (e) {}
    var l3 = rdLek('synlig'), l4 = rdLek('farve'); if (!l3 || !l4) throw new Error('fandt ikke 2.3 og 2.4');
    var GL = typeof KONTOPRINT_TIL === 'undefined' ? 'mangler' : KONTOPRINT_TIL;
    tjek(GL === true, 'KONTOPRINT er ikke tændt i udgaven (KONTOPRINT_TIL = ' + GL + ') — Idas klik 17/12: »Ja, læg det ud«');
    try { KONTOPRINT_TIL = false; } catch (e) {}   /* slukket-delen herunder: kontakten slået fra i prøven */
    var side23 = async function () { try { LEK_OEV = null; KT_TRIN = {}; } catch (e) {} lekOevFortsaet(l3.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(600); return document.getElementById('lekMain') || document.getElementById('lekOevPlads'); };   /* MATERIALERNED (Ida 17/12: »materialer skal flyttes ned under knapperne!«): »Materialer« står under knaprækken, uden for opgavens flise — derfor hele opgavesiden */
    var side24 = async function () { try { LEK_OEV = null; KT_TRIN = {}; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l4.id); await V(1000); try { lekOevForbi(); } catch (e) {} await V(700); return document.getElementById('lekMain') || document.getElementById('lekOevPlads'); };   /* MATERIALERNED (Ida 17/12: »materialer skal flyttes ned under knapperne!«): »Materialer« står under knaprækken, uden for opgavens flise — derfor hele opgavesiden */
    /* slukket */
    var p = await side23(); tjek(!!(p && p.querySelector('.kt-ind')), 'slukket: 2.3 viste ikke beskrivelsen (prøvens udgangspunkt)'); tjek(!(p && p.querySelector('.kt-print')), 'slukket: 2.3 viser allerede »Materialer«');
    p = await side24(); tjek(!!(p && p.querySelector('.kt-ind-ida')), 'slukket: 2.4 side 1 viste ikke Idas tekst (prøvens udgangspunkt)'); tjek(!(p && p.querySelector('.kt-print')), 'slukket: 2.4 viser allerede »Materialer«');
    /* tændt */
    try { KONTOPRINT_TIL = true; } catch (e) { throw new Error('printversionen findes ikke (KONTOPRINT_TIL)'); }
    var aabnet = [], glKlik = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { aabnet.push(this.getAttribute('href')); };
    p = await side24(); tjek(!(p && p.querySelector('.kt-print')), 'tændt: 2.4 viser »Materialer« (Ida 17/12: kun 2.3 har printarket)');
    var hvad = [['2.3', side23, 'lav-dit-kontoudtog.pdf', l3]];
    for (var i = 0; i < hvad.length; i++) {
      var h = hvad[i], nv = h[0]; p = await h[1]();
      var sek = p ? p.querySelectorAll('.kt-print') : [];
      tjek(sek.length === 1, nv + ': »Materialer« står ' + sek.length + ' gange (skal være 1)');
      var s = sek[0]; if (!s) continue;
      tjek(ren((s.querySelector('.lk-versal') || {}).textContent) === 'Materialer', nv + ': overskriften er ikke »Materialer« som på lektionerne');
      var fl = s.querySelectorAll('.lfil'); tjek(fl.length === 1, nv + ': ' + fl.length + ' filfliser (skal være 1)');
      var f = fl[0]; if (!f) continue;
      var navn = ren(rdT('synlig', 'f_matnavn'));
      tjek(ren((f.querySelector('.lfil-n') || {}).textContent) === navn, nv + ': flisen hedder »' + ren((f.querySelector('.lfil-n') || {}).textContent) + '«, ikke printarkets navn fra Studio »' + navn + '«');
      tjek(ren((f.querySelector('.lfil-s') || {}).textContent) === 'PDF' && ren((f.querySelector('.lfil-knap') || {}).textContent) === 'Hent', nv + ': flisen viser ikke »PDF« og »Hent«');
      tjek(syn(f), nv + ': flisen ses ikke');
      var c = getComputedStyle(f); tjek(c.boxShadow !== 'none' && parseFloat(c.borderTopLeftRadius) >= 12 && /255,\s*255,\s*255/.test(c.backgroundColor), nv + ': flisen er ikke en hvid flise med skygge som lektionernes filer');
      var r = f.getBoundingClientRect(); tjek(r.left >= 0 && r.right <= innerWidth + 0.5, nv + ': flisen går over skærmkanten (' + Math.round(r.left) + '–' + Math.round(r.right) + ')');
      var ind = p.querySelector('.kt-ind'); tjek(!!ind && (ind.compareDocumentPosition(s) & 4) > 0, nv + ': »Materialer« står ikke efter Idas beskrivelse');
      aabnet = []; f.click(); await V(100); tjek(aabnet.length === 1 && aabnet[0] === 'materialer/' + h[2], nv + ': »Hent« åbnede ' + JSON.stringify(aabnet) + ', ikke materialer/' + h[2]);
      try { var sv = await fetch('materialer/' + h[2], { cache: 'no-store' }); var bt = new Uint8Array(await sv.arrayBuffer()); tjek(sv.ok && String.fromCharCode(bt[0], bt[1], bt[2], bt[3]) === '%PDF' && bt.length > 20000, nv + ': materialer/' + h[2] + ' er ikke en PDF (' + sv.status + ', ' + bt.length + ' byte)'); } catch (e) { tjek(false, nv + ': materialer/' + h[2] + ' kunne ikke hentes (' + e.message + ')'); }
    }
    /* Idas ord fra Studio (låsen »Alt kan rettes i Studio« 14/12): hver af flisens fire tekster gemt i Studio står hos kunden */
    var itS = rdItem('synlig'), glR = {}, NY = { f_mat: 'Prøvematerialer', f_matnavn: 'Prøvenavn på arket', f_matart: 'Prøvemærke', kn_hent: 'Prøvehent' };
    if (!itS) fejl.push('2.3: redskabet findes ikke til prøven af Idas ord'); else {
      Object.keys(NY).forEach(function (k) { glR[k] = itS['ret_' + k]; itS['ret_' + k] = NY[k]; });
      p = await side23(); var sR = p && p.querySelector('.kt-print'), tR = ren(sR && sR.textContent);
      Object.keys(NY).forEach(function (k) { tjek(tR.indexOf(NY[k]) > -1, '2.3: Idas gemte »' + k + '« står ikke i flisen hos kunden (' + tR.slice(0, 80) + ')'); });
      Object.keys(glR).forEach(function (k) { if (glR[k] === undefined) delete itS['ret_' + k]; else itS['ret_' + k] = glR[k]; }); }
    HTMLAnchorElement.prototype.click = glKlik;
  } catch (e) { fejl.push(hvor + 'prøven stoppede: ' + e.message); }
  if (fejl.length) fejl.forEach(function (f) { console.log('SELE KONTOPRINT FEJL ' + f); }), console.log('SELE KONTOPRINT FEJLET ' + fejl.length + ' ' + B);
  else console.log('SELE KONTOPRINT OK ' + B + ': ' + n + ' tjek — slukket som i dag; tændt står kontoudtoget til print som PDF under »Materialer« i 2.3, ikke i 2.4');
})();
