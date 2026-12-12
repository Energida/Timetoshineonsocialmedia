/* TALE SÆTTES SAMMEN MED MELLEMRUM, PUNKTUM OG AFSNIT (Ida 12/12 fra telefonen, Tøm hovedet › »Hvad skal tilføjes til manus?«: »Jeg kunne godt tænke mig atNår vi kommer til resultatAt der …«
   · »Hver gang jeg indtaler noget, så laver den ligesom ikke afsnit, og så skriver den 2 ord sammen. Laver ikke tegnsætning.«).
   En falsk talegenkendelse leverer bidder, som iPhone gør (hver bid uden mellemrum foran og med stort begyndelsesbogstav), og uret styres af prøven.
   Felterne med mikrofonen: husets ark (Tøm hovedet · manus · to-do · idé), Idébankens felt og briefens felter — dem, der findes på fladen.
   I hvert felt: (1) to ord klæber aldrig sammen, (2) en ny sætning med stort bogstav får punktum før sig, (3) efter mere end 4 sekunders pause en ny linje,
   (4) første bid i et tomt felt får stort begyndelsesbogstav, og tegn fra talegenkendelsen bevares. Prøvedata, intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var fejl = [], n = 0, felter = [];
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
  ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
  try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
  var REC = null; function FalskTale() { REC = this; var s = this; this.start = function () {}; this.stop = function () { setTimeout(function () { if (s.onend) s.onend(); }, 0); }; this.abort = this.stop; }
  window.SpeechRecognition = FalskTale; window.webkitSpeechRecognition = FalskTale;
  try { navigator.mediaDevices.getUserMedia = function () { return Promise.reject(new Error("prøve")); }; } catch (e) {}
  var nu = Date.now, T = 1.8e12; Date.now = function () { return T; };
  var bidder = [];
  var send = function (i, tekst, t) { T = 1.8e12 + t; bidder[i] = [{ transcript: tekst }]; bidder[i].isFinal = true; var res = bidder.slice(); if (REC && REC.onresult) REC.onresult({ resultIndex: i, results: res }); };
  var stop = async function () { if (REC) { try { REC.stop(); } catch (e) {} } await V(30); REC = null; };
  var prov = async function (sted, feltId) {
    var f = document.getElementById(feltId); if (!f || !document.getElementById("taleKnap_" + feltId)) return;
    felter.push(sted);
    /* A · iPhone-bidder: tom start, ny sætning, pause over 4 sekunder */
    f.value = ""; bidder = []; await stop(); taleToggle(feltId); await V(20);
    send(0, "Jeg kunne godt tænke mig at", 0); send(0, "Jeg kunne godt tænke mig at", 1000);
    send(1, "Når vi kommer til resultat", 2000); send(1, "Når vi kommer til resultat", 3000);
    send(2, "at der også kommer det her", 9000);
    f = document.getElementById(feltId) || f;
    var a = f.value, forv = "Jeg kunne godt tænke mig at. Når vi kommer til resultat.\nAt der også kommer det her";
    tjek(a === forv, sted + ": iPhone-bidderne blev til »" + a.replace(/\n/g, "⏎") + "«, forventet »" + forv.replace(/\n/g, "⏎") + "«");
    tjek(!/[a-zæøå][A-ZÆØÅ]/.test(a), sted + ": to ord klæber sammen: »" + a.replace(/\n/g, "⏎") + "«");
    await stop();
    /* B · tekst, kunden selv har skrevet, + bid i små bogstaver med mellemrum foran (som computeren) og tegn fra talegenkendelsen */
    f.value = "Hej"; bidder = []; taleToggle(feltId); await V(20);
    send(0, " med dig", 0); send(1, " er du der?", 500);
    var b = f.value; tjek(b === "Hej med dig er du der?", sted + ": bid efter egen tekst blev til »" + b.replace(/\n/g, "⏎") + "«, forventet »Hej med dig er du der?«");
    await stop();
    /* C · første bid i tomt felt med lille bogstav */
    f.value = ""; bidder = []; taleToggle(feltId); await V(20);
    send(0, "jeg er glad", 0);
    tjek(f.value === "Jeg er glad", sted + ": første bid i et tomt felt blev »" + f.value + "«, forventet »Jeg er glad«");
    await stop(); f.value = "";
  };
  var aabn = async function (navn, fn, feltId) { try { try { arkLuk(true); } catch (e) {} await fn(); await V(700); } catch (e) { return; } var id = feltId; if (!id) { var k = [].filter.call(document.querySelectorAll("[id^='taleKnap_']"), function (x) { return x.getClientRects().length; })[0]; if (k) id = k.id.slice(9); } if (id) await prov(navn, id); };
  try {
    var admin = document.body.classList.contains("dash-mode");
    if (admin) {
      await aabn("Tøm hovedet", function () { return bf3ToemArk("", "toem"); }, "arkTekst");
      await aabn("Hvad skal tilføjes til manus?", function () { return bf3ToemArk("", "manus"); }, "arkTekst");
      await aabn("To-do", function () { return hjemTilfoejArk("todo"); }, "arkTekst");
    } else {
      await aabn("Idé (Hvad er din idé?)", function () { return inspAaben(); }, "arkTekst");
      await aabn("Ny idé", function () { return kundeArkAabn("ide"); }, "arkTekst");
      await aabn("To-do", function () { return hjemTilfoejArk("todo"); }, "arkTekst");
      await aabn("Idébanken", function () { return ibnArkAabn(); }, "ibnTekstA");
      try { arkLuk(true); } catch (e) {}
      try { IDEER.push(mapIdeRow({ id: "zt1", kode: "HINGES2026", titel: "Prøve", status: "Idé", soejle: "Produkt", type: "Reel", dato: null, brief: { beskrivelse: "" }, created_at: new Date().toISOString() })); } catch (e) {}
      await aabn("Briefen", function () { return openBriefSide("zt1"); }, null);
    }
    try { arkLuk(true); } catch (e) {}
    tjek(felter.length >= (admin ? 3 : 3), "kun " + felter.length + " felter med mikrofon blev prøvet (" + felter.join(", ") + ")");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  Date.now = nu;
  fejl.forEach(function (f) { console.log("SELE TALELED FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE TALELED FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE TALELED OK " + innerWidth + ": mellemrum, punktum og afsnit i " + felter.length + " felter (" + felter.join(" · ") + ") — " + n + " tjek");
})();
