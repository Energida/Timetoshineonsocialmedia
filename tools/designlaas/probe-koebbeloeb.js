/* BELØBET I »KØB I DAG« BLIVER I FLISEN (fundet 12/12: »14.985 kr.« løb ud over flisen på telefonen, også live 3624).
   Prøven tegner Hjems »Køb i dag« med tre køb á 4.995 kr. i Hjems egen flise og måler, at tallene står inden for flisens indre kant. Køres af koer.sh på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [];
  try {
    try { visDashSide("overblik"); } catch (e) {} await V(600);
    var nu = Date.now(), D = { koeb: [{ tid: nu - 6e5, kode: "PRVA", butik: "Prøve Blomster", navn: "Line Holm", kr: 4995 }, { tid: nu - 12e5, kode: "PRVB", butik: "Prøve Optik", navn: "Mette Kobborg", kr: 4995 }, { tid: nu - 18e5, kode: "PRVC", butik: "Prøve Smykker", navn: "Anne Keilberg", kr: 4995 }], akt: {}, lek: {}, m: {}, hentet: nu };
    var h = ""; try { h = liveOverblikHtml(D); } catch (e) { fejl.push("liveOverblikHtml fejlede: " + e.message); }
    if (!document.getElementById("bsLive")) fejl.push("Hjems flise #bsLive findes ikke");
      var bl = document.getElementById("bsLive"); if (bl) { bl.innerHTML = h; var st2 = bl.querySelector(".lv-stor"); if (st2) { var af = st2.closest(".lv-foer") || st2, fr0 = af.getBoundingClientRect(), afc = getComputedStyle(af), fr = { left: fr0.left + parseFloat(afc.paddingLeft) - 1, right: fr0.right - parseFloat(afc.paddingRight) + 1 }; [].forEach.call(st2.querySelectorAll(".lv-tal, .lv-tal *"), function (t) { var r = t.getBoundingClientRect(); if (r.width && (r.right > fr.right || r.left < fr.left)) fejl.push("»" + t.textContent.trim().slice(0, 16) + "« løber ud over flisen »Køb i dag« (" + Math.round(r.right - fr.right) + " px)"); }); } else fejl.push("»Køb i dag« kom ikke frem på Hjem"); }
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  fejl.forEach(function (f) { console.log("SELE KOEBBELOEB FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KOEBBELOEB FEJLET " + fejl.length + " " + innerWidth : "SELE KOEBBELOEB OK " + innerWidth + ": beløbet i »Køb i dag« står inden for flisen med 3 × 4.995 kr.");
}, 2500);
