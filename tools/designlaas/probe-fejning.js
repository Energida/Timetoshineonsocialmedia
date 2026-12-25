/* FEJNING (Le Chef 23/12 med Idas ord »det er galt ALLE steder« og »hvordan HELVEDE kan det ske at denne aftale ikke er indrammet i sin egen flise?? … og poppins skal ud af baggrundsflisen!!«).
   Fejeprøven går gennem hver side og hver fane i Backstage (?vis=dash) og i kundeappen (?vis=kunde) på 390 og 1440, med store datasæt, og lister HVERT sted, hvor:
     a  et listepunkt/en række står løst i en baggrundsflise uden sin egen flise (lås 13/12 »hver besked i sin egen flise«); tabelrækker tælles for sig (a-tabel)
     b  en Poppins-overskrift eller -etiket står inde i en baggrundsflise (lås 22/12 kl. 23.10)
     c  tekst står i versaler eller med spatiering, også kolonnenavne (lås 11/12)
     d  en flise mangler 1 px grå ramme #DEDEDE eller husets skygge (lås 23/12 kl. 13.10)
     e  en grå hjælpesætning (lås 20/11)
     f  mere end 12 px mellem fliser i samme liste
   Skriver »SELE FEJNING FUND <flade> <bredde> · <side> · <regel> · <antal> · eks …« pr. side og regel, og til sidst »SELE FEJNING OK/FEJL …«.
   BLOKERENDE pr. side: en side i FEJNING_LAAST må ingen fund have (siden rettes, så skrives den på listen). Andre sider advarer kun. */
