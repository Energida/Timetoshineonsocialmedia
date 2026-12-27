/* BRIEFNYSVAR · KUNDENS SVAR GÅR ALDRIG TABT I DEN NYE MOBILBRIEF (Idas regel »kundens svar må aldrig gå tabt«; sikkerhedsløfte 1, 45 og 48; Le Chef 28/12: egen prøve, BRIEFNY står urørt).
   Med BRIEFMOBIL_NY_TAENDT tændt i siden: skriv i hvert felt på Idéen, Fang dem (Reel) og Handle kort for kort (tryk på rækken, skriv, »Næste«; også i kort, der lukkes igen),
   efter hvert »Næste« står de skrevne tekster i BRIEF_STATE og i det, der sendes med ideUpdate, og ingen anden nøgle er blevet tom; »Captionen er allerede skrevet« til og fra;
   trin frem og tilbage via stregerne; »Gem ændringer« sender hver tekst (også fra lukkede og skjulte felter); briefen lukkes med ‹ og åbnes igen, og hvert felt har sin tekst.
   Modprøvet: falder, når et kort, der lukkes, mister teksten i sit felt (selen med indsprøjtet tømning); består på 33b78836+. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth, H = innerHeight;
  var tjek = function (ok, tekst) { n++; if (!ok) fejl.push(tekst); return ok; };
  var vis = function (e) { if (!e || !e.getClientRects().length) return false; for (var a = e; a && a !== document.documentElement; a = a.parentElement) { var c = getComputedStyle(a); if (c.display === "none" || c.visibility === "hidden" || c.opacity === "0") return false; } var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0; };
  var R = function (e) { return e.getBoundingClientRect(); };
  var navn = function (e) { return "»" + String(e.innerText || e.value || e.getAttribute("aria-label") || e.className || e.tagName).trim().replace(/\s+/g, " ").slice(0, 28) + "«"; };
  var C = function () { return document.querySelector(".content"); };
  var top0 = async function () { window.scrollTo(0, 0); var c = C(); if (c) c.scrollTop = 0; await V(400); };
  var bund = async function () { var c = C(); if (c) c.scrollTop = c.scrollHeight; await V(400); };
  var N = function () { return document.querySelector("#briefSideNav > .dbtn.primary"); };
  /* Ida 27/12: »De skal være 4 kantede sysmboler og ikke lyseblå« — intet symbolfelt i den nye brief er rundt eller lyseblåt */
  var symTjek = function (rod, tag) { if (!rod) return; [].forEach.call(rod.querySelectorAll("*"), function (e) { if (!vis(e) || !e.querySelector("svg, img")) return; var q = R(e); if (q.width < 20 || q.width > 72 || Math.abs(q.width - q.height) > 4) return; if (e.matches(".ark-kryds, .b3-prik, .htg-send, .cover-tilbage, [aria-label*=Luk]")) return; var c = getComputedStyle(e), m = c.backgroundColor.match(/rgba?\((\d+), (\d+), (\d+)(, ([\d.]+))?/); var fyldt = m && !(m[5] !== undefined && +m[5] === 0), hvid = m && +m[1] === 255 && +m[2] === 255 && +m[3] === 255; var kant = parseFloat(c.borderTopWidth) > 0 || /0px 0px 0px 1px/.test(c.boxShadow); if (!(fyldt || kant)) return; var rund = /50%/.test(c.borderTopLeftRadius) || parseFloat(c.borderTopLeftRadius) >= q.width / 2 - 1; tjek(!rund && (!fyldt || hvid), tag + ": symbolfeltet " + navn(e) + " [" + String(e.className).split(" ")[0] + "] er " + (rund ? "rundt " : "") + (fyldt && !hvid ? "med baggrund " + c.backgroundColor : "") + " (skal være firkantet og hvidt, hjørne 14, 1 px #DEDEDE)"); }); };
  var GEM = function () { var g = document.querySelector("#briefSideNav > .bsd-gem"); return vis(g) ? g : null; };
  var TITEL = "Sådan bruger du vores nye julekalender til at skabe mere salg i butikken";
  var ALLE = { fakta: function () { b3Vaelg("skriv"); briefProcesTrin(0); }, ideen: function () { b3Vaelg("skriv"); briefProcesTrin(1); }, fang: function () { b3Vaelg("skriv"); briefProcesGaa(1); }, fasthold: function () { b3Vaelg("skriv"); briefProcesGaa(2); }, handle: function () { b3Vaelg("skriv"); briefProcesGaa(3); } };
  var gaa = async function (t) { try { ALLE[t](); } catch (e) { fejl.push(t + ": kunne ikke gå til trinnet (" + e.message + ")"); } await V(1500); try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} await top0(); await V(300); };
  var luk = async function () { if (!document.body.classList.contains("brief-aaben")) return; var k = document.querySelector("#screen7 .mb-baand > .cover-tilbage"); if (k && k.getClientRects().length) { k.click(); await V(1500); } };
  var aaben = async function (id) { await luk(); await V(300); openBriefSide(id); await V(3000); document.querySelectorAll("#turOverlay,.tur-slor,#turKort,#nyVersion,#dagensKort").forEach(function (e) { e.remove(); }); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    window.ideUpdate = function (id, q) { var x = IDEER.find(function (y) { return y.id === id; }); if (x) Object.assign(x, q || {}); return Promise.resolve(true); };
    IDEER.push({ id: "bny1", titel: TITEL, soejle: "Produkt", type: "Reel", status: "Brief i gang", dato: "2026-12-29", brief: { format: "Reel", platform: ["Instagram"] } });
    IDEER.push({ id: "bny2", titel: TITEL, soejle: "Produkt", type: "Reel", status: "Brief i gang", dato: "2026-12-29", brief: { format: "Reel", platform: ["Instagram"], beskrivelse: "Vi viser julekalenderen i butikken: 24 låger med små overraskelser fra vores egne hylder, og hvordan kunden hver dag kan vinde en af dem.", udbytte: "At der er noget nyt at komme efter hver dag i december, og at det er sjovt at kigge forbi.", maal: "Flere besøg i butikken i december og flere, der følger med på Instagram.", cta: "Kom forbi butikken", hookTekst: "Har du set vores julekalender?", hookTekstListe: ["Har du set vores julekalender?"], hookTekstValgt: 0, klip: [{ ser: "Annette åbner dagens låge ved disken", tekst: "Har du set vores julekalender?", siger: "I dag gemmer der sig noget helt særligt bag låge 7" }, { ser: "Nærbillede af gaven", tekst: "Låge 7", siger: "Kom ind og vær med" }], caption: "Bag hver låge i vores julekalender gemmer der sig en lille overraskelse fra butikken. Kig forbi og vær med hver dag frem til jul." } });
    var kontakt = true; try { if (typeof BRIEFMOBIL_NY_TAENDT === "undefined") throw 0; } catch (e) { kontakt = false; }
    tjek(kontakt, "kontakten BRIEFMOBIL_NY_TAENDT findes ikke");

    if (W >= 900) { tjek(true, "computeren: rundturen gælder kun telefonen"); } else {
      try { BRIEFMOBIL_NY_TAENDT = true; } catch (e) {}
      await aaben("bny1"); await top0();
      if (tjek(document.body.classList.contains("bmn-paa"), "skallen er væk: body.bmn-paa står ikke i en åben brief på telefonen med kontakten tændt")) {
        var gvc = function () { return [].find.call(document.querySelectorAll('#briefWrap [data-genvej="egenCaption"]'), vis); };
        var gvTryk = async function (e) { var c5 = C(); c5.scrollTop = Math.max(0, c5.scrollTop + R(e).top - 200); await V(400); var q = R(e), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (h) h.click(); await V(1500); };
        /* RUNDTUR (Idas regel: kundens svar må aldrig gå tabt; løfte 1, 45 og 48): skriv i hvert felt på Idéen, Fang dem og Handle kort for kort,
           brug »Captionen er allerede skrevet« til og fra, skift trin via stregerne, tryk »Gem ændringer«, luk med ‹ og åbn igen — hver tekst står der stadig */
        await V(400); await aaben("bny1"); var rtSkrevet = {}, rtTrin = {}, rtSidste = null, rtN = 0;
        var rtOrig = window.ideUpdate; window.ideUpdate = function (id, q) { if (id === "bny1") { try { rtSidste = JSON.parse(JSON.stringify(q || {})); } catch (e) {} } return rtOrig.apply(this, arguments); };
        var rtFelter = function (rod) { return [].filter.call((rod || document).querySelectorAll("#briefWrap textarea[id^='bf_'], #briefWrap input[id^='bf_'][type='text'], #briefWrap input[id^='bf_']:not([type])"), function (f) { return vis(f) && !f.readOnly && !f.disabled && !/^bf_(htg|dato|tid|optagedag)/.test(f.id); }); };
        var rtSkriv = function (f, t) { var tekst = "RT" + (++rtN) + " " + f.id + " skrevet af kunden"; f.focus(); f.value = tekst; f.dispatchEvent(new Event("input", { bubbles: true })); f.dispatchEvent(new Event("change", { bubbles: true })); rtSkrevet[f.id] = tekst; rtTrin[f.id] = t; return tekst; };
        var rtTom = function (o) { var u = {}; Object.keys(o || {}).forEach(function (k) { var v = o[k]; if (v !== null && v !== undefined && v !== "" && v !== false && !(Array.isArray(v) && !v.length)) u[k] = 1; }); return u; };
        var rtTjekTom = function (foer, hvor) { var nu = BRIEF_STATE || {}; Object.keys(foer).forEach(function (k) { var v = nu[k]; tjek(v !== null && v !== undefined && v !== "" && !(Array.isArray(v) && !v.length), W + " rundtur " + hvor + ": nøglen »" + k + "« blev tom"); }); };
        var rtTrinListe = ["ideen", "fang", "handle"];
        for (var rti = 0; rti < rtTrinListe.length; rti++) { var rtt = rtTrinListe[rti]; await gaa(rtt); var rtSide = BRIEF_SIDE_AKTIV + ":" + BRIEF_TRIN_AKTIV;
          for (var rtk = 0; rtk < 14; rtk++) {
            var oa = [].find.call(document.querySelectorAll("#briefWrap .bmn-kort.bmn-aaben"), vis); if (!oa) { var luk1 = [].find.call(document.querySelectorAll("#briefWrap .bmn-kort:not(.bmn-aaben)"), function (k) { return vis(k) && rtFelter(k).some(function (f) { return !rtSkrevet[f.id]; }); }); if (!luk1) break; var lq = R(luk1), lh = document.elementFromPoint(lq.left + 30, lq.top + 20); if (lh) lh.click(); await V(900); continue; }
            var nyeT = rtFelter(oa).filter(function (f) { return !rtSkrevet[f.id]; }).map(function (f) { return [f.id, rtSkriv(f, rtt)]; }); await V(200);
            var foerTom = rtTom(BRIEF_STATE); var nk5 = N(); if (!nk5 || !/^Næste$/.test(String(nk5.textContent || "").trim())) break;
            nk5.click(); await V(1500);
            nyeT.forEach(function (x) { var js = JSON.stringify(BRIEF_STATE || {}), jp = JSON.stringify(rtSidste || {}); tjek(js.indexOf(x[1]) > -1, W + " rundtur " + rtt + ": efter »Næste« står »" + x[0] + "« ikke i BRIEF_STATE"); tjek(jp.indexOf(x[1]) > -1, W + " rundtur " + rtt + ": efter »Næste« står »" + x[0] + "« ikke i det, der sendes (ideUpdate)"); });
            rtTjekTom(foerTom, rtt + " efter »Næste«");
            if (BRIEF_SIDE_AKTIV + ":" + BRIEF_TRIN_AKTIV !== rtSide) break; }
          /* et lukket kort, der endnu ikke er skrevet i: tryk på det og skriv */
          if (BRIEF_SIDE_AKTIV + ":" + BRIEF_TRIN_AKTIV !== rtSide) await gaa(rtt);
          for (var rtl = 0; rtl < 6; rtl++) { var lk = [].find.call(document.querySelectorAll("#briefWrap .bmn-kort"), function (k) { return vis(k) && rtFelter(k).some(function (f) { return !rtSkrevet[f.id]; }); }); if (!lk) break; if (!lk.classList.contains("bmn-aaben")) { var kq7 = R(lk), kh7 = document.elementFromPoint(kq7.left + 30, kq7.top + 20); if (kh7) kh7.click(); await V(900); } rtFelter(lk).filter(function (f) { return !rtSkrevet[f.id]; }).forEach(function (f) { rtSkriv(f, rtt); }); await V(300); } }
        tjek(Object.keys(rtSkrevet).length >= 6, W + " rundtur: kun " + Object.keys(rtSkrevet).length + " felter blev skrevet i (" + Object.keys(rtSkrevet).join(",") + ")");
        /* genvejen til og fra på Handle, og trin frem og tilbage via stregerne */
        await gaa("handle"); var rtG = gvc(); if (rtG) { await gvTryk(rtG); rtG = gvc(); if (rtG) await gvTryk(rtG); } tjek(!BRIEF_STATE.egenCaption, W + " rundtur: »Captionen er allerede skrevet« stod stadig til efter to tryk");
        var streg = function (i) { var b = [].filter.call(document.querySelectorAll("#b3Trin .b3-ts"), vis)[i]; if (b) b.click(); return !!b; };
        var foerStreg = rtTom(BRIEF_STATE); tjek(streg(1), W + " rundtur: stregen til Idéen findes ikke"); await V(1300); streg(3); await V(1300); streg(0); await V(1300); streg(4); await V(1500); rtTjekTom(foerStreg, "efter stregerne");
        /* »Gem ændringer« på Handle */
        var rk9 = N(); tjek(rk9 && /^Gem ændringer$/.test(String(rk9.textContent || "").trim()), W + " rundtur: den røde knap på Handle hedder ikke »Gem ændringer«"); rtSidste = null; if (rk9) { rk9.click(); await V(1800); }
        tjek(!!rtSidste, W + " rundtur: »Gem ændringer« sendte intet (ideUpdate blev ikke kaldt)");
        Object.keys(rtSkrevet).forEach(function (id) { var t = rtSkrevet[id]; tjek(JSON.stringify(BRIEF_STATE || {}).indexOf(t) > -1, W + " rundtur: efter »Gem ændringer« mangler »" + id + "« i BRIEF_STATE"); tjek(JSON.stringify(rtSidste || {}).indexOf(t) > -1, W + " rundtur: efter »Gem ændringer« mangler »" + id + "« i det, der sendes"); });
        /* luk med ‹, åbn igen: hvert felt har sin tekst */
        await luk(); await V(500); openBriefSide("bny1"); await V(3000);
        for (var rtj = 0; rtj < rtTrinListe.length; rtj++) { await gaa(rtTrinListe[rtj]); Object.keys(rtSkrevet).forEach(function (id) { if (rtTrin[id] !== rtTrinListe[rtj]) return; var f = document.getElementById(id); tjek(f && f.value === rtSkrevet[id], W + " rundtur: efter ‹ og genåbning står »" + id + "« " + (f ? "med »" + String(f.value).slice(0, 30) + "«" : "ikke på trinnet") + " (skal »" + rtSkrevet[id] + "«)"); }); }
        window.ideUpdate = rtOrig;
      }
      try { BRIEFMOBIL_NY_TAENDT = false; } catch (e) {}
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 40).forEach(function (f) { console.log("SELE BRIEFNYSVAR FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE BRIEFNYSVAR FEJL " + W + ": " + fejl.length + " fund af " + n : "SELE BRIEFNYSVAR OK " + n + " " + W + ": kundens svar holder hele rundturen (" + W + "×" + H + ", " + n + " tjek)");
})();
