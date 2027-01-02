/* KALFLGENTEGN (Chef 2/1, KALFL-FART2: klippet må aldrig springe en flise over, der har ændret sig): efter hver af fire ændringer skal hver synlig titel i ugen
   stå præcis som sidens egen binære søgning giver (hel tekst, hvis den passer; ellers det længste klip, der passer) inden 300 ms:
   (a) titlen rettes · (b) opslaget flyttes til en anden dag · (c) vinduet skifter bredde (og tilbage) · (d) skriften er færdig med at hente (titlerne tegnet med en anden skrift, så kommer den rigtige, og »loadingdone«).
   Falder på en variant, der springer uændrede fliser over uden at tjekke teksten, bredden og skriften; består på rettelsen. Udskrift: SELE KALFLGENTEGN OK|FEJL <bredde> … */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W0 = innerWidth, fejl = [], n = 0, info = [];
  var T = function (b, t) { n++; if (!b) fejl.push(t); return !!b; };
  var passer = function (e) { return e.scrollWidth <= e.clientWidth + 0.5; };
  var sand = function (e, hel) { var vis = e.textContent, ud; e.textContent = hel;
    if (passer(e)) ud = hel; else { var m = /^(\d+[A-Za-zÆØÅæøå]?\s*·\s*)\S/.exec(hel), min = m ? m[1].length + 1 : 1, lo = min, hi = hel.length - 1; ud = kalflSkaar(hel, min);
      while (lo <= hi) { var md = (lo + hi) >> 1, t = kalflSkaar(hel, md); e.textContent = t; if (passer(e)) { ud = t; lo = md + 1; } else hi = md - 1; } }
    e.textContent = vis; return ud; };
  var tjek = function (navn) { var rod = document.getElementById("screen8"), el = [].filter.call(rod.querySelectorAll(KALFL_KLIP_SEL), function (e) { return e.getClientRects().length; }), d = [];
    el.forEach(function (e) { var hel = e.getAttribute("data-hel") || e.textContent, s = sand(e, hel); if (s !== e.textContent) d.push("»" + e.textContent.slice(0, 28) + "« skulle være »" + s.slice(0, 28) + "«"); });
    try { if (KALFL_KLIP_MO) KALFL_KLIP_MO.takeRecords(); } catch (e) {}
    T(el.length > 0, innerWidth + " · " + navn + ": ingen synlige titler at tjekke");
    T(!d.length, innerWidth + " · " + navn + ": " + d.length + " af " + el.length + " titler står forkert (" + d.slice(0, 3).join(" · ") + ")"); info.push(navn + " " + el.length); };
  var find = function (id) { return [].find.call(document.querySelectorAll("#screen8 .uge-op.kalfl"), function (f) { return f.outerHTML.indexOf(id) >= 0 && f.getClientRects().length; }); };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {} try { ftSlut(); } catch (e) {}
    try { KALFLISER_TAENDT = true; } catch (e) { window.KALFLISER_TAENDT = true; } try { localStorage.setItem("kalfliser", "1"); } catch (e) {}
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var man = new Date(); man.setHours(12, 0, 0, 0); man.setDate(man.getDate() - ((man.getDay() + 6) % 7));
    var ORD = ["Tre gaver", "Vinterjakken til hende og ham", "Sådan vælger du den rigtige størrelse", "Nyt i butikken", "Weekendens tilbud: 20 % på alt", "Kort"];
    for (var i = 0; i < 28; i++) { var d = new Date(man); d.setDate(man.getDate() + (i % 7));
      IDEER.push({ id: "kgt-" + i, titel: ORD[i % ORD.length], type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: iso(d), brief: { format: "Reel", hvemPerson: "Anna", tid: "17:30" } }); }
    showTab(8); await V(1500);
    if (W0 > 900) { try { calUgeStart = new Date(man); calUgeStart.setHours(0, 0, 0, 0); calVisning("uge"); } catch (e) {} } else { try { renderCalendar(); } catch (e) {} }
    await V(1200); tjek("start");
    /* (a) titlen rettes: en kort titel bliver lang og en lang bliver kort */
    var a = IDEER.find(function (x) { return x.id === "kgt-5"; }), b = IDEER.find(function (x) { return x.id === "kgt-2"; });
    a.titel = "Den store guide til vinterens farver, stoffer og snit"; b.titel = "Ø"; try { renderCalendar(); } catch (e) {} await V(300); tjek("(a) titlen rettet");
    /* (b) opslaget flyttes til en anden dag */
    var c = IDEER.find(function (x) { return x.id === "kgt-1"; }), dd = new Date(man); dd.setDate(man.getDate() + 4); c.dato = iso(dd); c.titel = "Flyttet opslag med en titel, der er lang nok til at blive klippet";
    try { renderCalendar(); } catch (e) {} await V(300); tjek("(b) flyttet");
    T(!!find("kgt-1"), W0 + " · (b): det flyttede opslag ses ikke i ugen");
    /* (c) vinduet skifter bredde (og tilbage) */
    var fr = window.frameElement;
    if (T(!!fr, W0 + " · (c): prøven kan ikke ændre vinduets bredde (ingen ramme)")) {
      var nyW = W0 > 900 ? W0 - 200 : W0 - 30; fr.style.width = nyW + "px"; await V(300); T(innerWidth === nyW, W0 + " · (c): bredden blev " + innerWidth + ", ikke " + nyW); tjek("(c) smallere");
      fr.style.width = W0 + "px"; await V(300); tjek("(c) tilbage"); }
    /* (d) skriften er færdig med at hente: tegnet med en anden skrift, så kommer den rigtige */
    var st = document.createElement("style"); st.textContent = KALFL_KLIP_SEL.split(",").map(function (s) { return s.trim() + "{font-family:'Courier New',monospace!important;letter-spacing:1px!important}"; }).join("");
    document.head.appendChild(st); try { renderCalendar(); } catch (e) {} await V(300);
    st.remove(); try { document.fonts.dispatchEvent(new Event("loadingdone")); } catch (e) {} await V(300); tjek("(d) skriften hentet");
    /* (e) KTAEL: to skrifter hentes lige efter hinanden ved en ny tegning — stadig præcis ét klip */
    var n0 = window.__KALFL_KLIP_N || 0; try { renderCalendar(); document.fonts.dispatchEvent(new Event("loadingdone")); document.fonts.dispatchEvent(new Event("loadingdone")); } catch (e) {} await V(300);
    var dk = (window.__KALFL_KLIP_N || 0) - n0; T(dk === 1, W0 + " · (e) to hentede skrifter: " + dk + " klip — skal være præcis ét"); info.push("(e) " + dk + " klip"); tjek("(e) to skrifter");
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message)); }
  var U = fejl.length ? "SELE KALFLGENTEGN FEJL " + W0 + " (" + fejl.length + " fund af " + n + " tjek) | " + fejl.join(" | ").slice(0, 900) : "SELE KALFLGENTEGN OK " + W0 + ": " + n + " tjek — " + info.join(" · ");
  console.log(U); console.log("@@KALFLGENTEGN " + U);
}, 2500);
