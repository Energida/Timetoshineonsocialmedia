/* 10/12 · INGEN OPGAVEFLISE UNDER LEKTIONEN — OPGAVEN ÅBNES FRA MENUEN (Ida 9/12: »når man er færdig med en lektion og når til en opgave, så skal markeringen i menuen flytte med - så der skal ikke være en opgaveflise her under en lektion . der skal kunden bare klikke på opgaven i menuen og få den frem der!« · 10/12: »opgaver står fortsat under lektionen???«).
   Som kunde på 390 og 1440, en lektion med opgave i tre tilstande (gennemført · udsat · ikke taget): ingen #lekOpgFlise, ingen »Se dine svar« og ingen »Opgave«-overskrift under videoen.
   Et tryk på opgaven i menuen åbner den i videoens flise, og den eneste markerede række i menuen er opgaven (ikke lektionen). Køres af koer.sh. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, fejl = [], n = 0, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var glV = null, glM = null, glAlt = null, glGjort = Object.assign({}, KURSUS_GJORT || {}), glUds = Object.assign({}, KURSUS_UDSAT || {}), glSet = Object.assign({}, KURSUS_SET || {}), glOev = LEK_OEV;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    glAlt = window.ygtAltAabent; window.ygtAltAabent = function () { return true; };   /* som probe-opgnr: hele forløbet åbent, så menuens opgave kan trykkes */
    var m = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { try { return lksHarOev(y) && !mgErGentagelig(y.id); } catch (e) { return false; } }); });   /* som probe-opgnr */
    glV = m.lektioner.map(function (y) { return y.video; }); glM = m; m.lektioner.forEach(function (y) { y.video = y.video || "x"; });
    var l = m.lektioner.find(function (y) { try { return lksHarOev(y) && !mgErGentagelig(y.id); } catch (e) { return false; } });
    if (!l) throw new Error("fandt ingen lektion med opgave");
    KURSUS_SET[l.id] = true;
    var under = function (navn) {
      var m = document.getElementById("lekMain"); n++; if (!m) { fejl.push(navn + ": lektionen blev ikke tegnet"); return; }
      n++; if (document.getElementById("lekOpgFlise")) fejl.push(navn + ": opgaveflisen (#lekOpgFlise) står under lektionen");
      n++; if ([].some.call(m.querySelectorAll("button, [role=button]"), function (b) { return /Se dine svar|Tag opgaven|Fortsæt/.test(ren(b.textContent)) && b.getBoundingClientRect().width > 0 && !b.closest("#lekOvFlise, .lks-fl, .lks-fort, .lks-modul, [class*=lks-]") && !/lks-/.test(b.className); })) fejl.push(navn + ": en opgaveknap (»Se dine svar« / »Tag opgaven« / »Fortsæt«) står under lektionen");
      n++; if (m.querySelector(".lku-sek")) fejl.push(navn + ": overskriften »" + ren(m.querySelector(".lku-sek").textContent) + "« står under lektionen");
    };
    KURSUS_GJORT[l.id] = true; delete KURSUS_UDSAT[l.id]; LEK_OEV = null; visLektion(l.id); await V(1200); under("gennemført");
    delete KURSUS_GJORT[l.id]; KURSUS_UDSAT[l.id] = true; LEK_OEV = null; visLektion(l.id); await V(1200); under("udsat");
    delete KURSUS_UDSAT[l.id]; LEK_OEV = null; visLektion(l.id); await V(1200); under("ikke taget");
    /* menuen åbner opgaven, og markeringen flytter til opgaven */
    KURSUS_GJORT[l.id] = true; LEK_OEV = null; visLektion(l.id); await V(1200);
    var r = document.querySelector('.lks-opg[data-opg-id="' + String(l.id) + '"]');
    if (!r || !r.getClientRects().length) { try { lekTilForloebet(); } catch (e) {} await V(1400); try { if (!lksOevAaben(l.id, false)) lksOevFold(l.id, false); } catch (e) {} await V(600); r = [].find.call(document.querySelectorAll('.lks-opg[data-opg-id="' + String(l.id) + '"]'), function (e) { return e.getClientRects().length; }) || null; }   /* telefonen: menuen er forløbet */
    n++;
    if (!r) fejl.push("opgaven står ikke i menuen"); else {
      r.click(); await V(1400);
      /* 14/12 (3670): menuen kan åbne opgavens forside D (.lk-opg-forside med »Opgave N« og navnet) i stedet for #lekOvFlise direkte. Forsiden tæller som åbnet i videoens flise,
         men prøven bliver ikke mildere: forsidens »Videre« trykkes, og bagefter SKAL #lekOvFlise stå der. */
      var synl = function (e) { return !!e && e.getBoundingClientRect().height >= 20; };
      var fs = [].find.call(document.querySelectorAll(".lk-opg-forside"), synl) || null, ov = document.getElementById("lekOvFlise");
      n++; if (!synl(ov) && !fs) fejl.push("et tryk på opgaven i menuen åbnede den ikke i videoens flise");
      if (fs && !synl(ov)) {
        var fsNr = fs.querySelector(".lof-nr"), fsNavn = fs.querySelector(".lof-navn");
        n++; if (!fsNr || !/^Opgave \d+$/.test(ren(fsNr.textContent)) || !fsNavn || !ren(fsNavn.textContent)) fejl.push("opgavens forside mangler »Opgave N« eller navnet (" + (fsNr ? ren(fsNr.textContent) : "intet nummer") + " · " + (fsNavn ? ren(fsNavn.textContent).slice(0, 30) : "intet navn") + ")");
        var vid = [].find.call(fs.parentNode.querySelectorAll("button"), function (b) { return ren(b.textContent) === "Videre" && b.getBoundingClientRect().width > 0; }) || [].find.call(document.querySelectorAll("button.lk-pil.roed"), function (b) { return ren(b.textContent) === "Videre" && b.getBoundingClientRect().width > 0; });
        n++; if (!vid) fejl.push("opgavens forside har ingen synlig »Videre«"); else { vid.click(); await V(1400); n++; if (!synl(document.getElementById("lekOvFlise"))) fejl.push("»Videre« på opgavens forside åbnede ikke opgaven i videoens flise (#lekOvFlise)"); }
      }
      /* MARKERINGEN ER DEN RØDE RING I CIRKLEN (Idas valg »Forslag 3« 17/12, låsen AKTIVFLISE — afløser den røde ramme fra 9/12) */
      var roed = function (e) { var t = e.querySelector(".lks-tom"), ln = e.querySelector(".lks-ln"); if (t) { var c = getComputedStyle(t); return /252,\s*36,\s*4/.test(c.borderTopColor) && parseFloat(c.borderTopWidth) >= 1.5; } /* besvaret: afkrydset cirkel — markeret med mørk tekst #1A1A1A, de andre står i grå */ return !!(e.querySelector(".lks-fb") && ln && getComputedStyle(ln).color.replace(/\s/g, "") === "rgb(26,26,26)" && (e.classList.contains("opg-nu") || e.classList.contains("lek-her"))); };
      var mark = [].filter.call(document.querySelectorAll(".lks-fl.lks-lek"), function (e) { return roed(e) || e.classList.contains("opg-nu") || e.classList.contains("lek-her"); });
      n++; var opgM = mark.filter(function (e) { return e.classList.contains("lks-opg") && e.getAttribute("data-opg-id") === String(l.id); });
      if (!opgM.length) fejl.push("menuen markerer ikke opgaven, når den er åben");
      n++; if (opgM.length && !roed(opgM[0])) fejl.push("den åbne opgave i menuen har ikke den røde ring i cirklen, som lektionen har (Forslag 3 17/12) [" + opgM[0].className + " · " + (function () { var t = opgM[0].querySelector(".lks-tom"); return t ? t.className + " " + getComputedStyle(t).borderTopColor + " " + getComputedStyle(t).borderTopWidth : "ingen cirkel: " + opgM[0].innerHTML.slice(0, 120); })() + "]");
      n++; var lekM = mark.filter(function (e) { return !e.classList.contains("lks-opg"); });
      if (lekM.length) fejl.push("menuen markerer stadig lektionen, mens opgaven er åben (" + lekM.map(function (e) { return ren(e.textContent).slice(0, 30) + " [" + e.className + "]"; }).join(" | ") + ")");
    }
    n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { if (glAlt) window.ygtAltAabent = glAlt; if (glM) glM.lektioner.forEach(function (y, i) { y.video = glV[i]; }); } catch (e) {}
  try { Object.keys(KURSUS_GJORT).forEach(function (k) { delete KURSUS_GJORT[k]; }); Object.assign(KURSUS_GJORT, glGjort); Object.keys(KURSUS_UDSAT).forEach(function (k) { delete KURSUS_UDSAT[k]; }); Object.assign(KURSUS_UDSAT, glUds); Object.keys(KURSUS_SET).forEach(function (k) { delete KURSUS_SET[k]; }); Object.assign(KURSUS_SET, glSet); LEK_OEV = glOev; } catch (e) {}
  fejl.forEach(function (f) { console.log("SELE OPGMENU FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE OPGMENU FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE OPGMENU OK " + innerWidth + ": ingen opgaveflise under lektionen i tre tilstande, menuen åbner opgaven og markerer kun den (" + n + " tjek)");
})();
