/* UDGIVOPG (Le Chef 18/12: »Kunderne ser nu« skal være sand for ALT, Ida har rettet — også opgaven, fx Opgave 17 på 3.3 »Hvad koster det at trække over?«).
   A · Ida retter opgavens spørgsmål og trykker Udgiv: spørgsmålene læses tilbage fra basen, og kvitteringen siger »… med opgavens spørgsmål«
   B · basen svarer »1 række«, men har ikke de nye spørgsmål: aldrig »Udgivet«, men »Ikke udgivet: spørgsmålene«
   C · opgavens navn (popuppen) læses tilbage, også når basen (jsonb) har byttet om på nøglernes rækkefølge, og kvitteringen nævner det. Basen er en attrap; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    var kv = document.getElementById('kbuKvit'); if (!kv) { kv = document.createElement('div'); kv.id = 'kbuKvit'; document.body.appendChild(kv); }
    var DB = { lektioner: {}, lektion_oevelser: {} }, IGNORER = false;
    var omvendt = function (o) { if (Array.isArray(o)) return o.map(omvendt); if (o && typeof o === 'object') { var r = {}; Object.keys(o).reverse().forEach(function (k) { r[k] = omvendt(o[k]); }); return r; } return o; };
    var falsk = function (tabel) {
      var q = { op: 'select', felter: null, id: null }, b = {
        select: function () { return b; }, update: function (f) { q.op = 'update'; q.felter = f; return b; }, insert: function (f) { q.op = 'insert'; q.felter = f; return b; },
        eq: function (k, v) { q.id = v; return b; }, like: function () { return b; }, limit: function () { return b; },
        then: function (ok, no) { var t = DB[tabel] || (DB[tabel] = {}), rk = t[q.id];
          if (q.op === 'insert') { var id = q.felter.id || q.felter.lektion_id; t[id] = JSON.parse(JSON.stringify(q.felter)); return Promise.resolve({ data: [{ id: id }], error: null }).then(ok, no); }
          if (q.op === 'update') { if (rk && !IGNORER) Object.keys(q.felter).forEach(function (k) { rk[k] = omvendt(JSON.parse(JSON.stringify(q.felter[k]))); }); return Promise.resolve({ data: rk ? [{ id: q.id }] : [], error: null }).then(ok, no); }
          return Promise.resolve({ data: rk ? [JSON.parse(JSON.stringify(rk))] : [], error: null }).then(ok, no); }
      }; return b; };
    var glFrom = sb.from, glSt = sb.storage; sb.from = falsk; sb.storage = { from: function () { return { remove: async function () { return { error: null }; }, move: async function () { return { error: null }; } }; } };
    var gl = {}, STUB = { kbuO: function () { return { titel: '4.3 · Hvad koster det at trække over?', beskrivelse: 'Vi bor i en krop', video_link: '' }; }, kbuOpgAendret: function () { return OPG; }, kbuSkAendret: function () { return false; }, kbuPopAendret: function () { return POP; },
      kbuOpgPubArt: function () { return 'opgave'; }, kbuOpgIda: function () { return false; }, kbuOpgPubIda: function () { return false; }, kbuKladdeGem: async function () {}, kbuTegn: async function () {}, lekKladdeHent: async function () {}, husKvit: function (t) { HK = t; }, kbuPopLokalt: function () {} };
    var OPG = false, POP = false, HK = '';
    Object.keys(STUB).forEach(function (k) { gl[k] = window[k]; window[k] = STUB[k]; });
    var glV = window.visSyncFejl; window.visSyncFejl = function () {};
    var kør = async function () {
      DB.lektioner = { '4-3': { id: '4-3', titel: 'Gammelt', beskrivelse: '', video_link: null, popup: null } }; DB.lektion_oevelser = { '4-3': { lektion_id: '4-3', spm: [{ id: 'op6r13w67', spm: 'Gammelt spørgsmål', besk: '' }] } };
      HK = ''; kv.textContent = ''; KBU.lekId = '4-3'; KBU.filKladde = []; KBU.filPub = []; KBU.slet = []; KBU.pub = null;
      KBU.oev = OPG ? { art: 'opgave', ida: false, spm: [{ id: 'op6r13w67', spm: 'Hvilke signaler forbinder du med Rykker 1?', besk: 'Ny uddybning' }] } : null;
      KBU.pop = POP ? { oev: { navn: 'Opgave 17', efter: '' }, titel: 'Godt gået', knap: 'Videre til næste' } : null;
      var m = await kbuUdgiv(); await V(30); return { m: m, kvit: String(kv.textContent || '').trim(), hk: HK };
    };
    OPG = true; var a = await kør();
    tjek(Array.isArray(a.m) && !a.m.length && /med opgavens spørgsmål/.test(a.hk), 'A · opgaven udgivet, men kvitteringen siger ikke, at spørgsmålene er ude (»' + a.hk + '« · ' + JSON.stringify(a.m) + ')');
    IGNORER = true; var b = await kør(); IGNORER = false;
    tjek(Array.isArray(b.m) && b.m.indexOf('spørgsmålene') > -1 && !/^Udgivet/.test(b.hk) && /spørgsmålene/.test(b.kvit), 'B · basen har ikke de nye spørgsmål, men Udgiv kvitterede (»' + b.hk + '« · »' + b.kvit + '«)');
    OPG = false; POP = true; var c = await kør(); POP = false;
    tjek(Array.isArray(c.m) && !c.m.length && /opgavens navn/.test(c.hk), 'C · popuppen (opgavens navn) blev ikke kvitteret som ude (»' + c.hk + '« · ' + JSON.stringify(c.m) + ')');
    sb.from = glFrom; sb.storage = glSt; window.visSyncFejl = glV; Object.keys(gl).forEach(function (k) { window[k] = gl[k]; });
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE UDGIVOPG ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
