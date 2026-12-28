/* TITELRET (Ida 22/12: »så kan jeg ikke rette titlen!«): åbner en brief med lang titel, trykker blyanten, skriver ny titel, Enter, og måler at titlen er gemt. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); };
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    showTab(8); await V(2000); var kode = (typeof currentKode !== "undefined" && currentKode) || "HINGES2026"; IDEER.push({ id: "titelretA", kode: kode, titel: "x", status: "Idé", dato: "2026-12-28", type: "Reel", saule: "2B" }); var it = IDEER[IDEER.length - 1]; if (!it) { var k0 = [].filter.call(document.querySelectorAll("#screen8 [onclick*='openBrief']"), syn)[0]; console.log("SELE TITELRET INFO kal=" + (k0 ? k0.getAttribute("onclick") : "-") + " IDEER=" + (IDEER || []).length); }
    if (!it) { console.log("SELE TITELRET FEJL " + W + ": ingen idé i prøvebasen"); return; }
    it.titel = "Julegaveide fra Acorns: Tag kunden med ind i butikken en sidste chance for at bestille inden nytår";
    it.status = "Idé"; it.saule = it.saule || null;
    openBrief(it.id); await V(3500);
    var log = []; log.push("somKunde=" + (typeof SOM_KUNDE !== "undefined" ? SOM_KUNDE : "-") + " banner=" + !!document.querySelector("[class*=somk], #somKundeBjaelke"));
    /* BRIEFMOBIL-NY tændt: titlen står på to linjer; ét tryk folder hele titlen ud og viser blyanten (body.bmn-titel-ud), og topkortet er båndet */
    var BMN9 = document.body.classList.contains("bmn-paa"); if (BMN9) { var tw9 = document.querySelector("#screen7 .mb-titel-ord"); if (tw9 && !document.body.classList.contains("bmn-titel-ud")) { tw9.click(); await V(800); } }
    var ord = [].filter.call(document.querySelectorAll("#screen7 .mb-titel-ord, #screen7 .bt-ord"), syn);
    log.push("titelord=" + ord.length + ":" + ord.map(function (o) { var q = o.getBoundingClientRect(); return o.className + "@" + Math.round(q.left) + "," + Math.round(q.top) + " " + Math.round(q.width) + "×" + Math.round(q.height) + " »" + (o.textContent || "").slice(0, 25) + "«"; }).join(" | "));
    var bly = [].filter.call(document.querySelectorAll("#screen7 .bt-blyant-navn, #screen7 [aria-label='Ret titlen'], #screen7 [title='Ret titlen']"), syn);
    log.push("blyanter=" + bly.length + ":" + bly.map(function (b) { var q = b.getBoundingClientRect(); var o = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return b.className + "@" + Math.round(q.left) + "," + Math.round(q.top) + (o === b || b.contains(o) ? " fri" : " DÆKKET af " + (o ? o.tagName + "." + o.className : "intet")); }).join(" | "));
    var mn = [].filter.call(document.querySelectorAll("#screen7 .mb-navn"), syn)[0]; if (mn) { var mq = mn.getBoundingClientRect(); log.push("mb-navn@" + Math.round(mq.left) + "→" + Math.round(mq.right) + " sw=" + mn.scrollWidth + " cw=" + mn.clientWidth + " ws=" + getComputedStyle(mn).whiteSpace + " ov=" + getComputedStyle(mn).overflow + " tr=" + getComputedStyle(mn).transform + " just=" + getComputedStyle(mn).justifyContent + " forælder=" + mn.parentElement.className + " ord=" + [].map.call(mn.children, function (c) { var cq = c.getBoundingClientRect(); return c.tagName + "." + c.className + "@" + Math.round(cq.left) + "→" + Math.round(cq.right); }).join(",")); }
    var kort = BMN9 ? document.querySelector("#screen7 .mb-baand") : document.getElementById("b3Kort"); if (kort) { var kq = kort.getBoundingClientRect(); log.push("b3Kort@" + Math.round(kq.left) + " " + Math.round(kq.width)); }
    tjek(bly.length >= 1, "ingen synlig blyant ved titlen");
    if (mn && kort) { var kq2 = kort.getBoundingClientRect(), mq2 = mn.getBoundingClientRect(); tjek(mq2.left >= kq2.left - 1 && mq2.right <= kq2.right + 1, "titlen går ud over topkortet"); tjek(mn.scrollLeft === 0, "titlen er rullet (begyndelsen skåret af, scrollLeft " + mn.scrollLeft + ")"); }
    if (mn && W < 900) { var to = mn.querySelector(".mb-titel-ord"), tv = (to || mn).textContent || ""; var tn = (function f(e) { for (var k = e.childNodes.length - 1; k >= 0; k--) { var c = e.childNodes[k]; if (c.nodeType === 3 && c.data.trim()) return c; if (c.nodeType === 1 && !c.matches("button")) { var r0 = f(c); if (r0) return r0; } } return null; })(to || mn);
      var sl = null; if (tn) { var rg = document.createRange(), ln = tn.data.replace(/\s+$/, "").length; rg.setStart(tn, ln - 1); rg.setEnd(tn, ln); sl = rg.getBoundingClientRect(); }
      var kq9 = kort ? kort.getBoundingClientRect() : null, ov9 = to ? getComputedStyle(to) : null;
      tjek(!!(sl && kq9 && sl.height > 0 && sl.bottom <= kq9.bottom && (!ov9 || ov9.webkitLineClamp === "none" || ov9.overflow === "visible")), "telefonen viser ikke hele titlen (sidste bogstav " + (sl ? Math.round(sl.bottom) : "-") + " · kortet til " + (kq9 ? Math.round(kq9.bottom) : "-") + ")"); }
    if (bly.length && kort) { var bq0 = bly[0].getBoundingClientRect(), kq3 = kort.getBoundingClientRect(); tjek(bq0.right <= kq3.right && bq0.left >= kq3.left && bq0.right <= innerWidth, "blyanten står uden for topkortet (" + Math.round(bq0.left) + " · kortet " + Math.round(kq3.left) + "→" + Math.round(kq3.right) + ")"); }
    if (bly.length) {
      var b = bly[0], q = b.getBoundingClientRect(), o = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      tjek(o === b || b.contains(o), "blyanten er dækket af " + (o ? o.tagName + "." + o.className : "intet"));
      if (o && o !== b && !b.contains(o)) { log.push("bruger-tryk rammer " + o.tagName + "." + o.className); } (o && (o === b || b.contains(o)) ? o : b).click(); await V(500);
      var ed = document.activeElement, ce = ed && (ed.isContentEditable || /INPUT|TEXTAREA/.test(ed.tagName));
      log.push("efter tryk: aktiv=" + (ed ? ed.tagName + "." + ed.className + (ed.id ? "#" + ed.id : "") : "-") + " skrivbar=" + ce);
      tjek(ce, "et tryk på blyanten gør ikke titlen skrivbar (aktiv: " + (ed ? ed.tagName + "." + ed.className : "-") + ")");
      if (ce) {
        if (ed.isContentEditable) { var r = document.createRange(); r.selectNodeContents(ed); var s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("insertText", false, "TITELRET ny titel"); }
        else { ed.value = "TITELRET ny titel"; ed.dispatchEvent(new Event("input", { bubbles: true })); }
        ed.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); try { ed.blur(); } catch (e) {} await V(1200);
        var it2 = (IDEER || []).find(function (x) { return String(x.id) === String(it.id); }) || {};
        log.push("titel efter=" + it2.titel);
        tjek(it2.titel === "TITELRET ny titel", "titlen blev ikke gemt (står som »" + String(it2.titel).slice(0, 40) + "«)");
        await V(800); var mn3 = [].filter.call(document.querySelectorAll("#screen7 .mb-navn"), syn)[0], b3 = mn3 && mn3.querySelector(".bt-blyant-navn");
        tjek(!!(mn3 && /TITELRET ny titel/.test(mn3.textContent)), "den nye titel står ikke i topkortet bagefter");
        tjek(!!(b3 && syn(b3)), "blyanten er væk efter rettelsen"); if (mn3) tjek(mn3.scrollLeft === 0, "titlen står rullet efter rettelsen (scrollLeft " + mn3.scrollLeft + ")");
      }
    }
    console.log("SELE TITELRET INFO " + W + ": " + log.join(" ; "));
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  fejl.forEach(function (f) { console.log("SELE TITELRET FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE TITELRET FEJLET " + fejl.length + " " + W : "SELE TITELRET OK " + W + ": " + n + " tjek — titlen rettes med blyanten og gemmes");
})();
