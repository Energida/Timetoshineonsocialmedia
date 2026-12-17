/* SVAR PÅ IDAS BESKED · BACKSTAGE (Idas klik 15/12 via Le Chef): kundens svar (fra: kunde) står i Backstages Indbakke som »Fra {kunde}« med »Svar« og tæller på Indbakkens tal.
   Intet hentes eller gemmes: BF3_BESKEDER lægges i hukommelsen. Slukket: tallet er uændret. Tændt (YGT_SVAR_ALLE): en samtale, hvor kunden skrev sidst, tæller 1; svarer Ida, tæller den 0. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var tal = function () { var b = document.querySelector("[data-doer-m=indbakke] .dsb-badge, #dsbIndKnap .dsb-badge"); return b ? (parseInt(b.textContent, 10) || 0) : -1; };
  var glAlle;
  try {
    try { dagensKortLuk(); } catch (e) {}
    var K = "PRVSVAR";
    try { VIRKSOMHEDSKODER[K] = { virksomhed: "Prøvekunde Svar", aktiv: true, pakke: "detaildrift" }; } catch (e) {}
    window.rodebutikHent = async function () {}; RODEBUTIK = []; window.__VENTER = []; window.__RODE_HENTET = true; window.__VENTER_HENTET = true; window.__BF3_BESKEDER_HENTER = false; window.__IB_UP_HENTET = true; if (!Array.isArray(window.__AKT_FS)) window.__AKT_FS = [];   /* listerne regnes som hentet (IBTAL: tallet tegnes først, når alle tre er hentet) */
    BF3_BESKEDER = [{ kode: K, id: "b1", t: "SVARBS fra Ida", af: "Ida", dato: "2026-12-15" }, { kode: K, id: "k2", t: "SVARBS fra kunden", af: "Prøve", fra: "kunde", svarPaa: "b1", dato: "2026-12-15" }];
    tjek(typeof YGT_SVAR_ALLE !== "undefined", "kontakten YGT_SVAR_ALLE findes ikke");
    glAlle = (typeof YGT_SVAR_ALLE !== "undefined") ? YGT_SVAR_ALLE : undefined;
    if (glAlle !== undefined) YGT_SVAR_ALLE = false;
    bsIndbakkeBadge(); var slukket = tal();
    tjek(slukket !== -1, "Indbakkens tal findes ikke i menuen — prøven måler ikke det, den skal");
    if (typeof YGT_SVAR_ALLE !== "undefined") YGT_SVAR_ALLE = true;
    bsIndbakkeBadge(); var taendt = tal();
    tjek(taendt === slukket + 1, "tændt: kundens svar tæller ikke på Indbakkens tal (slukket " + slukket + ", tændt " + taendt + ")");
    BF3_BESKEDER.push({ kode: K, id: "b3", t: "SVARBS Idas svar", af: "Ida", dato: "2026-12-15" });
    bsIndbakkeBadge(); tjek(tal() === slukket, "tændt: samtalen tæller stadig, efter Ida har svaret (" + tal() + ")");
    BF3_BESKEDER.pop();
    try { visDashSide("indbakke"); } catch (e) {} await V(600);
    try { await indbakkeTegn(); } catch (e) {} await V(900);
    var ib = document.getElementById("bsIndbakke"), tx = (ib && ib.textContent) || "";
    tjek(/SVARBS fra kunden/.test(tx), "kundens svar står ikke i Backstages Indbakke");
    var fl = ib && [].find.call(ib.querySelectorAll("*"), function (e) { return e.children.length < 40 && /SVARBS fra kunden/.test(e.textContent) && /Fra Prøvekunde Svar|Prøvekunde Svar/.test(e.textContent) && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 260; });
    tjek(!!fl, "kundens svar står ikke med kundens navn i Backstages Indbakke");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { if (glAlle !== undefined) YGT_SVAR_ALLE = glAlle; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE YGTSVARBS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE YGTSVARBS FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE YGTSVARBS OK " + innerWidth + ": " + n + " tjek (kundens svar står i Backstages Indbakke og tæller på tallet)");
}, 3000);
