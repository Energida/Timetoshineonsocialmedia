/* v____ · TO-DO-POPUPPEN ER LILLE (spærre for fejlen 8/12, Ida til billedet af popuppen: »den er ALT for stor og bred. Fjern microfpnen her - den skal kun være på røm hovedet.
   og deadline skal væge vælg dato men felterne er simpelthne for lange og det bliver alt for uoverskueligt«).
   Prøven åbner en to-do fra Hjem og kræver: popuppen er højst 400 px bred (og holder 12 px til kanten på telefonen), der er ingen mikrofon, ingen chips og intet klokkeslæt,
   og datoen vælges på pillen »Vælg dato«. Køres af koer.sh i Backstage-selen på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], W = window.innerWidth;
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden"; };
  try {
    try { if (!window.SpeechRecognition && !window.webkitSpeechRecognition) window.webkitSpeechRecognition = function () {}; } catch (e) {}   /* mikrofonen maa ikke mangle, bare fordi proevens browser ikke kan tale */
    HAENG.unshift({ id: "hproevetodo1", t: "Svare bladet om annoncen", dato: null, tid: null, varighed: null, sfaere: "energida" });
    bsTodoRet("hproevetodo1"); await V(1200);
    var ark = document.querySelector("#arkSlor .ark") || document.querySelector(".ark");
    if (!syn(ark)) fejl.push("To-do-popuppen åbnede ikke");
    else {
      var b = ark.getBoundingClientRect();
      if (b.width > 400.5) fejl.push("popuppen er " + Math.round(b.width) + " px bred (højst 400)");
      if (b.left < 11.5 || b.right > W - 11.5) fejl.push("popuppen holder ikke 12 px til kanten (" + Math.round(b.left) + "–" + Math.round(b.right) + " af " + W + ")");
      var mik = [].filter.call(ark.querySelectorAll('[class*="mik"], [aria-label*="ikrofon"], [title*="ikrofon"], [aria-label*="Dikt"]'), syn);
      if (mik.length) fejl.push("der står en mikrofon i To-do-popuppen (" + (mik[0].className || mik[0].tagName) + ")");
      var chips = [].filter.call(ark.querySelectorAll(".ark-chip"), syn); if (chips.length) fejl.push(chips.length + " chips i popuppen (»" + (chips[0].textContent || "").trim().slice(0, 20) + "«)");
      var tid = [].filter.call(ark.querySelectorAll('input[type=time], .hus-tid-knap'), syn); if (tid.length) fejl.push("der står et klokkeslæt i popuppen");
      var pille = ark.querySelector(".hus-dag-knap"); var pt = pille ? (pille.textContent || "").trim() : "";
      if (!syn(pille)) fejl.push("datopillen findes ikke"); else if (pt !== "Vælg dato") fejl.push("datopillen hedder »" + pt.slice(0, 30) + "«, ikke »Vælg dato«");
    }
    try { arkLuk(); } catch (e) {}
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.slice(0, 10).forEach(function (x) { console.log("SELE TODOPOPUP FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE TODOPOPUP FEJL " + W + ": " + fejl.length + " fund" : "SELE TODOPOPUP OK " + W + ": højst 400 bred, ingen mikrofon, »Vælg dato«");
}, 3500);
