/* SPÆRRE HVIDFLISE · DEN STØRSTE REGEL (Ida 13/12 på live 3648, Content kalenderen 14 dage på 1440: »jeg mangler grå rammer om alle fliser på b2b og admin og kan stadig
   ikke se skyggerne på hver enkel flise når en hvid flise er på hvid baggrund«).
   Hver side i menuen (b2b: ?vis=kunde · admin: ?vis=dash), Forsiden og Content kalenderen med (uge · 14 dage · dag · måned, med opslag, story og forslag):
   HVER flise med hvid baggrund på hvid baggrund skal have BÅDE den grå ramme (1 px #DEDEDE — kant eller ring 0 0 0 1px) OG den dybe skygge (et lag med blur ≥ 20 px).
   Knapper, piller og skrivefelter er ikke fliser (skrivefelterne har låsen 5/12). Faldt på 3648, består med rettelsen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var W = innerWidth, fund = [], set = {}, sider = 0, fliser = 0;
  var DASH = /vis=dash/.test(String(top.location.search || location.search)) || document.body.classList.contains("dash-mode");
  function bg(e) { while (e && e.nodeType === 1) { var c = getComputedStyle(e), b = c.backgroundColor; if (c.backgroundImage && c.backgroundImage !== "none" && !/^url\(/.test(c.backgroundImage)) return "billede"; if (b && b !== "rgba(0, 0, 0, 0)" && b !== "transparent") return b; e = e.parentElement; } return "rgb(255, 255, 255)"; }
  function lag(sh) { return (!sh || sh === "none") ? [] : sh.split(/,(?![^(]*\))/).map(function (l) { return { inset: /inset/.test(l), px: (l.match(/-?[\d.]+px/g) || []).map(parseFloat), farve: (l.match(/rgba?\([^)]*\)/) || [""])[0] }; }); }
  function dyb(sh) { return lag(sh).some(function (l) { return !l.inset && l.px.length >= 3 && l.px[2] >= 20; }); }
  function graa(f) { return /rgba?\(222, 222, 222(, 1)?\)/.test(f) || /rgba?\(255, 255, 255(, 1)?\)/.test(f); }   /* rammen er grå #DEDEDE ELLER husets hvide ramme (låsen 17/12 »INGEN GRÅ RAMME · HVID RAMME OM ALT MED TYDELIGE SKYGGER«, Le Chef 18/12) — den dybe skygge kræves stadig */
  function ramme(cs) {
    var k = ["Top", "Right", "Bottom", "Left"].every(function (s) { return parseFloat(cs["border" + s + "Width"]) >= 1 && cs["border" + s + "Style"] !== "none" && graa(cs["border" + s + "Color"]); });
    var ring = lag(cs.boxShadow).some(function (l) { return l.px.length >= 4 && l.px[0] === 0 && l.px[1] === 0 && l.px[2] === 0 && l.px[3] >= 1 && graa(l.farve); });
    return k || ring;
  }
  function F(t) { if (!set[t]) { set[t] = 1; fund.push(t); } }
  function maal(navn, rod) {
    if (!rod) { F(navn + ": ingen side"); return; } sider++;
    /* 13/12 (billedet af Backstages Hjem): rammen og skyggen må kun sidde på en FLISE — en gennemsigtig indpakning (to-do-feltets .hjt-fl) fik ellers en firkantet grå kasse uden hjørner og luft */
    [].forEach.call(rod.querySelectorAll("*"), function (e) { if (!e.getClientRects().length) return; var c = getComputedStyle(e); if (/56px/.test(c.boxShadow) && parseFloat(c.borderTopWidth) > 0 && /rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) && parseFloat(c.borderTopLeftRadius) < 2) F(navn + ": ramme og skygge om en gennemsigtig indpakning uden hjørner (" + e.tagName.toLowerCase() + "." + String(e.className || "").split(" ").slice(0, 2).join(".") + ")"); });
    var alle = rod.querySelectorAll("*"), n = 0;
    for (var i = 0; i < alle.length && n < 800; i++) {
      var el = alle[i]; if (!el.getClientRects().length) continue; var cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0 || cs.backgroundColor !== "rgb(255, 255, 255)") continue;
      var rr = el.getBoundingClientRect(); if (rr.width < 40 || rr.height < 40 || rr.width >= W * 0.95) continue;
      if (rr.bottom < 0 || rr.right < 0 || rr.left > W) continue;
      var rund = parseFloat(cs.borderTopLeftRadius) >= 6, kant = parseFloat(cs.borderTopWidth) >= 1 && cs.borderTopStyle !== "none";
      if (!rund && !kant && cs.boxShadow === "none") continue;
      if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|IMG|VIDEO|SVG|svg)$/.test(el.tagName) || el.getAttribute("role") === "button" || el.isContentEditable) continue;
      if (rr.height < 56 && parseFloat(cs.borderTopLeftRadius) >= rr.height / 2 - 1) continue;   /* piller */
      if (/felt\b|felt-|-felt|bdrop-knap|dropdown|ark-chip|chip\b/.test(String(el.className))) continue;   /* felter og chips */
      if (el.closest("#bsFlytMenu, .ark-slor, .modal-back, #dagensKort, #turOverlay, nav, #sideNav, #bottomNav, .bdrop-kort, footer, #dashFooter")) continue;   /* ark, menuer og sidefoden er ikke fliser */   /* ark og menuer måles for sig */
      if (el.classList.contains("dato-flise")) {   /* DATOFLISEN har sin egen låste form (Ida 24/12, DESIGNLÅS: 56 × 56 · kant 1 px #DEDEDE · hjørne 14 · hvid, ingen skygge) — den nyere lås vinder over »dyb skygge«; formen måles i stedet, lige så strengt */
        var dfOk = Math.abs(rr.width - 56) <= 0.5 && Math.abs(rr.height - 56) <= 0.5 && Math.abs(parseFloat(cs.borderTopWidth) - 1) <= 0.1 && cs.borderTopStyle === "solid" && cs.borderTopColor === "rgb(222, 222, 222)" && Math.abs(parseFloat(cs.borderTopLeftRadius) - 14) <= 0.5;
        if (!dfOk) F(navn + ": datoflisen har ikke låsens form 56 × 56 · kant 1 px #DEDEDE · hjørne 14 (" + Math.round(rr.width) + "×" + Math.round(rr.height) + " " + cs.borderTopWidth + " " + cs.borderTopColor + " " + cs.borderTopLeftRadius + ")");
        n++; fliser++; continue; }
      if (bg(el.parentElement) !== "rgb(255, 255, 255)") continue;
      n++; fliser++;
      var nv = (el.id ? "#" + el.id : "." + String(el.className).trim().split(/\s+/).slice(0, 2).join("."));
      var mangler = []; if (!ramme(cs)) mangler.push("ramme (hvid eller grå)"); if (!dyb(cs.boxShadow)) mangler.push("dyb skygge");
      if (mangler.length) F(navn + ": hvid flise på hvid uden " + mangler.join(" og ") + " (" + nv + ")");
    }
  }
  function luk() { try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { bsFlytLuk(); } catch (e) {} ["dagensKort", "turOverlay", "appLoader", "somkundeLoader", "arkSlor"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); }
  await V(3500); luk();
  try {
    if (!DASH) {
      /* opslag, story og forslag i denne og næste uge */
      var dg = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return (typeof energidaKalDato === "function") ? energidaKalDato(d) : d.toISOString().slice(0, 10); };
      try { (window.IDEER || IDEER).push({ id: "hf1", titel: "Gaven til ham der har alt", soejle: "Produkt", type: "Reel", status: "Planlagt", dato: dg(0) }, { id: "hf2", titel: "Bag om butikken", soejle: "Bag om", type: "Story", status: "Idé", dato: dg(1) }, { id: "hf3", titel: "Kunden fortæller", soejle: "Menneskene bag", type: "Karrusel", status: "Planlagt", dato: dg(3) }, { id: "hf4", titel: "Ugens tilbud", soejle: "Produkt", type: "Reel", status: "Planlagt", dato: dg(8) }); } catch (e) { F("kunne ikke lægge opslag i kalenderen: " + e.message); }
      showTab(3); await V(1800); luk(); window.scrollTo(0, 0); maal("Forsiden", document.querySelector(".screen.active"));
      var vis = ["uge", "fjorten", "dag", "maaned"];
      for (var v = 0; v < vis.length; v++) { showTab(8); await V(600); try { calVisning(vis[v]); } catch (e) { F("Content kalenderen: visningen " + vis[v] + " kunne ikke vælges"); } await V(1400); luk(); maal("Content kalenderen (" + vis[v] + ")", document.querySelector(".screen.active")); }
      try { calVisning("uge"); } catch (e) {}
      /* hver side i menuen, på begge bredder (telefonens »Mere« har resten): sidens nummer læses af menuens showTab(…) */
      var tal = []; [].forEach.call(document.querySelectorAll("[onclick*='showTab(']"), function (e) { var m = String(e.getAttribute("onclick")).match(/showTab\((\d+)\)/); if (m && tal.indexOf(m[1]) < 0 && m[1] !== "3" && m[1] !== "8") tal.push(m[1]); });
      if (tal.length < 5) F("kun " + tal.length + " sider i menuen");
      for (var j = 0; j < tal.length; j++) { try { showTab(+tal[j]); } catch (e) { F("siden " + tal[j] + " kunne ikke åbnes"); continue; } await V(1400); luk(); await V(200); var s = document.querySelector(".screen.active"); if (!s) continue; window.scrollTo(0, 0); maal("Side " + tal[j] + " (" + s.id + ")", s); }
    } else {
      var SIDER = [["Hjem", function () { visDashSide("overblik"); }], ["Kunder", function () { visDashSide("crm"); }], ["Salg", function () { mrGaaTil("salg"); }], ["Pipeline", function () { bsSalgAabnListe("pipeline"); }], ["Mails", function () { mrGaaTil("mails"); }],
        ["Content Studio", function () { csStudioAabn(); }], ["Energidas idébank", function () { csIbAabn(); }], ["Skabeloner", function () { mrGaaTil("csskabeloner"); }], ["Tekster", function () { mrGaaTil("cstekster"); }], ["Guider", function () { mrGaaTil("csguider"); }],
        ["Energidas Content Studio", function () { mrGaaTil("contentstudio"); }], ["Optagestudiet", function () { visDashSide("klip"); }], ["Time to Shine", function () { bf3TtsAabn(); }], ["Workout", function () { mrGaaTil("oevelser"); }], ["Food", function () { mrGaaTil("food"); }],
        ["Mindful", function () { mrGaaTil("mindful"); }], ["Mine rum", function () { visDashSide("energida"); }], ["Teknik", function () { bsTeknikAabn(); }], ["Indbakken", function () { visDashSide("indbakke"); }]];
      for (var q = 0; q < SIDER.length; q++) { try { SIDER[q][1](); } catch (e) { F(SIDER[q][0] + ": kunne ikke åbnes"); continue; } await V(1300); luk(); try { window.scrollTo(0, 0); var dm = document.getElementById("dashMain"); if (dm) dm.scrollTop = 0; } catch (e) {} maal(SIDER[q][0], document.getElementById("dashMain") || document.body); }
    }
  } catch (e) { F("prøven: " + e.message); }
  var H = DASH ? "admin" : "b2b";
  console.log("SELE HVIDFLISE " + (fund.length ? "FEJL " + H + " " + W + ": " + fund.length + " fund" : "OK " + H + " " + W + ": " + sider + " sider, " + fliser + " hvide fliser på hvid med ramme og skygge"));
  fund.slice(0, 60).forEach(function (f) { console.log("SELE HVIDFLISE FEJL " + H + " " + W + ": " + f); });
})();
