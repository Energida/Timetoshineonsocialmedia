/* INTET PLUS OVEN I EN FLISE (Ida 14/12: »hvad laver plusset her i lektionsflisen?«). Studio › Modul 2 med en åben lektionsflise (huskende base, prøvelektioner): ingen knap i flisen må
   ligge oven i flisens hoved eller rage ud over flisens kant; højst ét plus (rund knap med kun et plus) på siden og intet plus inde i en flise (ét plus-mønster 12/12, bundmenuens plus på telefonen tæller ikke);
   materialet kan stadig tilføjes fra flisen (»Tilføj materiale« åbner filvælgeren), og opgaven har sin »Tilføj opgave«. Prøvedata, intet rigtigt gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {}
    var M = "Modul 3 · Energibanken";
    await sb.from("video_opgaver").insert([1, 2, 3].map(function (i) { return { id: "pl" + i, titel: "3." + i + " · PRØVE lektion " + i, modul: M, status: "Manus godkendt", manus_tekst: "Manus " + i, sort_nr: i }; }));
    try { visDashSide("klip"); } catch (e) {} await V(1500); try { await klipHent(); } catch (e) {} await V(800);
    KLIP_ER_IDA = true; try { PROD_LISTE = (PROD_LISTE || []).concat([{ id: "prvygt", navn: "YOU GOT THIS" }]); } catch (e) {}
    window.bf3ProdModuler = function () { return new Set(["Modul 3"]); }; try { bf3ProdModuler = window.bf3ProdModuler; } catch (e) {}
    BF3_PROD_VALGT = "prvygt"; klipVisningSaet("moduler"); await V(600);
    bf3ModulAabn("Modul 3"); await V(1200); bf3LekFold("pl3"); await V(1800);
    var kort = document.querySelector(".bs3-lekkort"); if (!kort) throw new Error("lektionsflisen åbnede ikke");
    var R = function (e) { return e.getBoundingClientRect(); }, skaer = function (a, b) { return a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; };
    var kr = R(kort), hd = kort.querySelector(".ms2-hd"), hr = hd ? R(hd) : null;
    Array.prototype.forEach.call(kort.querySelectorAll("button"), function (b) {
      var r = R(b); if (!r.width || !r.height) return; var rul = b.parentElement; while (rul && rul !== kort) { var cs = getComputedStyle(rul); if (/auto|scroll/.test(cs.overflowX)) return; rul = rul.parentElement; }   /* en vandret rullestrimmel (fanerne på telefonen) klipper selv */
      var navn = (b.getAttribute("aria-label") || b.textContent || b.className).trim().slice(0, 30);
      if (r.left < kr.left - 0.5 || r.right > kr.right + 0.5 || r.top < kr.top - 0.5) fejl.push("knappen »" + navn + "« rager ud over flisens kant");
      if (hr && !hd.contains(b) && skaer(r, hr)) fejl.push("knappen »" + navn + "« ligger oven i flisens hoved");
    });
    var erPlus = function (b) { return !!b.querySelector("svg path[d*='M12 5v14']") && !(b.textContent || '').trim() && !b.closest("#bundNav, .bn, nav") && !/bn-plus/.test(b.className); };
    var plusser = Array.prototype.filter.call(document.querySelectorAll("button"), function (b) { var r = R(b); return r.width && erPlus(b); });
    if (plusser.length > 1) fejl.push("siden har " + plusser.length + " plusser");
    plusser.forEach(function (b) { if (b.closest(".bs3-fl")) fejl.push("et plus står inde i en flise (" + (b.getAttribute("aria-label") || b.className) + ")"); });
    var mat = Array.prototype.find.call(kort.querySelectorAll("button"), function (b) { return /^Tilføj materiale$/.test(b.textContent.trim()); });
    if (!mat) fejl.push("flisen har ingen »Tilføj materiale«");
    else { var fi = document.getElementById("kbuFilInput"), klik = 0; if (fi) fi.click = function () { klik++; }; mat.click(); if (klik !== 1) fejl.push("»Tilføj materiale« åbner ikke filvælgeren"); }
    bf3LekFaneSaet("opgave"); await V(700);
    if (!Array.prototype.some.call(kort.querySelectorAll("button"), function (b) { return /^(Tilføj opgave|Gå til Opgave)$/.test(b.textContent.trim()) || b.closest("#kbuOpg"); })) fejl.push("fanen Opgave har hverken »Tilføj opgave« eller opgaven");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (x) { console.log("SELE LEKPLUS FEJL " + B + ": " + x); });
  console.log("SELE LEKPLUS " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + B);
})();
