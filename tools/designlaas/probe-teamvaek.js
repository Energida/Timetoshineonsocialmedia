/* TEAMVAEK (Ida 26/12 ordret: »jeg tror faktisk jeg har besluttet at slette og droppe den der kollegakode - teamadgang - der er ingen der bruger det!«; Le Chefs afgørelse 26/12).
   Kun LAG A — adgangen — står bag kontakten TEAM_TIL. Idas ja 26/12 via Le Chef (»vi skal have fjernet dette med kollegakoden også«, klikkortet »Ja, fjern det«): TEAM_TIL = false i koden.
   0) UDEN prøvens kontakt er teamTil() falsk (kollegakoden er væk for kunderne). Prøven slukker derefter med window.__TEAMVAEK = true og tænder selv den gamle form med false.
   Kunden er en YOU GOT THIS-prøvekunde (CURRENT_DEF sættes i prøven, prøvedata, intet gemmes, intet når serveren: fetch stubbes og tælles).
   SLUKKET: 1) Profil har intet Team-afsnit (.prof-k-team), ingen #profilTeamYgt, ingen »Teamkode« og ingen »Inviter en kollega«;
            2) kollegaKald svarer »ikke-klar« og kalder aldrig inviter-kollega; 3) »Jeg har en kode« med en YOU GOT THIS-kode (login_klar) går IKKE til teamProfilStart, men får »Log ind«-beskeden;
            4) velkomsten har intet kollega-trin (pfSkaerme for køberen, trin 0..pfAntal()); 5) »Så er du klar« siger præcis »Jeg har sendt dig en mail med din adgang. Læs den, og gem den.« (Le Chef 26/12).
   TÆNDT:   Team-afsnittet og #profilTeamYgt står, »Jeg har en kode« går til teamProfilStart, og »Så er du klar« har Idas sætning med »og din kollegakode« som i dag.
   LAG B ER UÆNDRET: briefPersonerListe(), hfPersoner(), chipsene i »Det skal gøres« (hfDsgHtml), »Hvem laver indholdet?« (briefPersonerFyld) og tildelingen (husHvemHtml) er tegn for tegn ens slukket og tændt.
   Faldt på 4006 (58c3b6d0) med kontakten sat til slukket før rettelsen; består med rettelsen. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, W = innerWidth, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var vent = async function (fn, ms) { var t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { try { if (fn()) return true; } catch (e) {} await V(150); } return false; };
  var GRUND = null, gemFetch = window.fetch, gem = {};
  try {
    await vent(function () { return typeof minProfilAaben === "function" && document.body.classList.contains("app-klar"); }, 15000);
    try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
    GRUND = Object.assign({}, CURRENT_DEF || {});
    CURRENT_DEF = Object.assign({}, GRUND, { lektion_adgang: undefined, funktioner: undefined }, { type: "kursus", forloeb: "YOU GOT THIS", alt_aabent: true });
    T(typeof erYgtTeam === "function" && erYgtTeam(), W + ": prøvekunden er ikke YOU GOT THIS (erYgtTeam)");
    /* fetch til inviter-kollega stubbes og tælles — intet når serveren */
    var kald = 0;
    window.fetch = function (u, o) { var s = String((u && u.url) || u || ""); if (s.indexOf("inviter-kollega") > -1) { kald++; return Promise.resolve(new Response(JSON.stringify({ team: [{ navn: "Test", email: "sele@test.dk", dig: true }], brugt: 1, maks: 3 }), { status: 200, headers: { "Content-Type": "application/json" } })); } return gemFetch.apply(this, arguments); };
    /* LAG B · prøvens personliste */
    try { BRIEF_PERSONER = ["Mia Prøvesen", "Test"]; BRIEF_PERSONER_KODE = String(currentKode || "").toUpperCase(); } catch (e) {}
    var lagB = async function () {
      var r = {};
      try { r.liste = JSON.stringify(briefPersonerListe()); } catch (e) { r.liste = "fejl " + e.message; }
      try { r.hf = JSON.stringify(hfPersoner()); } catch (e) { r.hf = "fejl " + e.message; }
      try { var h = hfDsgHtml(W < 900); r.chips = (String(h).match(/class="hf-pchip/g) || []).length; r.chipsTxt = (String(h).match(/class="hf-pchip[^>]*>[^<]*/g) || []).join("¦"); } catch (e) { r.chips = -1; r.chipsTxt = "fejl " + e.message; }
      try { r.hvem = String(husHvemHtml("tvk_hvem", "")); } catch (e) { r.hvem = "fejl " + e.message; }
      try {
        var tmp = document.createElement("div"); tmp.id = "tvkTmp"; tmp.style.cssText = "position:absolute;left:-9999px;top:0;width:360px;";
        var egneV = document.getElementById("briefPersonValg"), egneR = document.getElementById("briefPersonRow");
        if (!egneV) { tmp.innerHTML = '<div id="briefPersonRow"><div id="briefPersonValg"></div></div>'; document.body.appendChild(tmp); }
        if (typeof BRIEF_STATE !== "undefined" && BRIEF_STATE) gem.hvemPerson = BRIEF_STATE.hvemPerson;
        await briefPersonerFyld(); await V(100);
        var w = document.getElementById("briefPersonValg"), pr = document.getElementById("briefPersonRow");
        r.brief = (w ? w.innerHTML : "intet") + "|row:" + (pr ? pr.style.display : "-"); r.briefTxt = w ? (w.textContent || "").replace(/\s+/g, " ").trim() : "";
        if (!egneV) tmp.remove(); void egneR;
      } catch (e) { r.brief = "fejl " + e.message; r.briefTxt = ""; }
      return r;
    };
    var profil = async function () {
      try { await minProfilAaben(); } catch (e) {} await vent(function () { return document.querySelector("#tilpasSideIndhold .prof-blok"); }, 8000); await V(1200);
      var rod = document.getElementById("tilpasSideIndhold") || document.body;
      var syn = function (e) { return e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; };
      var eget = function (ord) { return [].filter.call(rod.querySelectorAll("*"), function (e) { var t = [].map.call(e.childNodes, function (c) { return c.nodeType === 3 ? c.nodeValue : ""; }).join("").trim(); return t === ord && syn(e); }).length; };
      var txt = (rod.textContent || "").replace(/\s+/g, " ");
      var tb = rod.querySelector(".prof-k-team .prof-e"); return { teamEt: tb ? (tb.textContent || "").replace(/\s+/g, " ").trim() : "", team: !!rod.querySelector(".prof-k-team"), ygt: !!document.getElementById("profilTeamYgt"), overskrift: [].filter.call(rod.querySelectorAll("*"), function (e) { return (e.textContent || "").replace(/\s+/g, " ").trim() === "Team" && syn(e); }).length, kode: /Teamkode/.test(txt), inv: /Inviter en kollega/.test(txt), jegKode: /“Jeg har en kode”/.test(txt) };
    };
    var kodeVej = async function () {
      var sp = { team: 0, show: [], err: [] }; ["teamProfilStart", "authShow", "authErr", "verifyCode"].forEach(function (k) { gem[k] = window[k]; });
      window.teamProfilStart = function () { sp.team++; }; window.authShow = function (x) { sp.show.push(x); }; window.authErr = function (x) { sp.err.push(String(x || "")); };
      window.verifyCode = async function () { return { virksomhed: "Prøvefirma", forloeb: "YOU GOT THIS", kode: "TVKTEST", login_klar: true }; };
      var cv = document.getElementById("cvCode"), cvGl = cv ? cv.value : ""; if (cv) cv.value = "TVKTEST";
      try { await custCheckCode(); } catch (e) { sp.err.push("kast: " + e.message); }
      if (cv) cv.value = cvGl;
      ["teamProfilStart", "authShow", "authErr", "verifyCode"].forEach(function (k) { window[k] = gem[k]; });
      return sp;
    };
    var klarTekst = function () {
      var PFgl = (typeof PF !== "undefined") ? PF : null, ud = "", gl = { k: window.pfKonfetti, g: window.pfKladdeGem }; window.pfKonfetti = function () {}; window.pfKladdeGem = function () {};
      try {
        PF = { trin: 3, sp: 0, pw: false, pwVis: false, ygt: true, kollega: false, mailSendt: true, navnKendt: true, butikKendt: true, mail: "sele@test.dk", f: { navn: "Test", efternavn: "Prøvesen", privat: false, kolleger: [{ navn: "", mail: "" }, { navn: "", mail: "" }] } };
        PF.trin = pfAntal(); pfTegn(); var p = document.querySelector("#pfFlow .pf-klar-p"); ud = p ? p.textContent.replace(/\s+/g, " ").trim() : "(ingen sætning)";
      } catch (e) { ud = "fejl " + e.message; }
      try { var el = document.getElementById("pfFlow"); if (el) el.remove(); document.body.classList.remove("pf-aaben"); } catch (e) {}
      window.pfKonfetti = gl.k; window.pfKladdeGem = gl.g; PF = PFgl; return ud;
    };
    var KLAR_NY = "Jeg har sendt dig en mail med din adgang. Læs den, og gem den.", KLAR_GL = "Jeg har sendt dig en mail med din adgang og din kollegakode. Læs den, og gem den.";
    var velkomst = function () {
      var PFgl = (typeof PF !== "undefined") ? PF : null, skaerme = [];
      try {
        [{ ygt: true, kollega: false }, { ygt: true, kollega: true }, { ygt: false, kollega: false }].forEach(function (x) {
          PF = { trin: 1, sp: 0, ygt: x.ygt, kollega: x.kollega, f: { privat: false, kolleger: [{ navn: "", mail: "" }, { navn: "", mail: "" }] }, navnKendt: false, butikKendt: false, pw: false };
          for (var t = 0; t <= pfAntal(); t++) skaerme = skaerme.concat(pfSkaerme(t));
        });
      } catch (e) { skaerme.push("fejl " + e.message); }
      PF = PFgl; return skaerme;
    };

    /* ── 0 · KODENS STAND: slukket for kunderne (Idas ja 26/12) ── */
    try { delete window.__TEAMVAEK; } catch (e) { window.__TEAMVAEK = undefined; }
    T(typeof teamTil === "function" && teamTil() === false, W + ": kollegakoden er ikke slukket i koden (teamTil() er " + (typeof teamTil === "function" ? teamTil() : "ikke defineret") + ") — Idas ja 26/12: TEAM_TIL = false");
    var p0 = await profil(); T(!p0.team && !p0.ygt && !p0.kode, W + ": uden prøvens kontakt står Team-afsnittet med teamkoden stadig i Profil hos YOU GOT THIS");
    var k0 = klarTekst(); T(k0 === KLAR_NY, W + ": uden prøvens kontakt står der i »Så er du klar« »" + k0 + "« — skal være præcis »" + KLAR_NY + "«");
    /* ── SLUKKET ── */
    window.__TEAMVAEK = true; kald = 0;
    var bS = await lagB();
    var pS = await profil();
    T(!pS.team, W + ": slukket står Profils Team-afsnit (.prof-k-team) stadig hos YOU GOT THIS");
    T(!pS.ygt, W + ": slukket står #profilTeamYgt (teamkode og invitationer) stadig i Profil");
    T(pS.overskrift === 0, W + ": slukket står overskriften »Team« " + pS.overskrift + " gang(e) i Profil");
    T(!pS.kode && !pS.inv && !pS.jegKode, W + ": slukket står »Teamkode«/»Inviter en kollega«/»Jeg har en kode« stadig i Profil");
    var kk = null; try { kk = await kollegaKald({ handling: "liste" }); } catch (e) { kk = { fejl: "kast " + e.message }; }
    T(kald === 0, W + ": slukket kaldte appen inviter-kollega " + kald + " gang(e)");
    T(kk && kk.fejl === "ikke-klar", W + ": slukket svarer kollegaKald ikke »ikke-klar« (" + JSON.stringify(kk).slice(0, 120) + ")");
    var kS = await kodeVej();
    T(kS.team === 0, W + ": slukket sender »Jeg har en kode« med en YOU GOT THIS-kode stadig til teamProfilStart (kollegaens oprettelse)");
    T(kS.show.indexOf("login") > -1 && kS.err.some(function (x) { return /Log ind/.test(x); }), W + ": slukket får YOU GOT THIS-koden ikke »Log ind«-beskeden (" + kS.show.join(",") + " · " + kS.err.join(" ¦ ").slice(0, 160) + ")");
    var vS = velkomst();
    T(vS.indexOf("kolleger") === -1, W + ": slukket har velkomsten et kollega-trin (" + vS.join(",") + ")");
    var kxS = klarTekst(); T(kxS === KLAR_NY, W + ": slukket står der i »Så er du klar« »" + kxS + "« — skal være præcis »" + KLAR_NY + "«");

    /* ── TÆNDT ── */
    window.__TEAMVAEK = false; kald = 0;
    var bT = await lagB();
    var pT = await profil();
    T(pT.team && pT.ygt && pT.kode, W + ": tændt mangler Profils Team-afsnit hos YOU GOT THIS (team " + pT.team + ", #profilTeamYgt " + pT.ygt + ", teamkode " + pT.kode + ")");
    T(kald >= 1, W + ": tændt hentede Profil ikke teamet (inviter-kollega kaldt " + kald + " gange)");
    var kT = await kodeVej();
    var kxT = klarTekst(); T(kxT === KLAR_GL, W + ": tændt står der i »Så er du klar« »" + kxT + "« — skal være præcis »" + KLAR_GL + "«");
    T(kT.team === 1, W + ": tændt går »Jeg har en kode« med en YOU GOT THIS-kode ikke til teamProfilStart som i dag (" + kT.team + ")");

    /* ── LAG B ens ── */
    T(bS.liste === bT.liste, W + ": personlisten er ikke ens (slukket " + bS.liste + " · tændt " + bT.liste + ")");
    T(JSON.parse(bT.liste || "[]").length >= 2, W + ": prøvens personliste har under 2 navne (" + bT.liste + ") — lag B måles ikke");
    T(bS.hf === bT.hf, W + ": chippersonerne i »Det skal gøres« er ikke ens (" + bS.hf + " · " + bT.hf + ")");
    T(bS.chips === bT.chips && bS.chipsTxt === bT.chipsTxt && bT.chips >= 3, W + ": chipsene i »Det skal gøres« er ikke ens eller mangler (slukket " + bS.chips + " · tændt " + bT.chips + ")");
    T(bS.hvem === bT.hvem, W + ": tildelingen (husHvemHtml) er ikke ens slukket og tændt");
    T(bS.brief === bT.brief && /Mia/.test(bT.briefTxt), W + ": »Hvem laver indholdet?« er ikke ens eller viser ikke personerne (slukket »" + bS.briefTxt.slice(0, 80) + "« · tændt »" + bT.briefTxt.slice(0, 80) + "«)");
    console.log("SELE TEAMVAEK INFO " + W + ": slukket " + JSON.stringify(pS) + " kode " + JSON.stringify(kS).slice(0, 200) + " · tændt " + JSON.stringify(pT) + " · lag B " + bT.liste + " chips " + bT.chips + " »" + bT.briefTxt.slice(0, 60) + "«");
  } catch (e) { fejl.push("prøven fejlede: " + e.message); }
  try { delete window.__TEAMVAEK; } catch (e) { window.__TEAMVAEK = undefined; }
  window.fetch = gemFetch; if (GRUND) CURRENT_DEF = GRUND;
  fejl.slice(0, 14).forEach(function (f) { console.log("SELE TEAMVAEK FEJL " + W + ": " + f); });
  console.log(fejl.length ? "SELE TEAMVAEK FEJLET " + fejl.length + " " + W : "SELE TEAMVAEK OK " + W + ": " + n + " tjek — slukket er Team-afsnittet, kollega-kaldet og kollegaens kodevej væk hos YOU GOT THIS; tændt som i dag; personlisten, chips og »Hvem laver indholdet?« er ens");
})();
