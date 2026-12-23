/* CAPTIONHASHTAG (REN FEJL, Ida 23/12: »når man klikker på jeg har skrevet caption, så skal hashtagmuligheden også forsvinde« · »Baggrunden på caption skal heller ikke være blå!!!«):
   med »Captionen er allerede skrevet« lagde Post de gemte hashtags under kundens egen caption (på skærmen og i kopien), Skriv viste stadig hashtagvalget,
   og captionfeltet på Post var lyseblåt (#F4F7FA) med »CAPTION« i versaler. Nu: kun kundens egen tekst, ordret; intet hashtagvalg; hvid flise med 1 px grå ramme #DEDEDE og husets skygge (Idas lås 23/12 »NEJ der SKAL være grå rammer om fliserne!!«); overskriften som ord.
   Vælges guiden igen, kommer hashtags tilbage — de gemte slettes aldrig. Selens data. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0, W = innerWidth;
  var vis = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  var tjek = function (ok, tekst) { n++; if (!ok) fejl.push(tekst); return ok; };
  var skriv = function (id, v) { var f = document.getElementById(id); if (!f) return false; f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); return true; };
  var chip = function (k) { return [].find.call(document.querySelectorAll('[data-genvej="' + k + '"]'), vis); };
  var norm = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var capFlise = function () { return [].find.call(document.querySelectorAll("#briefForside .pf-cap-tekst"), function (e) { var f = e.closest(".pf-flise"); return vis(e) && f && !f.classList.contains("pf-hook"); }); };
  var linjer = ["Jeg troede længe, at julegaver skulle være store for at betyde noget 🎄", "Men det, folk husker, er den lille ting, der viser, at du har lyttet.", "Derfor har vi samlet tre gaver under 300 kr., som føles personlige – uden at du skal bruge en hel weekend i butikkerne.", "1. Et krus med en hilsen, du selv skriver", "2. Et lys, der dufter af jeres yndlingssted", "3. En bog, der passer til netop hende", "Gem opslaget, og skriv i en kommentar, hvem du køber til i år – så hjælper vi dig med at finde den rigtige."];
  var EGEN = linjer.join("\n");
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.ideUpdate = function () { return Promise.resolve(true); };
    tjek(EGEN.split("\n").length === 7, "prøvens caption har ikke 6 linjeskift");
    IDEER.push({ id: "pcap1", titel: "Tre små julegaver", soejle: "Menneskene bag", type: "Reel", status: "Brief i gang", dato: "2026-12-28", brief: { format: "Reel", platform: ["Instagram"], beskrivelse: "Tre gaver under 300 kr.", hookTekst: "Små gaver, store minder", hashtags: "#acornswebshop" } });
    BRIEF_GENVEJ_TIL = true; openBriefSide("pcap1"); await V(3500);
    b3Vaelg("skriv"); await V(500); BRIEF_SIDE_AKTIV = 3; BRIEF_TRIN_AKTIV = 0; briefMbVis("skriv", undefined, true); await V(1500);
    var cc = chip("egenCaption");
    if (tjek(!!cc, "»Captionen er allerede skrevet« står ikke på Handle-trinnet — prøven måler ikke det, den skal")) {
      cc.click(); await V(1500);
      tjek(skriv("bf_captionEgen", EGEN), "»Din caption« kom ikke frem efter valget"); await V(800);
      b3Vaelg("post"); await V(2200);
      var blaa = function (rod) { var res = []; [].forEach.call((rod || document).querySelectorAll("*"), function (e) { if (!vis(e)) return; var c = getComputedStyle(e).backgroundColor, m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(c); if (!m) return; var r = +m[1], g = +m[2], b = +m[3], a = m[4] == null ? 1 : +m[4]; var valgt = e.classList.contains("on") || e.getAttribute("aria-pressed") === "true" || e.getAttribute("aria-selected") === "true"; if (a > 0.05 && b > r + 3 && b >= 235 && r >= 200 && !valgt) res.push(e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0] + " " + c); }); return res; };
      var f = capFlise();
      if (tjek(!!f, "Post-fanen har intet captionfelt")) {
        var tg = [].filter.call(document.querySelectorAll("#briefForside .pf-cap-tags"), vis);
        tjek(!tg.length && norm(f.innerText).indexOf("#acornswebshop") < 0, "Post viser hashtags under kundens egen caption (»" + tg.map(function (e) { return e.textContent; }).join(" ") + "«)");
        var kp = f.closest(".pf-flise").querySelector(".pf-ik"); var oc = kp ? kp.getAttribute("onclick") || "" : "";
        tjek(oc.indexOf("Jeg troede længe") > -1 && oc.indexOf("#acornswebshop") < 0, "kopiknappen kopierer hashtags med kundens egen caption");
        var cs = getComputedStyle(f), bg = cs.backgroundColor;
        tjek(bg === "rgb(255, 255, 255)", "captionfeltet på Post er ikke hvidt (" + bg + ")");
        tjek(cs.boxShadow && cs.boxShadow !== "none", "captionfeltet på Post har ingen skygge");
        tjek(cs.boxShadow && /\d+px \d+px [1-9]/.test(cs.boxShadow), "captionfeltet på Post har ikke husets tydelige skygge (" + cs.boxShadow.slice(0, 60) + ")");
        tjek(["Top", "Right", "Bottom", "Left"].every(function (k) { return parseFloat(cs["border" + k + "Width"]) === 1 && cs["border" + k + "Color"] === "rgb(222, 222, 222)"; }), "captionfeltet på Post har ikke 1 px grå ramme #DEDEDE (Idas lås 23/12)");
        var bl = blaa(document.getElementById("briefForside"));
        tjek(!bl.length, "lyseblå flade på Post: " + bl.slice(0, 4).join(", "));
        var et = [].find.call(document.querySelectorAll("#briefForside .pf-eye-l span, #briefForside .pf-eye span"), function (e) { return vis(e) && /^caption$/i.test(norm(e.textContent)); });
        tjek(!!et && getComputedStyle(et).textTransform === "none" && norm(et.textContent) === "Caption", "overskriften står ikke som »Caption« (versaler)");
      }
      b3Vaelg("skriv"); await V(500); BRIEF_SIDE_AKTIV = 3; BRIEF_TRIN_AKTIV = 0; briefMbVis("skriv", undefined, true); await V(1500);
      tjek(![].find.call(document.querySelectorAll(".htg-liste, #briefHtgBank"), vis), "Skriv viser stadig hashtagvalget, selv om captionen er skrevet");
      /* »Klar til at poste« kopierer heller ikke hashtags med kundens egen caption (1:1 23/12, fund C) */
      var itK = IDEER.find(function (x) { return x.id === "pcap1"; });
      if (tjek(!!itK, "opslaget findes ikke i IDEER")) {
        itK.brief = Object.assign({}, itK.brief, { egenCaption: true, caption: EGEN, hashtags: "#acornswebshop" });
        var wK = document.getElementById("klarPostWrap"), lavet = false; if (!wK) { wK = document.createElement("div"); wK.id = "klarPostWrap"; wK.style.display = "none"; document.body.appendChild(wK); lavet = true; }
        var kt0 = KTP_ID; KTP_ID = "pcap1"; try { renderKlarTilPost(); } catch (e) {}
        var kh = wK.innerHTML; KTP_ID = kt0; if (lavet) wK.remove();
        tjek(kh.indexOf("Jeg troede længe") > -1 && kh.indexOf("#acornswebshop") < 0, "»Klar til at poste« kopierer hashtags med kundens egen caption");
      }
      /* Karrusel: alle overskrifter på Post som ord, også »Slides« (fund B) */
      try { itK.type = "Karrusel"; BRIEF_STATE.format = "Karrusel"; if (itK.brief) itK.brief.format = "Karrusel"; } catch (e) {}
      b3Vaelg("post"); await V(2200);
      var ver = [].filter.call(document.querySelectorAll("#briefForside .pf-eye span"), function (e) { return vis(e) && /[a-zæøå]/i.test(e.textContent) && getComputedStyle(e).textTransform === "uppercase"; });
      tjek(!ver.length, "overskrifter på Karrusels Post står i versaler: " + ver.map(function (e) { return norm(e.textContent); }).join(", "));
      try { itK.type = "Reel"; BRIEF_STATE.format = "Reel"; if (itK.brief) itK.brief.format = "Reel"; } catch (e) {}
      b3Vaelg("skriv"); await V(500); BRIEF_SIDE_AKTIV = 3; BRIEF_TRIN_AKTIV = 0; briefMbVis("skriv", undefined, true); await V(1500);
      /* guiden igen: hashtags tilbage, intet slettet */
      var cc2 = chip("egenCaption"); if (cc2) { cc2.click(); await V(1500); }
      tjek(!BRIEF_STATE.egenCaption, "valget kunne ikke slås fra");
      tjek(String(BRIEF_STATE.hashtags || "").indexOf("#acornswebshop") > -1, "de gemte hashtags blev slettet");
      tjek(!![].find.call(document.querySelectorAll(".htg-liste"), vis), "hashtagvalget kom ikke tilbage, da guiden blev valgt igen");
      skriv("bf_captionFoerste", "Første linje i trinnene"); await V(600);
      b3Vaelg("post"); await V(2200);
      tjek(!![].find.call(document.querySelectorAll("#briefForside .pf-cap-tags"), function (e) { return vis(e) && e.textContent.indexOf("#acornswebshop") > -1; }), "hashtags kom ikke tilbage på Post med guiden");
    }
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE CAPTIONHASHTAG " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE CAPTIONHASHTAG FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": kundens egen caption står alene på hvid flise"));
})();
