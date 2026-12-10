/* LYD ER UDE AF FAKTAKASSEN (Ida 10/12: »Fjern også lyd fra faktakassen«). Spærre: en Reel-brief åbnes i Skriv og på oversigten; ingen række i faktakassen må hedde »Lyd«. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = function () { return Promise.resolve(true); }; window.saveBrief = function () { return Promise.resolve(true); };
    IDEER.push({ id: "fl1", titel: "Gaven til ham der har alt", soejle: "Produkt", type: "Reel", status: "Brief i gang", dato: "2026-12-10", brief: { format: "Reel", lyd: ["Musik"] } });
    openBriefSide("fl1"); await V(1800);
    var tael = function (hvor) { n++; var r = [].filter.call(document.querySelectorAll(".fb-rk .fb-n"), function (e) { return String(e.textContent || "").trim() === "Lyd"; }); if (r.length) fejl.push("»Lyd« står i faktakassen (" + hvor + ")"); };
    tael("oversigten"); try { briefMbVis("skriv"); } catch (e) {} await V(1500); tael("Skriv");
    n++; if (!document.querySelector(".fb-rk")) fejl.push("faktakassen blev ikke fundet");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE FAKTALYD " + (fejl.length ? "FEJL" : "OK") + " " + W + ": " + (fejl.length ? fejl.join(" · ") : n + " tjek"));
})();
