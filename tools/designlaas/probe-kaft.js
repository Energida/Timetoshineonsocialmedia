/* KAFT · KOMMENDE AFTALER PÅ KUNDENS FORSIDE (Ida 22/12, ordret: »kommende aftaler fremgår ikke på kundens forside nu!!! Det er en kæmpe fejl! Det skal stå over det skal gøres«; Ida: »kommende aftaler skal stå øverst i højre hjørne«).
   Halvfærdig 22/12 (faldt på 3919 hos HINGES og ACORNS; rettelsen var rød: et tryk åbnede ikke aftalen). Nu bag kontakten HJOVK (hjovkTil) i hfKafHtml.
   Måler: computer = »Kommende aftaler« øverst i højre spalte over »Det skal gøres«; telefon = I dag · Kommende opslag · Kommende aftaler · Det skal gøres (Ida 23/12);
   hver aftale i egen flise med 1 px #DEDEDE og skygge; mødet hedder »Ugens contentmøde« (Idas rettelse 23/12, UGENSCM, vinder over 31/10; basen gemmer »Ugentlig contentplanlægning«);
   et tryk på en aftale åbner »Ret aftalen« med aftalens titel, og et tryk på mødet åbner mødesiden — appens egne funktioner, intet erstattet. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, W = innerWidth, info = [];
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var syn = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none"); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  try {
    await V(3000); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    try { HJOVK_TAENDT = true; } catch (e) {} try { localStorage.setItem("hjovk", "1"); } catch (e) {}
    var iso = function (k) { var d = new Date(); d.setDate(d.getDate() + k); return huIso(d); };
    var kode = (typeof currentKode !== "undefined" && currentKode) || "";
    var aft = [{ id: "kaft1", kode: kode, titel: "KAFT Personalebriefing i butikken", dato: iso(1), tid: "10:00:00", tid_slut: "11:00:00" }, { id: "kaftm", kode: kode, titel: "Ugentlig contentplanlægning", dato: iso(3), tid: "10:00:00", tid_slut: "11:00:00" }, { id: "kaft2", kode: kode, titel: "KAFT Fotodag med nyhederne", dato: iso(5), tid: "13:00:00" }];
    ["__kundeAftaler", "__kundeAftalerAlle"].forEach(function (k) { try { Object.defineProperty(window, k, { configurable: true, get: function () { return aft; }, set: function () {} }); } catch (e) { window[k] = aft; } });
    var tegn = async function () { try { showTab(3); } catch (e) {} await V(800); try { hjemUgeTegn(); } catch (e) {} await V(1500); };
    await tegn();
    var rod = [].filter.call(document.querySelectorAll("#screen3 .hf"), syn)[0];
    tjek(!!rod && rod.classList.contains("hf-ovkp"), "forsiden er ikke tegnet med kontakten HJOVK");
    var hs = rod ? [].filter.call(rod.querySelectorAll(".hf-dh"), syn) : [], navn = hs.map(function (h) { return ren(h.textContent); });
    info.push("overskrifter=" + navn.join("|"));
    var kh = hs[navn.indexOf("Kommende aftaler")], dh = hs[navn.indexOf("Det skal gøres")];
    tjek(!!kh, "»Kommende aftaler« står ikke på forsiden");
    if (kh && dh) { var kq = kh.getBoundingClientRect(), dq = dh.getBoundingClientRect();
      if (W >= 1100) { var hh = kh.closest(".hf-h"); tjek(!!hh && Math.abs(kq.left - dq.left) < 1 && kq.top < dq.top && hh.querySelector(".hf-blok") === kh.closest(".hf-blok"), "»Kommende aftaler« står ikke øverst i højre spalte over »Det skal gøres«"); }
      else { var r = ["I dag", "Kommende opslag", "Kommende aftaler", "Det skal gøres"].map(function (t) { var h = hs[navn.indexOf(t)]; return h ? h.getBoundingClientRect().top : -1; });
        tjek(r.every(function (y, i) { return y > -1 && (i === 0 || y > r[i - 1]); }), "rækkefølgen på telefonen er ikke I dag · Kommende opslag · Kommende aftaler · Det skal gøres (" + navn.join(" · ") + ")"); } }
    if (kh) {
      var blok = kh.closest(".hf-blok"), rk = [].filter.call(blok.querySelectorAll(".hf-rk"), syn), t = ren(blok.textContent);
      tjek(rk.length === 3, "der står " + rk.length + " aftaler (ventede 3)");
      tjek(/KAFT Personalebriefing/.test(t) && /KAFT Fotodag/.test(t), "aftalerne står ikke i »Kommende aftaler«");
      tjek(/Ugens contentmøde/.test(t) && !/Ugentlig contentplanlægning|Det ugentlige contentmøde/.test(t), "mødet hedder ikke »Ugens contentmøde« (" + t.slice(0, 160) + ")");
      rk.forEach(function (r) { var c = getComputedStyle(r); tjek(["Top", "Right", "Bottom", "Left"].every(function (k) { return c["border" + k + "Width"] === "1px" && c["border" + k + "Color"].replace(/\s/g, "") === "rgb(222,222,222)"; }) && c.boxShadow !== "none" && c.backgroundColor === "rgb(255, 255, 255)", "aftalen »" + ren((r.querySelector("b") || {}).textContent) + "« står ikke i egen hvid flise med 1 px #DEDEDE og skygge"); });
      /* et tryk åbner aftalen: appens eget »Ret aftalen«-ark med aftalens titel */
      var a1 = rk.filter(function (r) { return /KAFT Personalebriefing/.test(r.textContent); })[0];
      tjek(!!a1, "aftalen kan ikke findes i rækkerne");
      if (a1) { a1.click(); await V(900);
        var arkT = [].filter.call(document.querySelectorAll("body *"), function (e) { return syn(e) && e.children.length === 0 && ren(e.textContent) === "Ret aftalen"; })[0];
        var felt = [].filter.call(document.querySelectorAll("textarea, input[type=text], input:not([type])"), function (e) { return syn(e) && /KAFT Personalebriefing/.test(e.value || ""); })[0];
        tjek(!!arkT && !!felt, "et tryk på aftalen åbner den ikke (arket »Ret aftalen« med titlen: " + (!!arkT) + "/" + (!!felt) + ")");
        try { arkLuk(); } catch (e) {} try { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); } catch (e) {} await V(500); }
      /* et tryk på mødet åbner mødesiden */
      await tegn(); rod = [].filter.call(document.querySelectorAll("#screen3 .hf"), syn)[0];
      var m1 = rod ? [].filter.call(rod.querySelectorAll(".hf-kaf .hf-rk"), function (r) { return syn(r) && /Ugens contentmøde/.test(r.textContent); })[0] : null;
      tjek(!!m1, "mødet kan ikke findes i rækkerne");
      if (m1) { m1.click(); await V(1200); var rum = document.getElementById("moedeSideRum"); tjek(!!rum && syn(rum), "et tryk på mødet åbner ikke mødesiden"); }
    }
    /* Kalenderen på telefonen: samme navn (Le Chef 24/12: »Ugens contentmøde« overalt) — kun når mødet ligger i denne uge */
    if (W < 1100) { var md = new Date(); md.setDate(md.getDate() - ((md.getDay() + 6) % 7)); var son = new Date(md); son.setDate(md.getDate() + 6);
      if (iso(3) <= huIso(son)) { try { showTab(8); } catch (e) {} await V(900); try { hjemUgeTegn(); } catch (e) {} await V(1200);
        var kn = [].filter.call(document.querySelectorAll(".hf.kn"), syn)[0], kt = kn ? ren(kn.innerText) : "";
        tjek(!!kn && /Ugens contentmøde/.test(kt) && !/Det ugentlige contentmøde|Ugentlig contentplanlægning/.test(kt), "mødet hedder ikke »Ugens contentmøde« i Kalenderen på telefonen (" + (kn ? (kt.match(/[^·]{0,30}contentm[^·]{0,20}|[^·]{0,20}contentplanl[^·]{0,20}/g) || ["intet møde"]).join(" | ") : "Kalenderen er ikke tegnet") + ")");
        info.push("kalender-tjekket"); try { showTab(3); } catch (e) {} } }
    console.log("SELE KAFT INFO " + W + ": " + info.join(" ; "));
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  fejl.forEach(function (f) { console.log("SELE KAFT FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE KAFT FEJLET " + fejl.length + " " + W : "SELE KAFT OK " + W + ": " + n + " tjek — Kommende aftaler øverst i højre spalte (telefon: efter Kommende opslag), egen flise, rigtigt navn, et tryk åbner aftalen og mødet");
})();
