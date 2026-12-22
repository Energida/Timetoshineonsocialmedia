/* HJEMDOED (sikkerhedschefens løfte 8 på 1440: »Markér som udført« og »Fortryd« på Hjem uden synlig virkning): appen henter idéerne igen efter et sideskift, og en række, der var tegnet før,
   pegede på et opslag, der ikke længere stod i listen — trykket gjorde ingenting. A · Markér på en gammel række: listen tegnes om (rækken forsvinder) · B · Markér + Fortryd på en frisk liste: status
   frem og tilbage (uændret) · D · ud af en åben brief via menuen (showTab(3), som sidemenuens »Forsiden«): briefens klasser hænger ikke ved, og »Markér som udført« virker · C · Fortryd, når opslaget er væk: listen tegnes om, og det siges ærligt. Intet gemmes: ideUpdate er prøvens egen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); };
  var glU = window.ideUpdate, glB = window.husBesked, glI = IDEER.slice(), beskeder = [];
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    window.ideUpdate = async function () { return true; }; window.husBesked = function (t) { beskeder.push(String(t)); };
    try { ideUpdate = window.ideUpdate; husBesked = window.husBesked; } catch (e) {}
    var iso = huIso(new Date()), ny = function (id, st) { return mapIdeRow({ id: id, kode: "HINGES2026", titel: "HJD " + id, status: st || "Planlagt", soejle: "Produkt", type: "Reel", dato: iso, brief: { tid: "19:00" }, created_at: new Date().toISOString() }); };
    var knap = function (id) { return [].filter.call(document.querySelectorAll('.hf-cir-k'), function (b) { return b.getClientRects().length && (b.getAttribute('onclick') || '').indexOf("'" + id + "'") > -1; })[0] || null; };
    var fortryd = function () { return [].filter.call(document.querySelectorAll('button'), function (q) { return /^\s*Fortryd\s*$/.test(q.textContent) && q.getClientRects().length; }).pop() || null; };
    /* A */
    IDEER.length = 0; IDEER.push(ny("hjdA")); showTab(3); hjemUgeTegn(); await V(800);
    var a = knap("hjdA"); T(!!a, "A · rækken med »Markér som udført« står ikke på Hjem — prøven måler ikke det, den skal");
    IDEER.length = 0; IDEER.push(ny("hjdA2"));   /* idéerne er hentet igen: rækken er gammel */
    if (a) { a.click(); await V(700); T(!knap("hjdA"), "A · tryk på en gammel række gjorde ingenting (rækken står der stadig, knappen er død)"); }
    /* B */
    IDEER.length = 0; IDEER.push(ny("hjdB")); hjemUgeTegn(); await V(600);
    var b = knap("hjdB"), xb = IDEER[0]; if (b) { b.click(); await V(700); }
    T(xb.status !== "Planlagt", "B · »Markér som udført« ændrede ikke status (" + xb.status + ")");
    var f = fortryd(); T(!!f, "B · kvitteringen har ingen »Fortryd«");
    var frisk = ny("hjdB", xb.status); frisk.brief = Object.assign({}, xb.brief); IDEER.length = 0; IDEER.push(frisk);   /* hentet igen: nyt objekt, samme opslag */
    if (f) { f.click(); await V(700); T(frisk.status === "Planlagt", "B · »Fortryd« gav ikke status »Planlagt« tilbage (" + frisk.status + ")"); }
    /* C */
    IDEER.length = 0; IDEER.push(ny("hjdC")); hjemUgeTegn(); await V(600);
    var c = knap("hjdC"); if (c) { c.click(); await V(700); }
    var fc = fortryd(); IDEER.length = 0; IDEER.push(ny("hjdC2")); beskeder.length = 0;
    if (fc) { fc.click(); await V(700); }
    T(!!fc && beskeder.some(function (t) { return /fortryd/i.test(t); }), "C · »Fortryd«, da opslaget var væk, sagde ingenting (beskeder: " + JSON.stringify(beskeder) + ")");
    T(!!knap("hjdC2"), "C · listen blev ikke tegnet om efter »Fortryd«");
    /* D · Hjem → brief → hurtigt tilbage til Hjem (før holdet er sluppet): »Markér som udført« skal ses med det samme */
    IDEER.length = 0; IDEER.push(ny("hjdD")); IDEER.push(mapIdeRow({ id: "hjdDb", kode: "HINGES2026", titel: "HJD brief", status: "Brief i gang", soejle: "Produkt", type: "Reel", dato: null, brief: { beskrivelse: "x" }, created_at: new Date().toISOString() }));
    showTab(3); hjemUgeTegn(); await V(1600);
    try { openBriefSide("hjdDb"); } catch (e) {} await V(350);
    try { showTab(3); hjemUgeTegn(); } catch (e) {} await V(250);
    try { turLuk(); } catch (e) {} try { var to = document.getElementById("turOverlay"); if (to) to.remove(); } catch (e) {} await V(100);   /* rundvisningen, der starter ved første brief, tager bevidst trykkene — den er ikke det, der måles */
    await V(1500); T(!document.body.classList.contains("brief-aaben"), "D · briefens klasse »brief-aaben« hænger ved på Hjem efter brief → Forsiden (" + document.body.className.match(/brief-[a-z]+|b3-[a-z]+/g) + ")");
    var d = knap("hjdD"), xd = IDEER[0];
    T(!!d, "D · efter brief → Hjem står rækken ikke på Hjem (hold: " + !!SK_HOLD + ")");
    /* RULLET FREM SOM HOS KUNDEN (Fejltråden 23/12): rækken står ca. 10 px over telefonens bundmenu på 390 × 844; en lille forskydning (skrift, der kommer sent på en travl maskine) lagde den under bundmenuen (bn-d3),
       og så faldt tjekket, selvom kunden blot ruller. Rækken rulles frem, før trykket prøves — et lag, der dækker den (briefen, der hænger ved), fanges stadig. Det er ikke en lempelse. */
    if (d) { try { d.scrollIntoView({ block: "center" }); } catch (e) {} await V(300); }
    if (d) { var rq = d.getBoundingClientRect(), hit = document.elementFromPoint(rq.left + rq.width / 2, rq.top + rq.height / 2);
      T(!!hit && (hit === d || d.contains(hit) || hit.closest(".hf-cirp") === d.closest(".hf-cirp")), "D · »Markér som udført« kan ikke rammes efter brief → Hjem (" + (hit && (hit.id || String(hit.className))) + ")");
      d.click(); await V(450);
      T(xd.status !== "Planlagt" && !knap("hjdD"), "D · efter brief → Hjem: trykket på »Markér som udført« ses ikke inden for 0,45 sek. (status " + xd.status + ", rækken står: " + !!knap("hjdD") + ", hold: " + !!SK_HOLD + ")"); }
    await V(4200);
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  finally { window.ideUpdate = glU; window.husBesked = glB; try { ideUpdate = glU; husBesked = glB; } catch (e) {} IDEER.length = 0; glI.forEach(function (x) { IDEER.push(x); }); }
  console.log('SELE HJEMDOED ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
