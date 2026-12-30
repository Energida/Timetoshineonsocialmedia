/* CRMLEAD (REN FEJL 30/12, Ida via Chef: »visningerne synkroniserer heller ikke«): Ida omdøbte statussen »Lead« til »Ikke kontaktet«; koden ledte stadig efter ordet »Lead«.
   Fanen Leads var tom, og Mails' »Alle kunder« rummede 161 leads. Prøven bygger en opdigtet liste, der ligner hendes (180 leads fra én kilde, kunder, gamle kunder, tom status, et gammelt »Lead«),
   med valgene som i basen (»Lead« omdøbt, ingen nøgler), og kræver samme kontakter i fanen Leads og samme grupper i Mails før og efter endnu en omdøbning og en genindlæsning.
   Kun opdigtede kontakter i selen; basen er en stub, intet sendes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, info = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var orgC, orgV, orgL, orgSb, orgG, orgF;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500);
    orgC = CUSTOMERS; orgV = CRM_VALG; orgL = CRM_VALG_LOFTE; orgSb = sb; orgG = window.vaneGemRow; orgF = window.fetchCustomers;
    /* valgene som i Idas række: »Lead« hedder »Ikke kontaktet« og er standard for nye; ingen nøgler */
    var vl = JSON.parse(JSON.stringify(crmValgStd()));
    vl.status.grupper.forEach(function (g) { g.valg.forEach(function (x) { delete x.k; if (x.n === 'Lead') x.n = 'Ikke kontaktet'; }); });
    vl.status.std = 'Ikke kontaktet';
    CRM_VALG = vl; CRM_VALG_LOFTE = Promise.resolve(); try { crmValgAnvend(true); } catch (e) {}
    var K = [], i;
    for (i = 0; i < 180; i++) K.push({ id: 'zL' + i, kunde: 'Bychef ' + i, status: 'Ikke kontaktet', source: 'Bychefer', email: 'by' + i + '@eksempel.invalid', produkt: '' });
    for (i = 0; i < 12; i++) K.push({ id: 'zA' + i, kunde: 'Kunde ' + i, status: i < 8 ? 'Aktiv' : 'Passiv', source: 'backstage', email: 'ku' + i + '@eksempel.invalid', produkt: 'YOU GOT THIS' });
    for (i = 0; i < 6; i++) K.push({ id: 'zG' + i, kunde: 'Gammel ' + i, status: 'Ikke kontaktet', source: 'Gamle kunder', email: 'ga' + i + '@eksempel.invalid', produkt: '' });
    for (i = 0; i < 5; i++) K.push({ id: 'zT' + i, kunde: 'Tom ' + i, status: '', source: 'backstage', email: 'to' + i + '@eksempel.invalid', produkt: '' });
    for (i = 0; i < 3; i++) K.push({ id: 'zO' + i, kunde: 'Gammelt lead ' + i, status: 'Lead', source: 'backstage', email: 'ol' + i + '@eksempel.invalid', produkt: '' });
    for (i = 0; i < 4; i++) K.push({ id: 'zK' + i, kunde: 'Kontaktet ' + i, status: 'Kontaktet', source: 'backstage', email: 'kt' + i + '@eksempel.invalid', produkt: '' });
    CUSTOMERS = K;
    var gemt = null; window.vaneGemRow = async function (sk, v) { if (sk === 'crm_valg') gemt = JSON.stringify(v); return true; };
    try { vaneGemRow = window.vaneGemRow; } catch (e) {}
    sb = { from: function () { var f = {}, op = 'sel', patch = null, head = false; var q = {
      select: function (a, o) { if (o && o.head) head = true; return q; }, update: function (p) { op = 'upd'; patch = p; return q; }, insert: function (r) { op = 'ins'; patch = r; window.__CRMLEAD_INS = r; return q; },
      eq: function (k, v) { f[k] = v; return q; }, in: function () { return q; }, limit: function () { return q; }, order: function () { return q; }, maybeSingle: function () { return q; },
      then: function (ok, no) { var r; var hit = CUSTOMERS.filter(function (c) { return Object.keys(f).every(function (k) { return String(c[k]) === String(f[k]); }); });
        if (op === 'upd') { hit.forEach(function (c) { Object.keys(patch).forEach(function (k) { c[k] = patch[k]; }); }); r = { data: hit.map(function (c) { return { id: c.id }; }), error: null }; }
        else if (op === 'ins') r = { data: [{ id: 'zNY' }], error: null };
        else r = head ? { count: hit.length, error: null } : { data: hit, error: null };
        return Promise.resolve(r).then(ok, no); } }; return q; } };
    var maal = function (tag) {
      var rk = []; try { rk = crmRaekker('').filter(function (r) { return /^c:z/.test(r.key); }); } catch (e) { info.push(tag + ' crmRaekker: ' + e.message); }
      var leads = rk.filter(function (r) { var a = false, b = false; try { a = crmTypeTil(r, 'leads'); } catch (e) {} try { b = crmOvMatch(r, 'leads'); } catch (e) {} return a && b; }).map(function (r) { return r.key.slice(2); }).sort();
      var alle = [], ml = []; try { alle = mailsModtagerIds('alle', {}).filter(function (x) { return /^z/.test(x); }).sort(); ml = mailsModtagerIds('leads', {}).filter(function (x) { return /^z/.test(x); }).sort(); } catch (e) { info.push(tag + ' Mails: ' + e.message); }
      return { leads: leads, alle: alle, ml: ml };
    };
    var tjekSaet = function (m, tag) {
      var by = m.leads.filter(function (x) { return /^zL/.test(x); }).length;
      tjek(by === 180, tag + ': fanen Leads viser ' + by + ' af de 180 leads fra Bychefer (»Lead« hedder nu »Ikke kontaktet«)');
      tjek(m.leads.filter(function (x) { return /^zO/.test(x); }).length === 3, tag + ': de gamle kontakter med »Lead« er ikke i fanen Leads');
      tjek(!m.leads.some(function (x) { return /^z[AKT]/.test(x); }), tag + ': fanen Leads rummer kunder, »Kontaktet« eller tom status');
      var lA = m.alle.filter(function (x) { return /^z[LGO]/.test(x); }).length;
      tjek(lA === 0, tag + ': Mails › Alle kunder rummer ' + lA + ' leads eller gamle kunder');
      tjek(!m.alle.some(function (x) { return /^zT/.test(x); }), tag + ': Mails › Alle kunder rummer kontakter med tom status');
      tjek(!m.alle.some(function (x) { return /^zK/.test(x); }), tag + ': Mails › Alle kunder rummer »Kontaktet« (et lead)');
      tjek(m.alle.filter(function (x) { return /^zA/.test(x); }).length === 12, tag + ': Mails › Alle kunder mangler kunder (' + m.alle.filter(function (x) { return /^zA/.test(x); }).length + ' af 12)');
      tjek(m.ml.filter(function (x) { return /^zL/.test(x); }).length === 180, tag + ': Mails › Leads i CRM har ' + m.ml.filter(function (x) { return /^zL/.test(x); }).length + ' af de 180 leads');
    };
    var m0 = maal('før'); tjekSaet(m0, 'før');
    info.push('før: Leads ' + m0.leads.length + ' · Alle kunder ' + m0.alle.length + ' · Leads i Mails ' + m0.ml.length);
    /* omdøb lead-statussen igen og en kundestatus */
    var ok1 = await crmValgOmdoeb('status', 'Ikke kontaktet', 'Nye emner'); await V(200);
    tjek(ok1 !== false, 'omdøbningen af »Ikke kontaktet« gik ikke igennem');
    var ok2 = await crmValgOmdoeb('status', 'Aktiv', 'I gang'); await V(200);
    tjek(ok2 !== false, 'omdøbningen af »Aktiv« gik ikke igennem');
    var m1 = maal('efter'); tjekSaet(m1, 'efter omdøbning');
    tjek(JSON.stringify(m1) === JSON.stringify(m0), 'efter omdøbning: ikke de samme kontakter i fanen Leads og grupperne i Mails som før');
    /* genindlæs: valgene, som de blev gemt */
    if (gemt) { var g = JSON.parse(gemt); CRM_VALG = Array.isArray(g) ? g[0] : g; try { crmValgAnvend(true); } catch (e) {} } else info.push('valgene blev ikke gemt');
    var m2 = maal('genindlæst'); tjekSaet(m2, 'genindlæst');
    tjek(JSON.stringify(m2) === JSON.stringify(m0), 'genindlæst: ikke de samme kontakter i fanen Leads og grupperne i Mails som før');
    /* et nyt lead får Idas eget navn */
    window.__CRMLEAD_INS = null; try { fetchCustomers = async function () { return CUSTOMERS; }; } catch (e) {}
    try { await nyIdeGem('Opdigtet nyt lead', 'lead'); } catch (e) { info.push('nyIdeGem: ' + e.message); }
    var st = window.__CRMLEAD_INS && window.__CRMLEAD_INS.status;
    tjek(st === 'Nye emner', 'et nyt lead fik status »' + st + '« — ikke Idas eget navn »Nye emner«');
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { CUSTOMERS = orgC; CRM_VALG = orgV; CRM_VALG_LOFTE = orgL; sb = orgSb; window.vaneGemRow = orgG; vaneGemRow = orgG; fetchCustomers = orgF; } catch (e) {}
  info.forEach(function (t) { console.log('SELE CRMLEAD INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE CRMLEAD FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE CRMLEAD ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': et omdøbt »Lead« er stadig et lead — fanen Leads, Mails\' grupper og nye leads følger Idas eget navn, før og efter omdøbning og genindlæsning'));
}, 600);
