/* v3536+ · OPGAVERNE I MODUL 2 HAR ÉN RANGORDEN (Ida 8/12: »få en kommunikationschef til at gennemgå ALLE tekster - hiraki hvorfor feltet?? alt for forvirrende?? hvem starter sætningen med at undersøge på den måde« · klik »Ja, sådan« på artifact FxYLgfYq971wwR4814vxPC).
   For hver opgave i 2.4–2.8, med et kontoudtog lagt ind som prøvedata: 1) ÉN overskrift = Idas første linje, og ingen formålslinje, der begynder med »At …«. 2) Indledningen står FRIT på siden (ingen flade, kant eller skygge) med de godkendte ord.
   3) Hvert spørgsmål står ét sted som etiket på sit felt, i Idas ord; ingen hjælpesætninger, ingen »Skriv dit svar her …«, ingen tekstkasse. 4) Farveknapperne står Rød · Gul · Grøn · Usikker. 5) Etiketten er »Opgave«, den røde knap »Færdig« på én linje. 6) Ingen vandret rul.
   Teksterne står HER i prøven, så koden ikke kan rette sig selv fri. Køres som kunde på 390 og 1440; prøvedata fjernes igen, og intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var SKAL = {"farve": {"nr": "2.4", "h": "Hvordan påvirkede aktiviteterne din energi?", "ind": ["Giv aktiviteterne på dit eksisterende kontoudtog en farve.", "Rød: Aktiviteten drænede dig for energi.", "Gul: Aktiviteten tog energi, men er en nødvendighed i din hverdag.", "Grøn: Aktiviteten gav dig energi.", "Tag udgangspunkt i, hvordan du faktisk oplevede aktiviteten den pågældende dag. Er du usikker, kan du lade den stå åben."], "spm": []}, "aendre": {"nr": "2.5", "h": "Vælg én rød aktivitet", "ind": ["Du behøver ikke finde en løsning på alt. Behold farven på den oprindelige aktivitet. Den viser, hvordan du oplevede den."], "spm": ["Hvad gjorde den krævende?", "Er der én lille ændring, du kan prøve næste gang, som måske gør den mindre drænende?"]}, "usynlig": {"nr": "2.6", "h": "Tilføj det, der fyldte indeni", "ind": ["Vend tilbage til de samme dage på dit kontoudtog. Skriv de tanker og mentale belastninger ind, som fyldte, selvom de ikke kunne ses i kalenderen.", "Det kan eksempelvis være bekymringer, forventninger til dig selv, selvkritik eller noget, du blev ved med at tænke over. Du skal ikke registrere nye dage eller finde løsninger på det hele.", "Nu har du både de synlige og usynlige poster med. Vælg én tanke eller bekymring fra dit kontoudtog, som stadig fylder. I næste lektion undersøger du, hvad du ved om situationen, og hvad du antager."], "spm": ["Hvad fyldte?", "Hvornår fyldte det?", "Vælg en farve for at tilføje tanken"]}, "vedantager": {"nr": "2.7", "h": "Undersøg én konkret tanke", "ind": ["Du skal ikke tvinge tanken til at blive positiv. Undersøg, om den bygger på viden eller antagelser."], "spm": ["Vælg én tanke fra dit usynlige forbrug, og skriv den, som den lyder i dit hoved.", "Hvad ved du faktisk?", "Hvad antager du?", "Hvilken forventning stiller du til dig selv, og er den fair med det overskud, du har?"]}, "kontrol": {"nr": "2.8", "h": "Brug kontrolcirklen på den samme tanke", "ind": ["En situation kan indeholde dele i alle tre cirkler.", "Ligger det uden for din kontrol, så øv dig i at lade tanken passere. Den må gerne dukke op igen."], "spm": ["Se på situationen bag din tanke fra forrige opgave", "Hvad kan du selv kontrollere?", "Hvad kan du delvist påvirke?", "Hvad ligger uden for din kontrol?", "Hvad er faktisk dit ansvar?", "Vælg ét konkret næste skridt, hvis der er noget, du kan handle på."]}};
  var TT = { synlig: "Det synlige forbrug", farve: "Farver på dit kontoudtog", aendre: "Hvad gør du med dit overblik?", usynlig: "Det usynlige forbrug og Tanketurneringen", vedantager: "Er jeg fair over for mig selv?", kontrol: "Kan jeg gøre noget ved det?" };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fnd = function (T) { return KURSUS_LEKTIONER.find(function (x) { return Array.isArray(x.ovelse) && x.ovelse.some(function (q) { return q && q.type === T; }); }); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split("-")[0] === EB_MODUL; }); });
    if (!m || (m.lektioner || []).length < 4) fejl.push("fandt ikke modulet med Energibankens opgaver"); else {
      var ll = m.lektioner, glTitler = ll.map(function (x) { return x.titel; }), glOev = LEK_OEV, glSet = JSON.stringify(KURSUS_SET), glSvar = JSON.stringify(KURSUS_SVAR || {});
      n++; var so = REDSKAB_OV.synlig || {}; if (so.spm !== "Vælg tre af de seneste dage, og kig tilbage på, hvad du brugte din tid på") fejl.push("2.3: overskriften er »" + so.spm + "«"); if (String(KT_BESK[1]).indexOf("Skriv dine aktiviteter ned for hver af de tre dage. Tag gerne kalenderen frem") !== 0 || /Skriv ned, hvad du brugte/.test(KT_BESK.join(" "))) /* gamle ord: må ikke stå */ fejl.push("2.3: anvisningen begynder ikke med Idas ord fra 9/12: »" + String(KT_BESK[1]).slice(0, 60) + "«");   /* Idas rettelser 9/12 */ if (ren(so.besk)) fejl.push("2.3: der står en formålslinje: »" + so.besk + "«");
      for (var T in SKAL) {
        var S = SKAL[T], NR = S.nr;
        ll[0].titel = TT.synlig; ll[1].titel = T === "usynlig" ? "Pause" : TT.usynlig; ll[2].titel = TT[T]; ll[3].titel = "Næste lektion"; var glV = ll.map(function (x) { return x.video; }); ll.forEach(function (x) { x.video = x.video || "x"; }); oevelserFlet();   /* alle lektioner har video, så der ER en næste lektion (Ida 10/12) */
        var l = fnd(T); if (!l) { fejl.push(NR + ": fandt ikke opgaven »" + T + "«"); continue; }
        var sat = function (lek, type, o) { var ix = lek.ovelse.findIndex(function (x) { return x && x.type === type; }); KURSUS_SVAR[lek.id] = KURSUS_SVAR[lek.id] || {}; KURSUS_SVAR[lek.id][ovNoegle(lek, ix)] = JSON.stringify(o); };
        var d1 = rdPlus(rdIdag(), -2), ls = fnd("synlig"), lu = fnd("usynlig");
        if (ls) sat(ls, "synlig", { dage: [d1], p: [{ id: "pa1", d: d1, t: "PRØVE et", fra: 360, til: 420, tid: "06.00–07.00" }, { id: "pa2", d: d1, t: "PRØVE to", fra: 540, til: 600, tid: "09.00–10.00" }] });
        if (lu && T !== "usynlig") sat(lu, "usynlig", { p: [{ id: "pt1", d: d1, t: "PRØVE tanke", f: "r" }] });
        if (T === "aendre") sat(l, "aendre", { just: { pa2: "r" } });
        l.video = l.video || "x"; visLektion(l.id); await V(1100); LEK_OEV = { id: l.id, trin: "spm", startet: true }; KURSUS_SET[l.id] = true; startOvelse(l.id); try { renderLektionVis(); } catch (e) {} await V(1100);
        var pl = document.getElementById("lekOevPlads"); if (!pl) { fejl.push(NR + ": opgaven kom ikke frem"); continue; }
        var hs = pl.querySelectorAll(".lsi-spm"); n++;
        if (hs.length !== 1 || ren(hs[0].textContent) !== S.h) fejl.push(NR + ": overskriften er »" + (hs.length ? ren(hs[0].textContent) : "(ingen)") + "« (skal være »" + S.h + "«, og kun én)");
        [].forEach.call(pl.querySelectorAll("p"), function (e) { if (/^At /.test(ren(e.textContent))) fejl.push(NR + ": en formålslinje begynder med »At …«: »" + ren(e.textContent).slice(0, 70) + "«"); });
        /* v3552+ (Ida 9/12: »der skal kun komme et tekstfelt pr side«): 2.5, 2.7 og 2.8 er delt i sider — prøven bladrer med »Videre« og samler indledning og spørgsmål fra alle sider; højst ét tekstfelt pr. side */
        var har = [], spmA = [], feltMax = 0; n++;
        for (var si = 0; si < 9; si++) { pl = document.getElementById("lekOevPlads");
          [].forEach.call(pl.querySelectorAll(".rd-ind"), function (b) { var c = getComputedStyle(b); if (c.boxShadow !== "none" || c.borderTopWidth !== "0px" || !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor)) fejl.push(NR + ": indledningen står i en kasse (flade, kant eller skygge)"); [].forEach.call(b.children, function (e) { har.push(ren(e.textContent)); }); });
          [].filter.call(pl.querySelectorAll(".rd-spm, .rd-et"), function (e) { return !e.classList.contains("rd-fdag-n"); }).forEach(function (e) { spmA.push(ren(e.textContent)); });
          feltMax = Math.max(feltMax, pl.querySelectorAll("textarea.rd-felt").length);
          var vb = [].filter.call(document.querySelectorAll(".lk-oev-kn .lk-pil.roed"), function (b) { return !b.hasAttribute("data-ov") && /Videre/.test(b.textContent); })[0]; if (!vb) break; vb.click(); await V(350); }
        if (T === "aendre" || T === "vedantager" || T === "kontrol") { n++; if (feltMax > 1) fejl.push(NR + ": en side har " + feltMax + " tekstfelter (højst ét pr. side)"); }
        if (har.join(" ¦ ") !== S.ind.join(" ¦ ")) { var i = 0; while (i < S.ind.length && har[i] === S.ind[i]) i++; fejl.push(NR + ": indledningen er ikke den godkendte; afsnit " + (i + 1) + " er »" + String(har[i] || "(mangler)").slice(0, 90) + "«"); }
        n++; if (pl.querySelector(".rd-refl")) fejl.push(NR + ": opgaveteksten står i en hvid kasse (.rd-refl)");
        if (pl.querySelector(".rd-hj")) fejl.push(NR + ": der står en hjælpesætning under et spørgsmål: »" + ren(pl.querySelector(".rd-hj").textContent).slice(0, 60) + "«");
        [].forEach.call(pl.querySelectorAll("textarea"), function (e) { if (/Skriv dit svar her/.test(e.getAttribute("placeholder") || "")) fejl.push(NR + ": et felt har pladsholderen »Skriv dit svar her …«"); });
        var spm = spmA; n++;
        if (spm.join(" ¦ ") !== S.spm.join(" ¦ ")) fejl.push(NR + ": spørgsmålene er »" + spm.join(" ¦ ").slice(0, 160) + "« (skal være »" + S.spm.join(" ¦ ").slice(0, 120) + "«)");
        var vk = pl.querySelector(".rd-vaelg"); if (vk) { n++; var o = [].map.call(vk.querySelectorAll("button"), function (e) { return ren(e.textContent); }).join(" · "); if (o !== "Rød · Gul · Grøn · Usikker") fejl.push(NR + ": farveknapperne står »" + o + "«"); } else if (T === "farve" || T === "usynlig") fejl.push(NR + ": farveknapperne mangler");
        var et = pl.querySelector(".lsi-e span"); n++; if (!et || !/^Opgave \d+\.\d+( · \d af \d)?$/.test(ren(et.textContent))) fejl.push(NR + ": etiketten er »" + (et ? ren(et.textContent) : "(ingen)") + "« (skal være »Opgave« + opgavens nummer, Ida 9/12)");
        var k = document.querySelector('[data-ov="done"]'); n++;
        if (!k || k.getBoundingClientRect().width < 1) fejl.push(NR + ": den røde knap er der ikke"); else {
          var skalK = lekOevHarNaeste(l.id) ? "Videre til næste lektion" : "Færdig"; if (ren(k.textContent) !== skalK) fejl.push(NR + ": knappen hedder »" + ren(k.textContent) + "« (skal være »" + skalK + "«, Ida 10/12)");
          var rg = document.createRange(); rg.selectNodeContents(k); var ys = {}; [].forEach.call(rg.getClientRects(), function (r) { if (r.width > 1) ys[Math.round(r.top / 6)] = 1; }); if (Object.keys(ys).length > 1) fejl.push(NR + ": knappens tekst står på " + Object.keys(ys).length + " linjer");
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push(NR + ": vandret rul");
        try { OVELSE = null; } catch (e) {} try { var g = JSON.parse(glSvar); Object.keys(KURSUS_SVAR).forEach(function (q) { delete KURSUS_SVAR[q]; }); Object.keys(g).forEach(function (q) { KURSUS_SVAR[q] = g[q]; }); } catch (e) {}
      }
      ll.forEach(function (x, i) { x.titel = glTitler[i]; if (typeof glV !== "undefined") x.video = glV[i]; }); try { oevelserFlet(); } catch (e) {} LEK_OEV = glOev; try { var gs = JSON.parse(glSet); Object.keys(KURSUS_SET).forEach(function (q) { if (!(q in gs)) delete KURSUS_SET[q]; }); } catch (e) {}
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE M2TEKST FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE M2TEKST FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE M2TEKST OK " + innerWidth + ": opgaverne i 2.4–2.8 har én overskrift, indledningen frit på siden, hvert spørgsmål ét sted og knappen »Videre til næste lektion« (" + n + " tjek)");
})();
