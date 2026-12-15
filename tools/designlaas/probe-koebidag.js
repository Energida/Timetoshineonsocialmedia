/* v____ · »KØB I DAG« UDEN »N VENTER PÅ AT VÆLGE ADGANGSKODE« (Idas klik 5/12 »Ja, byg det«: »det her med at 3 venter på adgangskode skal IKKE stå her«).
   Prøven tegner Backstages Hjem med tre af dagens køb, hvor ingen har valgt adgangskode, og måler, at flisen »Køb i dag« viser tallene, men ingen linje om adgangskode. Køres af koer.sh på 390 og 1440. */
/* DAGEN STÅR STILLE UNDER PRØVEN (Le Chef 15/12: ROEDTEKST, AFTALE og KOEBIDAG gjorde 3687 og 3688 røde over midnat — prøvens data blev lagt på én dag og målt på den næste, og GitHub kører i UTC, mens appen regner i dansk tid):
   uret stilles til kl. 12.00 dansk tid på den dag, prøven starter, og går derfra. Kravene er de samme. Spærre: MIDNAT i koer.sh (uret sat til 23.59 → 00.01, i dansk tid og i UTC). */
(function () { if (window.__PROEVE_MIDDAG) return; window.__PROEVE_MIDDAG = 1; var R = Date, n0 = R.now(); var dk = new R(n0).toLocaleDateString("sv-SE", { timeZone: "Europe/Copenhagen" }).split("-").map(Number);
  var m = R.UTC(dk[0], dk[1] - 1, dk[2], 11, 0, 0); m += (12 - Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Copenhagen", hour: "2-digit", hourCycle: "h23" }).format(new R(m)))) * 36e5;
  var off = m - n0; window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; })();
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [];
  try {
    try { visDashSide("overblik"); } catch (e) {} await V(600);
    var nu = Date.now(), D = { koeb: [{ tid: nu - 6e5, kode: "PRVA", butik: "Prøve Blomster", navn: "Line Holm", kr: 4995 }, { tid: nu - 12e5, kode: "PRVB", butik: "Prøve Optik", navn: "Mette Kobborg", kr: 4995 }, { tid: nu - 18e5, kode: "PRVC", butik: "Prøve Smykker", navn: "Anne Keilberg", kr: 4995 }], akt: {}, lek: {}, m: {}, hentet: nu };
    var h = ""; try { h = liveOverblikHtml(D); } catch (e) { fejl.push("liveOverblikHtml fejlede: " + e.message); }
    var d = document.createElement("div"); d.innerHTML = h; var st = d.querySelector(".lv-stor");
    if (!st) fejl.push("flisen »Køb i dag« blev ikke tegnet");
    else {
      if (/adgangskode/i.test(st.textContent)) fejl.push("»Køb i dag« har stadig linjen »" + (st.textContent.match(/\d+ venter[^.]*adgangskode/) || ["… adgangskode"])[0] + "«");
      if (st.querySelector(".lv-under")) fejl.push("»Køb i dag« har stadig rækken lv-under");
      if (!/3\s*køb/.test(st.textContent.replace(/\s+/g, " "))) fejl.push("»Køb i dag« viser ikke de 3 køb (" + st.textContent.replace(/\s+/g, " ").slice(0, 60) + ")");
    }
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  fejl.forEach(function (f) { console.log("SELE KOEBIDAG FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KOEBIDAG FEJLET " + fejl.length + " " + innerWidth : "SELE KOEBIDAG OK " + innerWidth + ": »Køb i dag« viser 3 køb og ingen linje om adgangskode");
}, 2500);
