/* HENTERFLUEBEN (Le Chef 24/12: »kvitteringer, der ender på »…«, uden flueben; fluebenet først ved »gemt«/»hentet«/»er klar««): husKvit med en tekst, der ender på »…« eller »...«, viser intet flueben;
   »Videoen er gemt«, »Billedet er hentet.« og »Videoen er klar« viser fluebenet som før. Kontakten HENTERFLUEBEN_TIL er tændt 24/12 efter Idas klik; prøven måler uden ?henterflueben=1. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, b) { n++; if (!ok) fejl.push(b); return ok; };
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var flueben = function (t) { window.__KVIT_HANDLING = null; var k = document.getElementById("husKvit"); if (k) { k.__varigTil = 0; k.classList.remove("on"); } husKvit(t); k = document.getElementById("husKvit"); return !!(k && k.querySelector("svg")); };
    ["Henter videoen …", "Henter billedet …", "Henter filerne...", "Henter videoen … "].forEach(function (t) { T(!flueben(t), "»" + t + "« står med flueben, før noget er sket"); });
    ["Videoen er gemt", "Billedet er hentet.", "Videoen er klar", "Gemt"].forEach(function (t) { T(flueben(t), "»" + t + "« mistede fluebenet"); });
    var k = document.getElementById("husKvit"); if (k) { clearTimeout(k.__t); k.classList.remove("on"); }
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE HENTERFLUEBEN " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE HENTERFLUEBEN FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": »Henter …« uden flueben, »gemt«/»hentet«/»er klar« med"));
})();
