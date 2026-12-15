/* LEADTAST — FELTET, MAN SKRIVER I, STÅR OVER TASTATURET I »NYT LEAD« (Ida 15/12, ordret: »designet af nyt lead på telefonen duer ikke! når jeg fx klikker på butikkens navn - så kan jeg ikke se der jeg skriver!«).
   Prøven åbner Backstage › CRM › »Nyt lead« på 390 og lægger et tastatur på 336 px (iPhone) over bunden, som på telefonen: først trykkes i feltet, SÅ kommer tastaturet
   (visualViewport bliver lavere). For hvert felt (Butikkens navn, Navn, Mail, Telefon, Tilføj tag) skal hele feltet stå mellem skærmens top og tastaturets kant, og »Gem« skal kunne
   rulles frem over tastaturet. På 1440 (intet tastatur) skal arket stå helt på skærmen med »Gem« synlig. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, H = innerHeight, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var KB = W < 900 ? 336 : 0;
  var tast = function (kb) {
    if (typeof window.arkTastatur === "function") { window.arkTastatur({ height: H - kb, offsetTop: 0 }); return; }
    var m = document.getElementById("bsFlytMenu"); if (m) { m.style.top = "0px"; m.style.bottom = kb + "px"; }   /* den gamle kode: kun slørets bund flyttes */
  };
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { window.crmTagsHent = async function () { CRM_TAGS = ["Gamle kunder", "Gammel kunde", "Salgsturné", "Messe", "Varm", "Kold", "Reset din Energi testkunde", "Nyhedsbrev"]; return CRM_TAGS; }; } catch (e) {}
    try { window.leadProdukterHent = async function () { LEAD_PRODUKTER = ["YOU GOT THIS", "TTS", "Kom i gang med at styrketræne"]; return LEAD_PRODUKTER; }; } catch (e) {}
    nytLeadArk(false); await V(900);
    var ark = document.querySelector("#bsFlytMenu .nl-ark"); if (!ark) throw new Error("»Nyt lead« åbnede ikke");
    if (KB) {
      for (var id of ["gkButik", "gkNavn", "gkMail", "gkTlf", "gkTagNy"]) {
        tast(0); await V(150);
        var f = document.getElementById(id); if (!f || !f.offsetParent) { ok(false, id + ": feltet findes ikke"); continue; }
        try { ark.scrollTop = 0; } catch (e) {}
        f.focus(); await V(60); tast(KB); await V(900);
        var r = f.getBoundingClientRect(), kant = H - KB;
        ok(r.top >= 0 && r.bottom <= kant + 0.5, id + ": feltet står ikke over tastaturet (top " + Math.round(r.top) + ", bund " + Math.round(r.bottom) + ", tastaturets kant " + kant + ")");
        ok(document.activeElement === f, id + ": feltet mistede markøren");
      }
      var gem = [].find.call(ark.querySelectorAll("button"), function (b) { return b.textContent.trim() === "Gem"; });
      if (!gem) ok(false, "fandt ikke »Gem«"); else {
        try { gem.scrollIntoView({ block: "nearest" }); } catch (e) {} await V(500);
        var g = gem.getBoundingClientRect();
        ok(g.top >= 0 && g.bottom <= H - KB + 0.5, "»Gem« kan ikke rulles frem over tastaturet (top " + Math.round(g.top) + ", bund " + Math.round(g.bottom) + ", kant " + (H - KB) + ")");
      }
      var t = ark.querySelector(".ark-t"); try { ark.scrollTop = 0; } catch (e) {} await V(200);
      var tr = t ? t.getBoundingClientRect() : null;
      ok(tr && tr.top >= 0, "titlen »Nyt lead« kan ikke rulles frem (top " + (tr ? Math.round(tr.top) : "—") + ")");
      tast(0); await V(300);
    } else {
      var a = ark.getBoundingClientRect();
      ok(a.top >= 0 && a.bottom <= H + 0.5, "arket står ikke helt på skærmen (top " + Math.round(a.top) + ", bund " + Math.round(a.bottom) + ")");
      var gem2 = [].find.call(ark.querySelectorAll("button"), function (b) { return b.textContent.trim() === "Gem"; });
      var g2 = gem2 ? gem2.getBoundingClientRect() : null;
      ok(g2 && g2.bottom <= H + 0.5 && g2.top >= 0, "»Gem« står ikke på skærmen");
    }
    try { bsFlytLuk(); } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE LEADTAST FEJL " + W + ": " + f); });
  console.log("SELE LEADTAST " + (fejl.length ? "FEJLET " + fejl.length : "OK " + W + " (" + tjek + " tjek)"));
}, 2500);
