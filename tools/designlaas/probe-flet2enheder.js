/* FLET2ENHEDER (Hans og Mette-testen 14/12, fund 1 DATATAB · Le Chef for Ida: »en kladde på enheden må aldrig skrive en ældre udgave oven i basen«).
   Kunden har kontoudtoget i 2.3 med farver fra 2.4 på enhed A. På enhed B omdøbes og flyttes aktiviteter (og en ny tilføjes) — B's rettelse står i basen.
   A har stadig sin gamle kladde (ikke genindlæst) og giver en farve i 2.4 → basen skal have B's rettelser OG A's farve. A sletter en aktivitet → kun den forsvinder.
   Begge enheder ændrer SAMME aktivitet (B navnet, A farven) → begge dele står. Genindlæsning af A → kladden viser basens nyeste.
   Mod en FALSK base i hukommelsen (intet rører den rigtige). Modprøvet: falder på 3680/3681 (A skrev hele listen tilbage), består med rettelsen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, glSb, l3, n3;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var DB = { lektion_svar_privat: [], skema_svar: [] }, SKREV = [];
  var fake = { auth: { getSession: function () { return Promise.resolve({ data: { session: { user: { id: 'u-prove' } } } }); } },
    from: function (t) { var q = { t: t, f: [], op: 'select', v: null };
      var kør = function () { var rows = (DB[t] = DB[t] || []).filter(function (r) { return q.f.every(function (f) { return String(r[f[0]]) === String(f[1]); }); });
        if (q.op === 'update') { rows.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(q.v))); }); if (rows.length) SKREV.push(t); return { data: JSON.parse(JSON.stringify(rows)), error: null }; }
        if (q.op === 'insert') { DB[t].push(JSON.parse(JSON.stringify(q.v))); SKREV.push(t); return { data: [q.v], error: null }; }
        if (q.op === 'upsert') { var v = JSON.parse(JSON.stringify(q.v)), hit = DB[t].filter(function (r) { return r.bruger_id === v.bruger_id && String(r.lektion_id) === String(v.lektion_id); })[0];
          if (hit) Object.assign(hit, v); else DB[t].push(v); SKREV.push(t + ':' + v.lektion_id); return { data: [{ id: 1 }], error: null }; }
        return { data: JSON.parse(JSON.stringify(rows)), error: null }; };
      var api = { select: function () { return api; }, eq: function (k, v) { q.f.push([k, v]); return api; }, limit: function () { return api; }, order: function () { return api; },
        update: function (v) { q.op = 'update'; q.v = v; return api; }, insert: function (v) { q.op = 'insert'; q.v = v; return api; }, upsert: function (v) { q.op = 'upsert'; q.v = v; return api; },
        maybeSingle: function () { var r = kør(); return Promise.resolve({ data: r.data[0] || null, error: null }); }, then: function (a, b) { return Promise.resolve(kør()).then(a, b); } };
      return api; } };
  var basen = function () { var r = DB.lektion_svar_privat.filter(function (x) { return String(x.lektion_id) === String(l3.id); })[0] || DB.skema_svar.filter(function (x) { return x.skema === 'lektion_svar_' + l3.id; })[0];
    return rdJson(r && r.svar ? r.svar[n3] : ''); };
  var post = function (d, id) { return (d.p || []).filter(function (x) { return String(x.id) === id; })[0] || null; };
  var B_retter = function (fn) { var r = DB.lektion_svar_privat.filter(function (x) { return String(x.lektion_id) === String(l3.id); })[0] || DB.skema_svar.filter(function (x) { return x.skema === 'lektion_svar_' + l3.id; })[0];
    var d = rdJson(r.svar[n3]); fn(d); r.svar = Object.assign({}, r.svar); r.svar[n3] = JSON.stringify(d); };
  var vent = async function () { await V(150); for (var i = 0; i < 40; i++) { try { var ps = Object.keys(SVAR_KOE).map(function (k) { return SVAR_KOE[k]; }); await Promise.all(ps); } catch (e) {} await V(50); if (!Object.keys(ovelseLsHent('usendt')).length) break; } await V(100); };
  var nulstil = function () { try { var kl = ovelseKladdeHent(); delete kl[l3.id]; localStorage.setItem(ovelseKladdeKey(), JSON.stringify(kl)); ['usendt', 'beroert', 'grundlag'].forEach(function (x) { var o = ovelseLsHent(x); delete o[l3.id]; ovelseLsGem(x, o); }); } catch (e) {} };
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { glSb = sb; sb = fake; } catch (e) { throw new Error('kan ikke sætte prøvebasen'); }
    try { window.ovelseServerAuto = function () {}; } catch (e) {}
    OEVELSER_DB = OEVELSER_DB || {}; if (!OEVELSER_DB['3-3']) OEVELSER_DB['3-3'] = [{ id: 'kontoudtog_synlig', type: 'synlig', spm: 'Hvad brugte du tiden på?', besk: '' }];
    if (!OEVELSER_DB['3-4']) OEVELSER_DB['3-4'] = [{ id: 'kontoudtog_farver', type: 'farve', spm: 'Hvordan påvirkede aktiviteterne din energi?', besk: '' }]; oevelserFlet();
    l3 = rdLek('synlig'); if (!l3) throw new Error('fandt ikke 2.3'); var i3 = l3.ovelse.findIndex(function (x) { return x && x.type === 'synlig'; }); n3 = ovNoegle(l3, i3);
    try { OVELSE = null; } catch (e) {}
    nulstil();
    var d1 = rdPlus(rdIdag(), -2), d2 = rdPlus(rdIdag(), -1);
    var S0 = JSON.stringify({ dage: [d1, d2], p: [
      { id: 'k1', d: d1, t: 'Gjorde mig klar', fra: 420, til: 480, tid: '07.00–08.00', kat: 'Driftsudgifter' },
      { id: 'k2', d: d1, t: 'Betjente kunder', fra: 540, til: 600, tid: '09.00–10.00', kat: 'Arbejde', f: 'r' },
      { id: 'k3', d: d1, t: 'Spiste aftensmad', fra: 1080, til: 1140, tid: '18.00–19.00', kat: 'Måltider og pauser', f: 'g' },
      { id: 'k4', d: d2, t: 'Læste', fra: 1200, til: 1260, tid: '20.00–21.00', kat: 'Fritid og tid til dig selv' },
      { id: 'k5', d: d2, t: 'Trænede', fra: 1020, til: 1080, tid: '17.00–18.00', kat: 'Fritid og tid til dig selv' } ] });
    /* enhed A: kontoudtoget står i basen og på enheden, som efter en indlæsning */
    var række = { kode: currentKode, navn: CURRENT_NAVN || '', skema: 'lektion_svar_' + l3.id, svar: {} }; række.svar[n3] = S0;
    DB.skema_svar.push(JSON.parse(JSON.stringify(Object.assign({}, række, { svar: oevIdaSer(l3.id) ? række.svar : {} }))));
    if (!oevIdaSer(l3.id)) DB.lektion_svar_privat.push({ bruger_id: 'u-prove', lektion_id: l3.id, svar: JSON.parse(JSON.stringify(række.svar)) });
    KURSUS_SVAR[l3.id] = {}; KURSUS_SVAR[l3.id][n3] = S0;
    if (typeof svarKladdeMedBasen === 'function') svarKladdeMedBasen(l3.id, KURSUS_SVAR[l3.id]);
    /* 1 · A giver »Gjorde mig klar« rød i 2.4 */
    tjek(k24SkrivPost('k1', 'r') !== false, 'A kunne ikke give en farve (k24SkrivPost)'); await vent();
    tjek((post(basen(), 'k1') || {}).f === 'r', 'A\'s første farve nåede ikke basen');
    /* 2 · enhed B retter i 2.3: omdøber den røde, flytter den grønne og tilføjer en ny */
    B_retter(function (d) { post(d, 'k2').t = 'Var til møde med leverandøren'; var k3 = post(d, 'k3'); k3.fra = 1140; k3.til = 1200; k3.tid = '19.00–20.00'; d.p.push({ id: 'k6', d: d2, t: 'Fik besøg', fra: 900, til: 960, tid: '15.00–16.00', kat: 'Familie og sociale aftaler' }); });
    /* 3 · A (stadig med sin gamle kladde) giver »Læste« grøn */
    tjek(k24SkrivPost('k4', 'g') !== false, 'A kunne ikke give den anden farve'); await vent();
    var b = basen();
    tjek((post(b, 'k2') || {}).t === 'Var til møde med leverandøren', 'DATATAB: B\'s omdøbning er væk efter A\'s farve (basen: »' + (post(b, 'k2') || {}).t + '«)');
    tjek((post(b, 'k2') || {}).f === 'r', 'den omdøbte aktivitet mistede sin røde farve');
    tjek((post(b, 'k3') || {}).fra === 1140 && (post(b, 'k3') || {}).f === 'g', 'DATATAB: B\'s flytning af »Spiste aftensmad« er væk, eller farven mistet');
    tjek(!!post(b, 'k6'), 'DATATAB: B\'s nye aktivitet »Fik besøg« er væk');
    tjek((post(b, 'k4') || {}).f === 'g' && (post(b, 'k1') || {}).f === 'r', 'A\'s farver står ikke i basen');
    tjek((b.p || []).length === 6, 'basen har ' + (b.p || []).length + ' aktiviteter, ikke 6');
    var vis = rdSvar('synlig'); tjek((post(vis, 'k2') || {}).t === 'Var til møde med leverandøren' && !!post(vis, 'k6'), 'A viser ikke B\'s rettelser efter sit gem');
    /* 4 · samme aktivitet på begge: B omdøber »Læste«, A (uvidende) sletter »Trænede« og giver »Læste« gul */
    B_retter(function (d) { post(d, 'k4').t = 'Læste en bog'; });
    try { var kl = ovelseKladdeHent(), sv = Object.assign({}, KURSUS_SVAR[l3.id] || {}, kl[l3.id] || {}), dd = rdJson(sv[n3]); dd.p = dd.p.filter(function (x) { return x.id !== 'k5'; }); kl[l3.id] = Object.assign({}, kl[l3.id] || {}); kl[l3.id][n3] = JSON.stringify(dd); localStorage.setItem(ovelseKladdeKey(), JSON.stringify(kl)); ovelseBeroert(l3.id, n3); } catch (e) { tjek(false, 'kunne ikke slette på A: ' + e.message); }
    k24SkrivPost('k4', 'y'); await vent();
    b = basen();
    tjek(!post(b, 'k5'), 'A\'s sletning af »Trænede« nåede ikke basen');
    tjek((post(b, 'k4') || {}).t === 'Læste en bog' && (post(b, 'k4') || {}).f === 'y', 'samme aktivitet: B\'s navn og A\'s farve står ikke begge (' + JSON.stringify(post(b, 'k4')) + ')');
    tjek(!!post(b, 'k6') && (post(b, 'k2') || {}).t === 'Var til møde med leverandøren', 'DATATAB: tidligere rettelser fra B forsvandt ved A\'s sletning');
    /* 5 · genindlæsning af A efter endnu en rettelse på B: kladden viser basens nyeste */
    B_retter(function (d) { post(d, 'k1').t = 'Gjorde mig klar til dagen'; });
    var r5 = DB.lektion_svar_privat.filter(function (x) { return String(x.lektion_id) === String(l3.id); })[0] || DB.skema_svar.filter(function (x) { return x.skema === 'lektion_svar_' + l3.id; })[0];
    KURSUS_SVAR[l3.id] = JSON.parse(JSON.stringify(r5.svar));
    tjek(typeof svarKladdeMedBasen === 'function', 'indlæsningen fletter ikke kladden med basen (svarKladdeMedBasen findes ikke)');
    try { svarKladdeMedBasen(l3.id, r5.svar); } catch (e) {}
    vis = rdSvar('synlig'); tjek((post(vis, 'k1') || {}).t === 'Gjorde mig klar til dagen' && (post(vis, 'k1') || {}).f === 'r', 'efter genindlæsning viser A ikke B\'s nyeste navn (»' + (post(vis, 'k1') || {}).t + '«)');
    tjek(SKREV.every(function (x) { return x === 'skema_svar' || x === 'lektion_svar_privat:' + l3.id; }), 'der blev skrevet andre steder end kundens egen 2.3-række: ' + SKREV.join(', '));
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  try { if (glSb !== undefined) sb = glSb; nulstil(); } catch (e) {}
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE FLET2ENHEDER FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE FLET2ENHEDER OK ' + B + ' (' + n + ' tjek)');
})();
