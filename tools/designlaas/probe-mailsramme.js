/* MAILSRAMME (REN FEJL fra Ida 26/12 ca. 15.10: »og jeg mangler igen igen igen grå rammer om det hele??« — Backstage › Mails › Ny mail). Låsen 23/12: 1 px #DEDEDE + skygge om HVER flise.
   Prøven åbner Ny mail (det nye ark og det gamle), vælger »Kun mig« og ser I SAMME ØJEBLIK (rammen skal være der fra første billede) og igen 1,5 sek. senere, at de tre fliser, chipsene, emnefeltet, tekstfeltet og
   »Send en prøve til mig« har 1 px grå kant #DEDEDE (og efter 1,5 sek. også skygge: chipsenes og felternes skygge sættes af husets ensretter lidt efter første billede, også på live 4010 — det er ikke rammen). Den valgte chip er rød og tælles ikke. Kører på den bredde, vinduet har. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  function graa(e) { var cs = getComputedStyle(e); return parseFloat(cs.borderTopWidth) === 1 && cs.borderTopStyle === "solid" && /rgb\(222, ?222, ?222\)/.test(cs.borderTopColor) && parseFloat(cs.borderLeftWidth) === 1 && /rgb\(222, ?222, ?222\)/.test(cs.borderLeftColor); }
  function skygge(e) { var s = getComputedStyle(e).boxShadow; return s && s !== "none"; }
  function tjek(ark, hvor, krav, udenSkygge) {
    krav.forEach(function (k) {
      var el = [].filter.call(ark.querySelectorAll(k[0]), function (e) { return e.getClientRects().length; });
      n++; if (el.length < k[2]) { fejl.push(hvor + ": " + k[1] + " findes ikke (" + el.length + " af mindst " + k[2] + ")"); return; }
      var u = el.filter(function (e) { return !graa(e); }), s = el.filter(function (e) { return !skygge(e); });
      if (u.length) fejl.push(hvor + ": " + u.length + " af " + el.length + " " + k[1] + " har ikke 1 px grå ramme #DEDEDE (" + getComputedStyle(u[0]).borderTopWidth + " " + getComputedStyle(u[0]).borderTopColor.replace(/\s/g, "") + ")");
      if (s.length && !udenSkygge) fejl.push(hvor + ": " + s.length + " af " + el.length + " " + k[1] + " har ingen skygge");
    });
  }
  function ark() { return [].filter.call(document.querySelectorAll("#arkSlor .ark.mails-ny-ark"), function (e) { return e.getClientRects().length; })[0]; }
  try {
    for (var v = 0; v < 60 && typeof mrGaaTil !== "function"; v++) await V(150);
    mrGaaTil("mails"); await V(600);
    var aabn = [["det nye Ny mail-ark", function () { mailOutNyArk(); }, true], ["det gamle Ny mail-ark", function () { mailsNyArk(); }, false]];
    for (var i = 0; i < aabn.length; i++) {
      try { if (typeof arkLuk === "function") arkLuk(); } catch (e) {} await V(400);
      if (typeof (i === 0 ? window.mailOutNyArk : window.mailsNyArk) !== "function") { fejl.push(aabn[i][0] + " kan ikke åbnes (funktionen findes ikke)"); continue; }
      aabn[i][1](); var a = ark(); n++;
      if (!a) { fejl.push(aabn[i][0] + " åbnede ikke"); continue; }
      var menu = a.querySelector("#arkChips > select");   /* NYMAILTIL (Mails-tråden 26/12): bag MAILOUT_MENU_TIL er »Til« husets rullemenu (en select med husets kant), ikke chips */
      tjek(a, aabn[i][0] + " (første billede)", [[".ark-chip:not(.on)", "chips", menu ? 0 : 1]], true);
      if (aabn[i][2]) {
        var kc = [].filter.call(a.querySelectorAll(".ark-chip"), function (c) { return /Kun mig/.test(c.textContent) && c.getClientRects().length; })[0];
        n++; if (kc) kc.click();
        else if (menu && [].some.call(menu.options, function (o) { return o.value === "mig"; })) { menu.value = "mig"; menu.dispatchEvent(new Event("change", { bubbles: true })); }
        else { fejl.push("»Kun mig« findes hverken som chip eller i rullemenuen i " + aabn[i][0]); continue; }
        a = ark();
        for (var q = 0; q < 300 && !(a && a.querySelectorAll(".mailout-del-fl").length >= 3); q++) { await V(10); a = ark(); }   /* fliserne tegnes lige efter klikket: tjekket tages i det første billede, de står i */
        tjek(a, aabn[i][0] + " efter »Kun mig« (første billede med fliserne)", [[".mailout-del-fl", "fliser", 3], [".ark-chip:not(.on)", "chips", 1], [".ark-titel-felt", "emnefelter", 1], [".ark-felt", "tekstfelter", 1], [".mailout-proeve", "»Send en prøve til mig«", 1]], true);
        await V(1500); a = ark();
        tjek(a, aabn[i][0] + " 1,5 sek. senere", [[".mailout-del-fl", "fliser", 3], [".ark-chip:not(.on)", "chips", 1], [".ark-titel-felt", "emnefelter", 1], [".ark-felt", "tekstfelter", 1], [".mailout-proeve", "»Send en prøve til mig«", 1]]);
      }
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE MAILSRAMME FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE MAILSRAMME FEJL " + W + ": " + fejl.length + " fund" : "SELE MAILSRAMME OK " + W + ": Ny mail har 1 px grå ramme #DEDEDE og skygge på fliser, chips, emne- og tekstfelt og prøveknappen fra første billede (" + n + " tjek)");
}, 1500);
