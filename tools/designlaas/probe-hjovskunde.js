/* HJOVSKUNDE · HJOVS ÆNDRER INTET PÅ KUNDENS SIDER (Le Chef 25/12: »HJOVS må IKKE ændre noget på kundens sider. Den udgave har kun Idas ja til Backstages Hjem og har ingen kundeport.«).
   Fejlen: datoFliseTil() fulgte hjOvsTil() i hele appen, så kontakten skiftede datofliserne på kundens forside, Kommende opslag, Kalenderen og Planlægning.
   Prøven, som kunde (HINGES2026) på 390 og 1440: forsiden (med Kommende opslag), Kalenderen og Planlægning tegnes med HJOVS slukket og tændt; hver datobrik
   (HTML, tekst og mål) skal være ens, og der må ikke stå en eneste .dato-flise. Prøveopslag i hukommelsen giver datobrikker at måle; intet gemmes. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], maal = [];
  var SEL = ".dato-flise, .uge-dato, .hf-dato, .kop-dato, .kop-sym, .cf-dato, .pl3-dato, .bs-datob, .bs3-tidb";
  var syn = function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  var SIDER = [["forsiden", 3, "#screen3, #screen12"], ["Kalenderen", 8, "#screen8"], ["Planlægning", 31, "#screen31"]];
  async function tegn(til) {
    HJOVS_TAENDT = til; document.documentElement.classList.toggle("hjovs", til);
    var ud = {};
    for (var i = 0; i < SIDER.length; i++) {
      var s = SIDER[i]; try { showTab(s[1]); } catch (e) {} if (s[1] === 3) { try { renderHome(); } catch (e) {} } if (s[1] === 31) { try { planDashTegn(); } catch (e) {} }
      await V(1500);
      var rod = [].filter.call(document.querySelectorAll(s[2]), syn)[0] || document.body;
      /* hver datobrik: de kendte klasser OG hvert lille element med et tal (1–31) i et <b> som barn — også Kalenderens egne dagsbrikker */
      var dato = function (e) { if (e.matches(SEL)) return true; var r = e.getBoundingClientRect(); if (r.width > 120 || r.height > 120) return false; if (!e.children.length && /^\d{1,2}\.?$/.test(e.textContent.trim())) return true;   /* computerens kalender: datoen står alene i sit element */
        return [].some.call(e.children, function (c) { return c.tagName === "B" && /^\d{1,2}$/.test(c.textContent.trim()); }); };
      ud[s[0]] = [].filter.call(rod.querySelectorAll("*"), function (e) { return syn(e) && dato(e); }).map(function (e) { var r = e.getBoundingClientRect(); return e.outerHTML.replace(/\s+/g, " ") + " | " + e.textContent.replace(/\s+/g, " ").trim() + " | " + Math.round(r.width) + "×" + Math.round(r.height) + " @" + Math.round(r.left) + "," + Math.round(r.top); });
    }
    return ud;
  }
  try {
    try { dagensKortLuk(); } catch (e) {}
    if (document.body.classList.contains("dash-mode")) fejl.push("prøven står i Backstage, ikke som kunde");
    /* HJOVSCSS (Le Chef 26/12, nedbrud hjovs-3: kundens Kalender blokerede +18 %): på kundens sider er HJOVS-reglerne aldrig aktive — ingen aktiv <style id="hjemOverskrifterOver"> og ingen html.hjovs, selv om kontakten står tændt i koden */
    var hcAktiv = [].some.call(document.styleSheets, function (ss) { try { return ss.ownerNode && ss.ownerNode.id === "hjemOverskrifterOver" && !ss.disabled; } catch (e) { return false; } });
    if (hcAktiv) fejl.push("HJOVSCSS: HJOVS-reglerne (<style id=\"hjemOverskrifterOver\">) er aktive på kundens side — de skal kun indlæses i Backstage");
    if (document.documentElement.classList.contains("hjovs")) fejl.push("HJOVSCSS: <html> har klassen hjovs på kundens side — den skal kun stå i Backstage");
    maal.push("HJOVS-CSS på kundens side " + (hcAktiv ? "aktiv" : "inaktiv"));
    var dg = function (k) { var d = new Date(); d.setDate(d.getDate() + k); return d.toLocaleDateString("sv-SE"); };
    try { (window.IDEER || IDEER).push({ id: "hk1", titel: "Gaven til ham der har alt", soejle: "Produkt", type: "Reel", status: "Planlagt", dato: dg(1) }, { id: "hk2", titel: "Bag om butikken", soejle: "Bag om", type: "Opslag", status: "Planlagt", dato: dg(2) }, { id: "hk3", titel: "Kunden fortæller", soejle: "Kunder", type: "Reel", status: "Brief i gang", dato: dg(3) }); } catch (e) {}
    var fra = await tegn(false), til = await tegn(true);
    SIDER.forEach(function (s) {
      var a = fra[s[0]] || [], b = til[s[0]] || [];
      maal.push(s[0] + " " + a.length + "/" + b.length);
      if (s[1] !== 31 && !a.length) fejl.push(s[0] + ": ingen datobrik at måle — prøven måler ikke det, den skal");
      /* KUN DEN GODKENDTE DATOFLISE (Idas klik 30/12 via Chef: »Ja, ret de to tjek«): med KALFLISER tændt må kundens side vise netop datoFlise() med klassen kalfl-df; enhver anden dato-flise falder stadig */
      b.forEach(function (x) { if (/class="dato-flise/.test(x) && !(typeof kalflTil === "function" && kalflTil() && /^<span class="dato-flise kalfl-df">/.test(x))) fejl.push(s[0] + ": HJOVS tændt tegner Backstages datoflise på kundens side: " + x.slice(0, 120)); });
      if (a.length !== b.length) fejl.push(s[0] + ": " + a.length + " datobrikker slukket, " + b.length + " tændt");
      for (var i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) { fejl.push(s[0] + ": datobrik " + (i + 1) + " skifter med HJOVS: »" + a[i].slice(0, 140) + "« → »" + b[i].slice(0, 140) + "«"); break; }
    });
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  try { HJOVS_TAENDT = true; document.documentElement.classList.add("hjovs"); } catch (e) {}   /* kontakten tilbage, som den står i koden */
  console.log("SELE HJOVSKUNDE MAAL " + B + ": " + maal.join(" · "));
  fejl.forEach(function (f) { console.log("SELE HJOVSKUNDE FEJL " + B + ": " + f); });
  console.log(fejl.length ? "SELE HJOVSKUNDE FEJL " + B + ": " + fejl.length + " fund" : "SELE HJOVSKUNDE OK " + B + ": kundens forside, Kommende opslag, Kalenderen og Planlægning er ens med HJOVS slukket og tændt (" + maal.join(" · ") + ")");
}, 2500);
