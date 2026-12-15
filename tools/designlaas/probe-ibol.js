/* BESKEDER TIL KUNDER SOM OUTLOOK (Ida 15/12 via Le Chef: »hvad kan man i vælg under beskeden? … outlook besked agtig?«). Backstage, 390 og 1440. Intet hentes eller gemmes (BF3_BESKEDER i hukommelsen, bf3BeskedGem fanget).
   Tændt (IB2_OUTLOOK): ingen »Vælg« under beskederne; én række pr. kunde med navn, nyeste linje og dato, nyeste øverst, rød prik ved ulæst svar;
   1440: listen til venstre og samtalen til højre (den nyeste åben), hver besked i sin egen flise med »Fra Ida«/»Fra {kunde}« i tidsorden, svarfeltet med mikrofon nederst, og »Send« går til den valgte kunde;
   390: listen først, et tryk åbner samtalen med Tilbage, ingen skraldespand (swipe). Sidens ene plus er »Ny besked«. Slukket: Indbakken som før. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var tlf = innerWidth < 900, gem = window.bf3BeskedGem, sendt = [];
  var syn = function (e) { return !!(e && e.getBoundingClientRect().height > 0); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var A = "PRVOLA", B = "PRVOLB";
    VIRKSOMHEDSKODER[A] = { virksomhed: "Prøvekunde Anna", aktiv: true, pakke: "detaildrift" }; VIRKSOMHEDSKODER[B] = { virksomhed: "Prøvekunde Bo", aktiv: true, pakke: "contentstudio" };
    window.rodebutikHent = async function () {}; RODEBUTIK = []; window.__VENTER = []; window.venterHent = async function () { return []; }; window.dtHent = async function () {}; try { DT.feedback = []; } catch (e) {}
    BF3_BESKEDER = [
      { kode: B, id: "b1765800000001", t: "OLPROEVE Ida til Bo", af: "Ida", dato: "2026-12-13", set_af_kunde_at: "2026-12-14T16:10:00Z" },
      { kode: B, id: "k1765800000002", t: "OLPROEVE Bo svarer", af: "Bo", fra: "kunde", dato: "2026-12-14" },
      { kode: A, id: "k1765900000001", t: "OLPROEVE Anna spørger", af: "Anna", fra: "kunde", dato: "2026-12-15" },
      { kode: A, id: "b1765900000002", t: "OLPROEVE Ida svarer Anna", af: "Ida", dato: "2026-12-15" }];
    var KOPI = BF3_BESKEDER.slice(); window.bf3BeskederHent = async function () { if (!Array.isArray(BF3_BESKEDER)) BF3_BESKEDER = KOPI.slice(); return BF3_BESKEDER; };   /* ib2Send nulstiller listen efter afsendelsen */
    window.bf3BeskedGem = async function (k, t) { sendt.push([k, t]); return "Sendt"; };
    try { localStorage.removeItem("ib2_ol_laest"); } catch (e) {}
    try { visDashSide("indbakke"); } catch (e) {} await V(700);
    /* 1 · slukket */
    tjek(typeof IB2_OUTLOOK !== "undefined", "kontakten IB2_OUTLOOK findes ikke");
    if (typeof IB2_OUTLOOK !== "undefined") IB2_OUTLOOK = false;
    await indbakkeTegn(); await V(500);
    tjek(!document.querySelector("#bsIndbakke .ib2-ol"), "slukket: Outlook-udgaven ses, selv om kontakten er slukket");
    /* 2 · tændt */
    if (typeof IB2_OUTLOOK !== "undefined") IB2_OUTLOOK = true;
    try { IB2_OL_KODE = ""; } catch (e) {}
    await indbakkeTegn(); await V(700);
    var ol = document.querySelector("#bsIndbakke .ib2-ol");
    tjek(syn(ol), "tændt: Outlook-udgaven ses ikke");
    var ramme = ol && ol.closest(".ib2-ramme");
    tjek(!(ramme && ramme.querySelector(".bs3-drop-w, .bs3-drop, select")), "tændt: der står stadig en rullemenu (»Vælg«) under beskederne");
    var rk = ol ? [].filter.call(ol.querySelectorAll(".ib2-ol-rk"), syn) : [];
    if (!tlf) {
      tjek(rk.length === 2, "1440: listen har " + rk.length + " rækker (skal være én pr. kunde: 2)");
      tjek(rk[0] && rk[0].getAttribute("data-ol") === A, "1440: den nyeste samtale står ikke øverst");
      tjek(rk[0] && /Prøvekunde Anna/.test(rk[0].textContent) && /OLPROEVE Ida svarer Anna/.test(rk[0].textContent) && /15/.test(rk[0].textContent), "1440: rækken viser ikke navn, nyeste linje og dato");
      tjek(rk[1] && rk[1].querySelector(".ib2-ol-prik"), "1440: ulæst svar fra kunden har ingen rød prik");
      tjek(rk[0] && !rk[0].querySelector(".ib2-ol-prik"), "1440: den læste samtale har en rød prik");
      var pk = rk[1] && rk[1].querySelector(".ib2-ol-prik"), pe = pk && pk.parentElement;
      tjek(pk && pe && Array.prototype.some.call(pe.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }) && (function () { var r = document.createRange(); var tn = [].find.call(pe.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }); r.selectNodeContents(tn); return r.getBoundingClientRect().left - pk.getBoundingClientRect().right <= 12; })(), "1440: den røde prik står ikke lige foran navnet");
      var tr = ol.querySelector(".ib2-ol-traad"), li = ol.querySelector(".ib2-ol-liste");
      tjek(syn(tr) && syn(li) && li.getBoundingClientRect().right <= tr.getBoundingClientRect().left + 1 && Math.abs(li.getBoundingClientRect().top - tr.getBoundingClientRect().top) < 40, "1440: listen står ikke til venstre for samtalen");
      var p = tr ? [].filter.call(tr.querySelectorAll(".ib3-pkt"), syn) : [];
      tjek(p.length === 2 && /Fra Prøvekunde Anna/.test(p[0].textContent) && /Fra Ida/.test(p[1].textContent), "1440: samtalen står ikke i tidsorden med »Fra {kunde}« og »Fra Ida« (" + p.map(function (x) { return (x.querySelector(".bs3-et") || {}).textContent; }).join(" | ") + ")");
      var f = tr && tr.querySelector("#ib2Tekst");
      tjek(syn(f), "1440: samtalen har intet svarfelt");
      tjek(!!(tr && tr.querySelector(".ib3-skriv [id^='taleKnap'], .ib3-skriv .tale-mik, .ib3-skriv [class*='mik']")) || !(window.SpeechRecognition || window.webkitSpeechRecognition), "1440: svarfeltet har ingen mikrofon");
      tjek(syn(tr && tr.querySelector(".ib2-ol-navn")), "1440: kundens navn (Gå til kunden) står ikke øverst i samtalen");
      var sk = document.getElementById("ib2OlSkriv"), skc = sk && getComputedStyle(sk);
      tjek(skc && skc.borderTopWidth === "0px" && skc.boxShadow === "none", "1440: svarfeltet har en ekstra ramme udenom (" + (skc ? skc.borderTopWidth + " " + skc.boxShadow.slice(0, 30) : "intet felt") + ")");
      tjek(p[1] && /Ikke set endnu/.test(p[1].textContent), "1440: Idas besked, som kunden ikke har set, siger ikke »Ikke set endnu«");
      tjek(p[0] && !/set/i.test((p[0].querySelector(".bs3-s") || {}).textContent || ""), "1440: kundens egen besked har en set-linje");
      /* et tryk på den anden kunde åbner den og fjerner prikken */
      if (rk[1]) { rk[1].click(); await V(700); }
      var rk2 = [].filter.call(document.querySelectorAll("#bsIndbakke .ib2-ol-rk"), syn), b2 = rk2.find(function (x) { return x.getAttribute("data-ol") === B; });
      tjek(b2 && b2.getAttribute("data-aaben") === "1" && !b2.querySelector(".ib2-ol-prik"), "1440: et tryk på rækken åbner ikke samtalen, eller prikken bliver stående");
      var f2 = document.querySelector("#bsIndbakke .ib2-ol-traad #ib2Tekst");
      if (f2) { f2.value = "OLPROEVE Idas svar til Bo"; f2.dispatchEvent(new Event("input", { bubbles: true })); var kn = f2.closest(".sendfelt") && f2.closest(".sendfelt").querySelector(".sendfelt-knap"); if (kn) kn.click(); else ib2Send(); await V(900); }
      tjek(sendt.length === 1 && sendt[0][0] === B && /OLPROEVE Idas svar til Bo/.test(sendt[0][1]), "1440: »Send« gik ikke til den valgte kunde (" + JSON.stringify(sendt) + ")");
      var pb = [].filter.call(document.querySelectorAll("#bsIndbakke .ib2-ol-traad .ib3-pkt"), syn);
      tjek(pb[0] && /Set [a-zæøå]+\. 14\. december kl\. \d\d\.\d\d/.test(pb[0].textContent), "1440: Idas sete besked siger ikke »Set {dag}. 14. december kl. tt.mm« (" + (pb[0] ? (pb[0].querySelector(".bs3-s") || {}).textContent : "ingen") + ")");
      /* Sendt-fanen: alle Idas beskeder, nyeste øverst, med kundens navn, første linje, dato og set-linjen; et tryk åbner samtalen */
      var fs = [].find.call(document.querySelectorAll("#bsIndbakke .ib2-ol-faner .bs3-fane"), function (e) { return /^Sendt$/.test(e.textContent.trim()); });
      tjek(!!fs && !!document.querySelector("#bsIndbakke .ib2-ol-faner .bs3-fane.on") && /Indbakke/.test(document.querySelector("#bsIndbakke .ib2-ol-faner .bs3-fane.on").textContent), "1440: fanerne »Indbakke« og »Sendt« står ikke øverst i listen");
      if (fs) { fs.click(); await V(700); }
      var sr = [].filter.call(document.querySelectorAll("#bsIndbakke .ib2-ol-liste .ib2-ol-rk[data-sendt]"), syn);
      tjek(sr.length === 2, "1440: Sendt viser " + sr.length + " beskeder (skal være Idas 2)");
      tjek(sr[0] && /OLPROEVE Ida svarer Anna/.test(sr[0].textContent) && /Prøvekunde Anna/.test(sr[0].textContent) && /Ikke set endnu/.test(sr[0].textContent), "1440: Sendt har ikke den nyeste øverst med navn, linje og »Ikke set endnu«");
      tjek(sr[1] && /OLPROEVE Ida til Bo/.test(sr[1].textContent) && /Set [a-zæøå]+\. 14\. december kl\./.test(sr[1].textContent), "1440: Sendt viser ikke »Set …« ved den sete besked");
      if (sr[0]) { sr[0].click(); await V(700); }
      var aa = document.querySelector("#bsIndbakke .ib2-ol-traad .ib2-ol-navn");
      tjek(aa && /Prøvekunde Anna/.test(aa.textContent), "1440: et tryk i Sendt åbner ikke samtalen med kunden");
    } else {
      tjek(rk.length === 2 && !ol.querySelector(".ib2-ol-traad"), "390: listen står ikke alene først (" + rk.length + " rækker, samtale " + !!ol.querySelector(".ib2-ol-traad") + ")");
      tjek(rk[0] && rk[0].getAttribute("data-ol") === A && rk[1] && rk[1].querySelector(".ib2-ol-prik"), "390: rækkefølgen eller den røde prik er forkert");
      tjek(!ol.querySelector(".ib3-slet"), "390: der står en Slet-knap (sletning er swipe)");
      tjek(rk.every(function (x) { return x.hasAttribute("data-slet"); }), "390: rækkerne kan ikke swipes væk");
      if (rk[1]) { rk[1].click(); await V(700); }
      var tr3 = document.querySelector("#bsIndbakke .ib2-ol-traad");
      tjek(syn(tr3) && !document.querySelector("#bsIndbakke .ib2-ol-liste"), "390: et tryk åbner ikke samtalen alene");
      await V(600); var tb = [].find.call(document.querySelectorAll("button, a, [role=button]"), function (e) { return /^[^A-Za-zÆØÅæøå]*Tilbage$/.test(e.textContent.replace(/\s+/g, " ").trim()) && syn(e) && !e.closest(".navsti"); });   /* husets Tilbage: kilden i samtalen løftes op som pille på telefonen */
      tjek(!!tb, "390: samtalen har ingen synlig Tilbage (" + [].filter.call(document.querySelectorAll("button"), function (e) { return /Tilbage/.test(e.textContent); }).map(function (e) { return e.className + ":" + syn(e); }).join(" | ") + ")");
      tjek(syn(tr3 && tr3.querySelector("#ib2Tekst")), "390: samtalen har intet svarfelt");
      if (tb) { tb.click(); await V(700); }
      tjek(syn(document.querySelector("#bsIndbakke .ib2-ol-liste")) && !document.querySelector("#bsIndbakke .ib2-ol-traad"), "390: Tilbage fører ikke til listen (kode=" + IB2_OL_KODE + ", liste " + !!document.querySelector("#bsIndbakke .ib2-ol-liste") + ", samtale " + !!document.querySelector("#bsIndbakke .ib2-ol-traad") + ")");
    }
    var plus = document.getElementById("bf3RumKnap");
    tjek(plus && plus.style.display !== "none", "tændt: siden har intet plus til »Ny besked«");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { window.bf3BeskedGem = gem; } catch (e) {}
  fejl.forEach(function (f, i) { console.log("SELE IBOL FEJL " + innerWidth + " #" + (i + 1) + ": " + f); });
  console.log(fejl.length ? "SELE IBOL FEJL " + innerWidth + ": " + fejl.length + " fund :: " + encodeURIComponent(fejl[0]).slice(0, 900) : "SELE IBOL OK " + innerWidth + ": " + n + " tjek (beskederne som Outlook: liste, samtale, svarfelt, ingen Vælg)");
}, 3000);
