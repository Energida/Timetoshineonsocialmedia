/* MIKRØD (Ida 29/12 via Chef: »Microfonen bliver aldrig rød når jeg klikker på den??« · »det har altså virket før??«) — prøven, der KUN tændes på Idas egen telefon.
   Efterligner en iPhone på hjemmeskærmen med en falsk talegenkendelse (ingen lyd, intet gemmes) og trykker på mikrofonen i »Ny idé«:
   S  slukket (MIKALLE 29/12, Idas »Ja, tænd for alle«): husets mikrofon prøves for alle (rød, én start), intet logges, og et hold på mikrofonen tænder intet, når man ikke er Ida.
   T  tændt (kun via Idas hold på 2 sekunder): knappen er rød med det samme, og tekst fra talegenkendelsen lander i feltet; intet på 6 sekunder → tilbage til tastaturet (hvid knap, feltet har fokus);
      iOS siger nej → tastaturet; ingen grå linje. Loggen på enheden har hændelserne med millisekunder, aldrig teksten; højst 5 forsøg; holdet viser loggen og »Sluk prøven« slukker. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
  ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
  try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
  var NOEGLE = "energida_mikroed", LOG = "energida_mikroed_log", ORD = "PRØVEORD MIKRØD";
  try { localStorage.removeItem(NOEGLE); localStorage.removeItem(LOG); } catch (e) {}
  var STARTS = 0, SVAR = "intet";
  function FalskTale() {
    var s = this, et = document.createElement("span"); var fyr = function (navn, ev) { ev = ev || new Event(navn); try { et.dispatchEvent(ev); } catch (e) {} var h = s["on" + navn]; if (h) h(ev); };
    this.addEventListener = function (a, b) { et.addEventListener(a, b); };
    this.start = function () { STARTS++; setTimeout(function () { fyr("start"); fyr("audiostart"); }, 20);
      if (SVAR === "nej") setTimeout(function () { var ev = new Event("error"); ev.error = "service-not-allowed"; fyr("error", ev); }, 60);
      if (SVAR === "tekst") setTimeout(function () { var r = [{ 0: { transcript: ORD }, isFinal: true, length: 1 }]; var ev = new Event("result"); ev.results = r; ev.resultIndex = 0; fyr("result", ev); }, 300); };
    this.stop = function () { setTimeout(function () { fyr("end"); }, 0); }; this.abort = this.stop;
  }
  window.SpeechRecognition = FalskTale; window.webkitSpeechRecognition = FalskTale;
  try { navigator.mediaDevices.getUserMedia = function () { return Promise.reject(new Error("prøve")); }; } catch (e) {}
  try { Object.defineProperty(navigator, "userAgent", { get: function () { return "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"; }, configurable: true }); } catch (e) {}
  try { Object.defineProperty(navigator, "standalone", { get: function () { return true; }, configurable: true }); } catch (e) {}
  var roed = function (k) { return /red/.test(String(k.style.background || "")); };
  var linje = function () { var t = document.body.innerText || ""; return /Tryk i feltet, og tryk så på mikrofonen|Tryk på mikrofonen på tastaturet/.test(t); };
  var logL = function () { try { return JSON.parse(localStorage.getItem(LOG) || "[]"); } catch (e) { return []; } };
  var ryd = async function () { try { if (TALE_REC) TALE_REC.stop(); } catch (e) {} await V(40); try { TALE_REC = null; } catch (e) {} window.__TALE_TAST = ""; };
  var hold = async function (k) { k.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); await V(2200); k.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })); k.click(); await V(150); };
  var glIda = window.mikRoedErIda;
  try {
    try { arkLuk(true); } catch (e) {} await kundeArkAabn("ide"); await V(700);
    var fid = "arkTekst", f = document.getElementById(fid), k = document.getElementById("taleKnap_" + fid);
    if (!f || !k) throw new Error("»Ny idé« har ingen mikrofon at trykke på");
    /* S · slukket */
    STARTS = 0; try { f.blur(); } catch (e) {} k.click(); await V(120);
    tjek(STARTS === 1, "slukket: husets mikrofon blev ikke prøvet på hjemmeskærmen (" + STARTS + " starter) — efter Idas »Ja, tænd for alle« 29/12 gælder vejen alle (MIKALLE)");
    tjek(roed(k), "slukket: mikrofonen blev ikke rød ved trykket (MIKALLE)");
    tjek(logL().length === 0, "slukket: der blev logget " + logL().length + " forsøg — loggen er kun Idas, når kontakten er tændt");
    await ryd();
    /* S · et hold uden Ida-login tænder intet, og trykket bagefter er et almindeligt tryk */
    window.mikRoedErIda = async function () { return false; };
    STARTS = 0; await hold(document.getElementById("taleKnap_" + fid) || k);
    tjek(localStorage.getItem(NOEGLE) !== "1", "et hold uden Ida-login tændte prøven");
    /* T · Ida holder mikrofonen: prøven tændes, og holdet starter ikke mikrofonen */
    window.mikRoedErIda = async function () { return true; };
    await ryd(); STARTS = 0; await hold(document.getElementById("taleKnap_" + fid) || k);
    tjek(localStorage.getItem(NOEGLE) === "1", "Idas hold på 2 sekunder tændte ikke prøven");
    tjek(STARTS === 0, "Idas hold startede også mikrofonen (holdet er ikke et tryk)");
    /* T · intet på 6 sekunder → tastaturet */
    await ryd(); SVAR = "intet"; STARTS = 0; f = document.getElementById(fid) || f; k = document.getElementById("taleKnap_" + fid) || k; try { f.blur(); } catch (e) {}
    k.click(); await V(80);
    tjek(STARTS === 1, "tændt: talegenkendelsen blev ikke startet på hjemmeskærmen (" + STARTS + ")");
    tjek(roed(k), "tændt: knappen blev ikke rød med det samme ved trykket");
    await V(6600);
    k = document.getElementById("taleKnap_" + fid) || k;
    tjek(!roed(k), "tændt, intet på 6 sekunder: knappen er stadig rød");
    tjek(document.activeElement === (document.getElementById(fid) || f), "tændt, intet på 6 sekunder: feltet fik ikke fokus (tilbage til tastaturet)");
    tjek(!linje(), "tændt, intet på 6 sekunder: den grå linje kom frem");
    var l1 = logL(), s1 = l1[l1.length - 1] || {}, ev1 = (s1.ev || []).join(" | ");
    tjek(s1.sr === true && s1.sa === true, "loggen har ikke talegenkendelse ja og hjemmeskærm ja (" + JSON.stringify({ sr: s1.sr, sa: s1.sa }) + ")");
    tjek(/rød \d+ ms/.test(ev1) && /start \d+ ms/.test(ev1) && /audiostart \d+ ms/.test(ev1) && /6 s uden tekst → tastatur \d+ ms/.test(ev1) && /end \d+ ms/.test(ev1), "loggen mangler hændelser med millisekunder: " + ev1);
    /* T · iOS siger nej → tastaturet, fejlkoden står i loggen */
    await ryd(); SVAR = "nej"; k = document.getElementById("taleKnap_" + fid) || k; try { f.blur(); } catch (e) {}
    k.click(); await V(700);
    k = document.getElementById("taleKnap_" + fid) || k;
    tjek(!roed(k), "tændt, iOS siger nej: knappen er stadig rød");
    tjek(document.activeElement === (document.getElementById(fid) || f), "tændt, iOS siger nej: feltet fik ikke fokus (tastaturet)");
    var l2 = logL(); tjek(/error:service-not-allowed \d+ ms/.test(((l2[l2.length - 1] || {}).ev || []).join(" | ")), "loggen har ikke iOS' fejlkode");
    /* T · talegenkendelsen leverer tekst → feltet; loggen har aldrig teksten */
    await ryd(); SVAR = "tekst"; f = document.getElementById(fid) || f; f.value = ""; k = document.getElementById("taleKnap_" + fid) || k;
    k.click(); await V(900);
    f = document.getElementById(fid) || f;
    tjek(String(f.value || "").indexOf(ORD) > -1, "tændt: teksten fra talegenkendelsen kom ikke i feltet (»" + String(f.value || "").slice(0, 40) + "«)");
    k.click(); await V(200);
    var raa = localStorage.getItem(LOG) || ""; tjek(raa.indexOf("PRØVEORD") < 0, "loggen indeholder teksten fra feltet");
    tjek(/result \d+ ms/.test(((logL().slice(-1)[0] || {}).ev || []).join(" | ")), "loggen har ikke »result«");
    /* højst 5 forsøg */
    for (var i = 0; i < 4; i++) { await ryd(); SVAR = "nej"; k = document.getElementById("taleKnap_" + fid) || k; k.click(); await V(250); }
    tjek(logL().length === 5, "loggen har " + logL().length + " forsøg, skal være de seneste 5");
    /* Idas hold, når prøven er tændt: loggen vises; »Sluk prøven« slukker */
    await ryd(); STARTS = 0; await hold(document.getElementById("taleKnap_" + fid) || k);
    var vis = document.getElementById("mikRoedLog");
    tjek(!!vis && vis.getClientRects().length > 0, "Idas hold viste ikke loggen");
    tjek(STARTS === 0, "Idas hold, mens prøven er tændt, startede mikrofonen");
    if (vis) { var pre = (vis.querySelector("pre") || vis).textContent; tjek(/talegenkendelse ja · hjemmeskærm ja/.test(pre) && (pre.match(/^\d\. /gm) || []).length === 5, "loggen viser ikke de 5 forsøg som tekst");
      var sl = [].filter.call(vis.querySelectorAll("button"), function (b) { return /Sluk prøven/.test(b.textContent); })[0]; tjek(!!sl, "loggen har ingen »Sluk prøven«"); if (sl) sl.click(); await V(150); }
    tjek(localStorage.getItem(NOEGLE) !== "1", "»Sluk prøven« slukkede ikke");
    await ryd(); SVAR = "intet"; STARTS = 0; k = document.getElementById("taleKnap_" + fid) || k; k.click(); await V(120);
    var nLog = logL().length; await V(200);
    tjek(STARTS === 1 && roed(document.getElementById("taleKnap_" + fid) || k), "efter »Sluk prøven« prøves husets mikrofon ikke længere (MIKALLE: vejen gælder alle)");
    await ryd(); tjek(logL().length === nLog, "efter »Sluk prøven« logges der stadig");
    /* RESERVEVEJEN: ordet »mikrofonprøve« i feltet + tryk på mikrofonen */
    window.mikRoedErIda = async function () { return false; };
    await ryd(); STARTS = 0; f = document.getElementById(fid) || f; f.value = "mikrofonprøve"; k = document.getElementById("taleKnap_" + fid) || k;
    k.click(); await V(300);
    tjek(localStorage.getItem(NOEGLE) !== "1", "reservevejen: ordet tændte prøven for en, der ikke er Ida");
    tjek((document.getElementById(fid) || f).value === "mikrofonprøve", "reservevejen: ordet blev fjernet for en, der ikke er Ida");
    window.mikRoedErIda = async function () { return true; };
    await ryd(); STARTS = 0; f = document.getElementById(fid) || f; f.value = "mikrofonprøve"; k = document.getElementById("taleKnap_" + fid) || k;
    k.click(); await V(300);
    tjek(localStorage.getItem(NOEGLE) === "1", "reservevejen: Idas »mikrofonprøve« + tryk tændte ikke prøven");
    tjek((document.getElementById(fid) || f).value === "", "reservevejen: ordet blev ikke fjernet fra feltet");
    tjek(STARTS === 0, "reservevejen: trykket startede også mikrofonen");
    await ryd(); f = document.getElementById(fid) || f; f.value = "mikrofonprøve"; k = document.getElementById("taleKnap_" + fid) || k;
    k.click(); await V(300);
    var vis2 = document.getElementById("mikRoedLog");
    tjek(!!vis2 && vis2.getClientRects().length > 0, "reservevejen: ordet åbnede ikke loggen, da prøven var tændt");
    if (vis2) vis2.remove();
    try { localStorage.removeItem(NOEGLE); } catch (e) {}
    /* HOLDET MED FINGER: pointercancel alene afbryder ikke; iOS' menu og markering er slået fra på knappen */
    await ryd(); STARTS = 0; k = document.getElementById("taleKnap_" + fid) || k;
    k.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" })); await V(300);
    k.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true, pointerType: "touch" })); await V(2100);
    k.dispatchEvent(new Event("touchend", { bubbles: true })); await V(150);
    tjek(localStorage.getItem(NOEGLE) === "1", "holdet med fingeren blev afbrudt af pointercancel");
    try { localStorage.removeItem(NOEGLE); } catch (e) {}
    k.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" })); await V(300);
    k.dispatchEvent(new Event("touchend", { bubbles: true })); await V(2100);
    tjek(localStorage.getItem(NOEGLE) !== "1", "et kort tryk med fingeren tændte prøven");
    var cm = new MouseEvent("contextmenu", { bubbles: true, cancelable: true }); k.dispatchEvent(cm);
    tjek(cm.defaultPrevented, "mikrofonknappen åbner stadig iOS' egen menu (contextmenu)");
    var cs = getComputedStyle(k); tjek((cs.userSelect || cs.webkitUserSelect) === "none", "mikrofonknappen kan stadig markeres (user-select)");
    tjek(document.documentElement.scrollWidth <= innerWidth + 1, "vandret rul");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  finally { await ryd(); try { arkLuk(true); } catch (e) {} if (glIda) window.mikRoedErIda = glIda; try { localStorage.removeItem(NOEGLE); localStorage.removeItem(LOG); } catch (e) {} var m = document.getElementById("mikRoedLog"); if (m) m.remove(); }
  fejl.forEach(function (f) { console.log("SELE MIKROED FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE MIKROED FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE MIKROED OK " + innerWidth + ": slukket som live; tændt kun ved Idas hold — rød knap, tekst i feltet, tastaturet efter 6 s eller nej, loggen uden tekst (" + n + " tjek)");
})();
