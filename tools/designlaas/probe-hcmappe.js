/* EN NY MAPPE I HEALTH COACH KAN BRUGES MED DET SAMME (Ida 14/12 kl. ca. 10.24: »omg! nu har jeg oprettet en ny mappe i Health Coach - men kan INTET derinde!??!?!?!«).
   Opretter en mappe på Health Coachs forside, åbner den og måler: rummet er fremme (stien Hjem › Health Coach › mappen), der er ét plus, plusset tilbyder noget at lægge ind,
   og en note kan lægges ind og står i mappen. Basen er selens falske; rummet, der oprettes, svares af prøven. Faldt på 3664 (mappen var en tom flade). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var B = innerWidth < 900 ? 390 : 1440, fejl = [];
  try {
    await V(6000); ["turOverlay", "dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    var nyId = "00000000-0000-4000-8000-0000000hc001";
    window.vaneGemRow = async function () { return true; }; window.mrRumHent = async function () {}; window.mrNoterHent = async function () {};
    MR_RUM_HENTET = true; MR_NOTER_HENTET = true; MR_NOTER_KLAR = true; MR_FELTER_KLAR = true; MR_NOTER = MR_NOTER || [];
    var glFrom = sb.from.bind(sb);
    sb.from = function (t) {
      if (t === "mr_rum") return { insert: function (rk) { return { select: async function () { var r = Object.assign({ id: nyId, felter: {} }, rk); MR_RUM = (MR_RUM || []).concat([r]); return { data: [r], error: null }; } }; }, select: function () { var q = { eq: function () { return q; }, limit: async function () { var r = (MR_RUM || []).find(function (x) { return String(x.id) === nyId; }); return { data: r ? [{ felter: r.felter || {} }] : [], error: null }; } }; return q; },
        update: function (rk) { var q = { eq: function () { return q; }, select: async function () { var r = (MR_RUM || []).find(function (x) { return String(x.id) === nyId; }); if (r) Object.assign(r, rk); return { data: r ? [{ id: nyId, felter: r.felter }] : [], error: null }; } }; return q; } };   /* rummets felter (blokkene) gemmes i prøvens eget rum */
      if (t === "mr_rum_noter") return { insert: function (rk) { var row = Object.assign({ id: "n" + Date.now(), oprettet: new Date().toISOString() }, Array.isArray(rk) ? rk[0] : rk); MR_NOTER.unshift(row); var svar = { data: [row], error: null }; return { select: function () { return { single: async function () { return { data: row, error: null }; }, then: function (f) { return Promise.resolve(svar).then(f); } }; }, then: function (f) { return Promise.resolve(svar).then(f); } }; } };
      return glFrom(t);
    };
    hcAabn(); await V(1500);
    HC.mapper = [{ id: "mprv", navn: "Facia release" }]; hcTegn(); await V(500);
    var d = [].find.call(document.querySelectorAll("#mro_healthcoach .hc-doer"), function (e) { return e.textContent.trim() === "Facia release"; });
    if (!d) fejl.push("mappen står ikke på Health Coachs forside");
    else {
      d.click(); await V(2500); window.scrollTo(0, 0); try { bsBaandTegn(); } catch (e) {} await V(500);
      var vis = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
      var host = document.getElementById("mrRumSideHost");
      if (!vis(host)) fejl.push("mappen åbner en tom flade (intet rum)");
      var sti = ((document.getElementById("navsti") || {}).innerText || "").replace(/\s+/g, " ");
      var titel = (document.getElementById("mrRumTitel") || document.querySelector(".bs-baand .ch-titel, .bs-baand .mb-navn") || {}).textContent || "";
      if (titel.indexOf("Facia release") < 0 && sti.indexOf("Facia release") < 0) fejl.push("mappens navn står hverken i titlen eller stien (titel »" + titel.trim().slice(0, 30) + "«, sti »" + sti + "«)");
      if (sti && sti.indexOf("Health Coach") < 0) fejl.push("stien går ikke over Health Coach (»" + sti + "«)");
      var plus = [].filter.call(document.querySelectorAll("#bf3RumKnap button, .bs-baand .i-baandet button, #dashBundnav button"), function (b) { return vis(b) && /Tilføj/.test(b.getAttribute("aria-label") || b.getAttribute("title") || ""); });   /* computeren: plusset i båndet · telefonen: plusset i bundmenuen */
      if (plus.length !== 1) fejl.push(plus.length + " plusser (skal være ét)");
      else {
        plus[0].click(); await V(900);
        var over = [].filter.call(document.querySelectorAll(".ark, .ark-slor, #bsFlytMenu, .modal-back, .bdrop-kort, [role=dialog]"), vis).map(function (e) { return e.innerText.replace(/\s+/g, " "); }).join(" | ");
        var aktiv = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) ? "felt: " + (document.activeElement.id || document.activeElement.placeholder) : "";
        var valg = /Note|Tjekliste|Link|Skriv|Tilføj/i.test(over) || !!aktiv ? ["ok"] : [];
        if (!valg.length) fejl.push("plusset tilbyder intet at lægge ind");
        try { arkLuk(true); } catch (e) {} try { bsFlytLuk(); } catch (e) {} await V(300);
        /* læg noget ind: valget »Tekst« i plussets ark, skriv og gem — som Ida gør */
        plus[0].click(); await V(900);
        var tk = [].find.call(document.querySelectorAll("#bsFlytMenu *, .ark *"), function (e) { return vis(e) && e.children.length === 0 && e.textContent.trim() === "Tekst"; });
        if (!tk) fejl.push("valget »Tekst« findes ikke i plussets ark");
        else {
          (tk.closest("button,[role=button],[onclick]") || tk).click(); await V(900);
          var ta = document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName) && document.activeElement.closest("#mrRumSideHost") ? document.activeElement : [].find.call(document.querySelectorAll("#mrRumSideHost textarea, #mrRumSideHost input[id^=mrBT_]"), vis);
          if (!ta) fejl.push("intet felt at skrive i efter »Tekst«");
          else {
            ta.value = "Release-plan"; ta.dispatchEvent(new Event("input", { bubbles: true }));
            ta.dispatchEvent(new Event("change", { bubbles: true })); ta.blur();   /* rummets felter gemmer, når man går ud af dem */
            await V(1500); try { await mrRumSideTegn(); } catch (e) {} await V(600);
            if ((document.getElementById("mrRumSideHost") || {}).textContent.indexOf("Release-plan") < 0) fejl.push("teksten står ikke i mappen efter, den er gemt (MR_NOTER " + (MR_NOTER || []).filter(function (n) { return String(n.rum_id) === nyId; }).length + ")");
          }
        }
      }
      var m = (HC.mapper || [])[0]; if (!m || String(m.rum_id) !== nyId) fejl.push("mappen husker ikke sit rum (rum_id)");
      if (BS_PLAC["rum:" + nyId] !== "healthcoach") fejl.push("rummet er ikke placeret på Health Coach (står i Mine rum)");
    }
  } catch (e) { fejl.push("prøvefejl " + e.message); }
  console.log("SELE HCMAPPE " + (fejl.length ? "FEJL " + B + ": " + fejl.join(" · ") : "OK " + B + ": en ny mappe i Health Coach åbner sit rum med ét plus, og en note kan lægges ind"));
})();
