/* OPGAVEN FØRST, NÅR LEKTIONEN ER FÆRDIG (Ida 11/12: »det er vigtigt at opgaverne kun kommer frem når kunden har markeret lektionen som færdig«).
   Måles i forløbets liste: en lektion med opgave, som ikke er markeret færdig, har hverken opgaveflise eller pil; markeret færdig har den begge. Gælder også testprofilen med »alt åbent«. Prøvedata, intet gemmes. */
(async function () { var fejl = [], V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  await V(3500);
  var glSet = Object.assign({}, KURSUS_SET), glDef = CURRENT_DEF && CURRENT_DEF.alt_aabent, glL = KURSUS_LEKTIONER.slice();
  try {
    var x = { id: "9-1", titel: "Prøvelektion", video: "https://vimeo.com/1", ovelse: [{ type: "tekst", spm: "Hvad gør dig glad?" }] };
    KURSUS_LEKTIONER.push(x);
    [false, true].forEach(function (alt) {
      try { if (CURRENT_DEF) CURRENT_DEF.alt_aabent = alt; } catch (e) {}
      ["9-1", "9-2"].forEach(function (k) { delete KURSUS_SET[k]; });
      var ikke = lksLek(x, "9-1"); 
      if (/lks-oev-pil/.test(ikke)) fejl.push((alt ? "alt åbent: " : "") + "pilen til opgaven står, før lektionen er markeret færdig");
      if (/class="[^"]*lks-oev[ "-][^"]*"/.test(ikke.replace(/lks-oev-pil/g, ""))) fejl.push((alt ? "alt åbent: " : "") + "opgaveflisen står, før lektionen er markeret færdig");
      KURSUS_SET["9-1"] = true;
      var faerdig = lksLek(x, "9-1");
      if (!/lks-oev-pil/.test(faerdig)) fejl.push((alt ? "alt åbent: " : "") + "pilen til opgaven mangler, når lektionen er markeret færdig");
    });
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally { KURSUS_SET = glSet; KURSUS_LEKTIONER.length = 0; glL.forEach(function (y) { KURSUS_LEKTIONER.push(y); }); try { if (CURRENT_DEF) { if (glDef === undefined) delete CURRENT_DEF.alt_aabent; else CURRENT_DEF.alt_aabent = glDef; } } catch (e) {} }
  fejl.forEach(function (f) { console.log("SELE OPGFAERDIG FEJL " + innerWidth + ": " + f); });
  console.log("SELE OPGFAERDIG " + (fejl.length ? "FEJLET " + fejl.length : "OK") + " " + innerWidth);
})();
