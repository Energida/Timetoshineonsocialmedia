/* BUD-LAASEN (LOVET Ida 20/9 kl. 21.50 efter v2149: »lav en gate som skal kontrolleres saa dette aldrig sker igen«).
   Et klikket bud er en liste af LOEFTER. Her staar de som maalinger, saa porten fejler, hvis eet mangler — paa 390 og 1440,
   med FULD forside (opslag, aftale, to-dos, Naeste skridt) og TOM forside. Koeres af koer.sh; skriver SELE BUD OK / SELE BUD FEJL.
   Buddet: Hjem = dagen, samme paa begge flader (RU7WwK18PTd2rkm4Y3Xp2b, Idas klik 20/9 kl. ~19.55). Nyt bud paa Hjem → ret loefterne her i SAMME commit. */
setTimeout(async function () {
  var vent = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = 0, F = function (t) { console.log("SELE BUD FEJL " + t); fejl++; };
  try {
    for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await vent(150);
    ["appLoader", "turOverlay", "dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); } catch (e) {}
    var tlf = innerWidth < 900;
    var iso = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    var synlig = function (e) { if (!e) return false; var q = e.getBoundingClientRect(); var c = getComputedStyle(e); return q.width > 0 && q.height > 0 && c.display !== "none" && c.visibility !== "hidden"; };
    var rod = function () { return tlf ? document.getElementById("hjemFacit") || document.querySelector(".hf-ark") : document.getElementById("screen3"); };
    var tegn = async function () { try { document.body.classList.remove("hjem-facit"); } catch (e) {} showTab(3); renderHome(); try { renderAftaler(); } catch (e) {} try { renderKundeOpgaver(); } catch (e) {} try { hjemFacitTegn(); } catch (e) {} try { hjemUgeTegn(); } catch (e) {} await vent(1500); };
    /* HJEM = UGESTRIMLEN OG DAGEN (Idas valg 25/9, bud 5 + djaevlens advokat STbDzj4hKY7tMKaZaJgWbJ) — de gamle loefter (I dag-listen, Kommende aktiviteter, Denne uge) er afloest i SAMME commit */
    /* NY FORSIDE (Ida 1.–2/12, tegning v129, DESIGNLÅS 2/12; Idas »Ja, læg 3499 ud«): løfterne er skrevet om i SAMME commit som forsiden.
       Ugen mandag–søndag med syv datofliser (i dag fyldt rød) · to pile på computeren (»Uge N« fjernet efter Idas »Ja, ud nu« 23/12) · »I dag« · »Det skal gøres« med rullemenu · »Kommende opslag«
       · telefonen i rækkefølgen strib, I dag, Det skal gøres, Kommende opslag · ingen vandret rulning. YOU GOT THIS-kunder før modul 8 ser deres egen forside (hfAktiv). */
    var maal = function (tilstand) {
      var r = document.querySelector(tlf ? ".hf.hf-tlf" : ".hf");
      if (!r || !synlig(r)) { F(tilstand + ": den nye forside (.hf) ikke fundet"); return; }
      var dage = [].filter.call(r.querySelectorAll(".hf-strib .hf-dag"), synlig);
      if (dage.length !== 7) F(tilstand + ": ugestrimlen har " + dage.length + " datofliser, ikke 7");
      var idag = r.querySelector(".hf-strib .hf-dag.idag");
      if (!idag) F(tilstand + ": i dag er ikke markeret"); else if (!/252,\s*36,\s*4/.test(getComputedStyle(idag).backgroundColor)) F(tilstand + ": i dag er ikke fyldt roed (" + getComputedStyle(idag).backgroundColor + ")");
      if (!tlf) {
        var sek = r.querySelector(".hf-uge-rk .hf-sek"); if (sek && /uge\s*\d+/i.test(sek.textContent)) F(tilstand + ": »Uge N« står stadig over ugen (VERSALUGE 2, Idas »Ja, ud nu« 23/12: ugenummeret fjernes helt)");
        var pile = [].filter.call(r.querySelectorAll(".hf-pile .hf-pil"), synlig); if (pile.length !== 2) F(tilstand + ": pilene ved ugen er " + pile.length + ", ikke 2");
      }
      var bl = { idag: r.querySelector(".hf-blok.hf-idag"), dsg: r.querySelector(".hf-blok.hf-dsg"), kop: r.querySelector(".hf-blok.hf-kop") };
      Object.keys(bl).forEach(function (k) { if (!synlig(bl[k])) F(tilstand + ": flisen " + k + " mangler"); });
      if (synlig(bl.dsg)) { var th = bl.dsg.querySelector(".hf-dh"); if (!th || th.textContent.trim() !== "Det skal gøres") F(tilstand + ": »Det skal gøres« mangler sin overskrift"); if (!synlig(bl.dsg.querySelector(".hf-dd"))) F(tilstand + ": rullemenuen i »Det skal gøres« mangler"); }
      if (synlig(bl.kop)) { var kh = bl.kop.querySelector(".hf-dh"); if (!kh || kh.textContent.trim() !== "Kommende opslag") F(tilstand + ": »Kommende opslag« mangler sin overskrift"); }
      /* HJOVK (Ida 25/12 via Le Chef: »Ja, følg billedet« — det godkendte billede hjovk-forside-3996): på telefonen står de fem i præcis denne orden: strib · I dag · Kommende opslag · Kommende aftaler · Det skal gøres. Alle fem skal stå der. */
      var hjo = typeof hjovkTil === "function" && hjovkTil();
      if (tlf && hjo) {
        var kafB = r.querySelector(".hf-blok.hf-kaf"), st = r.querySelector(".hf-strib");
        if (!synlig(kafB)) F(tilstand + ": flisen »Kommende aftaler« mangler");
        var rk5 = [st, bl.idag, bl.kop, kafB, bl.dsg];
        if (rk5.some(function (e) { return !synlig(e); })) F(tilstand + ": telefonen viser ikke alle fem: strib · I dag · Kommende opslag · Kommende aftaler · Det skal gøres");
        else { var tp = rk5.map(function (e) { return e.getBoundingClientRect().top; }); if (!(tp[0] < tp[1] && tp[1] < tp[2] && tp[2] < tp[3] && tp[3] < tp[4])) F(tilstand + ": telefonens rækkefølge er ikke strib · I dag · Kommende opslag · Kommende aftaler · Det skal gøres"); }
      }
      if (tlf && !hjo && synlig(bl.idag) && synlig(bl.dsg) && synlig(bl.kop)) {
        var s = r.querySelector(".hf-strib").getBoundingClientRect().top, a = bl.idag.getBoundingClientRect().top, b = bl.dsg.getBoundingClientRect().top, c = bl.kop.getBoundingClientRect().top;
        if (!(s < a && a < b && b < c)) F(tilstand + ": telefonens rækkefølge er ikke strib · I dag · Det skal gøres · Kommende opslag");
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) F(tilstand + ": siden ruller vandret (" + document.documentElement.scrollWidth + " > " + innerWidth + ")");
      if (tilstand === "fuld") {
        if (synlig(bl.idag) && !(bl.idag.querySelector(".hf-liste") && bl.idag.querySelector(".hf-liste").children.length)) F("fuld: »I dag« viser ikke dagens opslag");
        if (synlig(bl.kop) && !(bl.kop.querySelector(".hf-liste") && bl.kop.querySelector(".hf-liste").children.length)) F("fuld: »Kommende opslag« viser ingen opslag");
      } else {
        if (synlig(bl.idag) && !synlig(bl.idag.querySelector(".hf-tom"))) F("tom: »I dag« siger ikke, at dagen er tom");
        if (synlig(bl.kop) && !synlig(bl.kop.querySelector(".hf-tom, .hf-tomk"))) F("tom: »Kommende opslag« har ingen tom-tekst");
      }
    };
    /* FULD FORSIDE */
    var d0 = iso(0);
    IDEER.push({ id: "bud1", titel: "Gryderne er kommet", status: "Planlagt", dato: d0, soejle: "1A", format: "reel", brief: { tid: "10:00", hook: "x", caption: "y" }, hvem: [] });
    IDEER.push({ id: "bud2", titel: "Efterårets varme tæpper", status: "Planlagt", dato: iso(2), soejle: "2A", brief: {}, hvem: [] });
    window.__AFT_KLADDER = [{ dato: iso(4), tid: "09:00", titel: "Fotograf i butikken" }];
    OPGAVER.push({ id: "bo1", titel: "Ring til leverandøren", done: false, aktiv: true }, { id: "bo2", titel: "Skift prisskilte", done: false, aktiv: true });
    await tegn(); maal("fuld");
    /* TOM FORSIDE */
    IDEER.splice(0, IDEER.length); window.__AFT_KLADDER = []; OPGAVER.splice(0, OPGAVER.length); window.__OPG_AFLEDTE = [];
    await tegn(); maal("tom");
    console.log(fejl ? "SELE BUD FEJL i alt: " + fejl : "SELE BUD OK: Hjem holder buddets loefter paa " + innerWidth + " (fuld + tom forside)");
  } catch (e) { console.log("SELE BUD FEJL probe: " + e.message); }
}, 1200);
