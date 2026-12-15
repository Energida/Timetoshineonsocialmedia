/* AKTFS (Ida 14/12: »Send én besked med titlen ›Nyt aktivitetsforslag‹ … Vis kun forslagets navn og kategori« · »Jeg publicerer det med ›Føj til fælles forslag‹. Først derefter bliver den redigerede version et valg for alle kunder«).
   I Backstage, mod en FALSK base i hukommelsen (intet rører den rigtige): Indbakken viser »Nyt aktivitetsforslag« med KUN navn og kategori (aldrig kunden eller datoen);
   »Føj til fælles forslag« (dobbelttryk) skriver ÉN gang og KUN rækken akt:kontoudtog — aldrig Idas 2.3-række med hendes tekst; navnet kan gøres generelt og kategorien vælges;
   forslaget forsvinder fra Indbakken og står i alle kunders aktivitetsvalg; »Slet« fjerner det uden at føje det til. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ', glSb;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var DB = { skema_svar: [
      { kode: 'KUNDEA-PRV', navn: 'config', skema: 'aktforslag', svar: { liste: [{ id: 'fA1', navn: 'Gik med hunden', kat: 'Driftsudgifter', dato: '13.12.2026' }] } },
      { kode: 'KUNDEB-PRV', navn: 'config', skema: 'aktforslag', svar: { liste: [{ id: 'fB1', navn: 'Ryddede op i garagen', kat: 'Fritid og tid til dig selv', dato: '12.12.2026' }] } },
      { kode: 'KUNDEB-PRV', navn: 'config', skema: 'beskeder', svar: { liste: [{ id: 'b1', t: 'hej', fra: 'kunde' }] } } ], lektion_oevelser: [{ lektion_id: '3-3', spm: [{ type: 'synlig', ret_ind: 'Idas tekst' }] }] }, SKREV = [];
  var fake = { from: function (t) { var q = { t: t, f: [], op: 'select', v: null };
      var kør = function () { var rows = (DB[t] = DB[t] || []).filter(function (r) { return q.f.every(function (f) { return String(r[f[0]]) === String(f[1]); }); });
        if (q.op === 'update') { if (rows.length) SKREV.push(t + ':' + JSON.stringify(q.f)); rows.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(q.v))); }); return { data: rows.map(function (r) { return r; }), error: null }; }
        if (q.op === 'insert') { SKREV.push(t + ':insert:' + (q.v.lektion_id || q.v.skema)); DB[t].push(JSON.parse(JSON.stringify(q.v))); return { data: [q.v], error: null }; }
        return { data: JSON.parse(JSON.stringify(rows)), error: null }; };
      var api = { select: function () { return api; }, eq: function (k, v) { q.f.push([k, v]); return api; }, limit: function () { return api; }, order: function () { return api; },
        update: function (v) { q.op = 'update'; q.v = v; return api; }, insert: function (v) { q.op = 'insert'; q.v = v; return api; },
        maybeSingle: function () { var r = kør(); return Promise.resolve({ data: r.data[0] || null, error: null }); }, then: function (a, b) { return Promise.resolve(kør()).then(a, b); } };
      return api; } };
  try {
    await V(3000);
    try { glSb = sb; sb = fake; } catch (e) { throw new Error('kan ikke sætte prøvebasen'); }
    try { AKT_DB = null; AKT_DB_HENTET = false; } catch (e) { throw new Error('den fælles liste findes ikke (AKT_DB)'); }
    var h = await aktIndbakkeHtml(false), d = document.createElement('div'); d.innerHTML = h;
    tjek(/Nyt aktivitetsforslag/.test(d.textContent), hvor + 'Indbakken har ingen »Nyt aktivitetsforslag«');
    tjek(/Gik med hunden/.test(d.textContent) && /Driftsudgifter|Praktiske opgaver/.test(d.textContent) && /Ryddede op i garagen/.test(d.textContent), hvor + 'forslagets navn og kategori står ikke i Indbakken');
    tjek(!/KUNDEA|KUNDEB|13\.12|12\.12|hej/.test(d.textContent + h), hvor + 'Indbakken viser kunden, datoen eller en besked sammen med forslaget');
    var ovs = d.querySelector('.ib2-ovs, h2'); tjek(!!ovs && ovs.textContent.trim() === 'Nyt aktivitetsforslag', hvor + 'overskriften har en tæller eller andet end »Nyt aktivitetsforslag«: »' + (ovs ? ovs.textContent.trim() : '') + '«');
    tjek(!d.querySelector('select, .ib2-ddw, .hf-rul') && !/Vælg/.test(d.textContent), hvor + 'fliserne har stadig en »Vælg«-dropdown');
    var fls = [].filter.call(d.querySelectorAll('[onclick]'), function (e) { return /aktFsAabn\('fA1'\)/.test(e.getAttribute('onclick')); }); tjek(fls.length === 1, hvor + 'et tryk på flisen åbner ikke kortet');
    aktFsAabn('fA1'); await V(150);
    var p = document.querySelector('#aktPop .akt-pop'); tjek(!!p && /Føj til fælles forslag/.test(p.textContent), hvor + '»Føj til fælles forslag« åbner ikke');
    var f = document.getElementById('aktFelt'); tjek(!!f && f.value === 'Gik med hunden', hvor + 'navnet kan ikke gøres mere generelt (feltet mangler)');
    f.value = 'Gik tur med hunden'; f.dispatchEvent(new Event('input', { bubbles: true }));
    var sel = p.querySelector('select'); sel.value = 'Fritid og tid til dig selv'; sel.dispatchEvent(new Event('change', { bubbles: true })); await V(100);
    var k = document.querySelector('#aktPop .akt-k.r'); k.click(); k.click(); await V(500);
    var lo = SKREV.filter(function (x) { return /^lektion_oevelser/.test(x); });
    tjek(lo.length === 1 && /akt:kontoudtog/.test(lo[0]), hvor + '»Føj til fælles forslag« (dobbelttryk) skrev ' + lo.length + ' gange: ' + lo.join(' · '));
    tjek(!SKREV.some(function (x) { return /3-3/.test(x); }) && JSON.stringify(DB.lektion_oevelser[0].spm) === JSON.stringify([{ type: 'synlig', ret_ind: 'Idas tekst' }]), hvor + 'Idas 2.3-række blev skrevet om');
    var fri = (AKT_DB.kat || []).find(function (x) { return x.navn === 'Fritid og tid til dig selv'; }), dr = (AKT_DB.kat || []).find(function (x) { return x.navn === 'Driftsudgifter' || x.navn === 'Praktiske opgaver'; });   /* AKTKAT7 (Idas klik 15/12): de syv navne */
    tjek(!!fri && fri.akt.filter(function (x) { return x === 'Gik tur med hunden'; }).length === 1 && dr && dr.akt.indexOf('Gik med hunden') < 0, hvor + 'den redigerede version står ikke én gang under den valgte kategori');
    tjek(aktLinjer('Fritid og tid til dig selv').indexOf('Gik tur med hunden') > -1, hvor + 'forslaget står ikke i kundernes aktivitetsvalg efter publiceringen');
    tjek(!document.querySelector('#aktPop'), hvor + 'vinduet lukker ikke efter »Føj til fælles forslag«');
    h = await aktIndbakkeHtml(false); tjek(!/Gik med hunden/.test(h), hvor + 'forslaget står stadig i Indbakken efter publiceringen');
    aktFsAabn('fB1'); await V(150); var sl = [].filter.call(document.querySelectorAll('#aktPop button'), function (b) { return b.textContent.trim() === 'Slet'; });
    tjek(sl.length === 1, hvor + 'kortet har ingen »Slet«'); if (sl.length) { sl[0].click(); sl[0].click(); await V(500); } h = await aktIndbakkeHtml(false);
    tjek(!document.querySelector('#aktPop'), hvor + 'kortet lukker ikke efter »Slet«');
    tjek(!/Ryddede op/.test(h) && aktLinjer('Fritid og tid til dig selv').indexOf('Ryddede op i garagen') < 0, hvor + '»Slet« fjerner ikke forslaget, eller føjer det til listen');
    tjek(!SKREV.some(function (x) { return /^skema_svar/.test(x); }), hvor + 'Backstage skrev i kundernes rækker');
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + e.message); }
  try { if (glSb !== undefined) sb = glSb; AKT_DB = null; AKT_DB_HENTET = false; aktFsLuk(); } catch (e) {}
  console.log(fejl.length ? fejl.map(function (f) { return 'SELE AKTFS FEJL ' + f; }).join(' | ') : 'SELE AKTFS OK ' + B + ' (' + n + ' tjek)');
})();
