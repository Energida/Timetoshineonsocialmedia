/* MOEDEBOOKET (Ida 30/12 via Chef): statussen »Møde booket« i »I gang« lige efter »Kontaktet«, (Idas egen status som lead er EGENSTATUS, på egen gren).
   Valgene som i Idas række crm_valg (MÅLT af Chef 30/12): »Lead« hedder »Ikke kontaktet«, »DIY sendt« hedder »YGT sendt«, ingen nøgler gemt — plus »Møde booket« med nøglen.
   Kræver: »Møde booket« er et lead i Mails og aldrig i »Alle kunder«; kunderne står stadig i »Alle kunder«; standardlisten har den rigtige rækkefølge og farve;
   nøglerne er de forventede. Skriver nøglerne som INFO til Chef. Kun opdigtede kontakter, basen er en stub, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, info = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var orgC, orgV, orgL;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1200);
    orgC = CUSTOMERS; orgV = CRM_VALG; orgL = CRM_VALG_LOFTE;
    /* 1 · standardlisten */
    var sd = crmValgStd().status.grupper, ig = sd.find(function (g) { return g.navn === 'I gang'; }) || { valg: [] };
    var igN = ig.valg.map(function (x) { return x.n; });
    tjek(igN[0] === 'Kontaktet' && igN[1] === 'Møde booket', 'standardlisten: »I gang« starter med ' + JSON.stringify(igN.slice(0, 2)) + ', ikke Kontaktet, Møde booket');
    var mb = ig.valg.find(function (x) { return x.n === 'Møde booket'; });
    tjek(!!mb && mb.f === 'orange', 'standardlisten: »Møde booket« mangler eller er ikke orange');
    var fs = (sd[0] || { valg: [] }).valg.map(function (x) { return x.n; });
    tjek(fs.indexOf('Kontaktet') < 0, 'standardlisten: »Kontaktet« ligger stadig i »Før start«');
    /* 2 · valgene som i Idas række */
    var R = function (n, f, a) { var o = { n: n, f: f }; if (a) o.arkiv = true; return o; };
    var vl = { id: 'valg', v: 1, status: { std: 'Ikke kontaktet', grupper: [
      { navn: 'Før start', valg: [R('Ikke sendt', 'gra', 1), R('Ikke kontaktet', 'lilla'), R('Ikke igang', 'gra', 1)] },
      { navn: 'I gang', valg: [R('Kontaktet', 'gul'), { n: 'Møde booket', f: 'orange', k: 'møde booket' }, R('Passiv', 'gul'), R('YGT sendt', 'gul', 1), R('DIY igang', 'orange', 1), R('Aktiv', 'gron')] },
      { navn: 'Færdig', valg: [R('Afsluttet', 'bla')] } ] }, produkt: JSON.parse(JSON.stringify(crmValgStd().produkt)) };
    CRM_VALG = vl; CRM_VALG_LOFTE = Promise.resolve(); try { crmValgAnvend(true); } catch (e) { info.push('crmValgAnvend: ' + e.message); }
    var forv = { 'Ikke sendt': 'ikke sendt', 'Ikke kontaktet': 'lead', 'Ikke igang': 'ikke igang', 'Kontaktet': 'kontaktet', 'Møde booket': 'møde booket', 'Passiv': 'passiv', 'YGT sendt': 'diy sendt', 'DIY igang': 'diy igang', 'Aktiv': 'aktiv', 'Afsluttet': 'afsluttet' };
    var nk = []; Object.keys(forv).forEach(function (nv) { var k = ''; try { k = crmStNoegle(nv); } catch (e) {} nk.push(nv + '=' + (k || '(ingen)')); tjek(k === forv[nv], 'nøglen for »' + nv + '« er »' + k + '«, ikke »' + forv[nv] + '«'); });
    info.push('nøgler: ' + nk.join(' · '));
    /* 3 · Mails' grupper */
    var K = [], i, P = function (p, st, ant, src) { for (var j = 0; j < ant; j++) K.push({ id: p + j, kunde: p + ' ' + j, status: st, source: src || 'backstage', email: p.toLowerCase() + j + '@eksempel.invalid', produkt: '' }); };
    P('zMB', 'Møde booket', 4); P('zKT', 'Kontaktet', 2); P('zIK', 'Ikke kontaktet', 5);
    P('zAK', 'Aktiv', 3); P('zPA', 'Passiv', 2); P('zAF', 'Afsluttet', 2); P('zYG', 'YGT sendt', 2); P('zDI', 'DIY igang', 2); P('zGK', 'Ikke kontaktet', 2, 'Gamle kunder');
    CUSTOMERS = K;
    var alle = [], ld = []; try { alle = mailsModtagerIds('alle', {}).filter(function (x) { return /^z/.test(x); }); ld = mailsModtagerIds('leads', {}).filter(function (x) { return /^z/.test(x); }); } catch (e) { info.push('Mails: ' + e.message); }
    var tael = function (l, p) { return l.filter(function (x) { return x.indexOf(p) === 0; }).length; };
    tjek(tael(alle, 'zMB') === 0, 'Mails › Alle kunder rummer ' + tael(alle, 'zMB') + ' med »Møde booket«');
    tjek(tael(ld, 'zMB') === 4, 'Mails › Leads i CRM har ' + tael(ld, 'zMB') + ' af 4 med »Møde booket«');
    tjek(tael(alle, 'zKT') === 0 && tael(ld, 'zKT') === 2, '»Kontaktet« er ikke længere et lead (Alle ' + tael(alle, 'zKT') + ' · Leads ' + tael(ld, 'zKT') + ')');
    tjek(tael(ld, 'zIK') === 5 && tael(alle, 'zIK') === 0, '»Ikke kontaktet« er ikke længere et lead');
    tjek(tael(alle, 'zAK') === 3 && tael(alle, 'zPA') === 2 && tael(alle, 'zAF') === 2, 'Mails › Alle kunder mangler Aktiv, Passiv eller Afsluttet');
    tjek(tael(alle, 'zYG') === 2 && tael(ld, 'zYG') === 0, '»YGT sendt« (det omdøbte »DIY sendt«) blev et lead (Alle ' + tael(alle, 'zYG') + ' · Leads ' + tael(ld, 'zYG') + ')');
    tjek(tael(alle, 'zDI') === 2 && tael(ld, 'zDI') === 0, '»DIY igang« blev et lead');
    tjek(tael(alle, 'zGK') === 0 && tael(ld, 'zGK') === 0, 'gamle kunder er kommet i Alle kunder eller Leads');
    /* 4 · uden Idas række (standardlisten): »Møde booket« er et lead */
    CRM_VALG = null; try { crmValgAnvend(true); } catch (e) {}
    var a2 = [], l2 = []; try { a2 = mailsModtagerIds('alle', {}).filter(function (x) { return /^zMB/.test(x); }); l2 = mailsModtagerIds('leads', {}).filter(function (x) { return /^zMB/.test(x); }); } catch (e) {}
    tjek(a2.length === 0 && l2.length === 4, 'med standardlisten: »Møde booket« er ikke et lead (Alle ' + a2.length + ' · Leads ' + l2.length + ')');
    info.push('Alle kunder ' + alle.length + ' · Leads ' + ld.length);
  } catch (e) { tjek(false, 'scriptfejl: ' + (e && e.message)); }
  try { CUSTOMERS = orgC; CRM_VALG = orgV; CRM_VALG_LOFTE = orgL; crmValgAnvend(true); } catch (e) {}
  info.forEach(function (t) { console.log('SELE MOEDEBOOKET INFO ' + B + ': ' + t); });
  fejl.forEach(function (t, i) { console.log('SELE MOEDEBOOKET FUND ' + B + ' ' + (i + 1) + ': ' + t); });
  console.log('SELE MOEDEBOOKET ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + n + ' ' + B + ': »Møde booket« ligger efter »Kontaktet« og er et lead; kunderne står i Alle kunder'));
}, 600);
