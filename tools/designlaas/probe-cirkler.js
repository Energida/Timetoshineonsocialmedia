/* INGEN RØDE CIRKLER (Ida 10/12: »ingen cirkler skal være røde på den der måde«): opgavens cirkel i lektionsmenuen, den næste lektion i Forløbet og »Venter på dig«
   havde en rød ring, mens de ventede. Som kunde på 390 og 1440: de tre cirkler bygges med appens egne klasser, og ingen af dem må have en rød kant. Desuden ses de synlige cirkler i menuen efter. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var roed = function (e) { var c = getComputedStyle(e); return [c.borderTopColor, c.borderLeftColor].some(function (x) { return /252,\s*36,\s*4/.test(x); }); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var host = document.createElement("div"); host.style.cssText = "position:fixed;left:0;top:0;width:400px;z-index:1";
    host.innerHTML = '<div class="lks-fl lks-lek lks-oev lks-opg"><span class="lks-tom lks-tom-nu" data-c="opgaven i menuen"></span></div>'
      + '<div id="forloebTidslinje"><div class="ftl2"><div class="ftl2-lek"><div class="lks-lek naeste"><span class="lks-tom" data-c="den næste lektion i Forløbet"></span></div></div></div></div>'
      + '<div class="vent-fl"><div class="vent-c"><span class="lks-tom" data-c="Venter på dig"></span></div></div>';
    var gl = document.getElementById("forloebTidslinje"); if (gl) gl.id = "forloebTidslinje-gl";
    document.body.appendChild(host); await V(50);
    [].forEach.call(host.querySelectorAll("[data-c]"), function (e) { n++; if (roed(e)) fejl.push("cirklen ved " + e.getAttribute("data-c") + " er rød (" + getComputedStyle(e).borderTopColor + ")"); });
    host.remove(); if (gl) gl.id = "forloebTidslinje";
    [].forEach.call(document.querySelectorAll(".lks-tom"), function (e) { if (!e.getClientRects().length) return; n++; if (roed(e)) fejl.push("en synlig cirkel i appen er rød (" + (e.parentElement && e.parentElement.className) + ")"); });
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE CIRKLER FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE CIRKLER FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE CIRKLER OK " + innerWidth + ": ingen røde cirkler — opgaven, den næste lektion og Venter på dig er grå (" + n + " tjek)");
}, 600);
