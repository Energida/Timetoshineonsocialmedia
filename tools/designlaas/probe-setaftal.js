/* SPÆRRE SETAFTAL (Le Chef 18/12 efter Idas »nu har jeg fx lige oploadet en ny version af 2.8 - og så nulstilles antal personer der har set den???« — hun læser tallet som »har set«).
   Studio viser »Set af N · færdige M«: »Set af« = de rigtige kunder, der har ÅBNET lektionen (lektion_visdage; en færdig kunde fra før visdage-tællingen tæller med), »færdige« = lektion_set_<id>.
   Prøven fodrer bf3DataHent med en prøvebase (to kunder har åbnet 3-8, ingen er færdige; 3-7: én har åbnet, to er færdige; testkoder tæller ikke) og kræver teksten i Studios lektionsrække (bf3LekTal)
   og i Data-fanens lektionsflise (bf3DataTegn). Faldt på 3839 (»set af 0«), består med rettelsen. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  var ren = function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); };
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {}
    ['3-7', '3-8'].forEach(function (id) { if (!KURSUS_LEKTIONER.some(function (x) { return x.id === id; })) { var m = KURSUS_MODULER[KURSUS_MODULER.length - 1]; var l = { id: id, titel: 'PRØVE ' + id, video: 'https://vimeo.com/1' }; m.lektioner.push(l); KURSUS_LEKTIONER.push(l); } });
    VIRKSOMHEDSKODER.PRVKUNDEA = { type: 'kursus', virksomhed: 'Prøve A' }; VIRKSOMHEDSKODER.PRVKUNDEB = { type: 'kursus', virksomhed: 'Prøve B' }; VIRKSOMHEDSKODER.PRVKUNDEC = { type: 'kursus', virksomhed: 'Prøve C' };
    VIRKSOMHEDSKODER.PRVTEST = { type: 'kursus', test: true };
    var rk = {
      lektion_set: [{ kode: 'PRVKUNDEB', skema: 'lektion_set_3-7', created_at: '2026-12-16' }, { kode: 'PRVKUNDEC', skema: 'lektion_set_3-7', created_at: '2026-12-17' }, { kode: 'PRVTEST', skema: 'lektion_set_3-8', created_at: '2026-12-17' }],
      lektion_visdage: [{ kode: 'PRVKUNDEA', svar: { '3-7': ['2026-12-16'], '3-8': ['2026-12-16'] } }, { kode: 'PRVKUNDEB', svar: { '3-8': ['2026-12-17', '2026-12-18'] } }, { kode: 'PRVTEST', svar: { '3-8': ['2026-12-17'] } }]
    };
    var q = function (rows) { var o = { select: function () { return o; }, like: function () { return o; }, eq: function () { return o; }, order: function () { return o; }, in: function () { return o; }, then: function (f, g) { return Promise.resolve({ data: rows, error: null }).then(f, g); } }; return o; };
    var gl = sb; sb = { from: function () { return { select: function () { return { like: function (k, v) { return q(/lektion_set_/.test(v) ? rk.lektion_set : []); }, eq: function (k, v) { return q(v === 'lektion_visdage' ? rk.lektion_visdage : []); } }; } }; } };
    BF3_DATA = null; window.__BF3_DATA_HENT = 0; try { KLIP_LEKFB = {}; KLIP_LEKFB_HENTET = true; } catch (e) {}
    try { await bf3DataHent(); } catch (e) { tjek(false, 'bf3DataHent fejlede: ' + e.message); }
    sb = gl;
    tjek(BF3_DATA && BF3_DATA.ok, 'Studios tal blev ikke hentet');
    var t38 = ren(bf3LekTal({ titel: '3.8 · Kan jeg gøre noget ved det?' })), t37 = ren(bf3LekTal({ titel: '3.7 · Hvem lærte du at du skulle være?' }));
    tjek(/^Set af 2 · færdige 0\b/.test(t38), 'lektionsrækken ved 3-8 siger »' + t38 + '« (skal »Set af 2 · færdige 0«)');
    tjek(/^Set af 3 · færdige 2\b/.test(t37), 'lektionsrækken ved 3-7 siger »' + t37 + '« (skal »Set af 3 · færdige 2« — en færdig kunde tæller også som set)');
    tjek(!/set af 0/.test(t38), 'lektionsrækken siger stadig »set af 0« ved en lektion, to kunder har åbnet');
    var el = document.createElement('div'); document.body.appendChild(el);
    try { bf3DataTegn(el); } catch (e) { tjek(false, 'Data-fanen fejlede: ' + e.message); }
    var fl = [].find.call(el.querySelectorAll('.bs3-fl'), function (f) { return /bf3DataLek\('3-8'\)/.test(f.getAttribute('onclick') || ''); });
    tjek(!!fl, 'Data-fanen har ingen lektionsflise for 3-8');
    if (fl) { var et = ren(fl.querySelector('.bs3-et').textContent); tjek(/Set af 2 · færdige 0/.test(et), 'Data-fanens flise ved 3-8 siger »' + et + '« (skal »Set af 2 · færdige 0«)'); }
    el.remove();
    ['PRVKUNDEA', 'PRVKUNDEB', 'PRVKUNDEC', 'PRVTEST'].forEach(function (k) { delete VIRKSOMHEDSKODER[k]; });
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  console.log(fejl.length ? 'SELE SETAFTAL FEJL ' + B + ' (' + fejl.length + ' fund) | ' + fejl.map(function (f) { return 'SELE SETAFTAL FEJL ' + B + ': ' + f; }).join(' | ') : 'SELE SETAFTAL OK ' + B + ' (' + n + ' tjek)');
})();
