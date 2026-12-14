/* SPÆRRE CRMPOP (Ida 14/12: »når jeg vælger et tag skal pop uppen forsvinde når jeg har valgt en . hvis jeg vil tilføje flere skal jeg klikke igen. Når jeg vil redigere navn på en egenskab - fx status, så kan jeg ikke gemme!« · »fjern de pinnede kunder fra crm - det skal kun komme op på forsiden og jeg skal pinne kunden inde på selve kundens side«).
   1) Et valgt tag lukker popuppen, og et valgt tag kan fjernes med krydset (Ida 14/12: »jeg skal også kunne slette tags der er valgt!«). 2) Et nyt navn på et valg (Status) gemmes, også når popuppen lukkes med krydset, Escape eller et tryk ved siden af. 3) CRM har ingen pin-række, ingen nål på rækkerne, og pinnede står ikke først. 4) Omdøbningen tæller rækkerne i basen (kilde). */
(async function () {
  var B = innerWidth, fejl = [], vent = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  try {
    window.crmTagsHent = async function () {}; window.crmTagsGem = async function () { return true; }; window.crmValgGem = async function () { return true; };
    CUSTOMERS.length = 0; CUSTOMERS.push({ id: "c1", kunde: "Sele Alfa", status: "Lead", oprettet: "2026-12-01" }, { id: "c2", kunde: "Sele Beta", status: "Lead", oprettet: "2026-12-02" });
    CRM_TAGS = [{ id: "__navne", tags: ["Netværk", "Ven"] }];
    try { visDashSide("crm"); } catch (e) {} await vent(800); try { await kunderneTegn(true); } catch (e) {} await vent(600);
    var rk = Object.keys(CRM_RK || {}).map(function (k) { return CRM_RK[k]; }).filter(function (r) { return !r.erKode; });
    if (!rk.length) fejl.push("ingen CRM-rækker i selen");
    else {
      /* 1 · tag */
      var td = document.querySelector(".crm2-ra .crm2-c") || document.body;
      await crmTagDropdown(td, rk[0]); await vent(100);
      if (!document.getElementById("crmPop")) fejl.push("tag-popuppen åbnede ikke");
      else { crmTagSkift("Netværk"); await vent(300); if (document.getElementById("crmPop")) fejl.push("tag-popuppen står stadig åben efter ét valgt tag"); }
      /* 1b · et valgt tag kan fjernes med krydset (Ida 14/12: »jeg skal også kunne slette tags der er valgt!«) */
      await crmTagDropdown(td, CRM_RK[rk[0].key] || rk[0]); await vent(150);
      var x = document.querySelector('#crmPop .crm2-tag-x[data-v="Netværk"]');
      if (!x) fejl.push("det valgte tag »Netværk« har intet kryds i popuppen");
      else { x.click(); await vent(300); if (crmTagsPaa(crmTagId(CRM_RK[rk[0].key] || rk[0])).indexOf("Netværk") > -1) fejl.push("krydset fjernede ikke tagget"); var xr = x.getBoundingClientRect(); }
      try { crmPopLuk(); } catch (e) {}
      /* 3 · pins */
      KUNDE_PINS = [rk[1].pinKey]; try { await kunderneTegn(true); } catch (e) {} await vent(300);
      var pr = document.querySelector("#crmPins:not([hidden])"); if (pr && pr.children.length) fejl.push("pin-rækken står i CRM (" + pr.children.length + " kunder)");
      if (document.querySelector(".crm2-pinbtn")) fejl.push("nålen står på CRM-rækkerne");
      var foerste = document.querySelector(".crm2-ra:not(.crm2-kode)"); var fk = foerste ? (CRM_RK[foerste.getAttribute("data-rk")] || {}).pinKey : "";
      if (fk && fk === rk[1].pinKey && rk[0].oprettet !== undefined) { var o0 = String(rk[0].opSort || rk[0].oprettet || ""), o1 = String(rk[1].opSort || rk[1].oprettet || ""); if (o0 > o1) fejl.push("den pinnede kunde står først i CRM"); }
      KUNDE_PINS = [];
    }
    /* 2 · navn på et valg, lukket med krydset uden at feltet mistede fokus */
    var valg = []; try { crmValg().status.grupper.forEach(function (g) { g.valg.forEach(function (v) { if (!v.arkiv) valg.push(v.n); }); }); } catch (e) {}
    var navn = valg.filter(function (n) { return n !== "Lead"; })[0];
    if (!navn) fejl.push("ingen statusvalg i selen");
    else {
      var an = document.createElement("button"); an.textContent = "x"; document.body.appendChild(an);
      crmVisningAabn(an); crmPanel("kort", "status", navn); await vent(100);
      var inp = document.getElementById("crmValgNavn");
      if (!inp) fejl.push("navnefeltet åbnede ikke");
      else { inp.value = "Sele Nyt Navn"; crmPanelLuk(); await vent(600); if (!crmValgFind("status", "Sele Nyt Navn")) fejl.push("det nye navn »Sele Nyt Navn« blev ikke gemt, da popuppen blev lukket med krydset"); }
      an.remove();
    }
    /* 4 · kilde: rækketallet tælles i basen */
    var src = String(crmValgOmdoeb); if (!/count:\s*"exact"/.test(src)) fejl.push("omdøbningen tæller ikke rækkerne i basen før skrivningen");
  } catch (e) { fejl.push("prøven faldt: " + e.message); }
  console.log(fejl.length ? "SELE CRMPOP FEJL " + B + ": " + fejl.join(" · ") : "SELE CRMPOP OK " + B + ": tag lukker popuppen · kryds fjerner valgt tag · navnet gemmes ved lukning · ingen pins i CRM · rækketal fra basen");
})();
