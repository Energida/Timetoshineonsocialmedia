/* FTSPALTE (ny kunde-gennemgangen 17/12 på live 3795, Le Chefs afgørelse B3): i lektionens rundvisning på 1440 stod flisen ved »Markér som færdig« ud over lektionens højre spalte
   (704–1424 mod spalten 600–1408), fordi den blev holdt inden for skærmen, ikke spalten. Som YOU GOT THIS-kunde i den første lektion: på computeren står flisen på hvert trin,
   hvis del står i lektionens spalte (#lekMain), helt inden for spalten — og den har stadig Forsidens bredde (FORLOEBTUR). På telefonen fylder den skærmen som før. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, set = [];
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (typeof FORLOEB_TUR_TIL !== "undefined") FORLOEB_TUR_TIL = true;
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; }; window.kursusLaasAktiv = function () { return true; };
    try { SOM_KUNDE = ""; } catch (e) {}
    try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    window.__FT_SET = false; try { localStorage.removeItem(nsKey("forloeb_tur_set")); } catch (e) {} try { FT_FORCE = false; FT_I = 0; } catch (e) {}
    window.__TUR_SET = true; try { ftKlarMarker(); } catch (e) {}
    var L1 = (function () { try { return kursusLektionerAktive()[0].id; } catch (e) { return (KURSUS_LEKTIONER[0] || {}).id; } })();
    try { visLektion(L1); } catch (e) {} for (var w = 0; w < 30 && !document.querySelector("#ftFlow .ft-ark"); w++) await V(200);
    T(!!document.querySelector("#ftFlow .ft-ark"), "lektionens rundvisning kom ikke i den første lektion");
    var S = []; try { S = ftTrin(); } catch (e) {}
    var bred0 = null;
    for (var k = 0; k < S.length; k++) {
      try { ftGaa(k); } catch (e) {} await V(400);
      var ark = document.querySelector("#ftFlow .ft-ark"), maal = null; try { maal = S[k].m(); } catch (e) {}
      if (!ark || !maal) continue;
      var a = ark.getBoundingClientRect(), q = maal.getBoundingClientRect(), lm = document.getElementById("lekMain"), g = lm ? lm.getBoundingClientRect() : null, mx = q.left + q.width / 2;
      if (bred0 === null) bred0 = Math.round(a.width);
      T(Math.round(a.width) === bred0, "trin " + (k + 1) + " (" + S[k].t + "): flisen skifter bredde (" + Math.round(a.width) + " mod " + bred0 + ")");
      var iSpalte = W >= 900 && g && g.width >= a.width && mx >= g.left && mx <= g.right;
      if (iSpalte) T(a.left >= g.left - 0.5 && a.right <= g.right + 0.5, "trin " + (k + 1) + " (" + S[k].t + "): flisen (" + Math.round(a.left) + "–" + Math.round(a.right) + ") står uden for lektionens spalte (" + Math.round(g.left) + "–" + Math.round(g.right) + ")");
      T(a.left >= -0.5 && a.right <= W + 0.5, "trin " + (k + 1) + ": flisen går ud over skærmen");
      set.push((k + 1) + " " + S[k].t + ": " + Math.round(a.left) + "–" + Math.round(a.right) + (iSpalte ? " i spalten " + Math.round(g.left) + "–" + Math.round(g.right) : ""));
    }
    T(S.length > 0, "lektionens rundvisning har ingen trin");
    try { ftSlut(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE FTSPALTE SET " + W + ": " + set.join(" ¦ "));
  console.log(fejl.length ? "SELE FTSPALTE FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE FTSPALTE OK " + W + " (" + n + " tjek)");
}, 2500);
