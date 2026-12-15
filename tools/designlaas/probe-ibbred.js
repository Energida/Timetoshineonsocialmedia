/* INDBAKKEN GÅR ALDRIG UD OVER SKÆRMEN (Ida 15/12 i Backstage › Indbakken på ca. 1000 px: »hvad helvede er dette??« · »layoutet går ud over skærmen!!«): de to spalter voksede til det længste ord,
   der ikke kan brydes — et langt link i en kundes besked gjorde højre spalte ca. 1170 px bred, og »Vælg kunde«, »Skriv en besked« og svarene stod halvt uden for skærmen.
   Prøven lægger opdigtede data i testkopien (intet gemmes): et langt link, et langt kundenavn uden mellemrum, mange aktivitetsforslag med lange navne, og måler Backstages Indbakke
   på bredden, den køres i: intet element i Indbakken må stå uden for skærmen (højre kant ≤ skærmens), ingen vandret rul, og spalterne er lige brede på computeren. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {}
    var navne = { K1: "Kobborg Hudpleje og Wellness", K2: "Prøvekunde to", K3: "Frederikkestorm_Hudpleje_og_Skønhedsklinik_Aarhus_ApS" };
    window.venterKundeNavn = function (k) { return navne[k] || k; };
    window.bf3BeskedKunder = function () { return Object.keys(navne).map(function (k) { return { k: k, n: navne[k] }; }); };
    window.venterHent = async function () { window.__VENTER = []; return []; };
    window.rodebutikHent = async function () {}; window.rodebutikGem = function () {}; RODEBUTIK = [{ id: "n1", t: "Ring til https://www.eksempel-på-en-meget-lang-adresse-uden-mellemrum.dk/kampagner/julekampagne-2026/forside", dato: "2026-12-15" }];
    window.bf3BeskederHent = async function () { return [
      { kode: "K1", id: "b2", t: "Hej Ida, tak for sidst! Jeg har et spørgsmål om opgaven med kontoudtoget.", fra: "kunde", dato: "2026-12-15" },
      { kode: "K1", id: "b3", t: "Her er linket: https://www.dropbox.com/scl/fi/abcdefghijklmnopqrstuvwxyz0123456789/Kobborg_Hudpleje_julekampagne_2026_endelig_version.mp4?rlkey=xyz123456789&dl=0", fra: "kunde", dato: "2026-12-15" },
      { kode: "K3", id: "b4", t: "Tak!", fra: "kunde", dato: "2026-12-14" } ]; };
    window.aktForslagAlle = async function () { var l = []; for (var i = 0; i < 12; i++) l.push({ id: "f" + i, navn: i === 3 ? "Opslag_til_FB_og_Insta_med_hashtags_#julekampagne2026#hudpleje#wellness" : "Står op drikker the med min kæreste " + i, kat: i % 2 ? "Arbejde" : "Driftsudgifter" }); return l; };
    try { visDashSide("indbakke"); } catch (e) {} await V(1500); try { await indbakkeTegn(); } catch (e) { fejl.push("indbakkeTegn fejlede: " + (e && e.message)); } await V(900);
    var rod = document.getElementById("bsIndbakke"), W = document.documentElement.clientWidth;
    if (!rod || !rod.querySelector(".ib2, .ib3")) fejl.push("Indbakken er ikke tegnet"); else {
      var ud = [];
      [].forEach.call(rod.querySelectorAll("*"), function (e) { var q = e.getBoundingClientRect(); if (q.width > 0 && q.height > 0 && getComputedStyle(e).visibility !== "hidden") { n++; if (q.right > W + 1 || q.left < -1) ud.push((e.className && typeof e.className === "string" ? e.className.split(" ")[0] : e.tagName) + " (" + Math.round(q.left) + "–" + Math.round(q.right) + ")"); } });
      if (ud.length) fejl.push(ud.length + " ting står uden for skærmen (" + W + " px): " + ud.slice(0, 4).join(", "));
      if (document.documentElement.scrollWidth > W + 1) fejl.push("vandret rul (" + document.documentElement.scrollWidth + " > " + W + ")");
      var to = rod.querySelector(".bs3-to"); if (to && innerWidth >= 1000) { var w = [].map.call(to.children, function (c) { return Math.round(c.getBoundingClientRect().width); }); n++; if (w.length === 2 && Math.abs(w[0] - w[1]) > 1) fejl.push("spalterne er ikke lige brede (" + w.join(", ") + ")"); }
      n++; if (!/dropbox/.test(rod.textContent)) fejl.push("beskeden med linket står der ikke");
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE IBBRED FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE IBBRED FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE IBBRED OK " + innerWidth + ": " + n + " tjek (intet i Indbakken står uden for skærmen)");
})();
