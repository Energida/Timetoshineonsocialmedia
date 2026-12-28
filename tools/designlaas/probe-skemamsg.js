/* SKEMAMSG (uafhængig 1:1 af B6 22/12, REN FEJL efter Idas regel 6): spørgeskemaets popupudgave (#skemaBack: »Find dit udgangspunkt«, »Hvad har du fået ud af forløbet?«,
   når skemaet ikke ligger i lektionen) skrev stadig den grå linje »Svar for at komme videre« under »Næste«. Låsen 17/12 (»NÆSTE« I SPØRGESKEMAET ER SLUKKET OG HVID): ingen grå hjælpelinje.
   Som YOU GOT THIS-kunde: openSkema("inden_start") som popup, første spørgsmål uden svar → »Næste« slukket og ingen synlig tekst under. En rød fejl (»Der mangler ét svar«)
   skal stadig kunne ses og være rød, så prøven ikke kan bestå ved, at linjen skjules helt. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {}; try { sb.auth.updateUser = async function () { return {}; }; } catch (e) {}
    try { OB_SKEMA = false; } catch (e) {} window.__SKEMA_INTRO_SET = true;
    try { window.__SKEMA_INTRO_SET = true; SKEMA_ANSWERS = {}; openSkema("inden_start"); await V(1200); } catch (e) { fejl.push("popuppen: " + e.message); }
    var pb = document.getElementById("skemaBack"), pnk = pb && pb.querySelector("#swNaeste"), pm = pb && pb.querySelector("#swMsg");
    T(!!(pb && pb.getClientRects().length && pnk && pm), "spørgeskemaet i popuppen kom ikke frem");
    if (pnk && pm) {
      try { SKEMA_ANSWERS["q" + (SKEMA_I + 1)] = undefined; delete pm.dataset.fejl; skemaWizNaesteLaas(); } catch (e) {} await V(200);
      T(pnk.disabled, "popuppen: »Næste« er ikke slukket, før der er svaret");
      var ps = pm.getClientRects().length && getComputedStyle(pm).display !== "none" && getComputedStyle(pm).visibility !== "hidden" && pm.textContent.trim();
      T(!ps, "popuppen: der står en grå hjælpelinje under »Næste«: »" + pm.textContent.trim() + "«");
      pm.dataset.fejl = "1"; pm.textContent = "Der mangler ét svar"; pm.style.color = "var(--red)"; await V(100);
      var pc = getComputedStyle(pm), pr = (pc.color.match(/\d+/g) || []).map(Number);
      T(pm.getClientRects().length && pc.display !== "none" && pc.visibility !== "hidden" && pr[0] > 200 && pr[1] < 90, "popuppen: den røde fejl »Der mangler ét svar« ses ikke eller er ikke rød (" + pc.display + " " + pc.color + ")");
      delete pm.dataset.fejl; pm.textContent = ""; pm.style.color = "";
    }
    try { skemaWizLuk(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log(fejl.length ? "SELE SKEMAMSG FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE SKEMAMSG OK " + W + " (" + n + " tjek)");
}, 2500);
