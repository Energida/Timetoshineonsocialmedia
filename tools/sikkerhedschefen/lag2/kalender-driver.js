/* SIKKERHEDSCHEFEN · LØFTE 6 · KALENDEREN VISER HVERT OPSLAG PÅ BEGGE FLADER (lovet Ida 18/10, efter v2805: »Vinterhvid« manglede på telefonen pga. et »snart«-filter).
   Hvert opslag med dato i de næste seks dage skal stå i kalenderen — denne uge eller næste (ét swipe/én pil) på telefon og computer. Kun opdigtede opslag. */
(async function () {
  var r = { tjek: [] }; var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  function tjek(n, ok, d) { r.tjek.push({ loefte: 6, navn: n, ok: !!ok, detalje: String(d || "").slice(0, 260) }); }
  var L = function () { console.log("@@" + JSON.stringify(r) + "@@"); }; var slut = setTimeout(L, 40000);
  try {
    await V(3500);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(8); await V(2500);
    var forventet = (IDEER || []).filter(function (x) { return /^kal-/.test(String(x.id)); }).map(function (x) { return x.titel; });
    var tekst = (document.getElementById("screen8") || document.body).innerText || "";
    /* 12/12 (sikkerhedsrapporten 10.04): kalenderen viser én uge ad gangen på begge flader. En lørdag ligger dag 3–6 i næste uge,
       og den nås med et swipe (telefonen) eller pilen (computeren) — begge kalder huUge(1). Ligger et opslag ikke i denne uge, bladres én uge frem som kunden og tilbage igen. */
    if (forventet.some(function (t) { return tekst.indexOf(t) < 0; }) && typeof huUge === "function") {
      huUge(1); await V(1500); tekst += "\n" + ((document.getElementById("screen8") || document.body).innerText || ""); huUge(-1); await V(800);
    }
    var mangler = forventet.filter(function (t) { return tekst.indexOf(t) < 0; });
    tjek(innerWidth + " px · alle opslag med dato står i kalenderen", forventet.length && !mangler.length, forventet.length ? "mangler: " + mangler.join(" · ") : "ingen opdigtede opslag fundet i IDEER");
  } catch (e) { r.fejl = String(e && e.message || e); }
  clearTimeout(slut); L();
})();
