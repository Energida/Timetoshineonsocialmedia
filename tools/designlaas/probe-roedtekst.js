/* SLUKKER SELV (25/12, som KALDAGTOP-rettelsen): prøven måler det røde »I dag«-kort fra før HJOVS; HJOVS står tændt i koden efter Idas ja til v13 (I dag er en hvid flise), så kontakten slukkes her først, og Hjem tegnes forfra med Køb i dag bygget uden HJOVS. HJOVS-prøven (probe-hjovs.js) måler den tændte side. */
try { if (typeof HJOVS_TAENDT !== "undefined" && HJOVS_TAENDT) { HJOVS_TAENDT = false; document.documentElement.classList.remove("hjovs"); try { if (typeof LIVE_DATA !== "undefined" && LIVE_DATA && typeof liveOverblikHtml === "function") window.__LIVE_HTML = liveOverblikHtml(LIVE_DATA); } catch (e) {} try { if (typeof dashForsideTegn === "function") dashForsideTegn(); } catch (e) {} } } catch (e) {}
/* 9/12 · KUN HVID TEKST PÅ RØD — OGSÅ I BACKSTAGE (Ida 9/12 om Indbakkens røde »Godkend«-kort, ordret: »hvad HELVEDE er det her!?=? sku da ALDRIG sort på rød?!?!?«; låsen 20/11: »det KUN må være hvid tekst på rød!!!«).
   Fejl 1: kort nr. 2, 3 … i »Opgaver fra kunder« fik etiketten (kunde · dato) i grå #686868 versal på rød; det første 85 % hvidt. Hjems røde »I dag« havde samme grå etiket.
   Fejl 2 (Ida 9/12: »vi har også aftalt at det her godkend halløj ikke skulle sendes i indbakken«): »Godkend«-kort stod i Indbakken, selv om godkendelsen er fjernet (16/11 »Ja, fjern det«).
   Hvorfor porten ikke fangede det: probe-farver.js måler kun kundeappen, og selen havde ingen kort af slagsen »godkend« i Indbakken.
   Denne probe giver Indbakken fire »godkend«-rækker og kræver, at ingen af dem står der; på Indbakken og Hjem (røde »I dag«) kræves: hver synlig tekst, hvis nærmeste flade er rød #FC2404, er HELT hvid (#FFFFFF, uden gennemsigtighed). Køres af koer.sh i Backstage-selen. */
/* DAGEN STÅR STILLE UNDER PRØVEN (Le Chef 15/12: ROEDTEKST, AFTALE og KOEBIDAG gjorde 3687 og 3688 røde over midnat — prøvens data blev lagt på én dag og målt på den næste, og GitHub kører i UTC, mens appen regner i dansk tid):
   uret stilles til kl. 12.00 dansk tid på den dag, prøven starter, og går derfra. Kravene er de samme. Spærre: MIDNAT i koer.sh (uret sat til 23.59 → 00.01, i dansk tid og i UTC). */
