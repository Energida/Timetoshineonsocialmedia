/* v____ · INGEN VERSALER PÅ BACKSTAGES HJEM (låst 11/12: »alle steder hvor vi bruger versaler nu bliver ændret til poppins som på b2b dashbordet« · Ida 12/12 med billede fra telefonen:
   »KØB I DAG«, »KØBENE I DAG«, »YOU GOT THIS LIGE NU · 25 KUNDER« og »LØR. 12. DECEMBER · UGE 50«). Prøven tegner Hjem og måler hver synlig tekst i Backstage (bånd, dato, afdelinger, tabel):
   ingen text-transform:uppercase, ingen spatiering over 0,3 px og ingen tekst skrevet i store bogstaver (forkortelser på højst 3 bogstaver, fx CRM, er tilladt). Køres af koer.sh på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  try {
    try { visDashSide("overblik"); } catch (e) {} await V(600);
    window.dtHent = async function () {}; try { await dashForsideTegn(); } catch (e) {}
    DT.kunder = [{ k: "PRVA", firma: "Prøve Blomster", navn: "Line Holm", status: "spor", aabne: 20, setAabne: 16 }, { k: "PRVB", firma: "Prøve Smykker", navn: "Anne Keilberg", status: "staa", aabne: 20, setAabne: 4 }]; DT.hentet = Date.now();   /* med kunder i tabellen, så kolonnenavnene også måles (fundet 12/12: »KUNDE · STATUS · KØBT« på telefonen) */
    try { await dashForsideTegn(); } catch (e) {} await V(1800);
    try { var dk = document.getElementById("dagensKort"); if (dk) dk.remove(); } catch (e) {}
    var rod = document.getElementById("dashboard") || document.body;
    [].forEach.call(rod.querySelectorAll("*"), function (e) {
      if (!e.getClientRects().length) return;
      var tx = [].map.call(e.childNodes, function (x) { return x.nodeType === 3 ? x.textContent : ""; }).join("").trim(); if (!tx || !/[A-Za-zÆØÅæøå]{2,}/.test(tx)) return; n++;
      var c = getComputedStyle(e), hvad = "";
      if (c.textTransform === "uppercase") hvad = "står i versaler"; else if (parseFloat(c.letterSpacing) > 0.3) hvad = "har spatiering " + c.letterSpacing; else if (/[A-ZÆØÅ]{4,}/.test(tx) && tx === tx.toUpperCase()) hvad = "er skrevet med store bogstaver";
      if (hvad && fejl.length < 12) fejl.push("»" + tx.slice(0, 32) + "« (" + String(e.className).slice(0, 24) + ") " + hvad);
    });
    if (n < 20) fejl.push("kun " + n + " tekster fundet — prøven måler ikke Hjem");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  fejl.forEach(function (f) { console.log("SELE VERSALHJEM FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE VERSALHJEM FEJLET " + fejl.length + " " + innerWidth : "SELE VERSALHJEM OK " + innerWidth + ": " + n + " tekster i Backstage på Hjem uden versaler og spatiering");
}, 2500);
