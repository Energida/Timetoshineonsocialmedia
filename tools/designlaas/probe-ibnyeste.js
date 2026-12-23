/* FEJNING 23/12 (lås 22/12 kl. 23.10): overskriften står lige OVER rammen (søskende før .ib2-ramme) eller som før inde i den.
*/
/* IBNYESTE (Ida 17/12, ordret: »jeg vil gerne at når jeg klikker i min indbakke - at det nyeste altid er øverst! og markeret så jeg kan se hvad der er nyt.«; Le Chef: kun husets markering). Kontakten tændes KUN i prøven.
   Backstage › Indbakken med prøvens lister i hukommelsen (intet hentes eller gemmes): »Jeg skal bare have skrevet det ned«, »Opgaver fra kunder«, »Beskeder til kunder« og »Nyt aktivitetsforslag« står hver med det nyeste øverst;
   det, der er kommet efter forrige besøg, har husets røde ulæst-prik (8 px, #FC2404) foran etiketten, det gamle har ingen; tegnes Indbakken igen i samme besøg, står markeringen stille; første besøg på en enhed markerer intet. Slukket: som i dag. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, T = function (b, t) { n++; if (!b) fejl.push(t); }, B = innerWidth, gl = null;
  setTimeout(function () { if (window.__IBNY_UD) return; window.__IBNY_UD = true; console.log("SELE IBNYESTE FEJL " + B + " (prøven blev ikke færdig på 40 sek.; " + fejl.length + " fund af " + n + " tjek) | " + fejl.join(" | ")); }, 40000);
  var ren = function (s) { return String(s || "").replace(/\s+/g, " ").trim(); };
  var sek = function (titel) { var ib = document.getElementById("bsIndbakke"); if (!ib) return null; var h = [].find.call(ib.querySelectorAll("*"), function (e) { return ren([].filter.call(e.childNodes, function (k) { return k.nodeType === 3; }).map(function (k) { return k.textContent; }).join("")).indexOf(titel) === 0; });   /* overskriften kan have antallet ved siden af (»Opgaver fra kunder 2«) */ if (!h) return null; var r = h; while (r && r.parentElement && !r.querySelector(".bs3-fl")) r = r.parentElement; return r; };
  var rk = function (titel) { var s = sek(titel); return s ? [].map.call(s.querySelectorAll(".bs3-fl"), function (f) { var p = f.querySelector(".bs3-et .ibk-prik"); return { t: ren((f.querySelector(".bs3-n") || f).textContent), ny: !!p && p.getBoundingClientRect().width > 0, p: p }; }).filter(function (x) { return /^IBNY/.test(x.t); }) : []; };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var K = "PRVIBNY"; try { VIRKSOMHEDSKODER[K] = { virksomhed: "Prøvekunde Ny", aktiv: true, pakke: "detaildrift" }; } catch (e) {}
    var NOTER = [{ id: "n1", t: "IBNY note gammel", dato: "2026-12-10" }, { id: "n2", t: "IBNY note ny", dato: "2026-12-17T09:30:00Z" }, { id: "n3", t: "IBNY note mellem", dato: "2026-12-15" }];
    var VENT = [{ slags: "opslag", kode: K, id: "o1", kunde: "Prøvekunde Ny", titel: "IBNY opgave gammel", dato: "2026-12-12" }, { slags: "opslag", kode: K, id: "o2", kunde: "Prøvekunde Ny", titel: "IBNY opgave ny", dato: "2026-12-17", tid: "10:15" }];
    var BESK = [{ kode: K, id: "b1", t: "IBNY besked gammel", fra: "kunde", dato: "2026-12-14" }, { kode: K, id: "b2", t: "IBNY besked ny", fra: "kunde", dato: "2026-12-17" }];
    var AF = [{ id: "a1", navn: "IBNY forslag gammel", kat: "Arbejde", dato: "2026-12-11T08:00:00Z" }, { id: "a2", navn: "IBNY forslag ny", kat: "Transport", dato: "2026-12-17T11:00:00Z" }];
    window.rodebutikHent = async function () { RODEBUTIK = NOTER.slice(); window.__RODE_HENTET = true; };
    window.venterHent = async function () { window.__VENTER = VENT.slice(); window.__VENTER_HENTET = true; return window.__VENTER; };
    window.bf3BeskederHent = async function () { BF3_BESKEDER = BESK.slice(); window.__BF3_BESKEDER_HENTER = false; return BF3_BESKEDER; };
    window.aktForslagAlle = async function () { window.__AKT_FS = AF.slice(); return AF.slice(); };
    try { rodebutikHent = window.rodebutikHent; venterHent = window.venterHent; bf3BeskederHent = window.bf3BeskederHent; aktForslagAlle = window.aktForslagAlle; } catch (e) {}
    try { window.dtHent = async function () {}; dtHent = window.dtHent; } catch (e) {}
    gl = localStorage.getItem("ib_sidst_set");
    var tegn = async function () { try { await rodebutikHent(); await venterHent(); await bf3BeskederHent(); } catch (e) {} try { visDashSide("indbakke"); } catch (e) {} await V(300); try { await Promise.race([indbakkeTegn(), V(6000)]); } catch (e) {} await V(700); };
    var orden = function (titel, nyT, glT) { var r = rk(titel), a = r.findIndex(function (x) { return x.t === nyT; }), b = r.findIndex(function (x) { return x.t === glT; }); return { r: r, a: a, b: b }; };
    T(typeof ibnyTil === "function", "IBNYESTE er ikke bygget (ibnyTil findes ikke)");
    var tilFra = (typeof IBNY_TAENDT !== "undefined") ? IBNY_TAENDT : false; T(tilFra === true, "kontakten IBNY_TAENDT er ikke tændt (Idas klik »Ja, læg det ud« 18/12)");
    /* SLUKKET: som i dag — ingen prik */
    try { IBNY_TAENDT = false; } catch (e) {}
    localStorage.setItem("ib_sidst_set", "2026-12-16T12:00:00.000Z"); try { IBNY_FORRIGE = null; } catch (e) {}
    await tegn();
    T(rk("Jeg skal bare have skrevet det ned").length >= 3, "Indbakken viser ikke prøvens noter — prøven måler ikke det, den skal");
    T(!document.querySelector("#bsIndbakke .bs3-et .ibk-prik"), "slukket: der står en ny-prik i Indbakken");
    /* TÆNDT: forrige besøg 16/12 kl. 12 */
    try { IBNY_TAENDT = true; IBNY_FORRIGE = null; } catch (e) {}
    localStorage.setItem("ib_sidst_set", "2026-12-16T12:00:00.000Z");
    await tegn();
    var S = [["Jeg skal bare have skrevet det ned", "IBNY note ny", "IBNY note gammel"], ["Opgaver fra kunder", "IBNY opgave ny", "IBNY opgave gammel"], ["Beskeder til kunder", "IBNY besked ny", "IBNY besked gammel"], ["Nyt aktivitetsforslag", "IBNY forslag ny", "IBNY forslag gammel"]];
    S.forEach(function (x) { var o = orden(x[0], x[1], x[2]);
      T(o.a > -1 && o.b > -1, x[0] + ": prøvens rækker står der ikke (" + o.r.map(function (y) { return y.t; }).join(" | ") + ")");
      if (o.a < 0 || o.b < 0) return;
      T(o.a < o.b, x[0] + ": det nyeste står ikke øverst (" + o.r.map(function (y) { return y.t; }).join(" | ") + ")");
      T(o.r[0].t === x[1], x[0] + ": den øverste række er »" + o.r[0].t + "«, ikke den nyeste »" + x[1] + "«");
      T(o.r[o.a].ny, x[0] + ": »" + x[1] + "« (efter forrige besøg) er ikke markeret");
      T(!o.r[o.b].ny, x[0] + ": »" + x[2] + "« (før forrige besøg) er markeret");
      var p = o.r[o.a].p; if (p) { var c = getComputedStyle(p); T(c.backgroundColor === "rgb(252, 36, 4)" && Math.round(p.getBoundingClientRect().width) === 8 && parseFloat(c.borderTopLeftRadius) >= 4, x[0] + ": markeringen er ikke husets røde ulæst-prik (8 px, #FC2404)"); } });
    /* IBNYESTE-STRAM (Ida 17/12: »ALT for stor afstand mellem alle fliserne. det fylder ALT for meget!«): 8 px mellem rækkefliserne, 12 px mellem listerne, aldrig 16 px; overskrifterne beholder husets 24 px (INDBAKKEOVS) og skæres aldrig af */
    var rammer = [].filter.call(document.querySelectorAll('#bsIndbakke .ib2-ramme'), function (r) { return r.getBoundingClientRect().height > 0; });
    rammer.forEach(function (r) { var o = (r.querySelector(':scope > .ib2-ovs') || (r.previousElementSibling && r.previousElementSibling.matches(".ib2-ovs") ? r.previousElementSibling : null)), tt = o ? ren(o.textContent).slice(0, 30) : '?';
      if (o) { T(parseFloat(getComputedStyle(o).fontSize) >= 24, 'overskriften »' + tt + '« er under husets 24 px (' + getComputedStyle(o).fontSize + ') — INDBAKKEOVS'); T(o.scrollWidth <= o.clientWidth + 1 && getComputedStyle(o).textOverflow !== 'ellipsis', 'overskriften »' + tt + '« er skåret af'); }
      var fl = [].filter.call(r.querySelectorAll(':scope > .bs3-fl'), function (f) { return f.getBoundingClientRect().height > 0; });
      for (var q = 1; q < fl.length; q++) { var g = Math.round(fl[q].getBoundingClientRect().top - fl[q - 1].getBoundingClientRect().bottom); T(g <= 9, '»' + tt + '«: ' + g + ' px mellem rækkefliserne (skal være 8)'); }
      fl.forEach(function (f) { var c = getComputedStyle(f); T(/rgb\(222, 222, 222\)/.test(c.borderTopColor) && parseFloat(c.borderTopWidth) >= 1, '»' + tt + '«: rækkeflisen mangler grå ramme #DEDEDE (lås 23/12 13.10, Ida: »NEJ der SKAL være grå rammer om fliserne!!«; vælter hvid ramme 17/12) [' + f.className + ' · ' + c.borderTopStyle + ' ' + c.borderTopWidth + ' ' + c.borderTopColor + ' · body ' + document.body.className.slice(0, 80) + ']'); T(c.boxShadow && c.boxShadow !== 'none', '»' + tt + '«: rækkeflisen har ingen skygge'); }); });
    for (var a1 = 0; a1 < rammer.length; a1++) for (var b1 = 0; b1 < rammer.length; b1++) { if (a1 === b1) continue; var A = rammer[a1].getBoundingClientRect(), Bb = rammer[b1].getBoundingClientRect();
      if (Bb.top > A.bottom && Math.min(A.right, Bb.right) - Math.max(A.left, Bb.left) > 40) { var lod = Math.round(Bb.top - A.bottom); if (lod < 40) T(lod <= 13, 'listerne står ' + lod + ' px fra hinanden (skal være 12)'); }
      if (Bb.left > A.right && Math.min(A.bottom, Bb.bottom) - Math.max(A.top, Bb.top) > 40) { var vd = Math.round(Bb.left - A.right); T(vd <= 13, 'spalterne står ' + vd + ' px fra hinanden (skal være 12)'); } }
    var no = orden("Jeg skal bare have skrevet det ned", "IBNY note ny", "IBNY note mellem"), nm = rk("Jeg skal bare have skrevet det ned").map(function (y) { return y.t; });
    T(nm.join("|") === "IBNY note ny|IBNY note mellem|IBNY note gammel", "noterne står ikke nyeste først (" + nm.join(" | ") + ")");
    T(no.a > -1 && no.b > -1 && !rk("Jeg skal bare have skrevet det ned")[no.b].ny, "»IBNY note mellem« (15/12, før forrige besøg) er markeret");
    /* samme besøg: Indbakken tegnes igen (slet, flyt) — markeringen står stille */
    await tegn();
    T(orden("Opgaver fra kunder", "IBNY opgave ny", "IBNY opgave gammel").r.some(function (y) { return y.t === "IBNY opgave ny" && y.ny; }), "markeringen forsvandt, da Indbakken blev tegnet igen i samme besøg");
    T(/^2026|^20/.test(localStorage.getItem("ib_sidst_set") || "") && localStorage.getItem("ib_sidst_set") !== "2026-12-16T12:00:00.000Z", "besøget blev ikke husket på enheden");
    /* første besøg på en enhed: intet markeret */
    localStorage.removeItem("ib_sidst_set"); try { IBNY_FORRIGE = null; } catch (e) {}
    await tegn();
    T(!document.querySelector("#bsIndbakke .bs3-et .ibk-prik"), "første besøg på en enhed: noget er markeret (skal være intet)");
    T(rk("Opgaver fra kunder")[0] && rk("Opgaver fra kunder")[0].t === "IBNY opgave ny", "første besøg: det nyeste står ikke øverst");
    try { IBNY_TAENDT = tilFra; } catch (e) {}
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { if (gl === null) localStorage.removeItem("ib_sidst_set"); else localStorage.setItem("ib_sidst_set", gl); } catch (e) {}
  if (window.__IBNY_UD) return; window.__IBNY_UD = true;
  console.log(fejl.length ? "SELE IBNYESTE FEJL " + B + " (" + fejl.length + " fund af " + n + " tjek) | " + fejl.join(" | ") : "SELE IBNYESTE OK " + B + " (" + n + " tjek)");
}, 3000);
