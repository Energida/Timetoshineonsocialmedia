/* DREJEBOG12 (REN FEJL 23/12, fundet af REGLER2 som ACORNS2026 på Drejebogen): det lille ark »Drejebogen« (drejebogTomVis) havde 8 px mellem »Åbn spørgsmålene« og
   »Lav Drejebogen« og 16 px ned til »Annullér«. Låsen 17/12: 12 px mellem knapper, aldrig 8 eller 16. Prøven åbner arket som den, der selv må redigere (Acorns' egen flade),
   og måler afstanden mellem hver synlig knap og den næste (»Annullér« er skjult i arket; krydset lukker). Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, b) { n++; if (!ok) fejl.push(b); return ok; };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var m0 = window.maaRedigereByggesten; window.maaRedigereByggesten = function () { return true; };
    var k0 = window.kursusFaerdig; window.kursusFaerdig = function () { return true; };
    drejebogTomVis({ type: "kursus" }); await V(600);
    var kn = [].slice.call(document.querySelectorAll("#drejebogTom .dbt-knapper > button")).filter(function (b) { return b.offsetHeight > 0; });
    T(kn.length >= 2 && /Åbn spørgsmålene/.test(kn[0].textContent) && /Lav Drejebogen/.test(kn[1].textContent), "arket viser " + kn.length + " knapper (skal have »Åbn spørgsmålene« og »Lav Drejebogen«; »Annullér« er skjult, krydset lukker)");
    for (var i = 1; i < kn.length; i++) {
      var g = Math.round(kn[i].getBoundingClientRect().top - kn[i - 1].getBoundingClientRect().bottom);
      T(g === 12, "»" + kn[i - 1].textContent.trim() + "« → »" + kn[i].textContent.trim() + "«: " + g + " px (skal være 12)");
    }
    try { drejebogTomLuk(); } catch (e) {}
    window.maaRedigereByggesten = m0; window.kursusFaerdig = k0;
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE DREJEBOG12 " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE DREJEBOG12 FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": Drejebogens knapper har 12 px imellem"));
})();
