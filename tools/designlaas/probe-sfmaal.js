/* SFMAAL (Ida 22/12 ca. 23.40 via Le Chef, live 3937, REN FEJL): »meningsmålingen må ikke komme frem på billedet da det skal tilføjes manuelt efter! direkte på insta for at det virker«.
   Spærre: med Meningsmåling tændt står hverken kortet, spørgsmålet eller svarene på storybilledet (tændt og slukket STORYFUNK), og billedet, der hentes med Download, er pixel for pixel det samme med og uden måling.
   Spørgsmål og svar kan stadig skrives under værktøjet (kundens noter). Intet gemmes (saveBrief byttet ud), intet hentes (linkets klik fanget). */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var t = function (ok, besked) { n++; if (!ok) fejl.push(besked); return ok; };
  var gem0 = window.saveBrief, a0 = HTMLAnchorElement.prototype.click, tb0 = HTMLCanvasElement.prototype.toBlob, sf0 = (typeof STORYFUNK_TAENDT !== "undefined") ? STORYFUNK_TAENDT : true;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    if (typeof ssHtml !== "function" || typeof ssDownload !== "function") { console.log("SELE SFMAAL FEJL " + W + ": storyserien findes ikke i koden"); return; }
    window.saveBrief = function () { return Promise.resolve(true); };
    HTMLAnchorElement.prototype.click = function () {};
    var billeder = []; HTMLCanvasElement.prototype.toBlob = function (cb) { try { billeder.push(this.toDataURL("image/png")); } catch (x) { billeder.push("fejl"); } try { if (typeof cb === "function") setTimeout(function () { cb(null); }, 0); } catch (x) {} };   /* svarer tilbage som den rigtige toBlob (DOWNLOAD 23/12 venter på svaret); null = intet hentes i prøven */
    var OP = "sfmaal-proeve-opslag", ST = "sfmaal-proeve-story";
    IDEER = (IDEER || []).filter(function (x) { return x && x.id !== OP && x.id !== ST; });
    IDEER.push({ id: OP, titel: "Prøveopslag", type: "Opslag", status: "Planlagt", brief: { tid: "18:00" } });
    IDEER.push({ id: ST, titel: "Prøveopslag", type: "Story", status: "Planlagt", brief: { format: "Story", forOpslag: OP } });
    var bid0 = BRIEF_ID, bs0 = BRIEF_STATE; BRIEF_ID = ST;
    var vaert = document.createElement("div"); vaert.id = "sfMaalVaert"; vaert.style.cssText = "position:fixed;inset:0;overflow:auto;background:#F4F7FA;z-index:99990;padding:16px;box-sizing:border-box"; document.body.appendChild(vaert);
    var Q = "Hvad vil du helst se?", S = ["Min kalender", "Mine faste rutiner"];
    var el = function (maal) { return { t: maal ? "Afstemning" : "Tekst", tOn: true, pOn: !!maal, q: "Hvordan planlægger du din uge?", pq: Q, s: S.slice(), m: "", py: 64 }; };
    var tegn = async function (maal) { BRIEF_STATE = { format: "Story", forOpslag: OP, storyserie: [el(maal)] }; try { for (var k in SF_V) delete SF_V[k]; if (maal) SF_V[0] = "maaling"; } catch (x) {} vaert.innerHTML = ssHtml(); try { ssTegnAlle(); } catch (x) {} await V(700); };
    var hent = async function () { billeder = []; try { await ssDownload(0); } catch (x) {} await V(500); return billeder[billeder.length - 1] || ""; };

    for (var tilstand = 0; tilstand < 2; tilstand++) {
      var navn = tilstand ? "slukket" : "tændt"; STORYFUNK_TAENDT = !tilstand;
      await tegn(true);
      var pv = vaert.querySelector(".ss-pv");
      if (t(!!pv, navn + ": storybilledet findes ikke")) {
        t(!pv.querySelector(".ss-pollv"), navn + ": målingskortet står på storybilledet");
        var txt = String(pv.innerText || pv.textContent || "");
        t(txt.indexOf(Q) < 0 && txt.indexOf(S[0]) < 0 && txt.indexOf(S[1]) < 0, navn + ": målingens spørgsmål eller svar står på storybilledet");
      }
      if (!tilstand) t(!!vaert.querySelector("#bf_ss_0_q"), navn + ": spørgsmålet kan ikke skrives under værktøjet Meningsmåling");
      var med = await hent(); await tegn(false); var uden = await hent();
      t(med.length > 1000 && uden.length > 1000, navn + ": Download lavede intet billede (" + med.length + "/" + uden.length + ")");
      t(med === uden, navn + ": billedet fra Download er ikke det samme med og uden måling");
    }

    vaert.remove(); BRIEF_ID = bid0; BRIEF_STATE = bs0; IDEER = IDEER.filter(function (x) { return x.id !== OP && x.id !== ST; });
    console.log("SELE SFMAAL " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek"));
  } catch (e) { console.log("SELE SFMAAL FEJL " + W + ": prøven fejlede: " + (e && e.message)); }
  finally { window.saveBrief = gem0; HTMLAnchorElement.prototype.click = a0; HTMLCanvasElement.prototype.toBlob = tb0; try { STORYFUNK_TAENDT = sf0; } catch (x) {} }
})();
