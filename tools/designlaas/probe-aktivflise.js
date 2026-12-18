/* AKTIVFLISE (Idas valg 17/12 via Le Chef: »Forslag 3«): den lektion eller opgave, man står i, har ingen rød ramme. Flisen er hvid med husets tydelige skygge som de andre,
   cirklen har rød ring (#FC2404) med lille rød prik, teksten er #1A1A1A, og de andre lektioner i samme liste står i grå #686868.
   Måles i lektionens venstre spalte i hvert modul, i Forløbet med modulet åbent og med en opgave åben (opgavens flise er den, man står i). 390 og 1440. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, sider = [], akt = 0, andre = 0;
  var trin = "start", faerdig = false, sat = function (t) { trin = t; console.log("SELE AKTIVFLISE SET TRIN " + innerWidth + " " + t); };
  var T = function (ok, d) { n++; if (!ok && fejl.length < 16) fejl.push(d); };
  var rgb = function (c) { return String(c || "").replace(/\s/g, ""); }, ROD = "rgb(252,36,4)";
  var synlig = function (e) { var r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (var x = e; x && x !== document.body; x = x.parentElement) { var c = getComputedStyle(x); if (c.display === "none" || c.visibility === "hidden") return false; } return true; };
  var navn = function (e) { var t = e.querySelector(".lks-ln"); return (t ? "»" + t.textContent.trim().slice(0, 30) + "«" : e.className); };
  var maal = function (side) {
    var A = [].filter.call(document.querySelectorAll(".lks-fl.lks-lek.nu.lek-her, .lks-fl.lks-lek.lks-opg.opg-nu"), synlig);
    sider.push(side + ":" + A.length); T(A.length >= 1, side + ": ingen flise er markeret som den, man står i");
    A.forEach(function (e) { akt++; var c = getComputedStyle(e), sl = (c.boxShadow.match(/\d+px \d+px (\d+)px/g) || []).map(function (x) { return +x.split(" ")[2].replace("px", ""); }), maks = Math.max.apply(null, [0].concat(sl));
      T(!(parseFloat(c.outlineWidth) > 0 && c.outlineStyle !== "none" && rgb(c.outlineColor) === ROD), side + ": " + navn(e) + " har rød omrids");
      T(!(parseFloat(c.borderTopWidth) > 0 && rgb(c.borderTopColor) === ROD), side + ": " + navn(e) + " har rød kant (" + c.borderTopWidth + " " + c.borderTopColor + ")");
      T(rgb(c.backgroundColor) === "rgb(255,255,255)", side + ": " + navn(e) + " er ikke hvid (" + c.backgroundColor + ")");
      T(maks >= 20, side + ": " + navn(e) + " har ikke husets tydelige skygge (" + c.boxShadow.slice(0, 50) + ")");
      var ln = e.querySelector(".lks-ln"); if (ln) T(rgb(getComputedStyle(ln).color) === "rgb(26,26,26)", side + ": teksten i " + navn(e) + " er ikke #1A1A1A (" + getComputedStyle(ln).color + ")");
      var tom = e.querySelector(".lks-tom"); if (tom) { var tc = getComputedStyle(tom); T(rgb(tc.borderTopColor) === ROD && parseFloat(tc.borderTopWidth) >= 2, side + ": cirklen i " + navn(e) + " har ikke rød ring (" + tc.borderTopColor + ")"); T(/radial-gradient/.test(tc.backgroundImage) && /252,\s?36,\s?4/.test(tc.backgroundImage), side + ": cirklen i " + navn(e) + " har ingen rød prik"); }
      /* de andre lektioner i samme liste står i grå */
      var liste = e.closest(".lk4-liste, #forloebTidslinje, .ftl2, #lekVis");
      if (liste) [].filter.call(liste.querySelectorAll(".lks-fl.lks-lek:not(.lek-her):not(.opg-nu)"), synlig).forEach(function (o) { var l2 = o.querySelector(".lks-ln"); if (!l2) return; andre++; T(rgb(getComputedStyle(l2).color) === "rgb(104,104,104)", side + ": " + navn(o) + " står ikke i grå #686868 (" + getComputedStyle(l2).color + ")"); });
    });
  };
  try {
    setTimeout(function () { if (!faerdig) { fejl.push("prøven hang ved: " + trin); slut(); } }, 150000);
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true; window.__TUR_FL_NU = -1;
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; window.kursusGem = async function () { return true; }; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: true });
    try { SOM_KUNDE = ""; } catch (e) {} try { buildSideNav(CURRENT_DEF); } catch (e) {} try { buildBottomNav(CURRENT_DEF); } catch (e) {}
    (KURSUS_LEKTIONER || []).forEach(function (l) { l.video = l.video || "x"; });
    try { KURSUS_FRA_BASEN = true; } catch (e) {} try { FORLOEB_DELE = true; } catch (e) {} try { FORLOEB_MODULMENU = true; } catch (e) {}
    window.ygtAltAabent = function () { return true; }; window.kursusLaasAktiv = function () { return true; };
    if ((window.kursusModulerAktive() || []).length < 2) window.kursusModulerAktive = function () { return (KURSUS_MODULER || []).filter(function (m) { return m.lektioner && m.lektioner.length; }); };
    window.lekLaastAfForrige = function () { return false; }; window.lekLaastAfSkema = function () { return false; };
    try { OB_SKEMA = false; } catch (e) {} window.__SKEMA_INTRO_SET = true;
    var L = KURSUS_LEKTIONER || [];
    var mods = {}; L.forEach(function (x) { var nr = String(modulNrFor(x.id) || ""); if (nr && !mods[nr]) mods[nr] = x; });
    for (var mk in mods) { try { if (LEK_AABEN) lukLektion(); } catch (e) {} await V(200); try { visLektion(mods[mk].id); } catch (e) {} await V(900); maal("Modul " + mk + " · lektionen"); sat("Modul " + mk); }
    try { if (LEK_AABEN) lukLektion(); } catch (e) {} await V(300);
    sat("Forløbet");
    /* Forløbet med modulet åbent, med en lektion, man står i */
    try { showTab(12); var tl0 = document.getElementById("forloebTidslinje"); if (tl0) tl0.innerHTML = forloebTidslinjeHtml(); await V(1000); var hh = tl0 && tl0.querySelector(".ftl2-stor .ftl2-hoved"); if (hh && !tl0.querySelector(".ftl2-stor .lks-lek")) { hh.click(); await V(900); } } catch (e) {}
    if ([].some.call(document.querySelectorAll("#forloebTidslinje .lks-fl.lks-lek.nu.lek-her"), synlig)) maal("Forløbet");
    sat("opgaven");
    /* en opgave åben: opgavens flise er den, man står i */
    var lo = L.find(function (x) { return x.id === "2-4"; }) || L.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.length; });
    if (lo) { KURSUS_SET[lo.id] = true; try { OPG_EFTER_FAERDIG = false; } catch (e) {} }
    if (lo) { try { visLektion(lo.id); await V(800); lekOevFortsaet(lo.id); await V(1000); try { if (LEK_OEV && LEK_OEV.trin !== "spm") lekOevForbi(); } catch (e) {} await V(600); sat("opgaven åbnet"); if (LEK_OEV) LEK_OEV.trin = "spm"; try { renderLektionVis(); } catch (e) {} sat("opgaven tegnet"); await V(900); sat("opgaven ventet"); } catch (e) { fejl.push("opgaven kunne ikke åbnes: " + e.message); }
      if ([].some.call(document.querySelectorAll(".lks-fl.lks-lek.lks-opg.opg-nu"), synlig)) maal("opgaven"); else fejl.push("opgaven: ingen opgaveflise blev den, man står i (LEK_OEV " + JSON.stringify(window.LEK_OEV || null).slice(0, 80) + ", opgavefliser " + document.querySelectorAll(".lks-opg.lks-fl").length + ")"); }
    try { if (LEK_AABEN) lukLektion(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  slut();
  function slut() { if (faerdig) return; faerdig = true;
  T(akt >= 6, "prøven målte kun " + akt + " fliser, man står i — den måler ikke det, den skal");
  T(andre >= 12, "prøven målte kun " + andre + " andre lektioner — den måler ikke det, den skal");
  console.log("SELE AKTIVFLISE SET " + W + ": " + sider.join(" · ") + " · aktive " + akt + " · andre " + andre);
  console.log(fejl.length ? "SELE AKTIVFLISE FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE AKTIVFLISE OK " + W + " (" + n + " tjek)"); }
}, 2500);
