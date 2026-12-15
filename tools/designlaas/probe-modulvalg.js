/* MODULVALG — MODUL I SAMME POPUP SOM PRODUKTET (Ida 15/12 via Le Chef, ordret: »når jeg skal placere en ide til manus! Så skal jeg også kunne vælge modul«).
   Backstage › Indbakken › »Mangler et produkt« › »Flyt til«. Prøvedata som live (Studios tre produkter; kun YOU GOT THIS har moduler) + grimme data (lange modulnavne, mange moduler).
   Slukket: et tryk på et produkt gemmer med det samme, som i dag, og intet modul sættes. Tændt: samme ark skifter til produktets moduler — netop dem, Energida Studio har for produktet —
   og »Intet modul«; valget gemmes som lekModul, så idéen står i det modul i Studio; et produkt uden moduler gemmes med det samme; B-roll får intet modulvalg; ingen anden idé ændres;
   og arket står helt på skærmen uden tekst, der løber over (OVERKANT). Intet skrives i basen (gemningen fanges). */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, H = innerHeight, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var gemt = 0, glGem = window.manusIdeGemListe, glSl = window.bf3SlGem, glKlip = window.klipHent;
  var ark = function () { var m = document.getElementById("bsFlytMenu"); return m && m.style.display !== "none" && m.getClientRects().length ? m.querySelector(".bs-flyt-ark") : null; };
  var knapper = function () { var a = ark(); return a ? [].filter.call(a.querySelectorAll("button"), function (b) { return b.getClientRects().length; }) : []; };
  var tryk = async function (tekst) { var b = knapper().find(function (x) { return x.textContent.replace(/\s+/g, " ").trim() === tekst; }); if (!b) return false; b.click(); await V(400); return true; };
  var idé = function (id) { return (MANUS_IDEER || []).find(function (r) { return r.id === id; }) || {}; };
  var LANG = "Energibanken — når hverdagen vælter, og du alligevel skal holde fast i det, du har besluttet dig for";
  var GL = (typeof MI_MODULVALG_TIL !== "undefined") ? MI_MODULVALG_TIL : "mangler";
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.manusIdeGemListe = async function () { gemt++; return true; };
    window.bf3SlGem = async function () { gemt++; return true; };
    window.klipHent = async function () { return KLIP_OPGAVER; };
    PROD_LISTE = [["yougotthis", "YOU GOT THIS"], ["tts", "TTS"], ["yougotthis_detail", "YOU GOT THIS · DETAIL"], ["reset", "Reset din energi"], ["komigangmedatstyrketraene", "Kom i gang med at styrketræne"]]
      .map(function (x, i) { return { id: x[0], navn: x[1], sortering: i + 1 }; });
    PROD_LEK = [{ id: "l1", modul: "Modul 1", titel: "L1", sortering: 1 }, { id: "l2", modul: "Modul 2", titel: "L2", sortering: 2 }, { id: "l3", modul: "Modul 3", titel: "L3", sortering: 3 }];
    PROD_KOBL = new Set(["yougotthis|l1", "yougotthis|l2", "yougotthis|l3"]);
    try { MODUL_PRODUKT = {}; } catch (e) {}
    ONLINEKURSER_EGNE = ["tts", "komigangmedatstyrketraene"];
    /* opgavernes egne modultekster og kodens gamle liste har ANDRE navne end Studio — valget skal vise Studios (moduler-tabellen), aldrig dem */
    KLIP_OPGAVER = [{ id: "o1", modul: "Modul 1 · Mindset, motivation & retning", titel: "Velkommen" }, { id: "o2", modul: "Modul 2 · Energiregnskabet", titel: "Kontoudtoget" },
      { id: "o3", modul: "Modul 3 · Hvorfor er du, som du er", titel: "Lang" }, { id: "o4", modul: "Modul 1 · Mindset, motivation & retning", titel: "Anden" }];
    MODUL_INFO = { "1": { nr: 1, titel: "Introduktion til forløbet" }, "2": { nr: 2, titel: "Mennesket" }, "3": { nr: 3, titel: LANG } };
    window.__MODUL_INFO_HENTET = 1; window.modulerHent = async function () { return true; }; ["bf3ProdHent", "prodHent"].forEach(function (f) { if (typeof window[f] === "function") window[f] = async function () { return true; }; });   /* prøvebasen har ingen produkter — prøvens egne må ikke skrives over */ try { MODUL_TITLER = {}; MODUL_EKSTRA = []; } catch (e) {}
    var STUDIO = ["Modul 0 · Introduktion til forløbet", "Modul 1 · Mennesket", "Modul 2 · " + LANG];
    MANUS_IDEER = [{ id: "mv1", t: "Idé uden produkt 1" }, { id: "mv2", t: "Idé uden produkt 2" }, { id: "mv3", t: "Idé uden produkt 3" },
      { id: "mvA", t: "Eksisterende idé", produkt: "yougotthis", lekModul: "Modul 2 · Energiregnskabet" }];
    ok(GL === true, "modulvalget er ikke tændt i udgaven (MI_MODULVALG_TIL = " + GL + ") — Ida: »kan du lige hurtigt gøre sådan at jeg kan placere ideer til manus på moduler?«");
    try { MANUS_IDEER_HENTET = true; } catch (e) {}
    var br1 = { id: "br1", t: "B-roll uden produkt" }; BF3_SL.brolls = [br1]; try { BF3_SL_HENTET.brolls = true; } catch (e) {}
    var foer = JSON.stringify(idé("mvA"));
    var studioMod = STUDIO;
    ok(typeof studioModulNavn === "function" && typeof klipBud6Tegn === "function" && /studioModulNavn/.test(String(klipBud6Tegn)), "Studios modulliste og »Flyt til« læser ikke samme navnekilde (studioModulNavn)");

    /* 1 · slukket */
    MI_MODULVALG_TIL = false;
    await bf3UdenProdArk("ideer", "mv1"); await V(400);
    ok(await tryk("YOU GOT THIS"), "slukket: »Flyt til« har ikke YOU GOT THIS");
    await V(300);
    ok(!ark(), "slukket: arket bliver stående efter valget af produkt");
    ok(idé("mv1").produkt === "yougotthis" && !idé("mv1").lekModul, "slukket: idéen blev ikke flyttet som i dag (" + JSON.stringify(idé("mv1")) + ")");

    /* 2 · tændt: modul i samme ark */
    MI_MODULVALG_TIL = true; gemt = 0;
    await bf3UdenProdArk("ideer", "mv2"); await V(400);
    ok(await tryk("YOU GOT THIS"), "tændt: »Flyt til« har ikke YOU GOT THIS");
    var a = ark(), t = a && a.querySelector(".ark-t");
    ok(!!a, "tændt: arket lukkede efter valget af produkt — modulet skal vælges i samme popup");
    ok(!!t && t.textContent.trim() === "Vælg modul", "tændt: arket hedder ikke »Vælg modul« (" + (t ? t.textContent : "ingen titel") + ")");
    ok(gemt === 0, "tændt: idéen blev gemt, før modulet var valgt");
    var vist = knapper().map(function (b) { return b.textContent.replace(/\s+/g, " ").trim(); }).filter(function (x) { return x !== "Annullér"; });
    ok(JSON.stringify(vist) === JSON.stringify(studioMod.concat(["Intet modul"])), "tændt: modulerne er ikke Studios navne for produktet + »Intet modul« (" + vist.join(" | ") + ") — skal være " + studioMod.join(" | "));
    ok(!vist.some(function (x) { return /Mindset|Energiregnskabet|Hvorfor er du/.test(x); }), "tændt: valget viser kodens eller opgavernes gamle modulnavne i stedet for Studios (" + vist.join(" | ") + ")");
    /* OVERKANT: arket og hver knap helt på skærmen, ingen tekst løber over */
    if (a) {
      var ar = a.getBoundingClientRect();
      ok(ar.left >= 0 && ar.right <= W + 0.5 && ar.top >= 0 && ar.bottom <= H + 0.5, "OVERKANT: arket står ikke helt på skærmen (" + [ar.left, ar.top, ar.right, ar.bottom].map(Math.round).join(",") + ")");
      knapper().forEach(function (b) { var r = b.getBoundingClientRect();
        ok(r.left >= ar.left - 0.5 && r.right <= ar.right + 0.5, "OVERKANT: »" + b.textContent.trim().slice(0, 40) + "« står uden for arket");
        ok(b.scrollWidth <= b.clientWidth + 1, "OVERKANT: teksten i »" + b.textContent.trim().slice(0, 40) + "« løber over knappen (" + b.scrollWidth + " > " + b.clientWidth + ")"); });
      ok(!t || t.scrollWidth <= t.clientWidth + 1, "OVERKANT: titlen løber over");
    }
    ok(await tryk("Modul 1 · Mennesket"), "tændt: kunne ikke vælge »Modul 1 · Mennesket«");
    await V(300);
    ok(!ark(), "tændt: arket lukker ikke efter valget af modul");
    var r2 = idé("mv2");
    ok(r2.produkt === "yougotthis" && klipModulGruppe(r2.lekModul) === "Modul 2" && !r2.lek, "tændt: idéen er ikke gemt med produkt og modul (" + JSON.stringify(r2) + ")");
    ok(gemt === 1, "tændt: idéen blev gemt " + gemt + " gange (skal være én)");
    var iStudio = (MANUS_IDEER || []).filter(function (x) { return x && !String(x.lek || "").trim() && klipModulGruppe(String(x.lekModul || "")) === "Modul 2"; }).map(function (x) { return x.id; });
    ok(iStudio.indexOf("mv2") > -1, "tændt: idéen står ikke i »Modul 1 · Mennesket« i Studio (" + iStudio.join(",") + ")");
    ok((bf3UdenProdListe() || []).every(function (u) { return !u.r || u.r.id !== "mv2"; }), "tændt: idéen står stadig i »Mangler et produkt«");
    /* Intet modul */
    await bf3UdenProdArk("ideer", "mv3"); await V(400); await tryk("YOU GOT THIS"); await V(200);
    ok(await tryk("Intet modul"), "tændt: »Intet modul« findes ikke");
    ok(idé("mv3").produkt === "yougotthis" && !idé("mv3").lekModul, "tændt: »Intet modul« gemte ikke kun produktet (" + JSON.stringify(idé("mv3")) + ")");
    /* produkt uden moduler: gemmes med det samme */
    idé("mv3").produkt = undefined; delete idé("mv3").produkt;
    await bf3UdenProdArk("ideer", "mv3"); await V(400); await tryk("TTS"); await V(300);
    ok(!ark() && idé("mv3").produkt === "tts", "tændt: TTS har ingen moduler, men gemmes ikke med det samme");
    /* B-roll: intet modulvalg */
    await bf3UdenProdArk("brolls", "br1"); await V(400); await tryk("YOU GOT THIS"); await V(300);
    ok(!ark() && br1.produkt === "yougotthis" && !br1.lekModul, "tændt: B-roll fik et modulvalg eller blev ikke flyttet (" + JSON.stringify(br1) + ", arket " + (ark() ? "åbent" : "lukket") + ")");
    /* Studio ændres: et nyt modul i Studio står med det samme */
    KLIP_OPGAVER.push({ id: "o5", modul: "Modul 4 · Gammelt navn", titel: "Ny" }); PROD_LEK.push({ id: "l4", modul: "Modul 4", titel: "L4", sortering: 4 }); PROD_KOBL.add("yougotthis|l4");
    MODUL_INFO["4"] = { nr: 4, titel: "Nyt fra Studio" }; MODUL_INFO["2"].titel = "Mennesket og energien";   /* Studio opretter og omdøber */
    MANUS_IDEER.push({ id: "mv4", t: "Idé 4" });
    await bf3UdenProdArk("ideer", "mv4"); await V(400); await tryk("YOU GOT THIS"); await V(200);
    var vist2 = knapper().map(function (b) { return b.textContent.replace(/\s+/g, " ").trim(); });
    ok(vist2.indexOf("Modul 3 · Nyt fra Studio") > -1 && vist2.indexOf("Modul 1 · Mennesket og energien") > -1, "tændt: valget følger ikke Studio, når et modul oprettes og omdøbes (" + vist2.join(" | ") + ")");
    try { bsFlytLuk(); } catch (e) {}
    ok(JSON.stringify(idé("mvA")) === foer, "en eksisterende idé blev ændret");
    MI_MODULVALG_TIL = GL;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { window.manusIdeGemListe = glGem; window.bf3SlGem = glSl; window.klipHent = glKlip; try { bsFlytLuk(); } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE MODULVALG FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MODULVALG FEJLET " + fejl.length + " " + W : "SELE MODULVALG OK " + W + ": " + tjek + " tjek — modulet vælges i samme popup, følger Studio, gemmes som Studios modul; slukket som i dag");
}, 4000);
