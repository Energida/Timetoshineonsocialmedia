/* CIRKLEN I »DET SKAL GØRES« MARKERER ET OPSLAG SOM LAVET (Ida 7/12: »når jeg klikker i cirklen for at sige jeg har gjort det... så kommer jeg ind på opsalget???« · 10/12: »jeg har tidligere sagt at når man klikker i cirklen her skal de fjernes men kommer stadig ind på briefen!!!«).
   Kundens Forside: et tryk på cirklen ved »Du skal optage: …« åbner IKKE briefen, gemmer en status efter »Brief i gang«, og opslaget forsvinder fra listen. Et tryk på selve rækken åbner stadig briefen. Basen stubbes; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var glUpd = window.ideUpdate, glBrief = window.openBriefSide, glF = HF_FILTER, glP = HF_PERSON, gemt = [], brief = [];
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = async function (id, patch) { gemt.push([String(id), patch && patch.status]); var x = IDEER.find(function (y) { return String(y.id) === String(id); }); if (x && patch) Object.assign(x, patch); return true; };
    window.openBriefSide = function (id) { brief.push(String(id)); };
    try { ideUpdate = window.ideUpdate; } catch (e) {} try { openBriefSide = window.openBriefSide; } catch (e) {}
    var idag = huIso(new Date());
    IDEER.push({ id: "proeve-cirkel-1", titel: "PRØVE cirkel", type: "Reel", status: "Planlagt", dato: idag, hvem: "" });
    IDEER.push({ id: "proeve-cirkel-2", titel: "PRØVE række", type: "Reel", status: "Planlagt", dato: idag, hvem: "" });
    HF_FILTER = "alle"; HF_PERSON = "*"; try { showTab(0); } catch (e) {} try { hjemUgeTegn(); } catch (e) {} await V(600);
    var find = function (t) { return [].filter.call(document.querySelectorAll(".hf-dsg .hf-rk"), function (r) { return ren(r.textContent).indexOf(t) > -1; })[0];   /* forsiden ligger skjult i testkopien; rækken trykkes alligevel */ };
    var rk = find("PRØVE cirkel"); n++;
    if (!rk) fejl.push("opslaget står ikke i »Det skal gøres« (hf-dsg " + document.querySelectorAll(".hf-dsg").length + ", synlige rækker " + [].filter.call(document.querySelectorAll(".hf-rk"), function (r) { return r.getBoundingClientRect().width > 0; }).length + ", alle rækker " + document.querySelectorAll(".hf-rk").length + ", hfOpgaver " + (function () { try { return ren(hfDsgHtml(innerWidth < 900).replace(/<[^>]+>/g, " ")).slice(0, 140); } catch (e) { return e.message; } })() + ")"); else {
      var c = rk.querySelector(".hf-cir"); n++;
      if (!c) fejl.push("ingen cirkel ved opslaget"); else {
        c.click(); await V(900);
        n++; if (brief.indexOf("proeve-cirkel-1") > -1) fejl.push("et tryk på cirklen åbnede briefen");
        n++; var g = gemt.find(function (x) { return x[0] === "proeve-cirkel-1"; }); if (!g || ["Planlagt", "Brief i gang", "Idé", ""].indexOf(String(g[1] || "")) > -1) fejl.push("et tryk på cirklen gemte ingen ny status (" + (g ? g[1] : "intet gemt") + ")");
        n++; if (find("PRØVE cirkel")) fejl.push("opslaget står stadig i »Det skal gøres« efter tryk på cirklen");
      }
    }
    var rk2 = find("PRØVE række"); n++;
    if (rk2) { rk2.querySelector(".hf-rt").click(); await V(300); if (brief.indexOf("proeve-cirkel-2") < 0) fejl.push("et tryk på selve rækken åbner ikke længere briefen"); }
    n++; if (document.documentElement.scrollWidth > innerWidth + 1) fejl.push("vandret rul");
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  finally {
    window.ideUpdate = glUpd; window.openBriefSide = glBrief; try { ideUpdate = glUpd; } catch (e) {} try { openBriefSide = glBrief; } catch (e) {}
    try { for (var i = IDEER.length - 1; i >= 0; i--) if (/^proeve-cirkel-/.test(String(IDEER[i].id))) IDEER.splice(i, 1); } catch (e) {} HF_FILTER = glF; HF_PERSON = glP; try { hjemUgeTegn(); } catch (e) {}
  }
  fejl.forEach(function (f) { console.log("SELE CIRKEL FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE CIRKEL FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE CIRKEL OK " + innerWidth + ": cirklen ved et opslag markerer det som lavet og åbner ikke briefen (" + n + " tjek)");
})();
