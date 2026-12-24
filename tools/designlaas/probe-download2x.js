/* DOWNLOAD2X (Le Chef 24/12: »to filer er rigtigt. Storyens tekst kan ikke ligge i videofilen, så kunden skal have både videoen og tekstbilledet, på computeren som på telefonen«):
   storyens »Download« (ssDownload) giver præcis 2 filer for en video MED tekst (videoen + tekstbilledet .png) og præcis 1 fil for en video UDEN tekst (kun videoen) — på computeren (1440) som hentede filer,
   på telefonen (390, iPhone med fildeling) i Del-arket. Lageret er prøvens egne filer (kun læsning); saveBrief er byttet ud; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, b) { n++; if (!ok) fejl.push(b); return ok; };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var tlf = W < 900, ankre = [], delt = [];
    var gem0 = window.saveBrief; window.saveBrief = function () { return Promise.resolve(true); };
    var k0 = window.husKvit, b0 = window.husBesked, bes = []; window.husKvit = function () {}; window.husBesked = function (t) { bes.push(String(t || "")); };
    var a0 = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute("download")) { ankre.push(String(this.download || "")); return; } return a0.apply(this, arguments); };
    var ua0 = navigator.userAgent, saetUA = function (u) { try { Object.defineProperty(navigator, "userAgent", { configurable: true, get: function () { return u; } }); } catch (e) {} };
    var saet = function (k, v) { try { Object.defineProperty(navigator, k, { configurable: true, value: v }); } catch (e) {} };
    var cs0 = navigator.canShare, sh0 = navigator.share;
    if (tlf) {
      saetUA("Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1");
      saet("canShare", function (d) { return !!(d && d.files && d.files.length); });
      saet("share", function (d) { delt.push((d.files || []).map(function (f) { return f.name + "|" + f.type; })); return Promise.resolve(); });
    } else { saet("canShare", undefined); }
    var FILER = { "d2/story.mov": new Blob([new Uint8Array(512 * 1024)], { type: "video/quicktime" }) };
    var st0 = sb.storage; sb.storage = { from: function (b) { var o = st0.from(b); return new Proxy(o, { get: function (m, k) {
      if (k === "download") return function (sti) { return Promise.resolve(FILER[sti] ? { data: FILER[sti], error: null } : { data: null, error: { message: "findes ikke" } }); };
      var v = m[k]; return typeof v === "function" ? v.bind(m) : v; } }); } };
    var bid0 = BRIEF_ID, bs0 = BRIEF_STATE;
    var proev = async function (navn, q, antal) {
      ankre = []; delt = []; bes = [];
      BRIEF_ID = "d2-proeve"; BRIEF_STATE = { format: "Story", storyserie: [{ t: "Tekst", tOn: !!q, q: q, s: ["", ""], m: "", v: { sti: "d2/story.mov", navn: "IMG_7001.MOV", type: "video/quicktime", bytes: 524288 } }] };
      await ssDownload(0); await V(antal * 250 + 600);
      var fil = tlf ? (delt[0] || []) : ankre.map(function (a) { return a + "|"; });
      if (tlf) T(delt.length === 1, navn + ": Del-arket åbnede " + delt.length + " gange (skal være 1)");
      T(fil.length === antal, navn + ": " + fil.length + " filer " + (tlf ? "i Del-arket" : "hentet på computeren") + " (" + fil.map(function (f) { return f.split("|")[0]; }).join(", ") + ") — skal være præcis " + antal + (bes.length ? " · besked »" + bes.join(" / ") + "«" : ""));
      T(fil.filter(function (f) { return /\.mov\|?|video\//i.test(f); }).length === 1, navn + ": videoen er med " + fil.filter(function (f) { return /\.mov/i.test(f); }).length + " gange (skal være 1)");
      T(fil.filter(function (f) { return /-tekst\.png/i.test(f); }).length === (antal - 1), navn + ": tekstbilledet er med " + fil.filter(function (f) { return /-tekst\.png/i.test(f); }).length + " gange (skal være " + (antal - 1) + ")");
    };
    await proev("Video med tekst", "Hvad tænker du om det her?", 2);
    await proev("Video uden tekst", "", 1);
    sb.storage = st0; BRIEF_ID = bid0; BRIEF_STATE = bs0;
    saet("canShare", cs0); saet("share", sh0); saetUA(ua0);
    HTMLAnchorElement.prototype.click = a0; window.husKvit = k0; window.husBesked = b0; window.saveBrief = gem0;
  } catch (e) { fejl.push("scriptfejl: " + (e && e.message)); }
  console.log("SELE DOWNLOAD2X " + (fejl.length ? "FEJL " + W + ": " + fejl.join(" ## ") + "\nSELE DOWNLOAD2X FEJLET " + fejl.length + " " + W : "OK " + n + " " + W + ": storyens video med tekst giver 2 filer og uden tekst 1 " + (W < 900 ? "i Del-arket" : "på computeren")));
})();
