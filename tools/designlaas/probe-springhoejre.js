/* SPRINGHOEJRE · »SPRING OVER« TIL HØJRE FOR »NÆSTE« (Ida 17/12 via Le Chef, B1, ordret: »flyt spring over hen ved siden af næste og måske til højre for knappen så næste virker logosk«).
   Som YOU GOT THIS-kunde på 390 og 1440, på HVERT trin i Forsidens rundvisning og i lektionens rundvisning:
   A · knaprækken er Tilbage · Næste · Spring over: »Spring over« står lige til højre for »Næste« (højst 24 px imellem) på samme linje, og »Tilbage« står til venstre for »Næste«.
   B · intet i rækken går ud over kortet. Prøvedata, intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, trin = 0;
  var T = function (ok, d) { n++; if (!ok && fejl.length < 14) fejl.push(d); };
  var synlig = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  var maal = function (f, hvor) {
    if (!f) { fejl.push(hvor + ": intet kort"); return; } trin++;
    var fb = f.getBoundingClientRect(), hk = f.querySelector(".tfl-hk"), sp = f.querySelector(".tfl-spring-l"), tl = f.querySelector(".tfl-tl");
    T(synlig(hk), hvor + ": »Næste« ses ikke"); if (!synlig(hk)) return; var h = hk.getBoundingClientRect(), hm = h.top + h.height / 2;
    if (synlig(sp)) { var s = sp.getBoundingClientRect(), sm = s.top + s.height / 2;
      T(s.left >= h.right - 0.5, hvor + ": »Spring over« står ikke til højre for »Næste« (" + Math.round(s.left) + " < " + Math.round(h.right) + ")");
      T(s.left - h.right <= 24, hvor + ": »Spring over« står " + Math.round(s.left - h.right) + " px fra »Næste« (skal lige ved siden af, højst 24)");
      T(Math.abs(sm - hm) <= 6, hvor + ": »Spring over« står ikke på linje med »Næste«");
      T(s.right <= fb.right + 0.5, hvor + ": »Spring over« går ud over kortet"); }
    if (synlig(tl)) { var t = tl.getBoundingClientRect(); T(t.right <= h.left + 0.5, hvor + ": »Tilbage« står ikke til venstre for »Næste«"); T(t.left >= fb.left - 0.5, hvor + ": »Tilbage« går ud over kortet"); }
    T(h.right <= fb.right + 0.5 && h.left >= fb.left - 0.5, hvor + ": »Næste« går ud over kortet");
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var glUpd = sb.auth.updateUser; sb.auth.updateUser = function () { return Promise.resolve({ data: {}, error: null }); };
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {};
    window.ygtHold = function () { return true; }; window.__TUR_SET = false; try { localStorage.removeItem(nsKey("tur_set")); } catch (e) {}
    /* 1 · Forsidens rundvisning, hvert trin */
    TUR_FL_FORCE = true; TUR_FL_I = 0; window.__TUR_FL_BOKS = null; showTab(3); await V(900); try { turStartKortTegn(); } catch (e) {} await V(400);
    var S = turFlStops(); T(S.length >= 3, "Forsidens rundvisning har kun " + S.length + " trin — prøven måler ikke det, den skal");
    for (var i = 1; i < S.length; i++) { turFl(i); await V(500); var f = [].filter.call(document.querySelectorAll(".tfl"), function (x) { return synlig(x) && !x.closest("#ftFlow"); }).pop() || null; maal(f, W + " Forsiden trin " + i); }
    try { turFlSlut(); } catch (e) {} await V(400); try { turLuk(); } catch (e) {}
    /* 2 · lektionens rundvisning, hvert trin (samme opsætning som probe-ftspalte.js) */
    if (typeof FORLOEB_TUR_TIL !== "undefined") FORLOEB_TUR_TIL = true;
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: false });
    window.ygtAltAabent = function () { return false; }; window.kursusLaasAktiv = function () { return true; }; try { SOM_KUNDE = ""; } catch (e) {}
    window.__FT_SET = false; try { localStorage.removeItem(nsKey("forloeb_tur_set")); } catch (e) {} try { FT_FORCE = false; FT_I = 0; } catch (e) {}
    window.__TUR_SET = true; try { ftKlarMarker(); } catch (e) {}
    var L1 = (function () { try { return kursusLektionerAktive()[0].id; } catch (e) { return (KURSUS_LEKTIONER[0] || {}).id; } })();
    try { visLektion(L1); } catch (e) {} for (var w = 0; w < 30 && !document.querySelector("#ftFlow .tfl"); w++) await V(200);
    var S2 = []; try { S2 = ftTrin(); } catch (e) {}
    T(S2.length >= 2, "lektionens rundvisning har kun " + S2.length + " trin — prøven måler ikke det, den skal");
    for (var k = 0; k < S2.length; k++) { try { ftGaa(k); } catch (e) {} await V(450); var ff = document.querySelector("#ftFlow .tfl"); maal(synlig(ff) ? ff : null, W + " lektionen trin " + (k + 1)); }
    try { ftSlut(); } catch (e) {}
    sb.auth.updateUser = glUpd;
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log(fejl.length ? "SELE SPRINGHOEJRE FEJL " + W + " (" + fejl.length + " af " + n + ", " + trin + " trin) | " + fejl.join(" | ") : "SELE SPRINGHOEJRE OK " + W + " (" + n + " tjek, " + trin + " trin)");
}, 2500);
