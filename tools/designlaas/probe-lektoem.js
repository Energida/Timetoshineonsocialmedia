/* LEKTOEM — lektioner pr. produkt (K10; Chef 1/1): Backstage kan ikke tømme et forløb ved en fejl, og en ny kobling lægges efter forgængeren med databasefunktionen lektion_kobl
   (rykker de følgende; aldrig plads 0). miKursusSkriv (vagten allerførst: id'er fra modulnummeret, manglende koblet lektion, anden titel — 0 skrivninger; fejl midt i, tom plan, funktionen mangler; aldrig en kobling fjernet); lekForg på basens 90 rigtige id'er med sortering pr. modul (ny 5-8, ny første i et modul, id uden tal, uden sortering); lektion_kobl som trin2b-rettet.sql (ikke admin, blandede moduler); Udgiv opretter en lektion uden video skjult og gør aldrig en skjult lektion synlig — fire veje, og kvitteringen siger aldrig »Kunderne ser nu« om en skjult, miRydSkriv (koblet lektion, koblinger ulæselige), fluebenene (uden luft, funktionen
   mangler/fejler, sidste lektion, modul), pubProdToggle (koblinger ikke hentet, sluk) og kbuProdKobl (4-1 efter 3-8 på plads 22, funktionen mangler/fejler). Basen og funktionen er attrapper. */
