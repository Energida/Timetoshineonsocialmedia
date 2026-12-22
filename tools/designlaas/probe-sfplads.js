/* SFPLADS (Ida 22/12 ca. 23.35 via Le Chef, live 3937: »man skal kunne klikke på placeholderen af billedet og klikke opload så når man klikker at man vælger billedet eller video«). REN FEJL.
   Spærre: et tryk på den tomme pladsholder (den stiplede ramme med »Baggrund«) åbner filvælgeren med det samme — også når storyen ingen tekst har (her faldt 3937: trykket blev slugt).
   Filvælgeren er den samme som værktøjet Baggrund bruger (bf_ss_<i>_fil, image/* og video/*, ssVideoVaelg). Et stryg, et afbrudt tryk og en story med fil åbner den ikke.
   Prøven skriver aldrig til databasen: saveBrief er byttet ud, og filvælgerens klik fanges, så der aldrig åbnes en rigtig dialog. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var t = function (ok, besked) { n++; if (!ok) fejl.push(besked); return ok; };
  var gem0 = window.saveBrief, klik0 = HTMLInputElement.prototype.click, klik = [];
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (typeof ssHtml !== "function" || typeof ssTxNed !== "function") { console.log("SELE SFPLADS FEJL " + W + ": storyserien findes ikke i koden"); return; }
    window.saveBrief = function () { return Promise.resolve(true); };
    HTMLInputElement.prototype.click = function () { if (this.type === "file") { klik.push(this.id); return; } return klik0.apply(this, arguments); };
    var OP = "sfplads-proeve-opslag", ST = "sfplads-proeve-story";
    IDEER = (IDEER || []).filter(function (x) { return x && x.id !== OP && x.id !== ST; });
    IDEER.push({ id: OP, titel: "Prøveopslag", type: "Opslag", status: "Planlagt", brief: { tid: "18:00" } });
    IDEER.push({ id: ST, titel: "Prøveopslag", type: "Story", status: "Planlagt", brief: { format: "Story", forOpslag: OP } });
    var bid0 = BRIEF_ID, bs0 = BRIEF_STATE; BRIEF_ID = ST;
    var vaert = document.createElement("div"); vaert.id = "sfPladsVaert"; vaert.style.cssText = "position:fixed;inset:0;overflow:auto;background:#F4F7FA;z-index:99990;padding:16px;box-sizing:border-box"; document.body.appendChild(vaert);
    var tegn = async function (el) { BRIEF_STATE = { format: "Story", forOpslag: OP, storyserie: [el] }; vaert.innerHTML = ssHtml(); try { ssTegnAlle(); } catch (x) {} await V(600); };
    var pv = function () { return vaert.querySelector(".ss-pv"); };
    /* et rigtigt tryk: det øverste element midt på pladsholderen får pointerdown og pointerup — som fingeren eller musen */
    var tryk = async function (navn, dx, dy, annuller) {
      var p = pv(); if (!t(!!p, navn + ": pladsholderen findes ikke")) return false;
      p.scrollIntoView({ block: "center", inline: "center" }); await V(150);
      var r = p.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.62;
      var mal = document.elementFromPoint(x, y); if (!t(!!mal && p.contains(mal), navn + ": noget ligger over pladsholderen (" + (mal && (mal.className || mal.tagName)) + ")")) return false;
      var o = { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, buttons: 1 };
      mal.dispatchEvent(new PointerEvent("pointerdown", Object.assign({ clientX: x, clientY: y }, o)));
      if (dx || dy) mal.dispatchEvent(new PointerEvent("pointermove", Object.assign({ clientX: x + dx, clientY: y + dy }, o)));
      mal.dispatchEvent(new PointerEvent(annuller ? "pointercancel" : "pointerup", Object.assign({ clientX: x + (dx || 0), clientY: y + (dy || 0) }, o, { buttons: 0 })));
      mal.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: x, clientY: y }));
      await V(200); return true;
    };
    var tom = function () { return { t: "", tOn: false, q: "", s: ["", ""], m: "" }; };

    /* 1 · uden tekst (som Idas skærmbillede): et tryk åbner filvælgeren — det var her, 3937 slugte trykket */
    await tegn(tom());
    var p1 = pv(); t(!!p1 && p1.classList.contains("tom"), "1: pladsholderen står ikke som tom (stiplet) uden fil");
    t(/Baggrund|Upload/.test(String(p1 && p1.textContent)), "1: ordet »Baggrund« står ikke i pladsholderen");
    var inp = document.getElementById("bf_ss_0_fil");
    t(!!inp && inp.type === "file", "1: filvælgeren bf_ss_0_fil findes ikke ved pladsholderen");
    t(!!inp && /image\/\*/.test(inp.accept) && /video\/\*/.test(inp.accept), "1: filvælgeren tager ikke både billede og video (" + (inp && inp.accept) + ")");
    t(!!inp && /ssVideoVaelg\(0/.test(inp.getAttribute("onchange") || ""), "1: det valgte lægges ikke ind som baggrund (onchange er ikke ssVideoVaelg)");
    klik = []; await tryk("1");
    t(klik.length === 1 && klik[0] === "bf_ss_0_fil", "1: et tryk på pladsholderen uden tekst åbnede ikke filvælgeren (" + JSON.stringify(klik) + ")");
    /* samme vælger som værktøjet Baggrund */
    if (typeof sfBaggrundVaelg === "function") { klik = []; sfBaggrundVaelg(0); t(klik[0] === "bf_ss_0_fil", "1: værktøjet Baggrund og pladsholderen bruger ikke samme filvælger"); }

    /* 2 · med tekst, trykket rammer ved siden af teksten: filvælgeren åbner også */
    var medTx = tom(); medTx.t = "Tekst"; medTx.tOn = true; medTx.q = "Tre ting";
    await tegn(medTx); klik = []; await tryk("2");
    t(klik.length === 1, "2: et tryk uden for teksten på en tom story åbnede ikke filvælgeren (" + JSON.stringify(klik) + ")");

    /* 3 · et stryg (karrusellen) og et afbrudt tryk åbner den ikke */
    await tegn(tom()); klik = []; await tryk("3a", 60, 0);
    t(klik.length === 0, "3: et stryg på 60 px åbnede filvælgeren");
    await tegn(tom()); klik = []; await tryk("3b", 0, 0, true);
    t(klik.length === 0, "3: et afbrudt tryk (pointercancel) åbnede filvælgeren");

    /* 4 · storyen har allerede en baggrund: trykket åbner ikke vælgeren (skift sker via værktøjet) */
    var medFil = tom(); medFil.v = { sti: "sfplads/proeve.png", navn: "proeve.png", type: "image/png", bytes: 10 };
    await tegn(medFil); klik = []; await tryk("4");
    t(klik.length === 0, "4: et tryk på en story med baggrund åbnede filvælgeren");

    vaert.remove(); BRIEF_ID = bid0; BRIEF_STATE = bs0; IDEER = IDEER.filter(function (x) { return x.id !== OP && x.id !== ST; });
    console.log("SELE SFPLADS " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek"));
  } catch (e) { console.log("SELE SFPLADS FEJL " + W + ": prøven fejlede: " + (e && e.message)); }
  finally { window.saveBrief = gem0; HTMLInputElement.prototype.click = klik0; }
})();
