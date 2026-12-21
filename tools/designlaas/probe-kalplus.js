/* KALPLUS · COMPUTERENS KALENDER HAR PLUSSET I HVER DAG, TELEFONENS HAR INGEN (Ida 21/12 med skærmbillede af kalenderen på computeren, ordret: »Hvorfor helvede mangler mine plusser? Hvornår er dette design for min kalender nogensinde blevet godkendt?«).
   KALDAGTOP (20/12) gælder kun telefonen; udvidelsen til computeren (edaee096) er taget tilbage. Låsen 16/9 og ÉT PLUS 18/11: ét plus pr. dag.
   1440: kalenderen (side 8) viser mindst 7 dage, og hver synlig dag har præcis ét synligt plus (.uge-opret) inde i dagen, som ikke er dækket; et tryk kalder kalOpret med netop den dag (stubbet, intet oprettes). »+ Ny« øverst står der stadig.
   390: telefonens kalender (#kalUgeTlf, KALDAGTOP tændt) har intet plus eller »Tilføj«/»Nyt opslag« i dagene. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var synlig = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none"; };
  var gl = window.kalOpret, kald = [];
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    tjek(typeof KAL_DAGTOP_UD_TAENDT !== "undefined" && KAL_DAGTOP_UD_TAENDT === true, "KALDAGTOP står ikke tændt på telefonen (Idas klik 20/12)");
    showTab(8); await V(1800);
    if (innerWidth > 900) {
      var dg = [].filter.call(document.querySelectorAll("#screen8 .uge-dag"), synlig);
      tjek(dg.length >= 7, "computerens kalender viser " + dg.length + " dage");
      window.kalOpret = function (d) { kald.push(String(d)); };
      dg.forEach(function (d, i) {
        var pl = [].filter.call(d.querySelectorAll(".uge-opret"), synlig), m = pl[0] && /kalOpret\('([0-9-]+)'\)/.exec(pl[0].getAttribute("onclick") || ""), nv = (d.querySelector(".uge-dnavn, .uge-dato, .uge-top") || d).textContent.trim().slice(0, 20);
        tjek(pl.length === 1, "dag " + (i + 1) + " (" + nv + ") har " + pl.length + " plus (skal have ét)");
        if (!pl.length) return;
        tjek(!!m, "dag " + (i + 1) + ": plusset kalder ikke kalOpret med en dato");
        var b = pl[0]; b.scrollIntoView({ block: "center" }); var q = b.getBoundingClientRect(), r = d.getBoundingClientRect();
        tjek(q.left >= r.left - 0.5 && q.right <= r.right + 0.5 && q.top >= r.top - 0.5 && q.bottom <= r.bottom + 0.5, "dag " + (i + 1) + ": plusset står uden for dagen");
        var top = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); tjek(!!top && (top === b || b.contains(top)), "dag " + (i + 1) + ": plusset er dækket");
        var f0 = kald.length; (top && (top === b || b.contains(top)) ? top : b).click();
        tjek(kald.length === f0 + 1 && m && kald[f0] === m[1], "dag " + (i + 1) + ": plusset åbnede ikke dagen " + (m ? m[1] : "?") + " (" + kald.slice(f0).join(",") + ")");
      });
      window.kalOpret = gl;
      tjek(!![].find.call(document.querySelectorAll("#screen8 button"), function (b) { return synlig(b) && /opretOpslag\(\)/.test(b.getAttribute("onclick") || ""); }), "»+ Ny« øverst på computerens kalender mangler");
    } else {
      try { kalNyOmtegn(); } catch (e) {} try { kalNyDag(huIso(hfMandag())); } catch (e) {} await V(900);
      var kal = document.getElementById("kalUgeTlf");
      tjek(!!kal, "telefonens kalender (#kalUgeTlf) findes ikke");
      var dage = kal ? [].filter.call(kal.querySelectorAll(".kn-dag, .kn-dagliste"), synlig) : [];
      var pl2 = []; dage.forEach(function (d) { [].forEach.call(d.querySelectorAll("button, [onclick]"), function (b) { if (!synlig(b)) return; var s = (b.getAttribute("onclick") || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.textContent || ""); if (b.classList.contains("uge-opret") || /kalOpret|Tilføj|Nyt opslag|^\s*\+\s*$/i.test(s)) pl2.push(s.trim().slice(0, 40)); }); });
      tjek(pl2.length === 0, "telefonens dage har " + pl2.length + " plus eller tilføj (" + pl2.slice(0, 3).join(" | ") + ")");
      tjek(![].some.call(document.querySelectorAll("#screen8 .uge-opret"), synlig), "et plus fra computerens kalender står på telefonen");
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { window.kalOpret = gl; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE KALPLUS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KALPLUS FEJLET " + fejl.length + " " + innerWidth : "SELE KALPLUS OK " + innerWidth + ": " + n + " tjek — " + (innerWidth > 900 ? "computerens dage har hver sit plus, der åbner dagen" : "telefonens dage har intet plus (KALDAGTOP)"));
}, 3000);
