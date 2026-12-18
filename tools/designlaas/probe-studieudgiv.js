/* STUDIOUDGIV (Ida 18/12 kl. 08.45 via Le Chef: Studio viste »Gemt i kladden«, men den røde bjælke sagde »Din seneste ændring er ikke gemt. Tjek internetforbindelsen … lektioner.update — 0 rækker skrevet«).
   MÅLT: Studios lektion 4.1 »Shinemanageren« (4-1) har ingen række i kundernes lektioner. Idas ordre (18/12): »det skal da synkronisere?« — Studio er kilden, Udgiv opretter den manglende række.
   A · Udgiv på 4-1 uden række: rækken oprettes én gang i modulets egen tekst og plads (»Modul 3 · Aflæs din konto«, foran 4-2), derefter udgives navn, beskrivelse og video — ingen bjælke
   B · afviser basen oprettelsen: sand besked »Lektionen findes ikke hos kunderne endnu. Opgaven er gemt.«, aldrig om internettet · C · kontrol: en lektion med række udgives som før, intet oprettes
   F · »Udgivet« og bjælken står aldrig på samme tid (Ida 09.06 på 3.3) · G · »Udgivet« kun, når rækken er læst tilbage med det nye indhold · D · ingen kunde låses af en ny lektion bagved: har kunden set en lektion længere fremme, er de mellemliggende åbne · E · den røde bjælke går væk, når samme skrivning lykkes (Ida så Shinemanagerens bjælke på 3.2). Basen er en attrap; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    var kv = document.getElementById('kbuKvit'); if (!kv) { kv = document.createElement('div'); kv.id = 'kbuKvit'; document.body.appendChild(kv); }
    var kald = [], AFVIS = false, SKRIVER_IKKE = false, RAEKKER = {}, MODUL4 = [{ id: '4-2', modul: 'Modul 3 · Aflæs din konto', sortering: 1 }, { id: '4-3', modul: 'Modul 3 · Aflæs din konto', sortering: 2 }];
    var falsk = function (tabel) {
      var q = { op: 'select', felter: null, id: null };
      var b = {
        select: function () { return b; }, update: function (f) { q.op = 'update'; q.felter = f; return b; }, insert: function (f) { q.op = 'insert'; q.felter = f; return b; },
        eq: function (k, v) { q.id = v; return b; }, like: function (k, v) { q.op = 'like'; q.id = v; return b; }, limit: function () { return b; },
        then: function (ok, no) { if (tabel === 'lektioner' && q.op === 'insert') { kald.push('lektioner.insert:' + JSON.stringify(q.felter)); if (AFVIS) return Promise.resolve({ data: null, error: { message: 'new row violates row-level security policy', code: '42501' } }).then(ok, no); RAEKKER[q.felter.id] = Object.assign({}, q.felter); return Promise.resolve({ data: [{ id: q.felter.id }], error: null }).then(ok, no); } if (tabel === 'lektioner' && q.op === 'like') { kald.push('lektioner.like:' + q.id); return Promise.resolve({ data: MODUL4, error: null }).then(ok, no); } kald.push(tabel + '.' + q.op + ':' + q.id); if (tabel === 'lektioner') { var rk = RAEKKER[q.id]; if (rk && q.op === 'update' && !SKRIVER_IKKE) Object.assign(rk, q.felter); return Promise.resolve({ data: rk ? [q.op === 'select' ? Object.assign({}, rk) : { id: q.id }] : [], error: null }).then(ok, no); } return Promise.resolve({ data: [{ id: q.id }], error: null }).then(ok, no); }
      }; return b;
    };
    var glFrom = sb.from, glSt = sb.storage;
    sb.from = falsk; sb.storage = { from: function () { return { remove: async function () { return { error: null }; }, move: async function () { return { error: null }; } }; } };
    var gl = {}; ['kbuO', 'kbuOpgAendret', 'kbuSkAendret', 'kbuPopAendret', 'kbuKladdeGem', 'kbuTegn', 'lekKladdeHent', 'husKvit'].forEach(function (k) { gl[k] = window[k]; });
    window.kbuO = function () { return { titel: '4.1 · Book dit første møde med din Shinemanager.', beskrivelse: 'I løbet af den kommende uge', video_link: '' }; };
    window.kbuOpgAendret = function () { return false; }; window.kbuSkAendret = function () { return false; }; window.kbuPopAendret = function () { return false; };
    window.kbuKladdeGem = async function () {}; window.kbuTegn = async function () {}; window.lekKladdeHent = async function () {}; window.husKvit = function () {};
    var bjaelke = []; var glV = window.visSyncFejl; window.visSyncFejl = function (h) { bjaelke.push(h); };
    var kør = async function (id, findes) {
      RAEKKER = {}; if (findes) RAEKKER[id] = { id: id, titel: 'Gammelt navn', beskrivelse: 'Gammel', video_link: null }; kald = []; bjaelke = []; kv.textContent = '';
      KBU.lekId = id; KBU.filKladde = []; KBU.filPub = []; KBU.slet = [];
      var m = await kbuUdgiv(); await V(50); return { m: m, kvit: String(kv.textContent || '').trim(), upd: kald.filter(function (x) { return /^lektioner\.update/.test(x); }) };
    };
    var t = await kør('4-1', false), ins = kald.filter(function (x) { return /^lektioner\.insert/.test(x); });
    var f = ins.length ? JSON.parse(ins[0].replace('lektioner.insert:', '')) : {};
    tjek(ins.length === 1, 'A · lektion uden række: Udgiv oprettede ' + ins.length + ' rækker hos kunderne (skal være 1)');
    tjek(f.id === '4-1' && f.modul === 'Modul 3 · Aflæs din konto' && f.sortering === 0 && /Book dit første møde med din Shinemanager/.test(f.titel || ''), 'A · rækken er forkert ' + JSON.stringify(f));
    tjek(t.upd.length === 1 && t.kvit === '' && Array.isArray(t.m) && !t.m.length && !bjaelke.length, 'A · navn, beskrivelse og video blev ikke udgivet (' + t.upd.length + ' · »' + t.kvit + '« · ' + bjaelke.join(' | ') + ')');
    AFVIS = true; var r = await kør('4-1', false); AFVIS = false;
    tjek(r.kvit === 'Lektionen findes ikke hos kunderne endnu. Opgaven er gemt.' && !r.upd.length && !bjaelke.length, 'B · afvist oprettelse: »' + r.kvit + '« · ' + r.upd.length + ' opdateringer · ' + bjaelke.join(' | '));
    var b = await kør('4-2', true);
    tjek(b.upd.length === 1 && !kald.some(function (x) { return /insert/.test(x); }) && b.kvit === '', 'C · kontrol: lektion med række oprettes igen eller udgives ikke (»' + b.kvit + '«)');
    /* D · låsene */
    var glL = window.kursusLektionerAktive, glSet = Object.assign({}, KURSUS_SET), glDef = CURRENT_DEF, glIda = KLIP_ER_IDA, glSK = SOM_KUNDE;
    try {
      CURRENT_DEF = Object.assign({}, glDef || {}, { type: 'kursus', alt_aabent: false }); KLIP_ER_IDA = false; SOM_KUNDE = false;
      var L = ['3-8', '4-1', '4-2', '4-3', '4-4'].map(function (id) { return { id: id, ovelse: [] }; }); window.kursusLektionerAktive = function () { return L; };
      Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); KURSUS_SET['3-8'] = true; KURSUS_SET['4-3'] = true;   /* kunden har set 3.3 (men ikke 3.2), før den nye 3.1 kom — værnet fra Modul 3 og frem (Ida 18/12: set forbliver set) */
      tjek(!lekLaastAfForrige('4-1') && !lekLaastAfForrige('4-2') && !lekLaastAfForrige('4-4'), 'D · kunden har set lektion 3.3: den nye 3.1 eller 3.2 låser (' + JSON.stringify([lekLaastAfForrige('4-1'), lekLaastAfForrige('4-2'), lekLaastAfForrige('4-4')]) + ')');
      KURSUS_SET['4-2'] = true; tjek(!lekLaastAfForrige('4-1') && !lekLaastAfForrige('4-2') && !lekLaastAfForrige('4-4'), 'D · kunden har set 3.2 og 3.3: den nye 3.1 låser noget');
      delete KURSUS_SET['4-2']; delete KURSUS_SET['4-3'];
      tjek(!lekLaastAfForrige('4-1') && !!lekLaastAfForrige('4-2'), 'D · kontrol: for en kunde, der ikke er nået så langt, gælder rækkefølgen stadig');
      /* D3 · APPENS RIGTIGE LEKTIONSLISTE (Le Chef 18/12: bevis på live-data): hele forløbet som appen kender det (moduler gjort synlige), med og uden den nye 3.1 (4-1).
         For hver kunde, der har set alt til og med en lektion i Modul 3 eller senere: alt, der var åbent før 3.1 kom, er stadig åbent, og alt set er stadig set. */
      var glPub = window.pubErPubliceret, glAdg = window.kursusAdgang, glVid = window.lekHarVideo;
      window.kursusLektionerAktive = glL;
      try { window.pubErPubliceret = function () { return true; }; window.kursusAdgang = function () { return null; }; window.lekHarVideo = function () { return true; }; try { pubErPubliceret = window.pubErPubliceret; kursusAdgang = window.kursusAdgang; lekHarVideo = window.lekHarVideo; } catch (e) {} } catch (e) {}
      var ALLE = glL().map(function (l) { return { id: l.id, ovelse: [] }; }).filter(function (l) { return l.id !== '4-1'; });
      var i42 = ALLE.findIndex(function (l) { return l.id === '4-2'; });
      tjek(ALLE.length > 20 && i42 > 0, 'D3 · appens lektionsliste kunne ikke læses (' + ALLE.length + ' lektioner, 4-2 på plads ' + i42 + ')');
      var MED = ALLE.slice(0, i42).concat([{ id: '4-1', ovelse: [] }]).concat(ALLE.slice(i42)), brud = [];
      for (var k = i42; k < ALLE.length && i42 > 0; k++) {
        Object.keys(KURSUS_SET).forEach(function (x) { delete KURSUS_SET[x]; }); ALLE.slice(0, k + 1).forEach(function (l) { KURSUS_SET[l.id] = true; });
        window.kursusLektionerAktive = function () { return ALLE; }; var foer = ALLE.filter(function (l) { return !lekLaastAfForrige(l.id); }).map(function (l) { return l.id; });
        window.kursusLektionerAktive = function () { return MED; }; var efter = MED.filter(function (l) { return !lekLaastAfForrige(l.id); }).map(function (l) { return l.id; });
        foer.forEach(function (id) { if (efter.indexOf(id) < 0) brud.push('set til ' + ALLE[k].id + ': ' + id + ' låst'); });
        ALLE.slice(0, k + 1).forEach(function (l) { if (!KURSUS_SET[l.id]) brud.push('set til ' + ALLE[k].id + ': ' + l.id + ' ikke længere set'); });
      }
      tjek(!brud.length, 'D3 · en kunde mister adgang, når 3.1 kommer: ' + brud.slice(0, 6).join(' · '));
      window.pubErPubliceret = glPub; window.kursusAdgang = glAdg; window.lekHarVideo = glVid; try { pubErPubliceret = glPub; kursusAdgang = glAdg; lekHarVideo = glVid; } catch (e) {}
    } finally { window.kursusLektionerAktive = glL; Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); Object.assign(KURSUS_SET, glSet); CURRENT_DEF = glDef; KLIP_ER_IDA = glIda; SOM_KUNDE = glSK; }
    /* E · bjælken står kun, så længe fejlen gælder (3.2 »Rykker 1, 2 & Inkasso« viste Shinemanagerens bjælke) */
    window.visSyncFejl = glV; var gl0 = document.getElementById('syncFejl'); if (gl0) gl0.remove();
    visSyncFejl('lektioner.update — 0 rækker skrevet');
    tjek(!!document.getElementById('syncFejl'), 'E · bjælken kom ikke frem');
    try { syncFejlAfblaes('skema_svar.insert'); } catch (e) {}
    tjek(!!document.getElementById('syncFejl'), 'E · en anden tabels skrivning fjernede bjælken');
    try { syncFejlAfblaes('lektioner.update'); } catch (e) {}
    tjek(!document.getElementById('syncFejl'), 'E · bjælken står stadig, efter at lektioner.update er lykkedes (som på 3.2)');
    var gl1 = document.getElementById('syncFejl'); if (gl1) gl1.remove(); window.__SYNCFEJL_NK = {};
    /* F · Idas tilfælde kl. 09.06: bjælken fra Shinemanageren står, Ida udgiver 3.3 med held → »Udgivet« og bjælken må ALDRIG stå samtidig */
    visSyncFejl('lektioner.update — 0 rækker skrevet'); var glV2 = window.visSyncFejl; window.visSyncFejl = function (h) { bjaelke.push(h); };
    var f2 = await kør('4-3', true);
    tjek(f2.kvit === '' && Array.isArray(f2.m) && !f2.m.length, 'F · udgivelsen af 3.3 lykkedes ikke i prøven (»' + f2.kvit + '«)');
    tjek(!document.getElementById('syncFejl'), 'F · »Udgivet« og den røde bjælke står på samme tid (bjælken fra en anden lektion blev stående)');
    window.visSyncFejl = glV2; var gl2 = document.getElementById('syncFejl'); if (gl2) gl2.remove(); window.__SYNCFEJL_NK = {};
    /* G · basen svarer »1 række«, men har ikke det nye navn: aldrig »Udgivet« */
    SKRIVER_IKKE = true; var g2 = await kør('4-3', true); SKRIVER_IKKE = false;
    tjek(Array.isArray(g2.m) && g2.m.length > 0 && /Ikke udgivet/.test(g2.kvit), 'G · Udgiv kvitterede, selv om basen ikke har det nye navn (»' + g2.kvit + '«)');
    sb.from = glFrom; sb.storage = glSt; window.visSyncFejl = glV; Object.keys(gl).forEach(function (k) { window[k] = gl[k]; });
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE STUDIOUDGIV ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
