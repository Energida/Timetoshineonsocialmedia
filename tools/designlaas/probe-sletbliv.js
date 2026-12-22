/* SLETBLIV (REN FEJL 22/12, Ida: »når jeg sletter et opslag så ryger det i indbakken?«): »Slet opslaget« i kalenderens menu (og Idébankens) arkiverede opslaget — og kastede så kunden over i Indbakken (indbakkenAaben → showTab(23)).
   Prøven sletter fra Kalenderen, fra Idébanken og fra Indbakken og kræver: man står bagefter på samme side, opslaget er Arkiveret og væk fra kalenderen; i Indbakken gentegnes listen stadig. Opslagene står i »Brief i gang« med dato, så storyen »Opbygning til deling« (som bliver stående, lås 22/11) ikke blandes ind. Faldt på live 3933. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var aktiv = function () { return (document.querySelector('.screen.active') || {}).id || '?'; };
  var ja = async function () { var k = null; for (var w = 0; w < 30; w++) { await V(100); var m = document.getElementById('bsFlytMenu'); if (m && m.style.display !== 'none' && /Er du sikker/.test(m.textContent)) { k = m.querySelector('.bs-knap'); break; } } if (k) k.click(); else fejl.push('arket »Er du sikker?« kom ikke'); for (var w2 = 0; w2 < 30; w2++) { await V(100); if (!window.__ARK_JA && !document.body.classList.contains('brief-igang') && (document.querySelector('.screen.active') || {}).id !== 'screen7') break; } await V(600); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    var d = new Date(); d.setDate(d.getDate() + 3); var dag = datoDK(d);
    var lav = async function (titel, dato) { await ideAdd({ titel: titel, type: 'Reel', soejle: 'Produktet', status: dato ? 'Brief i gang' : 'Idé', dato: dato || null }); await V(1200); return IDEER.find(function (x) { return x.titel === titel; }) || {}; };
    var idag0 = datoDK(new Date()), ig = new Date(); ig.setDate(ig.getDate() - 1); var igaar = datoDK(ig);
    var a = await lav('Slettes i kalenderen', idag0);
    showTab(8); await V(800); T(aktiv() === 'screen8', 'Kalenderen kom ikke frem (' + aktiv() + ')');
    var synlig = function (rod, titel) { if (!rod) return false; var w = document.createTreeWalker(rod, NodeFilter.SHOW_TEXT), nd; while ((nd = w.nextNode())) { if (nd.nodeValue.indexOf(titel) > -1 && nd.parentElement && nd.parentElement.offsetParent !== null) return true; } return false; };
    T(synlig(document.getElementById('screen8'), 'Slettes i kalenderen'), 'Kalenderen: opslaget stod ikke synligt i kalenderen før sletningen (prøven prøver så intet)');
    ibSletFlise(a.id); await ja();
    T(aktiv() === 'screen8', 'Kalenderen: efter »Slet opslaget« står kunden på ' + (aktiv() === 'screen23' ? 'Indbakken' : aktiv()) + ' (skal blive i Kalenderen)');
    T(a.status === 'Arkiveret', 'Kalenderen: opslaget er ikke arkiveret (»' + a.status + '«)');
    var s8 = document.getElementById('screen8'); var hvorS = ''; if (s8) { var w = document.createTreeWalker(s8, NodeFilter.SHOW_TEXT); var nd; while ((nd = w.nextNode())) { if (nd.nodeValue.indexOf('Slettes i kalenderen') > -1) { var e = nd.parentElement, sti = []; for (var q = 0; q < 5 && e && e !== s8; q++) { sti.push((e.id ? '#' + e.id : e.tagName.toLowerCase()) + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + (e.offsetParent === null ? '(skjult)' : '')); e = e.parentElement; } hvorS += sti.join('<') + ' | '; } } }
    T(!hvorS, 'Kalenderen: det slettede opslag står stadig i kalenderen: ' + hvorS);
    var b = await lav('Slettes i Idébanken', null);
    showTab(2); await V(800);
    ibSletFlise(b.id); await ja();
    T(aktiv() === 'screen2', 'Idébanken: efter »Slet« står kunden på ' + (aktiv() === 'screen23' ? 'Indbakken' : aktiv()) + ' (skal blive i Idébanken)');
    /* BASEN I HUKOMMELSEN: kun content_ideer, kun de kæder, appen bruger */
    var RAEKKER = [], nr = 0, _from = sb.from.bind(sb);
    var kaede = function (op, vaerdi) {
      var f = [], q = {
        eq: function (k, x) { f.push([k, x]); return q; }, order: function () { return q; }, select: function () { return q; },
        single: function () { return q.then ? q : q; }, maybeSingle: function () { q._en = true; return q; },
        then: function (ok, nej) {
          var felt = function (r, k) { var m = /^(\w+)->>(\w+)$/.exec(k); return m ? (r[m[1]] ? r[m[1]][m[2]] : undefined) : r[k]; };
          var ram = RAEKKER.filter(function (r) { return f.every(function (p) { return String(felt(r, p[0])) === String(p[1]); }); }), data;
          var VENT = window.__DL_VENT || 0; if (VENT && !q._ventet) { q._ventet = true; return new Promise(function (r) { setTimeout(r, VENT); }).then(function () { return q.then(ok, nej); }); }
          if (op === 'insert') { var r = Object.assign({ id: 'dl-' + (++nr), brief: null, created_at: new Date(Date.now() + nr).toISOString() }, vaerdi); RAEKKER.push(r); data = q._en || q._ens ? r : r; return Promise.resolve({ data: JSON.parse(JSON.stringify(r)), error: null }).then(ok, nej); }
          if (op === 'update') { ram.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(vaerdi))); }); data = ram; }
          else if (op === 'delete') { RAEKKER = RAEKKER.filter(function (r) { return ram.indexOf(r) < 0; }); data = ram; }
          else data = q._en ? (ram[0] || null) : ram;
          return Promise.resolve({ data: JSON.parse(JSON.stringify(data)), error: null }).then(ok, nej);
        } };
      return q;
    };
    sb.from = function (t) { if (t !== 'content_ideer') return _from(t); return { select: function () { return kaede('select'); }, insert: function (x) { return kaede('insert', x); }, update: function (x) { return kaede('update', x); }, delete: function () { return kaede('delete'); } }; };
    /* BRIEFENS »Slet opslaget« fra alle veje ind: man lander på forsiden (Hjem, Idas lås 7/10) — aldrig på Indbakken (Ida 22/12: »når jeg sletter et opslag bliver jeg sendt til indbakken«) */
    var veje = [[8, 'Kalenderen', 'screen3'], [3, 'Hjem', 'screen3'], [2, 'Idébanken', 'screen3'], [23, 'Indbakken', 'screen3']];   /* Idas lås 7/10: efter »Slet opslaget« i briefen lander man på forsiden (Hjem) — aldrig på Indbakken */
    for (var vi = 0; vi < veje.length; vi++) {
      var vj = veje[vi], titelB = 'Brief slettes fra ' + vj[1];
      RAEKKER.push({ id: 'bs-' + vi, kode: currentKode, titel: titelB, type: 'Reel', soejle: 'Produktet', status: 'Brief i gang', dato: dag, brief: null, created_at: new Date().toISOString() });
      await refreshIdeer(); await V(1200);
      if (vj[0] === 23) { indbakkenAaben(); } else showTab(vj[0]); await V(800);
      var fra = aktiv(); openBriefSide('bs-' + vi); for (var w3 = 0; w3 < 40 && !(aktiv() === 'screen7' && String(BRIEF_ID) === 'bs-' + vi); w3++) await V(100); await V(800);
      T(aktiv() === 'screen7', 'Briefen fra ' + vj[1] + ' åbnede ikke (' + aktiv() + ')');
      await V(4500); for (var kv = 0; kv < 60 && typeof BRIEF_KLIKVAGT !== 'undefined' && Date.now() < BRIEF_KLIKVAGT; kv++) await V(100);   /* briefens klikvagt sluger tryk, mens den loader (som hos kunden: man trykker ikke, før briefen står) */
      if (window.innerWidth < 900 && typeof briefSletMobil === 'function' && vi % 2) { var kn = document.createElement('button'); briefSletMobil(kn); } else briefSlet();
      await ja(); await V(800);
      T(!RAEKKER.some(function (r) { return r.id === 'bs-' + vi; }), 'Briefen fra ' + vj[1] + ': opslaget blev ikke slettet');
      T(aktiv() === vj[2], 'Briefen fra ' + vj[1] + ' (' + fra + '): efter »Slet opslaget« står kunden på ' + (aktiv() === 'screen23' ? 'Indbakken' : aktiv()) + ' (skal være ' + vj[2] + ': forsiden, Idas lås 7/10)');
      var hk = ['brief-igang', 'brief-aaben', 'brief-overblik', 'b3-paa', 'brief-ud'].filter(function (k) { return document.body.classList.contains(k); });
      T(!hk.length, 'Briefen fra ' + vj[1] + ': briefens klasser hænger ved efter sletningen (' + hk.join(', ') + ')');
      var hb = ((document.getElementById('husBesked') || {}).textContent || ''); T(!/ikke gemt|ikke gemmes|kunne ikke/i.test(hb), 'Briefen fra ' + vj[1] + ': en fejlbesked efter sletningen: »' + hb + '«');
    }
    sb.from = _from;
    var c = await lav('Slettes i Indbakken', igaar);
    indbakkenAaben(); await V(800);
    T(synlig(document.getElementById('indbakkenWrap'), 'Slettes i Indbakken'), 'Indbakken: opslaget fra i går stod ikke i Indbakken før sletningen (prøven prøver så intet)'); var tegnet = 0, _ia = window.indbakkenAaben; window.indbakkenAaben = function () { tegnet++; return _ia.apply(this, arguments); }; try { indbakkenAaben = window.indbakkenAaben; } catch (e) {}
    ibSletFlise(c.id); await ja();
    T(aktiv() === 'screen23', 'Indbakken: efter »Slet« står kunden på ' + aktiv() + ' (skal blive i Indbakken)');
    T(tegnet > 0, 'Indbakken: listen blev ikke tegnet om efter sletningen (rækken skal forsvinde med det samme, Ida 11/12)');
    T(!synlig(document.getElementById('indbakkenWrap'), 'Slettes i Indbakken'), 'Indbakken: den slettede række står stadig i Indbakken (skal forsvinde med det samme, Ida 11/12)');
    window.indbakkenAaben = _ia; try { indbakkenAaben = _ia; } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  fejl.forEach(function (f) { console.log('SELE SLETBLIV FEJL ' + B + ': ' + f); });
  console.log('SELE SLETBLIV ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK ' + n) + ' ' + B + (fejl.length ? '' : ': man bliver, hvor man slettede'));
}, 2500);
