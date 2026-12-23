/* STORYKNIB (REN FEJL 23/12; Ida ordret via byggetråden: »når jeg prøver at knibe teksten sammen går det helt galt«). To fingre (touch) på storyens tekst:
   at knibe sammen gør teksten mindre, at sprede gør den større; teksten bliver stående, hvor den står; filvælgeren åbnes ikke; intet værktøj skifter; bagefter kan teksten flyttes med én finger som før. Prøven skriver aldrig til databasen. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var t = function (ok, besked) { n++; if (!ok) fejl.push(besked); return ok; };
  var gem0 = window.saveBrief, bid0, bs0, vaert, klik0 = HTMLInputElement.prototype.click, filKlik = 0;
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.saveBrief = function () { return Promise.resolve(true); };
    HTMLInputElement.prototype.click = function () { if (this.type === "file") { filKlik++; return; } return klik0.apply(this, arguments); };
    var ST = "storyknib-proeve-story"; IDEER = (IDEER || []).filter(function (x) { return x && x.id !== ST; });
    IDEER.push({ id: ST, titel: "Prøvestory", type: "Story", status: "Planlagt", brief: { format: "Story" } });
    bid0 = BRIEF_ID; bs0 = BRIEF_STATE; BRIEF_ID = ST; STORYFUNK_TAENDT = true;
    vaert = document.createElement("div"); vaert.id = "sfProeveVaert"; vaert.style.cssText = "position:fixed;inset:0;overflow:auto;background:#F4F7FA;z-index:99990;padding:16px;box-sizing:border-box";
    document.body.appendChild(vaert);
    for (var k in SF_V) delete SF_V[k];
    BRIEF_STATE = { format: "Story", storyserie: [{ t: "Tekst", tOn: true, q: "Kom forbi i morgen kl. 10, så viser vi de nye uldtrøjer", s: ["", ""], m: "" }] };
    vaert.innerHTML = ssHtml(); await V(700);
    var vkT = vaert.querySelector('.sf-vk[data-vk="tekst"]'); if (vkT) { vkT.click(); await V(700); }
    var c = vaert.querySelector('canvas.ss-cv[data-ss="0"]'); t(!!c, "lærredet mangler"); if (!c) throw new Error("intet lærred");
    var lag = function () { var l = ssTx(BRIEF_STATE.storyserie[0]).lag[0]; return { x: l.x, y: l.y, z: l.z }; };   /* tallene kopieres: laget selv flyttes under prøven */
    var r = function () { return (vaert.querySelector('canvas.ss-cv[data-ss="0"]') || c).getBoundingClientRect(); };   /* lærredet tegnes nyt undervejs */
    var pkt = function (fx, fy) { var b = r(); return { x: b.left + b.width * fx, y: b.top + b.height * fy }; };
    var ev = function (type, id, p) { var cc = vaert.querySelector('canvas.ss-cv[data-ss="0"]') || c; cc.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: "touch", isPrimary: id === 11, clientX: p.x, clientY: p.y, button: 0, buttons: type === "pointerup" ? 0 : 1 })); };
    var l0 = lag(), x0 = l0.x, y0 = l0.y, z0 = l0.z, v0 = SF_V[0] || "";
    var midt = pkt(x0 / 100, y0 / 100);
    /* knib sammen: to fingre på teksten, 120 px fra hinanden → 50 px */
    var a = { x: midt.x - 60, y: midt.y }, b = { x: midt.x + 60, y: midt.y + 4 };
    ev("pointerdown", 11, a); await V(30); ev("pointermove", 11, { x: a.x - 3, y: a.y + 2 }); await V(30); ev("pointerdown", 12, b); await V(30);   /* som en rigtig hånd: den første finger når at flytte sig lidt, før den anden lander */
    for (var s = 1; s <= 6; s++) { var d = 60 - s * 6; ev("pointermove", 11, { x: midt.x - d, y: midt.y }); ev("pointermove", 12, { x: midt.x + d, y: midt.y + 4 }); await V(30); }
    ev("pointerup", 12, { x: midt.x + 24, y: midt.y + 4 }); await V(30); ev("pointermove", 11, { x: midt.x - 30, y: midt.y + 40 }); await V(30); ev("pointerup", 11, { x: midt.x - 30, y: midt.y + 40 }); await V(600);
    var l1 = lag();
    t(l1.z < z0 * 0.75, "knib sammen gjorde ikke teksten mindre (størrelse " + z0.toFixed(3) + " → " + l1.z.toFixed(3) + ")");
    t(Math.abs(l1.x - x0) <= 2 && Math.abs(l1.y - y0) <= 2, "teksten sprang under knibet (" + x0.toFixed(1) + "," + y0.toFixed(1) + " → " + l1.x.toFixed(1) + "," + l1.y.toFixed(1) + ")");
    t(filKlik === 0, "knibet åbnede filvælgeren (" + filKlik + " gange)");
    t((SF_V[0] || "") === v0, "knibet skiftede værktøj (" + v0 + " → " + SF_V[0] + ")");
    /* spred: teksten bliver større igen */
    var z1 = l1.z; midt = pkt(l1.x / 100, l1.y / 100);
    ev("pointerdown", 11, { x: midt.x - 20, y: midt.y }); await V(30); ev("pointerdown", 12, { x: midt.x + 20, y: midt.y }); await V(30);
    for (s = 1; s <= 6; s++) { ev("pointermove", 11, { x: midt.x - 20 - s * 10, y: midt.y }); ev("pointermove", 12, { x: midt.x + 20 + s * 10, y: midt.y }); await V(30); }
    ev("pointerup", 11, { x: midt.x - 80, y: midt.y }); ev("pointerup", 12, { x: midt.x + 80, y: midt.y }); await V(600);
    var l2 = lag(); t(l2.z > z1 * 1.3, "spred gjorde ikke teksten større (" + z1.toFixed(3) + " → " + l2.z.toFixed(3) + ")");
    t(Math.abs(l2.x - l1.x) <= 2 && Math.abs(l2.y - l1.y) <= 2, "teksten sprang under spredningen");
    /* én finger flytter stadig teksten */
    midt = pkt(l2.x / 100, l2.y / 100);
    ev("pointerdown", 11, midt); await V(30); for (s = 1; s <= 5; s++) { ev("pointermove", 11, { x: midt.x, y: midt.y + s * 8 }); await V(30); } ev("pointerup", 11, { x: midt.x, y: midt.y + 40 }); await V(600);
    t(lag().y > l2.y + 2, "én finger flytter ikke længere teksten");
    t(filKlik === 0, "filvælgeren blev åbnet (" + filKlik + ")");
    /* D (1:1 23/12): tekst og billedlag — knib på teksten, vælg så laget og træk det med én finger: laget flyttes, størrelsen står stille */
    var lg = ssTx(BRIEF_STATE.storyserie[0]).lag[0]; lg.y = 20; lg.z = 0.05;   /* teksten øverst, laget nederst: de må ikke dække hinanden */
    BRIEF_STATE.storyserie[0].bl = [{ id: "bknib", sti: "proeve/x.png", x: 50, y: 80, w: 40, ar: 0.5 }]; vaert.innerHTML = ssHtml(); await V(700);
    var lt = lag(); midt = pkt(lt.x / 100, lt.y / 100);
    ev("pointerdown", 21, { x: midt.x - 30, y: midt.y }); await V(30); ev("pointerdown", 22, { x: midt.x + 30, y: midt.y }); await V(30);
    for (s = 1; s <= 4; s++) { ev("pointermove", 21, { x: midt.x - 30 + s * 4, y: midt.y }); ev("pointermove", 22, { x: midt.x + 30 - s * 4, y: midt.y }); await V(30); }
    ev("pointerup", 21, { x: midt.x - 14, y: midt.y }); ev("pointerup", 22, { x: midt.x + 14, y: midt.y }); await V(600);
    var bp = pkt(0.5, 0.8), b0 = Object.assign({}, BRIEF_STATE.storyserie[0].bl[0]);
    ev("pointerdown", 31, bp); await V(30); ev("pointerup", 31, bp); await V(600);
    bp = pkt(0.5, 0.8);   /* på telefonen ruller storyen billedet på plads efter trykket */
    ev("pointerdown", 32, bp); await V(30); for (s = 1; s <= 5; s++) { ev("pointermove", 32, { x: bp.x + s * 10, y: bp.y }); await V(30); } ev("pointerup", 32, { x: bp.x + 50, y: bp.y }); await V(600);
    var b1 = BRIEF_STATE.storyserie[0].bl[0];
    t(b1.x > b0.x + 3 && Math.abs(b1.w - b0.w) < 0.5, "D: efter et knib på teksten blev billedlaget ikke flyttet med én finger (x " + b0.x + " → " + (+b1.x).toFixed(1) + ", w " + b0.w + " → " + (+b1.w).toFixed(1) + ")");
    t(!Object.keys(STB.ptr || {}).length, "D: en finger er blevet liggende i billedernes knib (" + Object.keys(STB.ptr || {}).join(",") + ")");
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message)); }
  finally { try { HTMLInputElement.prototype.click = klik0; window.saveBrief = gem0; if (vaert) vaert.remove(); BRIEF_ID = bid0; BRIEF_STATE = bs0; IDEER = (IDEER || []).filter(function (x) { return x && !/^storyknib-proeve/.test(x.id); }); } catch (e) {} }
  console.log("SELE STORYKNIB " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" · ") : "OK " + W + ": " + n + " tjek"));
})();
