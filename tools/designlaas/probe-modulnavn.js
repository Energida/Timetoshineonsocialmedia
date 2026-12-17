/* MODULNAVN · ÉT NAVN TIL HVERT MODUL (Le Chef 16/12, beslutning 8 · Hans/Mette-testen af 3758: menuen sagde »Modul 0 · Introduktion«, Forsiden, Lektionerne og lektionen
   »Modul 0 · Introduktion til forløbet«, og menuen skiftede navn efter en genindlæsning).
   Som ny YOU GOT THIS-kunde på 390 og 1440:
   1) Hvert modul under »Forløbet« i menuen hedder det samme som modulets flise på Forløbet: modulets titel fra basen (moduler.titel), ellers lektionernes.
   2) Bygges menuen, før modulernes titler er hentet (sådan går det efter en genindlæsning), tegnes den om, når de er der — navnet skifter aldrig efter en genindlæsning.
   Proben sætter en prøvetitel på modul 0 i hukommelsen (intet gemmes) og stiller den tilbage bagefter. Faldt på 3758 (024368f3), består med rettelsen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var menu = function () { var u = document.getElementById("snForloebUnder"); return u ? [].map.call(u.children, function (x) { return (x.textContent || "").replace(/\s+/g, " ").trim(); }) : null; };
  var gem = null;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    /* FORLØBET I FIRE DELE (17/12, rød 3792): denne prøve måler modul-vejen i menuen (modulets navn fra basen), som stadig findes, når FORLOEB_DELE er slukket; delene har Idas faste navne og måles af FLDELE — samme greb som MENUMARK, MODULMENU og MENUFOLD */ var __flDele0 = (typeof FORLOEB_DELE !== 'undefined') ? FORLOEB_DELE : undefined; try { FORLOEB_DELE = false; buildSideNav(CURRENT_DEF); } catch (e) {}
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    if (typeof FORLOEB_MODULMENU !== "undefined") FORLOEB_MODULMENU = true;
    /* testkopiens lektioner er hverken publiceret eller har video: i hukommelsen ser proben dem som en kunde med adgang (intet gemmes) */
    window.pubErPubliceret = function () { return true; }; window.lekHarVideo = function () { return true; }; window.kursusAdgang = function () { return null; };
    window.lekModulLaastFor = function () { return false; };
    var mods = (typeof kursusModulerAktive === "function" ? kursusModulerAktive() : []) || [];
    var nrAf = function (m) { var l0 = (m.lektioner || [])[0]; return l0 ? modulNrFor(l0.id) : ""; }, tael = {}; mods.forEach(function (m) { var k = nrAf(m); if (k) tael[k] = (tael[k] || 0) + 1; });
    var pf = function (m, nr) { return (String(m.titel || "").match(/^Modul\s*\d+\s*·\s*/i) || [])[0] || ("Modul " + modulVisNr(nr) + " · "); };
    /* modul 0, eller det første modul med sit eget nummer (testkopiens data har to moduler med samme nummer) */
    var m0 = mods.find(function (m) { return nrAf(m) === "1" && tael["1"] === 1; }) || mods.find(function (m) { var k = nrAf(m); return k && tael[k] === 1 && !lekModulLaastFor(m.lektioner[0].id); }) || null;
    var nr0 = m0 ? nrAf(m0) : "";
    T(!!m0, "intet modul med sit eget nummer i forløbet (proben kan ikke måle)");
    if (m0) {
      gem = JSON.parse(JSON.stringify(MODUL_INFO || {}));
      var proeve = "Prøvenavn til forløbet";
      /* 2 · menuen bygges uden modulernes titler (genindlæsning), og titlerne kommer bagefter */
      MODUL_INFO = {}; try { buildSideNav(CURRENT_DEF); } catch (e) { T(false, "buildSideNav: " + e.message); }
      var foer = menu(); T(!!foer && foer.length > 0, "menuen har ingen moduler under »Forløbet« (FORLOEB_MODULMENU)");
      MODUL_INFO = JSON.parse(JSON.stringify(gem)); MODUL_INFO[nr0] = Object.assign({ nr: +nr0, fase: "", beskrivelse: "", udbytte: [] }, MODUL_INFO[nr0] || {}, { titel: proeve });
      try { if (typeof forloebModulMenuOpdater === "function") forloebModulMenuOpdater(); } catch (e) {}
      await V(200);
      var efter = menu() || [];
      var flise = pf(m0, nr0) + modulVisNavn(nr0, proeve);   /* modulets navn fra basen, med det nummer, modulet altid har haft */
      T(efter.indexOf(flise) >= 0, "menuen under »Forløbet« viser ikke modulets navn fra basen, når det er hentet (»" + efter.join(" | ") + "« · Forløbet siger »" + flise + "«)");
      /* 1 · hvert modul i menuen = modulets flise på Forløbet */
      (forloebModulMenuListe(CURRENT_DEF) || []).forEach(function (x) { var inf = modulInfoFor(x.nr), m = mods.find(function (mm) { var l0 = (mm.lektioner || [])[0]; return l0 && modulNrFor(l0.id) === String(x.nr); }) || {};
        var skal = (tael[String(x.nr)] === 1 && inf && inf.titel) ? pf(m, x.nr) + modulVisNavn(x.nr, inf.titel) : String(m.titel || "").trim();
        T(x.titel === skal, "menuen kalder modul " + modulVisNr(x.nr) + " »" + x.titel + "«, Forløbet kalder det »" + skal + "«"); });
    }
  } catch (e) { fejl.push("proben stoppede: " + e.message); }
  try { if (gem) { MODUL_INFO = gem; buildSideNav(CURRENT_DEF); } } catch (e) {}
  try { if (__flDele0 !== undefined) { FORLOEB_DELE = __flDele0; buildSideNav(CURRENT_DEF); } } catch (e) {}
  console.log(fejl.length ? "SELE MODULNAVN FEJL " + W + ": " + fejl.join(" ¦ ") : "SELE MODULNAVN OK " + W + " (" + n + " tjek)");
}, 2500);
