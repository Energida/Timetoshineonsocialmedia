/* SPÆRRE HJEMLAAS (Ida 11/12: »jeg kan slet ikke lide det nye dashboard design - at det hele er blevet så kompakt« · »designlåsen!« · »jeg vil heller ikke have den grå baggrund her! følg manualen« · »jeg vil også have dette tilbage som før! Det er blevet ALT for uoverskueligt«).
   Hjem og kundens side: ingen afsnitsramme har grå flade eller kant (ingen flise i flise), og Opgaver står ikke i en smal spalte på kundens side, men i fuld bredde under spalterne. */
(async function () {
  var B = innerWidth, fejl = [], n = 0;
  var graa = function (el) { var c = getComputedStyle(el); var bg = c.backgroundColor; var harBg = bg && bg !== "transparent" && !/rgba\(0, 0, 0, 0\)/.test(bg); var kant = parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== "none"; return harBg || kant; };
  try {
    window.rodebutikGem = function () {}; window.haengGemAlle = function () {};
    try { await dashForsideTegn(); } catch (e) {} await new Promise(function (r) { setTimeout(r, 1500); });
    var R = document.querySelectorAll(".bs-hjem-c .hj-ramme, .bs-hjem-c .lv-foer, .bs-hjem-c #bsNuRes:not(:empty), .bs-hjem-c #bsInde:not(:empty), .bs-hjem-c #bsTodoHjem:not(:empty), .bs-hjem-c #bsTabel:not(:empty), .bs-hjem-c #bsKap:not(:empty)");
    /* 12/12 · DEN STØRSTE REGEL (11/12) vinder: Hjems afdelinger er hvide fliser med kant #DEDEDE og dyb skygge — kun en GRÅ flade er forbudt her (spærre HJEMRAMMER måler afdelingerne) */
    var graaFlade = function (el) { var bg = getComputedStyle(el).backgroundColor; return !!bg && bg !== "transparent" && !/rgba\(0, 0, 0, 0\)/.test(bg) && bg !== "rgb(255, 255, 255)"; };
    [].forEach.call(R, function (el) { if (!el.offsetWidth) return; n++; if (graaFlade(el)) fejl.push("Hjem-ramme " + (el.id || el.className).slice(0, 30) + " har grå flade"); });
    if (!n) fejl.push("ingen Hjem-afsnit fundet");
    VIRKSOMHEDSKODER.ZZHL = { virksomhed: "Lines Blomster", type: "kursus", forloeb: "YOU GOT THIS", oprettet: "2026-11-20" };
    var orig = window.ksYgtHent; window.ksYgtHent = async function (k) { var D; try { D = await orig(k); } catch (e) { D = null; } D = D || {}; D.skema = D.skema || []; D.logins = D.logins || []; D.publ = ["3-1", "3-2"]; D.titler = { "3-1": "Forstå Energibanken", "3-2": "Rundvisning i Energibanken" }; D.oevSt = { "3-1": { s: "udfoert", t: "2026-12-01T10:00:00Z" } }; D.opgaver = [{ id: "3-1" }]; return D; };
    try { KURSUS_MODULER.push({ id: "zzhl", lektioner: [{ id: "3-1", titel: "Forstå Energibanken", ovelse: [1] }, { id: "3-2", titel: "Rundvisning i Energibanken", ovelse: [1] }] }); } catch (e) {}
    window.__KS_OPG_LISTE = true; kundeSideVis("ZZHL"); await new Promise(function (r) { setTimeout(r, 2500); });
    var K = document.querySelectorAll(".ks2 .ks2-ramme"); var m = 0;
    [].forEach.call(K, function (el) { if (!el.offsetWidth) return; m++; if (graa(el)) fejl.push("kunde-ramme " + (el.id || "") + " har grå flade/kant"); });
    if (!m) fejl.push("ingen rammer på kundens side");
    var o = document.getElementById("ks2Opg");
    if (!o) fejl.push("Opgaver mangler på kundens side");
    else if (B >= 1000 && o.closest(".ks2-grid")) fejl.push("Opgaver står i en smal spalte (" + o.offsetWidth + " px)");
  } catch (e) { fejl.push("fejl: " + e.message); }
  console.log(fejl.length ? "SELE HJEMLAAS FEJL " + B + ": " + fejl.slice(0, 4).join(" · ") : "SELE HJEMLAAS OK " + B + ": " + n + " Hjem-afsnit og " + m + " kunde-rammer uden grå flade");
})();
