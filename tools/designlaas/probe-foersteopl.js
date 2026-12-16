/* FOERSTEOPL · DEN FØRSTE OPLEVELSE PASSER TIL KUNDENS STATUS (Le Chef 16/12, beslutning 3, 5 og 9 · Birgit og Hans/Mette på 3758), som ny YOU GOT THIS-kunde på 390 og 1440:
   NAESTEMODUL (3): venter Modul 1 på »Find dit udgangspunkt«, siger »Næste modul« på Forsiden det — ikke »Modul 2 åbner om 7 dage«, før Modul 1 er åbnet.
   SKEMATLF (5): når computerens Forside viser kortet »Find dit udgangspunkt«, står det også på telefonens Forside (én gang).
   FASTGOER (9): trinnet »Fastgør menuen« (kun computeren) siger, hvad knappen gør — skjuler menuen og fastgør den igen — ikke »folde menuen ind og ud«.
   Proben låser modulerne i hukommelsen (intet gemmes). Faldt på 3758, består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, tlf = W < 900;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var ren = function (h) { var d = document.createElement("div"); d.innerHTML = String(h || ""); return d.textContent.replace(/\s+/g, " ").trim(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; }; window.kursusLaasAktiv = function () { return true; };
    window.pubErPubliceret = function () { return true; }; window.lekHarVideo = function () { return true; }; window.kursusAdgang = function () { return null; };
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {};
    try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    var nrs = []; try { kursusLektionerAktive().forEach(function (l) { var k = parseInt(modulNrFor(l.id), 10) || 0; if (k && nrs.indexOf(k) < 0) nrs.push(k); }); } catch (e) {} nrs.sort(function (a, b) { return a - b; });
    T(nrs.length >= 3, "forløbet har ikke tre moduler (proben kan ikke måle)");
    if (nrs.length >= 3) {
      /* NAESTEMODUL: modul 0 åbent, modul 1 venter på skemaet, modul 2 og frem åbner med tiden */
      var m1 = nrs[1], m2 = nrs[2];
      window.lekLaastAfSkema = function (id) { return (parseInt(modulNrFor(id), 10) || 0) === m1; };
      window.lekModulLaastFor = function (id) { return (parseInt(modulNrFor(id), 10) || 0) >= m2; };
      window.ygtModulLaast = function (nr) { return (parseInt(nr, 10) || 0) >= m2; };
      var h = ren(hjemNaesteModulHtml());
      var skal = "Modul " + modulVisNr(String(m1)) + " åbner, når du har fundet dit udgangspunkt";
      T(h.indexOf(skal) >= 0, "NAESTEMODUL: »Næste modul« siger »" + h + "«, mens Modul " + modulVisNr(String(m1)) + " venter på Find dit udgangspunkt (skal sige »" + skal + "«)");
      /* er skemaet sendt, er det næste modul det, der åbner med tiden */
      window.lekLaastAfSkema = function () { return false; };
      var h2 = ren(hjemNaesteModulHtml());
      T(h2.indexOf("Modul " + modulVisNr(String(m2)) + " åbner") >= 0, "NAESTEMODUL: efter skemaet siger »Næste modul« »" + h2 + "«, ikke Modul " + modulVisNr(String(m2)));
    }
    /* SKEMATLF: computerens kort står, så telefonens Forside har det også */
    window.profilProeve = function () { return false; }; window.skemaFra = function () { return false; };
    try { OB_SKEMA = false; } catch (e) {}
    try { await refreshSkemaStatus(); } catch (e) {}
    var kort = document.getElementById("skemaCard"), vises = !!kort && kort.style.display === "flex" && !/Udfyldt/.test(kort.textContent);
    T(vises, "SKEMATLF: computerens kort »Find dit udgangspunkt« står ikke for den nye kunde (proben kan ikke måle)");
    if (vises) { var html = ""; try { html = hjemYgtTlfHtml(); } catch (e) { T(false, "SKEMATLF: hjemYgtTlfHtml: " + e.message); }
      var antal = (ren(html).match(/Find dit udgangspunkt/g) || []).length;
      T(antal === 1, "SKEMATLF: telefonens Forside viser »Find dit udgangspunkt« " + antal + " gange (computeren viser kortet; skal stå én gang)");
      T(/openSkema\('inden_start'\)/.test(html), "SKEMATLF: telefonens »Find dit udgangspunkt« åbner ikke spørgeskemaet"); }
    /* FASTGOER */
    window.__TUR_FL_LISTE = null; var S = []; try { S = turFlStopsByg(); } catch (e) {} window.__TUR_FL_LISTE = null;
    var fg = S.find(function (s) { return s.m && s.m.indexOf("#snPin") >= 0; });
    if (!tlf) { T(!!fg, "FASTGOER: computeren har intet trin om menu-knappen");
      if (fg) { var x = ren(fg.x); T(!/folde/i.test(x), "FASTGOER: trinnet »" + fg.t + "« siger stadig »" + x + "«"); T(/skjul/i.test(x) && /fast/i.test(x), "FASTGOER: trinnet »" + fg.t + "« siger ikke, at knappen skjuler menuen og fastgør den igen (»" + x + "«)"); } }
    else T(!fg, "FASTGOER: telefonen har et trin om menu-knappen, som kun findes på computeren");
  } catch (e) { fejl.push("proben stoppede: " + e.message); }
  console.log(fejl.length ? "SELE FOERSTEOPL FEJL " + W + ": " + fejl.join(" ¦ ") : "SELE FOERSTEOPL OK " + W + " (" + n + " tjek)");
}, 2500);