(function () { if (window.__PROEVE_MIDDAG) return; window.__PROEVE_MIDDAG = 1; var R = Date, n0 = R.now(); var dk = new R(n0).toLocaleDateString("sv-SE", { timeZone: "Europe/Copenhagen" }).split("-").map(Number);
  var m = R.UTC(dk[0], dk[1] - 1, dk[2], 11, 0, 0); m += (12 - Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Copenhagen", hour: "2-digit", hourCycle: "h23" }).format(new R(m)))) * 36e5;
  var off = m - n0; window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; })();
setTimeout(async function () {
  var fejl = [], N = 0;
  function rgb(s) { return String(s || "").replace(/\s+/g, ""); }
  function synlig(e) { var r = e.getBoundingClientRect(); var c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== "hidden" && c.display !== "none" && parseFloat(c.opacity) > 0; }
  function maal(rod, sted) {
    if (!rod) { fejl.push(sted + ": siden blev ikke tegnet"); return 0; }
    var roede = 0;
    [].slice.call(rod.querySelectorAll("*")).forEach(function (e) {
      if (!synlig(e)) return;
      if (![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); })) return;
      var f = e, fb = "";
      while (f && f !== document.documentElement) { fb = rgb(getComputedStyle(f).backgroundColor); if (fb !== "rgba(0,0,0,0)" && fb !== "transparent") break; f = f.parentElement; }
      if (fb !== "rgb(252,36,4)") return;
      roede++; N++;
      var cs = getComputedStyle(e), farve = rgb(cs.color), op = 1, g = e;
      while (g && g !== f) { op *= parseFloat(getComputedStyle(g).opacity); g = g.parentElement; }
      if (farve !== "rgb(255,255,255)" || op < 1) fejl.push(sted + ": tekst på rød er ikke hvid (" + farve + (op < 1 ? ", opacity " + op.toFixed(2) : "") + "): »" + e.textContent.trim().slice(0, 40) + "«");
    });
    return roede;
  }
  try {
    var idag = new Date().toISOString().slice(0, 10);
    var kort = [
      { slags: "godkend", kunde: "PRØVE.dk", kode: "PROEVEROED1", dato: idag, titel: "Første prøvekort", sub: "Godkend", id: "proeve-roed-1" },
      { slags: "godkend", kunde: "PRØVE.dk", kode: "PROEVEROED1", dato: idag, titel: "Andet prøvekort", sub: "Godkend", id: "proeve-roed-2" },
      { slags: "godkend", kunde: "PRØVE.dk", kode: "PROEVEROED1", dato: idag, titel: "Tredje prøvekort", sub: "Godkend", id: "proeve-roed-3" },
      { slags: "godkend", kunde: "PRØVE.dk", kode: "PROEVEROED1", dato: idag, titel: "Fjerde prøvekort", sub: "Godkend", id: "proeve-roed-4" }
    ];
    var gemV = window.venterHent; window.venterHent = async function () { return kort.slice(); };
    try {
      visDashSide("indbakke");
      await new Promise(function (r) { setTimeout(r, 400); });
      await indbakkeTegn();
      await new Promise(function (r) { setTimeout(r, 400); });
      var ib = document.getElementById("bsIndbakke");
      if (!ib || !ib.textContent.trim()) fejl.push("Indbakken blev ikke tegnet");
      var tx = ib ? ib.textContent : "";
      var antal = ["Første", "Andet", "Tredje", "Fjerde"].filter(function (o) { return tx.indexOf(o + " prøvekort") > -1; }).length;
      if (antal) fejl.push("Indbakken: " + antal + " »Godkend«-kort står stadig i Indbakken (skal ikke sendes dertil)");
      maal(ib, "Indbakken");
    } finally { window.venterHent = gemV; }
  } catch (e) { fejl.push("proben fejlede i Indbakken: " + (e && e.message)); }
  try {
    /* 13/12: »I dag« er kun rød, når der er aftaler i dag (Le Chef for Ida 12/12: »en tom I dag råber ikke«) — prøven giver Hjem én aftale i dag i hukommelsen, så det røde kort står og måles */
    var gemA = window.bsNaesteAftaler, iDagA = new Date(); var isoA = iDagA.getFullYear() + "-" + String(iDagA.getMonth() + 1).padStart(2, "0") + "-" + String(iDagA.getDate()).padStart(2, "0");
    window.bsNaesteAftaler = function () { var l = []; try { l = gemA.apply(this, arguments) || []; } catch (e) {} return [{ dato: isoA, tid: "10:00", titel: "PRØVE møde", kode: "" }].concat(l); };
    visDashSide("overblik");
    try { dashForsideTegn(); } catch (e) {}
    await new Promise(function (r) { setTimeout(r, 800); });
    window.bsNaesteAftaler = gemA;
    var r2 = maal(document.getElementById("dside-overblik") || document.body, "Hjem");
    if (r2 < 1) fejl.push("Hjem: ingen tekst på rød målt (det røde »I dag«-kort skulle stå der)");
  } catch (e) { fejl.push("proben fejlede på Hjem: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE ROEDTEKST FEJL: " + f); });
  console.log(fejl.length ? "SELE ROEDTEKST FEJL: " + fejl.length + " fund" : "SELE ROEDTEKST OK: " + N + " tekster på rød i Backstage (Indbakken og Hjems »I dag«), alle helt hvide, og ingen »Godkend«-kort i Indbakken, på " + innerWidth);
}, 2500);
