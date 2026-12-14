/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
setInterval(function () { try { if (LEK_OEV && LEK_OEV.forbi === undefined && document.querySelector('#lekOevPlads .lk-opg-forside, .lk-opg-forside')) lekOevForbi(); } catch (e) {} }, 15);   /* som kunden, der trykker »Videre« på forsiden */
/* »VIDERE TIL NÆSTE LEKTION« I 2.3 (Ida 10/12 med billede af kalendertrinnet: »her skal man kunne markere opgaven som done og knappen skal hedde videre til næste lektion!«).
   Kundens egen kalender i 2.3: den røde knap hedder »Videre til næste lektion«, står på én linje, markerer opgaven udført (ovelseNaeste, data-ov="done"), og knaprækken giver ikke vandret rul. Køres som kunde på 390 og 1440.
   VÆLTET 14/12 (Ida: »her skal knappen også heddde (formuleret som ved andre opgaver) "Marker opgave som færdig" og så kommer man videre«): knappen hedder nu »Marker opgave som færdig«, samme tryk. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split("-")[0] === EB_MODUL; }); });
    var ll = m.lektioner, glT = ll.map(function (x) { return x.titel; }), glOev = LEK_OEV, glSvar = JSON.stringify(KURSUS_SVAR || {});
    ll[0].titel = "Det synlige forbrug"; ll[1].titel = "Farver på dit kontoudtog"; var glV = ll.map(function (x) { return x.video; }); ll.forEach(function (x) { x.video = x.video || "x"; }); oevelserFlet();   /* alle lektioner har video, så der ER en næste lektion (Ida 10/12) */
    var l = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === "synlig"; }); });
    if (!l) fejl.push("fandt ikke 2.3"); else {
      var d1 = rdPlus(rdIdag(), -2); KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; KURSUS_SVAR[l.id][ovNoegle(l, 0)] = JSON.stringify({ dage: [d1], p: [{ id: "pv1", d: d1, t: "PRØVE gåtur", fra: 360, til: 420, tid: "06.00–07.00" }] });
      l.video = l.video || "x"; visLektion(l.id); await V(1100); LEK_OEV = { id: l.id, trin: "spm", startet: true }; KURSUS_SET[l.id] = true; startOvelse(l.id); KT_TRIN[String(l.id)] = (typeof KT_VEJL2 !== "undefined" && KT_VEJL2) ? 4 : 3;   /* kalendertrinnet: side 4, når vejledningen har sin egen side (KT_VEJL2 tændt 14/12) */ try { renderLektionVis(); } catch (e) {} await V(1200);
      var k = document.querySelector('[data-ov="done"]'); n++;
      if (!k || k.getBoundingClientRect().width < 1) fejl.push("2.3: den røde knap er der ikke i kalendertrinnet"); else {
        n++; if (!lekOevHarNaeste(l.id)) { var ak = kursusLektionerAktive(), ix = ak.findIndex(function (x) { return x.id === l.id; }); fejl.push("2.3: prøven fandt ingen næste lektion (aktive " + ak.length + ", ix " + ix + ", næste " + (ak[ix + 1] ? ak[ix + 1].id + " låst " + lekModulLaastFor(ak[ix + 1].id) : "-") + ")"); } else if (ren(k.textContent) !== "Marker opgave som færdig") fejl.push("2.3: knappen hedder »" + ren(k.textContent) + "« (skal være »Marker opgave som færdig«)");
        n++; if (!/ovelseNaeste\(\)/.test(k.getAttribute("onclick") || "")) fejl.push("2.3: knappen markerer ikke opgaven udført (kalder ikke ovelseNaeste)");
        n++; var ys = {}; [].forEach.call(k.childNodes, function (tn) { if (tn.nodeType !== 3 || !tn.textContent.trim()) return; var rg = document.createRange(); rg.selectNodeContents(tn); [].forEach.call(rg.getClientRects(), function (r) { if (r.width > 1) ys[Math.round(r.top / 6)] = 1; }); });   /* kun teksten — pilen er ikke en linje */ if (Object.keys(ys).length > 1) fejl.push("2.3: knappens tekst står på " + Object.keys(ys).length + " linjer");
        n++; var rk = k.parentNode; [].forEach.call(rk.children, function (b) { var r = b.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1) fejl.push("2.3: knappen »" + ren(b.textContent) + "« går ud over kanten"); });
      }
      /* Ida 10/12: »Alle knapper skal have samme design. Tilbage skal hedde forrige … samme højde og størrelse som dem under lektionerne!« — knapperne under opgaven måles mod knapperne under videoen (28 px, 12,5 px) */
      var bar = document.querySelector(".lk-oev-kn"), ks = bar ? [].slice.call(bar.querySelectorAll(".lk-pil")) : []; n++;
      if (!ks.length) fejl.push("2.3: ingen knaprække under opgaven"); ks.forEach(function (b) { var r = b.getBoundingClientRect(), c = getComputedStyle(b); if (r.width < 1) return;
        if (Math.abs(r.height - 28) > 1) fejl.push("2.3: knappen »" + ren(b.textContent) + "« er " + Math.round(r.height) + " px høj (under lektionen: 28)");
        if (c.fontSize !== "12.5px") fejl.push("2.3: knappen »" + ren(b.textContent) + "« har skriften " + c.fontSize + " (under lektionen: 12.5px)");
        if (/^Tilbage$/.test(ren(b.textContent))) fejl.push("2.3: en knap hedder »Tilbage« (skal hedde »Forrige«)"); });
      n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("2.3: vandret rul");
    }
    ll.forEach(function (x, i) { x.titel = glT[i]; x.video = glV[i]; }); try { oevelserFlet(); } catch (e) {} LEK_OEV = glOev; try { var g = JSON.parse(glSvar); Object.keys(KURSUS_SVAR).forEach(function (q) { delete KURSUS_SVAR[q]; }); Object.keys(g).forEach(function (q) { KURSUS_SVAR[q] = g[q]; }); } catch (e) {}
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE VIDERE FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE VIDERE FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE VIDERE OK " + innerWidth + ": 2.3's røde knap hedder »Marker opgave som færdig« og markerer opgaven udført (" + n + " tjek)");
})();
