/* HVER SIDE EJER SIT PLUS (Ida 14/12 kl. ca. 10.27: »jeg kan ikke oprette eller gøre noget i content studio??!?!!«).
   Åbner hvert punkt i Backstage-menuen direkte fra Hjem og bagefter fra Mails. Plusset skal være det samme begge veje (aldrig lånt fra den forrige side),
   og Content Studio skal have sit eget plus. Faldt på 3664: Content Studio havde intet plus direkte og »Ny mappe« fra Mails. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; var B = innerWidth < 900 ? 390 : 1440, fejl = [], linjer = [];
  try {
    await V(6000); ["turOverlay", "dagensKort"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    window.vaneGemRow = async function () { return true; };
    var vis = function (e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none"; };
    var plusNu = async function () {
      await V(700);
      var kn = [].filter.call(document.querySelectorAll("#bf3RumKnap button, #dashBundnav button"), function (b) { return vis(b) && /Tilføj|Ny|Nyt/.test(b.getAttribute("aria-label") || b.title || ""); });
      if (!kn.length) return "intet plus";
      var b = kn[0]; try { bsFlytLuk(); } catch (e) {} try { arkLuk(true); } catch (e) {}
      b.click(); await V(700);
      var fokus = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) ? "felt " + (document.activeElement.placeholder || document.activeElement.id) : "";
      var bx = b.closest("#dashBundnav") ? "bundmenu" : "bånd";
      var ark = [].filter.call(document.querySelectorAll("#bsFlytMenu, .ark"), vis).map(function (e) { return e.innerText.replace(/\s+/g, " ").trim(); }).join(" | ").slice(0, 90);
      try { bsFlytLuk(); } catch (e) {} try { arkLuk(true); } catch (e) {} await V(300);
      return "plus → " + (ark || fokus || "(intet ark · " + bx + " · " + String(b.onclick || b.getAttribute("onclick") || "").replace(/\s+/g, " ").slice(0, 80) + ")");
    };
    var hjem = async function () { try { visDashSide("overblik"); } catch (e) {} await V(900); };
    var dor = (BS_MENU_DOERE || []).filter(function (d) { return d && d.id && d.k && d.id !== "mails"; });
    for (var i = 0; i < dor.length; i++) {
      var d = dor[i];
      await hjem(); try { (new Function(d.k))(); } catch (e) {} var direkte = await plusNu();
      try { mrGaaTil("mails"); } catch (e) {} await V(1200); try { (new Function(d.k))(); } catch (e) {} var fraMails = await plusNu();
      linjer.push(d.n + ": " + direkte + (direkte === fraMails ? "" : " · fra Mails: " + fraMails));
      if (direkte !== fraMails) fejl.push(d.n + ": plusset er et andet, når man kommer fra Mails (direkte »" + direkte + "«, fra Mails »" + fraMails + "«)");
      if (d.id === "csstudio" && (direkte === "intet plus" || /Ny mappe/.test(direkte))) fejl.push("Content Studio har ikke sit eget plus (»" + direkte + "«)");
    }
  } catch (e) { fejl.push("prøvefejl " + e.message); }
  linjer.forEach(function (l) { console.log("SELE EGETPLUSL " + B + " " + l); });
  console.log("SELE EGETPLUS " + (fejl.length ? "FEJL " + B + ": " + fejl.join(" · ") : "OK " + B + ": hvert punkt i menuen har samme plus direkte og fra Mails, og Content Studio har sit eget"));
})();
