/* BEGIVTITEL (REN FEJL, Chef 28/12 · kunderejsen ny-kunde-2812): Forsidens plus → »Tilføj begivenhed« → Gem uden titel gav ingen besked (samme stille Gem som AFTALETITEL).
   Nu siger arket »Giv begivenheden et navn.« (samme form som aftalens og idéens), bliver stående, og intet gemmes. Med titel og uden dag: stadig »Vælg en dag.«.
   Basen stubbes (intet skrives); alt sættes tilbage. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, gl = {};
  var T = function (ok, d) { n++; if (!ok) fejl.push(W + ": " + d); };
  var slor = function () { return document.getElementById("arkSlor"); };
  var kvit = function () { var k = document.getElementById("arkKvit"); return k ? (k.textContent || "").trim() : ""; };
  var gemKnap = function () { var s = slor(); return s && s.querySelector("button[onclick*='arkSend()']"); };
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    var ind = 0; gl.from = sb.from;
    sb.from = function (t) {   /* alle tabeller stubbes: intet skrives, hver insert/upsert tælles */
      var p = new Proxy({}, { get: function (_, nn) { if (nn === "then") return function (a, b) { return Promise.resolve({ data: [], error: null }).then(a, b); };
        return function () { if (nn === "insert" || nn === "upsert") ind++; return p; }; } }); return p; };
    try { showTab(3); } catch (e) {} await V(600);
    plusArkVaelg("begivenhed");
    for (var w = 0; w < 30 && !gemKnap(); w++) await V(100);
    T(!!gemKnap(), "»Tilføj begivenhed« åbnede ikke arket med Gem — prøven måler ikke det, den skal");
    T(ARK && ARK.valgt === "begivenhed", "arket er ikke begivenhedens (valgt »" + (ARK && ARK.valgt) + "«) — prøven måler ikke det, den skal");
    var f = document.getElementById("arkTekst"); if (f) { f.value = ""; f.dispatchEvent(new Event("input", { bubbles: true })); }
    var tf = document.getElementById("arkTitel"); if (tf) tf.value = "";
    var d = document.getElementById("hjTfDato"); if (d) d.value = "";
    if (gemKnap()) gemKnap().click(); await V(700);
    T(kvit() === "Giv begivenheden et navn.", "Gem uden titel siger »" + kvit() + "« — skal sige »Giv begivenheden et navn.«");
    T(!!gemKnap(), "Gem uden titel lukkede arket");
    T(ind === 0, "Gem uden titel gemte alligevel (" + ind + ")");
    /* med titel, uden dag: dagens besked som før */
    f = document.getElementById("arkTekst"); if (f) { f.value = "Messe i Bella Center"; f.dispatchEvent(new Event("input", { bubbles: true })); }
    d = document.getElementById("hjTfDato"); if (d) d.value = "";
    if (gemKnap()) gemKnap().click(); await V(900);
    T(kvit() === "Vælg en dag.", "med titel og uden dag siger arket »" + kvit() + "« — skal stadig sige »Vælg en dag.«");
    T(ind === 0, "uden dag blev begivenheden gemt (" + ind + ")");
    try { arkLuk(true); } catch (e) {} await V(300);
    /* idéens besked er uændret */
    try { arkAabn({ titel: "Ny idé", valgt: "ide", send: "Gem", chips: [], gem: function () { return "x"; } }); } catch (e) {}
    await V(400); f = document.getElementById("arkTekst"); if (f) f.value = "";
    if (gemKnap()) gemKnap().click(); await V(500);
    T(kvit() === "Giv idéen et navn.", "idéens ark uden navn siger »" + kvit() + "« — skal stadig sige »Giv idéen et navn.«");
    try { arkLuk(true); } catch (e) {}
  } catch (e) { fejl.push(W + ": prøven fejlede: " + e.message); }
  finally { try { if (gl.from) sb.from = gl.from; } catch (e) {} }
  console.log("SELE BEGIVTITEL " + (fejl.length ? "FEJL " + W + ": " + fejl.slice(0, 5).join(" ## ") : "OK " + n + " " + W + ": Gem uden titel siger »Giv begivenheden et navn.«, arket bliver, intet gemmes; uden dag stadig »Vælg en dag.«"));
}, 2500);
