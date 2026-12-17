/* IBTAL (Ida 17/12 via Le Chef: »hvorfor er det at jeg nogle gange ser 81 i min indbakke og nogle gange 63?« — hun så også 68).
   Tallet på Indbakken i Backstage er altid det samme, og det passer med det, Indbakken viser og venter på Ida:
   »Opgaver fra kunder« (uden to-dos, »Godkend« og det, Ida har sat til side) + »Jeg skal bare have skrevet det ned« + kunder, der venter på svar.
   Det skifter ikke, mens en liste hentes (en liste, der ikke er hentet endnu, eller kundernes beskeder, der nulstilles efter et send). Intet hentes eller gemmes: listerne lægges i hukommelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); }, B = innerWidth;
  var tal = function () { var b = document.querySelector("[data-doer-m=indbakke] .dsb-badge, #dsbIndKnap .dsb-badge"); return b ? (parseInt(b.textContent, 10) || 0) : -1; };
  var glSet = null;
  setTimeout(function () { if (window.__IBTAL_UD) return; window.__IBTAL_UD = true; console.log("SELE IBTAL FEJL " + B + " (prøven blev ikke færdig på 65 sek.; " + fejl.length + " fund af " + n + " tjek indtil da) | " + fejl.join(" | ")); }, 65000);   /* vagt: altid en måling */
  try {
    /* IBTAL3 (18/12): hentningen kører ved start, FØR det senere script har oprettet BF3_SL_HENTET. Det efterlignes: funktionens egen tekst køres i et rum,
       hvor BF3_SL_HENTET endnu ikke findes (let efter return = »ikke oprettet endnu«). Hentningen må aldrig give en sidefejl, og tallet skal kunne regnes bagefter. */
    try {
      var glSlSikr = window.bf3SlHent, glProd = window.bf3ProdSikr, glMi = window.miSikrHentet, glAkt = window.aktForslagAlle;
      window.__IB_UP_HENTET = false; var tidl = Array.isArray(window.__AKT_FS) ? window.__AKT_FS : null;
      var foer = new Function("return (" + ibTalHentResten.toString() + "); let BF3_SL_HENTET;")();
      var udfald = "ingen";
      await foer().then(function () { udfald = "ok"; }, function (e) { udfald = "fejl: " + (e && e.message); });
      T(udfald === "ok", "hentningen ved start giver en sidefejl, før BF3_SL_HENTET findes (" + udfald + ") — tallet regnes ikke færdigt, før Indbakken åbnes");
      T(window.__IB_UP_HENTET === true, "hentningen ved start gør ikke tallet klar, når BF3_SL_HENTET ikke findes endnu");
      if (tidl) window.__AKT_FS = tidl;
    } catch (e) { T(false, "starttjekket kunne ikke køres: " + (e && e.message)); }
    try { dagensKortLuk(); } catch (e) {}
    var K = "PRVIBTAL"; try { VIRKSOMHEDSKODER[K] = { virksomhed: "Prøvekunde Tal", aktiv: true, pakke: "detaildrift" }; } catch (e) {}
    var NOTER = [{ id: "n1", t: "IBTAL note 1" }, { id: "n2", t: "IBTAL note 2" }, { id: "n3", t: "IBTAL note 3" }];
    var VENT = [{ slags: "opslag", kode: K, id: "o1", kunde: "Prøvekunde Tal", titel: "IBTAL opgave 1" }, { slags: "opslag", kode: K, id: "o2", kunde: "Prøvekunde Tal", titel: "IBTAL opgave 2" },
      { slags: "todo", kode: K, id: "t1", kunde: "Prøvekunde Tal", titel: "IBTAL to-do" }, { slags: "godkend", kode: K, id: "g1", kunde: "Prøvekunde Tal", titel: "IBTAL godkend" },
      { slags: "opslag", kode: K, id: "s1", kunde: "Prøvekunde Tal", titel: "IBTAL sat til side" }];
    var BESK = [{ kode: K, id: "b1", t: "IBTAL fra kunden", fra: "kunde", dato: "2026-12-17" }, { kode: "PRVIBTAL2", id: "b2", t: "IBTAL fra kunde 2", fra: "kunde", dato: "2026-12-17" }];
    try { VIRKSOMHEDSKODER.PRVIBTAL2 = { virksomhed: "Prøvekunde To", aktiv: true, pakke: "detaildrift" }; } catch (e) {}
    glSet = localStorage.getItem("bs_venter_set"); var set = {}; set["ib2:opslag:" + K + ":s1"] = 1; localStorage.setItem("bs_venter_set", JSON.stringify(set));
    var ygt = typeof YGT_SVAR_ALLE !== "undefined" && YGT_SVAR_ALLE, FORV = 3 + 2 + (ygt ? 2 : 0) + 2 + 1;   /* + »Mangler et produkt« (2 idéer) + »Nyt aktivitetsforslag« (1) — IBTAL2 */
    var UP = [{ type: "ideer", et: "Idé til manus", r: { id: "i1", t: "IBTAL idé 1" } }, { type: "ideer", et: "Idé til manus", r: { id: "i2", t: "IBTAL idé 2" } }];
    window.__IB_UP_HENTET = true; window.bf3UdenProdListe = function () { return UP.slice(); }; try { bf3UdenProdListe = window.bf3UdenProdListe; } catch (e) {}
    window.__AKT_FS = [{ id: "af1", navn: "IBTAL forslag", kat: "Arbejde" }]; window.aktForslagAlle = async function () { return window.__AKT_FS; }; try { aktForslagAlle = window.aktForslagAlle; } catch (e) {}
    try { AKT_DB = AKT_DB || {}; AKT_DB.beh = (AKT_DB.beh || []).filter(function (x) { return x !== "af1"; }); } catch (e) {}
    window.rodebutikGem = function () { NOTER = (RODEBUTIK || []).slice(); }; try { rodebutikGem = window.rodebutikGem; } catch (e) {}   /* »gemt« = prøvens egen liste; intet gemmes i basen */
    window.rodebutikHent = async function () { RODEBUTIK = NOTER.slice(); window.__RODE_HENTET = true; };
    window.venterHent = async function () { window.__VENTER = VENT.slice(); window.__VENTER_HENTET = true; return window.__VENTER; };   /* »læg til side« ændrer ikke listen, men markerer den på enheden */
    window.bf3BeskederHent = async function () { BF3_BESKEDER = BESK.slice(); window.__BF3_BESKEDER_HENTER = false; return BF3_BESKEDER; };
    rodebutikHent = window.rodebutikHent; venterHent = window.venterHent; bf3BeskederHent = window.bf3BeskederHent;
    await rodebutikHent(); await venterHent(); await bf3BeskederHent();
    bsIndbakkeBadge(); var t1 = tal();
    T(t1 !== -1, "Indbakkens tal findes ikke i menuen — prøven måler ikke det, den skal");
    T(t1 === FORV, "tallet er " + t1 + ", men Indbakken viser og venter med " + FORV + " (3 noter + 2 opgaver fra kunder" + (ygt ? " + 2 kunder, der venter på svar" : "") + "; to-do, »Godkend« og det, der er sat til side, står ikke i Indbakken)");
    /* rækkefølgen, listerne hentes i, ændrer ikke tallet */
    window.__VENTER = []; window.__VENTER_HENTET = false; bsIndbakkeBadge();
    T(tal() === t1, "tallet skifter til " + tal() + ", mens »Venter på dig« ikke er hentet endnu (stod " + t1 + ")");
    await venterHent(); bsIndbakkeBadge();
    BF3_BESKEDER = null; bsIndbakkeBadge();
    T(tal() === t1, "tallet skifter til " + tal() + ", når kundernes beskeder hentes igen efter et send (stod " + t1 + ")");
    BF3_BESKEDER = []; window.__BF3_BESKEDER_HENTER = true; bsIndbakkeBadge();
    T(tal() === t1, "tallet skifter til " + tal() + ", mens kundernes beskeder er ved at blive hentet (stod " + t1 + ")");
    await bf3BeskederHent(); bsIndbakkeBadge();
    /* Indbakken selv */
    try { visDashSide("indbakke"); } catch (e) {} await V(600);
    try { await Promise.race([indbakkeTegn(), V(5000)]); } catch (e) {} await V(900);   /* en hentning, der hænger, må ikke tage målingen med sig */
    var ib = document.getElementById("bsIndbakke"), tx = (ib && ib.textContent) || "";
    T(/IBTAL opgave 1/.test(tx) && /IBTAL note 1/.test(tx), "Indbakken viser ikke prøvens opgaver og noter — prøven måler ikke det, den skal");
    T(!/IBTAL to-do|IBTAL godkend|IBTAL sat til side/.test(tx), "Indbakken viser to-do, »Godkend« eller det, der er sat til side");
    T(tal() === FORV, "efter Indbakken er åbnet, er tallet " + tal() + " (skal være " + FORV + ")");
    /* IBTAL2 (Ida 17/12: »nu har jeg lige slettet en masse! hvorfor synkroniseres nummeret 82 ikke?«): tallet falder MED DET SAMME, når en række slettes, flyttes eller lægges til side — uden genindlæsning */
    var trin = async function (navn, fn) { var f0 = tal(); try { await fn(); } catch (e) { fejl.push(navn + ": handlingen fejlede (" + (e && e.message) + ")"); } await V(80); var f1 = tal();
      T(f1 === f0 - 1, navn + ": tallet stod " + f0 + " og står " + f1 + " lige efter (skal falde med 1 med det samme)"); await V(1200); T(tal() === f1, navn + ": tallet skiftede igen til " + tal() + ", da Indbakken var tegnet igen"); };
    await trin("slet en note", function () { ib2NoteSlet("n1"); });
    await trin("læg en opgave til side (Fjern fra Indbakken)", function () { var L = window.__BF3_IB_VENTER || [], i = L.findIndex(function (v) { return v && v.id === "o1"; }); if (i < 0) throw new Error("opgaven står ikke i Indbakken"); ib2Fjern(i); });
    await trin("flyt en note (Vælg → Flyt)", async function () { window.nyIdeGem = async function () { return "Flyttet."; }; try { nyIdeGem = window.nyIdeGem; } catch (e) {}
      bf3FlytAabn("n2"); await V(300); var k = (BF3_HJEM_VALG || []).filter(function (x) { return x.k !== "note"; })[0]; BF3_DROP_VALG.bf3ArkDrop = k ? k.k : "";
      var kn = [].filter.call(document.querySelectorAll("button"), function (b) { return b.offsetParent && /^\s*Flyt\s*$/.test(b.textContent); }).pop(); if (!kn) throw new Error("»Flyt« findes ikke i arket"); kn.click(); await V(400); });
    await trin("slet en idé under »Mangler et produkt«", function () { window.arkSpoerg = function (o) { o.ja(); }; try { arkSpoerg = window.arkSpoerg; } catch (e) {} window.manusIdeSlet = function (id) { UP = UP.filter(function (u) { return u.r.id !== id; }); }; try { manusIdeSlet = window.manusIdeSlet; } catch (e) {} ib2UdenProdSlet("ideer", "i1"); });
    await trin("slet et aktivitetsforslag", async function () { window.aktFaellesSkriv = async function (fn) { var u = { beh: (AKT_DB.beh || []).slice() }; fn(u); AKT_DB.beh = u.beh; return true; }; try { aktFaellesSkriv = window.aktFaellesSkriv; } catch (e) {} await aktFsSlet("af1"); });
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { if (glSet === null) localStorage.removeItem("bs_venter_set"); else localStorage.setItem("bs_venter_set", glSet); } catch (e) {}
  if (window.__IBTAL_UD) return; window.__IBTAL_UD = true;
  console.log(fejl.length ? "SELE IBTAL FEJL " + B + " (" + fejl.length + " fund af " + n + " tjek) | " + fejl.join(" | ") : "SELE IBTAL OK " + B + " (" + n + " tjek)");
}, 3000);
