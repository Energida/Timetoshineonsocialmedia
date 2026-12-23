/* GAMLEOPSLAG (REN FEJL 23/12, 1:1 af LØFTE32 · Le Chef: »Der skrives kun på det opslag, kunden trykker planlæg på, ikke på andre (løfte 32 i ånden)«):
   når kunden planlagde ét opslag, fik ALLE andre opslag, der stod Planlagt frem uden story, også en story (og mærket) — skrevet uden kundens tryk på dem.
   Prøven bruger DELINGALLE's lille base i hukommelsen og kræver: kun det planlagte opslag får story — ad alle tre veje (ideaStatusSet · ideUpdate · ideAdd som Planlagt) —
   og de andre rækker er byte for byte urørte (ingen story, intet mærke, ingen skrivning). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0;
  var tjek = function (ok, tekst) { n++; if (!ok) fejl.push(tekst); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    /* BASEN I HUKOMMELSEN: kun content_ideer, kun de kæder, appen bruger */
    var RAEKKER = [], nr = 0, _from = sb.from.bind(sb);
    var kaede = function (op, vaerdi) {
      var f = [], q = {
        eq: function (k, x) { f.push([k, x]); return q; }, order: function () { return q; }, select: function () { return q; },
        single: function () { return q.then ? q : q; }, maybeSingle: function () { q._en = true; return q; },
        then: function (ok, nej) {
          var felt = function (r, k) { var m = /^(\w+)->>(\w+)$/.exec(k); return m ? (r[m[1]] ? r[m[1]][m[2]] : undefined) : r[k]; };
          var ram = RAEKKER.filter(function (r) { return f.every(function (p) { return String(felt(r, p[0])) === String(p[1]); }); }), data;
          var VENT = window.__DL_VENT || 0; if (VENT && !q._ventet) { q._ventet = true; return new Promise(function (r) { setTimeout(r, VENT); }).then(function () { return q.then(ok, nej); }); }
          if (op === 'insert') { var r = Object.assign({ id: 'dl-' + (++nr), brief: null, created_at: new Date(Date.now() + nr).toISOString() }, vaerdi); RAEKKER.push(r); data = q._en || q._ens ? r : r; return Promise.resolve({ data: JSON.parse(JSON.stringify(r)), error: null }).then(ok, nej); }
          if (op === 'update') { ram.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(vaerdi))); }); data = ram; }
          else if (op === 'delete') { RAEKKER = RAEKKER.filter(function (r) { return ram.indexOf(r) < 0; }); data = ram; }
          else data = q._en ? (ram[0] || null) : ram;
          return Promise.resolve({ data: JSON.parse(JSON.stringify(data)), error: null }).then(ok, nej);
        } };
      return q;
    };
    sb.from = function (t) { if (t !== 'content_ideer') return _from(t); return { select: function () { return kaede('select'); }, insert: function (x) { return kaede('insert', x); }, update: function (x) { return kaede('update', x); }, delete: function () { return kaede('delete'); } }; };
    var dag = function (d) { var x = new Date(); x.setDate(x.getDate() + d); return datoDK(x); };
    var raa = function (titel, status, dato, type, brief) { var r = { id: 'dl-' + (++nr), kode: currentKode, titel: titel, type: type || 'Reel', soejle: 'Produktet', status: status, dato: dato, brief: brief || null, created_at: new Date(Date.now() + nr).toISOString() }; RAEKKER.push(r); return r.id; };
    var hent = async function () { await refreshIdeer(); await V(2500); };
    var stories = function (id) { return RAEKKER.filter(function (r) { return r.type === 'Story' && r.brief && String(r.brief.forOpslag || '') === String(id); }); };
    var raekke = function (id) { return RAEKKER.find(function (r) { return String(r.id) === String(id); }); };
    var godStory = function (bogst, id, titel) {
      var s = stories(id); tjek(s.length === 1, bogst + ': ' + s.length + ' stories til opslaget (skal være 1)'); if (s.length !== 1) return;
      var st = s[0]; tjek(st.titel === titel, bogst + ': storyens titel er »' + st.titel + '« (skal være opslagets »' + titel + '«)');
      tjek(st.brief.storytype === 'Opbygning til deling', bogst + ': storytypen er »' + st.brief.storytype + '«');
      tjek(st.status === 'Planlagt' && st.dato === raekke(id).dato, bogst + ': storyen står ikke Planlagt på opslagets dag');
      tjek(st.brief.tid === '11:00', bogst + ': storyens tid er »' + st.brief.tid + '« (skal være fire timer før 15:00 = 11:00)');
      var op = raekke(id); tjek(!!(op.brief && op.brief.delingAuto), bogst + ': opslaget har ikke fået mærket (så kunne storyen komme igen)');
    };
    var t15 = { tid: '15:00', hook: 'x' };
    var o1 = raa('Gammelt planlagt et', 'Planlagt', dag(5), 'Reel', t15), o2 = raa('Gammelt planlagt to', 'Planlagt', dag(9), 'Karrusel', t15),
        p = raa('Nytårsopslaget', 'Brief i gang', dag(6), 'Reel', t15), q2 = raa('Januarudsalg', 'Idé', dag(7), 'Reel', t15);
    await hent(); await V(1200);
    var foer = JSON.stringify([raekke(o1), raekke(o2)]);
    var urort = function (hvor) { tjek(stories(o1).length === 0 && stories(o2).length === 0, hvor + ': et andet opslag, der stod Planlagt, fik en story (' + stories(o1).length + ' + ' + stories(o2).length + ')');
      tjek(JSON.stringify([raekke(o1), raekke(o2)]) === foer, hvor + ': appen skrev på et andet opslag, kunden ikke trykkede på'); };
    await ideaStatusSet(p, 'Planlagt'); await V(2500);
    tjek(stories(p).length === 1, 'planlæg (ideaStatusSet): det planlagte opslag har ' + stories(p).length + ' stories (skal være 1)');
    urort('planlæg (ideaStatusSet)');
    await ideUpdate(q2, { status: 'Planlagt', dato: dag(7) }); await V(2500);
    tjek(stories(q2).length === 1, 'planlæg (ideUpdate): det planlagte opslag har ' + stories(q2).length + ' stories (skal være 1)');
    urort('planlæg (ideUpdate)');
    var c = await ideAdd({ titel: 'Nyt planlagt fra plusset', type: 'Billede', soejle: 'Produktet', status: 'Planlagt', dato: dag(10), brief: { tid: '15:00' } }); await V(2500);
    tjek(!!(c && c.id) && stories(c.id).length === 1, 'opret som Planlagt (ideAdd): det nye opslag har ikke sin ene story');
    urort('opret som Planlagt (ideAdd)');
    await hent(); await V(1500); urort('efter genindlæsning');
    sb.from = _from;
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE GAMLEOPSLAG ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') : 'OK ' + n + ' ' + B + ': kun det opslag, kunden planlægger, får en story'));
}, 3000);
