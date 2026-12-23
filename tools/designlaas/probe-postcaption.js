/* POSTCAPTION (REN FEJL, Ida 23/12: »Når man vælger jeg har en captoin og skriver den ind der kommer den ikke ind på post«):
   med »Captionen er allerede skrevet« og en indsat caption stod Post-fanens captionfelt tomt (det tegnede kun de fire trinfelter), selv om captionen var gemt.
   Kundens vej: Handle-trinnet → chippen → caption i »Din caption« (rigtig form: 491 tegn, 6 linjeskift, emoji) → Post. Captionen står hel på Post, kopieres hel, og et tryk fører til »Din caption«.
   Og den anden vej: skrevet i de fire felter (valget slået fra) står stadig på Post. Selens data. */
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
      var f = capFlise();
      if (tjek(!!f, "Post-fanen har intet captionfelt")) {
        tjek(norm(f.innerText).indexOf(norm(linjer[0])) === 0, "Post viser ikke den indsatte caption (feltet viser »" + norm(f.innerText).slice(0, 60) + "«)");
        tjek(norm(f.innerText).indexOf(norm(linjer[6])) > -1, "Post viser ikke hele den indsatte caption (sidste linje mangler)");
        tjek(f.querySelectorAll("p").length >= 1 && f.innerHTML.split("<br>").length >= 7, "Post viser ikke captionens linjeskift");
        var kp = f.closest(".pf-flise").querySelector(".pf-ik"); var oc = kp ? kp.getAttribute("onclick") || "" : "";
        tjek(oc.indexOf("Jeg troede længe") > -1 && oc.indexOf("hvem du køber til") > -1, "kopiknappen kopierer ikke den indsatte caption");
        tjek(String(f.getAttribute("onclick") || "").indexOf("bf_captionEgen") > -1, "et tryk på captionen fører ikke til »Din caption«");
        tjek(!f.closest(".pf-flise").querySelector(".pf-mangler-cap"), "Post siger »Mangler«, selv om captionen står der");
      }
      /* den anden vej: valget slået fra → de fire felter står på Post */
      b3Vaelg("skriv"); await V(500); BRIEF_SIDE_AKTIV = 3; BRIEF_TRIN_AKTIV = 0; briefMbVis("skriv", undefined, true); await V(1500);
      var cc2 = chip("egenCaption"); if (cc2) { cc2.click(); await V(1500); }
      tjek(!BRIEF_STATE.egenCaption, "valget kunne ikke slås fra");
      skriv("bf_captionFoerste", "Første linje i trinnene"); skriv("bf_captionHistorie", "Historien i trinnene"); await V(600);
      b3Vaelg("post"); await V(2200);
      var f2 = capFlise();
      tjek(!!f2 && norm(f2.innerText).indexOf("Første linje i trinnene") > -1 && norm(f2.innerText).indexOf("Historien i trinnene") > -1, "uden valget viser Post ikke det, der er skrevet i trinnene");
      tjek(BRIEF_STATE.captionEgen === EGEN, "den indsatte caption gik tabt, da valget blev slået fra");
    }
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE POSTCAPTION " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE POSTCAPTION FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": den indsatte caption står på Post"));
})();
