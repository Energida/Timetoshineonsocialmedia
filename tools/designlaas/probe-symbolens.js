/* SYMBOLENS · APPENS EGNE SYMBOLER OG ÉN DATOFLISE (Chef 29/12, skærpelse uden klik; fejllog SYMBOLER-NYTEGNET).
   Ida 29/12: »hver eneste gang hun skal lave noget med symboler, så laver den enten et nyt design eller et forfærdeligt design. Altså det er bare aldrig det samme«.
   Låsene: 24/12 ÉN DATOFLISE OVERALT (datoFlise() 56 × 56, ugedag · dato · måned) · 29/11 tegn aldrig nye symboler eller datoer · 27/12 symbolfelter firkantede og hvide.
   Prøven går gennem kundens visninger (Hjem, Kalenderen, Idébanken, Inspiration og, når de findes i træet, IDEBANKNY, Inspirationens to faner og mobilbriefen) og måler:
   1) SYMBOL: hvert synligt <svg> op til 64 × 64 er appens eget: hver figur (path/circle/rect/line/polyline/polygon/ellipse) står på symbolliste.json,
      som lav-symbolliste.py laver fra PRODUKTION (origin/dashboard-og-database). viewBox og streg skal også findes i appen. Et fremmed symbol giver FEJL med visning og plads.
   2) DATOBRIK: alt, der ligner en datobrik (et tal 1–31 og en måned, eller en ugedag og et tal) i en kasse på højst 80 px, og som ikke er .dato-flise, giver FEJL.
      Undtaget: datostriberne øverst på Hjem og i Kalenderen (lås 23/12). Hver .dato-flise er 56 × 56 med ugedag · dato · måned (<em>/<b>/<i>).
   3) SYMBOLFELT (kun nyt design: IDEBANKNY, Inspirationens faner, mobilbriefen): kassen om et symbol er firkantet (hjørne ≤ 14) og hvid — aldrig rund, aldrig lyseblå.
   Modprøvet: falder på en målekopi med et nytegnet symbol og en »27 / dec«-brik uden ugedag på Hjem; består på produktion (98562304). */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth, MAAL = [];
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); return ok; };
  var vis = function (e) { if (!e || !e.getClientRects().length) return false; for (var a = e; a && a !== document.documentElement; a = a.parentElement) { var c = getComputedStyle(a); if (c.display === "none" || c.visibility === "hidden" || +c.opacity === 0) return false; } var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && q.bottom > -2000; };
  var R = function (e) { return e.getBoundingClientRect(); };
  var plads = function (e) { var q = R(e); return Math.round(q.left) + "," + Math.round(q.top + scrollY) + " " + Math.round(q.width) + "×" + Math.round(q.height); };
  var hvor = function (e) { for (var a = e; a && a !== document.body; a = a.parentElement) { if (a.id) return "#" + a.id; if (a.className && typeof a.className === "string" && a.className.trim()) return "." + a.className.trim().split(/\s+/)[0]; } return e.tagName; };
  var FIG = { path: ["d"], circle: ["cx", "cy", "r"], rect: ["x", "y", "width", "height", "rx", "ry"], line: ["x1", "y1", "x2", "y2"], polyline: ["points"], polygon: ["points"], ellipse: ["cx", "cy", "rx", "ry"] };
  var tal = function (t) { var s = (+t).toFixed(3).replace(/0+$/, "").replace(/\.$/, ""); return s === "-0" || s === "" ? "0" : s; };
  var norm = function (v) { return (String(v || "").match(/[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(function (x) { return /^[A-Za-z]$/.test(x) ? x : tal(x); }).join(" "); };
  var noegle = function (f) { var t = f.tagName.toLowerCase(); return [t].concat(FIG[t].map(function (a) { var v = f.getAttribute(a); if (t === "rect" && (a === "rx" || a === "ry") && v === null) v = f.getAttribute(a === "rx" ? "ry" : "rx"); return a + "=" + norm(v === null ? "0" : v); })).join("|"); };
  var MDR = "jan|feb|mar|apr|maj|jun|jul|aug|sep|sept|okt|nov|dec|januar|februar|marts|april|juni|juli|august|september|oktober|november|december";
  var BRIK = new RegExp("^(?:(?:man|tir|ons|tor|fre|lør|søn)\\.?\\s*)?\\d{1,2}\\.?\\s*[/·.-]?\\s*(?:" + MDR + ")\\.?$|^(?:" + MDR + ")\\.?\\s*[/·.-]?\\s*\\d{1,2}\\.?$|^(?:man|tir|ons|tor|fre|lør|søn)\\.?\\s*[/·.-]?\\s*\\d{1,2}\\.?$|^\\d{1,2}\\.?\\s*[/·.-]?\\s*(?:man|tir|ons|tor|fre|lør|søn)\\.?$", "i");
  /* datostriberne øverst på Hjem og i Kalenderen (lås 23/12: »datoerne øverst skulle du slet ikke ændre designet på«) og ugerækken på telefonen (lås 20/12) */
  var STRIBE = ".hu-strip, .hu-dag, .kn-sd, .kn-strip, .mb-dato, .mb-datoer, .kal-strip, .kal-uge, .kn-uge, .wk-strip, .ugestrimmel, .hjovk-strip, .kal3-dag, .kal3-ugestribe, .cal-dage, .ds-dag";
  var LISTE = null;
  try { LISTE = await (await fetch("symbolliste.json", { cache: "no-store" })).json(); } catch (e) {}
  if (!tjek(LISTE && LISTE.figurer && LISTE.figurer.length > 300, "symbolliste.json kunne ikke læses ved siden af appen (" + (LISTE ? (LISTE.figurer || []).length + " figurer" : "ingen fil") + ")")) LISTE = { figurer: [], viewBox: [], streg: [] };
  var KEND = {}; LISTE.figurer.forEach(function (k) { KEND[k] = 1; }); var VB = {}; LISTE.viewBox.forEach(function (k) { VB[k] = 1; }); var ST = {}; LISTE.streg.forEach(function (k) { ST[k] = 1; });
  var tot = { sym: 0, graf: 0, dato: 0, brik: 0, felt: 0 };
  var maal = function (navn, rod, ny) {
    var s0 = tot.sym, d0 = tot.dato;
    /* 1) SYMBOL */
    [].forEach.call(rod.querySelectorAll("svg"), function (svg) {
      if (!vis(svg) || svg.parentElement.closest("svg")) return; var q = R(svg); if (q.width > 64 || q.height > 64) { tot.graf++; return; }
      var figs = [].filter.call(svg.querySelectorAll(Object.keys(FIG).join(",")), function (f) { return !f.closest("defs, clipPath, mask"); }); if (!figs.length) return; tot.sym++;
      var ukendt = figs.filter(function (f) { return !KEND[noegle(f)]; });
      tjek(!ukendt.length, "SYMBOL " + navn + ": fremmed symbol i " + hvor(svg) + " ved " + plads(svg) + " — ikke på appens symbolliste: " + ukendt.slice(0, 2).map(function (f) { return noegle(f).slice(0, 90); }).join(" · "));
      var vb = svg.getAttribute("viewBox"); if (vb !== null) tjek(!!VB[norm(vb)], "SYMBOL " + navn + ": viewBox »" + vb + "« i " + hvor(svg) + " ved " + plads(svg) + " findes ikke i appen");
      figs.forEach(function (f) { var c = getComputedStyle(f); if (c.stroke === "none" || !c.stroke) return; var sw = tal(parseFloat(c.strokeWidth)); tjek(!!ST[sw], "SYMBOL " + navn + ": stregen " + sw + " px i " + hvor(svg) + " ved " + plads(svg) + " findes ikke i appen"); });
    });
    /* 2) DATOBRIK + DATOFLISE */
    [].forEach.call(rod.querySelectorAll(".dato-flise"), function (e) { if (!vis(e)) return; tot.dato++; var u = e.children[0], d = e.children[1], m = e.children[2], q = R(e);
      tjek(e.children.length === 3 && u.tagName === "EM" && d.tagName === "B" && m.tagName === "I" && /^(Man|Tir|Ons|Tor|Fre|Lør|Søn)$/.test(u.textContent) && /^\d{1,2}$/.test(d.textContent) && /^(jan\.|feb\.|mar\.|apr\.|maj|jun\.|jul\.|aug\.|sep\.|okt\.|nov\.|dec\.)$/.test(m.textContent), "DATOFLISE " + navn + ": »" + e.textContent + "« ved " + plads(e) + " er ikke ugedag · dato · måned");
      tjek(Math.round(q.width) === 56 && Math.round(q.height) === 56, "DATOFLISE " + navn + ": datoflisen »" + e.textContent + "« er " + Math.round(q.width) + "×" + Math.round(q.height) + ", skal være 56×56"); });
    var kand = [].filter.call(rod.querySelectorAll("*"), function (e) { if (/^(SCRIPT|STYLE|SVG|OPTION|SELECT|INPUT|TEXTAREA)$/i.test(e.tagName) || e.closest("svg, .dato-flise, " + STRIBE)) return false; var t = (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim(); if (!t || t.length > 24 || !BRIK.test(t)) return false; if (!vis(e)) return false; var q = R(e); return q.width <= 80 && q.height <= 80; });
    kand.filter(function (e) { return !kand.some(function (k) { return k !== e && k.contains(e); }); }).forEach(function (e) { tot.brik++; tjek(false, "DATOBRIK " + navn + ": »" + (e.innerText || e.textContent).replace(/\s+/g, " ").trim() + "« i " + hvor(e) + " ved " + plads(e) + " er en datobrik uden datoFlise()"); });
    /* 3) SYMBOLFELT (nyt design) */
    /* et symbolfelt er feltet med et symbol FORAN EN TEKST (lås 19/11) — ikke en knap med kun et symbol (pile, ⋯, hjerte, ×) og ikke det røde plus (undtaget i låsen) */
    if (ny) [].forEach.call(rod.querySelectorAll("*"), function (e) { if (e.tagName.toLowerCase() === "svg" || e.closest("svg") || !vis(e)) return; var sv = e.querySelector("svg"); if (!sv || !vis(sv) || (e.textContent || "").trim()) return; if (/^(BUTTON|A|INPUT|LABEL)$/.test(e.tagName) || e.getAttribute("role") === "button" || e.hasAttribute("onclick") || e.closest("button, a, [role=button]") === e) return; var q = R(e), sq = R(sv); if (q.width < 24 || q.width > 72 || Math.abs(q.width - q.height) > 2 || q.width < sq.width + 8) return; var nab = e.nextElementSibling || e.previousElementSibling; if (!nab || !(nab.innerText || nab.textContent || "").trim()) return; var c = getComputedStyle(e); var flade = c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "transparent", kant = parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== "none"; if (!flade && !kant) return; if (c.backgroundColor === "rgb(252, 36, 4)") return;
      tot.felt++; var rad = parseFloat(c.borderTopLeftRadius) || 0; tjek(rad <= 14 && rad < q.width * 0.5 - 1, "SYMBOLFELT " + navn + ": symbolfeltet i " + hvor(e) + " ved " + plads(e) + " er rundt (hjørne " + c.borderTopLeftRadius + ") — skal være firkantet (≤ 14)"); tjek(!flade || c.backgroundColor === "rgb(255, 255, 255)", "SYMBOLFELT " + navn + ": symbolfeltet i " + hvor(e) + " ved " + plads(e) + " er " + c.backgroundColor + " — skal være hvidt"); });
    MAAL.push(navn + " " + (tot.sym - s0) + "/" + (tot.dato - d0));
  };
  var rod = function () { return document.getElementById("app") || document.body; };
  var ryd = function () { try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} document.querySelectorAll("#turOverlay,.tur-slor,#turKort,#nyVersion,#dagensKort").forEach(function (e) { e.remove(); }); };
  var VIS = {
    hjem: async function () { showTab(3); await V(2500); return true; },
    kalender: async function () { showTab(1); await V(2500); return true; },
    idebank: async function () { showTab(2); await V(1500); try { ibVis("ideer"); } catch (e) {} await V(1200); return true; },
    inspiration: async function () { showTab(2); await V(1500); try { ibVis("insp"); } catch (e) {} await V(1500); return true; },
    idebankny: async function () { if (typeof IDEBANKNY_TAENDT === "undefined") return false; IDEBANKNY_TAENDT = true; showTab(2); await V(1500); try { ibVis("ideer"); } catch (e) {} await V(1500); return "ny"; },
    inspny: async function () { if (typeof IDEBANKNY_TAENDT === "undefined") return false; IDEBANKNY_TAENDT = true; showTab(2); await V(1500); try { ibVis("insp"); } catch (e) {} await V(1500); return "ny"; },
    inspenergida: async function () { if (typeof IDEBANKNY_ENERGIDA === "undefined" || typeof ib15Fane !== "function") return false; IDEBANKNY_TAENDT = true; IDEBANKNY_ENERGIDA = true; showTab(2); await V(1200); try { ibVis("insp"); ib15Fane("energida"); } catch (e) {} await V(1500); return "ny"; },
    briefmobil: async function () { if (typeof BRIEFMOBIL_NY_TAENDT === "undefined" || W >= 900) return false; BRIEFMOBIL_NY_TAENDT = true; window.ideUpdate = function (id, q) { var x = IDEER.find(function (y) { return y.id === id; }); if (x) Object.assign(x, q || {}); return Promise.resolve(true); };
      if (!IDEER.some(function (x) { return x.id === "sym1"; })) IDEER.push({ id: "sym1", titel: "Har du set vores julekalender?", soejle: "Produkt", type: "Reel", status: "Brief i gang", dato: "2026-12-29", brief: { format: "Reel", platform: ["Instagram"] } });
      openBriefSide("sym1"); await V(3500); return "ny"; }
  };
  try {
    await V(3000); ryd();
    var liste = (window.SYMBOLENS_VISNINGER || "hjem,kalender,idebank,inspiration,idebankny,inspny,inspenergida,briefmobil").split(","), ikke = [];
    for (var i = 0; i < liste.length; i++) { var nv = liste[i]; if (!VIS[nv]) { tjek(false, "ukendt visning »" + nv + "«"); continue; } var r = false; try { r = await VIS[nv](); } catch (e) { tjek(false, nv + ": visningen kunne ikke åbnes (" + e.message + ")"); continue; } ryd(); if (!r) { ikke.push(nv); continue; }
      window.scrollTo(0, 0); maal(nv, rod(), r === "ny" || ("," + (window.SYMBOLENS_NYE || "") + ",").indexOf("," + nv + ",") >= 0); }   /* SYMBOLENS_NYE: flere visninger, der måles som nyt design (fx Hjem som dashboard, når det bygges, og modprøven) */
    if (ikke.length) MAAL.push("ikke i træet: " + ikke.join(" "));
    tjek(tot.sym >= 5, "for få symboler målt (" + tot.sym + ") — prøven ser ikke siderne");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  try { if (typeof IDEBANKNY_TAENDT !== "undefined") IDEBANKNY_TAENDT = false; } catch (e) {} try { if (typeof BRIEFMOBIL_NY_TAENDT !== "undefined") BRIEFMOBIL_NY_TAENDT = false; } catch (e) {}
  console.log("SELE SYMBOLENS MAAL " + W + ": " + tot.sym + " symboler · " + tot.dato + " datofliser · " + tot.graf + " grafer over 64 px (ikke symboler) · " + tot.felt + " symbolfelter i nyt design · " + MAAL.join(" · "));
  fejl.slice(0, 40).forEach(function (f) { console.log("SELE SYMBOLENS FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE SYMBOLENS FEJL " + W + ": " + fejl.length + " fund" : "SELE SYMBOLENS OK " + n + " " + W + ": " + tot.sym + " symboler, alle fra appen; " + tot.dato + " datofliser, alle datoFlise(); " + tot.felt + " symbolfelter firkantede og hvide");
})();
