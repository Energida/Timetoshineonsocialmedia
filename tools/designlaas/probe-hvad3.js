/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* v3530+ · FELTET I EN TOM DAG: ÉT STED, UDEN MIKROFON, LYS BLÅT (Ida 8/12 om kalenderen i 2.3: »Vi låser før udgaven men fjern mikrofonen« · »kun 1 sted og kan du give den baggrundsfarve« · klik »1 · Lys blå«).
   Trin 3 i »Lav dit kontoudtog over det synlige forbrug«: 1) en tom dag har ÉT felt »Hvad lavede du her?« øverst (kl. 06), én time højt, hvidt med grå kant #DEDEDE og »Hvad lavede du her?« i grå #686868 (Ida 14/12: »hvad sker der for en million forskellige tekststørrelser ikl de blå??« — vælter »lys blå #F4F7FA med kant #C9DBE7, ingen mikrofon. 2) Det, hun skriver, gemmes som 06.00–07.00.
   3) Når dagen har en aktivitet, er feltet væk. 4) Kalenderen er ellers som før: hvid flise med skygge, ingen vandret rul. Køres som kunde på 390 og 1440; prøvens dag og aktivitet fjernes igen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var fnd = function () { return (KURSUS_LEKTIONER || []).find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === "synlig"; }); }); };
    try { oevelserFlet(); } catch (e) {}
    if (!fnd()) { try { KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { if (x.id === "3-3") x.titel = "Det synlige forbrug"; }); }); oevelserFlet(); } catch (e) {} }
    var l = fnd();
    if (!l) fejl.push("fandt ikke lektionen med opgaven »synlig«"); else {
      var id = l.id, glOev = LEK_OEV, glSet = KURSUS_SET[id], glTrin = KT_TRIN; l.video = l.video || "x";
      KT_TRIN = {}; visLektion(id); await V(1200); LEK_OEV = { id: id, trin: "spm", startet: true }; KURSUS_SET[id] = true; startOvelse(id); try { renderLektionVis(); } catch (e) {} await V(1000);
      ktTil(id, 3); await V(900);
      var dag = rdPlus(rdIdag(), -9), pl = function () { return document.getElementById("lekOevPlads"); };   /* en dato, prøven selv lægger ind og fjerner igen */
      KT_VAELG = "ny"; ktVaelgDato(dag); await V(900); KT_DAG_TLF = dag; try { rdTegn(); } catch (e) {} await V(700);
      var kol = pl() && pl().querySelector('.kok-krop .kok-dag[data-d="' + dag + '"]');
      if (!kol) fejl.push("prøvens tomme dag kom ikke frem i kalenderen"); else {
        if (typeof aktTil === "function" && aktTil()) {   /* 14/12: aktivitetsvalget tændt — den tomme dag har INGEN fri felter; et tryk kl. 6 åbner valget på 06.00, »Tilføj« laver aktiviteten 06.00–07.00, og den kan slettes igen */
          n++; if (kol.querySelector(".kok-klar, .kok-klar textarea")) fejl.push("den tomme dag har stadig det frie felt, som aktivitetsvalget erstatter");
          var H = ktH(), kr = kol.getBoundingClientRect(); kol.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: kr.left + kr.width / 2, clientY: kr.top + (6 - KT_FRA) * H + H / 2 })); await V(400);
          n++; if (!document.querySelector("#aktPop .akt-pop") || !AKT || AKT.fra !== 360) fejl.push("et tryk kl. 6 i den tomme dag åbner ikke aktivitetsvalget på 06.00");
          if (AKT) { aktKat(aktFaelles()[0].navn); await V(150); aktVaelg(0); await V(150); var af = document.getElementById("aktFelt"); if (af) { af.value = "PRØVE kl. seks"; aktFelt(); }
            var tk = [].find.call(document.querySelectorAll("#aktPop button"), function (b) { return b.textContent.trim() === "Tilføj"; }); if (tk) tk.click(); await V(900); }
          kol = pl().querySelector('.kok-krop .kok-dag[data-d="' + dag + '"]'); n++;
          var bl = kol && [].find.call(kol.querySelectorAll(".kok-fl"), function (e) { return /PRØVE kl\. seks/.test(e.textContent); });
          if (!bl) fejl.push("valget kl. 6 blev ikke til en aktivitet"); else {
            var kr2 = kol.getBoundingClientRect(), r2 = bl.getBoundingClientRect(), top2 = Math.round((r2.top - kr2.top) / H * 60 + KT_FRA * 60), bund2 = Math.round((r2.bottom - kr2.top) / H * 60 + KT_FRA * 60);
            if (Math.abs(top2 - 360) > 4 || Math.abs(bund2 - 420) > 4) fejl.push("aktiviteten står fra " + top2 + " til " + bund2 + " min (skal 06.00–07.00)");
            try { ktSlet(bl.getAttribute("data-id")); } catch (e) {} await V(700); }
        } else {
        var f = kol.querySelectorAll(".kok-klar textarea"); n++;
        var kl = [].map.call(f, function (e) { return e.id.split("_").pop(); }).join(",");
        if (kl !== "6") fejl.push("den tomme dag har felterne »" + kl + "« (skal være ét felt kl. 6)");
        [].forEach.call(f, function (e) { if (e.getAttribute("placeholder") !== "Hvad lavede du her?") fejl.push("et felt har pladsholderen »" + e.getAttribute("placeholder") + "«"); });
        if (kol.querySelector(".kok-klar button, .kok-klar svg")) fejl.push("der står en mikrofon i feltet i den tomme dag");
        var H = ktH(), kr = kol.getBoundingClientRect(); n++;
        [].forEach.call(kol.querySelectorAll(".kok-klar"), function (e, i) { var r = e.getBoundingClientRect(), skal = ([6][i] - KT_FRA) * H; if (Math.abs(r.top - kr.top - skal) > 3) fejl.push("feltet nr. " + (i + 1) + " står " + Math.round(r.top - kr.top) + " px nede (skal " + skal + ")"); if (r.height > H + 1) fejl.push("feltet nr. " + (i + 1) + " er " + Math.round(r.height) + " px højt (højst én time, " + H + ")"); });
        var bx = kol.querySelector(".kok-klar"); if (bx) { var cb = getComputedStyle(bx); n++; if (cb.backgroundColor !== "rgb(255, 255, 255)") fejl.push("feltet er ikke hvidt (" + cb.backgroundColor + ") — Ida 14/12: ingen lyseblå post"); if (cb.borderTopColor !== "rgb(222, 222, 222)") fejl.push("feltets kant er ikke den grå #DEDEDE (" + cb.borderTopColor + ")"); var ri = bx.querySelector(".kok-ramme"); if (ri && !/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(ri).backgroundColor) && getComputedStyle(ri).backgroundColor !== "rgb(255, 255, 255)") fejl.push("der står en farvet kasse inde i feltet"); }
        var m = document.getElementById("ktTom_" + dag + "_6");
        if (m) { m.focus(); await V(200); m.value = "PRØVE kl. seks"; ktGemAaben(false); await V(1200); n++;
          kol = pl().querySelector('.kok-krop .kok-dag[data-d="' + dag + '"]');
          var bl = kol && [].find.call(kol.querySelectorAll(".kok-fl"), function (e) { return /PRØVE kl\. seks/.test(e.textContent); });
          if (!bl) fejl.push("det skrevne blev ikke til en aktivitet"); else {
            (function () { var kr2 = kol.getBoundingClientRect(), r2 = bl.getBoundingClientRect(), top2 = Math.round((r2.top - kr2.top) / H * 60 + KT_FRA * 60), bund2 = Math.round((r2.bottom - kr2.top) / H * 60 + KT_FRA * 60);   /* fra 14/12 står tiden ikke i flisen (Ida) — måles på flisens plads i tidsgitteret */
              if (Math.abs(top2 - 360) > 4 || Math.abs(bund2 - 420) > 4) fejl.push("aktiviteten står fra " + top2 + " til " + bund2 + " min (skal 06.00–07.00)"); })();
            if (kol.querySelector(".kok-klar")) fejl.push("det tomme felt står der stadig, efter dagen har fået en aktivitet");
            try { ktSlet(bl.getAttribute("data-id")); } catch (e) {} await V(700); }
        }
        }
      }
      var fl = pl() && pl().querySelector(".kok-flise"); n++;
      if (!fl) fejl.push("trin 3 har ingen kalender"); else { var c = getComputedStyle(fl); if (c.backgroundColor !== "rgb(255, 255, 255)" || c.boxShadow === "none") fejl.push("kalenderens flise er ikke længere hvid med skygge (" + c.backgroundColor + ")"); }
      if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul på trin 3");
      try { ktFjernDag(dag); } catch (e) {} await V(600);
      KT_TRIN = glTrin; LEK_OEV = glOev; if (glSet === undefined) delete KURSUS_SET[id]; else KURSUS_SET[id] = glSet;
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE HVAD3 FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HVAD3 FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE HVAD3 OK " + innerWidth + ": en tom dag i 2.3 har ét hvidt felt med grå kant øverst uden mikrofon, og det skrevne gemmes som 06.00–07.00 (" + n + " tjek)");
})();
