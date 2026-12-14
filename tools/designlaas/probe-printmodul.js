/* PRINTET VISER DET, STUDIO VISER (Ida 14/12: »når jeg klikker print modul på modul 2 så synkrioniseres det ikke der står stadig det gamle 3.1?«). I Backstage: Energibankens
   lektioner med basens titler (»3.1 · …«, modulnøglen »Modul 3 · Energibanken«) printes med print modul, øko-print og print alle moduler. Overskrift, lektionsnumre, rækkefølge og
   modullinje skal være Studios (lekVisNr · kbuNavn · klipModulVisning · klipSortCmp), intet gammelt »3.x« eller »Modul 3«; en lektion, der står åben i redigering, printes med
   det, der står i felterne nu. Prøvedata i hukommelsen; printvinduet fanges, intet åbnes eller gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth;
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    var mod = KURSUS_MODULER.find(function (m) { return (m.lektioner || []).some(function (l) { return /^3-\d+$/.test(String(l.id)); }); });
    if (!mod) throw new Error("fandt ikke Energibankens modul");
    var leks = mod.lektioner.filter(function (l) { return /^3-\d+$/.test(String(l.id)); });
    var MK = "Modul 3 · Energibanken";
    var prv = leks.map(function (l, i) { return { id: "prv-pm-" + l.id, titel: l.id.replace("-", ".") + " · PRØVE " + (l.titel || l.id), modul: MK, sort_nr: i + 1, manus_tekst: "PRØVE manus " + l.id, manus_dele: null }; });
    var gl = KLIP_OPGAVER; KLIP_OPGAVER = (KLIP_OPGAVER || []).filter(function (o) { return klipModulGruppe(o.modul) !== "Modul 3"; }).concat(prv);
    var studieNr = function (o) { var lid = klipLekIdFor(o); return lid ? lekVisNr(lid) : ""; };
    var forvent = prv.slice().sort(klipSortCmp).map(function (o) { return studieNr(o) + " · " + kbuNavn(o); });
    var modulStudio = klipModulVisning({ modul: "Modul 3" });
    if (!/^Modul 2\b/.test(modulStudio)) fejl.push("Studio selv viser ikke Modul 2 for Energibanken (»" + modulStudio + "«) — prøven kan ikke måle");
    var fang = null;
    var glAab = window.manusPrintAabn; window.manusPrintAabn = function (html, t) { fang = { html: html, t: t }; }; try { manusPrintAabn = window.manusPrintAabn; } catch (e) {}
    var glOpen = window.open; window.open = function () { var buf = ""; return { document: { write: function (x) { buf += x; fang = { html: buf, t: "" }; }, close: function () {} }, focus: function () {}, print: function () {} }; };
    var tjek = function (navn, html) {
      var d = document.createElement("div"); d.innerHTML = html; var tekst = d.textContent.replace(/\s+/g, " ");
      var h1 = (d.querySelector("h1") || {}).textContent || "";
      if (h1.trim().indexOf(modulStudio) !== 0) fejl.push(navn + ": overskriften er »" + h1.trim() + "«, Studio viser »" + modulStudio + "«");
      if (/\bModul 3\b/.test(tekst)) fejl.push(navn + ": printet nævner stadig »Modul 3«");
      var h2 = Array.prototype.map.call(d.querySelectorAll("article h2, .oeko-spalter > .oeko-lek h2"), function (x) { return x.textContent.trim(); }).filter(function (x) { return /PRØVE/.test(x); });
      var lek = h2.slice(0, forvent.length);
      if (lek.join(" | ") !== forvent.join(" | ")) fejl.push(navn + ": lektionerne står som »" + lek.slice(0, 3).join(" | ") + " …«, Studio viser »" + forvent.slice(0, 3).join(" | ") + " …«");
      if (/(^|\s)3\.\d+ · PRØVE/.test(tekst)) fejl.push(navn + ": printet har stadig det gamle nummer »3.x«");
    };
    fang = null; printModul("Modul 3"); if (!fang) fejl.push("print modul gav intet"); else tjek("print modul", fang.html);
    fang = null; printModulOeko("Modul 3"); if (!fang) fejl.push("øko-print gav intet"); else tjek("øko-print", fang.html);
    fang = null; var blok = printModulBlok("Modul 3", true); tjek("print alle moduler", blok);
    /* den åbne lektion printes med det, der står i felterne nu */
    var o0 = prv[0]; o0.manus_dele = { hook: "PRØVE gammel hook" };
    var glBid = KLIP_BRIEF_ID, glSt = KLIP_BRIEF_STRUKTUR, glL = window.kbDeleLaes;
    KLIP_BRIEF_ID = o0.id; KLIP_BRIEF_STRUKTUR = true; window.kbDeleLaes = function () { return { hook: "PRØVE ny hook skrevet lige nu" }; }; try { kbDeleLaes = window.kbDeleLaes; } catch (e) {}
    fang = null; printModul("Modul 3");
    if (!fang || fang.html.indexOf("PRØVE ny hook skrevet lige nu") < 0) fejl.push("print modul tog ikke det, der står i den åbne lektions felter nu");
    if (fang && fang.html.indexOf("PRØVE gammel hook") > -1) fejl.push("print modul printede den gamle tekst for den åbne lektion");
    KLIP_BRIEF_ID = glBid; KLIP_BRIEF_STRUKTUR = glSt; window.kbDeleLaes = glL; try { kbDeleLaes = glL; } catch (e) {}
    window.manusPrintAabn = glAab; try { manusPrintAabn = glAab; } catch (e) {} window.open = glOpen; KLIP_OPGAVER = gl;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (x) { console.log("SELE PRINTMODUL FEJL " + B + ": " + x); });
  console.log("SELE PRINTMODUL " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + B);
})();
