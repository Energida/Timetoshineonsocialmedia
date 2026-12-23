/* DELINGALLE (REN FEJL 22/12, Idas skærmbillede af live-kalenderen på 1440: fire opslag Planlagt 28/12–1/1 uden story »Opbygning til deling« · »vi havde da også aftalt at når et opslag blev planlagt skulle der automatisk komme en opbygning til deling?«).
   Storyen kom kun ved skiftet Forslag → Planlagt. Prøven bruger sin egen lille base i hukommelsen (selens base er tom), og kræver:
   A Idé → Planlagt giver én story · B Brief i gang → Planlagt · C oprettet direkte som Planlagt · D opslag, der allerede står Planlagt frem uden story, får INGEN ved indlæsning (løfte 32), men én, når kunden planlægger ·
   storyen er bundet til opslaget, har opslagets titel, typen »Opbygning til deling« og står fire timer før (15:00 → 11:00) · opslaget får mærket ·
   E frem og tilbage giver stadig kun én · F sletter kunden storyen (også en, hun selv har lavet), kommer den ikke igen · G intet for en dag, der er gået · H ingen story til en story · I et opslag midt i plussets trin får først storyen bagefter ·
   J intet for et opslag uden navn · K to enheder (langsom base) giver stadig én · L kundens idé tabes ikke, mens en story oprettes af sig selv. */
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
    var a = raa('Trends 2027', 'Idé', dag(6), 'Reel', t15), b = raa('Acorns Wrapped', 'Brief i gang', dag(7), 'Karrusel', t15), d = raa('Sidste chance nytår reminder', 'Planlagt', dag(8), 'Reel', t15),
        g = raa('Gammelt opslag', 'Planlagt', dag(-2), 'Reel', t15), h = raa('Story 1', 'Planlagt', dag(6), 'Story', { format: 'Story', storytype: 'Check-in' }), ii = raa('Plusset i gang', 'Planlagt', dag(9), 'Reel', t15);
    window.__FTF = { slut: false }; window.__FTF_NY = ii;   /* opslaget står midt i plussets trin */
    await hent();
    /* D (LØFTE 32, Le Chef 23/12): et opslag, der allerede står Planlagt frem uden story, får INGEN ved indlæsning — appen skriver aldrig af sig selv; storyen kommer, når kunden selv planlægger */
    await V(1500); await hent();
    tjek(stories(d).length === 0 && !(raekke(d).brief && raekke(d).brief.delingAuto), 'D: appen skrev storyen ved indlæsning uden et tryk (løfte 32)');
    await ideaStatusSet(d, 'Brief i gang'); await V(400); await ideaStatusSet(d, 'Planlagt'); await V(2000);
    godStory('D (planlagt med kundens tryk)', d, 'Sidste chance nytår reminder');
    tjek(stories(g).length === 0, 'G: en dag, der er gået, fik en story');
    tjek(stories(h).length === 0 && !RAEKKER.some(function (r) { return r.type === 'Story' && r.brief && String(r.brief.forOpslag || '') === String(h); }), 'H: en story fik en story');
    tjek(stories(ii).length === 0, 'I: opslaget midt i plussets trin fik en story, før trinnene var færdige');
    window.__FTF.slut = true; await (window.delingAutoFej ? (delingAutoFej(0), V(2000)) : V(2000));
    if (window.delingAutoFej) godStory('I (efter plussets trin)', ii, 'Plusset i gang');
    await ideaStatusSet(a, 'Planlagt'); await V(2000);
    godStory('A (Idé → Planlagt)', a, 'Trends 2027');
    await ideaStatusSet(b, 'Planlagt'); await V(2000);
    godStory('B (Brief i gang → Planlagt)', b, 'Acorns Wrapped');
    var c = await ideAdd({ titel: 'Rest', type: 'Billede', soejle: 'Produktet', status: 'Planlagt', dato: dag(10), brief: { tid: '15:00' } }); await V(2500);
    if (c && c.id) godStory('C (oprettet som Planlagt)', c.id, 'Rest'); else tjek(false, 'C: opslaget blev ikke oprettet');
    await ideaStatusSet(a, 'Idé'); await V(600); await ideUpdate(a, { status: 'Planlagt', dato: dag(6) }); await V(2000);
    tjek(stories(a).length === 1, 'E: frem og tilbage gav ' + stories(a).length + ' stories (skal være 1)');
    var sd = stories(d)[0]; if (sd) { var _cf = window.confirm; window.confirm = function () { return true; }; await ideDelete(sd.id); window.confirm = _cf; await V(400); await hent(); await ideaStatusSet(d, 'Brief i gang'); await V(400); await ideaStatusSet(d, 'Planlagt'); await V(2000);
      tjek(stories(d).length === 0, 'F: storyen kom igen, efter kunden havde slettet den'); }
    /* F2: en story, kunden selv har lavet (uden mærke), og som kunden sletter, kommer heller ikke igen */
    var f2 = raa('Eget opslag', 'Planlagt', dag(11), 'Reel', t15), f2s = raa('Eget opslag', 'Planlagt', dag(11), 'Story', { format: 'Story', storytype: 'Opbygning til deling', forOpslag: f2, tid: '11:00' });
    await hent(); tjek(stories(f2).length === 1, 'F2: ' + stories(f2).length + ' stories, før kunden sletter (skal være 1, den hun selv lavede)');
    await ideDelete(f2s); await V(600); await hent();
    tjek(stories(f2).length === 0, 'F2: storyen, kunden selv havde lavet og slettet, kom igen ved næste indlæsning');
    /* J: et opslag uden navn (plussets tomme række) får ingen story */
    var j = raa('', 'Planlagt', dag(12), '', null); await hent();
    tjek(stories(j).length === 0, 'J: et opslag uden navn fik en story');
    /* K: to enheder — den anden enhed har allerede lavet storyen i basen; denne enhed ved det ikke endnu (langsom base, 800 ms pr. kald) */
    var k = raa('To enheder', 'Idé', dag(13), 'Reel', t15); await hent();
    raa('To enheder', 'Planlagt', dag(13), 'Story', { format: 'Story', storytype: 'Opbygning til deling', forOpslag: k, tid: '11:00' });
    window.__DL_VENT = 800; await ideaStatusSet(k, 'Planlagt'); await V(6000); window.__DL_VENT = 0;
    tjek(stories(k).length === 1, 'K: to enheder gav ' + stories(k).length + ' stories (skal være 1)');
    /* L: kundens idé til opbygningen tabes ikke, mens en story oprettes af sig selv */
    var sa = stories(a)[0], _bid = BRIEF_ID;
    if (sa) { BRIEF_ID = a; window.__DELING_I_GANG = true; window.__DELING_NY = true; var lp = delingIdeGem('Min idé til opbygningen'); await V(700); window.__DELING_I_GANG = false; await lp; await V(1500); BRIEF_ID = _bid;
      var ser = (stories(a)[0].brief.storyserie || []).map(function (e) { return e && e.ide; });
      tjek(ser.indexOf('Min idé til opbygningen') > -1, 'L: kundens idé forsvandt, mens en story blev oprettet af sig selv'); } else tjek(false, 'L: ingen story til A');
    sb.from = _from;
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  fejl.forEach(function (f) { console.log('SELE DELINGALLE FEJL ' + B + ': ' + f); });
  console.log('SELE DELINGALLE ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK ' + n) + ' ' + B + (fejl.length ? '' : ': storyen »Opbygning til deling« kommer ved alle veje til Planlagt, én gang'));
}, 2500);
