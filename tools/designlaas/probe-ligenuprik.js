/* LIGENUPRIK (Ida 28/12, ordret: »Når der ikke er nogen besøgende live eller aktive brugere, så skal den der grønne prik altså væk.«; skærmbillede »Besøgende på hjemmesiden · ● Lige nu · 0 på siden«).
   Backstages Hjem › Besøgende på hjemmesiden: den grønne prik (ind-prik) foran »Lige nu« står kun, når mindst én er på siden. 0 → ingen prik, 1 og 7 → én prik.
   Rækken holder sin form: samme højde ved 0 og 1+, »Lige nu« på én linje, tallet står samme sted til højre, og uden prik flugter »Lige nu« med kildernes navne lige under
   (med prik står prikken dér, hvor teksten begynder). »Aktive kunder lige nu«: ingen række for en kunde, der ikke er inde (ind-var), har en prik.
   På telefonen (under 900) står Besøgende ikke på Hjem; dér måles kun, at ingen prik fra Besøgende er synlig.
   Prøvedata kun i hukommelsen (hjBesoegHtml med opdigtede tal); flisen tegnes tilbage bagefter. Intet hentes og intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var vent = async function (fn, ms) { var t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { try { if (fn()) return true; } catch (e) {} await V(150); } return false; };
  var syn = function (e) { if (!e || !e.getClientRects().length) return false; var cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0.05; };
  var R = function (e) { return e.getBoundingClientRect(); };
  var bb = null, gl = null;
  try {
    await vent(function () { return document.body.classList.contains("app-klar") && typeof hjBesoegHtml === "function"; }, 15000);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    try { visDashSide("overblik"); } catch (e) {}
    await vent(function () { return document.getElementById("bsBesoeg"); }, 10000); await V(600);
    bb = document.getElementById("bsBesoeg");
    T(!!bb, W + ": #bsBesoeg findes ikke på Backstages Hjem — prøven måler ikke det, den skal");
    if (bb) {
      gl = bb.innerHTML;
      try { bb.scrollIntoView({ block: "center" }); } catch (e) {} await V(200);
      var KILDER = [{ kilde: "google", besoeg: 9, rigtige: 4 }, { kilde: "(direct)", besoeg: 5, rigtige: 3 }];
      var maal = {};
      for (var nu of [0, 1, 7]) {
        bb.innerHTML = hjBesoegHtml({ ga: { ok: true, lige_nu: nu, kilder: KILDER } }); bb.__h = null; await V(150);
        var rk = bb.querySelector(".hj-bs-rk.hj-bs-nu"), k = rk && rk.querySelector(".hj-bs-k"), tal = rk && rk.querySelector(".hj-bs-n");
        if (W < 900 && rk && !syn(rk)) {   /* telefonen: Besøgende står kun på computeren (Hjem-opbygningen 12/12) — så må der heller ingen synlig prik være */
          T([].filter.call(bb.querySelectorAll(".ind-prik"), syn).length === 0, W + " · " + nu + ": en grøn prik fra Besøgende står synligt på telefonen"); continue;
        }
        T(rk && k && tal && syn(rk), W + " · " + nu + ": »Lige nu«-rækken blev ikke tegnet");
        if (!(rk && k && tal)) continue;
        var prikker = [].filter.call(bb.querySelectorAll(".ind-prik"), syn);
        if (nu === 0) T(prikker.length === 0, W + " · 0 på siden: " + prikker.length + " grøn prik står foran »Lige nu«");
        else T(prikker.length === 1 && rk.contains(prikker[0]), W + " · " + nu + " på siden: " + prikker.length + " grønne prikker (skal være én, i »Lige nu«-rækken)");
        T(/^Lige nu$/.test((k.textContent || "").trim()), W + " · " + nu + ": etiketten siger »" + (k.textContent || "").trim() + "«");
        T(tal.textContent.trim() === nu + " på siden", W + " · " + nu + ": tallet siger »" + tal.textContent.trim() + "«");
        var lh = parseFloat(getComputedStyle(k).lineHeight) || 20;
        T(R(k).height <= lh * 1.5 + 2, W + " · " + nu + ": »Lige nu« bryder over flere linjer (" + Math.round(R(k).height) + " px)");
        var kilde = [].filter.call(bb.querySelectorAll(".hj-bs-liste .hj-bs-rk .hj-bs-k"), syn)[0];
        T(!!kilde, W + " · " + nu + ": kilderækkerne blev ikke tegnet");
        /* hvor begynder rækkens indhold: prikken, ellers teksten */
        var rng = document.createRange(); var tn = [].filter.call(k.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); })[0];
        var tekstV = tn ? (rng.selectNodeContents(tn), rng.getBoundingClientRect().left) : R(k).left;
        var start = prikker.length ? Math.min(R(prikker[0]).left, tekstV) : tekstV;
        var kV = kilde ? (function () { var t2 = [].filter.call(kilde.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); })[0]; if (!t2) return R(kilde).left; var r2 = document.createRange(); r2.selectNodeContents(t2); return r2.getBoundingClientRect().left; })() : start;
        T(Math.abs(start - kV) <= 1.5, W + " · " + nu + ": rækken begynder " + Math.round(start - kV) + " px fra kildernes navne (skal flugte)");
        maal[nu] = { h: R(rk).height, hojre: R(tal).right, top: R(tal).top - R(rk).top };
      }
      if (maal[0] && maal[1] && maal[7]) {
        T(Math.abs(maal[0].h - maal[1].h) <= 0.5 && Math.abs(maal[1].h - maal[7].h) <= 0.5, W + ": rækkens højde skifter med prikken (" + [maal[0].h, maal[1].h, maal[7].h].map(Math.round).join("/") + " px)");
        T(Math.abs(maal[0].hojre - maal[1].hojre) <= 0.5, W + ": tallet flytter sig " + Math.round(maal[0].hojre - maal[1].hojre) + " px til siden mellem 0 og 1");
        T(Math.abs(maal[0].top - maal[1].top) <= 0.5, W + ": tallet flytter sig op/ned mellem 0 og 1");
      }
    }
    /* Aktive kunder lige nu: en kunde, der ikke er inde, har aldrig en prik */
    var var2 = [].filter.call(document.querySelectorAll("#bsInde .ind-rk.ind-var .ind-prik"), syn);
    T(var2.length === 0, W + ": " + var2.length + " kunder, der ikke er inde, har en grøn prik i »Aktive kunder lige nu«");
  } catch (e) { fejl.push(W + ": kast " + e.message); }
  finally { if (bb && gl !== null) { bb.innerHTML = gl; bb.__h = null; } }
  if (fejl.length) console.log("SELE LIGENUPRIK FEJL " + W + ": " + fejl.slice(0, 6).join(" ## "));
  else console.log("SELE LIGENUPRIK OK " + n + " " + W + ": den grønne prik foran »Lige nu« står kun, når nogen er på siden; rækken holder sin form");
})();
