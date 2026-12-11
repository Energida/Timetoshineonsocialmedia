/* FAVORITFLISERNE SOM MODULFLISERNE (Ida 11/12: »når jeg kommer ind på favoritter har sidens fliser et andet design!«): under »Favoritter« i Forløbet var lektionerne
   flade fliser i hele bredden (ca. 1620 på Idas skærm) med svag skygge, hjørner 18 og hjertet helt ude til højre; på telefonen rykket 14 ind. Rød chip havde et rødt (usynligt) hjerte.
   Som kunde på 390 og 1440 med prøvedata (tre moduler, tre favoritter, én med opgave): fliserne under »Favoritter« måles mod modulfliserne under »Alle lektioner« —
   samme bredde og venstrekant, samme skygge og hjørner, mindst samme højde, 12 imellem, hjertet inden for flisens luft, og hjertet i den valgte chip er hvidt.
   Kontakten FAV_FLISER tændes i prøven (slukket til Idas klik). Faldt på v3608 (uden kontakten), består med den. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var syn = function (s) { return [].filter.call(document.querySelectorAll(s), function (e) { return e.getClientRects().length; }); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    if (typeof FAV_FLISER !== "undefined") FAV_FLISER = true;
    var L = function (m, k, t) { var a = []; for (var i = 1; i <= k; i++) a.push({ id: m + "-" + i, titel: (t && t[i - 1]) || ("Lektion " + m + "." + i), video: "x.mp4" }); return a; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: true });
    var M = [["Modul 0 · Introduktion til forløbet", L(1, 5)], ["Modul 1 · Mennesket", L(2, 8, ["Din energi", "Dit nervesystem", "Dine grænser", "Hvorfor du siger ja, når du egentlig mener nej, og hvad det koster dig"])], ["Modul 2 · Energibanken", L(3, 8, ["Energibanken", "Farverne", "Det synlige forbrug"])]];
    KURSUS_MODULER.splice.apply(KURSUS_MODULER, [0, KURSUS_MODULER.length].concat(M.map(function (m) { return { titel: m[0], lektioner: m[1] }; })));
    try { KURSUS_MODULER[2].lektioner[2].ovelse = [{ type: "tekst", spm: "Skriv dit forbrug" }]; } catch (e) {}
    window.pubErPubliceret = function () { return true; }; window.lekModulLaastFor = function () { return false; }; YGT_START = datoDK(); try { Object.assign(YGT_DAG, YGT_DAG_STD); } catch (e) {}
    KURSUS_SET = {}; ["1-1", "1-2", "1-3", "1-4", "1-5", "3-1", "3-2", "3-3"].forEach(function (i) { KURSUS_SET[i] = true; }); OB_SKEMA = false;
    KURSUS_PREF.fav = { "3-3": true, "2-4": true, "1-2": true };
    window.kursusBlobGem = function () {}; window.kursusGemLocal = function () {};   /* intet gemmes */
    showTab(12); await V(1500);
    LEK_FAV_VIS = false; ftlTegnStille(); await V(500);
    var mod = syn("#forloebTidslinje .ftl2 > .ftl2-stor > .ftl2-kort, #forloebTidslinje .ftl2 > .ftl2-stor").filter(function (e) { return getComputedStyle(e).boxShadow !== "none"; })[0];
    if (!mod) { fejl.push("ingen modulflise under »Alle lektioner« at måle mod"); }
    else {
      var mb = mod.getBoundingClientRect(), mc0 = getComputedStyle(mod), mc = { boxShadow: mc0.boxShadow, borderTopLeftRadius: mc0.borderTopLeftRadius };   /* målene gemmes, før visningen tegnes om */
      LEK_FAV_VIS = true; ftlTegnStille(); await V(500);
      var fl = syn("#forloebTidslinje .ftl2 .lks-lek");
      if (fl.length !== 3) fejl.push("forventede 3 favoritfliser, fandt " + fl.length);
      fl.forEach(function (f, i) {
        var b = f.getBoundingClientRect(), c = getComputedStyle(f), nv = "flise " + (i + 1);
        n++; if (Math.abs(b.width - mb.width) > 1) fejl.push(nv + " er " + Math.round(b.width) + " bred, modulflisen " + Math.round(mb.width));
        n++; if (Math.abs(b.left - mb.left) > 1) fejl.push(nv + " starter ved " + Math.round(b.left) + ", modulflisen ved " + Math.round(mb.left));
        n++; if (c.boxShadow !== mc.boxShadow) fejl.push(nv + " har skyggen »" + c.boxShadow + "«, modulflisen »" + mc.boxShadow + "«");
        n++; if (c.borderTopLeftRadius !== mc.borderTopLeftRadius) fejl.push(nv + " har hjørner " + c.borderTopLeftRadius + ", modulflisen " + mc.borderTopLeftRadius);
        n++; if (b.height < (W >= 900 ? 80 : 64) - 0.5) fejl.push(nv + " er " + Math.round(b.height) + " høj, under modulflisens mindstehøjde");
        n++; if (c.backgroundColor !== "rgb(255, 255, 255)") fejl.push(nv + " har baggrunden " + c.backgroundColor);
        if (i < fl.length - 1) { n++; var g = fl[i + 1].getBoundingClientRect().top - b.bottom; if (Math.abs(g - 12) > 1) fejl.push("luften mellem flise " + (i + 1) + " og " + (i + 2) + " er " + Math.round(g) + ", skal være 12"); }
        var h = f.querySelector(".lek-favm"); n++;
        if (!h) fejl.push(nv + " har intet hjerte");
        else { var hb = h.getBoundingClientRect(), luft = W >= 900 ? 20 : 12; if (b.right - hb.right < luft - 1) fejl.push(nv + ": hjertet står " + Math.round(b.right - hb.right) + " fra kanten, skal være mindst " + luft); }
        var p = f.querySelector(".lks-oev-pil"); if (p && h) { n++; var gp = p.getBoundingClientRect().left - h.getBoundingClientRect().right; if (gp > 16) fejl.push(nv + ": pilen står " + Math.round(gp) + " fra hjertet"); }
      });
      var cs = syn("#forloebTidslinje .lek-favchip.valgt .lek-favchip-s svg")[0]; n++;
      if (!cs) fejl.push("den valgte Favoritter-chip har intet hjerte");
      else if (!/255,\s*255,\s*255/.test(getComputedStyle(cs).fill)) fejl.push("hjertet i den røde chip er " + getComputedStyle(cs).fill + ", skal være hvidt");
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE FAVFLISER FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE FAVFLISER FEJL " + W + ": " + fejl.length + " fund" : "SELE FAVFLISER OK " + W + ": favoritfliserne har modulflisernes bredde, kant, skygge, hjørner, højde og luft; hvidt hjerte i den røde chip (" + n + " tjek)");
}, 600);
