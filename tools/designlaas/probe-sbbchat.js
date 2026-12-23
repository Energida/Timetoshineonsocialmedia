/* SBBCHAT — DEN GAMLE BOBLE TILBAGE (Idas klik 23/12 »Den gamle tilbage«; Annette (Acorns): »Jeg skal lave talebobler – men den er anderledes end i sidste uge. Kan jeg få den tilbage?«).
   Erstatter prøven fra 19/12, der krævede chatten med video. Nu kræves billedet fra 20/11 (v3390, låst 19/11): afsender, initialer, spørgsmål, »Sådan ser den ud« og »Hent som PNG«.
   1) SLUKKET: SBBCHAT_TAENDT er false, sbcTil() giver false, og intet .sbc-* eller chatlærred tegnes på side 34.
   2) ADGANG: kun ACORNS2026 kan åbne side 34; HINGES2026, YOUGOTTHIS, ENERGIDA, en tom kode, »ACORNS« og »acorns2027« får en tom side og ingen dør i Skabeloner.
   3) SIDEN: fire fliser i rækkefølge (Afsender · Initialer i cirklen · Spørgsmål · Sådan ser den ud), felterne med kundens tekst, de tre baggrunde, skyggen, boblen som billede,
      »Hent som PNG« er husets knap fra 20/11 og ingen anden knap er rød, ingen »Hent video«, intet over skærmkanten.
   4) BILLEDET: boblen tegnes med afsender og spørgsmål (mørk tekst på lærredet), »Uden baggrund« giver gennemsigtige hjørner, initialen følger afsenderen.
   5) EKSPORTEN: appens egen »Hent som PNG« giver et PNG med navnet »Spørgsmål fra Kunde.png«. Hentningen fanges, intet sendes. 390 og 1440. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth, info = [];
  var T = function (ok, d) { n++; if (!ok && fejl.length < 16) fejl.push(d); };
  var rgb = function (c) { return String(c || "").replace(/\s/g, ""); };
  var faerdig = false; setTimeout(function () { if (!faerdig) { fejl.push("tidsgrænse"); slut(); } }, 200000);
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var w = document.getElementById("sbbWrap"), s34 = document.getElementById("screen34");
    /* 1) slukket */
    T(typeof SBBCHAT_TAENDT !== "undefined" && SBBCHAT_TAENDT === false, "chatten (SBBCHAT_TAENDT) er ikke slukket");
    T(typeof sbcTil === "function" && sbcTil() === false, "sbcTil() giver ikke false");
    /* 2) adgang */
    var dore = null, vfa = window.valgFliseArk; window.valgFliseArk = function (t, l) { dore = l || []; };
    ["HINGES2026", "YOUGOTTHIS", "ENERGIDA", "", "ACORNS", "acorns2027"].forEach(function (k) {
      currentKode = k; w.innerHTML = ""; try { showTab(1); } catch (e) {}
      try { sbbAabn(); } catch (e) {}   /* døren er sbbAabn (som før 19/12): sbbTegn tegner kun det, døren har åbnet */
      T(!sbbVises(), "kode »" + k + "« får Spørgsmålsboblen");
      T(!w.querySelector(".vks-side, img, canvas, textarea"), "kode »" + k + "« kan tegne siden (" + w.innerHTML.length + " tegn)");
      T(!(s34 && s34.classList.contains("active")), "kode »" + k + "« står på side 34");
      dore = null; try { vkSkabelonerAabn(); } catch (e) {}
      T(!!dore && dore.length === 0, "kode »" + k + "« ser en dør i Skabeloner");
    });
    currentKode = "acorns2026"; T(sbbVises(), "ACORNS2026 med små bogstaver får ikke Spørgsmålsboblen");
    currentKode = "ACORNS2026"; T(sbbVises(), "ACORNS2026 får ikke Spørgsmålsboblen");
    dore = null; try { vkSkabelonerAabn(); } catch (e) {}
    T(!!dore && dore.length === 1 && dore[0][0] === "Spørgsmålsboblen" && dore[0][1] === "sbbAabn()", "ACORNS2026: døren »Spørgsmålsboblen« mangler i Skabeloner");
    window.valgFliseArk = vfa;
    /* 3) siden */
    SBB.afs = "Kunde"; SBB.ini = ""; SBB.q = "Kan jeg nå det inden Nytår?"; SBB.bg = "reel"; SBB.skygge = true;
    sbbAabn(); await V(900);
    T(!!(s34 && s34.classList.contains("active")), "ACORNS2026 står ikke på side 34");
    T(!w.querySelector("[class*='sbc-'], #sbcLaerred, #sbcHent, #sbcSpil"), "chatten (.sbc-*) tegnes stadig");
    var eti = [].map.call(w.querySelectorAll(".vks-eti"), function (e) { return e.textContent.trim(); });
    T(eti.join("|") === "Afsender|Initialer i cirklen|Spørgsmål|Sådan ser den ud", "fliserne: " + eti.join(" · "));
    var afs = document.getElementById("sbbAfs"), ini = document.getElementById("sbbIni"), q = document.getElementById("sbbQ");
    T(!!afs && afs.tagName === "INPUT" && afs.value === "Kunde", "feltet Afsender mangler eller har ikke »Kunde«");
    T(!!afs && afs.placeholder === "Kundens navn eller brugernavn", "Afsenderens pladsholder er ændret (" + (afs && afs.placeholder) + ")");
    T(!!ini && ini.tagName === "INPUT" && ini.maxLength === 2, "feltet Initialer i cirklen mangler");
    T(!!ini && ini.placeholder === "K", "initialen følger ikke afsenderen (" + (ini && ini.placeholder) + ")");
    T(!!q && q.tagName === "TEXTAREA" && q.value === "Kan jeg nå det inden Nytår?", "feltet Spørgsmål mangler eller har ikke spørgsmålet");
    T(!!q && q.placeholder === "Skriv kundens spørgsmål", "Spørgsmålets pladsholder er ændret");
    var chips = [].map.call(w.querySelectorAll(".sbb-chips .ark-chip"), function (b) { return b.textContent.trim(); });
    T(chips.join("|") === "Reel|Rosa slide|Uden baggrund", "baggrundene: " + chips.join(" · "));
    T(!!w.querySelector(".sbb-chips .ark-chip.on[aria-pressed='true']"), "ingen baggrund står valgt");
    var sk = document.getElementById("sbbSkygge"); T(!!sk && sk.type === "checkbox" && sk.checked, "»Blød skygge under boblen« mangler");
    var img = document.getElementById("sbbBillede"); await V(300);
    T(!!img && /^data:image\/png/.test(img.src) && img.naturalWidth > 100, "boblen vises ikke som billede (" + (img ? img.naturalWidth : "intet billede") + ")");
    var knapper = [].filter.call(w.querySelectorAll("button"), function (b) { return b.textContent.trim() === "Hent som PNG"; });
    T(knapper.length === 1, "»Hent som PNG«: " + knapper.length + " knapper");
    T(knapper.length === 1 && /sbbHent\(this\)/.test(knapper[0].getAttribute("onclick") || ""), "»Hent som PNG« kalder ikke sbbHent");
    T(!/Hent video/.test(w.textContent), "»Hent video« står stadig på siden");
    var roede = [].filter.call(w.querySelectorAll("button"), function (b) { return rgb(getComputedStyle(b).backgroundColor) === "rgb(252,36,4)" && !b.classList.contains("ark-chip"); });
    T(knapper.length === 1 && knapper[0].classList.contains("dbtn") && knapper[0].classList.contains("vks-knap"), "»Hent som PNG« er ikke husets knap fra 20/11 (" + (knapper[0] && knapper[0].className) + ")");
    T(roede.every(function (b) { return b === knapper[0]; }), "andre røde knapper: " + roede.map(function (b) { return b.textContent.trim() || b.getAttribute("aria-label"); }).join(", "));
    var over = [].filter.call(w.querySelectorAll("*"), function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); });
    T(!over.length, "over skærmkanten: " + over.slice(0, 3).map(function (e) { return e.className || e.tagName; }).join(", "));
    T(document.documentElement.scrollWidth <= innerWidth + 1, "siden ruller vandret (" + document.documentElement.scrollWidth + ")");
    /* 4) billedet */
    var cv = sbbCanvas(), x = cv.getContext("2d"), d = x.getImageData(0, 0, cv.width, cv.height).data, moerk = 0, hvid = 0;
    for (var i = 0; i < d.length; i += 16) { if (d[i + 3] > 200 && d[i] < 60 && d[i + 1] < 60 && d[i + 2] < 60) moerk++; else if (d[i + 3] > 200 && d[i] > 245 && d[i + 1] > 245 && d[i + 2] > 245) hvid++; }
    info.push("lærred " + cv.width + "x" + cv.height + " mørk " + moerk + " hvid " + hvid);
    T(cv.width > 400 && cv.height > 100, "lærredet er for lille (" + cv.width + "x" + cv.height + ")");
    T(moerk > 200, "afsender og spørgsmål står ikke på boblen (mørke punkter " + moerk + ")");
    T(hvid > 1000, "den hvide boble tegnes ikke (" + hvid + ")");
    sbbBg("tern"); await V(200); var c2 = sbbCanvas(), h2 = c2.getContext("2d").getImageData(0, 0, 1, 1).data[3];
    T(h2 === 0, "»Uden baggrund« har ikke gennemsigtige hjørner (alfa " + h2 + ")");
    T(!!document.getElementById("sbbScene") && document.getElementById("sbbScene").classList.contains("sbb-tern"), "scenen skifter ikke til »Uden baggrund«");
    sbbBg("reel"); await V(200);
    /* 5) eksporten */
    var klik = HTMLAnchorElement.prototype.click, hentet = "", blobType = "", blobSize = 0, cou = URL.createObjectURL;
    HTMLAnchorElement.prototype.click = function () { hentet = this.download || "?"; };
    URL.createObjectURL = function (b) { blobType = b && b.type; blobSize = b && b.size; return cou.call(URL, b); };
    var sh = navigator.share, cs = navigator.canShare; try { navigator.share = undefined; navigator.canShare = function () { return false; }; } catch (e) {}
    sbbHent(knapper[0]); for (var k = 0; k < 40 && !hentet; k++) await V(100);
    HTMLAnchorElement.prototype.click = klik; URL.createObjectURL = cou; try { navigator.share = sh; navigator.canShare = cs; } catch (e) {}
    info.push("png " + blobType + " " + blobSize + " · hentet " + hentet);
    T(hentet === "Spørgsmål fra Kunde.png", "billedet blev ikke hentet som »Spørgsmål fra Kunde.png« (" + hentet + ")");
    T(blobType === "image/png" && blobSize > 2000, "»Hent som PNG« gav intet PNG (" + blobType + " " + blobSize + ")");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  slut();
  function slut() { if (faerdig) return; faerdig = true;
    T(n >= 50, "prøven målte kun " + n + " tjek");
    console.log("SELE SBBCHAT SET " + W + ": " + info.join(" · "));
    console.log(fejl.length ? "SELE SBBCHAT FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE SBBCHAT OK " + W + " (" + n + " tjek)"); }
}, 2500);
