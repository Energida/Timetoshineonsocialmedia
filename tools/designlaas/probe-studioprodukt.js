/* STUDIOPRODUKT — IDÉER TIL MANUS FØLGER ENERGIDA STUDIO (Ida 15/12, ordret: »når jeg flytter her i indbakken skal jeg kun kunne flytte til de 3 produkter der er oprettet i enerigda studio! IDeer til manus skal altid følge energida studio«).
   MAALT paa live 3712: Backstage › Indbakken › »Mangler et produkt« › Vælg › »Flyt til« viste alle ti raekker i produkter. Proeven saetter de ti produkter som paa live (kun YOU GOT THIS har lektioner;
   TTS og »Kom i gang med at styrketræne« er oprettet i studiet) og kraever: (1) »Flyt til« viser netop Studios tre; (2) Studios produktdoere og hvert »Vælg produkt« laeser samme liste (én kilde);
   (3) oprettes, omdoebes eller slettes et produkt i Studio, foelger »Flyt til« med; (4) en idé paa et produkt, der ikke staar i Studio, bliver i »Mangler et produkt« — den gaar aldrig tabt. Intet skrives i basen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var LIVE = [["yougotthis", "YOU GOT THIS"], ["tts", "TTS"], ["yougotthis_detail", "YOU GOT THIS · DETAIL"], ["igotyou", "I GOT YOU"], ["vaerktoejskassen", "Værktøjskassen"], ["medarbejder", "Medarbejderforløb"],
    ["contentplanner", "Content-planner"], ["reset", "Reset din energi"], ["timetoshine", "Time to shine"], ["komigangmedatstyrketraene", "Kom i gang med at styrketræne"]];
  var STUDIO = ["YOU GOT THIS", "TTS", "Kom i gang med at styrketræne"];
  var navne = function (l) { return l.map(function (x) { return String(x).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").trim(); }); };
  var ens = function (a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); };
  var fang = null, orig = window.bf3ValgArk;
  try {
    /* Studios modul-læsninger (modulvalget i »Flyt til«, 15/12) henter fra prøvebasen og ville skrive prøvens produktliste over — her måles kun produkterne */
    window.klipHent = async function () { return KLIP_OPGAVER; }; window.modulerHent = async function () { return true; }; window.modulTitlerHent = async function () { return MODUL_TITLER || {}; }; window.__MODUL_INFO_HENTET = 1; ["bf3ProdHent", "prodHent"].forEach(function (f) { if (typeof window[f] === "function") window[f] = async function () { return true; }; });   /* prøvebasen har ingen produkter — prøvens egne må ikke skrives over */
    PROD_LISTE = LIVE.map(function (x, i) { return { id: x[0], navn: x[1], sortering: i + 1 }; });
    PROD_LEK = [{ id: "lek1", modul: "Modul 1", titel: "Lektion 1", sortering: 1 }];
    PROD_KOBL = new Set(["yougotthis|lek1"]);
    try { MODUL_PRODUKT = {}; } catch (e) {}
    ONLINEKURSER_EGNE = ["tts", "komigangmedatstyrketraene"];
    try { MANUS_KURSER_LOFTE = Promise.resolve([]); } catch (e) {}
    MANUS_IDEER = [{ id: "sp-gammel", t: "Idé på et gammelt produkt", produkt: "reset" }, { id: "sp-uden", t: "Idé uden produkt" }, { id: "sp-ygt", t: "Idé på YOU GOT THIS", produkt: "yougotthis" },
                   { id: "sp-kursus", t: "Idé med kursusnavn", kursus: "Time to shine" }];
    try { MANUS_IDEER_HENTET = true; } catch (e) {}
    window.bf3ValgArk = function (titel, rk) { fang = { titel: titel, rk: navne(rk.map(function (x) { return x[0]; })) }; };
    try { await bf3UdenProdArk("ideer", "sp-uden"); } catch (e) { fejl.push("»Flyt til« kunne ikke åbnes: " + e.message); }
    ok(fang && fang.titel === "Flyt til", "»Flyt til« åbnede ikke");
    ok(fang && ens(fang.rk, STUDIO), "»Flyt til« viser " + (fang ? fang.rk.length + " produkter (" + fang.rk.join(", ").slice(0, 160) + ")" : "intet") + " — skal være Studios 3: " + STUDIO.join(", "));
    var valg = typeof bf3ProdValg === "function" ? navne(bf3ProdValg().map(function (p) { return p.n; })) : [];
    ok(ens(valg, STUDIO), "»Vælg produkt« (bf3ProdValg) viser " + valg.length + ": " + valg.join(", ").slice(0, 160));
    var doere = [];
    try { var d = document.createElement("div"); d.innerHTML = bf3ProdDoere(); doere = [].map.call(d.querySelectorAll("button, [role=button], a, .bf3-doer"), function (e) { return e.textContent.replace(/\s+/g, " ").trim(); }).filter(Boolean); } catch (e) {}
    ok(STUDIO.every(function (n) { return doere.some(function (x) { return x.indexOf(n) === 0; }); }) && !doere.some(function (x) { return /Time to shine|Reset din energi|I GOT YOU/.test(x); }), "Studios produktdøre og »Flyt til« viser ikke det samme: " + doere.join(", ").slice(0, 160));
    ok(typeof studioProdukter === "function", "der er ingen fælles kilde (studioProdukter) til Studios produkter");
    /* Studio ændres: omdøb, opret, slet */
    PROD_LISTE[1].navn = "TTS Ny";
    PROD_LISTE.push({ id: "nytkursus", navn: "Nyt kursus fra Studio", sortering: 11 }); ONLINEKURSER_EGNE = ["tts", "komigangmedatstyrketraene", "nytkursus"];
    PROD_LISTE = PROD_LISTE.filter(function (p) { return p.id !== "komigangmedatstyrketraene"; }); ONLINEKURSER_EGNE = ["tts", "nytkursus"];
    fang = null; try { await bf3UdenProdArk("ideer", "sp-uden"); } catch (e) {}
    var STUDIO2 = ["YOU GOT THIS", "TTS Ny", "Nyt kursus fra Studio"];
    ok(fang && ens(fang.rk, STUDIO2), "»Flyt til« følger ikke Studio, når et produkt omdøbes, oprettes og slettes: " + (fang ? fang.rk.join(", ").slice(0, 160) : "intet"));
    /* intet går tabt: idéen på et gammelt produkt og den med et gammelt kursusnavn bliver i »Mangler et produkt« */
    var uden = (bf3UdenProdListe() || []).map(function (u) { return u.r && u.r.id; });
    ok(uden.indexOf("sp-gammel") > -1, "idéen på et produkt, der ikke står i Studio (»Reset din energi«), står ikke i »Mangler et produkt« — den ville gå tabt");
    ok(uden.indexOf("sp-kursus") > -1, "idéen med kursusnavnet »Time to shine« står ikke i »Mangler et produkt«");
    ok(uden.indexOf("sp-uden") > -1, "idéen uden produkt står ikke i »Mangler et produkt«");
    ok(uden.indexOf("sp-ygt") < 0, "idéen på YOU GOT THIS står i »Mangler et produkt«, selv om produktet er i Studio");
    /* DETAIL FINDES IKKE (Ida 15/12, ordret: »og der burde ikke findes noget der hedder YOU GOT THIS DETAIL Længere«): rækken står stadig i basen (læses, slettes ikke),
       men navnet må ikke ses — heller ikke hvis den får lektioner, i CRM, i Nyt lead, i Studios produktpanel eller på siden. */
    var DET = /\bDETAIL\b/;
    PROD_KOBL.add("yougotthis_detail|lek1");
    var sp = typeof studioProdukter === "function" ? studioProdukter().map(function (p) { return p.navn; }) : [];
    ok(!sp.some(function (n) { return DET.test(n); }), "Studios produkter viser »YOU GOT THIS · DETAIL«, når rækken har lektioner: " + sp.join(", "));
    fang = null; try { await bf3UdenProdArk("ideer", "sp-uden"); } catch (e) {}
    ok(fang && !fang.rk.some(function (n) { return DET.test(n); }), "»Flyt til« viser DETAIL: " + (fang ? fang.rk.join(", ") : "intet"));
    ["YOU GOT THIS · DETAIL", "YOU GOT THIS — DETAIL", "YOU GOT THIS - DETAIL", "you got this · detail", "Succesfuld Detail 2026"].forEach(function (n) {
      var v = ""; try { v = crmPrVis(n); } catch (e) { v = "(crmPrVis mangler)"; }
      ok(!/detail/i.test(v), "CRM viser »" + n + "« som »" + v + "« — skal være YOU GOT THIS");
    });
    try {
      LEAD_PRODUKTER_BASE = ["YOU GOT THIS", "YOU GOT THIS · DETAIL", "YOU GOT THIS — DETAIL", "TTS"];
      var lp = await Promise.race([leadProdukterHent(), V(4000).then(function () { return LEAD_PRODUKTER || []; })]);
      ok(!(lp || []).some(function (n) { return DET.test(n); }), "»Nyt lead« viser DETAIL i Produkt: " + (lp || []).join(", ").slice(0, 160));
    } catch (e) { ok(false, "»Nyt lead«-listen kunne ikke bygges: " + e.message); }
    try {
      var pp = document.getElementById("prodPanel"), lav = !pp; if (lav) { pp = document.createElement("div"); pp.id = "prodPanel"; pp.style.display = "none"; document.body.appendChild(pp); }
      PROD_VALGT = "yougotthis_detail"; prodRender();
      ok(!DET.test(pp.textContent || ""), "Studios produktpanel viser DETAIL");
      if (lav) pp.remove();
    } catch (e) { ok(false, "produktpanelet kunne ikke tegnes: " + e.message); }
    ok(!DET.test(document.body.innerText || ""), "siden viser ordet DETAIL");
    /* FEJL 15/12 — TO IDÉER FORSVANDT (Ida: »jeg har lige flyttet 2 ting fra indbakken ideer til manus til you got this men de er ikke i ideer til manus i you got this?«):
       en idé, hvis produkt er en gammel YOU GOT THIS-raekke (DETAIL) eller produktnavnet, skal staa under Studios YOU GOT THIS › Idéer til manus og ikke i »Mangler et produkt«.
       OG KUN DET UPLACEREDE PAA FORSIDEN (Ida 15/12: »når en ide er tilknytttet et modul … her skal der kun ligge ting der endenu ikkke er placeret!«): en idé paa et modul staar ikke dér. */
    try {
      MANUS_IDEER = MANUS_IDEER.concat([{ id: "sp-detail", t: "Idé flyttet til den gamle række", produkt: "yougotthis_detail" }, { id: "sp-navn", t: "Idé med produktnavnet", produkt: "YOU GOT THIS" },
        { id: "sp-modul", t: "Idé placeret på produktets første modul", produkt: "yougotthis", lekModul: "Modul 1 · Energi" },
        /* MAALT i Idas data 16/12 (kun laest): de 2 flyttede idéer fik produkt »yougotthis« og ligger paa »Modul 11 · Værktøjskassen«, som ikke er et af produktets moduler */
        { id: "sp-m11", t: "Idé på Modul 11 uden for produktet", produkt: "yougotthis", lekModul: "Modul 11 · Værktøjskassen", lek: "lek-uden-for" },
        /* LINJESKIFT (Ida: »UdtrykOg sætte … derOg apparater … sagtMen …«, ogsaa i »Ret idéen«): Idas tekst fra 10/12, som den staar i basen */
        { id: "sp-linje", t: "For mere energiUdtrykOg sætte ord på det der tynger derOg apparater det var rart at få sagtMen ikke nu\nNy linje om TikTok og LinkedIn", produkt: "yougotthis" }]);
      var uden2 = (bf3UdenProdListe() || []).map(function (u) { return u.r && u.r.id; });
      ok(uden2.indexOf("sp-detail") < 0 && uden2.indexOf("sp-navn") < 0, "en idé med en gammel YOU GOT THIS-nøgle står i »Mangler et produkt« i stedet for under YOU GOT THIS");
      var gB = BF3_PROD_VALGT, gF = window.BF3_PROD_FANE, gC = KLIP_MODUL_CHIP, gA = BF3_MODUL_AABEN, gV = KLIP_VISNING;
      var f = document.createElement("div"); f.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;"; document.body.appendChild(f);
      BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "ideer"; KLIP_MODUL_CHIP = null; BF3_MODUL_AABEN = false; KLIP_VISNING = "moduler";
      try { klipBud6Tegn(f); } catch (e) { fejl.push("YOU GOT THIS › Idéer til manus kunne ikke tegnes: " + e.message); }
      var tx = f.textContent || "";
      ok(tx.indexOf("Idé på YOU GOT THIS") > -1, "YOU GOT THIS › Idéer til manus viser ikke idéen på YOU GOT THIS (siden blev ikke tegnet)");
      ok(tx.indexOf("Idé flyttet til den gamle række") > -1, "idéen med den gamle nøgle (YOU GOT THIS · DETAIL) ses ikke i Studios YOU GOT THIS › Idéer til manus");
      ok(tx.indexOf("Idé med produktnavnet") > -1, "idéen med produktnavnet som nøgle ses ikke i Studios YOU GOT THIS › Idéer til manus");
      ok(tx.indexOf("Idé placeret på produktets første modul") < 0, "en idé på Modul 1 (et af produktets moduler) står også på produktets forside (Idéer til manus) — den skal kun stå under modulet");
      ok(tx.indexOf("Idé på Modul 11 uden for produktet") > -1, "en idé på YOU GOT THIS, hvis modul (Modul 11 · Værktøjskassen) ikke er et af produktets moduler, ses intet sted — den skal stå på produktets forside");
      var hl = f.innerHTML.replace(/\s+/g, " ");
      ok(/energi<br>Udtryk<br>Og sætte/.test(hl) && /der<br>Og apparater/.test(hl) && /sagt<br>Men ikke/.test(hl), "linjeskiftene vises ikke: »energiUdtrykOg«, »derOg« og »sagtMen« står stadig sammen på produktets forside");
      ok(/nu<br>Ny linje/.test(hl), "et gemt linjeskift vises ikke som linjeskift på produktets forside");
      ok(/TikTok og LinkedIn/.test(hl), "kendte navne (TikTok, LinkedIn) bliver skilt ad");
      var gemt = (MANUS_IDEER.find(function (r) { return r.id === "sp-linje"; }) || {}).t || "";
      ok(gemt.indexOf("energiUdtrykOg") > -1, "teksten i data er ændret — visningen må ikke skrive i basen");
      try { manusIdeRet("sp-linje"); await V(300); var at = document.getElementById("arkTekst"); ok(at && /energi\nUdtryk\nOg/.test(at.value), "»Ret idéen« viser stadig »energiUdtrykOg« uden linjeskift: " + (at ? JSON.stringify(at.value.slice(0, 40)) : "intet felt")); try { arkLuk(true); } catch (e) {} } catch (e) { ok(false, "»Ret idéen« kunne ikke åbnes: " + e.message); }
      f.remove(); BF3_PROD_VALGT = gB; window.BF3_PROD_FANE = gF; KLIP_MODUL_CHIP = gC; BF3_MODUL_AABEN = gA; KLIP_VISNING = gV;
    } catch (e) { ok(false, "tjekket af gamle nøgler kunne ikke køres: " + e.message); }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { if (orig) window.bf3ValgArk = orig; }
  if (fejl.length) fejl.forEach(function (f) { console.log("SELE STUDIOPRODUKT FEJL " + W + ": " + f); });
  else console.log("SELE STUDIOPRODUKT OK " + W + ": " + tjek + " tjek — »Flyt til« og »Vælg produkt« viser kun Energida Studios produkter og følger Studio; idéer på gamle produkter bliver i »Mangler et produkt«; gamle YOU GOT THIS-nøgler ses under YOU GOT THIS; forsiden viser kun uplacerede idéer; linjeskiftene vises");
}, 4000);
