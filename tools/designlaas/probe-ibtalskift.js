/* IBTALSKIFT (Ida 28/12, ordret: »og indbakken har et nyt nummer hver gang jeg logger ind - jeg kan ikke stole på mit eget system«; skærmbillede: indbakke-ikonet viser 39).
   Årsagen: tallet på ikonet lægges sammen af flere kilder (ibTalHentResten). Hver sen kilde fik 8 sek.; svarede den senere (aktivitetsforslag, »Mangler et produkt«, feedbacken),
   talte den som 0, og tallet blev aldrig tegnet igen, når den kom — Indbakkens liste venter derimod på alt. Så tallet afhang af, hvor hurtigt basen svarede ved login.
   Prøven: SAMME data, 20 »logins« med forskellige svartider (0,3-12 sek.) for de sene kilder. Efter hvert login skal ikonet vise det samme tal, og tallet = Indbakkens eget antal
   (ibTal() med alt hentet, som Indbakken tegner). Prøvedata kun i hukommelsen: aktivitetsforslagene og hentningerne stubbes, intet når serveren, alt sættes tilbage. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var vent = async function (fn, ms) { var t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { try { if (fn()) return true; } catch (e) {} await V(150); } return false; };
  var gem = {}, NAVNE = ["aktForslagAlle", "dtHent", "bf3ProdSikr"], gemAkt, gemUp, gemFb, gemHentet = null, gemFetch = window.fetch, net = 0;
  try {
    await vent(function () { return document.body.classList.contains("app-klar") && typeof ibTalHentResten === "function" && typeof bsIndbakkeBadge === "function"; }, 15000);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    try { visDashSide("overblik"); } catch (e) {}
    var klar = await vent(function () { return ibTal() !== null && document.querySelector("[data-doer-m=indbakke] .dsb-badge, #dsbIndKnap .dsb-badge"); }, 30000);
    T(klar, W + ": ikonets tal eller mærket blev aldrig klar — prøven måler ikke det, den skal");
    if (klar) {
      window.fetch = function (u) { var s = String((u && u.url) || u || ""); if (s.indexOf("supabase") > -1) { net++; return Promise.reject(new Error("IBTALSKIFT: intet når serveren")); } return gemFetch.apply(this, arguments); };
      NAVNE.forEach(function (k) { gem[k] = window[k]; });
      gemAkt = window.__AKT_FS; gemUp = window.__IB_UP_HENTET; gemFb = window.__DT_FB_KLAR; try { gemHentet = DT.hentet; } catch (e) {}
      var beh = (typeof AKT_DB !== "undefined" && AKT_DB && Array.isArray(AKT_DB.beh)) ? AKT_DB.beh : [];
      var FS = [1, 2, 3].map(function (i) { return { id: "zzibts" + i, navn: "PRØVE aktivitetsforslag " + i, kat: "" }; }).filter(function (f) { return beh.indexOf(f.id) < 0; });
      var dA = 0, dD = 0, dP = 0;
      window.aktForslagAlle = async function () { await V(dA); window.__AKT_FS = FS.slice(); return FS.slice(); };
      window.dtHent = async function () { await V(dD); try { DT.hentet = true; DT.henter = false; } catch (e) {} };
      window.bf3ProdSikr = async function () { await V(dP); try { if (gem.bf3ProdSikr) await gem.bf3ProdSikr(); } catch (e) {} };
      var badge = function () { var b = document.querySelector("[data-doer-m=indbakke] .dsb-badge, #dsbIndKnap .dsb-badge"); return b ? (b.style.display === "none" ? "0" : String(b.textContent || "").trim()) : "intet mærke"; };
      var SVAR = [[300, 300, 300], [9000, 300, 300], [12000, 9500, 300], [300, 11000, 300], [2000, 2000, 9000], [10500, 10500, 10500], [500, 9000, 12000], [8100, 7900, 300], [300, 300, 11500], [12000, 12000, 12000],
                  [900, 300, 300], [9900, 400, 8800], [300, 12000, 300], [7000, 7000, 7000], [11000, 300, 9000], [300, 8500, 300], [12000, 300, 300], [4000, 10000, 2000], [300, 300, 300], [9500, 9500, 300]];
      var tal = [];
      for (var r = 0; r < SVAR.length; r++) {
        dA = SVAR[r][0]; dD = SVAR[r][1]; dP = SVAR[r][2];
        /* et nyt login: intet af det sene er hentet endnu */
        try { delete window.__AKT_FS; } catch (e) { window.__AKT_FS = undefined; }
        window.__IB_UP_HENTET = false; window.__DT_FB_KLAR = false; try { DT.hentet = false; DT.henter = false; } catch (e) {}
        document.querySelectorAll("[data-doer-m=indbakke] .dsb-badge, #dsbIndKnap .dsb-badge").forEach(function (b) { b.textContent = ""; });
        try { await ibTalHentResten(); } catch (e) { fejl.push(W + " login " + (r + 1) + ": ibTalHentResten kastede " + e.message); }
        await V(Math.max(dA, dD, dP) + 1500);
        tal.push(badge());
      }
      var liste = ibTal();   /* alt er i hus nu: det antal, Indbakken selv tegner (IBTAL2/IBTAL4) */
      T(liste !== null && FS.length === 3, W + ": Indbakkens antal kunne ikke regnes (" + liste + ")");
      var forsk = tal.filter(function (x, i) { return tal.indexOf(x) === i; });
      T(forsk.length === 1, W + ": ikonet viste " + forsk.length + " forskellige tal ved 20 logins med samme data (" + tal.join(",") + ")");
      tal.forEach(function (x, i) { if (x !== String(liste)) T(false, W + " login " + (i + 1) + " (svartider " + SVAR[i].map(function (d) { return d / 1000; }).join("/") + " sek.): ikonet viser " + x + ", Indbakken har " + liste); else n++; });
      T(net === 0, W + ": " + net + " kald nåede ud mod Supabase");
    }
  } catch (e) { fejl.push(W + ": kast " + e.message); }
  finally {
    NAVNE.forEach(function (k) { if (k in gem) window[k] = gem[k]; });
    if (gemAkt !== undefined || "__AKT_FS" in window) window.__AKT_FS = gemAkt; window.__IB_UP_HENTET = gemUp; window.__DT_FB_KLAR = gemFb; try { if (gemHentet !== null) DT.hentet = gemHentet; } catch (e) {}
    window.fetch = gemFetch;
    try { bsIndbakkeBadge(); } catch (e) {}
  }
  if (fejl.length) console.log("SELE IBTALSKIFT FEJL " + W + ": " + fejl.slice(0, 5).join(" ## "));
  else console.log("SELE IBTALSKIFT OK " + n + " " + W + ": 20 logins med samme data og forskellige svartider gav samme tal på ikonet, og tallet = Indbakkens antal");
})();
