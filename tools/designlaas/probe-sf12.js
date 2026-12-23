/* SF12 (ren fejl 22/12, regel 6; byggetrådens uafhængige 1:1 af STORYFUNK): i storyens redigering stod værktøjsfliserne (Tekst, Billede, Måling …) og underlinjen (Skrift, Effekt, Farve) med 8 px imellem.
   Låsen 17/12: »12 px mellem knapper«, aldrig 16. Prøven åbner en story-brief og Tekst og kræver 12 px mellem hver flise i værktøjslinjen og i underlinjen, alle værktøjsfliser på én linje
   og lige brede (lås 21/11), og at storyen ikke springer i bredden, når Tekst åbnes. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var syn = function (e) { return !!(e && e.getClientRects().length); };
  var mel = function (sel, navn) {
    var l = document.querySelector(sel); T(syn(l), W + " " + navn + ": linjen ses ikke"); if (!syn(l)) return [];
    var k = [].filter.call(l.children, syn), r = k.map(function (c) { return c.getBoundingClientRect(); });
    for (var i = 1; i < r.length; i++) { var g = Math.round((r[i].left - r[i - 1].right) * 10) / 10; T(Math.abs(g - 12) <= 0.5, W + " " + navn + ": " + g + " px mellem »" + k[i - 1].textContent.trim() + "« og »" + k[i].textContent.trim() + "« (skal være 12)"); }
    T(r.every(function (q) { return Math.abs(q.top - r[0].top) < 1; }), W + " " + navn + ": fliserne står ikke på én linje");
    return r;
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    try { briefAutosavePlan = function () {}; } catch (e) {} window.kursusBlobGem = function () {};
    IDEER.push({ id: "sf12", titel: "PRØVE Story", soejle: "Story", type: "Story", status: "Planlagt", dato: "2026-12-22", brief: { format: "Story", storytype: "Opbygning til deling",
      storyserie: [{ t: "Tekst", tOn: true, q: "Hvad gør du først mandag morgen?", s: ["", ""], m: "" }] } });
    try { openBriefSide("sf12"); } catch (e) { fejl.push("briefen: " + e.message); }
    for (var w = 0; w < 30 && !document.querySelector("#storySerie .ss-el.sf-ny .sf-vaerk"); w++) await V(250);
    await V(800);
    var el = document.querySelector("#storySerie .ss-el.sf-ny"), b0 = el ? Math.round(el.getBoundingClientRect().width) : 0;
    var rv = mel("#storySerie .ss-el.sf-ny .sf-vaerk", "værktøjslinjen");
    T(rv.length >= 7, W + " værktøjslinjen: " + rv.length + " fliser (mindst 7: Tekst · Meningsmåling · Video · Baggrund · Skabelon · Musik · Link — »Billede« og »Efter opslaget« er fjernet efter Idas ord 23/12)");
    T(rv.every(function (q) { return Math.abs(q.width - rv[0].width) < 1; }), W + " værktøjslinjen: fliserne er ikke lige brede (" + rv.map(function (q) { return Math.round(q.width); }).join(", ") + ")");
    var vk = document.querySelector('#storySerie .ss-el.sf-ny .sf-vk[data-vk="tekst"]');
    if (vk && !syn(document.querySelector("#storySerie .sf-under"))) { vk.click(); await V(700); }
    if (!document.body.classList.contains("sf-rum-paa") && !syn(document.querySelector("#storySerie .sf-under"))) { vk = document.querySelector('#storySerie .ss-el.sf-ny .sf-vk[data-vk="tekst"]'); if (vk) { vk.click(); await V(700); } }
    var RUM = document.body.classList.contains("sf-rum-paa"); /* CAPCUT-RUMMET (Idas »Ja, læg det ud« 23/12, REDRUM_TAENDT): når rummet er åbent, måles rummets udgave af kravet */ var ru = mel(RUM ? "#storySerie .ss-el.sf-rum .sf-rum-linje" : "#storySerie .ss-el.sf-ny .sf-under", "underlinjen (Skrift, Effekt …)");
    T(ru.length >= 2, W + " underlinjen: " + ru.length + " fliser");
    el = document.querySelector("#storySerie .ss-el.sf-ny"); var b1 = el ? Math.round(el.getBoundingClientRect().width) : 0;
    if (!RUM) T(Math.abs(b1 - b0) <= 1, W + " storyen springer i bredden ved Tekst: " + b0 + " → " + b1);   /* i rummet fylder storyen skærmen; billedets faste størrelse måles af REDRUM C */
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE SF12 FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE SF12 FEJLET " + fejl.length + " " + W : "SELE SF12 OK " + W + " (" + n + " tjek)");
}, 400);
