/* EN LANGSOM TELEFON STARTER APPEN UDEN GENINDLÆSNING (fejltråden 16/12 for Le Chef — MÅLT i rigtig tid med CPU'en sat 16 gange ned: dokumentet færdigt efter 8,0 sek., menuen efter 10,6,
   siden efter 13,3; startvagten fyrede efter 9 sek. midt i opstarten, hentede siden forfra (?frisk=), og næste start endte i fejlfladen — på alle versioner, også 3736).
   Køres af tools/sikkerhedschefen/tjek_bootstrup.py (mellemtilstandenes sele med husk-stubben, rigtige data og 200 ms svartid pr. kald) i rigtig tid med HAK_STRUP=16 fra første øjeblik. Prøven venter, til appen står fremme (menuen og en side, taeppet væk), og kræver:
   1) siden er ikke hentet forfra (ingen ?frisk= i adressen, intet energida_boot_igen);
   2) startvagten har ikke skrevet en årsag (energida_boot_spor) og ikke vist fejlfladen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var fremme = function () { var b = document.body, a = document.querySelector(".screen.active"), l = document.getElementById("appLoader");
    return !!(b && b.classList.contains("has-nav") && a && a.id !== "screen0" && (a.innerText || "").trim().length > 20 && (!l || getComputedStyle(l).display === "none")); };
  var t0 = Date.now(), frisk = /[?&]frisk=/.test(location.search);
  var svar = function (t) { console.log("@@" + JSON.stringify({ tjek: [], ud: t }) + "@@"); };
  if (frisk) { svar("SELE BOOTSTRUP FEJL " + innerWidth + ": 1: siden blev hentet forfra under opstarten (" + location.search.slice(0, 40) + ")"); return; }
  for (var i = 0; i < 400 && !fremme(); i++) await V(100);
  tjek(fremme(), "appen kom ikke frem inden " + Math.round((Date.now() - t0) / 1000) + " sek. efter, at prøven startede");
  var igen = null, spor = null, fl = null; try { igen = sessionStorage.getItem("energida_boot_igen"); spor = localStorage.getItem("energida_boot_spor"); } catch (e) {}
  try { var l = document.getElementById("appLoader"); fl = l && l.getAttribute("data-fejl"); } catch (e) {}
  tjek(!/[?&]frisk=/.test(location.search) && !igen, "1: siden blev hentet forfra under opstarten (" + location.search.slice(0, 40) + ", boot_igen " + igen + ")");
  tjek(!spor, "2: startvagten dømte appen død (" + String(spor).slice(0, 160) + ")");
  tjek(!fl, "2: fejlfladen blev vist (" + fl + ")");
  var ud = fejl.map(function (f) { return "SELE BOOTSTRUP FEJL " + innerWidth + ": " + f; }).join(" | ");
  svar(fejl.length ? ud + " | SELE BOOTSTRUP FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE BOOTSTRUP OK " + innerWidth + ": " + n + " tjek (appen starter med CPU'en sat 16 gange ned uden genindlæsning og uden fejlflade)");
})();
