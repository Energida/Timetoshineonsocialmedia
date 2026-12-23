/* STORYMOBIL (REN FEJL, UX-tråden 23/12 i mobil-runden på live 3943; Le Chefs fordeling; Idas lås 22/12 »man skal hele tiden kunne se billedet lige over … Værktøjerne skal være på en linje lige under billedet.«).
   Fundet på 390 i storyen »Opbygning til deling« med værktøjet Tekst åbent:
   1) billedet (388 px højt) + linjen + det åbne værktøj fyldte mere end skærmen, så det åbne værktøj lå under bundmenuen, og billedet rullede væk, når kunden skrev;
   2) værktøjets flade (.sf-panel, overflow auto) kunne rulles 7 px lodret — chipsenes trykflade (::before, 8 px) stak ud under bunden — og Chrome med mus tegnede en grå bjælke;
   3) værktøjslinjen blev skåret af ved kortets indre polstring, ikke ved kortets kant (»Meni«).
   STORYFUNK del H målte i en prøveflade uden appens faste bundmenu og fangede det ikke. Denne prøve åbner en rigtig story i appen.
   Spærre på 390 (og under 900): billede, linje og åbent værktøj står mellem appens faste top og bundmenuen; fladen ruller ikke 1–8 px; linjen går ud til kortets kanter.
   På 1440: kun at fladen ikke ruller 1–8 px, og at linjen står inden for storyen. Skriver SELE STORYMOBIL OK/FEJL. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [];
  var t = function (ok, m) { if (!ok) fejl.push(m); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    ["appLoader","turOverlay","dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); try { turLuk(); } catch (e) {} window.__FT_SET = true; window.__TUR_SET = true;
    var d = new Date(); d = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    IDEER.push({ id: "proeve-storymobil", titel: "Prøvestory til mobilen", type: "Story", soejle: "Story", status: "Planlagt", dato: d, brief: { format: "Story", storytype: "Check-in" } });
    openBriefSide("proeve-storymobil"); await V(2200);
    var synlig = function () { return [].filter.call(document.querySelectorAll("#storySerie .ss-el.sf-ny"), function (x) { return x.getClientRects().length; })[0]; };
    var el = synlig(); if (!el) throw new Error("storyen blev ikke vist");
    var tk = [].filter.call(el.querySelectorAll(".sf-vk"), function (b) { return /Tekst/.test(b.textContent); })[0]; if (!tk) throw new Error("værktøjet Tekst findes ikke");
    tk.click(); await V(1200);
    for (var g = 0; g < 4 && !(synlig() && synlig().querySelector(".sf-panel")); g++) {   /* appen kan tegne storyen om, mens skrifterne hentes — så trykkes Tekst igen */
      if (!(SF_V && SF_V[0] === "tekst")) { var tk2 = [].filter.call(synlig().querySelectorAll(".sf-vk"), function (b) { return /Tekst/.test(b.textContent); })[0]; if (tk2) tk2.click(); } await V(900); }
    el = synlig();
    var f = el.querySelector(".sf-panel textarea"); if (f) { f.value = "Kom forbi i morgen kl. 10, så viser vi de nye uldtrøjer i tre farver"; f.dispatchEvent(new Event("input", { bubbles: true })); f.focus(); } await V(900);
    var R = function (e) { return e.getBoundingClientRect(); };
    var top = 0, bund = innerHeight;
    [].forEach.call(document.querySelectorAll("body *"), function (x) {
      var c = getComputedStyle(x); if (c.position !== "fixed" || !x.getClientRects().length || c.visibility === "hidden" || parseFloat(c.opacity) === 0) return;
      var r = R(x); if (r.width < W * 0.6 || r.height < 30 || r.height > innerHeight * 0.5) return;
      if (r.top <= 2) top = Math.max(top, r.bottom); else if (r.bottom >= innerHeight - 2) { bund = Math.min(bund, r.top); [].forEach.call(x.querySelectorAll("*"), function (c) { if (!c.getClientRects().length) return; var q = R(c); if (q.height > 0 && q.width > 0) bund = Math.min(bund, q.top); }); }   /* bundmenuens øverste punkt er det røde plus (byggetråden 23/12) */
    });
    /* 1:1-kontrollen 23/12 fandt to fejl, Tekst-målingen ikke så: A) »Fjern meningsmålingen« klemt til en 9 px stribe; B) Skrift/Effekt efter lang tekst under bundmenuen. Derfor måles alle tre tilstande. */
    var maal = function (navn, fuld) {
      var el = synlig(); if (!el) { t(false, navn + ": storyen forsvandt"); return; }
      var pv = el.querySelector(".sf-top .ss-pv"), ln = el.querySelector(".sf-vaerk"), p = el.querySelector(".sf-panel");
      if (!pv || !ln || !p) { t(false, navn + ": billede, linje eller værktøjets flade mangler"); return; }
      var dy = p.scrollHeight - p.clientHeight; t(!(dy >= 1 && dy <= 8), navn + ": værktøjets flade kan rulles " + dy + " px lodret (grå bjælke)");
      [].forEach.call(p.querySelectorAll("button"), function (b) {   /* ingen knap klemt eller skåret af sin række */
        if (!b.getClientRects().length) return; var br = R(b), o = b.parentElement, kl = R(o);
        t(br.height >= 24, navn + ": knappen »" + b.textContent.trim().slice(0, 30) + "« er klemt til " + Math.round(br.height) + " px");
        if (getComputedStyle(o).overflowY !== "visible") t(kl.height >= br.height - 1, navn + ": rækken om »" + b.textContent.trim().slice(0, 30) + "« er " + Math.round(kl.height) + " px og skærer knappen (" + Math.round(br.height) + " px)");
      });
      var er = R(el), lr = R(ln), cs = getComputedStyle(el);
      if (W < 900) {
        var pr = R(pv), fr = R(p);
        t(pr.top >= top - 1 && fr.bottom <= bund - 11, navn + ": billedet, linjen og det åbne værktøj står ikke på skærmen på én gang med 12 px luft til bundmenuen (billedet " + Math.round(pr.top) + "–" + Math.round(pr.bottom) + ", værktøjet til " + Math.round(fr.bottom) + "; fri flade " + Math.round(top) + "–" + Math.round(bund) + ")");
        var RUM = document.body.classList.contains("sf-rum-paa");   /* CAPCUT-RUMMET (Idas »Ja, læg det ud« 23/12): billedet, så det åbne værktøj, så linjen nederst */
        if (RUM) t(fr.top >= pr.bottom - 1 && lr.top >= fr.bottom - 1, navn + ": billedet, værktøjet og linjen står ikke i rummets rækkefølge");
        else t(lr.top >= pr.bottom - 1 && fr.top >= lr.bottom - 1, navn + ": billedet, linjen og værktøjet står ikke i den rækkefølge");
        if (RUM) t(lr.left >= -1 && lr.right <= W + 1, "værktøjslinjen står uden for skærmen i rummet (" + Math.round(lr.left) + "–" + Math.round(lr.right) + ")");
        else if (fuld) { var kl = er.left + (parseFloat(cs.borderLeftWidth) || 0), kr = er.right - (parseFloat(cs.borderRightWidth) || 0);
          t(lr.left <= kl + 1 && lr.right >= kr - 1, "værktøjslinjen skæres af inden for kortet (linjen " + Math.round(lr.left) + "–" + Math.round(lr.right) + ", kortet " + Math.round(kl) + "–" + Math.round(kr) + ")"); }
        t(pr.width >= 100, navn + ": billedet er skrumpet under 100 px (" + Math.round(pr.width) + ")");
      } else t(lr.left >= er.left - 1 && lr.right <= er.right + 1, navn + ": værktøjslinjen står uden for storyen på computeren");
    };
    var knap = function (q, re) { var el = synlig(); return el && [].filter.call(el.querySelectorAll(q), function (b) { return b.getClientRects().length && re.test(b.textContent.trim()); })[0]; };
    maal("Tekst", true);
    var f2 = synlig().querySelector(".sf-panel textarea"); if (f2) { f2.value = "Kom forbi i morgen kl. 10\nså viser vi de nye uldtrøjer\ni tre farver og to længder"; f2.dispatchEvent(new Event("input", { bubbles: true })); } await V(700);
    var sk = knap(".sf-panel button", /^Skrift$/); if (sk) { sk.click(); await V(1200); maal("Skrift efter lang tekst"); } else t(false, "Skrift findes ikke under Tekst");
    var tb = knap(".sf-panel .sf-rum-tilb, .sf-panel button[aria-label=\"Tilbage\"]", /.*/); if (tb && document.body.classList.contains("sf-rum-paa")) { tb.click(); await V(700); }   /* i rummet: ét niveau ad gangen, tilbage før Effekt */
    var ef = knap(".sf-panel button", /^Effekt$/); if (ef) { ef.click(); await V(1200); maal("Effekt efter lang tekst"); } else t(false, "Effekt findes ikke under Tekst");
    var mm = knap(".sf-vk", /Meningsmåling/); if (mm) { mm.click(); await V(1400); t(!!knap(".sf-panel button", /^Fjern meningsmålingen$/), "Meningsmåling åbner uden »Fjern meningsmålingen«"); maal("Meningsmåling"); } else t(false, "værktøjet Meningsmåling findes ikke");
    console.log("SELE STORYMOBIL " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": billede, linje og værktøj målt").replace(/["\\]/g, ""));
  } catch (e) { console.log("SELE STORYMOBIL FEJL " + W + ": prøven fejlede: " + (e && e.message)); }
}, 300);