(async function () {
  var NAVN = "LEKTOEM";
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
        /* 0 · LEKTION-BYGKURSUS-OVERSKRIVER (Chef 1/1, målt i basen): Modul k har id'erne (k+1)-x — Modul 2 = 3-x, Modul 3 = 4-1…4-5, Modul 10 = 11-x — og 90 koblinger på 1–90.
           En plan med id'er lavet af modulnummeret (3-1 for Modul 3), en plan uden en koblet lektion og en plan med en anden titel end basens må intet skrive: 0 skrivninger
           i lektioner, lektion_oevelser og produkt_lektioner, og lektion_kobl kaldes ikke. */
        var ANT = [9, 9, 9, 5, 9, 9, 9, 8, 8, 8, 7], RL = [], RK = [], sN = 0;
        ANT.forEach(function (a, m) { for (var j = 1; j <= a; j++) { sN++; RL.push({ id: (m + 1) + "-" + j, modul: "Modul " + m, titel: "Titel M" + m + "." + j, sortering: sN }); RK.push({ produkt_id: "yougotthis", lektion_id: (m + 1) + "-" + j, sortering: sN }); } });
        var rigtigDB = function () { DB = { lektioner: JSON.parse(JSON.stringify(RL)), produkt_lektioner: JSON.parse(JSON.stringify(RK)), lektion_oevelser: [{ lektion_id: "4-1", spm: ["Shinemanager"] }, { lektion_id: "3-1", spm: ["Modul 2"] }], kode_produkter: tl === "aaben" ? null : [] }; };
        var SKRIV = {}, glFra2 = sb.from; sb.from = function (t) { var b = glFra2(t); return new Proxy(b, { get: function (o, nm2) { if (["insert", "update", "delete", "upsert"].indexOf(nm2) >= 0) SKRIV[t] = (SKRIV[t] || 0) + 1; return o[nm2]; } }); };
        var skrevetI = function () { return Object.keys(SKRIV).filter(function (t) { return SKRIV[t]; }).map(function (t) { return t + " " + SKRIV[t]; }).join(", "); };
        var rigtigPlan = function () { return { skriv: RL.map(function (x) { return { id: x.id, modul: x.modul, titel: x.titel, sortering: x.sortering }; }), flyt: [], hjemloes: [], udenfor: [] }; };
        var tilfaelde = [
          ["id'er lavet af modulnummeret (3-1 for Modul 3, Modul 10 = 10-x)", function () { var pl = { skriv: [], flyt: [{ fra: "4-1", til: "3-1" }], hjemloes: [{ id: "11-1" }], udenfor: [] }; ANT.forEach(function (a, m) { for (var j = 1; j <= a; j++) pl.skriv.push({ id: m + "-" + j, modul: "Modul " + m, titel: "Titel M" + m + "." + j, sortering: pl.skriv.length + 1 }); }); return pl; }],
          ["planen mangler den koblede 11-2", function () { var pl = rigtigPlan(); pl.skriv = pl.skriv.filter(function (x) { return x.id !== "11-2"; }); pl.flyt = [{ fra: "4-1", til: "4-2" }]; return pl; }],
          ["3-2 har en anden titel i planen end i basen", function () { var pl = rigtigPlan(); pl.skriv.forEach(function (x) { if (x.id === "3-2") x.titel = "Titel M3.2"; }); return pl; }]];
        for (var tf = 0; tf < tilfaelde.length; tf++) { rigtigDB(); SKRIV = {}; RPCKALD = 0; var foerL = JSON.stringify(DB.lektioner), foerK = JSON.stringify(DB.produkt_lektioner), foerO = JSON.stringify(DB.lektion_oevelser);
          MI = { kplan: tilfaelde[tf][1](), koerer: false }; await miKursusSkriv();
          T(!skrevetI() && !RPCKALD && JSON.stringify(DB.lektioner) === foerL && JSON.stringify(DB.produkt_lektioner) === foerK && JSON.stringify(DB.lektion_oevelser) === foerO,
            "miKursusSkriv" + nv + ": " + tilfaelde[tf][0] + " — der blev skrevet (" + (skrevetI() || "ingen kald") + (RPCKALD ? ", lektion_kobl " + RPCKALD : "") + "; 4-1 hedder nu »" + ((DB.lektioner.filter(function (x) { return x.id === "4-1"; })[0] || {}).titel) + "«, " + DB.produkt_lektioner.filter(function (x) { return /^11-/.test(x.lektion_id); }).length + " af 7 fra Modul 10 koblet)"); }
        /* LEKTION-FORGAENGER-SORTERING (sikkerhedschefen 1/1): lektioner.sortering starter forfra i hvert modul (1, 2, 3 … i hvert) — forgængeren findes på modulnummeret først */
        var lokalDB = function (uden) { rigtigDB(); DB.lektioner.forEach(function (x) { x.sortering = parseInt(x.id.split("-")[1], 10); });
          if (uden) DB.produkt_lektioner = DB.produkt_lektioner.filter(function (x) { return x.lektion_id !== uden; }); };
        var forkert = [];
        for (var ix = 0; ix < RL.length; ix++) { lokalDB(); var fg = await lekForg("yougotthis", RL[ix].id), skal = ix ? RL[ix - 1].id : ""; if (fg !== skal) forkert.push(RL[ix].id + "→" + fg + " (skal " + (skal || "først") + ")"); }
        T(!forkert.length, "lekForg" + nv + ": " + forkert.length + " af 90 rigtige lektioner fik en forkert forgænger (" + forkert.slice(0, 6).join(", ") + ")");
        lokalDB("5-8"); var p57 = DB.produkt_lektioner.filter(function (x) { return x.lektion_id === "5-7"; })[0].sortering, fg58 = await lekForg("yougotthis", "5-8"), pl58 = await lekKobl("yougotthis", "5-8");
        var rk41 = DB.produkt_lektioner.filter(function (x) { return x.lektion_id === "4-1"; })[0];
        T(fg58 === "5-7" && pl58 === p57 + 1 && rk41.sortering < pl58, "lekForg" + nv + ": en ny 5-8 fik forgængeren " + fg58 + " og plads " + pl58 + " (skal 5-7 og " + (p57 + 1) + "; 4-1 står på " + rk41.sortering + ")");
        lokalDB(); DB.lektioner.push({ id: "6-0", modul: "Modul 5", titel: "Ny først", sortering: 0 }); var fg60 = await lekForg("yougotthis", "6-0");
        T(fg60 === "5-9", "lekForg" + nv + ": en ny første lektion i Modul 5 (6-0) fik forgængeren " + fg60 + " — skal være Modul 4's sidste, 5-9");
        lokalDB(); DB.lektioner.push({ id: "tts-intro", modul: "TTS", titel: "TTS", sortering: 1 }); var fgT = await lekForg("yougotthis", "tts-intro");
        T(fgT === null, "lekForg" + nv + ": et id uden tal blev blandet ind blandt de nummererede (forgænger " + fgT + ") — skal give null, så intet skrives");
        lokalDB(); DB.lektioner.push({ id: "5-99", modul: "Modul 4", titel: "uden plads", sortering: null }); var fgN = await lekForg("yougotthis", "5-99");
        T(fgN === null, "lekForg" + nv + ": en lektion uden sortering fik forgængeren " + fgN + " — rækkefølgen kan ikke afgøres, så intet må skrives");
        /* databasefunktionen afviser en plads, der blander modulerne — appen skriver intet */
        lokalDB("5-8"); var foerB = JSON.stringify(DB.produkt_lektioner), blandet = await lekKobl("yougotthis", "5-8", "2-1");
        T(blandet === null && JSON.stringify(DB.produkt_lektioner) === foerB, "lektion_kobl" + nv + ": en plads efter 2-1 for 5-8 (blandede moduler) blev ikke afvist (svar " + blandet + ")");
        /* LEKUDENVIDEO (Chef 1/1): Udgiv opretter en ny lektion uden video skjult, til videoen er på; med video er den ikke skjult */
        lokalDB(); SKRIV = {}; var oU = await kbuLekOpret("4-6", "Ny uden video", true), r46 = DB.lektioner.filter(function (x) { return x.id === "4-6"; })[0];
        T(oU === true && !!r46 && r46.skjult === true, "Udgiv" + nv + ": en ny lektion uden video blev oprettet synlig (" + JSON.stringify(r46) + ")");
        lokalDB(); var oV = await kbuLekOpret("4-6", "Ny med video", false), r46v = DB.lektioner.filter(function (x) { return x.id === "4-6"; })[0];
        T(oV === true && !!r46v && r46v.skjult !== true, "Udgiv" + nv + ": en ny lektion med video blev oprettet skjult (" + JSON.stringify(r46v) + ")");
        /* LEKUDENVIDEO via Udgiv (Chef 1/1, skærpet): Udgiv gør ALDRIG en skjult lektion synlig — »Skjul« i Studio er det samme felt — og kvitteringen siger aldrig »Kunderne ser nu«, når den er skjult.
           Fire veje: ny uden video og derefter video · »Skjul« med video · TTS-kobling · koblingerne kan ikke læses. Alle forbliver skjult (status Skjul). */
        var glU = {}, glStU = sb.storage; ["kbuO", "kbuOpgAendret", "kbuSkAendret", "kbuPopAendret", "kbuKladdeGem", "kbuTegn", "lekKladdeHent", "husKvit", "visSyncFejl"].forEach(function (q) { glU[q] = window[q]; });
        var nyVid = "https://vimeo.com/999", KVIT = [];
        window.kbuO = function () { return { titel: "4.6 · Ny lektion", beskrivelse: "", video_link: nyVid }; };
        window.kbuOpgAendret = function () { return false; }; window.kbuSkAendret = function () { return false; }; window.kbuPopAendret = function () { return false; };
        window.kbuKladdeGem = async function () {}; window.kbuTegn = async function () { KBU = { id: KBU.id, lekId: KBU.lekId, pub: null, filPub: [], filKladde: [], slet: [], hentet: false, fejl: false, under: null }; };   /* som appens kbuTegn: KBU laves om (MÅLT i browseren 1/1) */ window.lekKladdeHent = async function () {}; window.husKvit = function (t) { KVIT.push(String(t || "")); }; window.visSyncFejl = function () {};
        sb.storage = { from: function () { return { remove: async function () { return { error: null }; }, move: async function () { return { error: null }; } }; } };
        var udg = async function (video) { lokalDB(); DB.lektioner.push({ id: "4-6", modul: "Modul 3", titel: "4.6 · Ny lektion", sortering: 6, skjult: true, video_link: video });
          KBU.lekId = "4-6"; KBU.filKladde = []; KBU.filPub = []; KBU.slet = []; try { await kbuUdgiv(); } catch (e) {} await V(30); return DB.lektioner.filter(function (x) { return x.id === "4-6"; })[0]; };
        try {
          var vej = async function (hv, video, foer) { KVIT = []; var r = await (async function () { lokalDB(); DB.lektioner.push({ id: "4-6", modul: "Modul 3", titel: "4.6 · Ny lektion", sortering: 6, skjult: true, video_link: video }); if (foer) foer();
              KBU.lekId = "4-6"; KBU.filKladde = []; KBU.filPub = []; KBU.slet = []; try { await kbuUdgiv(); } catch (e) {} await V(30); FEJL = {}; return DB.lektioner.filter(function (x) { return x.id === "4-6"; })[0]; })();
            T(!!r && r.skjult === true, "Udgiv" + nv + ": " + hv + " — lektionen blev synlig ved Udgiv (" + JSON.stringify(r) + ")");
            T(!KVIT.some(function (t) { return /Kunderne ser nu/.test(t); }), "Udgiv" + nv + ": " + hv + " — kvitteringen siger »" + KVIT.join(" | ").slice(0, 120) + "«, men lektionen er skjult"); };
          await vej("ny uden video, derefter video", null);
          await vej("»Skjul« med video", "https://vimeo.com/5");
          await vej("koblet til TTS", null, function () { DB.produkt_lektioner = DB.produkt_lektioner.filter(function (x) { return x.lektion_id !== "4-6"; }).concat([{ produkt_id: "tts", lektion_id: "4-6", sortering: 1 }]); });
          await vej("koblingerne kan ikke læses", null, function () { FEJL["produkt_lektioner:select"] = true; });
          /* ny lektion uden video via Udgiv: oprettes skjult, og kvitteringen er præcis den eksisterende »Lektionen er skjult for kunderne.« — aldrig »de ser lektionen først, når« */
          KVIT = []; nyVid = ""; lokalDB(); KBU.lekId = "4-6"; KBU.filKladde = []; KBU.filPub = []; KBU.slet = []; try { await kbuUdgiv(); } catch (e) {} await V(30); nyVid = "https://vimeo.com/999";
          var n46 = DB.lektioner.filter(function (x) { return x.id === "4-6"; })[0];
          T(!!n46 && n46.skjult === true && KVIT.indexOf("Lektionen er skjult for kunderne.") >= 0 && !KVIT.some(function (t) { return /først, når/.test(t) || /Kunderne ser nu/.test(t); }),
            "Udgiv" + nv + ": ny lektion uden video — " + (n46 ? (n46.skjult === true ? "skjult" : "synlig") : "ikke oprettet") + ", kvitteringen »" + KVIT.join(" | ").slice(0, 140) + "« (skal være »Lektionen er skjult for kunderne.«)");
        } finally { Object.keys(glU).forEach(function (q) { window[q] = glU[q]; }); sb.storage = glStU; }
        /* og den rigtige plan (samme id'er og titler) skriver stadig: titler, moduler og pladser som i basen, ingen kobling fjernet */
        rigtigDB(); SKRIV = {}; MI = { kplan: rigtigPlan(), koerer: false }; await miKursusSkriv();
        T(DB.produkt_lektioner.length === 90 && DB.produkt_lektioner.every(function (x) { return x.sortering >= 1; }) && SKRIV.lektioner > 0, "miKursusSkriv" + nv + ": den rigtige plan skrev ikke, eller koblinger forsvandt (" + DB.produkt_lektioner.length + " koblinger, " + (skrevetI() || "ingen skrivninger") + ")");
        sb.from = glFra2;
        /* 1 · miKursusSkriv: indsættelsen fejler midt i — forløbet må ikke blive tomt */
        var plan = function (ids2) { return { skriv: ids2.map(function (x, i) { return { id: x, modul: M1, titel: "Lektion " + x, sortering: i + 1 }; }), flyt: [], hjemloes: [], udenfor: [] }; };
        nyDB(YGK); FEJL["produkt_lektioner:insert"] = true; RPC = "fejler"; MI = { kplan: plan(["1-1", "1-2", "1-3", "4-1"]), koerer: false }; await miKursusSkriv(); FEJL = {}; RPC = "findes";
        T(yg().length >= 3 && yg().some(function (r) { return r.lektion_id === "4-1"; }), "miKursusSkriv" + nv + ": en fejl midt i tømte forløbet (" + yg().map(function (r) { return r.lektion_id; }).join(",") + ")");
        nyDB(YGK); MI = { kplan: plan([]), koerer: false }; await miKursusSkriv();
        T(yg().length === 3, "miKursusSkriv" + nv + ": en tom plan fjernede koblinger (" + yg().length + " tilbage)");
        nyDB(YGK); RPC = "mangler"; MI = { kplan: plan(["1-1", "1-2", "1-3", "4-1"]), koerer: false }; await miKursusSkriv(); RPC = "findes";
        T(yg().some(function (r) { return r.lektion_id === "4-1"; }) && !yg().some(function (r) { return r.lektion_id === "1-3"; }), "miKursusSkriv" + nv + ": lektion_kobl mangler, men der blev skrevet eller fjernet (" + yg().map(function (r) { return r.lektion_id; }).join(",") + ")");
        nyDB(YGK); MI = { kplan: plan(["1-1", "1-2", "1-3", "4-1"]), koerer: false }; await miKursusSkriv();
        T(yg().map(function (r) { return r.lektion_id + ":" + r.sortering; }).sort().join(",") === "1-1:1,1-2:2,1-3:3,4-1:4", "miKursusSkriv" + nv + ": forløbet står ikke som planen (" + yg().map(function (r) { return r.lektion_id + ":" + r.sortering; }).join(",") + ")");
        T(DB.produkt_lektioner.some(function (r) { return r.produkt_id === "tts" && r.lektion_id === "t-1"; }), "miKursusSkriv" + nv + ": et andet produkt mistede sin kobling");
        /* 2 · miRydSkriv: en koblet lektion slettes aldrig; kan koblingerne ikke læses, slettes intet */
        nyDB(YGK); MI = { plan: { uroert: [] }, kplan: { udenfor: [{ id: "4-1", titel: "Shinemanageren" }, { id: "9-1", titel: "Gammel rest" }] }, koerer: false }; await miRydSkriv();
        T(DB.lektioner.some(function (r) { return r.id === "4-1"; }) && yg().some(function (r) { return r.lektion_id === "4-1"; }), "miRydSkriv" + nv + ": lektion 4-1, der ligger i forløbet, blev slettet");
        T(!DB.lektioner.some(function (r) { return r.id === "9-1"; }), "miRydSkriv" + nv + ": en lektion uden forløb blev ikke fjernet");
        nyDB(YGK); FEJL["produkt_lektioner:select"] = true; MI = { plan: { uroert: [] }, kplan: { udenfor: [{ id: "9-1", titel: "Gammel rest" }] }, koerer: false }; await miRydSkriv(); FEJL = {};
        T(DB.lektioner.some(function (r) { return r.id === "9-1"; }), "miRydSkriv" + nv + ": koblingerne kunne ikke læses, men der blev slettet");
        /* 3 · fluebenene: plads efter forgængeren, aldrig 0; ingen luft = intet; den sidste lektion kan ikke tages ud; et modul-flueben tømmer ikke */
        PROD_LEK = lekt.filter(function (r) { return r.modul === MT; }).map(function (r) { return Object.assign({}, r); });
        nyDB([{ produkt_id: "tts", lektion_id: "t-1", sortering: 1 }, { produkt_id: "tts", lektion_id: "t-3", sortering: 3 }]); PROD_VALGT = "tts"; PROD_KOBL = new Set(["tts|t-1", "tts|t-3"]);
        var bx = { checked: true, disabled: false }; await prodToggle("t-2", bx);
        var t2 = DB.produkt_lektioner.filter(function (r) { return r.produkt_id === "tts" && r.lektion_id === "t-2"; })[0];
        T(!!t2 && Number(t2.sortering) === 2 && RPCKALD > 0, "flueben" + nv + ": t-2 fik ikke pladsen efter t-1 via lektion_kobl (" + (t2 ? t2.sortering : "ingen kobling") + ")");
        var tts = function () { return DB.produkt_lektioner.filter(function (r) { return r.produkt_id === "tts"; }).sort(function (a, b) { return a.sortering - b.sortering; }).map(function (r) { return r.lektion_id + ":" + r.sortering; }).join(","); };
        nyDB([{ produkt_id: "tts", lektion_id: "t-1", sortering: 1 }, { produkt_id: "tts", lektion_id: "t-3", sortering: 2 }]); PROD_KOBL = new Set(["tts|t-1", "tts|t-3"]);
        bx = { checked: true, disabled: false }; await prodToggle("t-2", bx);
        T(tts() === "t-1:1,t-2:2,t-3:3", "flueben" + nv + ": uden luft blev t-2 ikke lagt efter t-1 med lektion_kobl (" + tts() + ")");
        for (var rm of ["mangler", "fejler", "ikke-admin"]) { nyDB([{ produkt_id: "tts", lektion_id: "t-1", sortering: 1 }, { produkt_id: "tts", lektion_id: "t-3", sortering: 2 }]); PROD_KOBL = new Set(["tts|t-1", "tts|t-3"]); RPC = rm;
          bx = { checked: true, disabled: false }; await prodToggle("t-2", bx); RPC = "findes";
          T(tts() === "t-1:1,t-3:2" && bx.checked === false, "flueben" + nv + ": lektion_kobl " + rm + ", men der blev skrevet, eller fluebenet står (" + tts() + ")"); }
        nyDB([{ produkt_id: "tts", lektion_id: "t-1", sortering: 1 }]); PROD_KOBL = new Set(["tts|t-1"]);
        bx = { checked: false, disabled: false }; await prodToggle("t-1", bx);
        T(DB.produkt_lektioner.some(function (r) { return r.lektion_id === "t-1"; }), "flueben" + nv + ": den sidste lektion i produktet blev taget ud");
        nyDB([{ produkt_id: "tts", lektion_id: "t-1", sortering: 1 }, { produkt_id: "tts", lektion_id: "t-2", sortering: 2 }]); PROD_KOBL = new Set(["tts|t-1", "tts|t-2"]);
        var cb = { dataset: { modul: MT }, checked: false, disabled: false }; await prodModulToggle(cb);
        T(DB.produkt_lektioner.filter(function (r) { return r.produkt_id === "tts"; }).length === 2, "modul-flueben" + nv + ": produktet blev tømt");
        T(!nul().length, "flueben" + nv + ": en kobling står med plads 0 (" + nul().join(",") + ")");
        /* 4 · pubProdToggle: uden hentede koblinger skrives intet; sluk fjerner kun produktets egne */
        PUBLICERET = new Set(["1-1", "1-2", "t-1"]); PUB_PRODUKTER = new Set(["yougotthis", "tts"]); PROD_KOBL = new Set(); PROD_LEK = []; gemt = null;
        try { pubProdToggle("tts"); } catch (e) {}
        T(gemt === null || gemt.length === 3, "udgivelse" + nv + ": med koblingerne ikke hentet blev udgivelsen skrevet som " + JSON.stringify(gemt));
        PUB_PRODUKTER = new Set(["yougotthis", "tts"]); PROD_KOBL = new Set(["yougotthis|1-1", "yougotthis|1-2", "tts|t-1"]); PROD_LEK = lekt.map(function (r) { return Object.assign({}, r); }); gemt = null;
        try { pubProdToggle("tts"); } catch (e) {}
        T(!!gemt && gemt.slice().sort().join(",") === "1-1,1-2", "udgivelse" + nv + ": at slukke TTS gav " + JSON.stringify(gemt) + ", ikke 1-1,1-2");
        /* 5 · kbuProdKobl: 4-1 mellem 3-8 (21) og 4-2 — luft giver 22, ingen luft giver ingen kobling; aldrig 0 */
        nyDB([{ produkt_id: "yougotthis", lektion_id: "3-8", sortering: 21 }, { produkt_id: "yougotthis", lektion_id: "4-2", sortering: 23 }]);
        var kb = await kbuProdKobl("4-1"); var k41 = yg().filter(function (r) { return r.lektion_id === "4-1"; })[0];
        T(!!k41 && Number(k41.sortering) === 22, "Udgiv" + nv + ": 4-1 fik ikke plads 22 (" + (k41 ? k41.sortering : "ingen kobling") + ", svar " + kb + ")");
        var ygs = function () { return yg().sort(function (a, b) { return a.sortering - b.sortering; }).map(function (r) { return r.lektion_id + ":" + r.sortering; }).join(","); };
        nyDB([{ produkt_id: "yougotthis", lektion_id: "3-8", sortering: 21 }, { produkt_id: "yougotthis", lektion_id: "4-2", sortering: 22 }]);
        kb = await kbuProdKobl("4-1");
        T(kb === 1 && ygs() === "3-8:21,4-1:22,4-2:23", "Udgiv" + nv + ": uden luft blev 4-1 ikke lagt på plads 22 med 4-2 rykket (svar " + kb + ", " + ygs() + ")");
        for (var rm2 of ["mangler", "fejler", "ikke-admin"]) { nyDB([{ produkt_id: "yougotthis", lektion_id: "3-8", sortering: 21 }, { produkt_id: "yougotthis", lektion_id: "4-2", sortering: 22 }]); RPC = rm2;
          kb = await kbuProdKobl("4-1"); RPC = "findes";
          T(kb === false && ygs() === "3-8:21,4-2:22", "Udgiv" + nv + ": lektion_kobl " + rm2 + ", men 4-1 blev koblet, eller Udgiv sagde ikke »koblingen til forløbet« (svar " + kb + ", " + ygs() + ")"); }
        T(!nul().length, "alle skriveveje" + nv + ": en kobling står med plads 0 (" + nul().join(",") + ")");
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
