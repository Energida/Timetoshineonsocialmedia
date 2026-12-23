/* OFFLINESTORY (1:1 af GAMLEOPSLAG 23/12 · Le Chef: »skriv den i fejlloggen som ÅBEN, og tag den efter FTFREDNING«): planlægger kunden et opslag uden net, får storyen forOpslag = opslagets
   lokale id. Når nettet er tilbage og opslaget får sit rigtige id, skal storyen følge med — i IDEER og i det, der skrives i basen —, ellers hører storyen ikke længere til opslaget.
   Prøven: uden net planlægges et opslag (storyen kommer af sig selv), så kommer nettet → storyen peger på opslagets nye id; begge rækkefølger i køen (opslaget først / storyen først). Selens egne data. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); return ok; };
  var net = true; try { Object.defineProperty(navigator, 'onLine', { configurable: true, get: function () { return net; } }); } catch (e) {}
  var LOG = [], UNIK = 0, FALD = false, s0 = 0, skrevetFra = function () { return LOG.slice(s0); };   /* brief.forOpslag i alt, der skrives i content_ideer */
  var storyFor = function (id) { return (IDEER || []).filter(function (x) { return x && /^story$/i.test(String(x.type || '')) && x.brief && String(x.brief.forOpslag || '') === String(id); }); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { var f0 = sb.from.bind(sb); sb.from = function (t) { var q = f0(t); if (t !== 'content_ideer') return q;   /* selens base er en Proxy: der lægges en Proxy udenom, der læser hver skrivning; selens id er Date.now(), så to rækker i samme millisekund fik samme id — her får hver indsat række sit eget, som i basen */
      return new Proxy(q, { get: function (m, n) { var v = q[n]; if (n === 'insert' || n === 'update' || n === 'upsert') return function (row) { try { if (n === 'insert') [].concat(row || []).forEach(function (r) { if (r && !r.id) r.id = 'ost-' + (++UNIK); }); } catch (e) {} try { [].concat(row || []).forEach(function (r) { if (r && r.brief && r.brief.forOpslag) LOG.push(String(r.brief.forOpslag)); }); } catch (e) {} if (n === 'insert' && FALD && [].concat(row || []).some(function (r) { return r && !/^story$/i.test(String(r.type || '')); })) { FALD = false; var res = v.apply(null, arguments); net = false; return res; }   /* nettet falder lige efter opslagets insert (1:1 af OFFLINESTORY) */
        return v.apply(null, arguments); }; return v; } }); }; } catch (e) {}
    for (var runde = 0; runde < 3; runde++) {
      var navn = runde === 2 ? 'nettet falder lige efter opslagets insert' : runde ? 'storyen først i køen' : 'opslaget først i køen';
      var d = new Date(); d.setDate(d.getDate() + 3 + runde); var iso = huIso(d);
      net = false; s0 = LOG.length;
      var op = await ideAdd({ titel: 'OS offline ' + runde + ' ' + B, type: 'Reel', soejle: '', status: 'Planlagt', dato: iso, brief: { tid: '12:00' } });
      T(!!op, navn + ': opslaget blev ikke lavet uden net — prøven måler ikke det, den skal');
      if (!op) continue;
      var gl = String(op.id);
      for (var w = 0; w < 30 && !storyFor(gl).length; w++) await V(300);
      var st = storyFor(gl);
      T(st.length === 1, navn + ': uden net fik opslaget ' + st.length + ' storyer (skal være 1) — prøven måler ikke det, den skal');
      if (runde >= 1 && st[0]) { var k = ideKoeLaes(), k2 = {}; k2[String(st[0].id)] = k[String(st[0].id)]; Object.keys(k).forEach(function (x) { if (!(x in k2)) k2[x] = k[x]; }); ideKoeSkriv(k2); }
      net = true; FALD = runde === 2; try { await ideKoeSend(); } catch (e) {} await V(1500);
      if (runde === 2) { var kq = ideKoeLaes(), sq = st[0] && kq[String(st[0].id)]; T(!net, navn + ': nettet faldt ikke — prøven måler ikke det, den skal'); T(!!(sq && sq.brief && String(sq.brief.forOpslag) === String(op.id)), navn + ': rettelsen af storyen blev ikke lagt i køen (basen beholder opslagets lokale id)'); net = true; try { await ideKoeSend(); } catch (e) {} await V(1500); }
      var nyId = String(op.id);
      T(nyId !== gl, navn + ': opslaget fik ikke sit rigtige id, da nettet kom — prøven måler ikke det, den skal');
      T(storyFor(nyId).length === 1, navn + ': storyen peger ikke på opslagets nye id (' + storyFor(nyId).length + ' storyer på det nye, ' + storyFor(gl).length + ' på det lokale)');
      var skrevet = skrevetFra(); T(skrevet.indexOf(nyId) > -1 && skrevet.lastIndexOf(gl) < skrevet.lastIndexOf(nyId), navn + ': basen fik ikke storyen med opslagets nye id (skrevet: ' + (skrevet.join(',') || 'intet') + ')');
      T(Object.keys(ideKoeLaes()).length === 0, navn + ': køen er ikke tom efter nettet kom (' + Object.keys(ideKoeLaes()).length + ')');
    }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE OFFLINESTORY ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') : 'OK ' + n + ' ' + B + ': storyen følger opslaget, når det får sit rigtige id'));
}, 3000);
