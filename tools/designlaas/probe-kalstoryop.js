/* KALSTORYOP · STORYENS LINJE VISER OPSLAGET (KALFLISER, Chef 29/12 runde 3, punkt A: »storyens tredje linje bliver »3 stories · <opslagets titel>«, klippet på én linje med »…« uden mellemrum,
   samme grå som i dag, uden ny linje og uden nyt element. Uden opslag er den som i dag. Det gælder kalender og Forside under KALFLISER_TAENDT«).
   Prøvedata kun i hukommelsen, i dag: et opslag med lang titel, en story bundet til det (brief.forOpslag, 3 slides) og en story uden opslag (3 slides). Kontakten tændes kun i prøven.
   Kalenderen (computer: .uge-op i uge; telefon: #kalUgeTlf) og Forsiden (#screen3 .hf): den bundne storys linje begynder med »3 stories · « efterfulgt af begyndelsen af opslagets titel,
   står på én linje, er klippet med »…« uden mellemrum før (ingen CSS-afskæring), har samme farve og skriftstørrelse som den ubundne storys linje, og flisen har ikke flere linjer/elementer end den ubundne;
   den ubundne viser præcis »3 stories«. Faldt på grenens forrige commit c219881c, består på grenen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var W = innerWidth, PC = W > 900, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var hel = function (e) { return e ? ren(e.getAttribute("data-hel") || e.textContent) : ""; };
  for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await V(150);
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) {} try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    var d = new Date(), D = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var OT = "Sådan arbejder vi med farver i butikken, i vinduerne og på hjemmesiden hele året";
    var ser = [{ t: "Tekst", q: "a" }, { t: "", q: "b" }, { t: "", q: "", s: ["Ja", "Nej"] }];
    IDEER.push({ id: "kso-op", titel: OT, type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: D, brief: { format: "Reel", hvemPerson: "Annette", delingAuto: true } });
    IDEER.push({ id: "kso-b", titel: OT, type: "Story", format: "Story", status: "Planlagt", dato: D, brief: { hvemPerson: "Annette", storytype: "Opbygning til deling", forOpslag: "kso-op", storyserie: ser } });
    IDEER.push({ id: "kso-u", titel: "Uden opslag", type: "Story", format: "Story", status: "Planlagt", dato: D, brief: { hvemPerson: "Line", storytype: "Spørgsmål og svar", storyserie: ser } });
    var flader = [];
    showTab(8); await V(900);
    if (PC) { try { calUgeStart = (function () { var m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); m.setHours(0, 0, 0, 0); return m; })(); calVisning("uge"); } catch (e) {} } else { try { HU_OFF = 0; KN_VALGT = null; kalNyOmtegn(); } catch (e) {} }
    await V(1300); flader.push(["Kalenderen", PC ? "#screen8 .uge-op.kalfl-story" : "#kalUgeTlf .hf-rk.kalfl-story", PC ? ".kalfl-antal" : ".hf-stl"]);
    var maal = function (navn, sel, lsel) {
      var fl = [].filter.call(document.querySelectorAll(sel), function (x) { return x.getClientRects().length; });
      var find = function (tt) { return fl.filter(function (x) { return hel(x.querySelector(".t, .hf-rt > b")) === tt; })[0]; };
      var b = find("Opbygning til deling"), u = find("Spørgsmål og svar");
      tjek(!!b, navn + " " + W + ": storyen bundet til opslaget vises ikke"); tjek(!!u, navn + " " + W + ": storyen uden opslag vises ikke"); if (!b || !u) return;
      var lb = b.querySelector(lsel), lu = u.querySelector(lsel);
      tjek(lu && ren(lu.textContent) === "3 stories", navn + " " + W + ": storyen uden opslag viser ikke præcis »3 stories« (»" + (lu ? ren(lu.textContent) : "ingen linje") + "«)");
      if (!lb) { tjek(false, navn + " " + W + ": den bundne story har ingen linje under titlen"); return; }
      var vis = lb.textContent, h = hel(lb);
      tjek(h === "3 stories · " + OT, navn + " " + W + ": linjen er »" + h.slice(0, 60) + "«, ikke »3 stories · " + OT.slice(0, 20) + "…«");
      tjek(/^3 stories · \S/.test(vis), navn + " " + W + ": linjen viser ikke »3 stories · « og opslagets titel (»" + vis.slice(0, 40) + "«)");
      tjek(/…$/.test(vis) && !/\s…$/.test(vis) && h.indexOf(vis.slice(0, -1)) === 0, navn + " " + W + ": linjen er ikke klippet ved et helt tegn med »…« uden mellemrum (»" + vis.slice(-20) + "«)");
      tjek(lb.scrollWidth <= lb.clientWidth + 1, navn + " " + W + ": CSS skærer linjen af (" + lb.scrollWidth + " > " + lb.clientWidth + ")");
      var r = document.createRange(); r.selectNodeContents(lb); var tops = []; [].forEach.call(r.getClientRects(), function (q) { if (q.width > 0.5 && !tops.some(function (t) { return Math.abs(t - q.top) < 3; })) tops.push(q.top); });
      tjek(tops.length === 1, navn + " " + W + ": linjen står på " + tops.length + " linjer");
      var cb = getComputedStyle(lb), cu = getComputedStyle(lu);
      tjek(cb.color === cu.color && cb.fontSize === cu.fontSize, navn + " " + W + ": linjen har ikke samme grå og størrelse som i dag (" + cb.color + " " + cb.fontSize + " mod " + cu.color + " " + cu.fontSize + ")");
      tjek(b.querySelectorAll("*").length === u.querySelectorAll("*").length && Math.abs(b.getBoundingClientRect().height - u.getBoundingClientRect().height) < 1.5, navn + " " + W + ": den bundne story har flere elementer eller er højere end den uden opslag (" + Math.round(b.getBoundingClientRect().height) + " mod " + Math.round(u.getBoundingClientRect().height) + ")");
    };
    maal.apply(null, flader[0]);
    try { HU_OFF = 0; HU_VALGT = null; } catch (e) {} try { document.body.classList.remove("hjem-facit"); showTab(3); renderHome(); hjemUgeTegn(); } catch (e) {} await V(1400);
    maal("Forsiden", "#screen3 .hf .hf-rk.kalfl-story", ".hf-stl");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { localStorage.removeItem("kalfliser"); } catch (e) {} try { KALFLISER_TAENDT = false; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALSTORYOP FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KALSTORYOP FEJLET " + fejl.length + " " + innerWidth : "SELE KALSTORYOP OK " + innerWidth + ": " + n + " tjek — storyen viser »3 stories · <opslagets titel>« på én linje med »…«, i dagens grå, i Kalenderen og på Forsiden");
}, 400);
