/* FEJNING 23/12 (lås 22/12 kl. 23.10): overskriften står lige OVER rammen (søskende før .ib2-ramme) eller som før inde i den.
*/
/* 9/12 · INDBAKKEN SOM IDÉBANKEN (Ida 9/12: »Jeg vil meget hellere have designet lidt ligesom idé banken … overskrifter med stort« · »mangler skygger på fliserne inde i« · klik »Ja, sådan«).
   Kræver i Backstage › Indbakken på den bredde, vinduet har: hvert afsnit er en hvid flise med skygge (ingen grå flade) · overskriften står i almindelige bogstaver
   (ikke versaler), mindst 24 px · fliserne inde i afsnittene er hvide med skygge og ramme 1px — hvid efter låsen 17/12 (13/12: grå #DEDEDE; før: uden kant). Køres af koer.sh i Backstage-selen på 390 og 1440. */
setTimeout(async function () {
  var fejl = [], N = 0;
  function rgb(s) { return String(s || "").replace(/\s+/g, ""); }
  try {
    var d = new Date().toISOString().slice(0, 10);
    var gemV = window.venterHent, gemB = window.bf3BeskederHent;
    window.venterHent = async function () { return [{ slags: "kommentar", kunde: "Prøvebutikken", kode: "PROEVEOVS1", dato: d, titel: "Prøveopslag med kommentar", sub: "Kommentar fra Prøve Person", id: "povs1", ja: "Svar", nej: "" }]; };
    window.bf3BeskederHent = async function () { return [{ fra: "kunde", kode: "PROEVEOVS1", dato: d, t: "Prøvebesked", id: "povsb1" }]; };
    try {
      visDashSide("indbakke"); await new Promise(function (r) { setTimeout(r, 400); });
      await indbakkeTegn(); await new Promise(function (r) { setTimeout(r, 500); });
    } finally { window.venterHent = gemV; window.bf3BeskederHent = gemB; }
    var rammer = [].slice.call(document.querySelectorAll("#bsIndbakke .ib2-ramme"));
    if (rammer.length < 3) fejl.push("ventede mindst 3 afsnit i Indbakken, fandt " + rammer.length);
    rammer.forEach(function (r) {
      var c = getComputedStyle(r), navn = (r.querySelector(".ib2-ovs, .bs3-ver") || r).textContent.trim().slice(0, 30); N++;
      if (rgb(c.backgroundColor) !== "rgb(255,255,255)") fejl.push("»" + navn + "«: afsnittet er ikke hvidt (" + rgb(c.backgroundColor) + ")");
      if (!c.boxShadow || c.boxShadow === "none") fejl.push("»" + navn + "«: afsnittet har ingen skygge");
      var h = (r.querySelector(":scope > .ib2-ovs") || (r.previousElementSibling && r.previousElementSibling.matches(".ib2-ovs") ? r.previousElementSibling : null));
      if (!h) { fejl.push("»" + navn + "«: ingen stor overskrift (.ib2-ovs) — stod som lille etiket"); return; }
      var hc = getComputedStyle(h);
      if (hc.textTransform === "uppercase") fejl.push("»" + navn + "«: overskriften står i versaler");
      if (parseFloat(hc.fontSize) < 24) fejl.push("»" + navn + "«: overskriften er " + hc.fontSize + " (mindst 24)");
      /* 23/12 (Hurtigsporets 1:1 af FEJNING · INDBAKKEN): overskriften over rammen står 8 px fra den som på husets andre sider (Profil, Målsætninger, Tema), ikke 12 */
      if (h !== r.querySelector(":scope > .ib2-ovs")) { var lu = Math.round(r.getBoundingClientRect().top - h.getBoundingClientRect().bottom); N++; if (Math.abs(lu - 8) > 1) fejl.push("»" + navn + "«: overskriften står " + lu + " px over rammen (skal være 8)"); }
      [].slice.call(r.querySelectorAll(".bs3-fl:not(.bs3-roed)")).forEach(function (f) {
        var fc = getComputedStyle(f); N++;
        if (rgb(fc.backgroundColor) !== "rgb(255,255,255)") fejl.push("»" + navn + "«: en flise er ikke hvid");
        if (!fc.boxShadow || fc.boxShadow === "none") fejl.push("»" + navn + "«: en flise inde i afsnittet har ingen skygge");
        /* 13/12 (HVER HVID FLISE PÅ HVID HAR GRÅ RAMME, vælter »uden grå kant« fra 9/12): fliserne har ramme 1px #DEDEDE */
        /* 17/12 (låsen »INGEN GRÅ RAMME · HVID RAMME OM ALT MED TYDELIGE SKYGGER«, vælter 13/12; Le Chef 19/12): rammen er husets hvide 1 px (eller den gamle grå #DEDEDE) — skyggen kræves stadig ovenfor */
        if (parseFloat(fc.borderTopWidth) !== 1 || (rgb(fc.borderTopColor) !== "rgb(255,255,255)" && rgb(fc.borderTopColor) !== "rgb(222,222,222)")) fejl.push("»" + navn + "«: en flise mangler rammen 1px (hvid efter låsen 17/12) (" + fc.borderTopWidth + " " + rgb(fc.borderTopColor) + ")");
      });
    });
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE INDBAKKEOVS FEJL: " + f); });
  console.log(fejl.length ? "SELE INDBAKKEOVS FEJL: " + fejl.length + " fund" : "SELE INDBAKKEOVS OK: " + N + " målinger — store overskrifter, hvide afsnit og fliser med skygge på " + innerWidth);
}, 2500);
