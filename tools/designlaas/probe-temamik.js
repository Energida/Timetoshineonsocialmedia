/* TEMAMIK (REN FEJL efter låsen 20/11 »mikrofonen fjernes aldrig fra fritekstfelter«; Hurtigsporets 1:1 23/12 og Le Chef 24/12): feltet »Tilføj idé til tema …« på Tema-fanen har husets grå mikrofon.
   Som kunde på 390 og 1440, talen stubbet (intet optages, intet gemmes):
   A · mikrofonen står i feltet og er synlig · B · den starter talen i netop dette felt (taleToggle('maalsIdeFelt')) · C · den rører hverken send-knappen eller teksten (feltets højre luft rækker forbi mikrofonen)
   D · trykfeltet er mindst 44×44: hvert punkt i en 42×42-firkant om midten rammer mikrofonen · E · et tryk starter talen i det synlige felt.
   Faldt på live 3981 (ingen mikrofon), består med TEMAMIK-rettelsen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var glSR = window.webkitSpeechRecognition, glSR2 = window.SpeechRecognition, start = [];
  try {
    for (var v = 0; v < 100 && !(typeof tilpasAaben === "function" && document.body.classList.contains("app-klar")); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var Fake = function () { this.start = function () { var f = document.getElementById(TALE_FELT); start.push({ id: TALE_FELT, vis: !!(f && f.getClientRects().length) }); }; this.stop = function () { try { if (this.onend) this.onend(); } catch (e) {} }; };
    window.webkitSpeechRecognition = Fake; window.SpeechRecognition = Fake;
    tilpasAaben("tema");
    var felt = null; for (var w = 0; w < 60; w++) { await V(150); felt = document.getElementById("maalsIdeFelt"); if (felt && felt.getClientRects().length) break; }
    await V(600); felt = document.getElementById("maalsIdeFelt");
    if (felt) { felt.scrollIntoView({ block: "center" }); await V(400); }   /* Hurtigsporets 1:1 24/12: på 390 står feltet ved bundmenuen, når fanen åbner, og bundmenuen dækkede trykfeltets nederste del — mål feltet, som kunden ser det, når hun trykker i det */
    T(!!felt && felt.getClientRects().length > 0, "feltet »Tilføj idé til tema …« findes ikke på Tema-fanen");
    if (felt) {
      var mik = document.getElementById("taleKnap_maalsIdeFelt"), boks = felt.closest(".sendfelt");
      T(!!mik && mik.getClientRects().length > 0 && boks && boks.contains(mik), "A: ingen synlig mikrofon i feltet »Tilføj idé til tema …«");
      if (mik && mik.getClientRects().length) {
        T(/taleToggle\(\s*'maalsIdeFelt'\s*\)/.test(mik.getAttribute("onclick") || ""), "B: mikrofonen starter ikke talen i dette felt (" + (mik.getAttribute("onclick") || "ingen handler") + ")");
        var m = mik.getBoundingClientRect(), f = felt.getBoundingClientRect(), s = boks.querySelector(".sendfelt-knap"), sb = s && s.getClientRects().length && s.getBoundingClientRect().width > 0 ? s.getBoundingClientRect() : null;   /* send-knappen er skjult på computeren (Enter sender) */
        T(!sb || m.right <= sb.left - 2, "C: mikrofonen rører send-knappen (" + Math.round(m.right) + " · " + (sb ? Math.round(sb.left) : "-") + ")");
        var pr = parseFloat(getComputedStyle(felt).paddingRight); T(f.right - pr <= m.left, "C: teksten kan løbe ind under mikrofonen (højre luft " + Math.round(pr) + " px)");
        T(m.top >= f.top && m.bottom <= f.bottom, "C: mikrofonen står ikke inden for feltet");
        var cx = m.left + m.width / 2, cy = m.top + m.height / 2, mis = 0;
        [[-21, -21], [21, -21], [-21, 21], [21, 21], [0, -21], [0, 21], [-21, 0], [21, 0]].forEach(function (d) { var e = document.elementFromPoint(cx + d[0], cy + d[1]); if (!(e && (e === mik || mik.contains(e)))) mis++; });
        T(mis === 0, "D: trykfeltet er under 44×44 (" + mis + " af 8 punkter rammer ikke mikrofonen)");
        felt.focus(); mik.click(); await V(300);
        T(start.length > 0 && start[0].id === "maalsIdeFelt" && start[0].vis, "E: et tryk starter ikke talen i feltet (" + JSON.stringify(start) + ")");
        try { if (TALE_REC) TALE_REC.stop(); } catch (e) {} try { TALE_REC = null; } catch (e) {}
      }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  window.webkitSpeechRecognition = glSR; window.SpeechRecognition = glSR2;
  fejl.forEach(function (t) { console.log("SELE TEMAMIK FEJL " + W + ": " + t); });
  console.log("SELE TEMAMIK " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + W + " (" + n + " tjek)");
})();
