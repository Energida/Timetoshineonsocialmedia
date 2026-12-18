/* VIDEOBEVAR (Ida 18/12 via Le Chef: »Udgiv må aldrig tømme en video, der allerede ligger hos kunderne«): lektioner uden video vises ikke hos kunden, så en tom video fra Studio ville lade en lektion forsvinde.
   A · Studio uden video, kunden har video: videoen hos kunden beholdes, læses tilbage, og kvitteringen siger det · B · Studio har en ny video: den nye kommer ud · C · ingen af dem har video: intet opfundet, ingen »beholdt«.
   Basen er en attrap; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    var kv = document.getElementById('kbuKvit'); if (!kv) { kv = document.createElement('div'); kv.id = 'kbuKvit'; document.body.appendChild(kv); }
    var RK = {}, kvit = [];
    var falsk = function (tabel) {
      var q = { op: 'select', f: null, id: null };
      var b = { select: function () { return b; }, update: function (f) { q.op = 'update'; q.f = f; return b; }, insert: function (f) { q.op = 'insert'; q.f = f; return b; },
        eq: function (k, val) { q.id = val; return b; }, like: function () { return b; }, limit: function () { return b; }, maybeSingle: function () { return b; }, order: function () { return b; },
        then: function (ok, no) { var d = [];
          if (tabel === 'lektioner') { var r = RK[q.id];
            if (q.op === 'update') { if (r) { Object.assign(r, JSON.parse(JSON.stringify(q.f))); d = [{ id: q.id }]; } }
            else if (q.op === 'insert') { RK[q.f.id] = Object.assign({}, q.f); d = [{ id: q.f.id }]; }
            else d = r ? [JSON.parse(JSON.stringify(r))] : []; }
          return Promise.resolve({ data: d, error: null }).then(ok, no); } };
      return b; };
    var glFrom = sb.from, gl = {}; ['kbuO', 'kbuOpgAendret', 'kbuSkAendret', 'kbuPopAendret', 'kbuKladdeGem', 'kbuTegn', 'lekKladdeHent', 'husKvit'].forEach(function (k) { gl[k] = window[k]; });
    var STUDIO = '';
    sb.from = falsk;
    window.kbuO = function () { return { titel: '3.3 · Hvad koster det at trække over?', beskrivelse: 'Prøvetekst', video_link: STUDIO }; };
    window.kbuOpgAendret = function () { return false; }; window.kbuSkAendret = function () { return false; }; window.kbuPopAendret = function () { return false; };
    window.kbuKladdeGem = async function () { return true; }; window.kbuTegn = async function () {}; window.lekKladdeHent = async function () {}; window.husKvit = function (t) { kvit.push(t); };
    try { kbuO = window.kbuO; kbuOpgAendret = window.kbuOpgAendret; kbuSkAendret = window.kbuSkAendret; kbuPopAendret = window.kbuPopAendret; kbuKladdeGem = window.kbuKladdeGem; kbuTegn = window.kbuTegn; lekKladdeHent = window.lekKladdeHent; husKvit = window.husKvit; } catch (e) {}
    var kør = async function (kunde, studie) {
      RK = { '4-3': { id: '4-3', titel: 'Gammelt', beskrivelse: 'Gammel', video_link: kunde } }; STUDIO = studie; kvit = []; kv.textContent = '';
      KBU.lekId = '4-3'; KBU.filKladde = []; KBU.filPub = []; KBU.slet = []; window.__BF3_UDGIVER = false;
      var m = []; try { m = await kbuUdgiv(); } catch (e) { m = ['scriptfejl ' + e.message]; } await V(50);
      return { m: m, video: RK['4-3'].video_link, kvit: kvit.join(' | ') + ' ' + String(kv.textContent || '') };
    };
    var a = await kør('https://vimeo.com/111', '');
    tjek(a.video === 'https://vimeo.com/111', 'A · Studio uden video tømte kundens video (nu: ' + JSON.stringify(a.video) + ')');
    tjek(Array.isArray(a.m) && !a.m.length && /kundernes video er beholdt/.test(a.kvit), 'A · kvitteringen siger ikke, at kundens video er beholdt (»' + a.kvit + '« · ' + JSON.stringify(a.m) + ')');
    var b = await kør('https://vimeo.com/111', 'https://vimeo.com/222');
    tjek(b.video === 'https://vimeo.com/222' && !/beholdt/.test(b.kvit) && !b.m.length, 'B · Studios nye video kom ikke ud (' + JSON.stringify(b.video) + ' · »' + b.kvit + '«)');
    var c = await kør(null, '');
    tjek(!c.video && !/beholdt/.test(c.kvit), 'C · uden video nogen steder: ' + JSON.stringify(c.video) + ' · »' + c.kvit + '«');
    sb.from = glFrom; Object.keys(gl).forEach(function (k) { window[k] = gl[k]; try { eval(k + ' = gl[k]'); } catch (e) {} });
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE VIDEOBEVAR ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
