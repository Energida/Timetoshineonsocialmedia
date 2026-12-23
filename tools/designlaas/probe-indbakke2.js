/* FEJNING 23/12 (lås 22/12 kl. 23.10): overskriften står lige OVER rammen (søskende før .ib2-ramme) eller som før inde i den.
*/
/* INDBAKKEN I BACKSTAGE (Ida 8/12: »byg indbakken nu … To Do skal kun være under get shit done og ikke i indbakken! og husk jeg skal kunne handle på alle ting i indbakken mm - inkl skrive beskeder til kunder« · klik »Ja, sådan« på artifact VwQiBbb2rYCqC2PDuyQzh3).
   1) Fire rammer: Opgaver fra kunder · Beskeder til kunder · Jeg skal bare have skrevet det ned · Mangler et produkt. 2) Ingen to-do i Indbakken. 3) Hver flise har rullemenu med handling, vej videre (»Åbn opslaget«, »Gå til kunden«) og »Slet«/»Fjern fra Indbakken« (Ida 8/12: »jeg skal kunne slette dem også og lave ALT den navigation jeg har brug for«).
   4) Beskedfeltet står fremme med kundevælger og skrivefelt, og intet automatisk plus dækker det. 5) Vedhæft er ikke med (kræver sikkerhedskontrakten). 6) Ingen vandret rul; på computer er de to spalter lige brede.
   Køres i Backstage på 390 og 1440 med opdigtede prøvedata, der kun lever i testkopien; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {}
    var navne = { K1: "Prøvekunde et", K2: "Prøvekunde to" };
    window.venterKundeNavn = function (k) { return navne[k] || k; };
    window.bf3BeskedKunder = function () { return Object.keys(navne).map(function (k) { return { k: k, n: navne[k] }; }); };
    var rk = [
      { slags: "godkend", kode: "K1", kunde: navne.K1, titel: "Prøveopslag et", sub: "Godkend", id: "a1", ja: "Ja", nej: "Nej", dato: "2026-12-08" },
      { slags: "retur", kode: "K2", kunde: navne.K2, titel: "Prøveopslag to", sub: "Sendt retur", id: "a2", ja: "Åbn", nej: "Set", dato: "2026-12-07", noegle: "retur:a2:2026-12-07" },
      { slags: "postet", kode: "K2", kunde: navne.K2, titel: "Prøveopslag tre", sub: "Er det postet?", id: "a5", ja: "Ja, postet", nej: "Ny dato", dato: "2026-12-06" },
      { slags: "todo", kode: "K1", kunde: navne.K1, titel: "PRØVE-TODO-MÅ-IKKE-SES", sub: "To-do", id: "t1", ja: "Færdig", nej: "", dato: "2026-12-06" }
    ];
    window.venterHent = async function () { window.__VENTER = rk; return rk; };
    window.rodebutikHent = async function () {}; window.rodebutikGem = function () {};
    RODEBUTIK = [{ id: "n1", t: "Prøvenote", dato: "2026-12-08", tid: "09:12" }];
    window.bf3BeskederHent = async function () { return [{ kode: "K2", id: "b2", t: "Prøvebesked fra kunden", fra: "kunde", dato: "2026-12-08" }]; };
    window.bf3UdenProdListe = function () { return [{ type: "ideer", et: "Idé til manus", r: { id: "m1", t: "Prøveidé", dato: "2026-12-05" } }]; };
    try { localStorage.removeItem("bs_venter_set"); } catch (e) {}
    try { visDashSide("indbakke"); } catch (e) {} await V(1500); try { await indbakkeTegn(); } catch (e) { fejl.push("indbakkeTegn fejlede: " + (e && e.message)); } await V(900);
    var rod = document.querySelector("#bsIndbakke .ib2");
    if (!rod) fejl.push("den nye Indbakke er ikke tegnet (#bsIndbakke .ib2 mangler)"); else {
      var ram = [].slice.call(rod.querySelectorAll(".ib2-ramme")), tit = ram.map(function (e) { return (function (h) { if (!h) return e.textContent; var c = h.cloneNode(true); [].forEach.call(c.querySelectorAll(".ib2-antal"), function (x) { x.remove(); }); return c.textContent; })((e.querySelector(":scope > .ib2-ovs") || (e.previousElementSibling && e.previousElementSibling.matches(".ib2-ovs") ? e.previousElementSibling : null)) || e.querySelector(".bs3-ver")).replace(/\s*·.*$/, "").trim()   /* overskriften er .ib2-ovs med antallet i .ib2-antal siden v3570 (10/12) */; }); n++;
      ["Opgaver fra kunder", "Beskeder til kunder", "Jeg skal bare have skrevet det ned", "Mangler et produkt"].forEach(function (t) { if (tit.indexOf(t) < 0) fejl.push("rammen »" + t + "« mangler (har: " + tit.join(" | ") + ")"); });
      if (/PRØVE-TODO-MÅ-IKKE-SES/.test(rod.textContent)) fejl.push("en to-do står i Indbakken (hører kun til under Get shit done)"); n++;
      ram.forEach(function (e, i) {
        [].forEach.call(e.querySelectorAll(".bs3-fl:not(.ib2-skriv)"), function (f) { n++; var vl = [].map.call(f.querySelectorAll(".hf-rul-v"), function (x) { return x.textContent.trim() || x.getAttribute("aria-label") || ""; }), navn = f.textContent.trim().slice(0, 40);
          if (!vl.length) { fejl.push("»" + navn + "« under " + tit[i] + " har ingen rullemenu"); return; }
          if (!vl.some(function (x) { return /^(Slet|Fjern fra Indbakken)$/.test(x); })) fejl.push("»" + navn + "« under " + tit[i] + " kan ikke slettes (" + vl.join(", ") + ")");
          if (/^(Opgaver fra kunder|Beskeder til kunder)$/.test(tit[i]) && vl.indexOf("Gå til kunden") < 0) fejl.push("»" + navn + "« under " + tit[i] + " mangler »Gå til kunden«");
          if (tit[i] === "Opgaver fra kunder" && !vl.some(function (x) { return /^Åbn/.test(x); })) fejl.push("»" + navn + "« mangler »Åbn opslaget«"); }); });
      var sk = document.getElementById("ib2Skriv"), felt = document.getElementById("ib2Tekst"), kv = document.getElementById("ib2Kunde"); n++;
      if (!sk || !felt || !kv) fejl.push("beskedfeltet mangler (flise, skrivefelt eller kundevælger)"); else {
        if (felt.getBoundingClientRect().height < 30 || getComputedStyle(felt.closest(".sendfelt") || felt).display === "none") fejl.push("skrivefeltet »Skriv en besked« ses ikke");
        if (sk.querySelector(".bf3-autoplus, .hus-plus-rk")) fejl.push("et automatisk plus står i beskedflisen"); }
      if (rod.querySelector(".ib2-fil, [onclick*='ib2FilVaelg']")) fejl.push("Vedhæft er med (må først ud efter sikkerhedskontrakten)");
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) fejl.push("vandret rul i Indbakken");
      if (innerWidth >= 1000 && ram.length >= 2) { var w = ram.map(function (e) { return Math.round(e.getBoundingClientRect().width); }); n++; if (Math.max.apply(null, w) - Math.min.apply(null, w) > 1) fejl.push("rammerne er ikke lige brede (" + w.join(", ") + ")"); }
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE INDBAKKE2 FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE INDBAKKE2 FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE INDBAKKE2 OK " + innerWidth + ": Indbakken har de fire rammer, ingen to-do, alt kan der handles på, beskedfeltet står fremme (" + n + " tjek)");
})();
