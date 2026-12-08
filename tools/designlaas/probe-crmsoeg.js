/* v____ · CRM's SØGEFELT ER ÉN PILLE, OG E-MAILEN STÅR I LISTEN (spærre for fejlen 8/12, Ida med billede: »hvorfor ødelægges designe ii søgefeltet på den måde med baggrunden når jeg
   skriver noget?« · »jeg vil gerne kunne se kundernes e-mail på forsiden også«). Backstages fælles regel gør alle tekstfelter hvide med !important; rettelsen stod kun i telefonens blok,
   så feltet lå som en hvid kasse oven på den grå pille på computeren. Prøven åbner søgningen, skriver en mail og kræver: feltet har ingen egen baggrund, kant, skygge eller hjørner,
   og pillen har sin egen grå flade. Derefter: kolonnen »E-mail« står i listen. Køres af koer.sh i Backstage-selen på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], W = window.innerWidth, maalt = "";
  try {
    visDashSide("crm"); await V(3000);
    crmSoegAabn(); await V(400);
    var f = document.getElementById("bsKundeSoeg");
    if (!f) fejl.push("søgefeltet åbnede ikke");
    else {
      f.focus(); f.value = "proeve@eksempel.dk"; f.dispatchEvent(new Event("input", { bubbles: true })); await V(500);
      f = document.getElementById("bsKundeSoeg") || f;
      var cs = getComputedStyle(f), p = f.closest(".crm2-soeg"), ps = p ? getComputedStyle(p) : null;
      var gennemsigtig = /rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor);
      maalt = "felt " + cs.backgroundColor + " · pille " + (ps ? ps.backgroundColor : "mangler");
      if (!gennemsigtig) fejl.push("søgefeltet har sin egen baggrund " + cs.backgroundColor + " oven på pillen");
      if (cs.boxShadow && cs.boxShadow !== "none") fejl.push("søgefeltet har skygge " + cs.boxShadow);
      if (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0) fejl.push("søgefeltet har kant " + cs.borderTopWidth);
      if (parseFloat(cs.borderTopLeftRadius) > 0) fejl.push("søgefeltet har egne hjørner " + cs.borderTopLeftRadius);
      if (!ps) fejl.push("pillen .crm2-soeg mangler"); else if (/rgba\(0, 0, 0, 0\)|transparent|rgb\(255, 255, 255\)/.test(ps.backgroundColor)) fejl.push("pillen har ingen grå flade (" + ps.backgroundColor + ")");
      if (p) { var fr = f.getBoundingClientRect(), pr = p.getBoundingClientRect(); if (fr.left < pr.left - 1 || fr.right > pr.right + 1 || fr.top < pr.top - 1 || fr.bottom > pr.bottom + 1) fejl.push("feltet stikker ud af pillen (vandret " + Math.round(fr.left) + "–" + Math.round(fr.right) + " mod " + Math.round(pr.left) + "–" + Math.round(pr.right) + ", lodret " + Math.round(fr.top) + "–" + Math.round(fr.bottom) + " mod " + Math.round(pr.top) + "–" + Math.round(pr.bottom) + ")"); }
      f.value = ""; f.dispatchEvent(new Event("input", { bubbles: true })); await V(400);
    }
    if (W >= 900) {
      var hoveder = [].map.call(document.querySelectorAll("#dside-crm .crm2-h .crm2-c"), function (e) { return (e.textContent || "").replace(/[↓↑]/g, "").trim(); });
      if (hoveder.indexOf("E-mail") < 0) fejl.push("kolonnen »E-mail« står ikke i CRM-listen (" + hoveder.join(" · ") + ")");
      else if (hoveder.indexOf("E-mail") !== hoveder.indexOf("Kontaktperson") + 1 && hoveder.indexOf("Kontaktperson") > -1) fejl.push("»E-mail« står ikke lige efter »Kontaktperson« (" + hoveder.join(" · ") + ")");
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (x) { console.log("SELE CRMSOEG FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE CRMSOEG FEJL " + W + ": " + fejl.length + " fund" : "SELE CRMSOEG OK " + W + ": søgefeltet er én pille (" + maalt + ")" + (W >= 900 ? ", og »E-mail« står i listen" : ""));
}, 3500);
