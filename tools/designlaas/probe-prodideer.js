/* PRODIDEER (Ida 17/12 via Le Chef, ordret: »… og ideer til manus ikke bliver gemt under de 3 prikker når jeg står på modulet eller forsiden af produktet?«).
   Studio › YOU GOT THIS (produktets forside). Slukket: som i dag — idéerne står kun under ⋯. Tændt: produktets egne idéer til manus (uden modul og lektion) står direkte på forsiden
   under »Moduler«, hver én gang, i husets fliser; idéer på et modul eller en lektion står ikke på forsiden; ⋯ har ikke længere »Idéer til manus«; intet går ud over skærmen. Intet skrives i basen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(2500);
  try { dagensKortLuk(); } catch (e) {}
  var W = innerWidth, fejl = [], N = 0, ok = function (b, t) { N++; if (!b) fejl.push(t); };
  var GL = (typeof BF3_PROD_IDEER_TIL !== "undefined") ? BF3_PROD_IDEER_TIL : "mangler";
  try {
    ok(GL === true, "PRODIDEER er ikke tændt i udgaven (BF3_PROD_IDEER_TIL = " + GL + ") — Idas klik 17/12: »Ja, læg det ud«");
    KLIP_ER_IDA = true; window.__BF3_PROD_HENT = 1; window.__MODUL_INFO_HENTET = 1;
    window.manusIdeGemListe = async function () { return true; }; window.vaneGemRow = async function () { return true; }; window.manusIdeHent = async function () { return MANUS_IDEER; };
    try { visDashSide("klip"); } catch (e) {}
    await V(1500);
    klipHent = async function () {}; lekSkjultHent = async function () {}; lekKladdeHent = async function () { LEK_KLADDE_HENTET = true; };
    KLIP_OPGAVER = [{ id: "pi1", titel: "3.1 · Hvad hvis det ikke er tid, du mangler?", modul: "Modul 3 · Energibanken", status: "Godkendt", sort_nr: 1, manus_tekst: "Hej.", video_link: "https://vimeo.com/1" },
      { id: "pi2", titel: "4.1 · Shinemanageren", modul: "Modul 4 · Aflæs din konto", status: "Manus ikke godkendt", sort_nr: 1, manus_tekst: "Hej.", video_link: "" }];
    KLIP_HAR_SORT = true; LEK_PUB = {}; LEK_KLADDE_RAEKKE = {}; LEK_KLADDE_MAPPE = {}; LEK_KLADDE_HENTET = true; LEK_SKJULT_HENTET = true;
    MODUL_TITLER = { "Modul 3": "Energibanken", "Modul 4": "Aflæs din konto" }; MODUL_EKSTRA = []; MODUL_PRODUKT = { "Modul 3": "yougotthis", "Modul 4": "yougotthis" };
    PROD_LISTE = [{ id: "yougotthis", navn: "YOU GOT THIS", sortering: 1 }, { id: "tts", navn: "TTS", sortering: 2 }]; PROD_LEK = []; PROD_KOBL = new Set();
    var LANG = "Captions fornemmeste opgave er at forklare konteksten, så den, der scroller forbi uden lyd, forstår præcis hvorfor de skal blive og se med helt til slut uden at miste tråden";
    MANUS_IDEER = [{ id: "pa", t: "Rengør linse før optagelse", produkt: "yougotthis", dato: "2026-12-10" }, { id: "pb", t: LANG, produkt: "yougotthis" },
      { id: "pc", t: "Idé på modulet", produkt: "yougotthis", lekModul: "Modul 4 · Aflæs din konto" }, { id: "pd", t: "Idé på lektionen", produkt: "yougotthis", lekModul: "Modul 3 · Energibanken", lek: "pi1" },
      { id: "pe", t: "Idé på et andet produkt", produkt: "tts" }, { id: "pf", t: "Idé uden produkt" }];
    MANUS_IDEER_HENTET = true;
    var syn = function (e) { if (!e || !e.getClientRects().length) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
    var side = function () { return document.getElementById("klipPageList"); };
    var vist = function (t) { return [].filter.call(document.querySelectorAll("#klipPageList .bs3-fl"), function (e) { return syn(e) && e.innerText.indexOf(t.slice(0, 18)) > -1; }).length; };
    var ovs = function () { return [].filter.call(document.querySelectorAll("#klipPageList *"), function (e) { return e.children.length === 0 && e.textContent.trim() === "Idéer til manus" && syn(e); }).length; };
    var prikker = function () { var dd = null; try { klipPrintDropdown(); } catch (e) {} dd = document.getElementById("klipPrintDd"); var t = dd ? [].map.call(dd.querySelectorAll("button"), function (b) { return b.textContent.trim(); }) : null; try { dd && dd.remove(); } catch (e) {} return t; };
    var forside = async function () { BF3_PROD_VALGT = "yougotthis"; window.BF3_PROD_FANE = "indhold"; KLIP_VISNING = "moduler"; BF3_MODUL_AABEN = false; renderKlipperum(); await V(900); };
    /* 1 · slukket: som i dag */
    BF3_PROD_IDEER_TIL = false; await forside();
    ok(ovs() === 0 && vist("Rengør linse") === 0, "slukket: forsiden viser idéer til manus (skal være som i dag)");
    /* 2 · tændt */
    BF3_PROD_IDEER_TIL = true; await forside();
    ok(ovs() === 1, "tændt: »Idéer til manus« står " + ovs() + " gange på forsiden (skal være 1)");
    ok(vist("Rengør linse") === 1 && vist(LANG) === 1, "tændt: produktets idéer står ikke én gang hver på forsiden (" + vist("Rengør linse") + ", " + vist(LANG) + ")");
    ok(vist("Idé på modulet") === 0 && vist("Idé på lektionen") === 0, "tændt: idéer på et modul eller en lektion står på forsiden");
    ok(vist("Idé på et andet produkt") === 0 && vist("Idé uden produkt") === 0, "tændt: idéer fra et andet produkt eller uden produkt står på forsiden");
    var mh = [].find.call(document.querySelectorAll("#klipPageList *"), function (e) { return e.children.length === 0 && e.textContent.trim() === "Moduler" && syn(e); });
    var ih = [].find.call(document.querySelectorAll("#klipPageList *"), function (e) { return e.children.length === 0 && e.textContent.trim() === "Idéer til manus" && syn(e); });
    ok(!!(mh && ih && (mh.compareDocumentPosition(ih) & Node.DOCUMENT_POSITION_FOLLOWING)), "tændt: »Idéer til manus« står ikke under »Moduler«");
    [].forEach.call(document.querySelectorAll("#klipPageList .bs3-prod-ideer .bs3-fl, #klipPageList .bs3-prod-ideer .bs3-n"), function (e) { var r = e.getBoundingClientRect(); ok(r.left >= 0 && r.right <= W + 0.5 && e.scrollWidth <= e.clientWidth + 1, "OVERKANT: »" + e.textContent.trim().slice(0, 30) + "« går ud over skærmen eller flisen"); });
    var p = prikker();
    if (p) ok(p.indexOf("Idéer til manus") < 0, "tændt: ⋯ har stadig »Idéer til manus« (" + p.join(" | ") + ")");
    /* 3 · på modulsiden står forsidens idéer ikke */
    bf3ModulAabn("Modul 4"); await V(1200);
    ok(vist("Rengør linse") === 0, "tændt: forsidens idéer står også på modulsiden");
    BF3_PROD_IDEER_TIL = GL;
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE PRODIDEER FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE PRODIDEER FEJLET " + fejl.length + " " + W : "SELE PRODIDEER OK " + W + ": " + N + " tjek — slukket som i dag; tændt står produktets idéer til manus direkte på forsiden under modulerne, ikke under ⋯");
})();
