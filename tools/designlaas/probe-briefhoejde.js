/* LØFTE 30 · BRIEFENS »TILBAGE« ER FRI PÅ TELEFONEN (10/12). MÅLT på 390: briefen → Forsiden → briefen → Kalenderen → briefen. Skærmholdet frøs briefens højde 1/64 px nøjagtigt,
   læste den afrundet tilbage og efterlod #screen7 med height:…px !important; så blev briefen kortere end sit indhold, og bundmenuens røde plus lå over »Tilbage«.
   Måles: ingen fast højde tilbage på #screen7 efter holdene, og »Tilbage« rammes af sit eget tryk, når briefen er rullet helt ned. Prøvedata, intet gemmes. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); }, V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var glI = IDEER.slice(), glU = window.ideUpdate;
  try {
    window.ideUpdate = function (id, p) { var x = IDEER.find(function (y) { return y.id === id; }); if (x) Object.assign(x, p || {}); };
    IDEER.length = 0; for (var i = 0; i < 6; i++) IDEER.push(mapIdeRow({ id: "zr" + i, kode: "HINGES2026", titel: "Efterårets strik nr " + i, status: "Idé", soejle: "Produkt", type: "Reel", dato: null, brief: { beskrivelse: "Kort" }, created_at: new Date(2026, 8, 1, 0, i).toISOString() }));
    var aab = async function () { openBriefSide("zr1"); await V(700); };
    var tryk = async function (id) { var k = document.getElementById(id); if (!k) { fejl.push("menuknappen " + id + " findes ikke"); return; } var r = k.getBoundingClientRect(); ["pointerdown", "mousedown", "pointerup", "mouseup"].forEach(function (t) { k.dispatchEvent(new (t.indexOf("pointer") === 0 ? PointerEvent : MouseEvent)(t, { bubbles: true, clientX: r.left + 2, clientY: r.top + 2 })); }); k.click(); await V(700); };
    await aab(); await tryk("bn-d3"); await aab(); await tryk("bn-d8"); await aab(); await V(2500);
    var s7 = document.getElementById("screen7"), st = s7 ? (s7.getAttribute("style") || "") : "";
    tjek(!/(^|;)\s*height\s*:/.test(st), "briefen har en fast højde tilbage efter holdet: " + (st.match(/height:[^;]*/) || [""])[0]);
    if (innerWidth < 900) {
      try { dagensKortLuk(); } catch (e) {} try { document.querySelectorAll("#turOverlay, #dagensKort, .spmpop, .dato-ark").forEach(function (e) { e.remove(); }); } catch (e) {}   /* rundvisningen og Dagens kort ryddes som i popup-runden (løfte 30) */
      try { briefTrinGaa(1); } catch (e) {} await V(800);
      var c = document.querySelector(".content.med-navsti") || document.querySelector(".content"); if (c) c.scrollTop = 1e6; await V(400);
      var tb = [].filter.call(document.querySelectorAll("#briefSideNav .dbtn"), function (b) { return /Tilbage/.test(b.textContent) && b.offsetParent; })[0];
      if (document.body.classList.contains("bmn-paa")) tb = [].filter.call(document.querySelectorAll("#screen7 .mb-baand > .cover-tilbage"), function (b) { return b.offsetParent || b.getClientRects().length; })[0]; /* BRIEFMOBIL-NY tændt: »Tilbage« er ‹ i toppen */
      tjek(!!tb, "»Tilbage« står ikke i briefen på trin 2");
      if (tb) { var q = tb.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
        tjek(t && (t === tb || tb.contains(t)), "»Tilbage« (y" + Math.round(q.top) + ") er dækket af " + (t ? t.tagName + " i " + [t.parentElement, t.parentElement && t.parentElement.parentElement, t.closest("[id]")].map(function (p) { return p ? (p.id || String(p.className.baseVal || p.className).slice(0, 30)) : ""; }).join("<") : "intet")); }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { IDEER.length = 0; glI.forEach(function (x) { IDEER.push(x); }); window.ideUpdate = glU; }
  fejl.forEach(function (f) { console.log("SELE BRIEFHOEJDE FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFHOEJDE FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE BRIEFHOEJDE OK " + innerWidth + ": briefen har ingen fast højde efter holdene, og »Tilbage« er fri (" + n + " tjek)");
})();
