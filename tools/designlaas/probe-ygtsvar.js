/* SVAR PÅ IDAS BESKED (Idas klik 15/12 via Le Chef: »Ja, de skal kunne svare«). YOU GOT THIS-prøvekunden (RINGKOBING2026); intet skrives i den rigtige base (selens stub).
   Slukket: »Svar« ses ikke, og plusset har ingen »Besked til Ida«. Tændt (koden lagt i YGT_SVAR_KODER): Idas besked har ordet »Svar«; et tryk åbner husets ark »Svar Ida« med mikrofon;
   det sendte svar lander på kundens egen række (fra: kunde, svarPaa = Idas besked) og står ikke under »Besked fra Ida«; plusset har stadig ingen »Besked til Ida«. */
setTimeout(async function () {
  var glIbk = (typeof IBK_FORSLAG !== "undefined") ? IBK_FORSLAG : ""; try { IBK_FORSLAG = ""; } catch (e) {}   /* måler den gamle »Besked fra Ida«, der kun står, når kundens indbakke A er slukket — A måles i probe-ibk.js */
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var glHent = window.kundeBeskederHent, glFrisk = window.kundeBeskederFrisk;
  var sek = function () { return [].find.call(document.querySelectorAll("#indbakkenWrap div"), function (d) { return d.style.marginBottom === "18px" && /Besked fra Ida/.test(d.textContent) && d.getBoundingClientRect().height > 0; }); };
  try {
    window.__SELE_SKRIV = [];
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { localStorage.removeItem(nsKey("ib_set")); } catch (e) {}
    tjek(!!(CURRENT_DEF && CURRENT_DEF.type === "kursus"), "prøvekunden er ikke en YOU GOT THIS-kunde — prøven måler ikke det, den skal");
    KUNDE_BESKEDER = [{ id: "bSvarIda1", t: "SVARPROEVE fra Ida", af: "Ida", dato: datoDK() }];
    window.kundeBeskederHent = async function () { return KUNDE_BESKEDER; }; window.kundeBeskederFrisk = function () { return true; };
    /* 1 · slukket (kontakten sættes selv af, så prøven måler begge tilstande, også når den står tændt) */
    var glAlle = (typeof YGT_SVAR_ALLE !== "undefined") ? YGT_SVAR_ALLE : undefined; if (glAlle !== undefined) YGT_SVAR_ALLE = false;
    indbakkenAaben(); await V(800);
    var s1 = sek(); tjek(!!s1 && /SVARPROEVE fra Ida/.test(s1.textContent), "slukket: Idas besked står ikke under »Besked fra Ida«");
    tjek(!(s1 && s1.querySelector(".ib-ord") && /Svar/.test(s1.querySelector(".ib-ord").textContent)), "slukket: »Svar« ses, selv om kontakten er slukket");
    tjek(kundeArkChips().every(function (c) { return c.k !== "besked"; }), "slukket: plusset har »Besked til Ida«");
    /* 2 · tændt */
    if (typeof YGT_SVAR_KODER === "undefined") tjek(false, "tændt: kontakten YGT_SVAR_KODER findes ikke"); else if (glAlle !== undefined) YGT_SVAR_ALLE = true; else YGT_SVAR_KODER.push(String(currentKode).toUpperCase());
    indbakkenAaben(); await V(800);
    var s2 = sek(), ord = s2 && [].find.call(s2.querySelectorAll(".ib-ord"), function (e) { return /^Svar$/.test(e.textContent.trim()); });
    tjek(!!ord, "tændt: Idas besked har intet »Svar«");
    tjek(kundeArkChips().every(function (c) { return c.k !== "besked"; }), "tændt: plusset har »Besked til Ida« (kun svar på Idas besked er tilladt)");
    if (ord) {
      ord.click(); await V(700);
      var ark = document.getElementById("arkTekst"), titel = [].find.call(document.querySelectorAll(".ark-t, .ark-titel"), function (e) { return e.getBoundingClientRect().height > 0; });
      tjek(!!ark && ark.getBoundingClientRect().height > 0, "tændt: »Svar« åbner intet skrivefelt");
      tjek(!!titel && /Svar Ida/.test(titel.textContent), "tændt: arket hedder ikke »Svar Ida« (" + (titel ? titel.textContent : "ingen titel") + ")");
      tjek(!!document.getElementById("taleKnap_arkTekst") || !(window.SpeechRecognition || window.webkitSpeechRecognition), "tændt: svarfeltet har ingen mikrofon");
      if (ark) {
        ark.value = "SVARPROEVE fra kunden"; ark.dispatchEvent(new Event("input", { bubbles: true }));
        var send = [].find.call(document.querySelectorAll("button"), function (e) { return /^Send$/.test(e.textContent.trim()) && e.getBoundingClientRect().height > 0; });
        tjek(!!send, "tændt: arket har ingen »Send«");
        if (send) { send.click(); await V(1500); }
        var sidst = (KUNDE_BESKEDER || [])[(KUNDE_BESKEDER || []).length - 1] || {};
        tjek(sidst.t === "SVARPROEVE fra kunden" && sidst.fra === "kunde" && sidst.svarPaa === "bSvarIda1", "tændt: svaret blev ikke gemt som kundens svar på Idas besked (" + JSON.stringify(sidst) + ")");
        /* selens stub gemmer intet, men logger hver skrivning: svaret må kun skrives på kundens egen beskedrække */
        var sk = (window.__SELE_SKRIV || []).filter(function (x) { return /SVARPROEVE fra kunden/.test(x); });
        tjek(sk.length === 1 && sk[0].indexOf('"kode":"' + currentKode + '"') > -1 && /"navn":"config"/.test(sk[0]) && /"skema":"beskeder"/.test(sk[0]) && /"fra":"kunde"/.test(sk[0]), "tændt: svaret blev ikke skrevet én gang på kundens egen beskedrække (" + JSON.stringify(sk).slice(0, 300) + ")");
        indbakkenAaben(); await V(800);
        var s3 = sek(); tjek(!(s3 && /SVARPROEVE fra kunden/.test(s3.textContent)), "tændt: kundens svar står under »Besked fra Ida«");
      }
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { window.kundeBeskederHent = glHent; window.kundeBeskederFrisk = glFrisk; } catch (e) {}
  try { IBK_FORSLAG = glIbk; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE YGTSVAR FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE YGTSVAR FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE YGTSVAR OK " + innerWidth + ": " + n + " tjek (slukket: intet Svar; tændt: Svar åbner arket, svaret lander på kundens egen række)");
}, 3000);
