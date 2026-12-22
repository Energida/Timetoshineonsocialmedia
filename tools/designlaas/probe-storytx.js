/* STORYTX (ren fejl 22/12, regel 6; UX-tråden på live): i storyserien stod teksten i feltet under »Tekster« skåret over på 390 — feltet var én linje højt og voksede først,
   når kunden skrev. Prøven åbner en story-brief, tegner storyserien igen (som et klik på »Efter opslaget«) og har to storyer: én med teksten »Hvordan planlægger du din uge? …« og én tom med samme lange pladsholder. Hvert synligt felt
   under »Tekster« skal vise hele sin tekst (eller hele pladsholderen): scrollHeight højst clientHeight + 1, eller feltet kan rulles over 160 px. På 390 skal mindst ét felt
   stå på to linjer eller mere, ellers måler prøven ikke det, den skal. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    try { briefAutosavePlan = function () {}; } catch (e) {} window.kursusBlobGem = function () {};
    var Q = "Hvordan planlægger du din uge? Vis os din kalender, og fortæl, hvad du gør først mandag morgen";
    IDEER.push({ id: "stx1", titel: "PRØVE Story", soejle: "Story", type: "Story", status: "Planlagt", dato: "2026-12-22", brief: { format: "Story", storytype: "Opbygning til deling",
      storyserie: [{ t: "Tekst", tOn: true, q: Q, s: ["", ""], m: "" }, { t: "Tekst", tOn: true, q: "", ide: Q, s: ["", ""], m: "" }] } });
    try { openBriefSide("stx1"); } catch (e) { fejl.push("briefen: " + e.message); }
    var fl = [];
    for (var w = 0; w < 30 && !fl.length; w++) { await V(250); fl = [].filter.call(document.querySelectorAll("#storySerie textarea.ss-tx"), function (t) { return t.getClientRects().length; }); }
    await V(600);
    /* fejlen kom, når storyserien blev tegnet igen (»Efter opslaget«, »+ Meningsmåling« …): briefens autoGro måler kun ved åbning */
    try { ssRerend(undefined, true); } catch (e) { fejl.push("ssRerend: " + e.message); } await V(700);
    var synlige = function () { return [].filter.call(document.querySelectorAll("#storySerie textarea.ss-tx"), function (t) { return t.getClientRects().length; }); };
    fl = synlige();
    var flere = false;
    var maal = function (ta, k) {
      var tom = !ta.value; if (tom) ta.value = ta.placeholder; var sh = ta.scrollHeight, ch = ta.clientHeight, oy = getComputedStyle(ta).overflowY; if (tom) ta.value = "";
      if (ch > 50) flere = true;
      T(sh <= ch + 1 || (ch >= 150 && oy !== "hidden"), W + " felt " + (k + 1) + (tom ? " (tomt, pladsholder)" : "") + ": teksten er " + sh + " px, men feltet viser kun " + ch + " px — den står skåret over");
      T(ch <= sh + 4, W + " felt " + (k + 1) + ": feltet er " + ch + " px, men teksten kun " + sh + " px — feltet er for højt");   /* skærpet efter 1:1 22/12: ingen øvre grænse før */
      if (tom) T(ta.value === "" && !String((ssTx(ssListe()[1]).lag[0] || {}).t || ""), W + " felt " + (k + 1) + ": det tomme felt har fået pladsholderen som tekst");
    };
    /* STORYFUNK tændt (Idas klik 22/12): tekstfeltet står i værktøjet »Tekst«, som kunden åbner — prøven åbner det i hver story og måler det samme felt (ikke lempet) */
    var sfVk = [].slice.call(document.querySelectorAll('#storySerie .ss-el.sf-ny .sf-vaerk .sf-vk[data-vk="tekst"]'));
    if (sfVk.length) {
      T(sfVk.length >= 2, "STORYFUNK: begge storyer skal have værktøjet »Tekst« (" + sfVk.length + ")");
      fl = [];
      for (var q = 0; q < sfVk.length; q++) {
        var knap = document.querySelectorAll('#storySerie .ss-el.sf-ny .sf-vaerk .sf-vk[data-vk="tekst"]')[q];
        if (!knap) break; knap.click(); await V(500);
        synlige().forEach(function (t) { if (fl.indexOf(t) < 0) { fl.push(t); maal(t, fl.length - 1); } });
      }
    }
    T(fl.length >= 1, "ingen felter under »Tekster« i storyserien — prøven måler ikke det, den skal");
    if (sfVk.length) T(fl.length >= 2, "STORYFUNK: tekstfeltet i begge storyer skal kunne måles (" + fl.length + ")");
    if (!sfVk.length) fl.forEach(maal);
    /* skrivning: ssTxInd skal give hele teksten plads med det samme (+2 for kanten) */
    var f0 = synlige()[0] || fl[0];
    if (f0) { f0.value = Q + " og hvad gør du fredag eftermiddag, når ugen er ved at være slut?"; f0.dispatchEvent(new Event("input", { bubbles: true })); await V(150);
      T(f0.scrollHeight <= f0.clientHeight + 1 || (f0.clientHeight >= 150 && getComputedStyle(f0).overflowY !== "hidden"), W + " felt 1 efter skrivning: teksten er " + f0.scrollHeight + " px, men feltet viser kun " + f0.clientHeight + " px"); }
    T(W > 899 || flere, W + ": intet felt står på to linjer — prøvens tekst er for kort til at måle det, den skal");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  console.log("SELE STORYTX " + (fejl.length ? "FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.slice(0, 6).join(" | ") : "OK " + W + " (" + n + " tjek)"));
}, 3000);
