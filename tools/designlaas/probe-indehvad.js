/* SLUKKER SELV (24/12, som KALDAGTOP-rettelsen): prøven måler Hjem, som det var før HJOVS; HJOVS står tændt i koden efter Idas ja til v13, så kontakten slukkes her først. HJOVS-prøven (probe-hjovs.js) måler den tændte side. */
try { if (typeof HJOVS_TAENDT !== "undefined" && HJOVS_TAENDT) { HJOVS_TAENDT = false; document.documentElement.classList.remove("hjovs"); try { if (typeof dashForsideTegn === "function") dashForsideTegn(); } catch (e) {} } } catch (e) {}
/* v____ · BACKSTAGE › HJEM: HVEM DER VAR INDE, OG HVAD DE LAVEDE (Ida 8/12, billede af flisen »Ingen aktive kunder lige nu. Sidst: Lone Keilberg, Keilberg Smykker, kl. 15.03.«:
   »det her skal forbedres - jeg vil have en flise med hvad kunden lavede derinde. altså hvem der var inde og hvad kunden lavede og vigtigst vil jeg kunne klikke på kunden og komme ind på deres profil«).
   Prøven sår tre kunder i den huskende base: én er inde nu og blev lige færdig med en lektion, én var inde for 40 minutter siden og startede på en lektion, og én var inde for tre timer siden uden mere.
   Den kræver: én række pr. person med navn, virksomhed og tid; det, hun lavede, står i rækken (og kun fra det besøg); kundens egne ord står der aldrig; hele rækken åbner kundens side.
   Ida 8/12 på det byggede: »det skal kun være aktive kunder der står under aktive - resten skal være under et nyt punkt under ala noget med dagens aktivitet« — to afsnit: »Aktive kunder lige nu«
   har kun dem, der er inde nu; »Dagens aktivitet« lige under har dem, der har været inde i dag. En, der sidst var inde i går, står ingen af stederne.
   Køres af koer.sh som Backstage på 390 og 1440. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = window.innerWidth;
  var T = function (ok, d) { n++; if (!ok && fejl.length < 14) fejl.push(d); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} await V(600);
    var nu = Date.now(), for_ = function (min) { return new Date(nu - min * 60000).toISOString(); };
    var K1 = "INDEPROEVE1", K2 = "INDEPROEVE2", K3 = "INDEPROEVE3", K4 = "INDEPROEVE4";
    VIRKSOMHEDSKODER[K4] = { virksomhed: "Prøveigår", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    var idagDK = function (min) { return datoDK(for_(min)) === datoDK(new Date(nu).toISOString()); };   /* lige efter midnat ligger et besøg for 40 minutter siden i går — prøven regner selv dagen ud */
    VIRKSOMHEDSKODER[K1] = { virksomhed: "Prøvesmykker", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    VIRKSOMHEDSKODER[K2] = { virksomhed: "Prøveblomster", forloeb: "YOU GOT THIS — DETAIL", type: "kursus", aktiv: true };
    VIRKSOMHEDSKODER[K3] = { virksomhed: "Prøveforløbet", type: "forloeb", pakke: "igotyou", aktiv: true };
    await sb.from("skema_svar").insert([
      { kode: K1, navn: "Lone Prøve", skema: "app_puls", svar: { t: for_(1) } },
      { kode: K1, navn: "Lone Prøve", skema: "lektion_sidst_vist", svar: { "1-2": for_(30) } },
      { kode: K1, navn: "Lone Prøve", skema: "lektion_set_1-2", svar: {}, created_at: for_(2) },
      { kode: K1, navn: "Lone Prøve", skema: "lektion_feedback_1-1", svar: { stjerner: 5, kommentar: "HEMMELIGTSVAR" }, created_at: for_(20) },
      { kode: K1, navn: "Lone Prøve", skema: "lektion_svar_1-1", svar: { a: "HEMMELIGTSVAR" }, created_at: for_(1) },
      { kode: K2, navn: "Mette Prøve", skema: "app_puls", svar: { t: for_(40) } },
      { kode: K2, navn: "Mette Prøve", skema: "lektion_sidst_vist", svar: { "1-1": for_(45) } },
      { kode: K2, navn: "Mette Prøve", skema: "lektion_set_1-3", svar: {}, created_at: for_(3 * 24 * 60) },   /* fra et tidligere besøg: må ikke stå som det, hun lavede i dag */
      { kode: K2, navn: "En Anden", skema: "lektion_set_1-4", svar: {}, created_at: for_(41) },                /* en anden person på samme kode */
      { kode: K3, navn: "Anna Prøve", skema: "app_puls", svar: { t: for_(50) } },
      { kode: K4, navn: "Ida Igår", skema: "app_puls", svar: { t: for_(26 * 60) } }]);
    await indeHent(); indeTegn(); await V(400);
    var fl = document.querySelector("#bsInde .ind-fl"), tx = ((document.getElementById("bsInde") || {}).innerText || "");
    var dag = document.querySelector("#bsInde .ind-fl.ind-dag"), dagOv = document.querySelector("#bsInde .ind-ver2");
    T(!!fl, "flisen under »Aktive kunder lige nu« findes ikke på Hjem");
    var rk = function (navn) { return [].filter.call(document.querySelectorAll("#bsInde .ind-rk"), function (e) { return ((e.querySelector(".ind-n") || {}).textContent || "").trim() === navn; })[0]; };
    var del = function (e, kl) { return e ? ((e.querySelector(kl) || {}).textContent || "").trim() : ""; };
    var r1 = rk("Lone Prøve"), r2 = rk("Mette Prøve"), r3 = rk("Anna Prøve");
    if (!idagDK(50)) { console.log("SELE INDEHVAD OK " + W + ": sprunget over den første time efter midnat (besøgene ligger i går)"); return; }
    T(!!r1 && !!r2 && !!r3, "de tre, der har været inde i dag, står ikke hver på sin række (Lone " + !!r1 + ", Mette " + !!r2 + ", Anna " + !!r3 + ")");
    T(!rk("Ida Igår"), "en, der sidst var inde i går, står på Hjem");
    T(!!dag && !!dagOv && (dagOv.textContent || "").trim() === "Dagens aktivitet", "afsnittet »Dagens aktivitet« mangler under »Aktive kunder lige nu«");
    if (r1 && r2 && r3 && dag) {
      T(fl.contains(r1) && !dag.contains(r1), "den, der er inde nu, står ikke under »Aktive kunder lige nu«");
      T(dag.contains(r2) && dag.contains(r3) && !fl.contains(r2) && !fl.contains(r3), "dem, der ikke er inde nu, står ikke under »Dagens aktivitet« (eller står under »Aktive kunder lige nu«)");
      T(![].some.call(fl.querySelectorAll(".ind-rk"), function (e) { return e.classList.contains("ind-var"); }), "under »Aktive kunder lige nu« står en, der ikke er inde nu");
      T(dag.querySelectorAll(".ind-rk")[0] === r2, "»Dagens aktivitet« har ikke den nyeste øverst");
      var a = fl.getBoundingClientRect(), o = dagOv.getBoundingClientRect(), d2 = dag.getBoundingClientRect(), ov1 = document.querySelector("#bsInde .ind-ver").getBoundingClientRect();
      T(o.top > a.bottom && d2.top > o.bottom - 1 && Math.abs(d2.left - a.left) < 1 && Math.abs(d2.width - a.width) < 1, "»Dagens aktivitet« står ikke lige under og i samme bredde som flisen over");
      T(Math.abs((d2.top - o.top) - (a.top - ov1.top)) < 1.5, "overskriften »Dagens aktivitet« står ikke i samme afstand til sin flise som »Aktive kunder lige nu« (" + Math.round(d2.top - o.top) + " mod " + Math.round(a.top - ov1.top) + ")");
    }
    T(!/Ingen aktive kunder lige nu/.test(tx), "sætningen »Ingen aktive kunder lige nu. Sidst: …« står stadig i flisen, selv om en er inde");
    T(!/Sidst:/.test(tx), "»Sidst: …« står stadig som en sætning");
    if (r1 && r2 && r3) {
      T(del(r1, ".ind-v") === "Prøvesmykker" && del(r2, ".ind-v") === "Prøveblomster", "virksomheden står ikke under navnet (" + del(r1, ".ind-v") + " · " + del(r2, ".ind-v") + ")");
      T(/^Færdig med lektion \S+/.test(del(r1, ".ind-h")), "den, der er inde nu, mangler »Færdig med lektion …«: »" + del(r1, ".ind-h") + "«");
      T(/^Startede på lektion \S+/.test(del(r2, ".ind-h")), "den, der var inde for 40 minutter siden, mangler »Startede på lektion …«: »" + del(r2, ".ind-h") + "«");
      T(!r3.querySelector(".ind-h"), "en kunde uden noget at vise har alligevel en linje om, hvad hun lavede: »" + del(r3, ".ind-h") + "«");
      T(/^(nu|for \d+ min siden)$/.test(del(r1, ".ind-tid")), "den, der er inde nu, har ikke »nu« eller »for N min siden«: »" + del(r1, ".ind-tid") + "«");
      T(/^kl\. \d\d\.\d\d$/.test(del(r2, ".ind-tid")), "den, der var inde tidligere i dag, har ikke klokkeslættet: »" + del(r2, ".ind-tid") + "«");
      T(!!r1.querySelector(".ind-prik") && !r2.querySelector(".ind-prik") && !r3.querySelector(".ind-prik"), "kun den, der er inde nu, må have den grønne prik");
      T(tx.indexOf("HEMMELIGTSVAR") < 0, "kundens egne ord (svar eller kommentar) står i flisen");
      var tal = parseInt(((document.querySelector("#bsInde .ind-tal") || {}).textContent || "").trim(), 10), inde = document.querySelectorAll("#bsInde .ind-rk:not(.ind-var)").length;
      T(tal === inde && tal >= 1, "tallet ved overskriften (" + tal + ") er ikke antallet med grøn prik (" + inde + ")");
      [].forEach.call(document.querySelectorAll("#bsInde .ind-rk"), function (e) { var fr = e.parentNode.getBoundingClientRect(), r = e.getBoundingClientRect(), t = e.querySelector(".ind-t").getBoundingClientRect(), d = e.querySelector(".ind-tid").getBoundingClientRect();
        T(r.left >= fr.left - 1 && r.right <= fr.right + 1, "en række rager ud over flisen");
        T(t.right <= d.left + 1, "teksten går ind over tiden i rækken »" + del(e, ".ind-n") + "« (" + Math.round(t.right) + " mod " + Math.round(d.left) + ")");
        T(e.getAttribute("role") === "button" && r.height >= 43.5, "rækken »" + del(e, ".ind-n") + "« kan ikke trykkes eller er under 44 høj (" + Math.round(r.height) + ")"); });
      T(document.documentElement.scrollWidth <= window.innerWidth + 1, "siden kan rulles sidelæns (" + document.documentElement.scrollWidth + " mod " + window.innerWidth + ")");
      r2.click(); await V(4000);
      T(typeof KSY_DATA !== "undefined" && KSY_DATA && KSY_DATA.k === K2 && !!document.querySelector("#ksYgt .ks2"), "et tryk på rækken åbner ikke kundens side (" + ((typeof KSY_DATA !== "undefined" && KSY_DATA && KSY_DATA.k) || "ingen") + ")");
    }
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (x) { console.log("SELE INDEHVAD FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE INDEHVAD FEJL " + W + ": " + fejl.length + " fund" : "SELE INDEHVAD OK " + W + ": " + n + " målinger — kun dem, der er inde nu, står under »Aktive kunder lige nu«; resten af dagens besøg står under »Dagens aktivitet« med virksomhed, tid og det, de lavede; kundens egne ord står der aldrig; rækken åbner kundens side");
})();
