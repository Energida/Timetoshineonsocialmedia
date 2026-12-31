/* HJOVK — POPPINS-OVERSKRIFTERNE PÅ KUNDENS FORSIDE STÅR OVER FLISEN (DESIGNLÅS 22/12 kl. ca. 23.10, Ida ordret: »poppins overskrifterne skal også udenfor baggrundsrammen vil du ikke sørge for det står i designlåsen«;
   Idas spørgsmål 23/12 via Le Chef: »hvornår bliver acorns dashboard tilpasset så poppins overskrifterne står udenfor fliserne?«).
   Prøven tænder kontakten (HJOVK_TAENDT + localStorage »hjovk«), tegner Hjem og kræver på 390 og 1440:
   1) ingen Poppins-overskrift (h1–h4, kendt sektions-/dagsoverskrift eller vægt ≥ 600 og ≥ 15 px; ikke knapper, chips, brødtekst eller en titel i en række) står INDE i en baggrundsflise
      (forfader med egen baggrund, skygge eller kant hele vejen rundt, tydeligt større end overskriften) — samme mål som OVERSKRIFTUDE;
   2) hver af »I dag« (eller dagens navn), »Det skal gøres« og »Kommende opslag« står lige over sin flise: 16 px (computer) / 12 px (telefon) ± 1, inden for flisens bredde;
   3) teksterne på forsiden er de samme som med kontakten slukket (ingen nye tekster, ingen nye hjælpelinjer), og rækkefølgen af overskrifterne er den samme;
   4) tjeklisten: ingen versaler/spatiering i forsidens tekst, højst så mange røde flader som slukket, sidens titel på én linje, intet over skærmkanten (side og elementer),
      og fliserne i samme spalte er lige brede;
   5) »Kommende opslag« (Ida 23/12: »Opbygning til deling skal IKKE med … symbolet skal laves om til datosymbolet«): kun opslag (ingen story, heller ikke »Opbygning til deling«), forsidens datobrik
      (.hf-dato) i hver række og titlen på én linje med »…«;
   6) »Kommende aftaler« (Le Chef 23/12, låsene 26/9 og 29/9): højst 3 rækker, ugens contentmøde om 6 dage står der altid (også når tre andre aftaler kommer før), datobrikken har samme klasse og mål
      som i »Kommende opslag«, og »Tirsdag kl. 10.00–11.00«-linjen; titlen på én linje;
   7) en dag uden opslag og aftaler: tomme afdelinger, stadig intet over kanten og lige brede fliser.
   Prøvens opslag og aftaler ligger kun i hukommelsen.
   Intet gemmes i basen; localStorage »hjovk« fjernes igen. */
