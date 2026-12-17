/* DKSWIPEYGT (ny kunde-gennemgangen 17/12 på live 3795, Le Chefs afgørelse B4): en ny YOU GOT THIS-kunde, der havde set startkortet én gang, fik »Swipe for Content Studio«,
   mens Idébanken (Content Studio) er låst til modul 7. Startkortet tegnes som hos kunden (dagensKortVis med kundens egne valg):
   - YGT med Idébanken låst, andet besøg: knappen siger »Swipe for at komme i gang«, intet »Content Studio« på kortet.
   - YGT med Idébanken låst, første besøg: »Swipe for at komme i gang«.
   - Idébanken åben (ikke låst), andet besøg: »Swipe for Content Studio« som før. Backstages eget kort (swipeTekst) er urørt. Intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, W = innerWidth;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  var k0 = "dk_set_" + String(typeof currentKode !== "undefined" ? currentKode || "" : ""), gem = null;
  try { gem = localStorage.getItem(k0); } catch (e) {}
  var orig = window.ygtBriefLaast;
  var tegn = async function (laast, set) {
    try { dagensKortLuk(); } catch (e) {} var gl = document.getElementById("dagensKort"); if (gl) gl.remove();
    window.ygtBriefLaast = function () { return laast; };
    try { if (set) localStorage.setItem(k0, "1"); else localStorage.removeItem(k0); } catch (e) {}
    dagensKortVis({ navn: "Lotte", swipe: "dagensKortToemHovedet()", foto: "dagens/kort.jpg", midt: true, citat: true, citatTekst: false });
    await V(200); return document.getElementById("dagensKort");
  };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    var d = await tegn(true, true), h = d && d.querySelector(".dk-swipe-h");
    T(!!h, "låst, andet besøg: startkortet har ingen swipe-knap ud");
    T(!!h && /Swipe for at komme i gang/.test(h.textContent), "låst, andet besøg: knappen siger »" + (h ? h.textContent.trim() : "") + "«, ikke »Swipe for at komme i gang«");
    T(!!d && !/Content Studio/.test(d.textContent), "låst, andet besøg: »Content Studio« står på startkortet, mens Idébanken er låst");
    d = await tegn(true, false); h = d && d.querySelector(".dk-swipe-h");
    T(!!h && /Swipe for at komme i gang/.test(h.textContent), "låst, første besøg: knappen siger ikke »Swipe for at komme i gang«");
    d = await tegn(false, true); h = d && d.querySelector(".dk-swipe-h");
    T(!!h && /Swipe for Content Studio/.test(h.textContent), "åben Idébank, andet besøg: knappen siger ikke længere »Swipe for Content Studio«");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  try { dagensKortLuk(); } catch (e) {} var r = document.getElementById("dagensKort"); if (r) r.remove();
  window.ygtBriefLaast = orig; try { if (gem === null) localStorage.removeItem(k0); else localStorage.setItem(k0, gem); } catch (e) {}
  console.log(fejl.length ? "SELE DKSWIPEYGT FEJL " + W + " (" + fejl.length + " af " + n + ") | " + fejl.join(" | ") : "SELE DKSWIPEYGT OK " + W + " (" + n + " tjek)");
}, 2500);