var FEJNING_LAAST = ["backstage:Indbakken", "kunde:Profil", "backstage:Hjem"];   /* rettede sider, »flade:side«: her må intet fund stå (Backstages Indbakken og kundens Profil 23/12 · Backstages Hjem 23/12, Le Chef) */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var W = innerWidth;
  var DASH = /vis=dash/.test(String(top.location.search || location.search)) || document.body.classList.contains("dash-mode");
  var FL = DASH ? "backstage" : "kunde", fund = {}, sider = 0, laastFejl = [];
  function cs(e) { return getComputedStyle(e); }
  function rgb(f) { var m = String(f).match(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null; }
  function synligBg(e) { var c = rgb(cs(e).backgroundColor); return c && c.a > 0.05; }
  function bgAf(e) { while (e && e.nodeType === 1) { var c = rgb(cs(e).backgroundColor); if (c && c.a > 0.05) return cs(e).backgroundColor; e = e.parentElement; } return "rgb(255, 255, 255)"; }
  function lag(sh) { return (!sh || sh === "none") ? [] : sh.split(/,(?![^(]*\))/).map(function (l) { return { inset: /inset/.test(l), px: (l.match(/-?[\d.]+px/g) || []).map(parseFloat), farve: (l.match(/rgba?\([^)]*\)/) || [""])[0] }; }); }
  function skygge(c) { return lag(c.boxShadow).some(function (l) { return !l.inset && l.px.length >= 3 && l.px[2] >= 20; }); }
  function graa(f) { return /rgba?\(222, 222, 222(, 1)?\)/.test(f); }
  function ramme(c) {
    var k = ["Top", "Right", "Bottom", "Left"].every(function (s) { return parseFloat(c["border" + s + "Width"]) >= 1 && c["border" + s + "Style"] !== "none" && graa(c["border" + s + "Color"]); });
    return k || lag(c.boxShadow).some(function (l) { return l.px.length >= 4 && l.px[0] === 0 && l.px[1] === 0 && l.px[2] === 0 && l.px[3] >= 1 && graa(l.farve); });
  }
  function harKant(c) { return ["Top", "Right", "Bottom", "Left"].every(function (s) { return parseFloat(c["border" + s + "Width"]) >= 1 && c["border" + s + "Style"] !== "none"; }); }
  var IKKE = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|IMG|VIDEO|CANVAS|svg|SVG|path|OPTION)$/;
  var UDE = "#bsFlytMenu, .ark-slor, .modal-back, #dagensKort, #turOverlay, nav, #sideNav, #bottomNav, .bdrop-kort, footer, #dashFooter, .ss-cv, #appLoader";
  function navn(e) { return e.id ? "#" + e.id : (e.tagName.toLowerCase() + (String(e.className && e.className.baseVal === undefined ? e.className : "").trim() ? "." + String(e.className).trim().split(/\s+/).slice(0, 2).join(".") : "")); }
  function tekst(e) { return [].map.call(e.childNodes, function (x) { return x.nodeType === 3 ? x.textContent : ""; }).join("").replace(/\s+/g, " ").trim(); }
  function pille(e, r, c) { return r.height < 60 && parseFloat(c.borderTopLeftRadius) >= r.height / 2 - 1; }
  function erFlise(e, r, c) {   /* en flise: egen synlig baggrund eller kant hele vejen rundt eller skygge, runde hjørner, mindst 80 × 36, ikke knap/pille/felt */
    if (IKKE.test(e.tagName) || e.getAttribute("role") === "button" || e.isContentEditable) return false;
    if (r.width < 80 || r.height < 36 || r.width >= W * 0.97) return false;
    if (parseFloat(c.borderTopLeftRadius) < 8) return false;
    if (!(synligBg(e) || harKant(c) || c.boxShadow !== "none")) return false;
    if (pille(e, r, c)) return false;
    if (/felt\b|felt-|-felt|ark-chip|chip\b|dropdown|ss-pv/.test(String(e.className))) return false;
    return true;
  }
  function F(side, regel, eks) { var k = side + "\u0001" + regel; if (!fund[k]) fund[k] = { side: side, regel: regel, n: 0, eks: [] }; fund[k].n++; if (fund[k].eks.length < 2 && eks) fund[k].eks.push(eks); }
  function maal(side, rod) {
    if (!rod) return; sider++; var alle = [].filter.call(rod.querySelectorAll("*"), function (e) { return e.getClientRects().length && !e.closest(UDE); });
    var info = new Map(); alle.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.width && r.height) info.set(e, { r: r, c: cs(e) }); });
    var flise = new Set(), bgfl = [];
    info.forEach(function (v, e) { if (v.c.visibility === "hidden" || +v.c.opacity === 0) return; if (erFlise(e, v.r, v.c)) { flise.add(e); if (v.r.width >= Math.min(240, W * 0.6) && v.r.height >= 120) bgfl.push(e); } });
    /* d · grå ramme + skygge på hver flise */
    flise.forEach(function (e) { var c = info.get(e).c, m = []; if (!ramme(c)) m.push("ramme"); if (!skygge(c)) m.push("skygge"); if (m.length) F(side, "d · flise uden grå ramme/skygge", navn(e) + " mangler " + m.join("+")); });
    /* a · listepunkter løst i en baggrundsflise · b · Poppins-overskrift inde i en baggrundsflise */
    bgfl.forEach(function (B) {
      var bB = info.get(B).r, bgB = bgAf(B);
      function egenFlise(x) { while (x && x !== B) { if (flise.has(x)) return true; x = x.parentElement; } return false; }
      var set = new Set();
      [].forEach.call(B.querySelectorAll("*"), function (p) {
        if (!info.has(p) || p.closest(UDE)) return;
        var kids = [].filter.call(p.children, function (k) { return info.has(k) && !IKKE.test(k.tagName); }); if (kids.length < 2) return;
        var grp = {}; kids.forEach(function (k) { var key = k.tagName + "." + String(k.className); (grp[key] = grp[key] || []).push(k); });
        Object.keys(grp).forEach(function (key) {
          var g = grp[key]; if (g.length < 2) return;
          g.forEach(function (k) {
            var v = info.get(k); if (v.r.width < bB.width * 0.45 || v.r.height < 20 || v.r.height > 260) return;
            if (!/[A-Za-zÆØÅæøå0-9]{3,}/.test(k.innerText || "")) return; if (pille(k, v.r, v.c)) return;
            if (set.has(k)) return; set.add(k);
            if (k.tagName === "TR") { if (!egenFlise(k)) F(side, "a-tabel · tabelrække løst i baggrundsflise", navn(B) + " › " + (k.innerText || "").replace(/\s+/g, " ").trim().slice(0, 30)); return; }
            if (k.tagName === "THEAD" || k.tagName === "TBODY") return;
            if (!egenFlise(k)) F(side, "a · listepunkt løst i baggrundsflise", navn(B) + " › " + (k.innerText || "").replace(/\s+/g, " ").trim().slice(0, 30));
          });
        });
      });
      [].forEach.call(B.querySelectorAll("*"), function (h) {
        var v = info.get(h); if (!v || IKKE.test(h.tagName) || h.closest("button, a, [role=button], [onclick]")) return;
        var t = tekst(h); if (!t || !/[A-Za-zÆØÅæøå]{2,}/.test(t)) return;
        if (!/poppins/i.test(v.c.fontFamily.split(",")[0])) return;
        var over = /^H[1-4]$/.test(h.tagName) || parseFloat(v.c.fontWeight) >= 600 || parseFloat(v.c.fontSize) >= 17;
        if (!over) return; if (egenFlise(h) && h.closest("*") && (function () { var x = h.parentElement; while (x && x !== B) { if (flise.has(x)) return true; x = x.parentElement; } return false; })()) return;   /* titel inde i en række/et kort tæller ikke */
        F(side, "b · Poppins-overskrift inde i baggrundsflise", navn(B) + " › »" + t.slice(0, 28) + "«");
      });
    });
    /* c · versaler og spatiering · e · grå hjælpesætninger */
    info.forEach(function (v, e) {
      if (/^(INPUT|TEXTAREA|SELECT|OPTION|svg|path)$/i.test(e.tagName)) return;
      var t = tekst(e); if (!t || !/[A-Za-zÆØÅæøå]{2,}/.test(t)) return;
      var c = v.c;
      if (c.textTransform === "uppercase" && /[a-zæøå]{3,}/i.test(t)) F(side, "c · versaler/spatiering", "»" + t.slice(0, 24) + "« versaler");
      else if (parseFloat(c.letterSpacing) > 0.3) F(side, "c · versaler/spatiering", "»" + t.slice(0, 24) + "« spatiering " + c.letterSpacing);
      else if (/[A-ZÆØÅ]{4,}/.test(t) && t === t.toUpperCase() && !/^[A-Z0-9]{4,8}$/.test(t)) F(side, "c · versaler/spatiering", "»" + t.slice(0, 24) + "« store bogstaver");
      var f = rgb(c.color);
      if (f && Math.abs(f.r - f.g) < 12 && Math.abs(f.g - f.b) < 12 && f.r >= 90 && f.r <= 190 && (t.match(/[A-Za-zÆØÅæøå]{2,}/g) || []).length >= 6 && t.length >= 30 && parseFloat(c.fontSize) <= 15 && !e.closest("button, a, label, [role=button], td, th"))
        F(side, "e · grå hjælpesætning", "»" + t.slice(0, 36) + "«");
    });
    /* f · mere end 12 px mellem fliser i samme liste (mindst tre ens fliser under hinanden) */
    var forf = new Set(); flise.forEach(function (e) { if (e.parentElement) forf.add(e.parentElement); });
    forf.forEach(function (p) {
      var grp = {}; [].forEach.call(p.children, function (k) { if (flise.has(k)) { var key = k.tagName + "." + String(k.className).split(/\s+/)[0]; (grp[key] = grp[key] || []).push(k); } });
      Object.keys(grp).forEach(function (key) {
        var g = grp[key].map(function (k) { return info.get(k).r; }).sort(function (a, b) { return a.top - b.top; }); if (g.length < 3) return;
        for (var i = 1; i < g.length; i++) { if (Math.abs(g[i].left - g[i - 1].left) > 2) continue; var gap = g[i].top - g[i - 1].bottom; if (gap > 12.5 && gap < 200 && Math.abs(gap - 32) > 1.5)   /* 32 px mellem afdelinger er tilladt (lås 12/12) */ F(side, "f · over 12 px mellem fliser", navn(p) + " " + Math.round(gap) + " px"); }
      });
    });
  }
  function luk() { try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { bsFlytLuk(); } catch (e) {} ["dagensKort", "turOverlay", "appLoader", "somkundeLoader", "arkSlor"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); }
  function top0() { try { window.scrollTo(0, 0); var dm = document.getElementById("dashMain"); if (dm) dm.scrollTop = 0; } catch (e) {} }
  function rodNu() { if (DASH) return document.getElementById("dashMain") || document.body; var lv = document.getElementById("lekVis"); if (lv && lv.classList.contains("on")) return lv; return document.querySelector(".screen.active") || document.body; }
  async function faner(side) {   /* hver fane på siden: [role=tab], .xx-fane og knapper i .xx-faner */
    var set = [], tx = [];
    [].forEach.call(rodNu().querySelectorAll("[role=tab], button[class*='-fane']:not([class*='faner']), [class*='faner'] > button, [class*='faner'] > [onclick]"), function (b) { var t = (b.innerText || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim(); if (b.getClientRects().length && t && tx.indexOf(t) < 0 && !b.closest(UDE)) { tx.push(t); set.push(t); } });
    for (var i = 0; i < Math.min(set.length, 10); i++) {
      var b = [].filter.call(rodNu().querySelectorAll("[role=tab], button[class*='-fane']:not([class*='faner']), [class*='faner'] > button, [class*='faner'] > [onclick]"), function (x) { return (x.innerText || x.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim() === set[i] && x.getClientRects().length; })[0];
      if (!b) continue; try { b.click(); } catch (e) { continue; } await V(1100); luk(); top0(); maal(side + " › " + set[i].slice(0, 24), rodNu());
    }
  }
  await V(3500); luk();
  try {
    var dg = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return (typeof energidaKalDato === "function") ? energidaKalDato(d) : d.toISOString().slice(0, 10); };
    var SIDER;
    if (DASH) {
      /* store datasæt: 60 kunder i You got this og købene i dag */
      try { window.dtHent = async function () {}; if (typeof DT === "object") { DT.kunder = []; for (var i = 0; i < 60; i++) DT.kunder.push({ k: "PRV" + i, firma: "Prøvefirma nr. " + i + " med et langt navn ApS", navn: "Prøveperson " + i, status: ["spor", "staa", "ikke"][i % 3], aabne: 20, setAabne: i % 20 }); DT.hentet = Date.now(); } } catch (e) {}
      /* Indbakken: kundeopgaver, beskeder og noter (ellers står kun de tomme fliser) */
      try { rodebutikHent = async function () {}; ibFbSikr = async function () {};
        venterHent = async function () { var v = []; for (var i = 0; i < 6; i++) v.push({ kunde: "Prøvekunde " + i, dato: "2026-12-2" + (i % 3), titel: "Godkend opslaget om juletræer nr. " + i, sub: "Story · 3 billeder", slags: i === 0 ? "godkend" : "", kode: "TESTK" + i }); return v; };
        bf3BeskederHent = async function () { var b = []; for (var j = 0; j < 8; j++) b.push({ id: "b" + j, kode: "TESTK" + (j % 4), fra: j % 2 ? "kunde" : "ida", t: "Hej Ida, kan vi flytte mødet til torsdag? Jeg har fået en kunde ind om formiddagen. " + j, dato: "2026-12-2" + (j % 3) }); return b; };
        RODEBUTIK = []; for (var k = 0; k < 5; k++) RODEBUTIK.push({ id: "n" + k, t: "Husk at ringe til leverandøren om kasserne " + k, dato: "2026-12-23" }); } catch (e) {}
      SIDER = [["Hjem", function () { visDashSide("overblik"); }], ["Indbakken", function () { visDashSide("indbakke"); }], ["CRM", function () { visDashSide("crm"); }], ["Økonomi", function () { visDashSide("budget"); }],
        ["Mails", function () { mrGaaTil("mails"); }], ["Forretning", function () { mrGaaTil("salg"); }], ["Pipeline", function () { bsSalgAabnListe("pipeline"); }], ["Produkter", function () { bsSalgAabnListe("produkter"); }],
        ["Content Studio", function () { csStudioAabn(); }], ["Energidas idébank", function () { csIbAabn(); }], ["Energida Studio", function () { visDashSide("klip"); }], ["Time to Shine", function () { bf3TtsAabn(); }],
        ["Workout Studio", function () { mrGaaTil("oevelser"); }], ["Food Studio", function () { mrGaaTil("food"); }], ["Mindful Studio", function () { mrGaaTil("mindful"); }], ["Get shit done", function () { visDashSide("energida"); }],
        ["Kundetyper", function () { visDashSide("typeeks"); }], ["Teknik", function () { bsTeknikAabn(); }]];
    } else {
      try { var IL = (window.IDEER || IDEER); for (var j = 0; j < 40; j++) IL.push({ id: "fej" + j, titel: "Prøveopslag nr. " + j + " om noget med en lang titel", soejle: ["Produkt", "Bag om", "Viden"][j % 3], type: ["Reel", "Story", "Karrusel"][j % 3], status: ["Planlagt", "Idé", "Udgivet"][j % 3], dato: dg(j % 14 - 3) }); } catch (e) {}
      SIDER = [["Forsiden", function () { showTab(3); }], ["Idébanken", function () { showTab(2); ibnFaneVis("min"); }], ["Energidas idébank", function () { showTab(2); ibnFaneVis("energida"); }], ["Inspiration", function () { showTab(2); ibVis("insp"); }],
        ["Arkiv", function () { showTab(2); ibVis("arkiv"); }], ["Content kalenderen", function () { showTab(8); }], ["Performance", function () { openMaal(); }], ["Indbakken", function () { indbakkenAaben(); }],
        ["Værktøjskassen", function () { var l = typeof vkLaast === "function" ? vkLaast : null; if (l) vkLaast = function () { return false; }; try { vaerktoejAaben(); } finally { if (l) vkLaast = l; } }],
        ["Drejebogen", function () { drejebogAaben(); }], ["Tema", function () { temaAaben(); }], ["Målsætninger", function () { tilpasAaben("maal"); }], ["Forløbet", function () { openForloeb(); }], ["Profil", function () { minProfilAaben(); }]];
    }
    if (typeof FEJNING_PORT !== "undefined") SIDER = SIDER.filter(function (x) { return FEJNING_LAAST.indexOf(FL + ":" + x[0]) > -1; });   /* porten fejer kun de låste sider (hurtigt); hele fejningen køres for sig */
    if (typeof FEJNING_KUN === "string") SIDER = SIDER.filter(function (x) { return x[0] === FEJNING_KUN; });   /* én side ad gangen: sæt var FEJNING_KUN = "<side>" foran koden */
    for (var q = 0; q < SIDER.length; q++) {
      try { SIDER[q][1](); } catch (e) { F(SIDER[q][0], "kunne ikke åbnes", e.message.slice(0, 40)); continue; }
      await V(1500); luk(); top0(); maal(SIDER[q][0], rodNu()); await faner(SIDER[q][0]);
    }
  } catch (e) { F("prøven", "fejlede", e.message); }
  var L = Object.keys(fund).map(function (k) { return fund[k]; }).sort(function (a, b) { return a.side < b.side ? -1 : a.side > b.side ? 1 : (a.regel < b.regel ? -1 : 1); });
  L.forEach(function (f) { console.log("SELE FEJNING FUND " + FL + " " + W + " · " + f.side + " · " + f.regel + " · " + f.n + " · eks: " + f.eks.join(" / ")); if (FEJNING_LAAST.indexOf(FL + ":" + f.side.split(" › ")[0]) > -1) laastFejl.push(f.side + " (" + f.regel.split(" ·")[0] + ")"); });
  var tot = L.reduce(function (s, f) { return s + f.n; }, 0);
  console.log(laastFejl.length ? "SELE FEJNING FEJL " + FL + " " + W + ": låste sider med fund: " + laastFejl.slice(0, 8).join(", ") : "SELE FEJNING OK " + FL + " " + W + ": " + sider + " sider/faner fejet, " + tot + " fund på ikke-låste sider (advarsel)");
})();
