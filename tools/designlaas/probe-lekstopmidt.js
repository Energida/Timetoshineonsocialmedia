/* LEKSTOPMIDT — LEKTION-SKRIV (Chef 2/1): når lektion_kobl fejler midt i miKursusSkriv, viser svaret det rigtige tal læst tilbage fra basen og »Ikke alle lektioner kom med i YOU GOT THIS. Prøv igen.«
   — aldrig »0 af dem«, »ikke gemt« eller »Gemt«; kan tallet ikke læses, vises intet tal. Basen og funktionen er attrapper (samme attrap-kode som LEKTOEM). */
(async function () {
  var NAVN = "LEKSTOPMIDT";
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var T = function (ok, t) { n++; if (!ok) fejl.push(t); return !!ok; };
  /* Basen er en attrap i hukommelsen: select/insert/update/delete med eq, in og like; FEJL['tabel:op'] giver en fejl; FORSINK[tabel] forsinker svaret; en tabel sat til null findes ikke. Intet når en rigtig base. */
  var DB = {}, FEJL = {}, FORSINK = {};
  var lik = function (v, m) { return new RegExp("^" + String(m).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*") + "$").test(String(v)); };
  var fra = function (tab) {
    var q = { f: [], op: "select", data: null, single: false }, kor;
    var b = new Proxy(function () {}, { get: function (_, nm) {
      if (nm === "then") return function (ok, no) { var r = kor(), d = FORSINK[tab] || 0; return new Promise(function (res) { setTimeout(function () { res(r); }, d); }).then(ok, no); };
      if (nm === "catch" || nm === "finally") return function (fn) { return Promise.resolve(kor()); };
      return function () { var a = [].slice.call(arguments);
        if (nm === "eq") q.f.push(function (r) { return String(r[a[0]]) === String(a[1]); });
        else if (nm === "in") q.f.push(function (r) { return (a[1] || []).map(String).indexOf(String(r[a[0]])) >= 0; });
        else if (nm === "like") q.f.push(function (r) { return lik(r[a[0]], a[1]); });
        else if (nm === "insert" || nm === "upsert") { q.op = "insert"; q.data = a[0]; }
        else if (nm === "update") { q.op = "update"; q.data = a[0]; }
        else if (nm === "delete") q.op = "delete";
        else if (nm === "maybeSingle" || nm === "single") q.single = true;
        return b; }; } });
    kor = function () {
      if (FEJL[tab + ":" + q.op]) return { data: null, error: { message: "stubfejl", code: "X" } };
      var Tb = DB[tab]; if (Tb === null) return { data: null, error: { message: "Could not find the table 'public." + tab + "' in the schema cache", code: "PGRST205" } };
      if (!Tb) Tb = DB[tab] = [];
      var m = function (r) { return q.f.every(function (f) { return f(r); }); }, ud;
      if (q.op === "select") ud = Tb.filter(m);
      else if (q.op === "insert") { ud = Array.isArray(q.data) ? q.data : [q.data]; ud.forEach(function (r) { Tb.push(JSON.parse(JSON.stringify(r))); }); }
      else if (q.op === "update") { ud = Tb.filter(m); ud.forEach(function (r) { Object.assign(r, q.data); }); }
      else { ud = Tb.filter(m); DB[tab] = Tb.filter(function (r) { return !m(r); }); }
      ud = JSON.parse(JSON.stringify(ud));
      return { data: q.single ? (ud[0] || null) : ud, error: null };
    };
    return b; };
  var nulstil = function () {   /* kontoskift: appens egen nulstilling; på et træ uden LEKPRODUKT kun den gamle */
    try { nulstilBrugerCache(); } catch (e) {} };
  var hent = async function () {   /* hentningen for den aktuelle konto, som enterApp laver den */
    if (typeof kursusLektionerKlar === "function") return await kursusLektionerKlar();
    try { KURSUS_FRA_BASEN = false; } catch (e) {} return await kursusHentLektioner(); };
  var ids = function () { return (KURSUS_LEKTIONER || []).map(function (l) { return String(l.id); }); };
  var rk = function (id, modul, s, ekstra) { return Object.assign({ id: id, modul: modul, titel: "Lektion " + id, sortering: s, video_link: "https://vimeo.com/" + s }, ekstra || {}); };
  var M1 = "Modul 1 · Studio Nord", MT = "Modul 1 · TTS";
  var YGT = [rk("1-1", M1, 1), rk("1-2", M1, 2)], TTS = [rk("t-1", MT, 1), rk("t-2", MT, 2)];
  var glFrom = sb.from;
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); window.turStart = function () {}; } catch (e) {}
    sb.from = fra;
    var TILST = ["aaben", "regler"];
    for (var ti = 0; ti < TILST.length; ti++) { var tl = TILST[ti], nv = " (" + (tl === "aaben" ? "basen åben" : "reglerne tændt") + ")"; FEJL = {}; FORSINK = {};
      var gl = { MI: MI, PV: PROD_VALGT, PK: PROD_KOBL, PL: PROD_LEK, PUB: PUBLICERET, PP: PUB_PRODUKTER, pg: pubGem, me: manusEksport, ph: prodHent, kh: klipHent, hb: husBesked, mt: miTegn, rpc: sb.rpc };
      var gemt = null; pubGem = function (l) { gemt = l.slice(); }; manusEksport = function () {}; prodHent = function () {}; klipHent = function () {}; husBesked = function () {}; miTegn = function () {};
      /* databasefunktionen lektion_kobl (Chef): RPC = 'findes' rykker de følgende og indsætter efter p_efter (null = først) i én omgang og giver pladsen; gør intet, hvis koblingen findes.
         'mangler' svarer som PostgREST, når funktionen ikke findes; 'fejler' giver en fejl. */
      var RPC = "findes", RPCKALD = 0;
      sb.rpc = function (fn, a) { RPCKALD++; var svar = (function () {
        if (fn !== "lektion_kobl") return { data: null, error: { message: "ukendt", code: "PGRST202" } };
        if (RPC === "mangler") return { data: null, error: { message: "Could not find the function public.lektion_kobl(p_efter, p_lektion, p_produkt) in the schema cache", code: "PGRST202" } };
        if (RPC === "fejler" || FEJL["rpc"]) return { data: null, error: { message: "stubfejl", code: "P0001" } };
        /* som supabase/sql/trin2b-rettet.sql (sikkerhedschefen 1/1): kun admin (42501), tomme værdier afvises, findes koblingen gives dens plads, forgængeren skal være koblet,
           og en plads, der blander modulerne (id'er som 4-1), afvises */
        if (RPC === "ikke-admin") return { data: null, error: { message: "Kun administratorer.", code: "42501" } };
        if (!String((a && a.p_produkt) || "") || !String((a && a.p_lektion) || "")) return { data: null, error: { message: "Produkt eller lektion mangler.", code: "P0001" } };
        var pl = DB.produkt_lektioner = DB.produkt_lektioner || [], mine = pl.filter(function (x) { return x.produkt_id === a.p_produkt; });
        var fandt = mine.filter(function (x) { return String(x.lektion_id) === String(a.p_lektion); })[0]; if (fandt) return { data: Number(fandt.sortering), error: null };
        var ef = a.p_efter ? mine.filter(function (x) { return String(x.lektion_id) === String(a.p_efter); })[0] : null;
        if (a.p_efter && !ef) return { data: null, error: { message: "Lektionen " + a.p_efter + " er ikke koblet på " + a.p_produkt + ".", code: "P0001" } };
        var plads = ef ? Number(ef.sortering) + 1 : 1, NUMR = /^(\d+)-(\d+)$/;
        if (NUMR.test(String(a.p_lektion))) { var mm = parseInt(String(a.p_lektion).split("-")[0], 10);
          if (mine.some(function (x) { var mx = NUMR.test(String(x.lektion_id)) ? parseInt(String(x.lektion_id).split("-")[0], 10) : null; return mx !== null && ((Number(x.sortering) < plads && mx > mm) || (Number(x.sortering) >= plads && mx < mm)); }))
            return { data: null, error: { message: "Plads " + plads + " passer ikke til modulet for lektionen " + a.p_lektion + ".", code: "P0001" } }; }
        mine.forEach(function (x) { if (Number(x.sortering) >= plads) x.sortering = Number(x.sortering) + 1; });
        pl.push({ produkt_id: a.p_produkt, lektion_id: String(a.p_lektion), sortering: plads }); return { data: plads, error: null }; })();
        return Promise.resolve(JSON.parse(JSON.stringify(svar))); };
      var yg = function () { return (DB.produkt_lektioner || []).filter(function (r) { return r.produkt_id === "yougotthis"; }); };
      var nul = function () { return (DB.produkt_lektioner || []).filter(function (r) { return !(Number(r.sortering) >= 1); }).map(function (r) { return r.produkt_id + "|" + r.lektion_id; }); };
      var lekt = [rk("1-1", M1, 11), rk("1-2", M1, 12), rk("1-3", M1, 13), rk("3-8", M1, 38), rk("4-1", M1, 41), rk("4-2", M1, 42), rk("9-1", M1, 91), rk("t-1", MT, 101), rk("t-2", MT, 102), rk("t-3", MT, 103)];
      var nyDB = function (pl) { DB = { lektioner: JSON.parse(JSON.stringify(lekt)), produkt_lektioner: JSON.parse(JSON.stringify(pl)), lektion_oevelser: [], kode_produkter: tl === "aaben" ? null : [] }; };
      var YGK = [{ produkt_id: "yougotthis", lektion_id: "1-1", sortering: 1 }, { produkt_id: "yougotthis", lektion_id: "1-2", sortering: 2 }, { produkt_id: "yougotthis", lektion_id: "4-1", sortering: 3 }, { produkt_id: "tts", lektion_id: "t-1", sortering: 1 }];
      try {
        /* LEKSTOPMIDT (Chef 2/1): lektion_kobl fejler på kald 2 i miKursusSkriv — svaret viser det rigtige tal, læst tilbage fra basen, og »Ikke alle lektioner kom med i YOU GOT THIS. Prøv igen.«;
           aldrig »0 af dem«, »ikke gemt« eller »Gemt«. Kan tallet ikke læses tilbage, vises intet tal. Uden fejl: hele planen og intet »Noget gik galt«. */
        var plan = function (ids2) { return { skriv: ids2.map(function (x, i) { return { id: x, modul: M1, titel: "Lektion " + x, sortering: i + 1 }; }), flyt: [], hjemloes: [], udenfor: [] }; };
        var PL5 = ["1-1", "1-2", "1-3", "3-8", "4-1"], TEKST = "Ikke alle lektioner kom med i YOU GOT THIS. Prøv igen.";
        var rpc0 = sb.rpc, HALV = -1, KALDT = 0, LAESFEJL = false;
        sb.rpc = function (fn, a) { if (fn === "lektion_kobl" && HALV >= 0 && KALDT++ >= HALV) { if (LAESFEJL) FEJL["produkt_lektioner:select"] = true; return Promise.resolve({ data: null, error: { message: "stubfejl halvvejs", code: "P0001" } }); } return rpc0(fn, a); };
        var svar = function () { var d = document.createElement("div"); d.innerHTML = String((MI && MI.svar) || ""); return d.textContent.replace(/\s+/g, " ").trim(); };
        var antal = function () { var m = svar().match(/(\d+) af dem ligger i YOU GOT THIS/); return m ? Number(m[1]) : null; };
        /* a · kald 2 fejler */
        nyDB(YGK); HALV = 1; KALDT = 0; MI = { kplan: plan(PL5), koerer: false }; await miKursusSkriv(); HALV = -1;
        var rigtigt = yg().filter(function (r) { return PL5.indexOf(String(r.lektion_id)) >= 0 && Number(r.sortering) >= 1; }).length;
        T(antal() === rigtigt && rigtigt === 4, "stop midtvejs" + nv + ": svaret siger " + antal() + " af dem i YOU GOT THIS, basen har " + rigtigt + " (»" + svar().slice(0, 160) + "«)");
        T(svar().indexOf(TEKST) >= 0, "stop midtvejs" + nv + ": »" + TEKST + "« står ikke i svaret (»" + svar().slice(0, 160) + "«)");
        T(!/ikke gemt/i.test(svar()) && !/(^|[^a-zæøå])gemt\b/i.test(svar().replace(/ikke gemt/ig, "")), "stop midtvejs" + nv + ": svaret siger »ikke gemt« eller »Gemt« (»" + svar().slice(0, 160) + "«)");
        /* b · kald 2 fejler, og tallet kan ikke læses tilbage */
        nyDB(YGK); HALV = 1; KALDT = 0; LAESFEJL = true; MI = { kplan: plan(PL5), koerer: false }; await miKursusSkriv(); HALV = -1; LAESFEJL = false; FEJL = {};
        T(antal() === null && !/\b0 af dem\b/.test(svar()), "tallet kan ikke læses" + nv + ": svaret viser alligevel et tal (»" + svar().slice(0, 160) + "«)");
        T(svar().indexOf(TEKST) >= 0 && !/ikke gemt/i.test(svar()), "tallet kan ikke læses" + nv + ": »" + TEKST + "« mangler, eller der står »ikke gemt« (»" + svar().slice(0, 160) + "«)");
        /* c · uden fejl */
        nyDB(YGK); MI = { kplan: plan(PL5), koerer: false }; await miKursusSkriv();
        T(antal() === 5 && svar().indexOf("Noget gik galt") < 0, "uden fejl" + nv + ": svaret er ikke »5 af dem« uden fejl (»" + svar().slice(0, 160) + "«)");
        sb.rpc = rpc0;
      } finally {
        MI = gl.MI; PROD_VALGT = gl.PV; PROD_KOBL = gl.PK; PROD_LEK = gl.PL; PUBLICERET = gl.PUB; PUB_PRODUKTER = gl.PP; pubGem = gl.pg; manusEksport = gl.me; prodHent = gl.ph; klipHent = gl.kh; husBesked = gl.hb; miTegn = gl.mt; sb.rpc = gl.rpc;
        try { bsFlytLuk(); } catch (e) {} try { const m = document.getElementById("bsFlytMenu"); if (m) m.style.display = "none"; } catch (e) {}
      }
    }
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  try { sb.from = glFrom; } catch (e) {}
  var ud = fejl.length ? "SELE " + NAVN + " FEJL " + innerWidth + " (" + fejl.length + " fund af " + n + " tjek) | " + fejl.slice(0, 10).join(" | ") : "SELE " + NAVN + " OK " + innerWidth + ": " + n + " tjek";
  console.log("@@" + ud); console.log(ud);
})();
