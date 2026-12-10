/* KOMMENTARERNE STÅR PÅ BRIEFEN (Ida 10/12: »hvorfor ser jeg ikke kommentarerne jeg skriver på briefen??! De skal jo også være synlige på briefen«).
   Spærre: en brief med to kommentarer åbnes i Skriv. Begge kommentarer skal kunne ses på siden (computer: højre side · telefon: under tippet), uden at arket åbnes. En ny kommentar sendt fra arket skal stå på siden bagefter. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = function () { return Promise.resolve(true); }; window.saveBrief = function () { return Promise.resolve(true); };
    if (typeof BRIEF_KOM_SKINNE !== "undefined") BRIEF_KOM_SKINNE = true;
    IDEER.push({ id: "kb1", titel: "Gaven til ham der har alt", soejle: "Produkt", type: "Reel", status: "Brief i gang", dato: "2026-12-10", brief: { format: "Reel", kommentarer: [{ af: "Ida", dato: new Date().toISOString(), tekst: "Husk at vise prisen i starten" }, { af: "René", dato: new Date().toISOString(), tekst: "Jeg optager den torsdag" }] } });
    openBriefSide("kb1"); await V(1800); try { briefMbVis("skriv"); } catch (e) {} await V(1500); try { soejleHjaelpTegn(); } catch (e) {} await V(300);
    var synTekst = function (t) { var ud = false; document.querySelectorAll("#screen7 *").forEach(function (e) { if (ud || e.children.length) return; if (String(e.textContent || "").trim() !== t) return; if (e.closest("#bsFlytMenu")) return; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && e.offsetParent !== null) ud = true; }); return ud; };
    n++; ["Husk at vise prisen i starten", "Jeg optager den torsdag"].forEach(function (t) { if (!synTekst(t)) fejl.push("kommentaren »" + t + "« kan ikke ses på briefens side"); });
    n++; try { briefKomArk(); await V(300); var f = document.getElementById("briefKomArkFelt"); f.value = "Ny kommentar fra prøven"; await briefKomArkSend(f); await V(400); bsFlytLuk(); await V(300); } catch (e) { fejl.push("arket: " + e.message); }
    if (!synTekst("Ny kommentar fra prøven")) fejl.push("en ny kommentar fra arket står ikke på siden bagefter");
    n++; var k = document.querySelector(".bkom-skinne"); if (k) { var cs = getComputedStyle(k); if (cs.backgroundColor !== "rgb(255, 255, 255)") fejl.push("flisen er ikke hvid (" + cs.backgroundColor + ")"); }
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE KOMBRIEF " + (fejl.length ? "FEJL" : "OK") + " " + W + ": " + (fejl.length ? fejl.join(" · ") : n + " tjek"));
})();
