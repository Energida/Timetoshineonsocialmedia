/* STJERNEPLIGT (Ida 15/12 via Le Chef efter Lone-fundet: »øv - kan man ikke gøre sådan at de SKAL give stjerner? det troede jeg de skulle«). Kontakten tændes KUN i prøven.
   1) Kortet efter en lektion: intet kryds; lukLekPop, Escape og klik udenfor lukker ikke uden stjerner; »Se lektionen igen« lukker uden at gemme eller markere, og kortet kommer igen.
   2) En set lektion uden stjerner spørges, når en anden lektion åbnes: præcis ét kort; med stjerner og »Videre« er den vurderet og spørges ikke igen.
   3) Lektionen bag kortet er åben (intet andet spærres). Intet skrives i basen: skrivninger fanges i prøven. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, B = innerWidth, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var gl = {}, skrevet = [];
  try {
    for (var v = 0; v < 80 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) window.webkitSpeechRecognition = function () {};   /* selens Chrome kan mangle talegenkendelsen */
    gl.skriv = window.skemaSvarSkriv; window.skemaSvarSkriv = async function (sk, sv) { skrevet.push([sk, sv]); return true; };
    try { STJERNEPLIGT = true; } catch (e) { window.STJERNEPLIGT = true; }
    gl.nav = CUSTOMER_NAV; CUSTOMER_NAV = true; gl.set = Object.assign({}, KURSUS_SET);
    try { localStorage.removeItem("refl_vist_" + currentKode); } catch (e) {}
    try { KURSUS_STJ = {}; } catch (e) {}
    /* selens kunde er et forløb uden aktive kursuslektioner: lektionslisten og låsene gøres åbne i prøven (kun i browseren) */
    ["kursusLektionerAktive", "lekLaastAfSkema", "lekLaastAfForrige", "ygtModulLaast", "kursusAdgang", "kursusReserveSkjult"].forEach(function (f) { gl["f_" + f] = window[f]; });
    window.kursusLektionerAktive = function () { return (KURSUS_LEKTIONER || []).slice(0, 8); }; window.lekLaastAfSkema = function () { return false; }; window.lekLaastAfForrige = function () { return null; };
    window.ygtModulLaast = function () { return false; }; window.kursusAdgang = function () { return null; }; window.kursusReserveSkjult = function () { return false; };
    var akt = kursusLektionerAktive().filter(function (l) { return !lekPopTekst(l).fb.fra && String(l.id) !== "0-1"; });
    tjek(akt.length >= 3, "fandt under 3 åbne lektioner med stjerner");
    var A = akt[1], Bl = akt[0], P = document.getElementById("lekPop"), aaben = function () { return P && P.classList.contains("on"); };
    /* 1) kortet efter lektionen */
    KURSUS_SET = {}; KURSUS_SET[Bl.id] = true;
    visLektion(Bl.id); await V(400); try { lukLekPop(); } catch (e) {}
    lekMoment(Bl.id, "faerdig"); await V(200);
    tjek(aaben() && document.querySelector("#lekPop .lek-fb"), "1: stjernekortet kom ikke efter lektionen");
    tjek(!document.querySelector("#lekPopKort .modal-close"), "1: stjernekortet har et kryds");
    lukLekPop(); tjek(aaben(), "1: kortet lukkede uden stjerner (lukLekPop/kryds)");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await V(50); tjek(aaben(), "1: Escape lukkede kortet uden stjerner");
    P.dispatchEvent(new MouseEvent("click", { bubbles: true })); await V(50); tjek(aaben(), "1: klik udenfor lukkede kortet uden stjerner");
    var se = [].find.call(document.querySelectorAll("#lekPop button"), function (b) { return /Se lektionen igen/.test(b.textContent); });
    tjek(!!se, "1: »Se lektionen igen« mangler");
    if (se) { se.click(); await V(100); }
    tjek(!aaben(), "1: »Se lektionen igen« lukkede ikke kortet");
    tjek(document.getElementById("lekVis").classList.contains("on"), "1: lektionen er ikke åben bag kortet");
    tjek(!skrevet.some(function (x) { return /^lektion_feedback_/.test(x[0]); }), "1: der blev gemt en vurdering uden stjerner");
    tjek(stjSpoerg(Bl.id), "1: lektionen er markeret som vurderet efter »Se lektionen igen«");
    try { lukLektion(); } catch (e) {} await V(200);
    /* 2) en set lektion uden stjerner spørges ved næste åbning — ét kort */
    KURSUS_SET = {}; KURSUS_SET[A.id] = true; KURSUS_STJ = {};
    visLektion(Bl.id); await V(400);
    var kort = document.querySelectorAll("#lekPop.on .lek-fb");
    tjek(kort.length === 1 && kort[0].getAttribute("data-stj-vent") === String(A.id), "2: den sete lektion uden stjerner (" + A.id + ") blev ikke spurgt som ét kort ved åbningen");
    tjek(!document.querySelector("#lekPopKort .modal-close"), "2: ventekortet har et kryds");
    lukLekPop(); tjek(aaben(), "2: ventekortet lukkede uden stjerner");
    reflStjerne(4);
    /* MIKROFONEN (Idas regel: aldrig fjernet fra fritekstfelter): kommentarfeltet har husets grå mikrofon inde i feltet, og den peger på feltet */
    var ta = document.getElementById("lekMomentKom"), mk = document.getElementById("taleKnap_lekMomentKom");
    tjek(ta && getComputedStyle(ta).display !== "none", "2: kommentarfeltet kom ikke frem efter stjernerne");
    tjek(mk && mk.getBoundingClientRect().width > 0 && ta && ta.parentElement === mk.parentElement, "2: kommentarfeltet har ingen mikrofon (husets grå, inde i feltet)");
    if (mk && ta) { var a1 = mk.getBoundingClientRect(), b1 = ta.getBoundingClientRect(); tjek(a1.left >= b1.left && a1.right <= b1.right + 1 && a1.top >= b1.top && a1.bottom <= b1.bottom + 1, "2: mikrofonen står ikke inde i kommentarfeltet"); }
    if (mk && ta) { var pr = parseFloat(getComputedStyle(ta).paddingRight) || 0, kEl = ta.closest("#lekPopKort") || ta.parentElement.parentElement, kb = kEl.getBoundingClientRect(), tb = ta.getBoundingClientRect(); tjek(pr >= mk.getBoundingClientRect().width, "2: teksten i kommentarfeltet løber ind under mikrofonen (padding-right " + pr + " px)"); tjek(tb.width >= (kb.width - 2 * 40) * 0.9, "2: kommentarfeltet er ikke fuld bredde i kortet (" + Math.round(tb.width) + " af " + Math.round(kb.width) + " px)"); }
    var vk = document.getElementById("lekFbKnap"); if (vk) vk.click(); await V(200);
    tjek(!aaben(), "2: »Videre« med stjerner lukkede ikke kortet");
    tjek(skrevet.some(function (x) { return x[0] === "lektion_feedback_" + A.id && +x[1].stjerner === 4; }), "2: stjernerne blev ikke gemt");
    tjek(document.getElementById("lekVis").classList.contains("on") && LEK_AABEN === Bl.id, "2: den åbnede lektion står ikke bagefter");
    try { lukLektion(); } catch (e) {} await V(200);
    visLektion(Bl.id); await V(400);
    tjek(!aaben(), "2: den vurderede lektion blev spurgt igen");
    try { lukLektion(); } catch (e) {}
  } catch (er) { fejl.push("prøven fejlede: " + er.message); }
  try { Object.keys(gl).forEach(function (k) { if (k.indexOf("f_") === 0) window[k.slice(2)] = gl[k]; }); } catch (e) {}
  try { window.skemaSvarSkriv = gl.skriv; CUSTOMER_NAV = gl.nav; KURSUS_SET = gl.set; STJERNEPLIGT = false; lukLekPop(); } catch (e) {}
  console.log(fejl.length ? "SELE STJERNEPLIGT FEJL " + B + ": " + fejl.join(" · ") : "SELE STJERNEPLIGT OK " + B + ": " + n + " tjek (stjerner skal gives; manglende spørges ét ad gangen)");
}, 4000);
