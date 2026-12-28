/* SWNAVN (Hurtigsporet 22/12 ved billedet af spørgeskema-popuppen, REN FEJL efter Idas regel 6): popuppens overskrift #swNavn (»Find dit udgangspunkt«,
   »Hvad har du fået ud af forløbet?«) stod i 10 px versaler med spatiering. Låsen 11/12 INGEN VERSALER (»alle steder hvor vi bruger versaler nu bliver ændret til poppins«).
   Som YOU GOT THIS-kunde: openSkema("inden_start") som popup → overskriften er Poppins uden versaler og uden spatiering, mindst 14 px, og INTET synligt i popuppen
   står med text-transform uppercase. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    try { OB_SKEMA = false; } catch (e) {} window.__SKEMA_INTRO_SET = true;
    try { window.__SKEMA_INTRO_SET = true; SKEMA_ANSWERS = {}; openSkema("inden_start"); await V(1200); } catch (e) { fejl.push("popuppen: " + e.message); }
    var pb = document.getElementById("skemaBack"), h = pb && pb.querySelector("#swNavn");
    T(!!(pb && pb.getClientRects().length && h && h.textContent.trim()), "spørgeskemaet i popuppen kom ikke frem med en overskrift");
    if (h) {
      var c = getComputedStyle(h);
      T(c.textTransform === "none", "overskriften »" + h.textContent.trim() + "« står med text-transform " + c.textTransform);
      T(parseFloat(c.letterSpacing || 0) <= 0.5 || c.letterSpacing === "normal", "overskriften har spatiering " + c.letterSpacing);
      T(/poppins/i.test(c.fontFamily), "overskriften er ikke Poppins (" + c.fontFamily + ")");
      T(parseFloat(c.fontSize) >= 14, "overskriften er " + c.fontSize + " (under 14 px)");
    }
    var vers = [].filter.call(pb ? pb.querySelectorAll("*") : [], function (e) {
      if (!e.getClientRects().length) return false; var s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || s.textTransform !== "uppercase") return false;
      return [].some.call(e.childNodes, function (k) { return k.nodeType === 3 && /[a-zæøå]/i.test(k.textContent); });
    }).map(function (e) { return (e.id || e.className || e.tagName) + " »" + e.textContent.trim().slice(0, 30) + "«"; });
    T(!vers.length, "tekst i versaler i popuppen: " + vers.join(" · "));
    try { skemaWizLuk(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log(fejl.length ? "SELE SWNAVN FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE SWNAVN OK " + W + " (" + n + " tjek)");
}, 2500);
