/* SPÆRRE HJOERNEKNAP (Ida 14/12 via Le Chef: »vil du skrive ind i desinglåsen at overskriften aldrig må stå på linjer nede bare fordi der er knapper i højre hjørme?«).
   Alle sider i Backstage og Studio på 390 og 1440: knapperne i højre hjørne (plus og ⋯: #bf3RumKnap, #bf3RumTgl, #klipHeadTgl) står aldrig på en række for sig.
   Der skal stå indhold (overskrift, søgefelt, faner, tekst) på samme linje, til venstre for knapperne. Fejler, hvis en hjørneknap står alene på sin række.
   Sidevandringen bruger Prøvedata fra probe-studioens.js (SE_DATA/SE_SIDER sættes foran i koer.sh) og alle punkter i Backstages menu. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], N = 0, sider = 0;
  await V(2500);
  try { STUDIO_ENS_TIL = true; } catch (e) {}
  try { if (typeof SE_DATA === "function") SE_DATA(); } catch (e) {}
  var KNAP = ["bf3RumKnap", "bf3RumTgl", "klipHeadTgl"];
  var MENU = ".dash-sidebar, #dashSidebar, #bundNav, .bund-nav, .bottom-nav, #versionsFod, #sideNav, .bs-baand, #dashFooter, #systemtjek";
  function synlig(e) { if (!e || !e.getClientRects().length) return false; var c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || parseFloat(c.opacity) < 0.05) return false; var q = e.getBoundingClientRect(); return q.width > 2 && q.height > 2; }
  function tjek(navn) {
    window.scrollTo(0, 0);
    KNAP.forEach(function (id) {
      var k = document.getElementById(id); if (!synlig(k)) return; var kq = k.getBoundingClientRect(); if (kq.top > innerHeight || kq.bottom < 0) return;
      N++;
      /* indhold på samme linje: et element til venstre for knappen, med tekst eller et felt, der overlapper knappens højde og starter under coverets kant (ikke sidens indpakning) */
      var baand = document.querySelector("#dashMain > .bs-baand"), bb = baand && baand.getClientRects().length ? baand.getBoundingClientRect().bottom : 0;
      var fundet = null, harIndhold = false;
      var alle = document.querySelectorAll("#dashMain *");
      for (var i = 0; i < alle.length && !fundet; i++) {
        var e = alle[i]; if (e.closest(MENU) || KNAP.some(function (x) { var g = document.getElementById(x); return g && g.contains(e); })) continue;
        if (!synlig(e)) continue; var q = e.getBoundingClientRect();
        var tekst = /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) || /\S{2}/.test(e.innerText || "");
        if (!tekst || q.top < bb + 2 || q.height > 400) continue;
        if (q.top >= kq.bottom) { harIndhold = true; continue; }
        if (q.right <= kq.left + 2 && q.bottom > kq.top) fundet = e;
      }
      if (!fundet && !harIndhold) return;   /* tom side: intet at skubbe ned */
      if (!fundet) fejl.push(navn + ": " + id + " står alene på sin række (y" + Math.round(kq.top) + ")");
    });
  }
  /* 1 · Bibliotekets og Studios sider */
  var liste = (window.SE_SIDER || []).slice();
  /* 2 · alle punkter i Backstages menu */
  var set = {}; [].forEach.call(document.querySelectorAll("[onclick*='visDashSide(']"), function (e) { var m = (e.getAttribute("onclick") || "").match(/visDashSide\(['"]([^'"]+)['"]/); if (m) set[m[1]] = 1; });
  Object.keys(set).forEach(function (s) { liste.push(["menu-" + s, async function () { visDashSide(s); }]); });
  for (var i = 0; i < liste.length; i++) {
    try { await liste[i][1](); } catch (e) { continue; }
    await V(1400); sider++;
    try { tjek(liste[i][0]); } catch (e) { fejl.push(liste[i][0] + ": prøven faldt " + e.message); }
  }
  fejl.forEach(function (f) { console.log("SELE HJOERNEKNAP FUND " + W + ": " + f); });
  console.log(fejl.length ? "SELE HJOERNEKNAP FEJL " + W + ": " + fejl.length + " af " + N + " — " + fejl.slice(0, 30).join(" ¦ ") : "SELE HJOERNEKNAP OK " + W + ": " + N + " hjørneknapper på " + sider + " sider står på linje med indhold");
})();
