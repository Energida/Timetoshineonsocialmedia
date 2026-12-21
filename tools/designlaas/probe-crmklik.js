/* CRMKLIK (morgentjekket 21/12, løfte 8 på 1440: »Knapper uden synlig virkning: bs_crm »StatusKunde↑ProduktTags…« (crmKlik(event))«). Rammen om hele CRM-tabellen bar klikket, så overskriftsrækken var en del af en knap, der intet gjorde.
   Kør kun i selen med fiktive kontakter: intet element med crmKlik må rumme overskriftsrækken; et tryk på en række åbner stadig rækken; firkanten markerer rækken; »Markér alle« markerer alle; en kolonneoverskrift åbner stadig sin menu. */
setTimeout(async function () {
  var W = innerWidth, fejl = [], T = function (b, t) { if (!b) fejl.push(t); }, V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  try {
    visDashSide("crm"); await V(2000);
    CUSTOMERS = Array.from({ length: 6 }, function (_, i) { return { id: "kk" + i, kunde: "KK Butik " + i, kontaktperson: "Lene", produkt: "", status: "Lead" }; });
    try { CRM_VALGT = {}; } catch (e) {}
    await kunderneTegn(true); await V(500);
    var side = document.getElementById("bsKunder") || document;
    var hd = side.querySelector(".crm2-h");
    T(!!hd || W < 900, "overskriftsrækken (.crm2-h) findes ikke");
    var med = [].slice.call(side.querySelectorAll('[onclick*="crmKlik"]'));
    T(med.length >= 1, "intet element bærer crmKlik — rækkerne kan ikke trykkes");
    T(!med.some(function (m) { return hd && m.contains(hd); }), "overskriftsrækken ligger i et element med onclick=\"crmKlik(event)\" (død knap i morgentjekket)");
    var ra = side.querySelector(".crm2-ra");
    T(!!ra, "ingen rækker i CRM");
    var aabnet = "";
    var gl = window.crmAabnRaekke; window.crmAabnRaekke = function (k) { aabnet = k; };
    if (ra) { var c = ra.querySelector(".crm2-c.c-kunde") || ra; c.click(); await V(200); T(!!aabnet, "et tryk på en række åbner den ikke længere"); }
    window.crmAabnRaekke = gl;
    var vb = ra && ra.querySelector("[data-valg]");
    if (vb) { vb.click(); await V(300); T(Object.keys(CRM_VALGT || {}).length === 1, "firkanten på rækken markerer ikke rækken (" + Object.keys(CRM_VALGT || {}).length + ")"); }
    var alle = side.querySelector("[data-valg-alle]");
    T(!!alle || (!hd && W < 900), "»Markér alle« findes ikke i overskriften");
    if (alle) { try { CRM_VALGT = {}; } catch (e) {} await kunderneTegn(true); await V(300); alle = (document.getElementById("bsKunder") || document).querySelector("[data-valg-alle]"); var nR = (document.getElementById("bsKunder") || document).querySelectorAll(".crm2-ra").length; alle.click(); await V(400); T(nR > 0 && Object.keys(CRM_VALGT || {}).length === nR, "»Markér alle« markerer " + Object.keys(CRM_VALGT || {}).length + " af " + nR + " viste rækker"); }
    try { CRM_VALGT = {}; await kunderneTegn(true); } catch (e) {}
  } catch (e) { fejl.push("prøven kastede " + e.message); }
  console.log(fejl.length ? "SELE CRMKLIK FEJL " + W + ": " + fejl.join(" | ") : "SELE CRMKLIK OK " + W + ": klikket sidder kun på rækkerne, rækker, firkanter og »Markér alle« virker");
}, 3200);
