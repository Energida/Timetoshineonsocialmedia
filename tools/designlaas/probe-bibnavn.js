/* SPÆRRE BIBNAVN (Ida 14/12 via Le Chef: »når der er et plus skal feltet nederst tilføj nyt underemne jo ikke være der!! jeg skal kunne redigere i titlerne! Fx skal jeg kunne omdøbe dit fag...«).
   Biblioteket på 390 og 1440:
   1) Ingen række »Nyt underemne« / »Ny note« / »Ny dropdown« står fremme nederst; plusset er eneste vej, og plusset åbner rækken, så Enter opretter.
   2) En afsnitstitel (»Dit fag«) rettes ved et tryk på den; en flise rettes via »Omdøb« i husets menu. Enter gemmer navnet (bib_emne.navn), intet slettes.
   3) Fliserne har ingen tom luft øverst (DEN STØRSTE REGEL): navnet står midt i fliser med lige luft over og under (højst 4 px forskel).
   Prøvedata fra probe-studioens.js (SE_DATA/SE_SIDER sættes foran i koer.sh). */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], N = 0;
  var ok = function (b, t) { N++; if (!b) fejl.push(t); };
  await V(2500);
  try { STUDIO_ENS_TIL = true; } catch (e) {}
  SE_DATA();
  var gemt = [];
  try { b2Opdater = async function (tabel, post, patch) { gemt.push(tabel + ":" + JSON.stringify(patch)); return { ok: true }; }; } catch (e) {}
  try { b2NyEmne = async function (f, n, navn, rk) { var e = { id: "ny" + Date.now(), foraelder_id: f, niveau: n, navn: navn, raekkefolge: rk }; BIB2.emner.push(e); return e; }; } catch (e) {}
  var synlig = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).display !== "none"); };
  var aabn = async function (navn) { var s = SE_SIDER.find(function (x) { return x[0] === navn; }); await s[1](); await V(1300); };
  /* 1 · ingen rækker fremme */
  var sider = ["bib-forside", "bib-doer", "bib-emne", "bib-tomt-emne"];
  for (var i = 0; i < sider.length; i++) {
    await aabn(sider[i]);
    var vis = [].filter.call(document.querySelectorAll(".se-nyrk"), synlig).map(function (r) { var x = r.querySelector("input"); return x ? x.placeholder : "?"; });
    ok(vis.length === 0, sider[i] + ": felter nederst står fremme, selvom siden har et plus: " + vis.join(" · "));
  }
  await aabn("bib-doer");
  try { bib2Plus(); } catch (e) {} await V(400);
  var rk = document.querySelector('.se-nyrk[data-se-ny="emne"]');
  ok(synlig(rk), "bib-doer: plusset åbner ikke rækken »Nyt underemne«");
  if (synlig(rk)) { var inp = rk.querySelector("input"); inp.value = "Plus-emne"; inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await V(700);
    ok(!![].find.call(document.querySelectorAll(".bb-doer"), function (x) { return x.textContent.trim() === "Plus-emne"; }), "bib-doer: Enter efter plusset oprettede ikke emnet"); }
  /* 2 · titlerne rettes direkte */
  await aabn("bib-forside");
  var antal = BIB2.emner.length;
  var sek = document.querySelector(".bib2 .bb-sek[data-node]");
  ok(!!sek, "bib-forside: ingen afsnitstitel at rette");
  if (sek) {
    var id = sek.getAttribute("data-node"); sek.click(); await V(200);
    var f = document.querySelector("input.b2-navn-ret");
    ok(!!f && document.activeElement === f, "bib-forside: et tryk på afsnitstitlen gør den ikke til et felt");
    if (f) { f.value = "Dit fag"; f.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await V(700);
      ok(b2Emne(id) && b2Emne(id).navn === "Dit fag", "bib-forside: afsnitstitlens nye navn blev ikke gemt (" + (b2Emne(id) || {}).navn + ")");
      ok(gemt.some(function (g) { return /bib_emne:\{"navn":"Dit fag"\}/.test(g); }), "bib-forside: navnet blev ikke skrevet til bib_emne");
      var s2 = document.querySelector('.bib2 .bb-sek[data-node="' + id + '"]'); ok(!!s2 && s2.textContent.trim() === "Dit fag", "bib-forside: siden viser ikke det nye navn"); }
  }
  var dor = document.querySelector(".bib2 .bb-doer[data-node]");
  if (dor) {
    var did = dor.getAttribute("data-node"); b2Omdoeb("node", did); await V(200);
    var f2 = document.querySelector("input.b2-navn-ret");
    ok(!!f2, "bib-forside: »Omdøb« på en flise giver intet felt");
    if (f2) { f2.value = "Din forretning"; f2.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await V(700);
      ok(b2Emne(did) && b2Emne(did).navn === "Din forretning", "bib-forside: flisens nye navn blev ikke gemt"); }
  }
  ok(BIB2.emner.length === antal, "bib-forside: omdøbningen ændrede antallet af emner (" + antal + " → " + BIB2.emner.length + ")");
  /* 3 · ingen tom luft øverst i fliserne */
  await aabn("bib-forside");
  [].forEach.call(document.querySelectorAll(".bib2 .bb-doer"), function (d) {
    if (!synlig(d)) return; var q = d.getBoundingClientRect(); var rg = document.createRange(); rg.selectNodeContents(d); var t = rg.getBoundingClientRect();
    var over = Math.round(t.top - q.top), under = Math.round(q.bottom - t.bottom);
    ok(Math.abs(over - under) <= 4, "bib-forside: flisen »" + d.textContent.trim() + "« har " + over + " px luft over navnet og " + under + " px under");
  });
  console.log(fejl.length ? "SELE BIBNAVN FEJL " + W + ": " + fejl.length + " af " + N + " — " + fejl.slice(0, 8).join(" ¦ ") : "SELE BIBNAVN OK " + W + ": " + N + " prøver — ingen felter nederst, plusset opretter, titler rettes og gemmes, fliser uden tom luft");
})();
