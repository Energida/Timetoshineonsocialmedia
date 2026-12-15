/* BRIEFENS HAK (Le Chef 15/12: HAK 1440 på GitHub — »Kalenderen → briefen med cover igen« frøs 451 ms og »Brief → browserens Tilbage igen« 360 ms).
   MÅLT med CPU'en sat 8 gange ned: visningen (skHoldSlip) tog 160–330 ms i ÉN opgave — pladsholderne, båndet (tegnet en gang til), heroen, ensretteren og luftvagten, mens siden blev vist.
   Nu forberedes den nye side i en opgave for sig, mens den stadig er skjult, og vises i en senere opgave.
   Prøven (strukturel, uafhængig af maskinens fart) på Kalenderen → brief, briefens Tilbage og Kalenderen → Idébanken:
   forberedelsen kører før visningen og i en tidligere opgave; siden er skjult igen efter forberedelsen; er siden uændret siden, kører visningen hverken ensretteren, heroen, båndet, luftvagten eller pladsholderne;
   og efter visningen er siden færdig — en ny ensretning ændrer ingen klasser, heroen beholder sin størrelse, og båndet beholder sit navn. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var org = {}, fase = "", log = [], glUpd = null;
  var pak = function (nv, f) { var o = window[nv]; if (typeof o !== "function") return; org[nv] = o; window[nv] = function () { return f(o, this, arguments); }; };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    /* et opslag med brief i dag, som Kalenderen kan åbne (intet gemmes: ideUpdate svarer ja uden at skrive) */
    glUpd = window.ideUpdate; window.ideUpdate = function () { return Promise.resolve(true); };
    IDEER.push({ id: "bh1", titel: "Sådan pakker vi en ordre", soejle: "Menneskene bag", type: "Reel", status: "Brief i gang", dato: new Date().toLocaleDateString("sv-SE"), brief: { format: "Reel", platform: ["Instagram"], beskrivelse: "Vi viser, hvordan en ordre bliver pakket." } });
    showTab(8); await V(2500);
    tjek(!SK_HOLD, "holdet slap ikke efter skiftet til Kalenderen");
    ["ensTegn", "heroPas", "markbaandTegn", "luftVagt", "phPlads"].forEach(function (nv) { pak(nv, function (o, d, a) { if (fase === "vis") log.push({ t: "tung", nv: nv }); return o.apply(d, a); }); });
    pak("skHoldForbered", function (o, d, a) { var h = a[0]; var gl = fase; fase = "forb"; try { return o.apply(d, a); } finally { fase = gl; var opg = { ny: 0 }; log.push({ t: "forb", opg: opg }); setTimeout(function () { opg.ny = 1; opg.skjult = !!(h && h.ny && SK_HOLD === h && getComputedStyle(h.ny).visibility === "hidden" && h.ny.hasAttribute("data-bs-hold")); opg.holdt = SK_HOLD === h; }, 0); } });
    pak("skHoldSlip", function (o, d, a) { var h = SK_HOLD; var fri = !!(h && h.klar && !h.rort); var gl = fase; var r;
      try { fase = "slip?"; r = o.apply(d, a); } finally { fase = gl; }
      return r; });
    /* visningen = det kald af skHoldSlip, hvor holdet slipper: fasen sættes inde i kaldet, når SK_HOLD bliver null (markNav kører lige efter) */
    pak("skToe", function (o, d, a) { if (fase === "slip?") { fase = "vis"; var h = window.__BH_H; log.push({ t: "vis", fri: !!(h && h.klar && !h.rort) }); } return o.apply(d, a); });
    var holdSe = function () { if (SK_HOLD) window.__BH_H = SK_HOLD; }; var hs = setInterval(holdSe, 5);
    async function scene(navn, f, skaerm) {
      log = []; window.__BH_H = null; f(); holdSe();
      tjek(!!SK_HOLD, navn + ": intet hold — prøven måler ikke det, den skal");
      for (var i = 0; i < 50 && SK_HOLD; i++) await V(100);
      tjek(!SK_HOLD, navn + ": holdet slap ikke inden 5 sek.");
      var fb = log.filter(function (x) { return x.t === "forb"; }), vi = log.filter(function (x) { return x.t === "vis"; }), ti = log.filter(function (x) { return x.t === "tung"; });
      tjek(fb.length >= 1, navn + ": siden blev ikke forberedt, før den blev vist (skHoldForbered kørte ikke)");
      tjek(vi.length === 1, navn + ": siden blev vist " + vi.length + " gange");
      var iv = log.findIndex(function (x) { return x.t === "vis"; }), sf = fb[fb.length - 1];
      if (sf && iv > -1) {
        tjek(log.indexOf(sf) < iv, navn + ": forberedelsen kørte efter visningen");
        tjek(sf.opg.ny === 1, navn + ": forberedelse og visning kørte i SAMME opgave (intet billede imellem)");
        if (sf.opg.holdt) tjek(sf.opg.skjult, navn + ": siden var ikke skjult igen efter forberedelsen (den nye side kunne ses før tid)");
      }
      if (vi.length && vi[0].fri) tjek(!ti.length, navn + ": visningen kørte " + ti.map(function (x) { return x.nv; }).join(", ") + ", selv om siden var forberedt og uændret");
      /* siden er færdig, når den vises */
      var sk = document.getElementById("screen" + skaerm);
      tjek(sk && sk.classList.contains("active") && !sk.hasAttribute("data-bs-hold"), navn + ": siden står ikke fremme");
      if (sk) {
        var aend = 0, mo = new MutationObserver(function (m) { aend += m.length; }); mo.observe(sk, { attributes: true, attributeFilter: ["class"], subtree: true });
        try { org.ensTegn(); } catch (e) {} mo.takeRecords().forEach(function () { aend++; }); mo.disconnect();
        tjek(!aend, navn + ": en ny ensretning efter visningen ændrede " + aend + " klasser (siden var ikke færdig, da den blev vist)");
        var hero = [].slice.call(sk.querySelectorAll(".bs-hero,.ch-titel,.ov-h1,.ws-welcome h2,.bs-doer-n")).filter(function (h) { return h.offsetParent; }), fs = hero.map(function (h) { return getComputedStyle(h).fontSize; });
        try { org.heroPas(); } catch (e) {}
        hero.forEach(function (h, i) { tjek(getComputedStyle(h).fontSize === fs[i], navn + ": heroen »" + (h.textContent || "").trim().slice(0, 30) + "« skiftede størrelse efter visningen (" + fs[i] + " → " + getComputedStyle(h).fontSize + ")"); });
        var bd = [].find.call(sk.children, function (e) { return e.classList && e.classList.contains("mb-baand"); }), nv0 = bd ? (bd.querySelector(".mb-navn") || {}).textContent : null;
        if (bd) { try { org.markbaandTegn(current); } catch (e) {} tjek(((bd.querySelector(".mb-navn") || {}).textContent) === nv0, navn + ": båndets navn skiftede efter visningen (»" + String(nv0).slice(0, 30) + "«)"); }
      }
      await V(800);
    }
    var kort = [].filter.call(document.querySelectorAll("#screen8 [onclick*='openBrief']"), function (e) { return e.getClientRects().length; })[0];
    tjek(!!kort, "Kalenderen har intet opslag at åbne");
    if (kort) {
      await scene("Kalenderen → brief", function () { kort.click(); }, 7);
      await scene("Brief → Kalenderen (menuen)", function () { showTab(8); }, 8);   /* briefens Tilbage gemmer først, og selens tomme base svarer ikke ja — menuen går samme vej gennem holdet */
    }
    await scene("Kalenderen → Idébanken", function () { showTab(2); }, 2);
    clearInterval(hs);
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  Object.keys(org).forEach(function (k) { window[k] = org[k]; }); try { if (glUpd) window.ideUpdate = glUpd; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE BRIEFHAK FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFHAK FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE BRIEFHAK OK " + innerWidth + ": " + n + " tjek (siden forberedes skjult i en opgave for sig og vises færdig i en senere)");
}, 3000);
