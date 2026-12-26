/* SLIDEMOBIL (REN FEJL, UX-tråden 23/12 i mobil-runden på live 3943; Le Chefs fordeling: »slide-redigeringen: Idas lås 22/12 (billedet altid synligt øverst og værktøjerne på én linje lige under,
   kun det valgte åbent, som i den story-editor …), mikrofon i tekstfelterne og intet trækhåndtag«).
   Fundet på 390 i karrusellens Fang dem (hooket) og Fasthold dem (slides): Tekster, feltet, »Note til billedet«, Skrift, Effekt og Farve stod åbne på én gang under billedet, så billedet rullede væk,
   mens kunden skrev; tekstfeltet og noten havde ingen mikrofon (låsen 20/11) og et synligt trækhåndtag.
   Spærre på telefonen (under 900): lige under billedet én værktøjslinje (Tekst · Billede · Note) på én række; intet åbent fra start; Tekst åbner kun feltet; Skrift/Effekt/Farve én ad gangen;
   samme værktøj igen lukker det; billede, linje og åbent værktøj står mellem appens faste top og bundmenuen. Alle bredder: mikrofon i tekstfeltet og noten, intet trækhåndtag.
   Skriver SELE SLIDEMOBIL OK/FEJL. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var t = function (ok, m) { n++; if (!ok) fejl.push(m); };
  var synlig = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); };
  var R = function (e) { return e.getBoundingClientRect(); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader","turOverlay","dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    var d = new Date(); d = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    IDEER.push({ id: "proeve-slidemobil", titel: "Prøvekarrusel til mobilen", type: "Karrusel", soejle: "", status: "Brief i gang", dato: d, brief: { format: "Karrusel", slides: ["3 ting du ikke vidste om uld", "Uld holder varmen, også når den er våd", "Vask den koldt"] } });
    openBriefSide("proeve-slidemobil"); await V(2200);
    var trin = function (re) { return [].filter.call(document.querySelectorAll("button"), function (b) { return b.getClientRects().length && re.test(b.textContent.trim()); })[0]; };
    var fri = function () {
      var top = 0, bund = innerHeight;
      [].forEach.call(document.querySelectorAll("body *"), function (x) {
        var c = getComputedStyle(x); if (c.position !== "fixed" || !x.getClientRects().length || c.visibility === "hidden" || parseFloat(c.opacity) === 0) return;
        var r = R(x); if (r.width < W * 0.6 || r.height < 30 || r.height > innerHeight * 0.5) return;
        if (r.top <= 2) top = Math.max(top, r.bottom); else if (r.bottom >= innerHeight - 2) { bund = Math.min(bund, r.top); [].forEach.call(x.querySelectorAll("*"), function (c) { if (!c.getClientRects().length) return; var q = R(c); if (q.height > 0 && q.width > 0) bund = Math.min(bund, q.top); }); }   /* bundmenuens øverste punkt er det røde plus (byggetråden 23/12) */
      });
      return [top, bund];
    };
    /* SLIDEMOBILUSTABIL (Fejltråden 26/12, faldt hos GitHub på 3983 og OPGPERSON-målegrenen: »1440: Fang dem: værktøjet står ikke fremme«): briefens klikvagt (briefKlikVagtStart,
       Ida 30/10) sluger ALLE tryk, til briefen har stået fremme i 450 ms — højst ca. 4,5 sek. efter åbningen. Vagten måler med requestAnimationFrame, og på en langsom maskine kom
       billederne så sent, at prøvens tryk efter faste 3,4 sek. blev slugt. Prøven venter nu på, at vagten er sluppet (tilstanden), før den trykker — som en kunde, der trykker igen.
       Selve kravet er uændret: står værktøjet ikke fremme efter trykket, falder prøven. */
    var vagtFri = async function () { for (var g = 0; g < 100; g++) { var r = Date.now() < BRIEF_KLIKVAGT ? BRIEF_KLIKVAGT - Date.now() : 0; if (r <= 0) return; await V(Math.min(200, r + 20)); } t(false, "briefens klikvagt slap aldrig (" + (BRIEF_KLIKVAGT - Date.now()) + " ms tilbage)"); };
    var sk = trin(/^Skriv$/); if (sk) { await vagtFri(); sk.click(); await V(1200); }   /* briefen kan åbne på Post-fanen */
    var STEDER = [["Fang dem", /^Fang dem$/, "kvHook"], ["Fasthold dem", /^Fasthold( dem)?$/, "kvRod"]];
    for (var s = 0; s < STEDER.length; s++) {
      var navn = STEDER[s][0], b = trin(STEDER[s][1]); if (!b) { t(false, navn + ": trinnet findes ikke"); continue; }
      await vagtFri(); b.click(); await V(1500);
      var rod = document.getElementById(STEDER[s][2]); if (!synlig(rod)) { t(false, navn + ": værktøjet står ikke fremme"); continue; }
      var aktiv = function () { var c = rod.querySelector("canvas#cvC"); return c ? (c.closest(".kv-kort") || c.closest(".kv-flise") || rod) : rod; };
      var ta = rod.querySelectorAll("textarea:not([hidden])");
      if (W < 900) {
        var ln = aktiv().querySelector(".kv-vaerk"), la = aktiv().querySelector(".kv-laerred");
        t(synlig(ln), navn + ": ingen værktøjslinje under billedet");
        if (!synlig(ln) || !la) continue;
        var vk = function (id) { return ln.querySelector('[data-vk="' + id + '"]'); };
        t(R(ln).top >= R(la).bottom - 1 && R(ln).top - R(la).bottom <= 16, navn + ": linjen står ikke lige under billedet (" + Math.round(R(ln).top - R(la).bottom) + " px)");
        t(["tekst", "billede", "note"].every(function (id) { return !!vk(id); }), navn + ": linjen mangler Tekst, Billede eller Note");
        var tops = [].map.call(ln.querySelectorAll(".kv-vk"), function (x) { return Math.round(R(x).top); }); t(tops.every(function (x) { return x === tops[0]; }), navn + ": linjen står i flere rækker");
        var aabne = function () { return [".kv-felt", ".kv-note-boks", "#cvPanel [data-kvs]", ".kv-billede", ".kv-foto"].reduce(function (a, q) { return a + [].filter.call(rod.querySelectorAll(q), synlig).length; }, 0); };
        t(aabne() === 0, navn + ": noget står åbent, før kunden har valgt et værktøj (" + aabne() + ")");
        vk("tekst").click(); await V(700); ln = aktiv().querySelector(".kv-vaerk");
        t(synlig(aktiv().querySelector(".kv-felt #cvTekst")), navn + ": Tekst åbner ikke tekstfeltet");
        t(![].some.call(rod.querySelectorAll(".kv-note-boks"), synlig), navn + ": noten står åben sammen med Tekst");
        t([].filter.call(rod.querySelectorAll("#cvPanel [data-kvs]"), synlig).length === 0, navn + ": Skrift/Effekt/Farve står åbne, før de er valgt");
        ["skrift", "effekt", "farve"].forEach(function () {});
        var und = function (id) { return aktiv().querySelector('.kv-under [data-kvu="' + id + '"]'); };
        t(!!und("skrift") && !!und("effekt") && !!und("farve"), navn + ": Tekst har ikke Skrift, Effekt og Farve at vælge imellem");
        if (und("skrift")) { und("skrift").click(); await V(500); var aab = [].filter.call(rod.querySelectorAll("#cvPanel [data-kvs]"), synlig).map(function (x) { return x.getAttribute("data-kvs"); }); t(aab.length === 1 && aab[0] === "skrift", navn + ": Skrift åbner ikke alene (" + aab.join(",") + ")"); }
        var sk1 = [].filter.call(rod.querySelectorAll("#cvPanel [data-kvs]"), synlig)[0]; t(!!sk1 && aktiv().contains(sk1), navn + ": Skrift står ikke inde i det aktive kort (som i storyen)");   /* 1:1 23/12: panelet stod under kortet */
        if (und("effekt")) { und("effekt").click(); await V(500); var aab2 = [].filter.call(rod.querySelectorAll("#cvPanel [data-kvs]"), synlig).map(function (x) { return x.getAttribute("data-kvs"); }); t(aab2.length === 1 && aab2[0] === "effekt", navn + ": Effekt åbner ikke alene (" + aab2.join(",") + ")"); }
        var f = fri(), la2 = aktiv().querySelector(".kv-laerred"), pn = [].filter.call(rod.querySelectorAll("#cvPanel [data-kvs]"), synlig)[0] || aktiv().querySelector(".kv-felt");
        t(R(la2).top >= f[0] - 1 && R(pn).bottom <= f[1] - 11, navn + ": billedet, linjen og det åbne værktøj står ikke på skærmen på én gang med 12 px luft til bundmenuen (billedet " + Math.round(R(la2).top) + "–" + Math.round(R(la2).bottom) + ", værktøjet til " + Math.round(R(pn).bottom) + "; fri flade " + Math.round(f[0]) + "–" + Math.round(f[1]) + ")");
        t(R(la2).width >= 112, navn + ": billedet er skrumpet under 112 px (" + Math.round(R(la2).width) + ")");
        /* 1:1 23/12: lang tekst — feltet vokser, billedet skal skrumpe med, så feltet ikke går under bundmenuen */
        if (und("effekt")) { und("effekt").click(); await V(500); }
        var ft = aktiv().querySelector("#cvTekst"); if (ft) { ft.value = "3 ting du ikke vidste om uld, og som gør, at du aldrig igen køber en trøje af plastik, selv om den er billig i dag"; ft.dispatchEvent(new Event("input", { bubbles: true })); await V(800);
          var f3 = fri(), la3 = aktiv().querySelector(".kv-laerred"), fe3 = aktiv().querySelector(".kv-felt");
          t(R(la3).top >= f3[0] - 1 && R(fe3).bottom <= f3[1] - 11, navn + ": med lang tekst står billedet og feltet ikke på skærmen med 12 px luft (billedet " + Math.round(R(la3).top) + "–" + Math.round(R(la3).bottom) + ", feltet til " + Math.round(R(fe3).bottom) + "; fri flade " + Math.round(f3[0]) + "–" + Math.round(f3[1]) + ")"); }
        vk("note").click(); await V(600);
        t([].some.call(rod.querySelectorAll(".kv-note-boks"), synlig) && !synlig(aktiv().querySelector(".kv-felt #cvTekst")), navn + ": Note åbner ikke alene");
        vk("note").click(); await V(600); t(aabne() === 0, navn + ": Note lukker ikke igen ved andet tryk");
        vk("tekst").click(); await V(600); vk("note").click(); await V(600);   /* felterne frem til mikrofon-tjekket */
      }
      [].forEach.call(rod.querySelectorAll(".kv-vaerk"), function (ln2) { var kk = ln2.closest(".kv-kort") || ln2.closest(".kv-flise"); if (kk && !kk.querySelector(".kv-note-boks")) t(!ln2.querySelector('[data-vk="note"]'), navn + ": Note står på et slide uden note (død knap)"); });   /* 1:1 23/12: hooket i Fasthold */
      t(document.querySelectorAll("#cvTekst").length <= 1 && document.querySelectorAll("#taleKnap_cvTekst").length <= 1, navn + ": #cvTekst findes " + document.querySelectorAll("#cvTekst").length + " gange — mikrofonen kan skrive i det skjulte felt");
      var felter = [aktiv().querySelector("#cvTekst"), [].filter.call(rod.querySelectorAll(".kv-note"), function (x) { return x.closest(".kv-note-boks") && (W >= 900 || synlig(x)); })[0]];
      if (W < 900) { vk("tekst").click(); await V(600); felter[0] = aktiv().querySelector("#cvTekst"); }
      felter.forEach(function (fe, k) {
        var nv = k ? "noten" : "tekstfeltet"; if (!fe) { t(false, navn + ": " + nv + " blev ikke fundet"); return; }
        var vaert = fe.closest(".ark-mik-vaert"), mik = vaert && vaert.querySelector('.ark-mik-felt[id="taleKnap_' + fe.id + '"]');
        t(!!mik, navn + ": " + nv + " har ingen mikrofon (låsen 20/11)");
        if (mik && mik.getClientRects().length && fe.getClientRects().length) { var tekstH = R(fe).right - parseFloat(getComputedStyle(fe).paddingRight) - (parseFloat(getComputedStyle(fe).borderRightWidth) || 0); t(tekstH <= R(mik).left + 1, navn + ": teksten i " + nv + " går ind under mikrofonen (teksten til " + Math.round(tekstH) + ", mikrofonen fra " + Math.round(R(mik).left) + ")"); }
        t(getComputedStyle(fe).resize === "none", navn + ": " + nv + " har et trækhåndtag");
      });
    }
    console.log("SELE SLIDEMOBIL " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek").replace(/["\\]/g, ""));
  } catch (e) { console.log("SELE SLIDEMOBIL FEJL " + W + ": prøven fejlede: " + (e && e.message)); }
}, 300);
