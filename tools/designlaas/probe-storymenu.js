/* STORYMENU (REN FEJL 22/12, Ida på storysiden »Opbygning til deling«: »kæmpe fejl her i story med de 3 prikker og alt indholdet deri«): ⋯ på en story åbnede briefens menu »Briefen« med punkter, der intet gjorde på en story.
   Prøven åbner en story (kun i appens liste, intet i basen) og kræver: menuen hedder »Storyen«, har præcis Tilføj kommentar · Del (Kopiér linket · Tilføj til møde) · Giv en opgave · Send til et teammedlem · Slet (ingen »Ret titlen«: titlen er skabelonen, Idas regel 22/12),
   og hvert punkt gør noget synligt (kommentar-arket, opgave-arket, send-arket, »Er du sikker?« — der trykkes ikke ja). Briefens egen ⋯ på et opslag er uændret (»Briefen«, med Del). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var menu = function () { var m = document.getElementById('bsFlytMenu'); if (!m || getComputedStyle(m).display === 'none') return null; return m; };
  var ark = function () { var m = menu(); return m ? (m.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
  var punkter = function () { var m = menu(); return m ? Array.prototype.map.call(m.querySelectorAll('button'), function (b) { return (b.getAttribute('aria-label') || b.textContent || '').trim(); }).filter(function (x) { return x && !/^(Annullér|Luk|×)$/.test(x); }) : []; };
  var luk = async function () { try { bsFlytLuk(); } catch (e) {} try { if (document.activeElement) document.activeElement.blur(); } catch (e) {} await V(400); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500);
    var idag = datoDK(new Date()), k = currentKode;
    IDEER.push({ id: 'sm-op', kode: k, titel: 'Underholdning del 1', type: 'Reel', soejle: 'Produktet', status: 'Planlagt', dato: idag, brief: { tid: '12:00', delingAuto: true } });
    IDEER.push({ id: 'sm-st', kode: k, titel: 'Underholdning del 1', type: 'Story', soejle: 'Story', status: 'Planlagt', dato: idag, brief: { format: 'Story', storytype: 'Opbygning til deling', forOpslag: 'sm-op', tid: '08:00', storyserie: [{ t: '', q: '', s: ['', ''], m: '', ide: 'Vis bag kulissen' }] } });
    var aabn = async function (id) { openBriefSide(id); for (var w = 0; w < 50 && !(String(BRIEF_ID) === id && (document.querySelector('.screen.active') || {}).id === 'screen7'); w++) await V(100); await V(4500); };
    await aabn('sm-st');
    var prik = Array.prototype.find.call(document.querySelectorAll('#screen7 [onclick*="briefBaandMereArk"]'), function (b) { return b.getBoundingClientRect().width > 0; });
    T(!!prik, 'Storyen: ⋯ står ikke synligt på storysiden');
    if (prik) prik.click(); else briefBaandMereArk(); await V(600);
    var tt = menu() ? ((menu().querySelector('.ark-t, .bf3-ark-t, h3') || {}).textContent || '').trim() : '';
    T(tt === 'Storyen', 'Storyen: menuen hedder »' + tt + '« (skal hedde »Storyen«)');
    var pk = punkter(), skal = ['Tilføj kommentar', 'Del', 'Giv en opgave', 'Send til et teammedlem', 'Slet'];   /* ingen »Ret titlen«: titlen er skabelonen og skiftes med chipsene (Idas regel 22/12) */
    T(pk.join(' | ') === skal.join(' | '), 'Storyen: punkterne er »' + pk.join(' | ') + '« (skal være »' + skal.join(' | ') + '«)');
    await luk();
    var proev = async function (navn, krav, tekst) {
      briefBaandMereArk(); await V(500);
      var kn = Array.prototype.find.call(menu() ? menu().querySelectorAll('button') : [], function (b) { return (b.getAttribute('aria-label') || b.textContent || '').trim() === navn; });
      if (!kn) { T(false, 'Storyen: punktet »' + navn + '« findes ikke'); await luk(); return; }
      kn.click(); await V(1200);
      T(krav(), 'Storyen: »' + navn + '« gjorde ikke noget synligt (' + tekst + '; arket viser »' + ark().slice(0, 80) + '«)');
      await luk(); if ((document.querySelector('.screen.active') || {}).id !== 'screen7' || String(BRIEF_ID) !== 'sm-st') await aabn('sm-st');
    };
    await proev('Tilføj kommentar', function () { return /Kommentar/.test(ark()); }, 'kommentar-arket skal åbne');
    await proev('Del', function () { var p = punkter(); return p.join(' | ') === 'Kopiér linket | Tilføj til møde'; }, 'storyens Del skal have præcis Kopiér linket · Tilføj til møde, uden Print briefen og Send til godkendelse');
    /* Tilføj til møde inde i storyens Del åbner mødevalget */
    briefBaandMereArk(); await V(500); var dk = Array.prototype.find.call(menu() ? menu().querySelectorAll('button') : [], function (b) { return (b.getAttribute('aria-label') || b.textContent || '').trim() === 'Del'; }); if (dk) dk.click(); await V(800);
    var tm = Array.prototype.find.call(menu() ? menu().querySelectorAll('button') : [], function (b) { return (b.textContent || '').trim() === 'Tilføj til møde'; }); var _mv = window.moedeVaelgArk, mvId = null; try { moedeVaelgArk = function (id) { mvId = String(id); }; } catch (e) {} if (tm) tm.click(); await V(600); try { moedeVaelgArk = _mv; } catch (e) {}   /* kaldet fanges: uden møder i kalenderen ville det skrive i basen */
    T(!!tm && mvId === 'sm-st', 'Storyen: Del › Tilføj til møde gav ikke storyen videre til mødevalget (fik »' + mvId + '«)');
    await luk(); if ((document.querySelector('.screen.active') || {}).id !== 'screen7' || String(BRIEF_ID) !== 'sm-st') await aabn('sm-st');
    await proev('Giv en opgave', function () { return /Giv en opgave/.test(ark()); }, 'opgave-arket skal åbne');
    await proev('Send til et teammedlem', function () { return /Send til et teammedlem/.test(ark()); }, 'send-arket skal åbne');
    await proev('Slet', function () { return /Er du sikker/.test(ark()); }, '»Er du sikker?« skal komme');
    T(IDEER.some(function (x) { return x.id === 'sm-st'; }), 'Storyen blev slettet af prøven (der må aldrig trykkes ja)');
    /* briefens egen menu er uændret */
    await aabn('sm-op'); briefBaandMereArk(); await V(600);
    var tb = menu() ? ((menu().querySelector('.ark-t, .bf3-ark-t, h3') || {}).textContent || '').trim() : '', pb = punkter();
    T(tb === 'Briefen', 'Opslaget: briefens menu hedder »' + tb + '« (skal stadig hedde »Briefen«)');
    T(pb.indexOf('Del') > -1 && pb.indexOf('Tilføj kommentar') > -1, 'Opslaget: briefens menu mangler Del eller Tilføj kommentar (' + pb.join(' | ') + ')');
    await luk();
  } catch (e) { fejl.push('prøven fejlede: ' + e.message); }
  fejl.forEach(function (f) { console.log('SELE STORYMENU FEJL ' + B + ': ' + f); });
  console.log('SELE STORYMENU ' + (fejl.length ? 'FEJLET ' + fejl.length : 'OK ' + n) + ' ' + B + (fejl.length ? '' : ': storyen har sin egen menu, og hvert punkt virker'));
}, 2500);
