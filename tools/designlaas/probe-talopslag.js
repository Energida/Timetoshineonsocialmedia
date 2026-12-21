/* TALOPSLAG (Le Chef 20/12: »Lav en spærre, der tjekker, at igHentOpslag findes med ?igtest=1 og ikke kan ses uden«; Idas »Ja, gå i gang« 24/11 til Meta-videoen — Metas krav 9/11: likes, comments, saves og shares pr. opslag i appen).
   Kundens visning, intet hentes: igStatus og igFunk svarer fra hukommelsen.
   A · uden testlåsen: »Ugens tal fra Instagram« viser ingen knap »Hent tallene pr. opslag«, og listen under kalenderen er tom.
   B · med testlåsen: knappen står under »Hent tallene«; et tryk henter med kunOpslag og tegner én flise pr. opslag under kalenderen med Likes, Kommentarer, Gemte og Delinger, inden for skærmen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); }, B = innerWidth, ud = false;
  var slut = function () { if (ud) return; ud = true; console.log(fejl.length ? "SELE TALOPSLAG FEJL " + B + ": " + fejl.join(" | ") + " | " + fejl.length + " fund" : "SELE TALOPSLAG OK " + B + ": »Hent tallene pr. opslag« kun med ?igtest=1, fire tal pr. opslag under kalenderen (" + n + " tjek)"); };
  setTimeout(function () { T(false, "prøven blev ikke færdig på 40 sek."); slut(); }, 40000);
  try {
    for (var v = 0; v < 80 && typeof igBlokTegn !== "function"; v++) await V(150);
    ["turOverlay", "dagensKort", "appLoader"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    T(typeof igHentOpslag === "function", "igHentOpslag findes ikke");
    T(typeof igOpslagTegn === "function", "igOpslagTegn findes ikke");
    var kald = [];
    window.igStatus = async function () { return { forbundet: true, brugernavn: "ida_energida" }; };
    window.igFunk = async function (navn, krop) { kald.push([navn, krop]); return { opslagListe: [
      { dato: "2026-12-18", tekst: "Opslag et om energi\nanden linje", billede: "", link: "https://www.instagram.com/p/abc/", likes: 41, kommentarer: 7, gemte: 5, delinger: 3 },
      { dato: "2026-12-16", tekst: "Opslag to med en meget lang første linje, der skal kunne stå på en telefon uden at gå ud over kanten", billede: "", link: "https://www.instagram.com/p/def/", likes: 12, kommentarer: 0, gemte: 2, delinger: 1 } ] }; };
    var knap = function () { return document.querySelector("#igForbBlok .ig-pr-opslag"); };
    /* A */
    try { localStorage.removeItem("igTest"); } catch (e) {}
    try { startRateWizard(); } catch (e) { T(false, "A · »Ugens tal fra Instagram« kan ikke åbnes: " + e.message); } await V(900);
    T(!knap(), "A · »Hent tallene pr. opslag« ses uden ?igtest=1");
    T(!/Hent tallene pr\. opslag/.test(document.body.innerText), "A · teksten »Hent tallene pr. opslag« står på siden uden ?igtest=1");
    try { IG_OPSLAG = [{ dato: "2026-12-18", tekst: "SKJULT", likes: 1, kommentarer: 1, gemte: 1, delinger: 1 }]; igOpslagTegn(); } catch (e) {}
    T(!/SKJULT/.test(document.body.innerText), "A · opslagslisten tegnes uden ?igtest=1");
    try { closeRateWizard(); } catch (e) {} await V(300);
    /* B */
    try { localStorage.setItem("igTest", "1"); IG_OPSLAG = null; } catch (e) {}
    try { startRateWizard(); } catch (e) {} await V(900);
    var k = knap();
    T(!!k, "B · »Hent tallene pr. opslag« ses ikke med ?igtest=1");
    if (k) {
      var q = k.getBoundingClientRect(); T(q.width > 0 && q.left >= 0 && q.right <= innerWidth + 0.5, "B · knappen står ikke synligt inden for skærmen");
      try { showTab(8); } catch (e) {}
      k.click(); await V(1500);
      T(kald.some(function (c) { return c[0] === "instagram-maaling" && c[1] && c[1].kunOpslag === true; }), "B · knappen henter ikke med kunOpslag");
      var h = document.getElementById("igOpslagBlok");
      T(!!h, "B · listen under kalenderen (igOpslagBlok) findes ikke");
      var fl = h ? [].slice.call(h.querySelectorAll(".ig-op-fl")) : [];
      T(fl.length === 2, "B · " + fl.length + " fliser i stedet for 2");
      fl.forEach(function (f, i) {
        var t = f.innerText.replace(/\s+/g, " ");
        ["Likes", "Kommentarer", "Gemte", "Delinger"].forEach(function (nv) { T(t.indexOf(nv) > -1, "B · flise " + (i + 1) + " mangler »" + nv + "«"); });
        if (f.getClientRects().length) { var r = f.getBoundingClientRect(); T(r.left >= 0 && r.right <= innerWidth + 0.5, "B · flise " + (i + 1) + " går ud over skærmkanten (" + Math.round(r.left) + "–" + Math.round(r.right) + ")"); }
      });
      T(fl.length && /41/.test(fl[0].innerText), "B · tallet 41 likes ses ikke på første flise");
      fl.forEach(function (f, i) { [].forEach.call(f.querySelectorAll(".ig-op-et"), function (e) { T(getComputedStyle(e).textTransform !== "uppercase", "B · flise " + (i + 1) + ": etiketten »" + e.textContent + "« står med versaler (låsen INGEN VERSALER 11/12)"); }); });
    }
    try { localStorage.removeItem("igTest"); closeRateWizard(); } catch (e) {}
  } catch (e) { T(false, "prøven kastede " + e.message); }
  slut();
}, 2500);
