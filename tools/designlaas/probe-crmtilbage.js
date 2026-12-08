/* v____ · TILBAGE FRA EN KUNDE VISER SAMME SØGNING (Ida 8/12: »når jeg klikker på en kunde i crm jeg har søgt på, og klikker tilbage - at jeg så kommer tilbage til præcis samme side -
   altså så jeg stadig kan se de kunder der kom frem på søgningen«). Før blev søgningen ryddet, hver gang CRM blev åbnet. Prøven sår en kunde, søger på den, åbner kunden fra rækken,
   går tilbage og kræver: søgeordet står stadig i feltet, og listen viser de samme rækker. Derefter: menuens »CRM« starter stadig forfra. Køres af koer.sh i Backstage-selen på 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], foer = [], efter = [];
  var raekker = function () { return [].map.call(document.querySelectorAll("#dside-crm .crm2-r:not(.crm2-h) .c-kunde"), function (e) { return (e.textContent || "").trim(); }); };
  try {
    VIRKSOMHEDSKODER["PROEVECRM2"] = { virksomhed: "Tilbageprøven", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    visDashSide("crm"); await V(3000);
    crmSoegAabn(); await V(300);
    var f = document.getElementById("bsKundeSoeg"); if (!f) fejl.push("søgefeltet åbnede ikke");
    else {
      f.value = "Tilbageprøven"; f.dispatchEvent(new Event("input", { bubbles: true })); await V(600);
      foer = raekker(); if (foer.length !== 1) fejl.push("søgningen gav " + foer.length + " rækker, ventede 1 — prøven måler ikke det, den skal");
      var noegle = Object.keys(CRM_RK || {}).filter(function (k) { return CRM_RK[k].kode === "PROEVECRM2"; })[0];
      if (!noegle) fejl.push("den såede kunde står ikke i CRM");
      else {
        crmAabnRaekke(noegle); await V(1500);
        var ks = document.getElementById("dside-kundeside"); if (ks && getComputedStyle(ks).display === "none") fejl.push("kundens side åbnede ikke");
        var tb = [].filter.call(document.querySelectorAll("#dashMain [data-tilbage-kilde], #dashMain .bs-tilbage"), function (e) { return e.offsetParent !== null; })[0];
        if (tb) tb.click(); else visDashSide("crm");
        await V(1500);
        var f2 = document.getElementById("bsKundeSoeg"); efter = raekker();
        if (!f2) fejl.push("efter Tilbage er søgefeltet lukket");
        else if (f2.value !== "Tilbageprøven") fejl.push("efter Tilbage står der »" + f2.value + "« i søgefeltet, ikke »Tilbageprøven«");
        if (efter.join("|") !== foer.join("|")) fejl.push("efter Tilbage viser listen " + efter.length + " rækker, før " + foer.length);
        /* menuens CRM starter forfra */
        var mk = document.querySelector('.dsb-item[data-side="crm"]'); if (mk) mk.click(); else { window.__CRM_HUSK = null; visDashSide("crm"); }
        await V(1500);
        if (String(BS_KUNDE_SOEG || "") !== "") fejl.push("menuens »CRM« beholdt søgningen »" + BS_KUNDE_SOEG + "«");
      }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (x) { console.log("SELE CRMTILBAGE FEJL: " + x); });
  console.log(fejl.length ? "SELE CRMTILBAGE FEJL: " + fejl.length + " fund" : "SELE CRMTILBAGE OK: søgningen og " + efter.length + " række står efter Tilbage fra kunden; menuens CRM starter forfra");
}, 3500);
