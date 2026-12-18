/* UDGIVKOBL (Le Chef 18/12, fundet af Ny kunde: 3.1 Shinemanageren (4-1) blev oprettet af Udgiv, men ikke knyttet til YOU GOT THIS — kun 4-2 til 4-5 var koblet, så Backstages produktoversigt manglede 3.1).
   A · Udgiv opretter den manglende række: den får samme produkt-kobling som modulets andre lektioner, én gang · B · Udgiv på en række uden kobling: koblingen sættes (Idas næste Udgiv på 3.1 retter rækken)
   C · kontrol: en lektion, der allerede er koblet, kobles ikke igen · D · afviser basen koblingen, eller kan den ikke læses tilbage: Udgiv siger »koblingen til forløbet«, aldrig »Udgivet« · E · et andet modul
   røres ikke. Basen er en attrap; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var glFrom = sb.from, glSt = sb.storage, gl = {};
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    var DB, AFVIS = false, SLUGER = false, kald = [];
    var falsk = function (tabel) {
      var q = { op: 'select', f: null, filt: [] }, rows = function () { return DB[tabel] || (DB[tabel] = []); };
      var match = function (x) { return q.filt.every(function (c) { return c.like ? String(x[c.k]).indexOf(c.v.replace('%', '')) === 0 : String(x[c.k]) === String(c.v); }); };
      var b = {
        select: function () { return b; }, limit: function () { return b; }, order: function () { return b; },
        update: function (f) { q.op = 'update'; q.f = f; return b; }, insert: function (f) { q.op = 'insert'; q.f = f; return b; },
        eq: function (k, v) { q.filt.push({ k: k, v: v }); return b; }, like: function (k, v) { q.filt.push({ k: k, v: v, like: 1 }); return b; },
        then: function (ok, no) {
          var svar;
          if (q.op === 'insert') {
            var nye = [].concat(q.f); kald.push(tabel + '.insert:' + JSON.stringify(nye));
            if (tabel === 'produkt_lektioner' && AFVIS) svar = { data: null, error: { message: 'new row violates row-level security policy', code: '42501' } };
            else { if (!(tabel === 'produkt_lektioner' && SLUGER)) nye.forEach(function (x) { rows().push(Object.assign({}, x)); }); svar = { data: nye, error: null }; }
          } else if (q.op === 'update') { var hit = rows().filter(match); hit.forEach(function (x) { Object.assign(x, q.f); }); kald.push(tabel + '.update'); svar = { data: hit.map(function (x) { return { id: x.id }; }), error: null }; }
          else svar = { data: rows().filter(match).map(function (x) { return Object.assign({}, x); }), error: null };
          return Promise.resolve(svar).then(ok, no);
        }
      }; return b;
    };
    sb.from = falsk; sb.storage = { from: function () { return { remove: async function () { return { error: null }; }, move: async function () { return { error: null }; } }; } };
    ['kbuO', 'kbuOpgAendret', 'kbuSkAendret', 'kbuPopAendret', 'kbuKladdeGem', 'kbuTegn', 'lekKladdeHent', 'husKvit', 'visSyncFejl'].forEach(function (k) { gl[k] = window[k]; });
    window.kbuO = function () { return { titel: '4.1 · Book dit første møde med din Shinemanager.', beskrivelse: 'I løbet af den kommende uge', video_link: 'https://vimeo.com/1' }; };
    window.kbuOpgAendret = function () { return false; }; window.kbuSkAendret = function () { return false; }; window.kbuPopAendret = function () { return false; };
    window.kbuKladdeGem = async function () {}; window.kbuTegn = async function () {}; window.lekKladdeHent = async function () {}; window.husKvit = function () {}; window.visSyncFejl = function () {};
    var M = 'Modul 3 · Aflæs din konto';
    var nyDB = function (med41, kobl41) {
      DB = { lektioner: ['4-2', '4-3', '4-4', '4-5', '5-1'].map(function (id, i) { return { id: id, modul: id === '5-1' ? 'Modul 4' : M, titel: 'L ' + id, sortering: i + 1 }; }),
             produkt_lektioner: ['4-2', '4-3', '4-4', '4-5', '5-1'].map(function (id) { return { produkt_id: 'yougotthis', lektion_id: id, sortering: 0 }; }).concat([{ produkt_id: 'shinemanager', lektion_id: '4-3', sortering: 0 }, { produkt_id: 'andet', lektion_id: '5-1', sortering: 0 }]) };
      if (med41) DB.lektioner.push({ id: '4-1', modul: M, titel: 'Gammelt', sortering: 0 });
      if (kobl41) DB.produkt_lektioner.push({ produkt_id: 'yougotthis', lektion_id: '4-1', sortering: 0 }, { produkt_id: 'shinemanager', lektion_id: '4-1', sortering: 0 });
    };
    var kob = function (id) { return DB.produkt_lektioner.filter(function (x) { return x.lektion_id === id; }).map(function (x) { return x.produkt_id; }).sort().join(','); };
    var kør = async function () { kald = []; KBU.lekId = '4-1'; KBU.filKladde = []; KBU.filPub = []; KBU.slet = []; var m = await kbuUdgiv(); await V(30); return m; };
    /* A */
    nyDB(false, false); var a = await kør();
    T(DB.lektioner.some(function (x) { return x.id === '4-1'; }), 'A · rækken 4-1 blev ikke oprettet (prøven måler ikke det, den skal)');
    T(kob('4-1') === 'shinemanager,yougotthis', 'A · den oprettede 3.1 har koblingen »' + kob('4-1') + '« — skal have samme som modulets andre lektioner (shinemanager,yougotthis)');
    T(Array.isArray(a) && !a.length, 'A · Udgiv melder mangler: ' + JSON.stringify(a));
    /* B */
    nyDB(true, false); var b = await kør();
    T(kob('4-1') === 'shinemanager,yougotthis', 'B · Udgiv på en række uden kobling satte ikke koblingen (»' + kob('4-1') + '«)');
    T(Array.isArray(b) && !b.length, 'B · Udgiv melder mangler: ' + JSON.stringify(b));
    /* C */
    nyDB(true, true); var c = await kør();
    T(!kald.some(function (x) { return /^produkt_lektioner\.insert/.test(x); }) && kob('4-1') === 'shinemanager,yougotthis' && Array.isArray(c) && !c.length, 'C · en koblet lektion blev koblet igen (' + kald.join(' | ') + ')');
    /* D */
    nyDB(true, false); AFVIS = true; var d = await kør(); AFVIS = false;
    T(Array.isArray(d) && d.indexOf('koblingen til forløbet') > -1, 'D · basen afviste koblingen, men Udgiv sagde intet (' + JSON.stringify(d) + ')');
    nyDB(true, false); SLUGER = true; var d2 = await kør(); SLUGER = false;
    T(Array.isArray(d2) && d2.indexOf('koblingen til forløbet') > -1, 'D · koblingen kunne ikke læses tilbage, men Udgiv sagde intet (' + JSON.stringify(d2) + ')');
    /* E */
    nyDB(false, false); await kør();
    T(kob('5-1') === 'andet,yougotthis' && kob('4-1').indexOf('andet') < 0, 'E · et andet moduls kobling blev rørt eller lånt (4-1: ' + kob('4-1') + ' · 5-1: ' + kob('5-1') + ')');
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  finally { sb.from = glFrom; sb.storage = glSt; Object.keys(gl).forEach(function (k) { window[k] = gl[k]; }); }
  console.log('SELE UDGIVKOBL ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
