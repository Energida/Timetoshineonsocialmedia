/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* v3530+ · EKSEMPLET I 2.3 ER UMISKENDELIGT ET EKSEMPEL (Ida 8/12 efter tre testkunder: »det skal være MEGET tydeligere at det er et eksempel« · »kunden skal kunne se flere ting så de forstår at alt skal med … måske rød flise« · klik »Ja, sådan« og »Ja, læg det ud«).
   Trin 2 i »Lav dit kontoudtog over det synlige forbrug«: 1) rød ramme og rødt bånd med »Eksempel på et kontoudtog« i hvidt (Idas ord 14/12; før »Eksempel«). 2) Ingen felter er fjernet: »Hvem kan se dit svar«, de tre datoer og alle blokke med tid og tekst står der.
   3) Hele dagen ses lavt (højst 620 px), ingen blok er skåret over, ingen vandret rul. 4) Kundens egen kalender på trin 3 har hverken rød ramme eller bånd. Køres som kunde på 390 og 1440; intet gemmes (trinnet sættes tilbage). */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, R = "rgb(252, 36, 4)";
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var fnd = function () { return (KURSUS_LEKTIONER || []).find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === "synlig"; }); }); };
    try { oevelserFlet(); } catch (e) {}
    if (!fnd()) { try { KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { if (x.id === "3-3") x.titel = "Det synlige forbrug"; }); }); oevelserFlet(); } catch (e) {} }   /* testkopiens kursus har ikke lektionens rigtige titel: opgaven flettes på titlen */
    var l = fnd();
    if (!l) fejl.push("fandt ikke lektionen med opgaven »synlig«"); else {
      var id = l.id, glOev = LEK_OEV, glSet = KURSUS_SET[id], glTrin = KT_TRIN; l.video = l.video || "x";
      KT_TRIN = {}; visLektion(id); await V(1200); LEK_OEV = { id: id, trin: "spm", startet: true }; KURSUS_SET[id] = true; startOvelse(id); try { renderLektionVis(); } catch (e) {} await V(1000);
      ktTil(id, 2); await V(900);
      var pl = document.getElementById("lekOevPlads"), fl = pl && pl.querySelector(".kok-flise-eks"), bd = pl && pl.querySelector(".kok-eks-baand");
      if (!fl) fejl.push("trin 2 har ingen eksempelflise (.kok-flise-eks)"); else {
        var c = getComputedStyle(fl), q = fl.getBoundingClientRect(); n++;
        if (c.borderTopColor !== R || c.borderLeftColor !== R || parseFloat(c.borderTopWidth) < 1) fejl.push("eksemplets ramme er ikke rød (" + c.borderTopColor + " " + c.borderTopWidth + ")");
        if (c.boxShadow !== "none") fejl.push("eksemplet har skygge som kundens egen kalender");
        if (!bd) fejl.push("båndet med ordet mangler"); else { var b = getComputedStyle(bd); n++;
          if (bd.textContent.trim() !== "Eksempel på et kontoudtog") fejl.push("båndet siger »" + bd.textContent.trim() + "«");
          if (b.backgroundColor !== R) fejl.push("båndet er ikke rødt (" + b.backgroundColor + ")");
          if (b.color !== "rgb(255, 255, 255)") fejl.push("ordet i båndet er ikke hvidt (" + b.color + ")");
          if (bd.getBoundingClientRect().height < 36) fejl.push("båndet er kun " + Math.round(bd.getBoundingClientRect().height) + " px højt"); }
        if (!pl.querySelector(".lsi-hvem")) fejl.push("»Hvem kan se dit svar« er fjernet fra eksemplet");
        var top = fl.querySelectorAll(".kok-hov .kok-dh"); if (top.length !== 3) fejl.push(top.length + " datoer i eksemplets top (skal 3)");
        var bl = fl.querySelectorAll(".kok-fl"), mind = innerWidth < 900 ? 9 : 30; n++;
        if (bl.length < mind) fejl.push("kun " + bl.length + " blokke i eksemplet (skal mindst " + mind + ")");
        var kr = fl.querySelector(".kok-krop").getBoundingClientRect();
        [].forEach.call(bl, function (e) { var r = e.getBoundingClientRect(); if (r.bottom > kr.bottom + 1 || r.top < kr.top - 1) fejl.push("blokken »" + e.textContent.slice(0, 30) + "« er skåret over"); if (!e.querySelector(".kok-t") || !e.querySelector(".kok-t").textContent.trim()) fejl.push("en blok mangler tekst"); });
        var sidste = fl.querySelector(".kok-krop .kok-gut .kok-kl:last-child"); if (!sidste || sidste.textContent.trim() !== "21.00") fejl.push("eksemplet viser ikke hele dagen til kl. 22");
        if (q.height > 620) fejl.push("eksemplet er " + Math.round(q.height) + " px højt (højst 620)");
        if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul på trin 2");
        /* Le Chef for Ida 14/12: ingen klokkeslæt i eksemplets fliser og ingen tekst skåret af med »…«; datoerne uden versaler */
        var syn = function (e) { var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden"; };
        var tid = [].filter.call(document.querySelectorAll(".kok-flise-eks .kok-fl .kok-tid"), syn); if (tid.length) fejl.push("eksemplets fliser viser klokkeslæt (" + tid.length + ")");
        [].forEach.call(document.querySelectorAll(".kok-flise-eks .kok-fl"), function (fl) { [].forEach.call(fl.querySelectorAll("*"), function (e) { if (!syn(e) || e.children.length) return; var cs = getComputedStyle(e); if ((cs.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) || /…$/.test(e.textContent.trim())) fejl.push("eksemplets tekst »" + fl.textContent.trim() + "« er skåret af med »…«"); }); });
        [].forEach.call(document.querySelectorAll(".kok-dh .uge-dn"), function (e) { var t = String(e.innerText || "").trim(); if (syn(e) && /^[A-ZÆØÅ]{2,}$/.test(t)) fejl.push("eksemplets datohoved »" + t + "« står med versaler"); });
      }
      ktTil(id, (typeof KT_VEJL2 !== "undefined" && KT_VEJL2 ? 4 : 3)); await V(900); pl = document.getElementById("lekOevPlads"); n++;   /* kundens egen kalender: side 4 med KT_VEJL2 (tændt 14/12) */
      if (pl && pl.querySelector(".kok-flise-eks, .kok-eks-baand")) fejl.push("kundens egen kalender på trin 3 har eksemplets røde ramme eller bånd");
      var egen = pl && (pl.querySelector(".kok-flise") || (pl.querySelector(".kt-start, .kt-vejl-start") ? pl : null));   /* 14/12: med 0 dage er trin 3 den tomme start (kun »Tilføj dag«, probe-kttom.js) */ if (!egen) fejl.push("trin 3 har ingen kalender"); else if (getComputedStyle(egen).borderTopColor === R) fejl.push("kundens egen kalender har rød ramme");
      KT_TRIN = glTrin; LEK_OEV = glOev; if (glSet === undefined) delete KURSUS_SET[id]; else KURSUS_SET[id] = glSet;
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE EKSEMPEL23 FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE EKSEMPEL23 FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE EKSEMPEL23 OK " + innerWidth + ": eksemplet i 2.3 står i rød ramme med rødt bånd, hele dagen ses, ingen felter mangler, og kundens egen kalender er uden rødt (" + n + " tjek)");
})();
