/* KALUGENU (MELLEMTILSTANDE 18/12, eftertjekket hos GitHub på 3827, 3829 og 3830: »390 px · Kalenderen: plusset → Nyt opslag · UFÆRDIGT INDHOLD: section.hf-blok.hf-dsg<div.hf.hf-tlf<#kalUgeTlf
   … kommer først til efter første billede (det sidste efter 41–44 ms)«). Årsag: hjemUgeTegn tegnede Kalenderens uge 30 ms EFTER kaldet (samletimer), så arket stod i første billede, og ugen bag
   det blev skrevet om bagefter — på en langsom maskine over 40 ms. Reglen (et klik giver ÉT skift): står Kalenderen fremme, er ugen tegnet færdig, før næste billede.
   Prøven: Kalenderen på telefonen; plusset → Nyt opslag (og et rent kald af hjemUgeTegn). Hver skrivning til #kalUgeTlf noteres; ingen må komme efter det første billede efter klikket.
   Flere kald i samme klik må kun give én tegning. Intet gemmes: opretOpslag er udskiftet med en prøveudgave, der lægger opslaget i hukommelsen og tegner som den rigtige. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); }, B = innerWidth;
  var d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML'), skriv = [], maal = false, t0 = 0;
  try {
    try { dagensKortLuk(); } catch (e) {}
    try { showTab(8); } catch (e) {} await V(1500);
    var ku = document.getElementById('kalUgeTlf');
    T(!!ku && ku.getClientRects().length > 0, 'Kalenderens uge (#kalUgeTlf) står ikke fremme på telefonen — prøven måler ikke det, den skal');
    Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: d.get, set: function (v) { if (maal && this.id === 'kalUgeTlf') skriv.push(performance.now() - t0); return d.set.call(this, v); } });
    var foersteBillede = function () { return new Promise(function (r) { requestAnimationFrame(function () { r(performance.now() - t0); }); }); };
    /* 1) et rent kald: ugen skal være tegnet, før næste billede */
    skriv = []; maal = true; t0 = performance.now(); var fb = foersteBillede(); hjemUgeTegn(); var f1 = await fb; await V(400); maal = false;
    T(skriv.length >= 1, 'hjemUgeTegn tegnede slet ikke Kalenderens uge (' + skriv.length + ' skrivninger)');
    T(skriv.filter(function (x) { return x > f1; }).length === 0, 'Kalenderens uge skrives om EFTER første billede (' + skriv.map(Math.round).join(', ') + ' ms; billedet ' + Math.round(f1) + ' ms)');
    /* 2) tre kald i samme klik = én tegning */
    skriv = []; maal = true; t0 = performance.now(); hjemUgeTegn(); hjemUgeTegn(); hjemUgeTegn(); await V(400); maal = false;
    T(skriv.length === 1, 'tre kald i samme klik gav ' + skriv.length + ' tegninger af ugen (skal være én)');
    /* 3) plusset → Nyt opslag, som kunden gør det */
    var glOpr = window.opretOpslag; window.opretOpslag = async function (dato) { var rec = { id: 'kalugenu-' + Date.now(), titel: '', status: dato ? 'Planlagt' : 'Idé', dato: dato || rdIdag(), type: '', soejle: '' }; IDEER.push(rec); try { renderIdeas(); renderCalendar(); } catch (e) {} try { hjemUgeTegn(); } catch (e) {} try { renderCalendar(); } catch (e) {} return rec; };
    try { opretOpslag = window.opretOpslag; } catch (e) {}
    try { plusArk(); } catch (e) {} await V(800);
    skriv = []; maal = true; t0 = performance.now(); fb = foersteBillede(); plusArkVaelg('opslag'); var f3 = await fb; await V(600); maal = false;
    T(skriv.filter(function (x) { return x > f3; }).length === 0, 'plusset → Nyt opslag: Kalenderens uge skrives om EFTER første billede (' + skriv.map(Math.round).join(', ') + ' ms; billedet ' + Math.round(f3) + ' ms)');
    window.opretOpslag = glOpr; try { opretOpslag = glOpr; } catch (e) {}
    IDEER = (IDEER || []).filter(function (x) { return !/^kalugenu-/.test(String(x.id)); }); try { bsFlytLuk(); } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  try { Object.defineProperty(Element.prototype, 'innerHTML', d); } catch (e) {}
  console.log(fejl.length ? 'SELE KALUGENU FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.join(' | ') : 'SELE KALUGENU OK ' + B + ' (' + n + ' tjek)');
}, 3000);
