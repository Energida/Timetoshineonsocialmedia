/* IBTALSTART (REN FEJL, Le Chef 27/12 — Ida: »indbakkenotifikationer pludselig er væk hver anden gang når jeg er på dashboardet«): indbakkens røde tal på symbolet øverst i menuen
   blev aldrig sat, fordi menuen tegnes første gang, mens filen stadig læses, og kundernes beskeder (bf3BeskederHent, en senere script-blok) da ikke fandtes — hentningen fejlede stille.
   Prøven starter Backstage som Ida og måler: efter start er alle tallets lister hentet, og tallet står; med tre ulæste (kun i hukommelsen) står »3« synligt på symbolet,
   også efter Hjem → CRM → Hjem. Kravet: har indbakken ulæste, står tallet hver gang og bliver stående, når siden tegnes om. Køres af koer.sh på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var B = (new URLSearchParams(location.search).get("bred")) || String(innerWidth), fejl = [];
  try { ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); } catch (e) {}
  var badge = function () { return document.querySelector("#dsbIndKnap .dsb-badge"); };
  var vist = function (e) { return !!e && e.style.display !== "none" && getComputedStyle(e).display !== "none"; };
  for (var i = 0; i < 40 && ibTal() === null; i++) await V(250);
  var n0 = ibTal();
  if (n0 === null) fejl.push("10 sek. efter start kan tallet ikke regnes ud (kundernes beskeder " + (Array.isArray(BF3_BESKEDER) ? "hentet" : "aldrig hentet") + ")");
  var gl = RODEBUTIK;
  RODEBUTIK = (gl || []).concat([{ id: "ibts1", t: "Prøve 1" }, { id: "ibts2", t: "Prøve 2" }, { id: "ibts3", t: "Prøve 3" }]);
  try { await dashForsideTegn(); } catch (e) {} await V(600);
  var vent = String((n0 || 0) + 3), b = badge();
  if (!vist(b) || b.textContent.trim() !== vent) fejl.push("med tre ulæste står tallet ikke på indbakkens symbol (" + (b ? (vist(b) ? "»" + b.textContent.trim() + "«" : "skjult") : "intet symbol") + ", skal være »" + vent + "«)");
  try { visDashSide("crm"); } catch (e) {} await V(1200); try { visDashSide("overblik"); } catch (e) {} await V(1500);
  b = badge();
  if (!vist(b) || b.textContent.trim() !== vent) fejl.push("efter Hjem → CRM → Hjem står tallet ikke (" + (b ? (vist(b) ? "»" + b.textContent.trim() + "«" : "skjult") : "intet symbol") + ")");
  RODEBUTIK = gl; try { bsIndbakkeBadge(); } catch (e) {}
  console.log("SELE IBTALSTART " + (fejl.length ? "FEJL " : "OK ") + B + (fejl.length ? " :: " + fejl.join(" ;; ") : ""));
}, 1500);
