/* »LAVET« I »DET SKAL GØRES« PÅ KUNDENS FORSIDE (Le Chef 12/12) — bygget SLUKKET bag HF_LAVET_TIL; proben tænder kontakten selv.
   Tryk på cirklen → opslaget får ny status, og basen gemmer »lavet« (tid + den gamle status) · kvitteringen »Markeret som udført.« har Fortryd ·
   rullemenuen har fjerde valg »Udført« med fyldt cirkel · efter genindlæsning (IDEER tegnet fra basen igen) står det der stadig ·
   tryk på den fyldte cirkel → basen har den gamle status igen og intet »lavet« · Fortryd i kvitteringen gør det samme · en klaret opgave fortrydes også.
   Basen stubbes i hukommelsen; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var glUpd = window.ideUpdate, glBrief = window.openBriefSide, glTog = window.toggleOpgave, glKl = window.opgaveKlaret, glF = HF_FILTER, glP = HF_PERSON, glTil = null, BASE = {}, OBASE = {};
  var kopi = function (o) { return JSON.parse(JSON.stringify(o)); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { glTil = HF_LAVET_TIL; HF_LAVET_TIL = true; } catch (e) {}
    window.ideUpdate = async function (id, patch) { var b = BASE[String(id)]; if (b && patch) Object.assign(b, kopi(patch)); var x = IDEER.find(function (y) { return String(y.id) === String(id); }); if (x && patch) Object.assign(x, patch); return true; };
    window.openBriefSide = function () {};
    window.toggleOpgave = async function (id) { var o = OPGAVER.find(function (y) { return String(y.id) === String(id); }); if (!o) return; o.done = !o.done; OBASE[String(id)].done = o.done; };
    window.opgaveKlaret = function (id) { var o = OPGAVER.find(function (y) { return String(y.id) === String(id); }); if (!o) return; o.done = true; OBASE[String(id)].done = true; };
    try { ideUpdate = window.ideUpdate; } catch (e) {} try { openBriefSide = window.openBriefSide; } catch (e) {} try { toggleOpgave = window.toggleOpgave; } catch (e) {} try { opgaveKlaret = window.opgaveKlaret; } catch (e) {}
    var idag = huIso(new Date());
    var nyIde = function (id, t) { var x = { id: id, titel: t, type: "Opslag", status: "Planlagt", dato: idag, hvem: "", brief: { tekst: "behold" } }; BASE[id] = kopi(x); IDEER.push(x); };
    nyIde("proeve-lavet-1", "PRØVE lavet en"); nyIde("proeve-lavet-2", "PRØVE lavet to");
    var o1 = { id: "proeve-lavet-opg", titel: "PRØVE opgave lavet", deadline: idag, done: false, aktiv: true, kode: currentKode }; OBASE[o1.id] = kopi(o1); OPGAVER.push(o1);
    var genindlaes = function () { IDEER.forEach(function (x, i) { if (BASE[String(x.id)]) IDEER[i] = kopi(BASE[String(x.id)]); }); OPGAVER.forEach(function (o, i) { if (OBASE[String(o.id)]) OPGAVER[i] = kopi(OBASE[String(o.id)]); }); };
    var tegn = async function (f) { HF_FILTER = f; HF_PERSON = "*"; try { showTab(0); } catch (e) {} try { hjemUgeTegn(); } catch (e) {} await V(500); };
    var find = function (t) { return [].filter.call(document.querySelectorAll(".hf-dsg .hf-rk"), function (r) { return ren(r.textContent).indexOf(t) > -1; })[0]; };
    await tegn("alle");
    /* 1 · rullemenuen har »Udført« som fjerde valg (Ida 12/12: »lavet skal være udført«) — »Lavet« falder */
    var v = [].map.call((document.querySelector(".hf-dsg .hf-rul") || document).querySelectorAll(".hf-rul-v"), function (b) { return ren(b.textContent); }); n++;
    if (v.length !== 4 || v[3] !== "Udført") fejl.push("rullemenuen i »Det skal gøres« har ikke »Udført« som fjerde valg (" + v.join(" · ") + ")");
    /* 2 · tryk på cirklen gemmer status og »lavet« i basen, kvitteringen har Fortryd */
    var rk = find("PRØVE lavet en"); n++;
    if (!rk) fejl.push("opslaget står ikke i »Det skal gøres«"); else {
      rk.querySelector(".hf-cir").click(); await V(700);
      var b = BASE["proeve-lavet-1"]; n++;
      if (["Planlagt", "Brief i gang"].indexOf(b.status) > -1) fejl.push("basen har ikke fået ny status (" + b.status + ")");
      n++; if (!b.brief || !b.brief.lavet || b.brief.lavet.fra !== "Planlagt" || !b.brief.lavet.tid) fejl.push("basen husker ikke, at opslaget er lavet, og hvad det kom fra (" + JSON.stringify(b.brief) + ")");
      n++; if (!b.brief || b.brief.tekst !== "behold") fejl.push("briefens øvrige indhold gik tabt");
      var k = document.getElementById("husKvit"); n++;
      if (!k || ren(k.textContent).indexOf("Markeret som udført.") < 0 || !k.querySelector(".hus-kvit-fortryd")) fejl.push("kvitteringen »Markeret som udført.« har ingen Fortryd (" + (k ? ren(k.textContent) : "ingen kvittering") + ")");
    }
    /* 3 · »Udført« viser det som det godkendte punkt med grå cirkel og flueben, også efter genindlæsning */
    genindlaes(); await tegn("lavet");
    var lv = find("PRØVE lavet en"); n++;
    if (!lv) fejl.push("»Udført« viser ikke opslaget efter genindlæsning"); else {
      var c = lv.querySelector(".hf-cir"), cs = c ? getComputedStyle(c.firstElementChild || c) : null; n++;
      /* Ida 12/12: »det er ikke det flisedesign jeg har godkendt for det skal gøres ting« + INGEN RØDE CIRKLER (låst 10/12): rækken er det godkendte punkt, cirklen er grå med flueben, og flisen har den dybe skygge */
      var cst = c ? getComputedStyle(c) : null, sv = c ? c.querySelector("svg") : null, rod = /252, 36, 4|#FC2404/i;
      if (!c || !c.classList.contains("hf-cir-lavet") || !sv) fejl.push("cirklen i »Udført« har intet flueben");
      if (c && (rod.test(cst.backgroundColor + cst.borderTopColor) || (sv && rod.test(getComputedStyle(sv).stroke + (sv.getAttribute("stroke") || ""))) || c.querySelector("[style*='--red'],[style*='FC2404']"))) fejl.push("cirklen i »Udført« er rød (låst 10/12: ingen røde cirkler)");
      var tt = lv.querySelector(".hf-rt b"); n++; if (!tt || !/^Du skal (optage|lave): /.test(ren(tt.textContent))) fejl.push("titlen i »Udført« er ikke det godkendte punkt »Du skal optage/lave: …« (" + (tt ? ren(tt.textContent) : "ingen titel") + ")");
      n++; if (!lv.querySelector(".hf-chs .hf-ch")) fejl.push("rækken i »Udført« har ingen chips som de godkendte punkter");
      var sk = getComputedStyle(lv).boxShadow || "", bl = (sk.match(/-?\d+(\.\d+)?px/g) || []).map(parseFloat), stoerst = 0; for (var q = 2; q < bl.length; q += 4) stoerst = Math.max(stoerst, bl[q]);
      n++; if (stoerst < 20 || getComputedStyle(lv).borderTopColor !== "rgb(222, 222, 222)") fejl.push("flisen i »Udført« har ikke den dybe skygge og 1 px #DEDEDE (" + sk.slice(0, 80) + " · " + getComputedStyle(lv).borderTopColor + ")");
      var cr = c ? c.getBoundingClientRect() : null; n++; if (cr && cr.width > 0 && (cr.width < 20 || cr.width > 28)) fejl.push("cirklen i »Udført« har en anden størrelse end i listen (" + Math.round(cr.width) + " px)");
      /* 4 · tryk på den fyldte cirkel fortryder i basen */
      c.click(); await V(700);
      var b2 = BASE["proeve-lavet-1"]; n++;
      if (b2.status !== "Planlagt" || (b2.brief && b2.brief.lavet)) fejl.push("tryk på den fyldte cirkel gav ikke den gamle status tilbage i basen (" + b2.status + ", lavet: " + !!(b2.brief && b2.brief.lavet) + ")");
      n++; if (!b2.brief || b2.brief.tekst !== "behold") fejl.push("fortryd tog briefens øvrige indhold med");
      genindlaes(); await tegn("lavet"); n++; if (find("PRØVE lavet en")) fejl.push("opslaget står stadig i »Udført« efter fortryd og genindlæsning");
      await tegn("alle"); n++; if (!find("PRØVE lavet en")) fejl.push("opslaget kom ikke tilbage i »Det skal gøres« efter fortryd");
    }
    /* 5 · Fortryd i kvitteringen */
    var rk2 = find("PRØVE lavet to"); n++;
    if (rk2) { rk2.querySelector(".hf-cir").click(); await V(600); var fk = document.querySelector("#husKvit .hus-kvit-fortryd"); if (!fk) fejl.push("ingen Fortryd i kvitteringen ved opslag to"); else { fk.click(); await V(700); var b3 = BASE["proeve-lavet-2"]; if (b3.status !== "Planlagt" || (b3.brief && b3.brief.lavet)) fejl.push("Fortryd i kvitteringen gav ikke den gamle status tilbage i basen (" + b3.status + ")"); } } else fejl.push("opslag to står ikke i listen");
    /* 6 · en klaret opgave står i »Udført« og kan fortrydes */
    await tegn("alle"); var ro = find("PRØVE opgave lavet"); n++;
    if (!ro) fejl.push("opgaven står ikke i »Det skal gøres«"); else {
      ro.querySelector(".hf-cir").click(); await V(1200); genindlaes(); await tegn("lavet");
      var lo = find("PRØVE opgave lavet"); n++;
      if (!lo) fejl.push("den klarede opgave står ikke i »Udført«"); else { lo.querySelector(".hf-cir").click(); await V(700); n++; if (OBASE["proeve-lavet-opg"].done) fejl.push("tryk på den fyldte cirkel ved opgaven gjorde den ikke ugjort i basen"); }
    }
    n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally {
    window.ideUpdate = glUpd; window.openBriefSide = glBrief; window.toggleOpgave = glTog; window.opgaveKlaret = glKl;
    try { ideUpdate = glUpd; } catch (e) {} try { openBriefSide = glBrief; } catch (e) {} try { toggleOpgave = glTog; } catch (e) {} try { opgaveKlaret = glKl; } catch (e) {}
    try { for (var i = IDEER.length - 1; i >= 0; i--) if (/^proeve-lavet-/.test(String(IDEER[i].id))) IDEER.splice(i, 1); } catch (e) {}
    try { for (var j = OPGAVER.length - 1; j >= 0; j--) if (/^proeve-lavet-/.test(String(OPGAVER[j].id))) OPGAVER.splice(j, 1); } catch (e) {}
    try { localStorage.removeItem(nsKey("hf_lavet_opg")); } catch (e) {}
    try { if (glTil !== null) HF_LAVET_TIL = glTil; } catch (e) {} HF_FILTER = glF; HF_PERSON = glP; try { hjemUgeTegn(); } catch (e) {}
  }
  fejl.forEach(function (f) { console.log("SELE HFLAVET FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE HFLAVET FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE HFLAVET OK " + innerWidth + ": »Udført« markerer, viser som det godkendte punkt med grå cirkel efter genindlæsning og fortryder i basen — også fra kvitteringen og for en opgave (" + n + " tjek)");
})();
