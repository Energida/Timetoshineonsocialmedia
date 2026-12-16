/* 9/12 · MODULSIDEN I ENERGIDA STUDIO SOM IDAS VÆRKTØJ (Ida 9/12: »menu-siden i energida studio giver ikke meníng - det er jo ikke en kundeside! Få en ekspert til at designe den bedre« · klik »Ja, sådan« på billederne https://claude.ai/artifact/9WJciinQ5wfZ64EFqnBaR1).
   Lægger Modul 2 i YOU GOT THIS med seks lektioner (Udgivet · Færdig · Optaget · Klar · Klar · Manus mangler; prøvedata fra designeksperten) og kræver:
   - statuschips med de rigtige tal: »Udgivet · 1« (fejlen 9/12: »6 af 6 udgivet« talte uudgivne lektioner med) — ingen »af N udgivet«
   - én kolonne: ingen kundekolonne (.ms2-v); hver lektion er en række .kv-flise[data-vid] — også på 1440 (fejlen 9/12: træk virkede kun på telefonen)
   - præcis én rød knap uden for den åbne lektion (chips og »Slået til« i Om modulet er valg, ikke knapper), ingen rød i lektionsrækkerne
   - overskrifterne »Lektionerne« og »Om modulet« står stort i almindelige bogstaver; pille og knapper mindst 44 høje
   - »Start optagelse« åbner teleprompteren på 2.4 (første klare med manus) og skriver intet i basen. Køres af koer.sh på 390 og 1440. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(2500);
  try { dagensKortLuk(); } catch (e) {}
  KLIP_ER_IDA = true;
  try { STUDIO_TOSP = false; } catch (e) {}   /* 16/12: Ida valgte Studio i to spalter (»Ja, læg det ud«); denne prøve måler én spalte med kontakten slukket — den tændte side holdes af STUDIOTOSP */
  window.__BF3_PROD_HENT = 1; window.__MODUL_INFO_HENTET = 1;   /* appens egne hentninger af produkter og modultekster springes over */
  try { visDashSide("klip"); } catch (e) {}
  await V(1500);   /* lad den første (tomme) hentning løbe færdig, før prøvedata lægges ind */
  /* selens base er tom: hentningerne må ikke skrive prøvedata over bagefter */
  klipHent = async function () {}; lekSkjultHent = async function () {};
  lekKladdeHent = async function () { LEK_KLADDE_HENTET = true; };   /* som en hentning, der giver de samme kundeudgaver tilbage (kbuStatusTegn nulstiller flaget) */
  var M = "Modul 2";
  var manus = "Hej, og velkommen til lektionen.\n\nB-ROLL: Ida ved skrivebordet\n\nI dag skal vi se på det, der giver dig energi.";
  KLIP_OPGAVER = [
    { id: "ms1", titel: "2.1 · Mennesket bag forretningen", modul: M, status: "Godkendt", sort_nr: 1, manus_tekst: manus, beskrivelse: "Prøvebeskrivelse.", video_link: "https://vimeo.com/111111111" },
    { id: "ms2", titel: "2.2 · Hvem er du?", modul: M, status: "Godkendt", sort_nr: 2, manus_tekst: manus, beskrivelse: "", video_link: "https://vimeo.com/222222222" },
    { id: "ms3", titel: "2.3 · Hvad gør dig egentlig glad?", modul: M, status: "Råfiler klar", sort_nr: 3, manus_tekst: manus, beskrivelse: "", video_link: "", raafiler_link: "https://drive.google.com/proeve" },
    { id: "ms4", titel: "2.4 · Shinebarometeret", modul: M, status: "Manus godkendt", sort_nr: 4, manus_tekst: manus, beskrivelse: "", video_link: "" },
    { id: "ms5", titel: "2.5 · Dine ressourcer", modul: M, status: "Manus godkendt", sort_nr: 5, manus_tekst: manus, beskrivelse: "", video_link: "" },
    { id: "ms6", titel: "2.6 · Opsummering af modul 2", modul: M, status: "Manus ikke godkendt", sort_nr: 6, manus_tekst: "", beskrivelse: "", video_link: "" }
  ];
  KLIP_HAR_SORT = true;
  /* 2.1 er udgivet: kundernes udgave er magen til kladden. Ingen anden lektion er udgivet endnu. */
  var o1 = KLIP_OPGAVER[0];
  LEK_PUB = { "2-1": { id: "2-1", titel: kbuNavn(o1), beskrivelse: o1.beskrivelse, video_link: o1.video_link } };
  LEK_KLADDE_RAEKKE = {}; LEK_KLADDE_MAPPE = {}; LEK_KLADDE_HENTET = true; LEK_SKJULT_HENTET = true;
  /* produktet og modulets plads i det */
  MODUL_TITLER = {}; MODUL_EKSTRA = [];
  MODUL_PRODUKT = { "Modul 2": "yougotthis" };
  PROD_LISTE = [{ id: "yougotthis", navn: "YOU GOT THIS", sortering: 1 }];
  PROD_LEK = []; PROD_KOBL = new Set();
  /* åbn modulsiden, som et tryk på modulets flise gør */
  BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler";
  bf3ModulAabn(M);
  await V(1500);
  LEK_KLADDE_HENTET = true; renderKlipperum(); await V(600);
  
  var fejl = [], N = 0, ok = function (b, t) { N++; if (!b) fejl.push(t); };
  var rod = document.querySelector(".msv");
  ok(!!rod, "modulsiden (.msv) blev ikke tegnet");
  if (rod) {
    var chips = [].map.call(rod.querySelectorAll(".msv-chips .ark-chip"), function (e) { return e.textContent.trim(); });
    ok(chips.indexOf("Udgivet · 1") > -1, "chippen »Udgivet · 1« mangler (fandt: " + chips.join(" | ") + ")");
    ok(chips.indexOf("Klar til optagelse · 2") > -1, "chippen »Klar til optagelse · 2« mangler");
    ok(!/af \d+ udgivet/.test(document.body.innerText), "»X af N udgivet« står stadig");
    ok(!document.querySelector(".ms2-v"), "kundekolonnen (.ms2-v) står stadig");
    ok(rod.querySelectorAll(".msv-lek.kv-flise[data-vid]").length === 6, "ventede 6 lektionsrækker med .kv-flise[data-vid], fandt " + rod.querySelectorAll(".msv-lek.kv-flise[data-vid]").length);
    var roed = function (e) { return getComputedStyle(e).backgroundColor.replace(/\s/g, "") === "rgb(252,36,4)" && e.getBoundingClientRect().width > 0; };
    var knapper = [].filter.call(rod.querySelectorAll("button"), function (b) { return roed(b) && !b.classList.contains("ark-chip") && !b.closest(".bs3-modkort") && !b.closest(".msv-chips"); });
    ok(knapper.length === 1, "ventede præcis én rød knap, fandt " + knapper.length + " (" + knapper.map(function (b) { return b.textContent.trim(); }).join(" | ") + ")");
    ok(![].some.call(rod.querySelectorAll(".msv-lek *"), roed), "der er rødt i en lektionsrække");
    var ovs = [].map.call(rod.querySelectorAll(".msv-ovs"), function (h) { var c = getComputedStyle(h); ok(c.textTransform !== "uppercase" && parseFloat(c.fontSize) >= 24, "overskriften »" + h.textContent.trim() + "« er ikke stor (" + c.fontSize + " " + c.textTransform + ")"); return h.textContent.trim(); }).join(" | ");
    ok(/Lektionerne/.test(ovs) && /Om modulet/.test(ovs), "overskrifterne »Lektionerne« og »Om modulet« mangler (fandt: " + ovs + ")");
    [].forEach.call(rod.querySelectorAll(".msv-pille, .msv-knapper > button"), function (b) { ok(b.getBoundingClientRect().height >= 44, "»" + b.textContent.trim() + "« er under 44 høj"); });
    ok(document.documentElement.scrollWidth <= innerWidth + 1, "vandret rulning (" + document.documentElement.scrollWidth + " > " + innerWidth + ")");
    var start = knapper[0];
    ok(start && start.textContent.trim() === "Start optagelse", "den røde knap hedder ikke »Start optagelse«");
    if (start) {
      window.__SELE_LOG = []; window.__SELE_SKRIV = [];
      start.click(); await V(800);
      var bag = document.getElementById("prompterBack");
      ok(bag && bag.classList.contains("on"), "»Start optagelse« åbnede ikke teleprompteren");
      ok(String(typeof PR_ID !== "undefined" ? PR_ID : "") === "ms4", "teleprompteren står ikke på 2.4 (PR_ID " + (typeof PR_ID !== "undefined" ? PR_ID : "?") + ")");
      var skrev = (window.__SELE_LOG || []).filter(function (l) { return /^(insert|update|upsert|delete)/.test(l); }).concat(window.__SELE_SKRIV || []);
      ok(skrev.length === 0, "»Start optagelse« skrev i basen: " + JSON.stringify(skrev).slice(0, 200));
      try { prompterLuk(); } catch (e) {}
    }
  }
  fejl.forEach(function (f) { console.log("SELE MODULSIDE FEJL: " + f); });
  console.log(fejl.length ? "SELE MODULSIDE FEJL: " + fejl.length + " fund" : "SELE MODULSIDE OK: " + N + " målinger — statuschips, én rød knap, træk-rækker, store overskrifter og »Start optagelse« uden skrivning på " + innerWidth);
})();
