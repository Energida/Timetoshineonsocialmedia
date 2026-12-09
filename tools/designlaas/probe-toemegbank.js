/* v____ · »ENERGIDAS IDÉBANK« ER ET VALG I TØM HOVEDET I BACKSTAGE (Ida 9/12: »Kan jeg fra tøm hovedet på min admin-app på nuværende tidspunkt tilføje idéer til Content
   Studio, altså Energidas inspirationsbank?« · svaret var nej · hendes klik: »ja, byg det«). Prøven går vejen som Ida: Tøm hovedet åbnes, teksten skrives, »Vælg« åbnes,
   valget »Energidas idébank« står der præcis én gang og trykkes, arket åbner med valget sat, »Gem« trykkes. Med den huskende base måles, at der er kommet PRÆCIS én ny
   række i energida_idebank, at titlen er hendes tekst, at den er en KLADDE (udgivet = false, så ingen kunde ser den), at kvitteringen siger det, og at intet er skrevet
   i hendes egen liste cs_ideer. Køres af koer.sh på 390 og 1440 med husk-stub.js. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], maalt = "";
  var db = function () { try { return JSON.parse(localStorage.getItem("SELE_DB") || "{}"); } catch (e) { return {}; } };
  var syn = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); };
  try {
    try { var dk = document.getElementById("dagensKort"); if (dk) dk.remove(); } catch (e) {}
    try { visDashSide("overblik"); } catch (e) {} await V(800);
    var TEKST = "Prøveidé fra Tøm hovedet " + innerWidth;
    var foer = (db().energida_idebank || []).length, csFoer = JSON.stringify((db().skema_svar || []).filter(function (r) { return /cs_ideer/.test(JSON.stringify(r)); }));
    bf3ToemTrin1(); await V(500);
    var felt = document.getElementById("toemTekst"); if (!syn(felt)) fejl.push("Tøm hovedet åbnede ikke med skrivefeltet");
    else {
      felt.value = TEKST; felt.dispatchEvent(new Event("input", { bubbles: true }));
      bf3ToemValgAabn(); await V(500);
      var fl = [].filter.call(document.querySelectorAll(".valg-flise"), function (b) { return syn(b) && b.textContent.trim() === "Energidas idébank"; });
      if (fl.length !== 1) fejl.push("valget »Energidas idébank« står " + fl.length + " gange i Tøm hovedet, ikke én");
      else {
        var q = fl[0].getBoundingClientRect(); if (q.height < 43.5) fejl.push("valget er " + Math.round(q.height) + " højt — trykfeltet er under 44");
        if (q.left < -0.5 || q.right > innerWidth + 0.5) fejl.push("valget går ud over skærmen");
        fl[0].click(); await V(900);
        var ark = document.querySelector(".ark"); var drop = document.getElementById("bf3ArkDrop");
        if (!syn(ark)) fejl.push("arket åbnede ikke, da valget blev trykket");
        else {
          var at = ark.querySelector("textarea"); if (!at || at.value.trim() !== TEKST) fejl.push("teksten fulgte ikke med ind i arket (»" + String(at && at.value).slice(0, 40) + "«)");
          if (!drop || drop.textContent.indexOf("Energidas idébank") < 0) fejl.push("arket viser ikke, at det gemmes i »Energidas idébank«");
          var send = ark.querySelector(".ark-send-pille"); if (!syn(send)) fejl.push("arket har ingen synlig »Gem«");
          else {
            send.click(); await V(1800);
            var rk = db().energida_idebank || []; var nye = rk.filter(function (r) { return r && r.titel === TEKST; });
            if (rk.length !== foer + 1) fejl.push("energida_idebank fik " + (rk.length - foer) + " nye rækker, ikke præcis én");
            if (nye.length !== 1) fejl.push(nye.length + " rækker har titlen »" + TEKST + "«");
            else { if (nye[0].udgivet !== false) fejl.push("idéen er ikke en kladde (udgivet = " + nye[0].udgivet + ") — kunderne må ikke se den, før Ida udgiver den");
              if (!Array.isArray(nye[0].tags)) fejl.push("rækken har ingen tags-liste (flisen i Energidas idébank skriver altid en liste)"); }
            var csEfter = JSON.stringify((db().skema_svar || []).filter(function (r) { return /cs_ideer/.test(JSON.stringify(r)); }));
            if (csEfter !== csFoer || csEfter.indexOf(TEKST) > -1) fejl.push("idéen blev også skrevet i »Idéer · Content Studio«");
            if (document.body.innerText.indexOf("Lagt i Energidas idébank som kladde.") < 0) fejl.push("kvitteringen »Lagt i Energidas idébank som kladde.« blev ikke vist");
            if (syn(document.querySelector(".ark"))) fejl.push("arket står åbent efter Gem");
            maalt = "valget står én gang, arket gemmer i »Energidas idébank«, præcis én ny kladde i energida_idebank, kvittering vist";
          }
        }
      }
    }
    /* ryd op: prøverækken ud af den huskende base */
    try { var d = db(); if (d.energida_idebank) { d.energida_idebank = d.energida_idebank.filter(function (r) { return !(r && /^Prøveidé fra Tøm hovedet/.test(String(r.titel))); }); localStorage.setItem("SELE_DB", JSON.stringify(d)); } } catch (e) {}
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 12).forEach(function (f) { console.log("SELE TOEMEGBANK FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE TOEMEGBANK FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE TOEMEGBANK OK " + innerWidth + ": " + maalt);
}, 3500);
