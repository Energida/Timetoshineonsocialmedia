/* UDENVIDEO (Ida 18/12 kl. 10.40: »udgiv knasppen virker ikke?« — 3.5 uden video fik »Udgivet«, men kunderne ser ikke en lektion uden video; Le Chef: kvitteringen skal sige det sande).
   A · ingen video nogen steder: »Gemt hos kunderne, men de ser lektionen først, når den har en video.«, aldrig »Udgivet« · B · med video: »Udgivet. Kunderne ser nu« som før
   C · bjælkens Udgiv siger det samme og ikke »Udgivet kl.« · D · »Udgiv alle« tæller ikke en lektion uden video som udgivet.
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
    var U = 'Gemt hos kunderne, men de ser lektionen først, når den har en video.';
    var a = await kør(null, '');
    tjek(/Gemt hos kunderne.*, men de ser lektionen først, når den har en video\./.test(a.kvit) && !/Udgivet/.test(a.kvit), 'A · uden video: kvitteringen er ikke »' + U + '« (»' + a.kvit + '«)');
    var b = await kør(null, 'https://vimeo.com/222');
    tjek(/Udgivet\. Kunderne ser nu/.test(b.kvit) && b.kvit.indexOf(U) < 0, 'B · med video: »Udgivet. Kunderne ser nu« mangler (»' + b.kvit + '«)');
    var glL = window.bf3LekUdgiv, glK = window.kbuOpgKvit, glS = window.kbuSkjult, bar = [];
    try {
      window.bf3LekUdgiv = async function (oid) { KBU.udenVideo = String(oid) === 'uv'; return true; }; window.kbuOpgKvit = function (t) { bar.push(t); }; window.kbuSkjult = function () { return false; };
      try { bf3LekUdgiv = window.bf3LekUdgiv; kbuOpgKvit = window.kbuOpgKvit; kbuSkjult = window.kbuSkjult; } catch (e) {}
      var glA = BF3_LEK_AABEN; try { BF3_TUR_AABEN = null; } catch (e) {}
      BF3_LEK_AABEN = 'uv'; KBU.id = 'uv'; KBU.hentet = true; KBU.lekId = '4-5';
      await kbuOpgUdgivNu(); await V(50);
      tjek(bar.join(' | ').indexOf(U) > -1 && !/Udgivet kl/.test(bar.join(' | ')), 'C · bjælkens Udgiv uden video: »' + bar.join(' | ') + '«');
      BF3_LEK_AABEN = glA;
      var glO = KLIP_OPGAVER.slice(); KLIP_OPGAVER.splice(0, KLIP_OPGAVER.length, { id: 'mv', titel: 'Med video' }, { id: 'uv', titel: 'Lyt til din krop' });
      window.__BF3_IKKE_UDG = ['mv', 'uv']; kvit = [];
      await bf3UdgivAlle(); await V(50);
      var t = kvit.join(' | ');
      tjek(/1 lektion er udgivet/.test(t) && /først, når den har en video/.test(t) && /Lyt til din krop/.test(t) && !/2 lektioner er udgivet/.test(t), 'D · »Udgiv alle« med én uden video: »' + t + '«');
      KLIP_OPGAVER.splice.apply(KLIP_OPGAVER, [0, KLIP_OPGAVER.length].concat(glO)); window.__BF3_IKKE_UDG = [];
    } finally { window.bf3LekUdgiv = glL; window.kbuOpgKvit = glK; window.kbuSkjult = glS; try { bf3LekUdgiv = glL; kbuOpgKvit = glK; kbuSkjult = glS; } catch (e) {} }
    sb.from = glFrom; Object.keys(gl).forEach(function (k) { window[k] = gl[k]; try { eval(k + ' = gl[k]'); } catch (e) {} });
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE UDENVIDEO ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
