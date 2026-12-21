/* CRMTAG (morgentjekket 21/12, løfte 1 på 390 og 1440: »Filterchippen med et eget tag viser kun leads med tagget« viste alle tre leads). Opstod i 3900: en regel kan kun laves, når visningerne er hentet (VANE_LAEST.crm_visninger), og var CRM ikke åbnet endnu, sagde crmVisAendr bare »Visningerne er ikke hentet endnu« og lavede ingen regel.
   Kør kun i selen med fiktive kontakter. Visningerne er IKKE hentet, når reglen laves: reglen »Tags er Sc messe« skal alligevel virke, og kun leadet med tagget må stå i listen. */
setTimeout(async function () {
  var W = innerWidth, fejl = [], T = function (b, t) { if (!b) fejl.push(t); }, V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  try {
    try { CRM_VISNINGER = null; CRM_VISNINGER_LOFTE = null; CRM_VIS_VIRT = null; window.VANE_LAEST = window.VANE_LAEST || {}; VANE_LAEST.crm_visninger = false; } catch (e) {}
    var b = [];
    try { var hb = window.husBesked; window.husBesked = function (t) { b.push(String(t)); try { return hb.apply(this, arguments); } catch (e) {} }; } catch (e) {}
    CUSTOMERS = [
      { id: "tg1", kunde: "SC Tagbutik", kontaktperson: "Tove", produkt: "", status: "Lead" },
      { id: "tg2", kunde: "SC Lead uden tag", kontaktperson: "Ole", produkt: "", status: "Lead" },
      { id: "tg3", kunde: "SC Opdigtet Person", kontaktperson: "Per", produkt: "", status: "Lead" } ];
    try { CRM_TAGS = [{ id: "tg1", tags: ["Sc messe"] }]; } catch (e) { T(false, "CRM_TAGS kan ikke sættes"); }
    var r0 = await crmRegelNy(); var ri = crmVisAktiv().regler.length - 1;
    T(ri >= 0, "reglen blev ikke lavet, før visningerne var hentet" + (b.length ? " (»" + b[b.length - 1] + "«)" : ""));
    if (ri >= 0) { await crmRegelSaet(ri, "felt", "tags"); await crmRegelSaet(ri, "vaerdi", "Sc messe"); }
    try { crmPopLuk(); } catch (e) {}
    visDashSide("crm"); await V(1500); await kunderneTegn(true); await V(500);
    var txt = String((document.getElementById("dside-crm") || document.getElementById("bsKunder") || {}).textContent || "");
    var vist = ["SC Tagbutik", "SC Lead uden tag", "SC Opdigtet Person"].filter(function (n) { return txt.indexOf(n) > -1; });
    T(vist.length === 1 && vist[0] === "SC Tagbutik", "filteret »Tags er Sc messe« viser " + JSON.stringify(vist));
    try { var r2 = crmVisAktiv().regler.length - 1; if (r2 >= 0) await crmRegelFjern(r2); await kunderneTegn(true); await V(300); } catch (e) {}
    var txt2 = String((document.getElementById("dside-crm") || document.getElementById("bsKunder") || {}).textContent || "");
    T(txt2.indexOf("SC Lead uden tag") > -1 && txt2.indexOf("SC Tagbutik") > -1, "efter at reglen er fjernet, står alle leads ikke igen");
  } catch (e) { fejl.push("prøven kastede " + e.message); }
  console.log(fejl.length ? "SELE CRMTAG FEJL " + W + ": " + fejl.join(" | ") : "SELE CRMTAG OK " + W + ": filteret med et eget tag viser kun leadet med tagget, også før visningerne er hentet");
}, 3200);
