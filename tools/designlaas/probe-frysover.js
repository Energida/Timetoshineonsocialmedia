/* FRYS OVER VINDUET (fejltråden 15/12 for Le Chef, målt på live 3709 ved 390: »Kalenderen (rullet ned) → briefen« — hele ugen rykkede 158 px ned, mens kalenderen stod i holdet).
   Årsag: skFrys sprang elementer helt uden for vinduet over (v3491). Under vinduet er det rigtigt, men et element OVER vinduet (båndet .mb-baand, rullet op over kanten) bestemmer,
   hvor alt under det står: skiftede dets højde, da briefen ændrede body-klasserne, rykkede den synlige uge. Prøven ruller kalenderen ned, trykker på et opslag, giver så båndet over vinduet
   en anden højde (som briefens klasser gjorde) og måler, at dagkortene i vinduet ikke flytter sig 1 px, så længe kalenderen holdes. Uafhængig af klokken. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, tjek = function (b, t) { n++; if (!b) fejl.push(t); };
  var st = null;
  try {
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(8); await V(2400);
    /* ALLE UGEDAGE LIGE STRENGT (byggetråden 20/12: 3888 rød om søndagen — telefonens kalender starter ved i dag (Ida 12/12), så søndag stod kun ét dagkort, og siden kunne ikke rulles,
       så båndet kom over kanten med et dagkort i vinduet). Kunden trykker på ugens mandag i datorækken: så står alle syv dage, uanset hvilken dag prøven kører. */
    var kal = document.getElementById("kalUgeTlf");
    /* KALDAGTOP tændt (Idas ja 20/12: »tomme dage skal ikke komme frem«): en tom dag vises ikke, så prøven lægger ét opslag på hver ugedag — kun i browserens hukommelse — så der stadig er syv dagkort at rulle forbi. Kravet (≥ 7 dagkort) er uændret. */
    if (kal && typeof KAL_DAGTOP_UD_TAENDT !== "undefined" && KAL_DAGTOP_UD_TAENDT && typeof hfMandag === "function") {
      var m0 = hfMandag(); for (var di = 0; di < 7; di++) { var dd = new Date(m0); dd.setDate(dd.getDate() + di); IDEER.push({ id: "frys-" + di, titel: "Frysprøve " + (di + 1), type: "Reel", format: "Reel", status: "Planlagt", soejle: "1A", dato: huIso(dd) }); }
      try { kalNyOmtegn(); } catch (e) {} await V(700); kal = document.getElementById("kalUgeTlf");
    }
    if (kal && typeof kalNyDag === "function" && typeof hfMandag === "function") { kalNyDag(huIso(hfMandag())); await V(900); }
    tjek(!kal || kal.querySelectorAll("[id^='kd-']").length >= 7, "telefonens kalender viser ikke hele ugen efter tryk på mandag (" + (kal ? kal.querySelectorAll("[id^='kd-']").length : 0) + " dagkort)");
    var cnt = document.querySelector(".content"); if (cnt) cnt.scrollTop = 500; await V(700);
    var bd = document.querySelector("#screen8 > .mb-baand"), bb = bd && bd.getBoundingClientRect();
    tjek(cnt && cnt.scrollTop >= 200, "kalenderen kan ikke rulles 200 px ned");
    tjek(bb && bb.bottom <= 0, "båndet står ikke over vinduet efter rulningen (bund " + (bb && Math.round(bb.bottom)) + ")");
    var kort = function () { return [].filter.call(document.querySelectorAll("#kalUgeTlf [id^='kd-'], #screen8 .uge-dag"), function (x) { var r = x.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; }); };
    var k0 = kort(); tjek(k0.length > 0, "ingen dagkort i vinduet");
    var e = [].filter.call(document.querySelectorAll("#screen8 .uge-op, #screen8 [onclick*='openBrief']"), function (x) { var r = x.getBoundingClientRect(); return r.height > 0 && r.top > 120 && r.bottom < innerHeight - 100; })[0];
    tjek(!!e, "intet opslag i vinduet at trykke på");
    if (e && k0.length) {
      var y0 = k0.map(function (x) { return x.getBoundingClientRect().top; });
      var r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, pointerId: 1, pointerType: "mouse", isPrimary: true, view: window };
      e.dispatchEvent(new PointerEvent("pointerdown", o)); e.dispatchEvent(new MouseEvent("mousedown", o)); e.dispatchEvent(new PointerEvent("pointerup", o)); e.dispatchEvent(new MouseEvent("mouseup", o)); e.dispatchEvent(new MouseEvent("click", o));
      var raf = function () { return new Promise(function (x) { requestAnimationFrame(function () { x(); }); }); };
      var s8 = document.getElementById("screen8"), maks = 0, hvor = "", holdtSet = 0;
      var maal = function (tag) { if (!s8 || !s8.hasAttribute("data-sk-frossen") || getComputedStyle(s8).display === "none") return; holdtSet++; k0.forEach(function (x, i) { if (!document.contains(x)) return; var q = x.getBoundingClientRect(); if (!q.height) return; var d = Math.abs(q.top - y0[i]); if (d > maks) { maks = d; hvor = (x.id || x.className) + " (" + tag + ")"; } }); };
      for (var f = 0; f < 3; f++) { await raf(); maal("billede " + (f + 1)); }
      st = document.createElement("style"); st.textContent = "#screen8 > .mb-baand{height:" + Math.round((bb.height || 100) + 158) + "px !important}"; document.head.appendChild(st);
      for (var f2 = 0; f2 < 3; f2++) { await raf(); maal("efter båndets nye højde"); }
      tjek(holdtSet > 0, "kalenderen blev aldrig holdt efter trykket (ingen frysning at måle)");
      tjek(maks < 1, "dagkortet " + hvor + " rykkede " + Math.round(maks) + " px, mens kalenderen blev holdt");
    }
  } catch (er) { fejl.push("prøven fejlede: " + er.message); }
  try { if (st) st.remove(); } catch (e) {}
  console.log("@@" + JSON.stringify({ linje: fejl.length ? "SELE FRYSOVER FEJL " + innerWidth + ": " + fejl.join(" · ") : "SELE FRYSOVER OK " + innerWidth + ": " + n + " tjek (et element over vinduet fryses med, så den holdte side ikke rykker)" }) + "@@");
}, 1500);
