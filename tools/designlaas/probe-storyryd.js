/* STORYRYD (UX-tråden 23/12, Le Chefs ordre med Idas ord: »det her før og efter opslaget skal helt fjernes!!« · »billede skal også fjernes det uploader man jo direkte i placeholderen« · »Fjern det der Opslaget deles i instagram??« · »STORY 1« i versaler er imod låsen 11/12).
   Spærre: A ingen »Før opslaget«/»Efter opslaget« på storyen (heller ikke når den hører til et opslag og har efter=true), og værdien i storyen er urørt
   · B intet »Billede« i værktøjslinjen · C intet »Opslaget deles i Instagram« på billedet · D »Story 1« uden versaler og spatiering
   · F ingen versaler i storyens etiketter (»SPØRGSMÅL / SVAR 1«, byggetråden 23/12) · E tryk på et billede, der ligger på storyen, giver Byt billede og Slet; tryk på en baggrund, der ligger, giver Skift baggrund, Fjern baggrunden og Tilføj billede. Prøven skriver aldrig til databasen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var t = function (ok, besked) { n++; if (!ok) fejl.push(besked); return ok; };
  var gem0 = window.saveBrief, bid0, bs0, vaert;
  var tx = function (el) { return String((el && (el.innerText || el.textContent)) || "").replace(/\s+/g, " ").trim(); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (typeof sfTil !== "function") { console.log("SELE STORYRYD FEJL " + W + ": storyfunktionerne findes ikke"); return; }
    window.saveBrief = function () { return Promise.resolve(true); };
    var OP = "storyryd-proeve-opslag", ST = "storyryd-proeve-story";
    IDEER = (IDEER || []).filter(function (x) { return x && x.id !== OP && x.id !== ST; });
    IDEER.push({ id: OP, titel: "Prøveopslag", type: "Opslag", status: "Planlagt", brief: { tid: "18:00" } });
    IDEER.push({ id: ST, titel: "Prøveopslag", type: "Story", status: "Planlagt", brief: { format: "Story", forOpslag: OP } });
    bid0 = BRIEF_ID; bs0 = BRIEF_STATE; BRIEF_ID = ST; STORYFUNK_TAENDT = true;
    vaert = document.createElement("div"); vaert.id = "sfProeveVaert"; vaert.style.cssText = "position:fixed;inset:0;overflow:auto;background:#F4F7FA;z-index:99990;padding:16px;box-sizing:border-box";
    document.body.appendChild(vaert);
    var nulstil = function () { for (var k in SF_V) delete SF_V[k]; try { STB.valgt = {}; } catch (e) {} };
    var tegn = async function () { vaert.innerHTML = ssHtml(); await V(600); };
    var vk = function (id) { return vaert.querySelector('.sf-vaerk .sf-vk[data-vk="' + id + '"]'); };
    var ord = function () { return [].map.call(vaert.querySelectorAll(".sf-vaerk .sf-vk .sf-ord"), tx); };
    var chips = function () { return [].map.call(vaert.querySelectorAll(".sf-panel .ss-chip, .sf-panel button"), tx); };

    /* A–D: en story til et opslag, med efter=true gemt fra før */
    BRIEF_STATE = { format: "Story", forOpslag: OP, storyserie: [{ t: "Tekst", tOn: true, q: "Tre ting", s: ["", ""], m: "", efter: true }] }; nulstil(); await tegn();
    t(!!vaert.querySelector(".sf-vaerk"), "værktøjslinjen mangler");
    t(!vk("naar") && !/Før opslaget|Efter opslaget/.test(tx(vaert)), "A: »Før opslaget«/»Efter opslaget« står på storyen (" + ord().join(" · ") + ")");
    for (var j = 0; j < ord().length; j++) { var b = vaert.querySelectorAll(".sf-vaerk .sf-vk")[j]; if (b) { b.click(); await V(350); t(!/Før opslaget|Efter opslaget/.test(tx(vaert)), "A: »Før/Efter opslaget« kom frem under " + ord()[j]); b = vaert.querySelectorAll(".sf-vaerk .sf-vk")[j]; if (b) { b.click(); await V(250); } } }
    t(BRIEF_STATE.storyserie[0].efter === true, "A: storyens gemte værdi (efter) blev ændret");
    t(!vk("billede") && ord().indexOf("Billede") < 0, "B: »Billede« står i værktøjslinjen (" + ord().join(" · ") + ")");
    t(ord()[0] === "Tekst" && ord()[1] === "Meningsmåling", "B: linjen begynder ikke med Tekst · Meningsmåling (" + ord().join(" · ") + ")");
    t(!/Opslaget deles/i.test(tx(vaert.querySelector(".ss-pv"))) && !vaert.querySelector(".ss-pv .sf-pv-chip"), "C: »Opslaget deles i Instagram« står på billedet");
    t(!/Opslaget deles/i.test(tx(vaert)), "C: »Opslaget deles i Instagram« står på storyen");
    var et = vaert.querySelector(".ss-et span"), cs = et && getComputedStyle(et);
    t(!!et && tx(et) === "Story 1", "D: etiketten er ikke »Story 1« (" + tx(et) + ")");
    t(!!cs && cs.textTransform !== "uppercase" && (cs.letterSpacing === "normal" || parseFloat(cs.letterSpacing) === 0), "D: »Story 1« står i versaler eller med spatiering (" + (cs && cs.textTransform + " " + cs.letterSpacing) + ")");

    /* F: ingen versaler i storyens etiketter (Spørgsmål, Svar 1, Svar 2 under Meningsmåling …) */
    var mv = vk("maaling"); if (mv) { mv.click(); await V(500); }
    var seks = [].filter.call(vaert.querySelectorAll(".ss-sek"), function (x) { return x.getClientRects().length; });
    t(seks.length >= 3, "F: Meningsmålingens etiketter mangler (" + seks.length + ")");
    var vers = seks.filter(function (x) { var c = getComputedStyle(x); return c.textTransform === "uppercase" || !(c.letterSpacing === "normal" || parseFloat(c.letterSpacing) === 0); });
    t(!vers.length, "F: " + vers.length + " etiketter står i versaler eller med spatiering (fx " + (vers[0] && tx(vers[0])) + ")");

    /* E: tryk på billedet */
    var tryk = async function (fx, fy) {
      var c = vaert.querySelector('.ss-pv canvas.ss-cv[data-ss="0"]'); if (!c) return false; var r = c.getBoundingClientRect();
      var o = { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, button: 0 };
      c.dispatchEvent(new PointerEvent("pointerdown", o)); await V(60); c.dispatchEvent(new PointerEvent("pointerup", o)); await V(700); return true;
    };
    BRIEF_STATE = { format: "Story", forOpslag: OP, storyserie: [{ t: "Tekst", tOn: true, q: "Tre ting", s: ["", ""], m: "", bl: [{ id: "bproeve", sti: "proeve/x.png", x: 50, y: 72, w: 60, ar: 0.5 }] }] }; nulstil(); await tegn();
    t(await tryk(0.5, 0.72), "E: storyens lærred mangler");
    var c1 = chips(); t(c1.indexOf("Byt billede") > -1 && c1.some(function (x) { return /Slet/.test(x); }), "E: tryk på billedet giver ikke Byt billede og Slet (" + c1.join(" | ") + ")");
    BRIEF_STATE = { format: "Story", forOpslag: OP, storyserie: [{ t: "Tekst", tOn: true, q: "Tre ting", s: ["", ""], m: "", v: { sti: "proeve/bg.png", type: "image/png" } }] }; nulstil(); await tegn();
    await tryk(0.5, 0.9);
    var c2 = chips(); t(c2.indexOf("Skift baggrund") > -1 && c2.some(function (x) { return /Fjern baggrunden/.test(x); }) && c2.some(function (x) { return /Tilføj billede/.test(x); }), "E: tryk på baggrunden giver ikke Skift baggrund, Fjern baggrunden og Tilføj billede (" + c2.join(" | ") + ")");
    /* E2 (1:1 23/12): kun en skabelon, ingen baggrund og intet billede: et tryk giver Tilføj billede */
    BRIEF_STATE = { format: "Story", storyserie: [{ t: "", s: ["", ""], m: "", sk: { id: "proeve", f: "#EAF2FB" } }] }; nulstil(); await tegn();
    await tryk(0.5, 0.5);
    var c3 = chips(); t(c3.some(function (x) { return /Tilføj billede/.test(x); }), "E: på en story med kun en skabelon giver et tryk ikke Tilføj billede (" + c3.join(" | ") + ")");
    STB.fortryd[0] = [{ sk: null }]; SF_V[0] = "baggrund"; await tegn();
    t(chips().indexOf("Fortryd") > -1, "E: Fortryd kan ikke nås, når storyen ingen billeder har (" + chips().join(" | ") + ")"); STB.fortryd[0] = [];
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message)); }
  finally { try { window.saveBrief = gem0; if (vaert) vaert.remove(); BRIEF_ID = bid0; BRIEF_STATE = bs0; IDEER = (IDEER || []).filter(function (x) { return x && !/^storyryd-proeve/.test(x.id); }); } catch (e) {} }
  console.log("SELE STORYRYD " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek"));
})();
