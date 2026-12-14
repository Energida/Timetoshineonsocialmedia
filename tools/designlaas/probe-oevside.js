/* 14/12: opgaverne har en rød forside først (probe-opgforside.js måler den) — denne prøve måler siderne efter den, så den går forbi forsiden */
(function () { var t = setInterval(function () { try { if (typeof startOvelse === 'function' && !startOvelse.__forbi) { var g = startOvelse; startOvelse = function () { try { if (LEK_OEV) LEK_OEV.forbi = true; } catch (e) {} return g.apply(this, arguments); }; startOvelse.__forbi = 1; clearInterval(t); } } catch (e) {} }, 10); })();
/* OPGAVEN ÅBNER PÅ FØRSTE SIDE, OGSÅ KONTOUDTOGET I 2.3 (Ida 11/12: »når jeg klikker på opgaven, starter jeg midt inde i opgaven og altså ikke på 1. side af opgaven«).
   ktTrin huskede trinnet (og sprang til kalenderen, når der var svar). Måles: kunden har været på trin 3; et tryk på opgaven i menuen åbner trin 1. Prøvedata, intet gemmes. */
(async function () { var fejl = [], V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(3500); try { dagensKortLuk(); } catch (e) {}
  var glSet = Object.assign({}, KURSUS_SET), glU = window.ovelseGem;
  try {
    window.ovelseGem = function () {};
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (l) { if (l.id === "3-3") l.titel = "Det synlige forbrug"; }); }); try { oevelserFlet(); } catch (e) {}
    var l = KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === "synlig"; }); });
    if (!l) fejl.push("fandt ingen lektion med kontoudtoget");
    else {
      l.video = l.video || "x"; KURSUS_SET[l.id] = true; try { CURRENT_DEF.alt_aabent = true; } catch (e) {}
      visLektion(l.id); await V(1200); LEK_OEV = { id: l.id, trin: "spm", startet: true }; startOvelse(l.id); await V(400);
      ktTil(l.id, 3); await V(500);
      if (ktTrin(l) !== 3) fejl.push("opsætningen kom ikke på trin 3");
      LEK_OEV = null; renderLektionVis(); await V(400);
      lksOevAabn(String(l.id), 0); await V(900);
      if (ktTrin(l) !== 1) fejl.push("et tryk på opgaven i menuen åbner trin " + ktTrin(l) + ", ikke første side");
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { KURSUS_SET = glSet; window.ovelseGem = glU; }
  fejl.forEach(function (f) { console.log("SELE OEVSIDE FEJL " + innerWidth + ": " + f); });
  console.log("SELE OEVSIDE " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + innerWidth);
})();
