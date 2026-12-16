/* POPSLOR (Ida 15/12 via Le Chef: »kan man gøre sådan at baggrunden bliver lidt mørkere når der kommer en pop up? så den står tydeligere frem?«).
   Kontakten POP_SLOER skal stå tændt. På 390 og 1440, hos kunden (vis=kunde) og i Backstage/Studio (vis=dash):
   - RIGTIGE POPUPS: prøven åbner de popups, der findes i visningen (lektionens popup, feedback, opgaven, »Ønsker til appen«, låsearket, adgangskoden, »Føj til fælles forslag« …) og finder
     laget bag hver af dem med sin EGEN regel (fast lag over hele skærmen, ikke en side, med et kort): laget skal bære den fælles klasse .pop-slor og have præcis #1A1A1A med 38 %
     (rgba(26, 26, 26, 0.38)), ingen sløring af billedet bagved, og fade ind på 150 ms. Mindst fire popups skal være åbnet og målt.
   - ALLE POPUPS I SIDEN: hvert skjult fast lag i siden vises et øjeblik; er det et popup-lag efter prøvens regel, skal det få sløret. Ingen undtagelser ud over rundvisningerne, Mere-menuen og skemaets kort i 2.3/2.4 (Ida 16/12: »Ja, uden slør dér«); dér skal laget stå uden slør.
   - KLIK PÅ SLØRET: har kunden skrevet noget i popuppen, lukker et klik på sløret IKKE popuppen; uden ændringer lukker det som før (der, hvor popuppen lukker ved klik udenfor).
   - Ingen popup bliver sort: sløret er aldrig over 40 %. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, maalt = [];
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var alfa = function (c) { var m = String(c || "").match(/rgba?\(([^)]+)\)/); if (!m) return c === "transparent" ? 0 : 1; var d = m[1].split(",").map(parseFloat); return d.length > 3 ? d[3] : 1; };
  var UNDT = function (e) { return !!e.closest("#ftFlow, #turFlOverlay, #burgerMenu, #burgerDim, #aktPop.kt-skema"); };   /* skemaets kort i 2.3/2.4 (#aktPop.kt-skema) står uden slør — Idas klik 16/12: »Ja, uden slør dér« (»Skal skemaet stå i sine egne farver dér?«) */
  /* prøvens egen regel for et popup-lag (skrevet uafhængigt af appens popSlorErLag) */
  var erPopLag = function (e) {
    if (!e || e.nodeType !== 1 || UNDT(e)) return false; var q = getComputedStyle(e); if (q.position !== "fixed" || q.display === "none" || q.visibility === "hidden") return false;
    var r = e.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight; if (r.left > 2 || r.top > 2 || r.right < vw - 2 || r.bottom < vh - 2) return false;   /* det synlige vindue: Backstage har en fast rullebjælke */
    if (e.classList.contains("pop-slor")) return true;
    if (q.backgroundImage !== "none" || alfa(q.backgroundColor) >= 0.9) return false;
    var kort = e.querySelector('[role="dialog"], [aria-modal="true"]') || [].find.call(e.querySelectorAll(":scope > *, :scope > * > *"), function (k) { var b = k.getBoundingClientRect(); return b.width >= 120 && b.height >= 60 && b.width * b.height <= vw * vh * 0.95 && alfa(getComputedStyle(k).backgroundColor) >= 0.9; });
    return !!kort;
  };
  var lagNavn = function (e) { return (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).filter(function (c) { return c !== "pop-slor" && c !== "on"; }).join(".") : "") || e.tagName; };
  var tjekLag = function (e, hvad) {
    var q = getComputedStyle(e);
    T(e.classList.contains("pop-slor"), hvad + ": laget " + lagNavn(e) + " har ikke det fælles slør (.pop-slor)");
    T(q.backgroundColor === "rgba(26, 26, 26, 0.38)", hvad + ": sløret er " + q.backgroundColor + ", skal være rgba(26, 26, 26, 0.38) (#1A1A1A, 38 %)");
    T(alfa(q.backgroundColor) <= 0.4, hvad + ": sløret er for mørkt (" + q.backgroundColor + ") — et slør, ikke en sort flade");
    T((q.backdropFilter || q.webkitBackdropFilter || "none") === "none", hvad + ": billedet bag sløret er sløret (" + q.backdropFilter + ")");
    T(q.backgroundImage === "none", hvad + ": sløret har et baggrundsbillede (" + q.backgroundImage.slice(0, 40) + ")");
    T(q.animationName === "popSlorInd" && q.animationDuration === "0.15s", hvad + ": sløret fader ikke ind på 150 ms (" + q.animationName + " " + q.animationDuration + ")");
  };
  var aabneLag = function () { return [].filter.call(document.querySelectorAll("body *"), function (e) { var q = getComputedStyle(e); return q.position === "fixed" && erPopLag(e); }); };
  var luk = async function () {
    ["lukLekPop", "aktFsLuk", "arkLuk", "appOenskeLuk"].forEach(function (f) { try { if (typeof window[f] === "function") window[f](true); } catch (e) {} });
    try { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); } catch (e) {}
    document.querySelectorAll(".pop-slor").forEach(function (l) { try { if (getComputedStyle(l).display !== "none") { if (l.classList.contains("on")) l.classList.remove("on"); if (/modal-back|auth-back/.test(l.className)) l.style.display = "none"; } } catch (e) {} });
    try { var ap = document.getElementById("aktPop"); if (ap) ap.remove(); } catch (e) {}
    await V(350);
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar") && !document.body.classList.contains("dash-mode"); v++) await V(150);
    await V(800);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {}
    T(typeof POP_SLOER !== "undefined", "kontakten POP_SLOER findes ikke");
    T(typeof POP_SLOER !== "undefined" && POP_SLOER === true, "kontakten POP_SLOER er slukket — popups har ikke det fælles slør");
    if (typeof POP_SLOER !== "undefined" && !POP_SLOER) { POP_SLOER = true; try { popSlorStart(); } catch (e) {} }
    var dash = document.body.classList.contains("dash-mode");
    var L1 = ""; try { L1 = (KURSUS_LEKTIONER || [])[0].id; } catch (e) {}
    var aabnere = dash ? [
      ["»Føj til fælles forslag« (Backstage)", function () { window.__AKT_FS = [{ id: "pr-1", navn: "Gåtur med hunden", kat: "" }]; aktFsAabn("pr-1"); }],
      ["arket (Backstage)", function () { arkAabn({ titel: "Prøve", tekst: "Prøve", knapper: [] }); }],
      ["»Ønsker til appen«", function () { appOenskeAabn(); }]
    ] : [
      ["lektionens popup", async function () { visLektion(L1); await V(700); lekPop('<div style="padding:30px">Prøve</div>'); }],   /* popuppen bor i lektionsvisningen: lektionen åbnes først */
      ["feedback-popuppen", async function () { visLektion(L1); await V(700); lekFbAabn(L1); }],
      ["»Ønsker til appen«", function () { appOenskeAabn(); }],
      ["låsearket", function () { ygtLaasArk("Modul 3 åbner om 2 uger"); }],
      ["adgangskoden", function () { togglePwPanel(); }],
      ["»Føj til fælles forslag«", function () { window.__AKT_FS = [{ id: "pr-1", navn: "Gåtur med hunden", kat: "" }]; aktFsAabn("pr-1"); }]
    ];
    /* 1 · rigtige popups */
    for (var i = 0; i < aabnere.length; i++) {
      var a = aabnere[i]; await luk();
      try { await a[1](); } catch (e) { fejl.push(a[0] + " kunne ikke åbnes (" + e.message + ")"); continue; }
      await V(450);
      var lag = aabneLag();
      if (!lag.length) continue;
      maalt.push(a[0]);
      lag.forEach(function (l) { tjekLag(l, a[0]); });
    }
    try { lukLektion(); } catch (e) {} await V(300);
    T(maalt.length >= (dash ? 2 : 4), "kun " + maalt.length + " popups kunne åbnes og måles (" + maalt.join(", ") + ") — prøven måler ikke det, den skal");
    await luk();

    /* 2 · klik på sløret med og uden usagte ændringer (»Føj til fælles forslag«: lukker ved klik udenfor) */
    try {
      window.__AKT_FS = [{ id: "pr-1", navn: "Gåtur med hunden", kat: "" }]; aktFsAabn("pr-1"); await V(400);
      var ap = document.getElementById("aktPop");
      if (ap && getComputedStyle(ap).display !== "none") {
        ap.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: 3, clientY: 3 })); await V(300);
        var lukket = !document.getElementById("aktPop") || !AKT_FS || getComputedStyle(document.getElementById("aktPop")).display === "none" || !document.querySelector("#aktPop .akt-pop");
        T(lukket, "uden ændringer lukker et klik på sløret ikke længere »Føj til fælles forslag« (som før)");
        await luk();
        window.__AKT_FS = [{ id: "pr-1", navn: "Gåtur med hunden", kat: "" }]; aktFsAabn("pr-1"); await V(400);
        var f = document.getElementById("aktFelt"); if (f) { f.value = "Gåtur med hunden i skoven"; f.dispatchEvent(new Event("input", { bubbles: true })); }
        await V(100); ap = document.getElementById("aktPop");
        ap.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true })); ap.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: 3, clientY: 3 })); await V(300);
        var stadig = !!document.querySelector("#aktPop .akt-pop") && !!AKT_FS;
        T(stadig, "et klik på sløret lukkede »Føj til fælles forslag«, selvom navnet var rettet — usagte ændringer gik tabt");
        var kryds = document.querySelector("#aktPop .akt-x"); if (kryds) { kryds.click(); await V(300); T(!document.querySelector("#aktPop .akt-pop") || !AKT_FS, "krydset lukker ikke popuppen med ændringer (krydset skal virke som før)"); }
      } else fejl.push("»Føj til fælles forslag« kunne ikke åbnes til kliktjekket");
    } catch (e) { fejl.push("kliktjekket stoppede: " + e.message); }
    await luk();

    /* 3 · alle popup-lag i siden: hvert skjult fast lag vises et øjeblik */
    var fast = [].filter.call(document.querySelectorAll("body *"), function (e) { if (UNDT(e)) return false; var q = getComputedStyle(e); return q.position === "fixed" && q.display === "none"; });
    var fundne = 0;
    for (var j = 0; j < fast.length; j++) {
      var e = fast[j], gl = e.style.display; e.style.display = "flex"; e.classList.add("on");
      await V(60);
      if (erPopLag(e)) { fundne++; await V(60); tjekLag(e, "popup-laget " + lagNavn(e)); }
      e.style.display = gl; e.classList.remove("on");
    }
    T(fundne + maalt.length >= 5, "kun " + fundne + " skjulte popup-lag fundet i siden — prøven finder ikke popups");
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message)); }
  var unik = fejl.filter(function (x, i) { return fejl.indexOf(x) === i; });
  console.log(unik.length ? "SELE POPSLOR FEJL " + W + ": " + unik.slice(0, 25).join(" ¦ ") + (unik.length > 25 ? " ¦ … og " + (unik.length - 25) + " mere" : "") : "SELE POPSLOR OK " + W + " (" + n + " tjek; popups: " + maalt.join(", ") + ")");
}, 1500);
