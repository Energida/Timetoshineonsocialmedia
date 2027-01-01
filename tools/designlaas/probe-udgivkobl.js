/* UDGIVKOBL (Le Chef 18/12, fundet af Ny kunde: 3.1 Shinemanageren (4-1) blev oprettet af Udgiv, men ikke knyttet til YOU GOT THIS — kun 4-2 til 4-5 var koblet, så Backstages produktoversigt manglede 3.1).
   A · Udgiv opretter den manglende række: den får samme produkt-kobling som modulets andre lektioner, én gang · B · Udgiv på en række uden kobling: koblingen sættes (Idas næste Udgiv på 3.1 retter rækken)
   C · kontrol: en lektion, der allerede er koblet, kobles ikke igen · D · afviser basen koblingen, eller kan den ikke læses tilbage: Udgiv siger »koblingen til forløbet«, aldrig »Udgivet« · E · et andet modul
   røres ikke. Basen er en attrap; intet gemmes.
   SKÆRPET (LEKTION-SKRIV, Chef 1/1 med Idas klik: »Ja, ret tjekket (Recommended)«): koblingen laves med databasefunktionen lektion_kobl (attrap: rykker de følgende og indsætter) —
   A/B kræver plads ≥1 lige efter forgængeren (3-8 = 21 → 4-1 = 22, 4-2 rykket til 23) og intet direkte insert i produkt_lektioner; C kræver, at lektion_kobl ikke kaldes for en koblet lektion;
   D er nu en fejl fra lektion_kobl. Intet tjek er fjernet. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var glFrom = sb.from, glSt = sb.storage, glRpc = sb.rpc, gl = {};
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
    /* lektion_kobl(p_produkt, p_lektion, p_efter): gør intet, hvis koblingen findes; ellers plads = forgængerens + 1 (null = 1), de følgende rykkes én op, og pladsen gives tilbage */
    sb.rpc = function (fn, a) { kald.push('rpc.' + fn + ':' + (a && a.p_produkt) + '/' + (a && a.p_lektion) + '/' + (a && a.p_efter));
      if (fn !== 'lektion_kobl') return Promise.resolve({ data: null, error: { message: 'ukendt funktion', code: 'PGRST202' } });
      if (AFVIS) return Promise.resolve({ data: null, error: { message: 'new row violates row-level security policy', code: '42501' } });
      var pl = DB.produkt_lektioner, mine = pl.filter(function (x) { return x.produkt_id === a.p_produkt; });
      if (mine.some(function (x) { return String(x.lektion_id) === String(a.p_lektion); })) return Promise.resolve({ data: null, error: null });
      var ef = a.p_efter ? mine.filter(function (x) { return String(x.lektion_id) === String(a.p_efter); })[0] : null;
      if (a.p_efter && !ef) return Promise.resolve({ data: null, error: { message: 'forgængeren findes ikke', code: 'P0001' } });
      var plads = ef ? Number(ef.sortering) + 1 : 1;
      mine.forEach(function (x) { if (Number(x.sortering) >= plads) x.sortering = Number(x.sortering) + 1; });
      if (!SLUGER) pl.push({ produkt_id: a.p_produkt, lektion_id: String(a.p_lektion), sortering: plads });
      return Promise.resolve({ data: plads, error: null }); };
    sb.from = falsk; sb.storage = { from: function () { return { remove: async function () { return { error: null }; }, move: async function () { return { error: null }; } }; } };
    ['kbuO', 'kbuOpgAendret', 'kbuSkAendret', 'kbuPopAendret', 'kbuKladdeGem', 'kbuTegn', 'lekKladdeHent', 'husKvit', 'visSyncFejl'].forEach(function (k) { gl[k] = window[k]; });
    window.kbuO = function () { return { titel: '4.1 · Book dit første møde med din Shinemanager.', beskrivelse: 'I løbet af den kommende uge', video_link: 'https://vimeo.com/1' }; };
    window.kbuOpgAendret = function () { return false; }; window.kbuSkAendret = function () { return false; }; window.kbuPopAendret = function () { return false; };
    window.kbuKladdeGem = async function () {}; window.kbuTegn = async function () {}; window.lekKladdeHent = async function () {}; window.husKvit = function () {}; window.visSyncFejl = function () {};
    var M = 'Modul 3 · Aflæs din konto';
    var nyDB = function (med41, kobl41) {
      /* pladserne som i basen (Chef 1/1): 3-8 = 21, 4-2 = 22 … */
      DB = { lektioner: [{ id: '3-8', modul: 'Modul 2 · Forstå din konto', titel: 'L 3-8', sortering: 21 }].concat(['4-2', '4-3', '4-4', '4-5', '5-1'].map(function (id, i) { return { id: id, modul: id === '5-1' ? 'Modul 4' : M, titel: 'L ' + id, sortering: i + 23 }; })),
             produkt_lektioner: [{ produkt_id: 'yougotthis', lektion_id: '3-8', sortering: 21 }].concat(['4-2', '4-3', '4-4', '4-5', '5-1'].map(function (id, i) { return { produkt_id: 'yougotthis', lektion_id: id, sortering: i + 22 }; })).concat([{ produkt_id: 'shinemanager', lektion_id: '4-3', sortering: 1 }, { produkt_id: 'andet', lektion_id: '5-1', sortering: 1 }]) };
      if (med41) DB.lektioner.push({ id: '4-1', modul: M, titel: 'Gammelt', sortering: 22 });
      if (kobl41) { DB.produkt_lektioner.forEach(function (x) { if (x.produkt_id === 'yougotthis' && x.sortering >= 22) x.sortering++; if (x.produkt_id === 'shinemanager') x.sortering++; });
        DB.produkt_lektioner.push({ produkt_id: 'yougotthis', lektion_id: '4-1', sortering: 22 }, { produkt_id: 'shinemanager', lektion_id: '4-1', sortering: 1 }); }
    };
    var kob = function (id) { return DB.produkt_lektioner.filter(function (x) { return x.lektion_id === id; }).map(function (x) { return x.produkt_id; }).sort().join(','); };
    var pl = function (p, id) { var r = DB.produkt_lektioner.filter(function (x) { return x.produkt_id === p && x.lektion_id === id; })[0]; return r ? Number(r.sortering) : null; };
    var plads = function (hv) { var y = pl('yougotthis', '4-1'), s = pl('shinemanager', '4-1'), ok = y === 22 && pl('yougotthis', '3-8') === 21 && pl('yougotthis', '4-2') === 23 && s >= 1 && DB.produkt_lektioner.every(function (x) { return Number(x.sortering) >= 1; });
      T(ok, hv + ' · 4-1 fik ikke pladsen lige efter 3-8 (YOU GOT THIS: 3-8 ' + pl('yougotthis', '3-8') + ', 4-1 ' + y + ', 4-2 ' + pl('yougotthis', '4-2') + ' · shinemanager 4-1 ' + s + ') — skal være 21, 22, 23 og ingen plads under 1');
      T(!kald.some(function (x) { return /^produkt_lektioner\.insert/.test(x); }), hv + ' · koblingen blev skrevet direkte i produkt_lektioner, ikke med lektion_kobl (' + kald.filter(function (x) { return /produkt_lektioner|rpc/.test(x); }).join(' | ').slice(0, 200) + ')'); };
    var kør = async function () { kald = []; KBU.lekId = '4-1'; KBU.filKladde = []; KBU.filPub = []; KBU.slet = []; var m = await kbuUdgiv(); await V(30); return m; };
    /* A */
    nyDB(false, false); var a = await kør();
    T(DB.lektioner.some(function (x) { return x.id === '4-1'; }), 'A · rækken 4-1 blev ikke oprettet (prøven måler ikke det, den skal)');
    T(kob('4-1') === 'shinemanager,yougotthis', 'A · den oprettede 3.1 har koblingen »' + kob('4-1') + '« — skal have samme som modulets andre lektioner (shinemanager,yougotthis)');
    T(Array.isArray(a) && !a.length, 'A · Udgiv melder mangler: ' + JSON.stringify(a));
    plads('A');
    /* B */
    nyDB(true, false); var b = await kør();
    T(kob('4-1') === 'shinemanager,yougotthis', 'B · Udgiv på en række uden kobling satte ikke koblingen (»' + kob('4-1') + '«)');
    T(Array.isArray(b) && !b.length, 'B · Udgiv melder mangler: ' + JSON.stringify(b));
    plads('B');
    /* C */
    nyDB(true, true); var c = await kør();
    T(!kald.some(function (x) { return /^produkt_lektioner\.insert/.test(x); }) && kob('4-1') === 'shinemanager,yougotthis' && Array.isArray(c) && !c.length, 'C · en koblet lektion blev koblet igen (' + kald.join(' | ') + ')');
    T(!kald.some(function (x) { return /^rpc\.lektion_kobl:[^/]*\/4-1\//.test(x); }), 'C · lektion_kobl blev kaldt for 4-1, der allerede er koblet (' + kald.filter(function (x) { return /^rpc/.test(x); }).join(' | ') + ')');
    /* D */
    nyDB(true, false); AFVIS = true; var d = await kør(); AFVIS = false;
    T(Array.isArray(d) && d.indexOf('koblingen til forløbet') > -1, 'D · basen afviste koblingen, men Udgiv sagde intet (' + JSON.stringify(d) + ')');
    nyDB(true, false); SLUGER = true; var d2 = await kør(); SLUGER = false;
    T(Array.isArray(d2) && d2.indexOf('koblingen til forløbet') > -1, 'D · koblingen kunne ikke læses tilbage, men Udgiv sagde intet (' + JSON.stringify(d2) + ')');
    /* E */
    nyDB(false, false); await kør();
    T(kob('5-1') === 'andet,yougotthis' && kob('4-1').indexOf('andet') < 0, 'E · et andet moduls kobling blev rørt eller lånt (4-1: ' + kob('4-1') + ' · 5-1: ' + kob('5-1') + ')');
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  finally { sb.from = glFrom; sb.storage = glSt; sb.rpc = glRpc; Object.keys(gl).forEach(function (k) { window[k] = gl[k]; }); }
  console.log('SELE UDGIVKOBL ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
