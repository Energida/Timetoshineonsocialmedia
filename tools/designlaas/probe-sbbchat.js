/* SBBCHAT (Idas »Ja, læg det ud« 19/12 via Le Chef: Spørgsmålsboblen som chat med video, kun Acorns): 
   1) ADGANG: kun ACORNS2026 kan åbne side 34; HINGES2026, YOUGOTTHIS, ENERGIDA, en tom kode og »ACORNS« får en tom side og ingen dør i Værktøjskassen.
   2) SIDEN: seks fliser i rækkefølge, lærredet i 9:16, mikrofon i hvert skrivefelt, »Hent video« er den eneste røde knap, afspilknappen er hvid, intet over skærmkanten.
   3) FORLØBET (tegnet på lærredet): prikker → spørgsmålet skrives (mere mørk tekst for hver tid) → svarets prikker → svaret (rødt) står færdigt; baggrund #F8F8F8.
   4) EKSPORTEN: appens egen »Hent video« giver en video med indhold. Hentningen fanges, intet sendes. 390 og 1440. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, info = [];
  var T = function (ok, d) { n++; if (!ok && fejl.length < 16) fejl.push(d); };
  var rgb = function (c) { return String(c || "").replace(/\s/g, ""); };
  var faerdig = false; setTimeout(function () { if (!faerdig) { fejl.push("tidsgrænse"); slut(); } }, 200000);
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var w = document.getElementById("sbbWrap"), s34 = document.getElementById("screen34");
    T(typeof SBBCHAT_TAENDT !== "undefined" && SBBCHAT_TAENDT === true, "SBBCHAT_TAENDT er ikke tændt");
    /* 1) adgang */
    ["HINGES2026", "YOUGOTTHIS", "ENERGIDA", "", "ACORNS", "acorns2027"].forEach(function (k) {
      currentKode = k; w.innerHTML = ""; try { showTab(1); } catch (e) {}
      try { sbbAabn(); } catch (e) {} try { sbbTegn(); } catch (e) {}
      T(!sbbVises(), "kode »" + k + "« får Spørgsmålsboblen");
      T(!w.querySelector(".sbc-side, canvas, textarea"), "kode »" + k + "« kan tegne siden (" + w.innerHTML.length + " tegn)");
      T(!(s34 && s34.classList.contains("active")), "kode »" + k + "« står på side 34");
    });
    currentKode = "acorns2026"; T(sbbVises(), "ACORNS2026 med små bogstaver får ikke Spørgsmålsboblen");
    currentKode = "ACORNS2026"; T(sbbVises(), "ACORNS2026 får ikke Spørgsmålsboblen");
    /* 2) siden */
    SBC.b[0].navn = "Ida"; SBC.b[0].tekst = "Holder vi egentlig Cyber Monday?"; SBC.b[1].navn = "Annette"; SBC.b[1].tekst = "Ja, men det bliver ikke billigere end black friday";
    SBC.fri = [{ tekst: "Spørgsmål fra jer", pos: "oeverst" }]; SBC.anim = "skriv"; SBC.laengde = 6; SBC.t = 5.9;
    sbbAabn(); await V(900);
    var side = w.querySelector(".sbc-side"); T(!!side, "ACORNS2026: chatten tegnes ikke");
    var eti = [].map.call(w.querySelectorAll(".vks-eti"), function (e) { return e.textContent.trim(); });
    T(eti.join("|") === "Sådan ser den ud|Spørgsmålet|Svaret|Frie tekster|Animation|Baggrund", "fliserne: " + eti.join(" · "));
    var cv = document.getElementById("sbcLaerred"), r = cv ? cv.getBoundingClientRect() : null;
    T(r && r.width > 150 && Math.abs(r.height / r.width - 16 / 9) < .03, "lærredet er ikke 9:16 (" + (r ? Math.round(r.width) + "x" + Math.round(r.height) : "mangler") + ")");
    var ta = w.querySelectorAll("textarea"); T(ta.length === 3, "skrivefelter: " + ta.length);
    [].forEach.call(ta, function (t) { var ram = t.closest(".kk-ram"); T(!!(ram && ram.querySelector(".brief-mik")), "feltet " + t.id + " har ingen mikrofon"); });
    var roede = [].filter.call(w.querySelectorAll("button"), function (b) { return rgb(getComputedStyle(b).backgroundColor) === "rgb(252,36,4)" && !b.classList.contains("ark-chip"); });
    T(roede.length === 1 && roede[0].id === "sbcHent", "røde knapper: " + roede.map(function (b) { return b.textContent.trim() || b.getAttribute("aria-label"); }).join(", "));
    T(rgb(getComputedStyle(document.getElementById("sbcSpil")).backgroundColor) === "rgb(255,255,255)", "afspilknappen er ikke hvid");
    var over = [].filter.call(w.querySelectorAll("*"), function (e) { var q = e.getBoundingClientRect(); return q.width > 0 && (q.right > innerWidth + 1 || q.left < -1); });
    T(!over.length, "over skærmkanten: " + over.slice(0, 3).map(function (e) { return e.className || e.tagName; }).join(", "));
    T(document.documentElement.scrollWidth <= innerWidth + 1, "siden ruller vandret (" + document.documentElement.scrollWidth + ")");
    /* 3) forløbet på lærredet */
    SBC.fri = []; var c = document.createElement("canvas"); c.width = 1080; c.height = 1920; var x = c.getContext("2d");
    var tael = function (t) { sbcRamme(c, t); var d = x.getImageData(0, 0, 1080, 1920).data, roed = 0, moerk = 0;
      for (var i = 0; i < d.length; i += 16) { if (d[i] > 240 && d[i + 1] < 60 && d[i + 2] < 30) roed++; else if (d[i] < 60 && d[i + 1] < 60 && d[i + 2] < 60) moerk++; } return { roed: roed, moerk: moerk }; };
    var hj = (function () { sbcRamme(c, 0); return Array.from(x.getImageData(4, 4, 1, 1).data).slice(0, 3).join(","); })();
    T(hj === "248,248,248", "baggrunden er ikke #F8F8F8 (" + hj + ")");
    var tider = [0.5, 1.2, 1.6, 2.2, 2.6, 5.9], m = tider.map(tael);
    info.push(tider.map(function (t, i) { return t + ":" + m[i].moerk + "/" + m[i].roed; }).join(" "));
    T(m[0].roed === 0 && m[1].roed === 0 && m[3].roed === 0, "svaret står der, før dets prikker starter");
    T(m[0].moerk < m[1].moerk && m[1].moerk < m[2].moerk && m[2].moerk <= m[3].moerk, "spørgsmålet skrives ikke frem");
    T(m[4].roed > 0 && m[4].roed < m[5].roed * .8, "svarets prikker kommer ikke før svaret");
    T(m[5].roed > 20000, "svaret står ikke færdigt til sidst");
    /* 4) eksporten */
    var klik = HTMLAnchorElement.prototype.click, hentet = ""; HTMLAnchorElement.prototype.click = function () { hentet = this.download || "?"; };
    var sh = navigator.share, cs = navigator.canShare; try { navigator.share = undefined; navigator.canShare = function () { return false; }; } catch (e) {}
    window.__SBC_VIDEO = null; await sbcHentVideo(document.getElementById("sbcHent"));
    HTMLAnchorElement.prototype.click = klik; try { navigator.share = sh; navigator.canShare = cs; } catch (e) {}
    var v = window.__SBC_VIDEO; info.push("video " + (v ? v.type + " " + v.size : "ingen") + " · hentet " + hentet);
    T(!!v && v.size > 2000 && /^video\//.test(v.type), "»Hent video« gav ingen video");
    T(/^Spørgsmålsboblen\.(mp4|webm)$/.test(hentet), "videoen blev ikke hentet (" + hentet + ")");
    T(!SBC.laver && !document.getElementById("sbcHent").disabled, "knappen står stadig som »Laver videoen«");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  slut();
  function slut() { if (faerdig) return; faerdig = true;
    T(n >= 30, "prøven målte kun " + n + " tjek");
    console.log("SELE SBBCHAT SET " + W + ": " + info.join(" · "));
    console.log(fejl.length ? "SELE SBBCHAT FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE SBBCHAT OK " + W + " (" + n + " tjek)"); }
}, 2500);
