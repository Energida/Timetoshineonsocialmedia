/* ALTID BARE »FORSLAG« (Ida 10/12: »forslag fra Ida skal fjernes - det skal bare altid være forslag«).
   Spærre: et opslag, der venter på godkendelse, vises i kalenderen og på Forsiden; ingen synlig tekst må indeholde »Forslag fra«, og »Forslag« skal stå. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = function () { return Promise.resolve(true); };
    var d = new Date(); var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    IDEER.push({ id: "fo1", titel: "Jeg går aldrig i kjole om vinteren", soejle: "Menneskene bag", type: "Reel", status: "Klar til godkendelse", dato: iso, brief: { format: "Reel", godk: { fra: "Ida", til: "Alle", sendt: new Date().toISOString() } } });
    n++; var direkte = ""; try { direkte = huForslagEt(IDEER[IDEER.length - 1]); } catch (e) { direkte = "fejl: " + e.message; } if (direkte !== "Forslag") fejl.push("teksten er »" + direkte + "«, ikke »Forslag«");
    var tael = function (hvor) { n++; var hit = []; document.querySelectorAll("body *").forEach(function (e) { if (e.children.length) return; var t = String(e.textContent || ""); if (/Forslag fra/.test(t) && e.getClientRects().length) hit.push(t.trim().slice(0, 40)); }); if (hit.length) fejl.push(hvor + ": »" + hit[0] + "«"); };
    try { showTab(3); } catch (e) {} await V(1500); tael("Forsiden");
    try { showTab(8); } catch (e) {} await V(1800); tael("kalenderen");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE FORSLAGORD " + (fejl.length ? "FEJL" : "OK") + " " + W + ": " + (fejl.length ? fejl.join(" · ") : n + " tjek"));
})();
