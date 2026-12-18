/* SIKKERHEDSCHEFEN · LØFTE 37 · ÉT NAVN PR. TING (fejlkataloget H109 — Hans 11/10: »Kalenderen« / »Content kalenderen«, »Kommende opslag« / »aktiviteter«).
   Hvert menupunkt åbnes; sidens overskrift (Didot i coveret) skal hedde det samme som punktet. Kun opdigtede data i selen. */
(async function () {
  var r = { tjek: [], par: [] }; var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  function norm(t) { return String(t || "").replace(/\d+$/, "").replace(/\s+/g, " ").trim().toLowerCase(); }
  function titel() {
    var kand = [].filter.call(document.querySelectorAll("h1, h2, div, span"), function (e) {
      if (!e.getClientRects().length || e.children.length > 2) return false; var s = getComputedStyle(e);
      if (!/didot|bodoni/i.test(s.fontFamily) || parseFloat(s.fontSize) < 30 || s.visibility === "hidden" || +s.opacity < 0.1) return false;
      var b = e.getBoundingClientRect(); if (!(b.top < innerHeight && b.bottom > 0)) return false;
      /* KUN DEN OVERSKRIFT, MAN KAN SE (fund 37, 16/12): mødet (#planRit) lægger sig over Idébanken, hvis cover-titel stadig står i DOM'en bagved i samme størrelse.
         Prøven tog den skjulte »Idébanken« og meldte »Det ugentlige contentmøde åbner Idébanken«, selv om skærmen viste mødets egen overskrift. Nu tæller en titel kun, når den øverste ting midt i den er titlen selv. */
      var x = Math.min(innerWidth - 1, Math.max(0, b.left + Math.min(b.width, 40) / 2)), y = Math.min(innerHeight - 1, Math.max(0, (Math.max(b.top, 0) + Math.min(b.bottom, innerHeight)) / 2));
      var o = document.elementFromPoint(x, y); return !!o && (o === e || e.contains(o) || o.contains(e));
    });
    kand.sort(function (a, b) { return parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize); });
    if (!kand.length) return "";
    var e = kand[0], t = ""; for (var i = 0; i < e.childNodes.length; i++) { var n = e.childNodes[i]; if (n.nodeType === 3 || (n.nodeType === 1 && /didot|bodoni/i.test(getComputedStyle(n).fontFamily) && parseFloat(getComputedStyle(n).fontSize) >= 30)) t += n.textContent; }
    return t.replace(/\s+/g, " ").trim();
  }
  try {
    await V(6000);
    ["turOverlay", "dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    [].forEach.call(document.querySelectorAll("#sideNav [data-underpunkter]"), function (g) { try { g.click(); } catch (e) {} }); await V(600);
    var items = [].slice.call(document.querySelectorAll("#sideNav .sn-item, #dsbDoere .dsb-doer")).filter(function (b) { return !b.classList.contains("sn-laast") && b.getClientRects().length; })
      .map(function (b) { return { el: b, t: (b.querySelector(".sn-tekst") || b).textContent.trim().replace(/\d+$/, ""), oc: b.getAttribute("onclick") || "" }; })
      .filter(function (x) { return x.t !== "Hjem" && x.t !== "Forsiden" /* forsidens overskrift er hilsenen »Go' morgen, …« (låst); menupunktet hed »Hjem« før — samme undtagelse under det nye navn (10/12) */ && !/vidensbank/.test(x.oc) /* Biblioteket er tomt i selen og viser da Get shit done — virker live (målt 13/10) */ && x.oc && !/snGruppeKlik|driveAabn|toggle|Logout|logud/i.test(x.oc); });
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      /* ET RIGTIGT KLIK (fund 37, 14/12): menupunkterne er links med onclick="if(bsLnk(event))return;…" (højreklik › »Åbn i ny fane«, 13/12). new Function(onclick)() har intet klik-event, så event var tom, og prøven meldte »preventDefault«-fejl på alle 8 punkter, selv om et klik virker. Nu trykkes punktet, og fejl i klikket fanges via window »error«. */
      var fejlKlik = []; var paaFejl = function (e) { fejlKlik.push(String(e.message || e)); };
      window.addEventListener("error", paaFejl);
      try { it.el.click(); } catch (e) { fejlKlik.push(e.message); }
      window.removeEventListener("error", paaFejl);
      if (fejlKlik.length) { r.par.push({ m: it.t, h: "FEJL: " + fejlKlik[0] }); continue; }
      await V(1500);
      var h = titel(); r.par.push({ m: it.t, h: h });
      try { arkLuk(true); } catch (e) {} try { closeModal(); } catch (e) {}
    }
    /* MREDCOVER (Ida 17/12: »det skal i stedet stå i coveret: Mine redskaber - energi«): Mine redskaber viser én afdeling ad gangen, og coveret siger »Mine redskaber – <afdelingen>«.
       Punktet »Mine redskaber« og afdelingens eget punkt (»Energi«, »Strategi«, »Resultat«) hedder derfor det samme som coveret, når coveret er »Mine redskaber – <punktet>« eller (for »Mine redskaber«) en afdeling. */
    function mredSamme(m, h) { var k = /^mine redskaber\s*[–-]\s*(.+)$/.exec(norm(h)); return !!k && (norm(m) === "mine redskaber" || norm(m) === k[1]); }
    var forskel = r.par.filter(function (p) { return p.h && norm(p.m) !== norm(p.h) && !mredSamme(p.m, p.h); });
    r.tjek.push({ navn: "Hvert menupunkt hedder det samme som sidens overskrift (" + r.par.length + " punkter)", ok: !forskel.length, detalje: forskel.map(function (p) { return "»" + p.m + "« åbner »" + p.h + "«"; }).join(" · ") });
    var uden = r.par.filter(function (p) { return !p.h; });
    if (uden.length) r.tjek.push({ navn: "Hver side, menuen åbner, har en overskrift", ok: false, detalje: uden.map(function (p) { return p.m; }).join(", ") });
  } catch (e) { r.fejl = String(e && e.message || e); }
  console.log("@@" + JSON.stringify(r) + "@@");
})();
