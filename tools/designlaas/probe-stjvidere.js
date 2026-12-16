/* STJVIDERE (Birgit 16/12 fund 5 via Le Chef: »Videre til næste lektion« er blegrød, og et tryk gør ingenting — intet fortæller, at der først skal gives stjerner). Stjernekravet står ved magt (Ida 20/11 og 15/12).
   Et tryk på »Videre« uden stjerner: kortet bliver stående, intet gemmes, stjernerne blinker med husets blink (lkFaerdigBlink), og den første stjerne får fokus; ingen ny tekst på kortet.
   Med stjerner virker »Videre« som før. Intet skrives i basen: skrivninger fanges i prøven. */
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
    KURSUS_SET = {}; KURSUS_SET[Bl.id] = true;
    visLektion(Bl.id); await V(400); try { lukLekPop(); } catch (e) {}
    lekMoment(Bl.id, "faerdig"); await V(200);
    tjek(aaben() && document.querySelector("#lekPop .lek-fb"), "stjernekortet kom ikke efter lektionen");
    var tekst0 = (document.getElementById("lekPopKort") || {}).innerText || "";
    var vk = document.getElementById("lekFbKnap"); tjek(!!vk, "»Videre« mangler på stjernekortet");
    if (vk) { vk.click(); await V(120);
      tjek(aaben(), "»Videre« uden stjerner lukkede kortet");
      tjek(!skrevet.some(function (x) { return /^lektion_feedback_/.test(x[0]); }), "»Videre« uden stjerner gemte en vurdering");
      var g = document.querySelector("#reflStjerner .refl-stjerner"), st = g ? [].slice.call(g.querySelectorAll("button")) : [];
      tjek(st.length === 5, "stjernerne mangler");
      tjek(st.length && st.every(function (s) { return getComputedStyle(s).animationName === "lkFaerdigBlink"; }), "»Videre« uden stjerner viser ikke, at stjernerne mangler (ingen blink: " + (st[0] ? getComputedStyle(st[0]).animationName : "-") + ")");
      tjek(document.activeElement === st[0], "den første stjerne får ikke fokus");
      tjek(((document.getElementById("lekPopKort") || {}).innerText || "") === tekst0, "kortet fik ny tekst (ingen hjælpelinjer)");
      vk.click(); await V(120); tjek(st.every(function (s) { return getComputedStyle(s).animationName === "lkFaerdigBlink"; }), "andet tryk blinker ikke igen");
      reflStjerne(4); await V(100); vk = document.getElementById("lekFbKnap"); if (vk) vk.click(); await V(300);
      tjek(!document.querySelector("#lekPop.on .lek-fb"), "»Videre« med stjerner lukkede ikke kortet");
      tjek(skrevet.some(function (x) { return x[0] === "lektion_feedback_" + Bl.id && +x[1].stjerner === 4; }), "stjernerne blev ikke gemt"); }
    try { lukLektion(); } catch (e) {}
  } catch (er) { fejl.push("prøven fejlede: " + er.message); }
  try { Object.keys(gl).forEach(function (k) { if (k.indexOf("f_") === 0) window[k.slice(2)] = gl[k]; }); } catch (e) {}
  try { window.skemaSvarSkriv = gl.skriv; CUSTOMER_NAV = gl.nav; KURSUS_SET = gl.set; lukLekPop(); } catch (e) {}
  console.log(fejl.length ? "SELE STJVIDERE FEJL " + B + " (" + fejl.length + " fund af " + n + " tjek): " + fejl.join(" · ") : "SELE STJVIDERE OK " + B + " (" + n + " tjek)");
}, 4000);