(async function () {
var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], n = 0;
var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
var KF = false;   /* KALFLISER-AFLØSER (Chef 30/12): sættes, når appen er tegnet; kun med kontakten tændt — slukket måles alt som før */
/* DATOFLISEN I KOMMENDE OPSLAG OG KOMMENDE AFTALER (Idas klik 30/12 via Chef: »Ja, ret de to tjek«): med KALFLISER tændt er brikken datoFlise() med klassen kalfl-df — og KUN den;
   dato, tre linjer, ens element og ens størrelse i de to lister måles som før. Slukket gælder det gamle krav (.hf-dato) uændret. */
var DF = function () { return KF ? ".dato-flise.kalfl-df" : ".hf-dato"; };
/* KALFLISER-AFLØSER (Chef 30/12; gælder KUN, når kontakten KALFLISER er tændt — slukket måles alt som før): titlen står på præcis én linje og løber ikke ud over flisen.
   Er den for lang, slutter den med »…« lige efter sidste tegn (aldrig mellemrum før), viser titlens begyndelse, og ét tegn mere kunne ikke have stået (Ida 22/12: »titlen må ikke blive delt op i 2 linjer! ALDRIG«). */
var KFKLIP = function (b, hel, hvor) {
  var e = [], ren = function (s) { return String(s || "").replace(/\s+/g, " ").trim(); }; if (!b) return [hvor + ": titlen mangler"];
  var cs = getComputedStyle(b), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.35, vis = ren(b.textContent), H = ren(hel), rb = b.getBoundingClientRect();
  if (!(rb.height <= lh + 1) || cs.whiteSpace !== "nowrap") e.push(hvor + ": titlen står ikke på én linje (" + Math.round(rb.height) + " px, " + cs.whiteSpace + ")");
  if (b.scrollWidth > b.clientWidth + 1) e.push(hvor + ": titlen løber ud over flisen (" + b.scrollWidth + "/" + b.clientWidth + ")");
  var fl = b.closest(".hf-rk, .uge-op"); if (fl && rb.right > fl.getBoundingClientRect().right + 0.5) e.push(hvor + ": titlen står uden for flisen");
  if (vis !== H) {
if (!/…$/.test(vis)) e.push(hvor + ": titlen er klippet uden »…« (»" + vis.slice(0, 40) + "«)");
else { var pre = vis.slice(0, -1);
  if (/\s$/.test(pre)) e.push(hvor + ": mellemrum før »…«");
  if (H.indexOf(pre) !== 0 || !pre.length) e.push(hvor + ": titlen viser ikke titlens begyndelse (»" + vis.slice(0, 40) + "«)");
  else { var k = pre.length; while (k < H.length && /\s/.test(H[k])) k++; var cand = H.slice(0, k + 1) + "…", m = document.createElement("span");
m.style.cssText = "position:absolute;left:-99999px;top:0;white-space:nowrap;visibility:hidden;padding:0;border:0"; ["fontFamily", "fontSize", "fontWeight", "fontStyle", "letterSpacing", "wordSpacing", "textTransform", "fontFeatureSettings", "fontKerning", "fontStretch"].forEach(function (p) { m.style[p] = cs[p]; });
document.body.appendChild(m); m.textContent = cand; var wc = m.getBoundingClientRect().width; m.remove();
var plads = b.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
if (wc <= plads - 0.5) e.push(hvor + ": ét tegn mere kunne have stået (»…" + cand.slice(-12) + "« " + wc.toFixed(1) + " px ≤ " + plads.toFixed(1) + " px)"); } } }
  return e;
};
var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
var synlig = function (e) { var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; var cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false; return !e.closest("[hidden]"); };
var alfa = function (c) { var m = (c || "").match(/rgba?\(([^)]+)\)/); if (!m) return 0; var p = m[1].split(","); return p.length > 3 ? parseFloat(p[3]) : 1; };
var bagved = function (e) { var p = e.parentElement; while (p) { var cs = getComputedStyle(p); if (alfa(cs.backgroundColor) > 0.5) return cs.backgroundColor.replace(/\s/g, ""); p = p.parentElement; } return "rgb(255,255,255)"; };
var kant = function (cs) { return ["Top", "Right", "Bottom", "Left"].every(function (s) { return parseFloat(cs["border" + s + "Width"]) > 0 && cs["border" + s + "Style"] !== "none" && alfa(cs["border" + s + "Color"]) > 0.1; }); };
var KENDT = /(^|\s)([a-z0-9]+-(sek|sekh|sekl|sekhoved|dh|ovs)|overskrift|p-overskrift)(\s|$)/;
var KNAP = "button, a, input, textarea, select, label, [onclick], [role='button'], [role='tab'], [contenteditable='true'], .dbtn, [class*='chip'], [class*='pille']";
var RAEKKE = /(^|[\s-])(rk|row|raekke|kort|card|post|item|rad)(\s|$|-)/;
var erOverskrift = function (e) {
if (!synlig(e)) return false; var cs = getComputedStyle(e); if (!/poppins/i.test(cs.fontFamily)) return false;
var t = ren(e.innerText); if (t.length < 2 || t.length > 80) return false;
var h = /^H[1-4]$/.test(e.tagName), k = KENDT.test((e.className || "").toString()), tyk = parseInt(cs.fontWeight, 10) >= 600 && parseFloat(cs.fontSize) >= 15;
if (!(h || k || tyk)) return false; if (!(h || k) && !/^(block|flex|list-item|grid)$/.test(cs.display)) return false;
if (e.matches(KNAP) || e.closest(KNAP)) return false; if (e.querySelector("button, input, textarea, select")) return false;
var indre = e.querySelector("h1, h2, h3, h4"); if (indre && indre !== e) return false; return true;
};
var flise = function (e, rod) {
var p = e.parentElement, mellem = [];
while (p && p !== rod.parentElement && p !== document.body) {
var cs = getComputedStyle(p), k = (p.className || "").toString();
if (cs.position === "fixed") return null;
var bg = cs.backgroundColor.replace(/\s/g, ""), egen = alfa(bg) > 0.5 && bg !== bagved(p), sk = cs.boxShadow && cs.boxShadow !== "none";
if (egen || sk || kant(cs)) {
var a = e.getBoundingClientRect(), b = p.getBoundingClientRect();
if (b.height < a.height * 2 + 24 || b.width < 120) { mellem.push(p); p = p.parentElement; continue; }
for (var i = 0; i < mellem.length; i++) { if (RAEKKE.test((mellem[i].className || "").toString()) || mellem[i].matches(KNAP) || getComputedStyle(mellem[i]).cursor === "pointer") return null; }
if (getComputedStyle(p).cursor === "pointer" || p.matches(KNAP)) return null;
return p;
}
mellem.push(p); p = p.parentElement;
}
return null;
};
var rodNu = function () { return [].filter.call(document.querySelectorAll("#screen3 .hf"), function (x) { return x.getClientRects().length && x.getBoundingClientRect().height > 20; })[0] || null; };
var tekster = function (rod) { var ud = []; var w = document.createTreeWalker(rod, NodeFilter.SHOW_TEXT); while (w.nextNode()) { var t = ren(w.currentNode.nodeValue), el = w.currentNode.parentElement; if (t && el && synlig(el)) ud.push(t); } return ud.join(" | "); };
var overskrifter = function (rod) { return [].filter.call(rod.querySelectorAll(".hf-dh"), synlig).map(function (e) { return ren(e.textContent); }); };
var roede = function () { return [].filter.call(document.querySelectorAll("#screen3 *"), function (e) { if (!synlig(e)) return false; var b = getComputedStyle(e).backgroundColor.replace(/\s/g, ""); return b === "rgb(252,36,4)"; }).length; };
var isoOm = function (d) { var m = new Date(); m.setDate(m.getDate() + d); return huIso(m); };
var PR = [{ id: "hjovk-idag", titel: "PRØVE opslag i dag", type: "Reel", status: "Planlagt", dato: isoOm(0), brief: { hvemPerson: "Ida" } },
{ id: "hjovk-sidag", titel: "PRØVE story i dag", type: "Story", status: "Planlagt", dato: isoOm(0), brief: { storytype: "Opbygning til deling", hvemPerson: "Ida", storyserie: [{ t: "Første" }, { q: "Hvad synes du?" }, { t: "" }, { s: ["", "Ja"] }] } },
{ id: "hjovk-lang", titel: "PRØVE Sådan bygger du en hverdag med mere energi, når kalenderen er fuld og børnene skal hentes hver dag", type: "Opslag", status: "Planlagt", dato: isoOm(2), brief: {} },
{ id: "hjovk-story", titel: "Opbygning til deling", type: "Story", status: "Planlagt", dato: isoOm(1), brief: { storytype: "Opbygning til deling" } },
{ id: "hjovk-story2", titel: "PRØVE story med lille s", type: "story", status: "Planlagt", dato: isoOm(3), brief: { storytype: "Check-in" } },
{ id: "hjovk-kar", titel: "PRØVE karrusel", type: "Karrusel", status: "Brief i gang", dato: isoOm(4), brief: { hvemPerson: "Ida" } }];
var AF = [{ id: "hjovk-a1", titel: "PRØVE Aftale med fotografen", dato: isoOm(1), tid: "09:00", tid_slut: "10:00" }, { id: "hjovk-a2", titel: "PRØVE Frokost med Line", dato: isoOm(2), tid: "12:00", tid_slut: "13:00" },
{ id: "hjovk-a3", titel: "PRØVE Opsætning af butik og vinduer til det store juleudsalg i hele byen", dato: isoOm(3), tid: "14:00", tid_slut: "15:30" }, { id: "hjovk-m", titel: "Ugentlig contentplanlægning", dato: isoOm(6), tid: "10:00", tid_slut: "11:00" }];
var MED = true, gemtA = null;
var data = function () { if (!Array.isArray(IDEER)) return; var sj = (typeof strategyPillars !== "undefined" && strategyPillars && strategyPillars[0]) || "Produkt"; PR.forEach(function (p) { if (String(p.type).toLowerCase() !== "story") p.soejle = sj; }); IDEER = IDEER.filter(function (x) { return !(x && /^hjovk-/.test(String(x.id))); }); if (MED) PR.forEach(function (p) { IDEER.push(Object.assign({}, p, { brief: Object.assign({}, p.brief) })); });
if (gemtA === null) gemtA = window.__kundeAftaler || []; window.__kundeAftaler = MED ? gemtA.concat(AF) : gemtA.filter(function () { return false; }); };
var udenFor = function (rod, sel) { var k = rod.cloneNode(true); [].forEach.call(k.querySelectorAll(sel), function (e) { e.remove(); }); return k; };
var tegn = async function (til) {
try { HJOVK_TAENDT = til; } catch (e) { window.HJOVK_TAENDT = til; }
try { if (til) localStorage.setItem("hjovk", "1"); else localStorage.removeItem("hjovk"); } catch (e) {}
try { showTab(3); } catch (e) {} await V(500);
for (var g = 0; g < 3; g++) { data(); try { hjemUgeTegn(); } catch (e) {} await V(700); var rr = rodNu(); if (!MED || (rr && rr.textContent.indexOf("PRØVE opslag i dag") > -1)) break; }
try { var ct = document.querySelector(".content"); if (ct) ct.scrollTop = 0; window.scrollTo(0, 0); } catch (e) {}
};
try {
for (var v = 0; v < 40 && !document.body.classList.contains("app-klar"); v++) await V(150);
await V(2500);
["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}

await tegn(false);
var rod0 = rodNu(); T(!!rod0, W + ": forsiden (.hf i #screen3) blev ikke tegnet");
var MDR = /^(jan|feb|mar|apr|maj|jun|jul|aug|sep|okt|nov|dec)\.?$/i;
var uden = function (rod) { return [].filter.call(rod.querySelectorAll(".hf-blok:not(.hf-kop):not(.hf-kaf):not(.hf-idag), .hf-uge-rk, .hf-strib"), function (e) { return !e.parentElement.closest(".hf-blok"); }).map(function (e) { var st = e.classList.contains("hf-strib"); return tekster(e).split(" | ").filter(function (t) { return !(st && MDR.test(t)); }).sort().join(" | "); }).join(" || "); };

var stribSig = function (rod) { return [].filter.call(rod.querySelectorAll(".hf-strib .hf-dag"), synlig).map(function (d) { var c = getComputedStyle(d), r = d.getBoundingClientRect(); return [Math.round(r.height), c.borderRadius, c.boxShadow, c.backgroundColor, c.borderTopWidth + " " + c.borderTopColor, d.querySelector("u") ? getComputedStyle(d.querySelector("u")).backgroundColor : "-"].join(";"); }).join("|"); };
var dagSig0 = rod0 ? stribSig(rod0) : "", dagB = function (rod) { return [].filter.call(rod.querySelectorAll(".hf-strib .hf-dag"), synlig).map(function (d) { return Math.round(d.getBoundingClientRect().width); }); }, dagB0 = rod0 ? dagB(rod0) : [];
var tekst0 = rod0 ? uden(rod0) : "", ovs0 = rod0 ? overskrifter(rod0) : [], roed0 = roede();

await tegn(true);
var rod = rodNu(); T(!!rod, W + ": forsiden blev ikke tegnet med kontakten tændt");
if (rod) {
var tlf = rod.classList.contains("hf-tlf");

var antal = 0;
[].forEach.call(rod.querySelectorAll("h1, h2, h3, h4, div, span, p, b, strong"), function (e) {
if (!erOverskrift(e)) return; antal++;
var f = flise(e, rod); T(!f, W + ": »" + ren(e.innerText).slice(0, 30) + "« [" + (e.className || e.tagName) + "] står inde i flisen [" + (f ? (f.className || f.tagName).toString().split(/\s+/).slice(0, 3).join(".") : "") + "]");
});
T(antal >= 4, W + ": fandt kun " + antal + " Poppins-overskrifter på forsiden (ventede mindst 3)");

var mål = tlf ? 12 : 16;
[].filter.call(rod.querySelectorAll(".hf-dh"), synlig).forEach(function (h) {
var nav = ren(h.textContent), f = h.nextElementSibling;
T(!!f && f.classList.contains("hf-ovk-fl"), W + ": »" + nav + "« står ikke lige før sin flise");
if (!f) return; var a = h.getBoundingClientRect(), b = f.getBoundingClientRect(), g = Math.round((b.top - a.bottom) * 10) / 10;
T(Math.abs(g - mål) <= 1, W + ": »" + nav + "« står " + g + " px over flisen (skal " + mål + ")");
T(a.left >= b.left - 0.5 && a.right <= b.right + 0.5, W + ": »" + nav + "« står uden for flisens bredde");
var en1 = f.parentElement.classList.contains("hf-ovk-en"), fx = en1 ? f.querySelector(".hf-rk") : f; var fcs = fx ? getComputedStyle(fx) : null; T(!!fcs && fcs.boxShadow !== "none" && kant(fcs) && alfa(fcs.backgroundColor) > 0.5, W + ": flisen under »" + nav + "« har ikke flade, kant og skygge");
});

var tekst1 = uden(rod), ovs1 = overskrifter(rod);
T(tekst1 === tekst0, W + ": teksterne uden for de kommende afdelinger er ikke de samme som slukket (" + tekst0.length + " → " + tekst1.length + " tegn)");
T(ovs1.filter(function (o) { return o !== "Kommende aftaler"; }).slice().sort().join("|") === ovs0.slice().sort().join("|"), W + ": overskrifterne har skiftet (" + ovs0.join(", ") + " → " + ovs1.join(", ") + ")");
var oI = ovs1.indexOf("I dag"), oA = ovs1.indexOf("Kommende aftaler"), oD = ovs1.indexOf("Det skal gøres");
T(oA > -1, W + ": »Kommende aftaler« mangler");
var hA = [].filter.call(rod.querySelectorAll(".hf-kaf"), synlig)[0], hI = [].filter.call(rod.querySelectorAll(".hf-idag"), synlig)[0], hD = [].filter.call(rod.querySelectorAll(".hf-dsg"), synlig)[0];
if (hA && hI && hD) { var rA = hA.getBoundingClientRect(), rI = hI.getBoundingClientRect(), rD = hD.getBoundingClientRect();
if (W >= 1100) T(Math.abs(rA.left - rD.left) < 1 && rA.top < rD.top, W + ": »Kommende aftaler« står ikke øverst i højre spalte over »Det skal gøres«");
else if (!tlf) T(rA.top > rI.bottom && rA.top < rD.top, W + ": »Kommende aftaler« står ikke lige efter »I dag«"); }

(function () {
var fund = [];
var fl = [].filter.call(rod.querySelectorAll(".hf-ovk-fl, .hf-liste > .hf-rk, .hf-liste > .hf-rk > .hf-dato, .hf-liste > .hf-rk > .hf-sym, .hf-strib .hf-dag:not(.idag)"), synlig).filter(function (e) { return !(tlf && e.classList.contains("hf-ovk-fl") && e.parentElement.classList.contains("hf-ovk-en")); });
fl.forEach(function (e) { var c = getComputedStyle(e); ["Top", "Right", "Bottom", "Left"].forEach(function (k) { var ok = Math.abs(parseFloat(c["border" + k + "Width"]) - 1) < 0.3 && c["border" + k + "Style"] === "solid" && c["border" + k + "Color"].replace(/\s/g, "") === "rgb(222,222,222)"; if (!ok) fund.push(String(e.className).split(/\s+/).slice(0, 2).join(".") + " " + k.toLowerCase() + " " + c["border" + k + "Width"] + " " + c["border" + k + "Color"].replace(/\s/g, "")); }); });
var u = fund.filter(function (x, i) { return fund.indexOf(x) === i; });
T(fl.length >= 10 && !u.length, W + ": " + u.length + " flisesider uden 1 px grå ramme #DEDEDE (" + fl.length + " fliser målt): " + u.slice(0, 6).join(" · "));
})();

(function () {
var rIdag = [].filter.call(rod.querySelectorAll(".hf-idag .hf-rk"), synlig), rKop = [].filter.call(rod.querySelectorAll(".hf-kop .hf-rk"), synlig);
KF = typeof kalflTil === "function" && kalflTil();
var kfT = function (x) { return ssEr(x) && typeof kalflStoryTitel === "function" ? kalflStoryTitel(x) : storStart(titelVis(x.titel)); };
var rk = function (l, id) { var x = (IDEER || []).filter(function (i) { return i.id === id; })[0]; var t = x ? (KF ? kfT(x) : storStart(titelVis(x.titel))) : "?"; return l.filter(function (r) { var b = r.querySelector(".hf-rt b") || {}; return ren(KF ? ((b.getAttribute && b.getAttribute("data-hel")) || b.textContent) : b.textContent) === ren(t); })[0]; };
var chs = function (r) { return r ? [].map.call(r.querySelectorAll(".hf-ch"), function (c) { return ren(c.textContent); }) : []; };

var FORMAT = /\b(Reel|Kort reel|Kort-reel|Karrusel|Billede|Video)\b/;
var forv = function (id) { var x = (IDEER || []).filter(function (i) { return i.id === id; })[0], story = ssEr(x); return { story: story, typ: story ? "Story" : "Opslag", hv: huHvemTekst(x), t: ren(storStart(titelVis(x.titel))), st: story ? storyStatusVis(x) : statusVisNavn(x.status), n: story ? (x.brief.storyserie || []).filter(function (e) { return e && (String(e.t || e.q || e.m || "").trim() || (Array.isArray(e.s) && e.s.some(function (v) { return String(v || "").trim(); }))); }).length : 0, sj: (!story && x.soejle) ? soejleVis(x.soejle) : "" }; };
var som = function (r, id, nav) {
T(!!r, W + ": rækken " + id + " mangler under »" + nav + "«"); if (!r) return;
var f = forv(id), et = r.querySelector(".hf-et"), ev = r.querySelector(".hf-et-v"), b = r.querySelector(".hf-rt b"), sl = r.querySelector(".hf-stl"), ch = r.querySelector(".hf-chs");
T(!!ev && ren(ev.textContent) === f.typ && getComputedStyle(ev).textTransform === "uppercase", W + ": typen i etiketten i »" + nav + "« er ikke »" + f.typ.toUpperCase() + "« i versaler");
T(!!et && ren(et.innerText) === f.typ.toUpperCase() + (f.hv ? " · " + f.hv : ""), W + ": etiketten i »" + nav + "« er »" + (et ? ren(et.innerText) : "") + "« (skal »" + f.typ.toUpperCase() + (f.hv ? " · " + f.hv : "") + "«)");
T(!!et && getComputedStyle(et).textTransform === "none", W + ": personens navn står med versaler i »" + nav + "«");
if (KF) { var xk = (IDEER || []).filter(function (i) { return i.id === id; })[0]; var kfe = KFKLIP(b, kfT(xk), W + " KALFLISER »" + nav + "«"); T(!kfe.length, kfe.join(" · ")); if (f.story) T(ren((b.getAttribute("data-hel")) || b.textContent) === ren(kfT(xk)) && ren(kfT(xk)) !== f.t, W + ": KALFLISER: storyens titel i »" + nav + "« er ikke skabelonens navn (»" + ren(b.textContent) + "«)"); }
else T(ren(b.textContent) === f.t && b.getBoundingClientRect().height <= 21 && getComputedStyle(b).whiteSpace === "nowrap", W + ": titlen i »" + nav + "« står ikke på én linje");
if (KF && f.story) T(!!sl && ren(sl.textContent).indexOf(f.st) === -1 && !/Ikke startet|Planlagt|Klar til post|Postet|Målt/.test(sl.textContent), W + ": KALFLISER: der står status på storyen i »" + nav + "« (" + (sl ? ren(sl.textContent) : "ingen linje") + ")");
else T(!!sl && ren(sl.textContent).indexOf(f.st) === 0, W + ": status under titlen i »" + nav + "« er »" + (sl ? ren(sl.textContent) : "") + "« (skal begynde med »" + f.st + "«)");
T(!sl || !f.hv || ren(sl.textContent).indexOf(f.hv) === -1, W + ": personens navn står to gange i »" + nav + "«");
if (f.story) T(f.n ? (!!sl && ren(sl.textContent).indexOf(f.n + (f.n === 1 ? " story" : " stories")) > -1) : !/\d+ stor/.test(sl ? sl.textContent : ""), W + ": antallet i den udfyldte story i »" + nav + "« mangler (" + (sl ? ren(sl.textContent) : "") + ")");
T(chs(r).join("|") === (f.sj ? f.sj : ""), W + ": chips i »" + nav + "« er »" + chs(r).join(", ") + "« (skal »" + f.sj + "«)");
T(chs(r).indexOf(f.t) === -1, W + ": storyens titel står i en chip i »" + nav + "«");
T(!FORMAT.test(ren(r.querySelector(".hf-rt").innerText)), W + ": formatet står i rækken i »" + nav + "« (" + ren(r.querySelector(".hf-rt").innerText) + ")");
var ys = [et, b, sl, ch].filter(Boolean).map(function (e) { return e.getBoundingClientRect(); });
T(ys.every(function (q, i) { return i === 0 || q.top >= ys[i - 1].bottom - 1; }), W + ": linjerne i »" + nav + "« står ikke som etiket · titel · status · søjle");
var fs = function (e) { return e ? getComputedStyle(e).fontSize + "/" + getComputedStyle(e).fontFamily.split(",")[0].replace(/"/g, "") : ""; }; T(fs(et) === "12.5px/Poppins" && fs(sl || et) === "12.5px/Poppins" && fs(b) === "15px/Poppins", W + ": skriften i »" + nav + "« er " + fs(et) + " · " + fs(b) + " · " + fs(sl));
var bd = getComputedStyle(r); T(bd.borderTopColor.replace(/\s/g, "") === "rgb(222,222,222)" && bd.boxShadow !== "none", W + ": rækken i »" + nav + "« har ikke grå ramme og skygge");
};
som(rk(rIdag, "hjovk-sidag"), "hjovk-sidag", "I dag (story)"); som(rk(rIdag, "hjovk-idag"), "hjovk-idag", "I dag"); som(rk(rKop, "hjovk-kar"), "hjovk-kar", "Kommende opslag"); som(rk(rKop, "hjovk-lang"), "hjovk-lang", "Kommende opslag (lang titel)");
var iS = rIdag.indexOf(rk(rIdag, "hjovk-sidag")), iO = rIdag.indexOf(rk(rIdag, "hjovk-idag")); T(iS > -1 && iO > -1 && iS > iO, W + ": storyen står ikke efter opslaget i »I dag« (opslag " + iO + ", story " + iS + ")");

var hI0 = [].filter.call(rod.querySelectorAll(".hf-idag .hf-dh"), synlig)[0], dB = Math.max.apply(null, [].filter.call(rod.querySelectorAll(".hf-strib .hf-dag"), synlig).map(function (d) { return d.getBoundingClientRect().bottom; }));
if (hI0) { var gI = Math.round(hI0.getBoundingClientRect().top - dB); T(Math.abs(gI - 20) <= 1, W + ": " + gI + " px fra datofliserne til »I dag« (skal 20)"); }
var st = rk(rIdag, "hjovk-sidag"); if (st && !KF) T(!!st.querySelector(".hf-sym circle[stroke-dasharray]"), W + ": dagens story har ikke Kalenderens stiplede story-symbol");
if (st && KF) { var sgS = function (el) { return el ? [].map.call(el.children, function (c) { return c.tagName.toLowerCase() + "(" + [].map.call(c.attributes, function (a) { return a.name + "=" + a.value; }).sort().join(",") + ")"; }).join("|") : ""; }, ny = document.createElementNS("http://www.w3.org/2000/svg", "svg"); ny.innerHTML = (typeof TOEM_IK !== "undefined" && TOEM_IK.story) || "x"; var symFra = function (sv) { var u = sv && sv.children.length === 1 && sv.querySelector(":scope > use"); if (!u) return sv; var id = String(u.getAttribute("href") || u.getAttribute("xlink:href") || "").replace(/^#/, ""), s = id && document.getElementById(id); return (s && s.tagName.toLowerCase() === "symbol" && s.getAttribute("viewBox") === sv.getAttribute("viewBox")) ? s : sv; };   /* KALFL-SKIFT 31/12: et fælles <symbol> via <use> tjekkes på symbolets egen tegning — samme krav (samme elementer og attributter som TOEM_IK.story, samme viewBox) */ var sv = st.querySelector(".hf-sym svg"); T(!!sv && sgS(symFra(sv)) === sgS(ny) && sgS(ny) !== "", W + ": KALFLISER: dagens story har ikke appens eget story-symbol (TOEM_IK.story)"); }
T(!rKop.some(function (r) { return /story|Opbygning til deling/i.test(r.textContent); }), W + ": en story står under »Kommende opslag«");
var lin = rod.querySelector(".hf-dsg .hf-dsg-lin"), dd = rod.querySelector(".hf-dsg .hf-dd"), pc = [].filter.call(rod.querySelectorAll(".hf-dsg .hf-pchip"), synlig);
T(!!lin && !!dd && lin.contains(dd), W + ": rullemenuen i »Det skal gøres« står ikke på chipslinjen");
if (dd && pc.length) { var a1 = dd.getBoundingClientRect(), p1 = pc[0].getBoundingClientRect(), pS = pc[pc.length - 1].getBoundingClientRect(), fl = dd.closest(".hf-ovk-fl").getBoundingClientRect();
T(Math.abs((a1.top + a1.bottom) / 2 - (p1.top + p1.bottom) / 2) <= 1, W + ": rullemenuen og chipsene står ikke på samme linje");
T(Math.abs(a1.height - p1.height) <= 1, W + ": rullemenuen er " + Math.round(a1.height) + " høj, chipsene " + Math.round(p1.height));
T(a1.left >= pS.right && fl.right - a1.right <= 30, W + ": rullemenuen står ikke til højre for chipsene");
T(a1.width <= 200, W + ": rullemenuen er " + Math.round(a1.width) + " bred (skal være smal)");
var under = rod.querySelector(".hf-dsg .hf-dsg-lin + .hf-liste, .hf-dsg .hf-dsg-lin + .hf-tom"); T(!!under && under.getBoundingClientRect().top >= a1.bottom, W + ": opgaverne står ikke under chipslinjen"); }

var sig1 = stribSig(rod), dagB1 = dagB(rod); if (dagB0.every(function (w) { return w >= 44; })) T(dagB1.join(",") === dagB0.join(","), W + ": datofliserne har skiftet bredde (" + dagB0.join(",") + " → " + dagB1.join(",") + ")"); T(sig1 === dagSig0, W + ": datofliserne har ændret design (" + dagSig0.slice(0, 160) + " → " + sig1.slice(0, 160) + ")");
var dg = [].filter.call(rod.querySelectorAll(".hf-strib .hf-dag"), synlig);
T(![].some.call(rod.querySelectorAll(DF() + " i"), function (x) { return synlig(x) && /^(Jan|Feb|Mar|Apr|Maj|Jun|Jul|Aug|Sep|Okt|Nov|Dec)$/.test(ren(x.textContent)); }), W + ": en datobrik skriver måneden som »Dec« (skal være dansk, fx »dec.«)");
var DAG3 = ["Søn", "Man", "Tir", "Ons", "Tor", "Fre", "Lør"], MDK = /^(jan\.|feb\.|mar\.|apr\.|maj|jun\.|jul\.|aug\.|sep\.|okt\.|nov\.|dec\.)$/;
var dbS = function (x) { var k = [].slice.call(x.children), c = function (e) { var g = getComputedStyle(e); return e.tagName + "/" + g.fontSize + "/" + g.lineHeight + "/" + g.color + "/" + g.fontWeight; }, q = x.getBoundingClientRect(), g = getComputedStyle(x); return k.map(c).join(" ") + " | " + Math.round(q.width) + "x" + Math.round(q.height) + " " + g.borderTopColor + " " + g.borderRadius + " " + (g.boxShadow !== "none"); };
var dbE = [].filter.call(rod.querySelectorAll(".hf-kop " + DF() + ", .hf-kaf " + DF()), synlig);
T(dbE.length >= 2 && rod.querySelector(".hf-kaf " + DF()) && rod.querySelector(".hf-kop " + DF()), W + ": datofliserne i Kommende opslag og Kommende aftaler mangler (" + dbE.length + ")");
dbE.forEach(function (x) { var k = x.children, t = [].map.call(k, function (e) { return ren(e.textContent); }); T(k.length === 3 && DAG3.indexOf(t[0]) > -1 && /^\d{1,2}$/.test(t[1]) && MDK.test(t[2]) && k[0].getBoundingClientRect().top < k[1].getBoundingClientRect().top && k[1].getBoundingClientRect().top < k[2].getBoundingClientRect().top, W + ": datoflisen er ikke ugedag · dato · måned på dansk (" + t.join(" ") + ")"); });
T(dbE.every(function (x) { return dbS(x) === dbS(dbE[0]); }), W + ": datofliserne i Kommende opslag og Kommende aftaler er ikke samme element (" + dbE.map(dbS).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(" ≠ ") + ")");
T(!dg.some(function (d) { return [].some.call(d.querySelectorAll("span"), function (x) { return /^(Jan|Feb|Mar|Apr|Maj|Jun|Jul|Aug|Sep|Okt|Nov|Dec)$/.test(ren(x.textContent)); }); }), W + ": datofliserne skriver måneden som »Dec« (skal være dansk, fx »dec.«)");
T(dg.every(function (d) { var sp = d.querySelectorAll("span"), b1 = d.querySelector("b"); if (sp.length < 2 || !b1) return false; var a = sp[0].getBoundingClientRect(), bb = b1.getBoundingClientRect(), m = sp[1].getBoundingClientRect(), dr = d.getBoundingClientRect(), cx = dr.left + dr.width / 2;
return getComputedStyle(sp[0]).fontSize === "13px" && getComputedStyle(b1).fontSize === "18px" && Math.abs((bb.top - a.bottom) - (m.top - bb.bottom)) <= 1 && [a, bb, m].every(function (q) { return Math.abs(q.left + q.width / 2 - cx) <= 1.5; }); }), W + ": teksten i datofliserne står ikke roligt centreret (13/18, ens luft)");
})();

if (tlf) {
var vis = [].filter.call(rod.querySelectorAll(".hf-blok.hf-ovk"), synlig).sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
var rf = vis.map(function (x) { return ren((x.querySelector(".hf-dh") || {}).textContent); });
T(rf.join("|") === "I dag|Kommende opslag|Kommende aftaler|Det skal gøres", W + ": rækkefølgen er " + rf.join(" · ") + " (skal I dag · Kommende opslag · Kommende aftaler · Det skal gøres)");
vis.forEach(function (x, i) {
var nav = ren((x.querySelector(".hf-dh") || {}).textContent), f = x.querySelector(".hf-ovk-fl"), rk = [].filter.call(x.querySelectorAll(".hf-liste > .hf-rk"), synlig), fc = f ? getComputedStyle(f) : null;
var ydre = !!fc && (fc.boxShadow !== "none" || alfa(fc.backgroundColor) > 0.5);
if (rk.length === 1) { T(!ydre, W + ": »" + nav + "« har én række, men står stadig i en ydre flise"); T(getComputedStyle(rk[0]).boxShadow !== "none", W + ": rækken i »" + nav + "« har ingen skygge"); }
if (rk.length >= 2) { T(ydre, W + ": »" + nav + "« har " + rk.length + " rækker uden ydre flise"); for (var j = 1; j < rk.length; j++) { var g = Math.round(rk[j].getBoundingClientRect().top - rk[j - 1].getBoundingClientRect().bottom); T(Math.abs(g - 12) <= 1, W + ": " + g + " px mellem rækkerne i »" + nav + "« (skal 12)"); } }
rk.forEach(function (r) { var k = r.querySelector(":scope > .hf-dato, :scope > .hf-sym"); if (k) { var kr = k.getBoundingClientRect(); T(Math.abs(kr.width - 64) <= 1 && Math.abs(kr.height - 64) <= 1, W + ": brikken i »" + nav + "« er " + Math.round(kr.width) + "×" + Math.round(kr.height) + " (skal 64)"); } });
if (i > 0) { var forr = vis[i - 1], bund = Math.max.apply(null, [].map.call(forr.querySelectorAll("*"), function (e) { return synlig(e) ? e.getBoundingClientRect().bottom : 0; }).concat([forr.getBoundingClientRect().bottom])), h = x.querySelector(".hf-dh").getBoundingClientRect().top;
var ga = Math.round(h - forr.getBoundingClientRect().bottom); T(Math.abs(ga - 28) <= 2, W + ": " + ga + " px fra »" + rf[i - 1] + "« ned til »" + nav + "« (skal 28)"); }
});
}
/* DATOFLISENS STØRRELSE PÅ TELEFONEN MED KALFLISER TÆNDT (Chef 30/12, skærpelse): linjen ovenfor måler kun .hf-dato/.hf-sym (64×64, slukket som i dag). Tændt skal datoFlise() kalfl-df
   i Kommende opslag og Kommende aftaler være 56×56 (±1) som på de godkendte billeder 3 og 5 — og mindst én skal være fundet, ellers måler prøven ikke størrelsen. */
if (tlf && KF) { var dfT = [].filter.call(rod.querySelectorAll(".hf-kop .hf-rk > .dato-flise.kalfl-df, .hf-kaf .hf-rk > .dato-flise.kalfl-df"), synlig);
T(dfT.length >= 1, W + ": KALFLISER tændt: ingen datoflise (kalfl-df) fundet i Kommende opslag eller Kommende aftaler på telefonen — størrelsen er ikke målt");
dfT.forEach(function (d) { var q = d.getBoundingClientRect(); T(Math.abs(q.width - 56) <= 1 && Math.abs(q.height - 56) <= 1, W + ": KALFLISER tændt: datoflisen i »" + (d.closest(".hf-kop") ? "Kommende opslag" : "Kommende aftaler") + "« er " + Math.round(q.width) + "×" + Math.round(q.height) + " (skal 56×56 som på de godkendte billeder)"); }); }

var kopR = [].filter.call(rod.querySelectorAll(".hf-kop .hf-rk"), synlig), kopT = kopR.map(function (r) { return ren((r.querySelector(".hf-rt b") || {}).textContent); });
T(kopR.length >= 2, W + ": »Kommende opslag« viser ikke prøvens opslag (" + kopT.join(", ") + ")");
T(!kopT.some(function (t) { return /Opbygning til deling|story/i.test(t); }), W + ": en story står i »Kommende opslag« (" + kopT.join(", ") + ")");
T(kopT.indexOf("PRØVE karrusel") > -1, W + ": karrusellen om 4 dage står ikke i »Kommende opslag«");
var enLinje = function (r, hvor) { var b = r.querySelector(".hf-rt b"), cs = b ? getComputedStyle(b) : null; if (!b) return; var lh = parseFloat(cs.lineHeight) || 20; T(b.getBoundingClientRect().height <= lh + 1, W + ": titlen »" + ren(b.textContent).slice(0, 24) + "« i " + hvor + " står på mere end én linje"); if (b.scrollWidth > b.clientWidth + 1) T(cs.textOverflow === "ellipsis", W + ": den lange titel i " + hvor + " slutter ikke med »…«"); };
/* DATOEN I OPSLAGETS DATOFLISE (Chef 30/12, skærpelse): med KALFLISER tændt viser hver datoflise i »Kommende opslag« opslagets egen dag (prøven skal falde ved +1 dag) */
if (KF) kopR.forEach(function (r) { var tb = r.querySelector(".hf-rt b"), df = r.querySelector(":scope > " + DF()); if (!tb || !df) return; var tt = ren(tb.getAttribute("data-hel") || tb.textContent).replace(/…$/, "");
  var x = (IDEER || []).filter(function (i) { var v = ren(titelVis ? titelVis(i.titel) : i.titel); return tt && (v === tt || v.indexOf(tt) === 0 || storStart(v).indexOf(tt) === 0); })[0];
  T(!!x, W + ": KALFLISER: opslaget »" + tt.slice(0, 24) + "« i »Kommende opslag« findes ikke i prøvens data — datoen er ikke målt");
  if (x) { var dd0 = new Date(String(x.dato).slice(0, 10) + "T12:00:00"); T(ren((df.querySelector("b") || {}).textContent) === String(dd0.getDate()), W + ": KALFLISER: datoflisen for »" + tt.slice(0, 24) + "« viser " + ren((df.querySelector("b") || {}).textContent) + ", ikke opslagets dag " + dd0.getDate()); } });
kopR.forEach(function (r) { T(!!r.querySelector(":scope > " + DF()), W + ": en række i »Kommende opslag« har ikke datobrikken"); T(!r.querySelector(".hf-sym"), W + ": symbol i »Kommende opslag«"); enLinje(r, "Kommende opslag"); });
var lang = kopR.filter(function (r) { return r.textContent.indexOf("PRØVE Sådan") > -1; })[0]; if (lang && !KF) { var lb = lang.querySelector(".hf-rt b"); T(lb.scrollWidth > lb.clientWidth, W + ": den lange titel er ikke længere end rækken — prøven måler ikke »…«"); }
if (KF) T(!!lang && /…$/.test(ren(lang.querySelector(".hf-rt b").textContent)), W + ": KALFLISER: den lange titel i »Kommende opslag« er ikke klippet med »…« — prøven måler ikke det, den skal");
if (KF && lang) { var xl = (IDEER || []).filter(function (i) { return i.id === "hjovk-lang"; })[0]; var kle = KFKLIP(lang.querySelector(".hf-rt b"), xl ? storStart(titelVis(xl.titel)) : "?", W + " KALFLISER »Kommende opslag (lang titel)«"); T(!kle.length, kle.join(" · ")); }

var kafR = [].filter.call(rod.querySelectorAll(".hf-kaf .hf-rk"), synlig), kafT = kafR.map(function (r) { return ren((r.querySelector(".hf-rt b") || {}).textContent); });
kafR.forEach(function (r) { var u = ren((r.querySelector(".hf-dato .hf-ugd") || {}).textContent), t = ren((r.querySelector(".hf-sttl") || {}).textContent); T(!u || !/(man|tirs|ons|tors|fre|lør|søn)dag/i.test(t), W + ": ugedagen står to gange i aftalerækken (" + u + " · " + t + ")"); });
T(kafR.length >= 1 && kafR.length <= 3, W + ": »Kommende aftaler« har " + kafR.length + " rækker (1–3)");
T(kafT.indexOf("Ugens contentmøde") > -1 && kafT.indexOf("Ugentlig contentplanlægning") === -1 && kafT.indexOf("Det ugentlige contentmøde") === -1, W + ": ugens contentmøde om 6 dage står ikke i »Kommende aftaler« (" + kafT.join(", ") + ")");
var m6 = kafR.filter(function (r) { return r.textContent.indexOf("Ugens contentmøde") > -1; })[0];
if (m6) { var dd = new Date(isoOm(6) + "T12:00:00"); var naar = ren((m6.querySelector(".hf-sttl, .hf-hoe") || {}).textContent); var mb = m6.querySelector(".hf-rt b"); T(mb && mb.scrollWidth <= mb.clientWidth + 1, W + ": mødets titel »Ugens contentmøde« er klippet (" + (mb ? mb.scrollWidth + "/" + mb.clientWidth : "") + ")"); T(naar === "kl. 10.00–11.00", W + ": mødets linje er »" + naar + "«, ikke »kl. 10.00–11.00« (ugedagen står i datoflisen)");
var db = m6.querySelector(":scope > " + DF()); T(!!db && ren((db.querySelector("b") || {}).textContent) === String(dd.getDate()), W + ": mødets datobrik viser ikke " + dd.getDate()); }
var dA = kafR.map(function (r) { return r.querySelector(":scope > " + DF()); }), dO = kopR.map(function (r) { return r.querySelector(":scope > " + DF()); }).filter(Boolean)[0];
T(dA.every(Boolean), W + ": en række i »Kommende aftaler« har ikke datobrikken (" + DF() + ")");
if (dO) dA.filter(Boolean).forEach(function (d) { var a = d.getBoundingClientRect(), b = dO.getBoundingClientRect(); T(d.className === dO.className && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5, W + ": datobrikken i aftalerne (" + d.className + " " + Math.round(a.width) + "×" + Math.round(a.height) + ") er ikke som i »Kommende opslag« (" + dO.className + " " + Math.round(b.width) + "×" + Math.round(b.height) + ")"); });
kafR.forEach(function (r) { enLinje(r, "Kommende aftaler"); });

var vers = [].filter.call(rod.querySelectorAll("*"), function (e) { if (!synlig(e)) return false; if (e.classList.contains("hf-et-v")) return false; var har = [].some.call(e.childNodes, function (c) { return c.nodeType === 3 && /[A-Za-zÆØÅæøå]/.test(c.nodeValue); }); if (!har) return false; var cs = getComputedStyle(e); return cs.textTransform === "uppercase" || parseFloat(cs.letterSpacing) > 0.5; });
T(!vers.length, W + ": versaler/spatiering: " + vers.slice(0, 3).map(function (e) { return "»" + ren(e.textContent).slice(0, 20) + "« [" + e.className + "]"; }).join(", "));
var roed1 = roede(); T(roed1 <= roed0, W + ": flere røde flader tændt (" + roed1 + ") end slukket (" + roed0 + ")");
var tit = [].filter.call(document.querySelectorAll("#screen3 .mb-navn"), synlig)[0];
if (tit) { var lh = parseFloat(getComputedStyle(tit).lineHeight) || parseFloat(getComputedStyle(tit).fontSize) * 1.3; T(tit.getBoundingClientRect().height <= lh * 1.5, W + ": sidens titel »" + ren(tit.textContent) + "« står på mere end én linje (" + Math.round(tit.getBoundingClientRect().height) + " px)"); }
T(document.documentElement.scrollWidth <= innerWidth, W + ": vandret rulning " + document.documentElement.scrollWidth + "/" + innerWidth);
var ude = [].filter.call(rod.querySelectorAll("*"), function (e) { if (!synlig(e) || e.closest(".hf-chs, .hf-pchips, .hf-rul")) return false; var r = e.getBoundingClientRect(); return r.right > innerWidth + 0.5 || r.left < -0.5; });
T(!ude.length, W + ": over skærmkanten: " + ude.slice(0, 3).map(function (e) { return "[" + e.className + "] " + Math.round(e.getBoundingClientRect().left) + "–" + Math.round(e.getBoundingClientRect().right); }).join(", "));
var dage = [].filter.call(rod.querySelectorAll(".hf-dag"), synlig);
var plus = [].filter.call(document.querySelectorAll("#screen3 button, #screen3 [role='button']"), function (b) { return synlig(b) && getComputedStyle(b).backgroundColor.replace(/\s/g, "") === "rgb(252,36,4)" && b.getBoundingClientRect().width >= 40 && Math.abs(b.getBoundingClientRect().width - b.getBoundingClientRect().height) < 2; })[0];
if (plus) [].filter.call(rod.querySelectorAll(".hf-pil"), synlig).forEach(function (p) { var a = p.getBoundingClientRect(), b = plus.getBoundingClientRect(); T(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom, W + ": ugepilen ligger under det røde plus"); });
T(dage.length === 7 && dage.every(function (d) { return d.scrollWidth <= d.clientWidth + 1 && d.getBoundingClientRect().width >= 44; }), W + ": datostriben er klemt (" + dage.map(function (d) { return Math.round(d.getBoundingClientRect().width); }).join(",") + ")");
var mellem = function (a, b) { return a && b ? Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom) : null; };
var fl = [].filter.call(rod.querySelectorAll(".hf-ovk-fl"), synlig);
T(fl.length === 4, W + ": " + fl.length + " fliser med overskrift over (ventede 4)");
var spalter = {}; fl.forEach(function (f) { var k = Math.round(f.getBoundingClientRect().left); (spalter[k] = spalter[k] || []).push(Math.round(f.getBoundingClientRect().width)); });
Object.keys(spalter).forEach(function (k) { var b = spalter[k]; T(Math.max.apply(null, b) - Math.min.apply(null, b) <= 1, W + ": fliserne i spalten ved " + k + " px er ikke lige brede (" + b.join(", ") + ")"); });
if (tlf) T(Object.keys(spalter).length === 1, W + ": telefonens fliser står ikke i én spalte");

if (tlf) {
var rsig = function (r) { var q = function (s) { var e = r.querySelector(s); return e ? ren(e.innerText) + "/" + getComputedStyle(e).fontSize : "-"; }, k = r.querySelector(":scope > .hf-sym, :scope > .hf-dato"), kr = k ? k.getBoundingClientRect() : null, c = getComputedStyle(r);
return [q(".hf-et"), q(".hf-et-v"), q(".hf-rt b"), q(".hf-stl"), chs(r).join(","), kr ? Math.round(kr.width) + "x" + Math.round(kr.height) : "-", c.borderTopColor.replace(/\s/g, ""), c.borderRadius, c.paddingTop + " " + c.paddingLeft].join(" ¦ "); };
var chs = function (r) { return r ? [].map.call(r.querySelectorAll(".hf-ch"), function (c) { return ren(c.textContent); }) : []; };
var fE = [].filter.call(rod.querySelectorAll(".hf-idag .hf-liste > .hf-rk"), synlig), fR = fE.map(rsig), fH = fE.map(function (r) { return r.getBoundingClientRect().height; });
try { showTab(8); } catch (e) {} await V(900); try { hjemUgeTegn(); } catch (e) {} await V(1300);
var kd = document.getElementById("kd-" + isoOm(0)), kE = kd ? [].filter.call(kd.querySelectorAll(".hf-liste > .hf-rk"), synlig) : [], kR = kE.map(rsig), kH = kE.map(function (r) { return r.getBoundingClientRect().height; });
T(kH.length === fH.length && kH.every(function (h, i) { return Math.abs(h - fH[i]) <= 1; }), W + ": rækkernes højde i Kalenderen (" + kH.map(Math.round).join(",") + ") er ikke forsidens (" + fH.map(Math.round).join(",") + ")");
T(kR.length === fR.length && kR.join(" || ") === fR.join(" || "), W + ": Kalenderens række på telefonen er ikke som forsidens: kalender [" + kR.join(" || ").slice(0, 400) + "] forside [" + fR.join(" || ").slice(0, 400) + "]");
try { showTab(3); } catch (e) {} await V(600); try { hjemUgeTegn(); } catch (e) {} await V(900); rod = rodNu() || rod;
}
try { var ct0 = document.querySelector(".content"); if (ct0) ct0.scrollTop = 0; window.scrollTo(0, 0); } catch (e) {}
var heleR = [].filter.call(document.querySelectorAll("#screen3 .hf-rk"), function (r) { if (!synlig(r)) return false; var q = r.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }).length;

MED = false; await tegn(true); var rodT = rodNu();
if (rodT) { T([].filter.call(rodT.querySelectorAll(".hf-kaf .hf-rk, .hf-kop .hf-rk"), synlig).length === 0, W + " (tom): der står rækker i de kommende afdelinger uden data");
T(document.documentElement.scrollWidth <= innerWidth, W + " (tom): vandret rulning");
var flT = [].filter.call(rodT.querySelectorAll(".hf-ovk-fl"), synlig); T(flT.length === 4, W + " (tom): " + flT.length + " fliser (ventede 4)");
var spT = {}; flT.forEach(function (f) { var k = Math.round(f.getBoundingClientRect().left); (spT[k] = spT[k] || []).push(Math.round(f.getBoundingClientRect().width)); });
Object.keys(spT).forEach(function (k) { var b = spT[k]; T(Math.max.apply(null, b) - Math.min.apply(null, b) <= 1, W + " (tom): fliserne ved " + k + " px er ikke lige brede (" + b.join(", ") + ")"); }); }
console.log("SELE HJOVK MAAL " + W + " " + (tlf ? "telefon" : "computer") + " · hele rækker i første skærm (" + innerWidth + "×" + innerHeight + "): " + heleR + " · overskrifter: " + ovs1.join(", ") + " · flisebredder: " + JSON.stringify(spalter) + " · røde flader slukket/tændt: " + roed0 + "/" + roed1 + " · versaler: " + vers.length + " · ude: " + ude.length + " · scrollWidth " + document.documentElement.scrollWidth);
}
} catch (e) { fejl.push("prøven: " + (e && e.message)); }
try { localStorage.removeItem("hjovk"); } catch (e) {} try { MED = false; data(); } catch (e) {}
console.log("SELE HJOVK " + (fejl.length ? "FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.slice(0, 8).join(" | ") : "OK " + W + " (" + n + " tjek)"));
})();
