/* MIKROFONEN PÅ IPHONENS HJEMMESKÆRM (Ida 12/12 kl. 11.23 fra telefonen, Tøm hovedet: »så skriver den ingenting nu og så kommer den med den der tekst ovenover …
   den der tekst skal ikke komme op og jeg synes også de er irriterende at man skal nærmest hver gang … give den tilladelse«).
   Fundet: appen på hjemmeskærmen får ingen talegenkendelse fra iOS (WebKit 225298: »not available in … web apps added to Home Screen«). Appen startede den alligevel:
   iOS spurgte om tilladelse, mikrofonen blev rød, der kom intet, og efter 6 sekunder kom den grå linje »Tryk i feltet, og tryk så på mikrofonen på tastaturet.«
   Prøven efterligner en iPhone (A: på hjemmeskærmen, B: i Safari, hvor talegenkendelsen intet leverer eller siger nej) og trykker på mikrofonen i felterne:
   A1 talegenkendelsen startes aldrig på hjemmeskærmen (ingen tilladelse at spørge om), A2 feltet får fokus med det samme (tastaturet og dets mikrofon),
   A+B ingen grå linje (»Tryk i feltet …« / »Tryk på mikrofonen på tastaturet …«) — hverken straks eller efter 7 sekunder. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var fejl = [], n = 0, felter = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
  ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
  try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
  var STARTS = 0, REC = null, SVAR = "intet";
  function FalskTale() { REC = this; var s = this; this.start = function () { STARTS++; if (SVAR === "nej") setTimeout(function () { if (s.onerror) s.onerror({ error: "service-not-allowed" }); }, 50); }; this.stop = function () { setTimeout(function () { if (s.onend) s.onend(); }, 0); }; this.abort = this.stop; }
  window.SpeechRecognition = FalskTale; window.webkitSpeechRecognition = FalskTale;
  try { navigator.mediaDevices.getUserMedia = function () { return Promise.reject(new Error("prøve")); }; } catch (e) {}
  var HJEM = true;
  try { Object.defineProperty(navigator, "userAgent", { get: function () { return "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"; }, configurable: true }); } catch (e) {}
  try { Object.defineProperty(navigator, "standalone", { get: function () { return HJEM; }, configurable: true }); } catch (e) {}
  var linje = function () { var t = document.body.innerText || ""; return /Tryk i feltet, og tryk så på mikrofonen|Tryk på mikrofonen på tastaturet/.test(t) || [].some.call(document.querySelectorAll(".tale-tast-hint"), function (x) { return x.getClientRects().length; }); };
  var ryd = async function () { try { if (TALE_REC) TALE_REC.stop(); } catch (e) {} await V(30); try { TALE_REC = null; } catch (e) {} window.__TALE_TAST = ""; [].forEach.call(document.querySelectorAll(".tale-tast-hint"), function (x) { x.remove(); }); };
  var prov = async function (sted, feltId) {
    var f = document.getElementById(feltId), k = document.getElementById("taleKnap_" + feltId); if (!f || !k) return;
    felter.push(sted);
    /* A · hjemmeskærmen */
    HJEM = true; SVAR = "intet"; STARTS = 0; await ryd(); try { f.blur(); } catch (e) {}
    k.click(); await V(80);
    f = document.getElementById(feltId) || f;
    tjek(STARTS === 0, sted + " (hjemmeskærmen): talegenkendelsen blev startet " + STARTS + " gang(e) — iOS spørger om tilladelse og leverer intet");
    tjek(document.activeElement === f, sted + " (hjemmeskærmen): feltet fik ikke fokus ved trykket (tastaturets mikrofon kommer ikke frem)");
    tjek(!linje(), sted + " (hjemmeskærmen): den grå linje står der straks efter trykket");
    await V(7000); tjek(!linje(), sted + " (hjemmeskærmen): den grå linje står der efter 7 sekunder");
    /* B · Safari: talegenkendelsen leverer intet i 6 sekunder */
    HJEM = false; SVAR = "intet"; await ryd(); k = document.getElementById("taleKnap_" + feltId) || k;
    k.click(); await V(7000);
    tjek(!linje(), sted + " (Safari, intet på 6 sekunder): den grå linje kom frem");
    /* B · Safari: iOS siger nej */
    SVAR = "nej"; await ryd(); k = document.getElementById("taleKnap_" + feltId) || k;
    k.click(); await V(600);
    tjek(!linje(), sted + " (Safari, iOS siger nej): den grå linje kom frem");
    await ryd(); HJEM = true; SVAR = "intet";
  };
  var aabn = async function (navn, fn, feltId) { try { try { arkLuk(true); } catch (e) {} await fn(); await V(700); } catch (e) { return; } await prov(navn, feltId); };
  try {
    var admin = document.body.classList.contains("dash-mode");
    if (admin) {
      await aabn("Tøm hovedet", function () { return bf3ToemArk("", "toem"); }, "arkTekst");
      await aabn("To-do", function () { return hjemTilfoejArk("todo"); }, "arkTekst");
    } else {
      await aabn("Ny idé", function () { return kundeArkAabn("ide"); }, "arkTekst");
      await aabn("Idébanken", function () { return ibnArkAabn(); }, "ibnTekstA");
    }
    try { arkLuk(true); } catch (e) {}
    tjek(felter.length >= 2, "kun " + felter.length + " felter med mikrofon blev prøvet (" + felter.join(", ") + ")");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE HJEMMIK FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HJEMMIK FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE HJEMMIK OK " + innerWidth + ": iPhone-mikrofonen uden tilladelse på hjemmeskærmen og uden grå linje i " + felter.length + " felter (" + felter.join(" · ") + ") — " + n + " tjek");
})();
