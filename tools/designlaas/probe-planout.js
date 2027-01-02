/* PLANOUT · Tidspunkt i Ny mail (Idas ordre 1/1 via Chef: »… sætte timer på!? Så jeg kan skrive en mail der først skal ud mandag?«). Kun med MAILOUT_PLAN tændt i prøven;
   opdigtede kontakter; mail_outlook_plan er en tabel i prøvens hukommelse; intet sendes (mail-outlook kaldes aldrig).
   1 · slukket: ingen »Vælg tidspunkt« · 2 · knappen ved Send · 3 · arket: dag, klokkeslæt, Til-feltets tal, Planlæg · 4 · én plan (også ved dobbeltklik), dansk tid
   5 · »Planlagt …« øverst i Sendte mails · 6 · planens side: Ret · Flyt · Annullér · 7 · Flyt · 8 · Ret (Send skjult, intet sendt) · 9 · Annullér + Fortryd
   10 · »Sendes nu« med kun »Stop resten«; Ret/Flyt rammer ikke en plan i gang · 11 · »Sendt kl. …« + »blev ikke sendt« / »usikker« · 12 · »Blev ikke sendt« + Prøv igen, set gemmes
   13 · sommertid: 02.30 den 28. marts kan ikke gemmes; 08.00 27/3 = 07.00Z, 28/3 = 06.00Z · 14 · hentningen fejler: det hentede bliver, og siden siger det */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }, W = innerWidth, fejl = [], tjek = 0, sidefejl = [];
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  var ren = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
  var fang = function (e) { sidefejl.push(String((e && (e.message || (e.reason && e.reason.message))) || e)); };
  addEventListener("error", fang); addEventListener("unhandledrejection", fang);
  var synlig = function (e) { if (typeof e === "string") e = document.querySelector(e); return !!(e && !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); };
  var gl = { sb: sb, C: CUSTOMERS, KLAR: MAILOUT_KLAR, kvit: window.husKvit, besk: window.husBesked }, kald = [], kvit = [], besk = [];
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains("app-klar"); v++) await V(150);
    await V(1200); try { dagensKortLuk(); } catch (e) {}
    if (typeof mailOutPlanTidArk !== "function") throw new Error("Tidspunkt (PLANOUT) er ikke bygget");
    ok(MAILOUT_TILFILTER === true && MAILOUT_PLAN === true && MAILOUT_CRMSEND === true && MAILSLET_TIL === false && MAILOUT_PORTION === false && MAILOUT_RETUR === false && MAILOUT_SKAB === false && MAILOUT_SVARHENT === false && MAILOUT_BRUGIGEN === false, "1 · kontakterne står ikke som i 4083 (Til-feltet, tidspunkt og Send mail fra CRM tændt; slet, portioner, retur, skabeloner, svarhentning og Brug igen slukket): " + JSON.stringify([MAILOUT_TILFILTER, MAILOUT_PLAN, MAILOUT_CRMSEND, MAILSLET_TIL, MAILOUT_PORTION, MAILOUT_RETUR, MAILOUT_SKAB, MAILOUT_SVARHENT, MAILOUT_BRUGIGEN]));   /* 4083 (Chef 2/1): netop de tre kontakter tændt, resten slukket — én forkert værdi vælter prøven */
    var C = [
      { id: "p1", kunde: "Blomsterbutikken", kontaktperson: "Anne Hansen", email: "anne@eksempel.dk", status: "Kunde" },
      { id: "p2", kunde: "Skobutikken", kontaktperson: "Ole Pedersen", email: "ole@eksempel.dk", status: "Kunde" },
      { id: "p3", kunde: "Caféen", kontaktperson: "Lise Berg", email: "lise@eksempel.dk", status: "Kunde" }];
    CUSTOMERS = C; MAILOUT_KLAR = true;
    /* prøvens egen mail_outlook_plan: kun det, appen må (select, insert, update med filtre) */
    var PLAN = [], planFejl = false, tabt = 0, forsinket = 0, SEN = [], kodeFejl = null, MO = { paa: false, fejl: false, mails: [], spor: [] };   /* forsinket: indsættelsen når først basen EFTER kontrollen (svaret tabt, rækken ikke der endnu) — SEN lægges i PLAN bagefter */   /* tabt: de næste N kald til planen når basen, men svaret når ikke frem (GEMSVAR) */
    var tabel = function (t) {
      var q = { op: "select", rad: null, f: [] };
      var pass = function (r) { return q.f.every(function (x) { var v = r[x[1]]; if (x[0] === "eq") return String(v) === String(x[2]); if (x[0] === "neq") return String(v) !== String(x[2]); if (x[0] === "in") return x[2].map(String).indexOf(String(v)) > -1; if (x[0] === "gt") return String(v) > String(x[2]); return true; }); };
      var k = { then: function (a, b) {
        var svar;
        if ((t === "mail_outlook" || t === "mail_spor") && q.op === "select" && MO.paa) svar = MO.fejl ? { data: null, error: { message: "Failed to fetch" } } : { data: JSON.parse(JSON.stringify(t === "mail_outlook" ? MO.mails : MO.spor)), error: null };   /* SENDUAF: v10's tabeller */
        else if (t !== "mail_outlook_plan") svar = { data: q.op === "select" ? [] : null, error: null };
        else if (planFejl) svar = { data: null, error: { message: "Failed to fetch" } };
        else if (kodeFejl && q.op === "insert") svar = { data: null, error: { code: kodeFejl, message: "JWT expired" } };   /* UAFBEVAR: basen afviser med kode (fx login udløbet) */
        else if (forsinket > 0 && q.op === "insert") { forsinket--; SEN.push(Object.assign({ set_kl: null, resultat: null, mail_outlook_id: null, forsoeg: 0 }, JSON.parse(JSON.stringify(q.rad)))); svar = { data: null, error: { message: "Failed to fetch" } }; }
        else if (tabt > 0 && (q.op === "insert" || q.op === "select")) { tabt--; if (q.op === "insert" && !PLAN.some(function (x) { return x.id === q.rad.id; })) PLAN.push(Object.assign({ set_kl: null, resultat: null, mail_outlook_id: null, forsoeg: 0 }, JSON.parse(JSON.stringify(q.rad)))); svar = { data: null, error: { message: "Failed to fetch" } }; }
        else if (q.op === "insert") { var r = Object.assign({ set_kl: null, resultat: null, mail_outlook_id: null, forsoeg: 0 }, JSON.parse(JSON.stringify(q.rad))); if (PLAN.some(function (x) { return x.id === r.id; })) svar = { data: null, error: { code: "23505", message: "duplicate key" } }; else { PLAN.push(r); kald.push(["insert", r.id]); svar = { data: [{ id: r.id }], error: null }; } }
        else if (q.op === "update") { var ram = PLAN.filter(pass); ram.forEach(function (r) { Object.assign(r, JSON.parse(JSON.stringify(q.rad))); }); kald.push(["update", ram.length, Object.keys(q.rad).join(",")]); svar = { data: ram.map(function (r) { return { id: r.id, send_kl: r.send_kl }; }), error: null }; }
        else svar = { data: JSON.parse(JSON.stringify(PLAN.filter(pass))), error: null };
        return Promise.resolve(svar).then(a, b); } };
      ["select", "order", "limit", "not", "gte", "lte", "is", "ilike", "match", "range", "maybeSingle", "single"].forEach(function (m) { k[m] = function () { return k; }; });
      ["eq", "neq", "in", "gt"].forEach(function (m) { k[m] = function (c, v) { q.f.push([m, c, v]); return k; }; });
      k.insert = function (r) { q.op = "insert"; q.rad = r; return k; }; k.update = function (r) { q.op = "update"; q.rad = r; return k; }; k.delete = function () { q.op = "delete"; return k; }; k.upsert = k.insert;
      return k; };
    var fraC = function (t) { if (t !== "contacts") return tabel(t); var k = { then: function (a, b) { return Promise.resolve({ data: JSON.parse(JSON.stringify(CUSTOMERS)), error: null }).then(a, b); } }; ["select", "eq", "in", "order", "limit", "not", "neq"].forEach(function (m) { k[m] = function () { return k; }; }); return k; };
    sb = Object.assign({}, gl.sb || {}, { from: fraC, functions: { invoke: async function (navn, o) { kald.push(["invoke", navn, ((o && o.body) || {}).art || "send"]); return { data: { ok: true, sendt: 1, sprunget: {} }, error: null }; } } });
    window.husKvit = function (t, f) { kvit.push({ t: t, f: f }); }; window.husBesked = function (t) { besk.push(t); };
    var knapP = function () { return document.querySelector("#arkSlor .mailout-ark .mailout-planknap"); };
    var pille = function () { return document.querySelector("#arkSlor .mailout-ark .ark-send-pille"); };
    var skrivMail = function (emne, tekst) { var ti = document.getElementById("arkTitel"), tx = document.getElementById("arkTekst"); ti.value = emne; tx.value = tekst; tx.dispatchEvent(new Event("input", { bubbles: true })); ti.dispatchEvent(new Event("input", { bubbles: true })); };
    /* 1 · slukket */
    MAILOUT_PLAN = false;   /* vejen med tidspunktet slukket prøves stadig */
    MAILOUT_CRMSEND = true; MAILOUT_TILFILTER = true; mailOutNyMed(["p1", "p2"], []); await V(900);
    ok(!knapP(), "1 · »Vælg tidspunkt« står, selv om MAILOUT_PLAN er slukket");
    try { arkLuk(true); } catch (e) {} await V(300);
    /* 2 · tændt: knappen ved Send */
    MAILOUT_PLAN = true; mailOutNyMed(["p1", "p2"], []); await V(900);
    skrivMail("Nyhed til mandag", "Hej {fornavn},\n\nVi ses mandag."); await V(300);
    ok(knapP() && synlig(knapP()) && ren(knapP().textContent) === "Vælg tidspunkt", "2 · »Vælg tidspunkt« står ikke ved Send: " + (knapP() ? ren(knapP().textContent) : "ingen"));
    ok(pille() && synlig(pille()) && knapP() && knapP().parentNode === pille().parentNode, "2 · knappen står ikke sammen med Send");
    if (knapP() && pille()) { var kq = knapP().getBoundingClientRect(), pq = pille().getBoundingClientRect(); ok(W >= 1100 ? Math.abs(kq.top - pq.top) < 2 : (Math.abs(kq.left - pq.left) < 2 && Math.abs(kq.width - pq.width) < 2), "2 · knapperne står ikke pænt (side om side på computeren, lige brede over hinanden på telefonen): " + JSON.stringify([Math.round(kq.left), Math.round(kq.top), Math.round(kq.width), Math.round(pq.left), Math.round(pq.top), Math.round(pq.width)])); }
    /* 3 · arket */
    knapP().click(); await V(300);
    var ark = document.querySelector("#mailsBesk .mailout-plan-ark");
    ok(ark && synlig("#mailsBesk") && document.getElementById("mpDag") && document.getElementById("mpKl") && ren((document.getElementById("mpGem") || {}).textContent) === "Planlæg", "3 · arket med Dag, Klokkeslæt og Planlæg står ikke");
    ok(ren((document.getElementById("mpTekst") || {}).textContent) === "2 får mailen", "3 · Til-feltets tal står ikke i arket: " + ren((document.getElementById("mpTekst") || {}).textContent));
    if (ark) { var aq = ark.getBoundingClientRect(); ok(aq.left >= 0 && aq.right <= W + 0.5 && aq.bottom <= innerHeight + 0.5, "3 · arket går over kanten: " + JSON.stringify([aq.left, aq.right, aq.bottom])); }
    /* 4 · Planlæg: én plan, dansk tid; dobbeltklik giver én */
    document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00";
    var g = document.getElementById("mpGem"); g.click(); g.click(); await V(500);
    ok(PLAN.length === 1 && PLAN[0].status === "venter" && PLAN[0].send_kl === "2027-01-04T07:00:00.000Z" && JSON.stringify(PLAN[0].kontakter) === '["p1","p2"]' && PLAN[0].emne === "Nyhed til mandag" && /\{fornavn\}/.test(PLAN[0].tekst), "4 · planen er ikke gemt rigtigt: " + JSON.stringify(PLAN).slice(0, 300));
    ok(!kald.some(function (x) { return x[0] === "invoke" && !/^(svar|retur|samtaler|status)$/.test(x[2]); }), "4 · mail-outlook blev kaldt — en planlagt mail må aldrig sendes fra appen");
    ok(kvit.length && /^Mailen sendes mandag 4\. januar kl\. 08\.00\.$/.test(kvit[kvit.length - 1].t), "4 · kvitteringen siger ikke »Mailen sendes mandag 4. januar kl. 08.00.«: " + JSON.stringify(kvit.map(function (x) { return x.t; })));
    ok(!document.querySelector("#arkSlor .mailout-ark") && !synlig("#mailsBesk"), "4 · Ny mail eller arket står stadig efter Planlæg");
    /* 5 · Sendte mails: »Planlagt …« øverst */
    var mid = "m-sendt-1"; PLAN.push({ id: "pl-sendt", emne: "Sendt via plan", tekst: "x", til: "udvalgte", kontakter: ["p1", "p2", "p3"], send_kl: "2026-12-30T07:00:00.000Z", status: "delvis", mail_outlook_id: mid, resultat: { i_alt: 3, sendt: 1, sprunget: { afmeldt: 1 }, fejl: 0, usikker: 1 }, set_kl: null });
    var fraGl = sb.from; sb.from = function (t) { if (t === "mail_outlook") { var k = { then: function (a, b) { return Promise.resolve({ data: [{ id: mid, emne: "Sendt via plan", tekst: "x", til: "udvalgte", sendt_at: "2026-12-30T07:03:00.000Z", antal: 3 }], error: null }).then(a, b); } }; ["select", "order", "limit", "eq", "in"].forEach(function (m) { k[m] = function () { return k; }; }); return k; } return fraGl(t); };
    try { mrGaaTil("mails"); } catch (e) {} await V(900);   /* Mails-siden skal være fremme, før knapper og linjer måles */
    MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailOutHent(); mailsTegn(); await V(500);
    var rk = [].slice.call(document.querySelectorAll("#mailOutHost .mailout-r"));
    ok(rk.length >= 2 && rk[0].classList.contains("mailout-plan-r") && ren(rk[0].querySelector(".mailout-r-s").textContent) === "Planlagt · mandag 4. januar kl. 08.00 · 2 modtagere", "5 · »Planlagt …« står ikke øverst: " + (rk[0] ? ren(rk[0].textContent) : "ingen rækker"));
    /* 11 · sendt via plan */
    var sr = rk.filter(function (r) { return /Sendt via plan/.test(r.textContent); })[0];
    ok(sr && / · Sendt kl\. 08\.03 · 1 blev ikke sendt · ved ikke, om 1 kom frem$/.test(ren(sr.querySelector(".mailout-r-s").textContent)), "11 · den sendte række siger ikke »Sendt kl. 08.03 · 1 blev ikke sendt · 1 usikker«: " + (sr ? ren(sr.textContent) : "ingen"));
    /* 11b · delvis: den sendte mails side har »Blev ikke sendt til alle« med Prøv igen og Annullér */
    sr.click(); await V(400);
    var dv = document.querySelector("#mailOutHost .mailout-plan-delvis"), dk = dv ? [].map.call(dv.querySelectorAll(".dbtn"), function (b) { return ren(b.textContent); }) : [];
    ok(dv && /1 blev ikke sendt · ved ikke, om 1 kom frem/.test(ren(dv.textContent)) && JSON.stringify(dk) === '["Prøv igen","Annullér"]', "11b · den delvise plan står ikke med tal, Prøv igen og Annullér: " + (dv ? ren(dv.textContent) : "ingen"));
    MAILOUT_AABEN = ""; mailsTegn(); await V(400); rk = [].slice.call(document.querySelectorAll("#mailOutHost .mailout-r"));
    /* 6 · planens side */
    rk[0].click(); await V(400);
    var side = document.querySelector("#mailOutHost .mailout-plan-side"), kn = side ? [].map.call(side.querySelectorAll(".mailout-plan-knapper .dbtn"), function (b) { return ren(b.textContent); }) : [];
    ok(side && JSON.stringify(kn) === '["Ret","Flyt","Annullér"]', "6 · planens side har ikke Ret · Flyt · Annullér: " + JSON.stringify(kn));
    ok(side && /mandag 4\. januar kl\. 08\.00/.test(side.textContent) && /Anne Hansen/.test(side.textContent) && /Ole Pedersen/.test(side.textContent) && /Vi ses mandag/.test(side.textContent), "6 · siden viser ikke tid, modtagere og mailen");
    if (side) { var bq = [].map.call(side.querySelectorAll(".mailout-plan-knapper .dbtn"), function (b) { var q = b.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.right)]; }); ok(bq.every(function (q) { return q[0] >= 0 && q[3] <= W + 0.5; }) && (W >= 900 ? bq.every(function (q) { return q[1] === bq[0][1]; }) : bq.every(function (q, i) { return q[2] === bq[0][2] && (!i || q[1] > bq[i - 1][1]); })), "6 · knapperne står ikke pænt: " + JSON.stringify(bq)); }
    /* 7 · Flyt */
    var pid = PLAN[0].id; mailOutPlanTidArk(pid); await V(300);
    ok(ren((document.getElementById("mpGem") || {}).textContent) === "Flyt" && document.getElementById("mpDag").value === "2027-01-04" && document.getElementById("mpKl").value === "08:00", "7 · Flyt-arket starter ikke ved planens tid");
    document.getElementById("mpKl").value = "09:30"; document.getElementById("mpGem").click(); await V(500);
    ok(PLAN[0].send_kl === "2027-01-04T08:30:00.000Z" && PLAN.length === 2, "7 · Flyt gemte ikke 09.30 dansk tid på den samme plan: " + PLAN[0].send_kl);
    ok(/^Mailen er flyttet til mandag 4\. januar kl\. 09\.30\.$/.test((kvit[kvit.length - 1] || {}).t || ""), "7 · kvitteringen efter Flyt: " + ((kvit[kvit.length - 1] || {}).t));
    /* 8 · Ret: Send skjult, »Gem ændringer« retter planen, intet sendes */
    mailOutPlanRetAabn(pid); await V(1100);
    ok(knapP() && ren(knapP().textContent) === "Gem ændringer" && pille() && !synlig(pille()) && !synlig("#arkSlor .mailout-ark .mailout-proeve"), "8 · under Ret står Send stadig, eller »Gem ændringer« mangler");
    ok(document.getElementById("arkTitel").value === "Nyhed til mandag" && /Vi ses mandag/.test(document.getElementById("arkTekst").value), "8 · Ret åbnede ikke med planens emne og tekst");
    skrivMail("Nyhed til mandag (rettet)", "Hej {fornavn},\n\nVi ses mandag kl. 10."); await V(300);
    knapP().click(); await V(600);
    ok(PLAN[0].emne === "Nyhed til mandag (rettet)" && /kl\. 10/.test(PLAN[0].tekst) && PLAN[0].status === "venter" && PLAN.length === 2 && !kald.some(function (x) { return x[0] === "invoke" && !/^(svar|retur|samtaler|status)$/.test(x[2]); }), "8 · Ret gemte ikke på planen (eller sendte): " + JSON.stringify(PLAN[0]).slice(0, 200));
    ok(/^Gemt\. Den planlagte mail er rettet\.$/.test((kvit[kvit.length - 1] || {}).t || ""), "8 · kvitteringen efter Ret: " + ((kvit[kvit.length - 1] || {}).t));
    /* 9 · Annullér + Fortryd */
    try { mrGaaTil("mails"); } catch (e) {} MAILS_SIDE = "outlook"; mailsTegn(); await V(300); mailOutAabn("plan:" + pid); await V(400);
    var an9 = [].find.call(document.querySelectorAll("#mailOutHost .mailout-plan-knapper .dbtn"), function (b) { return ren(b.textContent) === "Annullér"; });   /* STOPPER (Chef 2/1): knappen skal kunne SES og trykkes, ikke kun findes */
    ok(an9 && an9.getClientRects().length && getComputedStyle(an9).display !== "none" && getComputedStyle(an9).visibility !== "hidden", "9 · »Annullér« kan ikke ses på planens side");
    if (an9) { an9.click(); await V(600); } else await mailOutPlanAnnuller(pid);
    var ja9 = [].find.call(document.querySelectorAll(".ark-slor .ark button, #arkSlor button"), function (b) { return /annull/i.test(b.textContent || "") && b.getClientRects().length; }); if (ja9) { ja9.click(); await V(600); }
    ok(PLAN[0].status === "annulleret" && !document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + pid + '"]'), "9 · Annullér fjernede ikke planen fra listen: " + PLAN[0].status);
    var kv9 = kvit[kvit.length - 1] || {}; ok(kv9.t === "Planlægningen er annulleret." && typeof kv9.f === "function", "9 · kvitteringen har ikke Fortryd: " + kv9.t);
    if (typeof kv9.f === "function") { kv9.f(); await V(500); }
    ok(PLAN[0].status === "venter" && PLAN[0].send_kl === "2027-01-04T08:30:00.000Z" && document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + pid + '"]'), "9 · Fortryd satte ikke planen tilbage: " + PLAN[0].status);
    ok(/^Mailen sendes igen mandag 4\. januar kl\. 09\.30\.$/.test((kvit[kvit.length - 1] || {}).t || ""), "9 · kvitteringen efter Fortryd: " + ((kvit[kvit.length - 1] || {}).t));
    /* 10 · i gang: ingen knapper, og Flyt/Ret rammer den ikke */
    PLAN[0].status = "sender"; PLAN[0].resultat = { sendt: 1 }; await mailOutPlanHent(); mailOutPlanVisIgen(); await V(200);
    var r10 = document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + pid + '"] .mailout-r-s');
    ok(r10 && ren(r10.textContent) === "Sendes nu · 1 af 2", "10 · rækken siger ikke »Sendes nu · 1 af 2«: " + (r10 ? ren(r10.textContent) : "ingen"));
    mailOutAabn("plan:" + pid); await V(300);
    var kn10 = [].map.call(document.querySelectorAll("#mailOutHost .mailout-plan-knapper .dbtn"), function (b) { return ren(b.textContent); }); ok(JSON.stringify(kn10) === '["Stop resten"]', "10 · mens den sendes, står der andet end »Stop resten«: " + JSON.stringify(kn10));
    var f10 = PLAN[0].send_kl; MAILOUT_PLANER.forEach(function (p) { if (p.id === pid) p.status = "venter"; }); mailOutPlanTidArk(pid); await V(300); document.getElementById("mpKl").value = "11:00"; document.getElementById("mpGem").click(); await V(500);
    ok(PLAN[0].send_kl === f10 && PLAN[0].status === "sender", "10 · Flyt ramte en plan, der er i gang: " + PLAN[0].send_kl);
    mailsBeskaerLuk(); MAILOUT_AABEN = "";
    await mailOutPlanStop(pid); await V(300);
    ok(PLAN[0].status === "annulleret" && /^Stoppet\. 1 nåede at få den\.$/.test((kvit[kvit.length - 1] || {}).t || ""), "10 · Stop resten stoppede ikke: " + PLAN[0].status + " / " + ((kvit[kvit.length - 1] || {}).t));
    /* 12 · Blev ikke sendt */
    PLAN[0].status = "fejl"; PLAN[0].resultat = { sendt: 0, besked: "Microsoft-adgangen virker ikke" }; PLAN[0].set_kl = null; await mailOutPlanHent(); mailOutPlanVisIgen(); await V(200);
    var r12 = document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + pid + '"]');
    ok(r12 && ren(r12.querySelector(".mailout-r-s").textContent) === "Blev ikke sendt · Microsoft-adgangen virker ikke", "12 · rækken siger ikke »Blev ikke sendt · Microsoft-adgangen virker ikke«: " + (r12 ? ren(r12.textContent) : "ingen"));
    ok(mailOutPlanUset().length === 1, "12 · en ikke sendt plan tælles ikke som uset");
    r12.click(); await V(500);
    var kn12 = [].map.call(document.querySelectorAll("#mailOutHost .mailout-plan-knapper .dbtn"), function (b) { return ren(b.textContent); });
    ok(JSON.stringify(kn12) === '["Prøv igen","Annullér"]', "12 · siden har ikke Prøv igen · Annullér: " + JSON.stringify(kn12));
    ok(!!PLAN[0].set_kl, "12 · at hun har set den, blev ikke gemt i basen (set_kl)");
    await mailOutPlanIgen(pid); await V(300);
    ok(PLAN[0].status === "venter" && kald.filter(function (x) { return x[0] === "update"; }).pop()[2] === "status", "12 · Prøv igen satte den ikke i gang igen: " + PLAN[0].status);
    MAILOUT_AABEN = "";
    /* 12b · hul 2: mere end 20 min over tiden og stadig »venter« */
    PLAN[0].status = "venter"; PLAN[0].send_kl = new Date(Date.now() - 25 * 60e3).toISOString(); await mailOutPlanHent(); mailOutPlanVisIgen(); await V(200);
    var r12b = document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + pid + '"] .mailout-r-s');
    ok(r12b && /^Blev ikke sendt endnu · planlagt /.test(ren(r12b.textContent)), "12b · en plan 25 min over tiden står ikke som »Blev ikke sendt endnu«: " + (r12b ? ren(r12b.textContent) : "ingen"));
    PLAN[0].send_kl = new Date(Date.now() - 10 * 60e3).toISOString(); await mailOutPlanHent(); mailOutPlanVisIgen(); await V(200);
    r12b = document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + pid + '"] .mailout-r-s');
    ok(r12b && /^Planlagt · /.test(ren(r12b.textContent)), "12b · en plan 10 min over tiden står allerede som forsinket: " + (r12b ? ren(r12b.textContent) : "ingen"));
    /* 12c · delvis: Annullér fjerner »blev ikke sendt«; det sendte bliver */
    await mailOutPlanAnnuller("pl-sendt"); await V(300);
    var ps = PLAN.filter(function (x) { return x.id === "pl-sendt"; })[0];
    ok(ps.status === "annulleret" && /^Fjernet\. De, der fik mailen, har den stadig\.$/.test((kvit[kvit.length - 1] || {}).t || ""), "12c · Annullér på den delvise plan: " + ps.status + " / " + ((kvit[kvit.length - 1] || {}).t));
    /* 13 · sommertid */
    var t1 = mailOutPlanTid("2027-03-27", "08:00"), t2 = mailOutPlanTid("2027-03-28", "08:00"), t3 = mailOutPlanTid("2027-03-28", "02:30"), t4 = mailOutPlanTid("2027-10-31", "02:30");
    ok(t1.iso === "2027-03-27T07:00:00.000Z" && t2.iso === "2027-03-28T06:00:00.000Z", "13 · dansk tid regnes forkert: " + JSON.stringify([t1, t2]));
    ok(!t3.iso && /findes ikke/.test(t3.fejl || ""), "13 · 02.30 den 28. marts kunne gemmes: " + JSON.stringify(t3));
    ok(t4.iso === "2027-10-31T00:30:00.000Z", "13 · 02.30 den 31. oktober bruger ikke den første: " + JSON.stringify(t4));
    ok(!!mailOutPlanTid("2020-01-01", "08:00").fejl, "13 · et tidspunkt i fortiden kunne gemmes");
    /* 14 · hentningen fejler */
    try { if (!document.getElementById("mailOutHost").getClientRects().length) { mrGaaTil("mails"); await V(900); } } catch (e) {}
    var foer = (MAILOUT_PLANER || []).length; planFejl = true; await mailOutPlanHent(); mailOutPlanVisIgen(); await V(200);
    ok((MAILOUT_PLANER || []).length === foer && foer > 0, "14 · en fejlet hentning tømte planerne: " + foer + " → " + (MAILOUT_PLANER || []).length);
    ok(synlig("#mailOutHost .mailout-plan-hentfejl") && ren(document.querySelector("#mailOutHost .mailout-plan-hentfejl").textContent) === "Planlægningen kunne ikke hentes. Prøv igen om lidt.", "14 · siden siger ikke, at planlægningen ikke kunne hentes");
    planFejl = false; await mailOutPlanHent(); mailOutPlanVisIgen();
    /* 15 · KONTAKTERTOM-VAGT: kontakterne kunne ikke hentes — aldrig »0 får mailen«, Send og Planlæg spærret */
    var Cg = CUSTOMERS; mailOutNyMed(["p1"], []); await V(900); skrivMail("Test", "Hej"); CUSTOMERS = []; MAILOUT_FRISK = "fejl"; try { mailOutUdvTegn(); mailOutPilleTegn(); } catch (e) {} await V(300);
    var hv15 = document.getElementById("mailoutHvem");
    ok(hv15 && ren(hv15.textContent) === "Kunne ikke hentes. Prøv igen om lidt.", "15 · linjen under Til siger ikke »Kunne ikke hentes. Prøv igen om lidt.«: " + (hv15 ? ren(hv15.textContent) : "ingen"));
    ok(pille() && pille().disabled, "15 · Send kan trykkes, selv om kontakterne ikke kunne hentes");
    besk.length = 0; if (knapP() && !knapP().disabled) { knapP().click(); await V(300); }   /* PLANLOFT (Chef 2/1): »Vælg tidspunkt« kan trykkes; trykket siger det via mailOutPlanKlar og åbner intet ark */
    ok(besk.indexOf("Kunne ikke hentes. Prøv igen om lidt.") > -1 && !document.querySelector("#mailsBesk .mailout-plan-ark"), "15 · »Vælg tidspunkt« siger ikke »Kunne ikke hentes. Prøv igen om lidt.«, eller arket åbnede: " + JSON.stringify(besk)); try { mailsBeskaerLuk(); } catch (e) {}
    try { arkLuk(true); } catch (e) {} CUSTOMERS = Cg; await V(300);
    MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailOutHent(); mailsTegn(); await V(300);
    /* 16 · PL001 (byggetråden og Sikkerhedschefen 2/1): når uret har lavet kopien (mail_outlook_id), kan kun tiden flyttes — »Ret« står ikke, og Ret afvises med serverens tekst */
    PLAN.push({ id: "pl-laast", emne: "I gang", tekst: "x", til: "udvalgte", kontakter: ["p1", "p2"], send_kl: new Date(Date.now() + 3600e3).toISOString(), status: "venter", mail_outlook_id: "m-laast", resultat: { i_alt: 2, sendt: 1, fejl: 1, usikker: 0 }, set_kl: null });
    await mailOutPlanHent(); mailOutAabn("plan:pl-laast"); await V(400);
    var kn16 = [].map.call(document.querySelectorAll("#mailOutHost .mailout-plan-knapper .dbtn"), function (b) { return ren(b.textContent); });
    ok(JSON.stringify(kn16) === '["Flyt","Annullér"]', "16 · en plan med kopi har stadig »Ret« (eller mangler Flyt/Annullér): " + JSON.stringify(kn16));
    var b16 = besk.length; mailOutPlanRetAabn("pl-laast"); await V(400);
    ok(besk.length > b16 && besk[besk.length - 1] === "Mailen er allerede i gang. Du kan kun flytte tidspunktet." && !document.querySelector("#arkSlor .mailout-ark"), "16 · Ret på en plan med kopi åbnede Ny mail eller sagde ikke serverens tekst: " + besk.slice(-1));
    MAILOUT_AABEN = ""; mailsTegn(); await V(300);
    /* 17 · »sender« over 20 min = »Blev ikke sendt endnu«; sendt ukendt (null) = aldrig »0 af N« */
    PLAN.push({ id: "pl-haeng", emne: "Hænger", tekst: "x", til: "udvalgte", kontakter: ["p1", "p2", "p3"], send_kl: new Date(Date.now() - 30 * 60e3).toISOString(), status: "sender", mail_outlook_id: "m-haeng", resultat: { i_alt: 3, sendt: 1 }, set_kl: null },
      { id: "pl-nul", emne: "Ukendt", tekst: "x", til: "udvalgte", kontakter: ["p1", "p2"], send_kl: new Date(Date.now() - 2 * 60e3).toISOString(), status: "sender", mail_outlook_id: "m-nul", resultat: { i_alt: 2, sendt: null }, set_kl: null });
    await mailOutPlanHent(); mailOutPlanVisIgen(); await V(200);
    var lin = function (id) { var e = document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + id + '"] .mailout-r-s'); return e ? ren(e.textContent) : "ingen"; };
    ok(/^Blev ikke sendt endnu · planlagt .* · 1 af 3 har fået den$/.test(lin("pl-haeng")), "17 · en plan 30 min i »sender« står ikke som »Blev ikke sendt endnu«: " + lin("pl-haeng"));
    ok(lin("pl-nul") === "Sendes nu", "17 · ukendt antal sendt vises som tal: " + lin("pl-nul"));
    /* 18 · serverens faste tekster vises, som de er */
    PLAN.push({ id: "pl-ingen", emne: "Ingen", tekst: "x", til: "udvalgte", kontakter: ["p1"], send_kl: "2026-12-31T08:00:00.000Z", status: "fejl", resultat: { sendt: 0, besked: "Ingen kunne få mailen" }, set_kl: "x" },
      { id: "pl-sen", emne: "Sen", tekst: "x", til: "udvalgte", kontakter: ["p1"], send_kl: "2026-12-31T08:00:00.000Z", status: "fejl", resultat: { sendt: 0, besked: "Blev ikke sendt til tiden" }, set_kl: "x" });
    await mailOutPlanHent(); mailOutPlanVisIgen(); await V(200);
    ok(lin("pl-ingen") === "Blev ikke sendt · Ingen kunne få mailen" && lin("pl-sen") === "Blev ikke sendt · Blev ikke sendt til tiden", "18 · serverens tekster vises ikke, som de er: " + lin("pl-ingen") + " / " + lin("pl-sen"));
    /* 19 · usikre modtagere med navn — »Ved ikke, om den kom frem« — og kun dem uden fejl; Prøv igen står kun, når nogen fejlede */
    PLAN.push({ id: "pl-us", emne: "Usikker", tekst: "x", til: "udvalgte", kontakter: ["p1", "p2", "p3"], send_kl: "2026-12-30T07:00:00.000Z", status: "delvis", mail_outlook_id: "m-us", resultat: { i_alt: 3, sendt: 1, fejl: 1, usikker: 1 }, set_kl: null });
    await mailOutPlanHent(); MAILOUT_DATA = MAILOUT_DATA || { mails: [], spor: [] }; MAILOUT_DATA.spor = (MAILOUT_DATA.spor || []).concat([{ mail_id: "m-us", kontakt_id: "p1", navn: "Anne Hansen", email: "anne@eksempel.dk", sendt_at: "2026-12-30T07:01:00.000Z", fejl: null }, { mail_id: "m-us", kontakt_id: "p2", navn: "Ole Pedersen", email: "ole@eksempel.dk", sendt_at: null, fejl: "Brevo 400" }, { mail_id: "m-us", kontakt_id: "p3", navn: "Lise Berg", email: "lise@eksempel.dk", sendt_at: null, fejl: null }]);
    var h19 = document.createElement("div"); h19.innerHTML = mailOutPlanDelvisHtml({ id: "m-us" }); document.body.appendChild(h19);
    var us19 = h19.querySelector(".mailout-plan-usikre"), kn19 = [].map.call(h19.querySelectorAll(".mailout-plan-knapper .dbtn"), function (b) { return ren(b.textContent); });
    ok(us19 && /^Ved ikke, om den kom frem \(1\)/.test(ren(us19.textContent)) && /Lise Berg/.test(us19.textContent) && !/Ole Pedersen|Anne Hansen/.test(us19.textContent), "19 · de usikre står ikke med navn (kun Lise): " + (us19 ? ren(us19.textContent) : "ingen"));
    ok(JSON.stringify(kn19) === '["Prøv igen","Annullér"]', "19 · knapperne ved en delvis plan med én fejl: " + JSON.stringify(kn19));
    PLAN.filter(function (x) { return x.id === "pl-us"; })[0].resultat = { i_alt: 3, sendt: 2, fejl: 0, usikker: 1 }; await mailOutPlanHent(); h19.innerHTML = mailOutPlanDelvisHtml({ id: "m-us" });
    kn19 = [].map.call(h19.querySelectorAll(".mailout-plan-knapper .dbtn"), function (b) { return ren(b.textContent); }); ok(JSON.stringify(kn19) === '["Annullér"]', "19 · »Prøv igen« står, selv om kun usikre er tilbage (de sendes aldrig igen): " + JSON.stringify(kn19)); h19.remove();
    /* 21 · UKENDT (Chef 2/1): sendt, fejl og usikker kan være null — appen skriver »Ved ikke, hvor mange der fik mailen«, aldrig »0« */
    PLAN.push({ id: "pl-uk", emne: "Ukendt antal", tekst: "x", til: "udvalgte", kontakter: ["p1", "p2"], send_kl: "2026-12-30T07:00:00.000Z", status: "delvis", mail_outlook_id: "m-uk", resultat: { i_alt: 2, sendt: null, fejl: null, usikker: null }, set_kl: null },
      { id: "pl-ukf", emne: "Ukendt fejl", tekst: "x", til: "udvalgte", kontakter: ["p1"], send_kl: "2026-12-31T07:00:00.000Z", status: "fejl", resultat: { i_alt: 1, sendt: null, fejl: null, usikker: null }, set_kl: "x" });
    await mailOutPlanHent(); mailOutPlanVisIgen(); await V(200);
    var ef21 = mailOutPlanEfter({ id: "m-uk", sendt_at: "2026-12-30T07:03:00.000Z" }), h21 = document.createElement("div"); h21.innerHTML = mailOutPlanDelvisHtml({ id: "m-uk" });
    ok(/Ved ikke, hvor mange der fik mailen/.test(ef21) && !/\b0\b/.test(ef21.replace(/kl\. \d\d\.\d\d/, "")), "21 · rækken efter afsendelsen viser ikke »Ved ikke, hvor mange« (eller viser 0): " + ef21);
    ok(/Ved ikke, hvor mange der fik mailen/.test(ren(h21.textContent)) && !/\b0 /.test(ren(h21.textContent)), "21 · den sendte mails side viser ikke »Ved ikke, hvor mange«: " + ren(h21.textContent));
    ok(lin("pl-ukf") === "Blev ikke sendt · Ved ikke, hvor mange der fik mailen", "21 · en fejl med ukendt antal: " + lin("pl-ukf"));
    /* 22 · FORSIDEN (Ny kundes fund 2/1): »Blev ikke sendt« og »Planlagt« ses også på Mails' forside */
    MAILS_SIDE = ""; MAILOUT_AABEN = ""; await mailsTegn(); await V(500); try { await mailOutHent(); } catch (e) {} var fs22 = document.getElementById("mailsNySendt"); if (fs22) fs22.outerHTML = mailsNySendtHtml(); await V(200);
    var fr22 = [].map.call(document.querySelectorAll("#mailsNySendt .mailout-plan-r .mailout-r-s"), function (e) { return ren(e.textContent); });
    ok(fr22.some(function (t) { return /^Blev ikke sendt · /.test(t); }) && fr22.some(function (t) { return /^Planlagt · /.test(t); }), "22 · Mails' forside viser ikke »Blev ikke sendt« og »Planlagt«: " + JSON.stringify(fr22).slice(0, 300));
    MAILS_SIDE = "outlook"; await mailsTegn(); await V(300);
    /* 23 · GEMSVAR (Chef 2/1, LÆST): første Planlæg gemmer, men svaret når ikke frem; hun vælger kl. 10.00 og retter teksten — kvittering og gemt række er ens, og der er kun én plan */
    var n23 = PLAN.length; besk.length = 0; mailOutNyMed(["p1", "p2"], []); await V(900); skrivMail("Gemsvar", "Hej {fornavn},\n\nFørste tekst."); await V(200); knapP().click(); await V(300);
    document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00"; tabt = 2; var kv23 = kvit.length;
    document.getElementById("mpGem").click(); await V(600);
    ok(PLAN.length === n23 + 1 && kvit.length === kv23 && !besk.some(function (b) { return /Intet er gemt/.test(b); }), "23 · et tabt svar sagde »Intet er gemt« eller kvitterede: " + JSON.stringify(besk.slice(-2)) + " / " + (PLAN.length - n23));
    ok(synlig("#mailsBesk") && document.getElementById("mpGem"), "23 · arket lukkede, selv om vi ikke ved, om planen er gemt");
    document.getElementById("mpKl").value = "10:00"; var tx23 = document.getElementById("arkTekst"); if (tx23) { tx23.value = "Hej {fornavn},\n\nRettet tekst."; try { tx23.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {} }
    document.getElementById("mpGem").click(); await V(700);
    var p23 = PLAN.filter(function (x) { return x.emne === "Gemsvar"; }), k23 = (kvit[kvit.length - 1] || {}).t || "";
    ok(p23.length === 1 && PLAN.length === n23 + 1, "23 · der blev mere end én plan: " + p23.length);
    ok(p23[0] && p23[0].send_kl === "2027-01-04T09:00:00.000Z" && /Rettet tekst/.test(p23[0].tekst), "23 · den gemte plan har ikke det nye tidspunkt og den nye tekst: " + JSON.stringify(p23[0] ? [p23[0].send_kl, p23[0].tekst] : null));
    ok(/^Mailen sendes mandag 4\. januar kl\. 10\.00\.$/.test(k23) && p23[0] && mailsDkTid(p23[0].send_kl) === "mandag 4. januar kl. 10.00", "23 · kvitteringen og den gemte række er ikke ens: " + k23 + " / " + (p23[0] && p23[0].send_kl));
    tabt = 0; try { arkLuk(true); } catch (e) {} MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailsTegn(); await V(300);
    /* 24 · VEJEN (Chef 2/1, trin for trin som Ida, med tryk på knapperne): skriv til én person → planlæg mandag 4. januar kl. 08.00 → ret teksten → flyt til 10.00 → annullér → fortryd. Efter hvert trin: den gemte række og det, hun ser, er ens */
    var knap24 = function (t, rod) { return [].find.call(document.querySelectorAll((rod || "#mailOutHost") + " button"), function (b) { return ren(b.textContent) === t && b.getClientRects().length; }); };
    var raek24 = function (id) { var e = document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + id + '"]'); return e ? ren(e.textContent) : ""; };
    var n24 = PLAN.length; mailOutNyMed(["p1"], []); await V(900); skrivMail("Vejen til mandag", "Hej {fornavn},\n\nFørste udgave."); await V(300);
    ok(knapP() && synlig(knapP()), "24 · »Vælg tidspunkt« kan ikke ses"); knapP().click(); await V(300);
    ok(ren((document.getElementById("mpTekst") || {}).textContent) === "1 får mailen", "24 · arket siger ikke »1 får mailen«: " + ren((document.getElementById("mpTekst") || {}).textContent));
    document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00"; document.getElementById("mpGem").click(); await V(700);
    var p24 = PLAN.filter(function (x) { return x.emne === "Vejen til mandag"; })[0];
    ok(PLAN.length === n24 + 1 && p24 && p24.send_kl === "2027-01-04T07:00:00.000Z" && JSON.stringify(p24.kontakter) === '["p1"]' && /^Mailen sendes mandag 4\. januar kl\. 08\.00\.$/.test((kvit[kvit.length - 1] || {}).t || ""), "24 · planlæg: " + JSON.stringify(p24 ? [p24.send_kl, p24.kontakter] : null) + " / " + ((kvit[kvit.length - 1] || {}).t));
    var id24 = p24 && p24.id; try { mrGaaTil("mails"); } catch (e) {} MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailsTegn(); await V(400);
    ok(/Vejen til mandag/.test(raek24(id24)) && /^Vejen til mandag ?Planlagt · mandag 4\. januar kl\. 08\.00/.test(raek24(id24)), "24 · rækken i Sendte mails: " + raek24(id24));
    var sp24 = [].map.call(document.querySelectorAll('#mailOutHost .mailout-plan-r[data-plan="' + id24 + '"] .mailout-r-s span'), function (e) { return getComputedStyle(e).whiteSpace + ":" + ren(e.textContent); });
    ok(sp24.indexOf("nowrap:1 modtager") > -1 && sp24.every(function (x) { return /^nowrap:/.test(x); }), "24 · linjen kan deles midt i et led (UDEN BRUD, Chef 2/1): " + sp24.join(" | "));
    var r24 = document.querySelector('#mailOutHost .mailout-plan-r[data-plan="' + id24 + '"]'); if (r24) { r24.click(); await V(500); }
    var ret24 = knap24("Ret"); ok(!!ret24, "24 · »Ret« kan ikke ses på planens side"); if (ret24) { ret24.click(); await V(1100); }
    skrivMail("Vejen til mandag", "Hej {fornavn},\n\nAnden udgave."); await V(300); if (knapP()) { knapP().click(); await V(700); }
    ok(p24 && /Anden udgave/.test(p24.tekst) && p24.send_kl === "2027-01-04T07:00:00.000Z" && PLAN.length === n24 + 1, "24 · ret: " + JSON.stringify(p24 ? [p24.tekst, p24.send_kl] : null));
    MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailsTegn(); await V(300); mailOutAabn("plan:" + id24); await V(400);
    var fl24 = knap24("Flyt"); ok(!!fl24, "24 · »Flyt« kan ikke ses"); if (fl24) { fl24.click(); await V(400); }
    if (document.getElementById("mpKl")) { document.getElementById("mpKl").value = "10:00"; document.getElementById("mpGem").click(); await V(700); }
    ok(p24 && p24.send_kl === "2027-01-04T09:00:00.000Z" && /Anden udgave/.test(p24.tekst) && /^Mailen er flyttet til mandag 4\. januar kl\. 10\.00\.$/.test((kvit[kvit.length - 1] || {}).t || ""), "24 · flyt: " + (p24 && p24.send_kl) + " / " + ((kvit[kvit.length - 1] || {}).t));
    MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailsTegn(); await V(300); mailOutAabn("plan:" + id24); await V(400);
    var an24 = knap24("Annullér"); ok(!!an24, "24 · »Annullér« kan ikke ses"); if (an24) { an24.click(); await V(700); }
    var kv24 = kvit[kvit.length - 1] || {};
    ok(p24 && p24.status === "annulleret" && !raek24(id24) && kv24.t === "Planlægningen er annulleret." && typeof kv24.f === "function", "24 · annullér: " + (p24 && p24.status) + " / " + kv24.t);
    if (typeof kv24.f === "function") { kv24.f(); await V(700); }
    ok(p24 && p24.status === "venter" && p24.send_kl === "2027-01-04T09:00:00.000Z" && /Anden udgave/.test(p24.tekst) && /kl\. 10\.00/.test(raek24(id24)) && /^Mailen sendes igen mandag 4\. januar kl\. 10\.00\.$/.test((kvit[kvit.length - 1] || {}).t || ""), "24 · fortryd: " + (p24 && [p24.status, p24.send_kl]) + " / " + raek24(id24) + " / " + ((kvit[kvit.length - 1] || {}).t));
    ok(PLAN.filter(function (x) { return x.emne === "Vejen til mandag"; }).length === 1 && !kald.some(function (x) { return x[0] === "invoke" && !/^(svar|retur|samtaler|status)$/.test(x[2]); }), "24 · der blev mere end én plan, eller appen sendte selv");
    MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailsTegn(); await V(300);
    /* 25 · INGEN ANNULLER (Chef 2/1, Idas lås 7/10 »jeg vil ikke finde en eneste med annuller knap«): tidspunkt- og Flyt-arket har ingen Annuller-knap, husets kryds (Idas lås 7/10, DESIGNLÅS: hvid cirkel 40 px inde i øverste højre hjørne, 14 px fra top og højre ±1) rører ikke overskriften og lukker, tryk udenfor lukker, og den røde knap står alene i fuld bredde */
    var tjek25 = async function (hvad) {
      var a = document.querySelector("#mailsBesk .mailout-plan-ark"), o = document.getElementById("mailsBesk");
      ok(a && synlig(a), "25 · " + hvad + ": arket åbnede ikke"); if (!a) return;
      await V(1400);   /* arket står stille, og arkKrydsPlacer har målt færdig */
      var ann = [].filter.call(o.querySelectorAll("button"), function (b) { return /annull?[eé]r/i.test(b.textContent || ""); });
      ok(!ann.length, "25 · " + hvad + ": arket har en knap med »" + (ann[0] ? ren(ann[0].textContent) : "") + "« (Idas lås 7/10)");
      var k = o.querySelector(".ark-kryds"), ar = a.getBoundingClientRect(), kr = k ? k.getBoundingClientRect() : null;
      ok(k && synlig(k) && Math.abs(kr.width - 40) <= 1 && Math.abs(kr.height - 40) <= 1 && Math.abs(kr.top - ar.top - 14) <= 1 && Math.abs(ar.right - kr.right - 14) <= 1, "25 · " + hvad + ": husets kryds er ikke 40 px inde i øverste højre hjørne, 14 px fra top og højre: " + (kr ? "kryds " + [Math.round(kr.width), Math.round(kr.top - ar.top), Math.round(ar.right - kr.right)] + " (bredde, fra top, fra højre)" : "intet kryds"));
      var tt = a.querySelector(".mb-t"), rg = document.createRange(); if (tt) rg.selectNodeContents(tt); var tr = tt ? [].slice.call(rg.getClientRects()) : [];
      var roer = kr && tr.some(function (q) { return q.right > kr.left && q.left < kr.right && q.bottom > kr.top && q.top < kr.bottom; });
      ok(tt && tr.length && !roer, "25 · " + hvad + ": overskriften »" + (tt ? ren(tt.textContent) : "") + "« rører krydset ved " + innerWidth + " px");
      var g = document.getElementById("mpGem"), kn = a.querySelector(".mb-knapper"), gr = g && g.getBoundingClientRect(), nr = kn && kn.getBoundingClientRect();
      ok(g && kn && kn.querySelectorAll("button").length === 1 && Math.abs(gr.width - nr.width) <= 1, "25 · " + hvad + ": den røde knap står ikke alene i fuld bredde");
      if (k) { k.click(); await V(300); } ok(!synlig(o) && !document.querySelector("#mailsBesk .mailout-plan-ark"), "25 · " + hvad + ": krydset lukkede ikke arket");
    };
    mailOutNyMed(["p1"], []); await V(900); skrivMail("Kryds", "Hej {fornavn}"); await V(200); if (knapP()) { knapP().click(); await V(500); }
    await tjek25("Vælg tidspunkt");
    if (knapP()) { knapP().click(); await V(500); } var ob25 = document.getElementById("mailsBesk"); if (ob25) { ob25.dispatchEvent(new MouseEvent("click", { bubbles: true })); await V(300); }
    ok(!document.querySelector("#mailsBesk .mailout-plan-ark") || !synlig(ob25), "25 · tryk udenfor lukkede ikke tidspunkt-arket");
    try { arkLuk(true); mailOutKladdeRyd(); } catch (e) {} await V(400);
    mailOutPlanTidArk(id24); await V(500); await tjek25("Flyt");
    /* 27 · PLANLOFT (Chef 2/1, Ny kunde): »Vælg tidspunkt« arver ikke Sends loft på 40 — 41, 45 og 250 kan planlægges; 251, fornavn og emne siges af mailOutPlanKlar; slået fra KUN mens mailen sendes; Send nu har stadig loftet på 40 */
    var Cg27 = CUSTOMERS, M27 = []; for (var i27 = 1; i27 <= 251; i27++) M27.push({ id: "q" + i27, kunde: "Butik " + i27, kontaktperson: ["Anne", "Ole", "Lise", "Jens", "Mette", "Karen", "Peter", "Hanne"][i27 % 8] + " Efternavn" + i27, email: "q" + i27 + "@eksempel.dk", status: "Kunde" });
    M27.push({ id: "u1", kunde: "Firma uden navn", kontaktperson: "", email: "u1@eksempel.dk", status: "Kunde" });
    CUSTOMERS = C.concat(M27);
    var lukNy27 = async function () { try { mailsBeskaerLuk(); } catch (e) {} try { arkLuk(true); mailOutKladdeRyd(); } catch (e) {} await V(300); };
    var ids27 = function (n) { var u = []; for (var j = 1; j <= n; j++) u.push("q" + j); return u; };
    var plan27 = async function (n) {
      var foer = PLAN.length; besk.length = 0; mailOutNyMed(ids27(n), []); await V(1400); skrivMail("Loft " + n, "Hej {fornavn},\n\nVi ses."); await V(400);
      var k = knapP(), aaben = !!(k && !k.disabled); if (aaben) { k.click(); await V(400); }
      var g27 = document.getElementById("mpGem"); if (g27) { document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00"; g27.click(); await V(700); }
      var ny = PLAN.length === foer + 1 ? PLAN[PLAN.length - 1] : null, alle = !!(ny && ny.kontakter.length === n && ids27(n).every(function (x) { return ny.kontakter.indexOf(x) > -1; }));
      ok(aaben && ny && alle, "27 · " + n + " modtagere kan ikke planlægges (knappen " + (k ? (k.disabled ? "slået fra" : "åben") : "findes ikke") + ", planer " + (PLAN.length - foer) + ", id'er " + (ny ? ny.kontakter.length : 0) + ", besked " + JSON.stringify(besk) + ")");
      await lukNy27(); };
    /* Send nu: loftet på 40 er uændret (Idas klik 30/12) */
    mailOutNyMed(ids27(41), []); await V(1400); skrivMail("Loft 41", "Hej {fornavn},\n\nVi ses."); await V(400);
    ok(pille() && pille().disabled && /^Højst 40 ad gangen · 41 valgt$/.test(ren(pille().textContent)), "27 · Send nu har ikke længere loftet på 40: " + (pille() ? ren(pille().textContent) + (pille().disabled ? " (slået fra)" : " (åben)") : "ingen"));
    await lukNy27();
    await plan27(41); await plan27(45); await plan27(250);
    var besked27 = async function (ids, emne, tekst) { besk.length = 0; mailOutNyMed(ids, []); await V(1400); skrivMail(emne, tekst); await V(400); var k = knapP(); var aaben = !!(k && !k.disabled); if (aaben) { k.click(); await V(400); } var arkAabent = !!document.querySelector("#mailsBesk .mailout-plan-ark"); var b = besk.slice(); await lukNy27(); return { aaben: aaben, ark: arkAabent, besk: b }; };
    var r27 = await besked27(ids27(251), "Loft 251", "Hej {fornavn},\n\nVi ses.");
    ok(r27.aaben && !r27.ark && r27.besk.indexOf("Højst 250 pr. mail. 251 er valgt.") > -1, "27 · 251 siger ikke »Højst 250 pr. mail. 251 er valgt.«: " + JSON.stringify(r27));
    r27 = await besked27(["q1", "u1"], "Uden navn", "Hej {fornavn},\n\nVi ses.");
    ok(r27.aaben && !r27.ark && r27.besk.some(function (x) { return /^1 mangler fornavn\. Skriv navnet, eller tag dem ud\.$/.test(x); }), "27 · uden fornavn siges ikke: " + JSON.stringify(r27));
    r27 = await besked27(["q1", "q2"], "", "Hej {fornavn},\n\nVi ses.");
    ok(r27.aaben && !r27.ark && r27.besk.indexOf("Skriv emnet.") > -1, "27 · tomt emne siger ikke »Skriv emnet.«: " + JSON.stringify(r27));
    /* under »Sender …«: slået fra, og den kan ikke åbnes */
    mailOutNyMed(["q1", "q2"], []); await V(1400); skrivMail("Sender", "Hej {fornavn},\n\nVi ses."); await V(300);
    var slip27 = null, f27 = mailOutEnAfGangen(function () { return new Promise(function (r) { slip27 = r; }); }), p27 = f27("", "udvalgte"); await V(150);
    var under27 = !!(knapP() && knapP().disabled); besk.length = 0; try { mailOutPlanTidArk(""); } catch (e) {} await V(200); var arkUnder27 = !!document.querySelector("#mailsBesk .mailout-plan-ark");
    if (slip27) slip27(true); try { await p27; } catch (e) {} await V(200);
    ok(under27 && !arkUnder27, "27 · under »Sender …« kan mailen også planlægges (knappen " + (under27 ? "slået fra" : "åben") + ", arket " + (arkUnder27 ? "åbnede" : "åbnede ikke") + ")");
    ok(knapP() && !knapP().disabled, "27 · »Vælg tidspunkt« er stadig slået fra, efter mailen er sendt");
    await lukNy27(); CUSTOMERS = Cg27; await V(300);
    /* 28 · FILTERNUL (Chef 2/1, Ny kunde): Filtrér skærer ned som i CRM, og linjen siger hvad der skete — samme linje, samme skrift; Send-knappens tal passer */
    var Cg28 = CUSTOMERS; CUSTOMERS = [C[0], C[1], Object.assign({}, C[2], { status: "Lead", source: "Gamle kunder" })];   /* en gammel kunde står som Lead, men får mailen */
    var linje28 = function () { return ren((document.querySelector("#arkSlor #mailoutHvemK") || {}).textContent || ""); };
    var skrift28 = function () { var e = document.querySelector("#arkSlor #mailoutHvemK .mailout-tal-faar"); return e ? getComputedStyle(e).fontSize + " " + getComputedStyle(e).fontWeight + " " + getComputedStyle(e).color : "ingen"; };
    var saet28 = async function (regler) { MAILOUT_FILTER.regler = regler; MAILOUT_FILTER_ID = null; mailOutTilSync(); mailOutUdvTegn(); try { mailOutFilterTegn(); } catch (e) {} await V(400); };
    mailOutNyMed(["p1", "p2", "p3"], []); await V(1400); skrivMail("Filter", "Hej {fornavn},\n\nVi ses."); await V(300);
    var s0 = skrift28();
    ok(/^3 får mailen/.test(linje28()) && pille() && ren(pille().textContent) === "Send til 3", "28 · uden filter står der ikke »3 får mailen« og »Send til 3«: " + linje28() + " / " + (pille() ? ren(pille().textContent) : ""));
    await saet28([{ felt: "status", op: "ikke", vaerdi: "Lead" }]);
    ok(/^2 af 3 får mailen/.test(linje28()) && MAILOUT_UDV.length === 2 && pille() && ren(pille().textContent) === "Send til 2", "28 · filteret tager nogle, men linjen siger ikke »2 af 3 får mailen« med »Send til 2«: " + linje28() + " / " + (pille() ? ren(pille().textContent) : "") + " / valgt " + MAILOUT_UDV.length);
    ok(skrift28() === s0, "28 · linjen skifter skrift, når filteret skærer ned: " + s0 + " → " + skrift28());
    await saet28([{ felt: "status", op: "ikke", vaerdi: "Kunde" }, { felt: "status", op: "ikke", vaerdi: "Lead" }]);
    ok(linje28() === "Ingen af de 3 passer til filteret" && MAILOUT_UDV.length === 0 && pille() && pille().disabled, "28 · filteret tager alle, men linjen siger ikke »Ingen af de 3 passer til filteret« (og Send slået fra): " + linje28() + " / " + (pille() ? ren(pille().textContent) + (pille().disabled ? " slået fra" : " åben") : ""));
    ok(skrift28() === s0 && document.querySelectorAll("#arkSlor #mailoutHvemK .mailout-tal-faar").length === 1, "28 · »Ingen af de 3« står ikke i samme linje og skrift: " + skrift28());
    await saet28([]);
    ok(/^3 får mailen/.test(linje28()) && pille() && ren(pille().textContent) === "Send til 3", "28 · filteret fjernet, men linjen er ikke »3 får mailen« igen: " + linje28());
    try { mailOutFilterNul(); } catch (e) {} await lukNy27(); CUSTOMERS = Cg28; await V(300);
    /* 29 · KVITNEJ (Chef 2/1, KVITBEVIS): siger serveren nej, står der hverken »Gemt« eller »Sendt«, og det, hun har skrevet, bliver stående — Ret på planen, fornavn i Til og skabelon */
    var harGemt29 = function () { return kvit.some(function (x) { return /Gemt|Sendt/.test(x.t || ""); }); };
    PLAN.push({ id: "nej29", status: "venter", send_kl: "2027-01-04T07:00:00.000Z", emne: "Før", tekst: "Hej {fornavn},\n\nFør.", kontakter: ["p1"], set_kl: null, resultat: null, mail_outlook_id: null, forsoeg: 0 }); await mailOutPlanHent(); await V(200);   /* Ret finder planen i MAILOUT_PLANER */
    kvit.length = 0; besk.length = 0; mailOutPlanRetAabn("nej29"); await V(1400); skrivMail("Rettet emne", "Hej {fornavn},\n\nRettet tekst."); await V(300);
    planFejl = true; if (knapP()) { knapP().click(); await V(700); } planFejl = false;
    var tx29 = document.getElementById("arkTekst");
    ok(!harGemt29() && besk.some(function (x) { return /kunne ikke gemmes/.test(x); }) && tx29 && /Rettet tekst/.test(tx29.value) && MAILOUT_PLAN_RET === "nej29", "29 · Ret: serveren sagde nej, men der står »Gemt«, eller teksten er væk: kvit " + JSON.stringify(kvit.map(function (x) { return x.t; })) + " besked " + JSON.stringify(besk) + " tekst " + (tx29 ? JSON.stringify(tx29.value.slice(0, 40)) : "væk"));
    MAILOUT_PLAN_RET = null; await lukNy27(); PLAN = PLAN.filter(function (x) { return x.id !== "nej29"; }); await mailOutPlanHent();
    var navnC = { id: "n29", kunde: "Firma", kontaktperson: "", email: "n29@eksempel.dk", status: "Kunde" }; CUSTOMERS = C.concat([navnC]);
    var felt29 = document.createElement("input"); felt29.value = "Mette"; document.body.appendChild(felt29); kvit.length = 0; besk.length = 0;
    try { await mailOutNavnGem("n29", felt29); } catch (e) {}
    ok(!harGemt29() && besk.indexOf("Navnet blev ikke gemt. Prøv igen.") > -1 && felt29.value === "Mette" && navnC.kontaktperson === "", "29 · fornavn: serveren sagde nej, men der står »Gemt«, eller navnet er væk: kvit " + JSON.stringify(kvit.map(function (x) { return x.t; })) + " besked " + JSON.stringify(besk) + " felt " + felt29.value + " kontakt " + JSON.stringify(navnC.kontaktperson));
    felt29.remove(); CUSTOMERS = C;
    mailOutNyMed(["p1"], []); await V(1400); skrivMail("Skabelon", "Hej {fornavn},\n\nMin skabelon."); await V(300);
    var sn29 = document.getElementById("mailoutSkabNavn"), egen29 = !sn29; if (egen29) { sn29 = document.createElement("input"); sn29.id = "mailoutSkabNavn"; document.body.appendChild(sn29); } sn29.value = "Mandag"; kvit.length = 0; besk.length = 0;
    try { await mailSkabGemKlik("ny"); } catch (e) {}
    var tx29b = document.getElementById("arkTekst");
    ok(!harGemt29() && besk.concat(kvit.map(function (x) { return x.t; })).some(function (x) { return /kunne ikke gemmes/.test(x); }) && tx29b && /Min skabelon/.test(tx29b.value) && sn29.value === "Mandag", "29 · skabelon: serveren sagde nej, men der står »Gemt«, eller det skrevne er væk: kvit " + JSON.stringify(kvit.map(function (x) { return x.t; })) + " besked " + JSON.stringify(besk));
    if (egen29) sn29.remove(); await lukNy27();
    /* 30 · KLADDEKRYDS (Chef 2/1, MÅLT af Ny kunde: krydset slettede mailen): kryds, klik udenfor, Escape og træk ned beholder kladden (»Kladden er gemt.« · »Slet«); næste Ny mail henter den (»Kladden er hentet.«);
       modtagere kun som id'er; CRM's modtagere vinder; fejlet Send og Ret rører den ikke; Slet tømmer; husets »fedt«-kladde opfører sig som før */
    var NK = "energida_nymail_kladde", kl30 = function () { try { return JSON.parse(localStorage.getItem(NK) || "null"); } catch (e) { return null; } };
    var kvitT30 = function () { var k = document.getElementById("husKvit"); return k && k.classList.contains("on") ? ren(k.textContent) : ""; };
    var kvitSlet30 = function () { var k = document.getElementById("husKvit"), b = k && k.querySelector(".hus-kvit-fortryd"); return b && ren(b.textContent) === "Slet" ? b : null; };
    var ny30 = async function (emne, ids) { mailOutNyArk(); await V(900); if (ids) { MAILOUT_TOK = ids.map(function (i) { return { a: "person", id: i }; }); mailOutTilSync(); mailOutUdvTegn(); } await V(200); if (emne != null) skrivMail(emne, "Hej {fornavn},\n\nEn lang mail, " + emne + "."); await V(400); };
    var luk30 = {
      kryds: async function () { var k = [].filter.call(document.querySelectorAll(".ark-kryds"), function (x) { return x.__popup && x.__popup.classList && x.__popup.classList.contains("mailout-ark") && synlig(x); })[0]; if (k) k.click(); else throw new Error("intet kryds"); },
      udenfor: async function () { var d = document.getElementById("arkSlor"); d.dispatchEvent(new MouseEvent("click", { bubbles: true })); },
      escape: async function () { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); },
      traekned: async function () { arkLuk(); }   /* træk ned kalder arkLuk() (LÆST: arkens touchend) */ };
    mailOutKladdeRyd(); var hkStub30 = window.husKvit; window.husKvit = gl.kvit;   /* 30 læser husets kvittering i siden: den rigtige husKvit, ikke prøvens stub */
    var veje30 = Object.keys(luk30);
    for (var v30 = 0; v30 < veje30.length; v30++) { var vej = veje30[v30];
      await ny30("Mandag " + vej, ["p1"]); var fejl30 = ""; try { await luk30[vej](); } catch (e) { fejl30 = e.message; } await V(500);
      var k30 = kl30(), lukket30 = !document.querySelector("#arkSlor .ark.mailout-ark");
      ok(lukket30 && k30 && k30.emne === "Mandag " + vej && JSON.stringify(k30.tok) === '[{"a":"person","id":"p1"}]' && !/anne|hansen|eksempel/i.test(JSON.stringify(k30)), "30 · " + vej + ": arket lukkede ikke, eller kladden er ikke beholdt med kun id'er: " + fejl30 + " lukket " + lukket30 + " " + JSON.stringify(k30));
      ok(/^Kladden er gemt\./.test(kvitT30()) && kvitSlet30(), "30 · " + vej + ": kvitteringen er ikke »Kladden er gemt.« · »Slet«: " + kvitT30());
      await ny30(null); var ti30 = document.getElementById("arkTitel");
      ok(ti30 && ti30.value === "Mandag " + vej && MAILOUT_UDV.join(",") === "p1" && /^Kladden er hentet\./.test(kvitT30()) && kvitSlet30(), "30 · " + vej + ": næste Ny mail henter ikke kladden (emne, modtager, »Kladden er hentet.« · »Slet«): " + (ti30 ? ti30.value : "") + " / " + MAILOUT_UDV.join(",") + " / " + kvitT30());
      await lukNy27(); mailOutKladdeRyd(); }
    /* kun »Hej {fornavn},« = intet gemt og ingen kvittering */
    await ny30(null, ["p1"]); var kk30 = document.getElementById("husKvit"); if (kk30) kk30.classList.remove("on"); arkLuk(); await V(400);
    ok(!kl30() && !/Kladden/.test(kvitT30()), "30 · en tom mail (kun »Hej {fornavn},«) gav en kladde eller en kvittering: " + JSON.stringify(kl30()) + " / " + kvitT30());
    /* genindlæsning midt i mailen: skrevet + valgt er gemt, før arket lukkes */
    await ny30("Midt i", ["p1", "p2"]); var g30 = kl30();
    ok(g30 && g30.emne === "Midt i" && g30.tok.length === 2, "30 · midt i mailen er teksten og modtagerne ikke gemt (genindlæsning ville tabe dem): " + JSON.stringify(g30));
    try { mailsBeskaerLuk(); } catch (e) {} try { arkLuk(true); } catch (e) {} await V(300);   /* som en genindlæsning: arket væk, kladden bliver */
    /* CRM-vejen: CRM's modtagere vinder, teksten kommer med */
    mailOutNyMed(["p2"], []); await V(1200); var tc30 = document.getElementById("arkTitel");
    ok(tc30 && tc30.value === "Midt i" && MAILOUT_UDV.join(",") === "p2" && /Kladden er hentet\. Modtagerne er dem fra CRM\./.test(kvitT30()), "30 · CRM-vejen: modtagerne er ikke CRM's, eller teksten kom ikke med: " + (tc30 ? tc30.value : "") + " / " + MAILOUT_UDV.join(",") + " / " + kvitT30());
    /* fejlet Send: kladden bliver */
    var inv30 = sb.functions.invoke; sb.functions.invoke = async function () { return { data: null, error: { message: "Failed to fetch" } }; };
    if (pille() && !pille().disabled) { pille().click(); await V(500); var ja30 = [].filter.call(document.querySelectorAll("button"), function (b) { return synlig(b) && /^Send( til \d+)?$/.test(ren(b.textContent)) && !b.classList.contains("ark-send-pille"); })[0]; if (ja30) { ja30.click(); await V(800); } }
    sb.functions.invoke = inv30;
    ok(kl30() && kl30().emne === "Midt i", "30 · en fejlet Send slettede kladden: " + JSON.stringify(kl30()));
    /* Slet tømmer emne, tekst og modtagere */
    try { arkLuk(true); } catch (e) {} await V(300); await ny30(null); var sl30 = kvitSlet30(); if (sl30) { sl30.click(); await V(400); }
    var ts30 = document.getElementById("arkTitel"), tt30 = document.getElementById("arkTekst");
    ok(sl30 && !kl30() && ts30 && ts30.value === "" && tt30 && tt30.value === MAILOUT_START && !MAILOUT_UDV.length, "30 · »Slet« tømmer ikke emne, tekst og modtagere: " + JSON.stringify([ts30 && ts30.value, tt30 && tt30.value, MAILOUT_UDV, kl30()]));
    await lukNy27(); mailOutKladdeRyd();
    /* to faner: den anden fane skriver kladden, denne henter den nyeste; sender den anden fane, mister denne ikke sin egen åbne mail */
    localStorage.setItem(NK, JSON.stringify({ emne: "Fra den anden fane", tekst: "Hej {fornavn},\n\nAnden fane.", tok: [{ a: "person", id: "p3" }], t: Date.now() }));
    await ny30(null); var ta30 = document.getElementById("arkTitel");
    ok(ta30 && ta30.value === "Fra den anden fane" && MAILOUT_UDV.join(",") === "p3", "30 · to faner: kladden fra den anden fane hentes ikke: " + (ta30 ? ta30.value : ""));
    skrivMail("Min egen", "Hej {fornavn},\n\nMin egen tekst."); await V(200); localStorage.removeItem(NK); arkLuk(); await V(400);
    ok(kl30() && kl30().emne === "Min egen", "30 · to faner: den anden fanes Send slettede denne fanes åbne mail: " + JSON.stringify(kl30()));
    await lukNy27();
    /* Ret på en planlagt mail hverken læser eller overskriver kladden */
    var før30 = localStorage.getItem(NK); PLAN.push({ id: "ret30", status: "venter", send_kl: "2027-01-04T07:00:00.000Z", emne: "Planens emne", tekst: "Hej {fornavn},\n\nPlanens tekst.", kontakter: ["p1"], set_kl: null, resultat: null, mail_outlook_id: null, forsoeg: 0 });
    await mailOutPlanHent(); await V(200); mailOutPlanRetAabn("ret30"); await V(1400); var tr30 = document.getElementById("arkTitel");
    var læst30 = tr30 && tr30.value === "Planens emne"; if (tr30) skrivMail("Rettet i planen", "Hej {fornavn},\n\nRettet."); await V(300); arkLuk(); await V(400);
    ok(læst30 && localStorage.getItem(NK) === før30, "30 · Ret på planen læste eller overskrev kladden: " + (tr30 ? "" : "intet ark ") + String(localStorage.getItem(NK)).slice(0, 80));
    MAILOUT_PLAN_RET = null; PLAN = PLAN.filter(function (x) { return x.id !== "ret30"; }); await mailOutPlanHent(); await lukNy27(); mailOutKladdeRyd(); window.husKvit = hkStub30;
    /* Log ud rydder kladden (LÆST: doLogout — logges ikke ud i prøven) */
    ok(/localStorage\.removeItem\("energida_nymail_kladde"\)/.test(String(doLogout)), "30 · Log ud rydder ikke mailens kladde");
    /* husets »Jeg har set noget fedt«: bevidst luk = glemt, som før */
    try { kundeArkAabn("fedt"); } catch (e) {} await V(700); var fk30 = ARK && ARK.kladde;
    if (fk30) { var tf30 = document.getElementById("arkTekst"); tf30.value = "Fedt opslag"; try { arkKladdeGem(); } catch (e) {} }
    var fGemt30 = !!(fk30 && localStorage.getItem(fk30)); try { arkLuk(); } catch (e) {} await V(400);
    ok(!fk30 || (fGemt30 && !localStorage.getItem(fk30)), "30 · »Jeg har set noget fedt« opfører sig ikke som før (kladde " + fk30 + ", gemt " + fGemt30 + ", efter luk " + (fk30 ? localStorage.getItem(fk30) : "") + ")");
    ok(!!fk30, "30 · »Jeg har set noget fedt« har ingen kladde at måle på");
    await V(300);
    /* 32 · KLADDEUDE (Chef 2/1, LÆST): præcis de samme id'er i det, Send ville sende, før luk og efter åbn — liste med tre fjernede, liste med filter, begge dele, enkeltpersoner, en liste med en slettet kontakt; kryds og genindlæsning */
    var Cg32 = CUSTOMERS, M32 = []; for (var i32 = 1; i32 <= 45; i32++) M32.push(Object.assign({ id: "r" + i32, kunde: "Butik " + i32, kontaktperson: ["Anne", "Ole", "Lise", "Jens"][i32 % 4] + " Efternavn" + i32, email: "r" + i32 + "@eksempel.dk", status: "Kunde" }, i32 % 2 ? {} : { status: "Lead", source: "Gamle kunder" }));
    CUSTOMERS = C.concat(M32); await V(200);
    var liste32 = function () { var u = []; for (var j = 1; j <= 45; j++) u.push("r" + j); return u; };
    var sender32 = function () { try { return mailOutVurder(mailOutKontakter("udvalgte")).faar.map(function (c) { return String(c.id); }).sort().join(","); } catch (e) { return "fejl:" + e.message; } };
    var sag32 = [
      { n: "liste med tre fjernede", tok: [{ a: "liste", v: "Forårsliste", ids: liste32() }], ude: ["r3", "r10", "r21"] },
      { n: "liste med filter", tok: [{ a: "liste", v: "Forårsliste", ids: liste32() }], fl: [{ felt: "status", op: "ikke", vaerdi: "Lead" }] },
      { n: "liste med fjernede og filter", tok: [{ a: "liste", v: "Forårsliste", ids: liste32() }], ude: ["r3", "r7", "r11"], fl: [{ felt: "status", op: "ikke", vaerdi: "Lead" }] },
      { n: "enkeltpersoner", tok: ["r1", "r2", "r5", "r9"].map(function (i) { return { a: "person", id: i }; }), ude: [] },
      { n: "liste med en slettet kontakt", tok: [{ a: "liste", v: "Forårsliste", ids: liste32() }], ude: ["r4"], slet: "r13" }];
    for (var v32 = 0; v32 < 2; v32++) { var maade32 = v32 ? "genindlæsning" : "kryds";
      for (var k32 = 0; k32 < sag32.length; k32++) { var sg = sag32[k32]; CUSTOMERS = C.concat(M32); mailOutKladdeRyd(); await lukNy27(); mailOutKladdeRyd();
        mailOutNyArk(); await V(900); MAILOUT_TOK = JSON.parse(JSON.stringify(sg.tok)); mailOutTilSync(); mailOutUdvTegn(); await V(200);
        (sg.ude || []).forEach(function (i) { mailOutTagUd(i); }); if (sg.fl) await saet28(JSON.parse(JSON.stringify(sg.fl)));
        skrivMail("Kladde 32 " + k32, "Hej {fornavn},\n\nEn mail med udvalgte."); await V(400);
        var foer32 = sender32(), nFoer = foer32.split(",").length;
        if (v32) { try { arkLuk(true); } catch (e) {} MAILOUT_TIL_UDE = {}; mailOutFilterNul(); MAILOUT_TOK = []; MAILOUT_UDV = []; } else { await luk30.kryds(); } await V(500);
        if (sg.slet) CUSTOMERS = CUSTOMERS.filter(function (c) { return c.id !== sg.slet; });
        kvit.length = 0; mailOutNyArk(); await V(1600);
        var efter32 = sender32(), forv32 = sg.slet ? foer32.split(",").filter(function (i) { return i !== sg.slet; }).join(",") : foer32;
        var udeOk = (sg.ude || []).every(function (i) { return efter32.split(",").indexOf(i) < 0; });
        ok(efter32 === forv32 && udeOk && ((sg.ude || []).length || sg.fl ? nFoer < 45 : nFoer === (sg.tok.length === 1 ? 45 : sg.tok.length)), "32 · " + maade32 + ", " + sg.n + ": Send ville ikke sende præcis de samme id'er efter åbn (" + nFoer + " før, " + (efter32 ? efter32.split(",").length : 0) + " efter" + (efter32 !== forv32 ? "; forskel: " + forv32.split(",").filter(function (i) { return efter32.split(",").indexOf(i) < 0; }).concat(efter32.split(",").filter(function (i) { return forv32.split(",").indexOf(i) < 0; }).map(function (i) { return "+" + i; })).slice(0, 6).join(" ") : "") + ")");
      } }
    /* en regel, der ikke kan gendannes (kolonnen findes ikke mere): modtagerne kommer ikke med, og kvitteringen siger det */
    CUSTOMERS = C.concat(M32); await lukNy27(); mailOutKladdeRyd();
    mailOutNyArk(); await V(900); MAILOUT_TOK = [{ a: "liste", v: "Forårsliste", ids: liste32() }]; mailOutTilSync(); await saet28([{ felt: "x_forsvundet32", op: "ikke", vaerdi: "Nord" }]); skrivMail("Kladde 32 regel", "Hej {fornavn},\n\nRegel."); await V(400);
    await luk30.kryds(); await V(500); kvit.length = 0; mailOutNyArk(); await V(1600);
    ok(sender32() === "" && kvit.some(function (x) { return /Kladden er hentet\. Vælg modtagerne igen\./.test((x && x.t) || x); }) && /Kladde 32 regel/.test((document.getElementById("arkTitel") || {}).value || ""), "32 · en regel, der ikke kan gendannes, gav modtagere eller sagde ikke »Vælg modtagerne igen.«: " + (sender32().split(",").length) + " " + JSON.stringify(kvit));
    await lukNy27(); mailOutKladdeRyd(); mailOutFilterNul(); CUSTOMERS = Cg32; await V(300);
    /* 33 · CRMSLET (Chef 2/1): »Slet« efter CRM-vejen tømmer kun emne og tekst; CRM's modtagere bliver stående */
    await lukNy27(); mailOutKladdeRyd(); await ny30("CRM slet", ["p1"]); await luk30.kryds(); await V(500);
    kvit.length = 0; mailOutNyMed(["p1", "p2", "p3"], []); await V(1400);
    var crmKv33 = kvit.some(function (x) { return /Modtagerne er dem fra CRM/.test((x && x.t) || x); }), hd33 = window.__KVIT_HANDLING;
    if (hd33 && hd33.tekst === "Slet") { await hd33.klik(); await V(500); }
    var ti33 = (document.getElementById("arkTitel") || {}).value, tx33 = (document.getElementById("arkTekst") || {}).value, m33 = sender32();
    ok(crmKv33 && hd33 && ti33 === "" && String(tx33 || "").trim() === MAILOUT_START.trim() && m33 === "p1,p2,p3" && !mailOutKladdeLaes(), "33 · »Slet« efter CRM-vejen tømte ikke kun emne og tekst: CRM-kvittering " + crmKv33 + ", emne " + JSON.stringify(ti33) + ", modtagere " + JSON.stringify(m33));
    await lukNy27(); mailOutKladdeRyd();
    /* 31 · PLANID (Chef 2/1, fundet af Ny kunde): tabt svar + tabt kontrol → luk/genindlæs → åbn → Planlæg giver præcis ÉN plan; rettet tekst åbner Ret; »Slet« og »Send nu« tjekker serveren først */
    mailOutKladdeRyd();
    var antal31 = function (e) { return PLAN.filter(function (x) { return x.emne === e; }).length; };
    var tabtPlan31 = async function (emne) { mailOutNyArk(); await V(900); MAILOUT_TOK = [{ a: "person", id: "p1" }]; mailOutTilSync(); mailOutUdvTegn(); await V(200); skrivMail(emne, "Hej {fornavn},\n\nTabt svar."); await V(300);
      if (knapP()) { knapP().click(); await V(400); } var g31 = document.getElementById("mpGem"); if (!g31) return false; document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00";
      besk.length = 0; tabt = 2; g31.click(); await V(900); tabt = 0; var vi = besk.some(function (x) { return /Vi ved ikke, om mailen er planlagt/.test(x); }); try { mailsBeskaerLuk(); } catch (e) {} await V(200); return vi; };
    var planIgen31 = async function (emne, tekst) {   /* som Ida: er Ny mail åben og tom, skriver hun igen og trykker Planlæg */
      if (!document.querySelector("#arkSlor .ark.mailout-ark")) { mailOutNyArk(); await V(1200); }
      if (!document.querySelector("#arkSlor .ark.mailout-ark") || MAILOUT_PLAN_RET) return;
      var ti = document.getElementById("arkTitel"); if (!ti.value) { MAILOUT_TOK = [{ a: "person", id: "p1" }]; mailOutTilSync(); mailOutUdvTegn(); await V(200); skrivMail(emne, tekst || "Hej {fornavn},\n\nTabt svar."); await V(300); }
      if (knapP() && !knapP().disabled) { knapP().click(); await V(400); } var g = document.getElementById("mpGem"); if (g) { document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00"; g.click(); await V(900); } try { mailsBeskaerLuk(); } catch (e) {} };
    /* A · luk → åbn → Planlæg */
    var vA = await tabtPlan31("Tabt A"); arkLuk(); await V(400); besk.length = 0; await planIgen31("Tabt A"); await V(300);
    ok(vA && antal31("Tabt A") === 1 && besk.some(function (x) { return /allerede planlagt/.test(x); }), "31 · A luk → åbn → Planlæg gav ikke præcis én plan med besked om, at den er planlagt: tabt " + vA + ", planer " + antal31("Tabt A") + ", besked " + JSON.stringify(besk));
    await lukNy27(); mailOutKladdeRyd();
    /* E · genindlæsning i stedet for luk (arket forsvinder uden luk) */
    var vE = await tabtPlan31("Tabt E"); try { arkLuk(true); } catch (e) {} await V(300); besk.length = 0; await planIgen31("Tabt E"); await V(300);
    ok(vE && antal31("Tabt E") === 1, "31 · E genindlæsning → åbn → Planlæg gav ikke præcis én plan: " + antal31("Tabt E") + " " + JSON.stringify(besk));
    await lukNy27(); mailOutKladdeRyd();
    /* B · rettet tekst efter det tabte svar → Ret med hendes tekst → Gem ændringer */
    var vB = await tabtPlan31("Tabt B"); skrivMail("Tabt B", "Hej {fornavn},\n\nRettet efter det tabte svar."); await V(300); arkLuk(); await V(400); besk.length = 0; mailOutNyArk(); await V(1400);
    var txB = document.getElementById("arkTekst"), retB = !!MAILOUT_PLAN_RET && /Rettet efter/.test((txB || {}).value || "") && besk.some(function (x) { return /Dine rettelser står her/.test(x); });
    if (retB && knapP()) { knapP().click(); await V(800); }   /* »Gem ændringer« i Ret — planen er rettet, arket lukker; hun planlægger ikke igen */
    var pB = PLAN.filter(function (x) { return x.emne === "Tabt B"; });
    ok(vB && retB && pB.length === 1 && /Rettet efter/.test(pB[0].tekst), "31 · B rettet tekst: planen åbnede ikke i Ret med hendes tekst, eller der blev to planer / den gamle tekst: Ret " + retB + ", planer " + pB.length + ", tekst " + (pB[0] ? JSON.stringify(pB[0].tekst.slice(-30)) : "") + " besked " + JSON.stringify(besk));
    MAILOUT_PLAN_RET = null; await lukNy27(); mailOutKladdeRyd();
    /* C · »Slet« på en kladde med et uafklaret id siger, at mailen er planlagt */
    var vC = await tabtPlan31("Tabt C"); arkLuk(); await V(400); planFejl = true; mailOutNyArk(); await V(1400); planFejl = false; besk.length = 0;
    var slC = kvitSlet30(); if (slC) { slC.click(); await V(700); } else { try { await mailOutKladdeSlet(); } catch (e) {} await V(300); }
    ok(vC && antal31("Tabt C") === 1 && besk.some(function (x) { return /allerede planlagt.*mailen sendes/.test(x); }), "31 · C »Slet« sagde ikke, at mailen allerede er planlagt og sendes: " + JSON.stringify(besk) + " planer " + antal31("Tabt C"));
    await lukNy27(); mailOutKladdeRyd();
    /* D · »Send nu« efter et uafklaret Planlæg sender ikke */
    var vD = await tabtPlan31("Tabt D"); arkLuk(); await V(400); planFejl = true; mailOutNyArk(); await V(1400); planFejl = false; besk.length = 0; kald.length = 0;
    var kvD = document.getElementById("arkKvit"); if (pille() && !pille().disabled) { pille().click(); await V(700); var jaD = [].filter.call(document.querySelectorAll("button"), function (b) { return synlig(b) && /^Send( til \d+)?$/.test(ren(b.textContent)) && !b.classList.contains("ark-send-pille"); })[0]; if (jaD) { jaD.click(); await V(900); } }
    var sendtD = kald.some(function (x) { return x[0] === "invoke" && x[1] === "mail-outlook" && !/^(svar|retur|samtaler|status|proeve)$/.test(x[2]); }), sagtD = besk.concat([kvD ? ren(kvD.textContent) : ""]).some(function (x) { return /allerede planlagt.*Intet er sendt/.test(x); });
    ok(vD && !sendtD && sagtD && antal31("Tabt D") === 1, "31 · D »Send nu« efter et uafklaret Planlæg sendte eller sagde det ikke: sendt " + sendtD + ", sagt " + sagtD + " " + JSON.stringify(kald.slice(-3)));
    await lukNy27(); mailOutKladdeRyd();
    /* 34 · PLANTID (Chef 2/1): rettet tid alene efter et tabt svar giver én plan med den NYE tid, og kvitteringen viser den nye tid — i samme ark og efter luk → åbn */
    var tid34 = function (e) { var p = PLAN.filter(function (x) { return x.emne === e; }); return p.length + ":" + (p[0] ? p[0].send_kl : ""); };
    var igen34 = async function (kl, tabtN) { if (knapP() && !knapP().disabled) { knapP().click(); await V(400); } var g = document.getElementById("mpGem"); if (!g) return false; document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = kl; tabt = tabtN || 0; g.click(); await V(900); tabt = 0; try { mailsBeskaerLuk(); } catch (e) {} await V(200); return true; };
    await lukNy27(); mailOutKladdeRyd(); var vA34 = await tabtPlan31("Tid A"); kvit.length = 0; await igen34("10:00"); await V(300);
    ok(vA34 && tid34("Tid A") === "1:2027-01-04T09:00:00.000Z" && kvit.some(function (x) { return /kl\. 10\.00/.test((x && x.t) || x); }), "34 · A samme ark, ny tid efter tabt svar: ikke én plan med den nye tid og kvittering med kl. 10.00: " + tid34("Tid A") + " " + JSON.stringify(kvit) + " " + JSON.stringify(besk.slice(-2)));
    await lukNy27(); mailOutKladdeRyd(); var vB34 = await tabtPlan31("Tid B"); await igen34("11:00", 2); arkLuk(); await V(400); kvit.length = 0; besk.length = 0; mailOutNyArk(); await V(1600);
    ok(vB34 && tid34("Tid B") === "1:2027-01-04T10:00:00.000Z" && kvit.some(function (x) { return /kl\. 11\.00/.test((x && x.t) || x); }) && !besk.some(function (x) { return /allerede planlagt/.test(x); }) && !mailOutKladdeLaes(), "34 · B ny tid, svaret tabt igen, luk → åbn: planen blev ikke flyttet og læst tilbage: " + tid34("Tid B") + " " + JSON.stringify(kvit) + " " + JSON.stringify(besk));
    await lukNy27(); mailOutKladdeRyd();
    /* 35 · SENSVAR (Chef 2/1): findes planen ikke ved kontrollen lige efter et tabt svar, bliver den stående som uafklaret — når den forsinkede plan så når frem, sender »Send nu« ikke en gang til */
    await lukNy27(); mailOutKladdeRyd(); mailOutNyArk(); await V(900); MAILOUT_TOK = [{ a: "person", id: "p1" }]; mailOutTilSync(); mailOutUdvTegn(); await V(200); skrivMail("Sen plan", "Hej {fornavn},\n\nForsinket."); await V(300);
    if (knapP()) { knapP().click(); await V(400); } var g35 = document.getElementById("mpGem"); if (g35) { document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00"; forsinket = 1; g35.click(); await V(900); } forsinket = 0; try { mailsBeskaerLuk(); } catch (e) {} await V(200);
    var uaf35 = MAILOUT_PLAN_UAF; while (SEN.length) PLAN.push(SEN.shift());   /* det forsinkede svar når frem */
    besk.length = 0; kald.length = 0; var kv35 = document.getElementById("arkKvit");
    if (pille() && !pille().disabled) { pille().click(); await V(700); var ja35 = [].filter.call(document.querySelectorAll("button"), function (b) { return synlig(b) && /^Send( til \d+)?$/.test(ren(b.textContent)) && !b.classList.contains("ark-send-pille"); })[0]; if (ja35) { ja35.click(); await V(900); } }
    var sendt35 = kald.some(function (x) { return x[0] === "invoke" && x[1] === "mail-outlook" && !/^(svar|retur|samtaler|status|proeve)$/.test(x[2]); }), sagt35 = besk.concat([kv35 ? ren(kv35.textContent) : ""]).some(function (x) { return /allerede planlagt.*Intet er sendt/.test(x); });
    ok(g35 && uaf35 && !sendt35 && sagt35 && PLAN.filter(function (x) { return x.emne === "Sen plan"; }).length === 1, "35 · efter »findes ikke« ved kontrollen sendte »Send nu« alligevel, da den forsinkede plan nåede frem: uafklaret " + uaf35 + ", sendt " + sendt35 + ", sagt " + sagt35 + " " + JSON.stringify(besk));
    await lukNy27(); mailOutKladdeRyd();
    /* 36 · UAFBEVAR (Chef 2/1): tabt svar og kontrol → næste forsøg får »login udløbet« (PGRST301) → det er stadig uafklaret, og »Send nu« sender ikke — præcis én mail */
    await lukNy27(); mailOutKladdeRyd(); var vA36 = await tabtPlan31("Uaf bevar"); besk.length = 0; kodeFejl = "PGRST301";
    if (knapP() && !knapP().disabled) { knapP().click(); await V(400); } var g36 = document.getElementById("mpGem"); if (g36) { document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00"; g36.click(); await V(900); } kodeFejl = null; try { mailsBeskaerLuk(); } catch (e) {} await V(200);
    var sagt36 = besk.some(function (x) { return /Vi ved ikke, om mailen er planlagt/.test(x); }) && !besk.some(function (x) { return /Intet er gemt/.test(x); }), uaf36 = MAILOUT_PLAN_UAF;
    besk.length = 0; kald.length = 0; var kv36 = document.getElementById("arkKvit");
    if (pille() && !pille().disabled) { pille().click(); await V(700); var ja36 = [].filter.call(document.querySelectorAll("button"), function (b) { return synlig(b) && /^Send( til \d+)?$/.test(ren(b.textContent)) && !b.classList.contains("ark-send-pille"); })[0]; if (ja36) { ja36.click(); await V(900); } }
    var sendt36 = kald.some(function (x) { return x[0] === "invoke" && x[1] === "mail-outlook" && !/^(svar|retur|samtaler|status|proeve)$/.test(x[2]); });
    ok(vA36 && g36 && sagt36 && uaf36 && !sendt36 && PLAN.filter(function (x) { return x.emne === "Uaf bevar"; }).length === 1, "36 · tabt svar → PGRST301 → »Send nu« gav ikke præcis én mail: sagt »Vi ved ikke« " + sagt36 + ", uafklaret " + uaf36 + ", sendt " + sendt36 + ", planer " + PLAN.filter(function (x) { return x.emne === "Uaf bevar"; }).length);
    /* et første forsøg, basen selv afviser, siger stadig »Intet er gemt« */
    await lukNy27(); mailOutKladdeRyd(); mailOutNyArk(); await V(900); MAILOUT_TOK = [{ a: "person", id: "p1" }]; mailOutTilSync(); mailOutUdvTegn(); await V(200); skrivMail("Første afvist", "Hej {fornavn},\n\nAfvist."); await V(300); besk.length = 0; kodeFejl = "PGRST301";
    if (knapP() && !knapP().disabled) { knapP().click(); await V(400); } var h36 = document.getElementById("mpGem"); if (h36) { document.getElementById("mpDag").value = "2027-01-04"; document.getElementById("mpKl").value = "08:00"; h36.click(); await V(900); } kodeFejl = null; try { mailsBeskaerLuk(); } catch (e) {}
    ok(besk.some(function (x) { return /Intet er gemt/.test(x); }) && !MAILOUT_PLAN_UAF, "36 · et første forsøg, basen afviser, siger ikke »Intet er gemt«: " + JSON.stringify(besk));
    await lukNy27(); mailOutKladdeRyd();
    /* 37 · KLADDESKRIV (Chef 2/1): filteret svarer efter 3 sek., hun skriver efter 1 — emnet står der straks, linjen viser intet forkert tal, Send kan ikke trykkes, og hendes ord står der bagefter */
    CUSTOMERS = C.concat(M32); await lukNy27(); mailOutKladdeRyd();
    mailOutNyArk(); await V(900); MAILOUT_TOK = [{ a: "liste", v: "Forårsliste", ids: liste32() }]; mailOutTilSync(); mailOutUdvTegn(); await V(200); await saet28([{ felt: "status", op: "ikke", vaerdi: "Lead" }]);
    skrivMail("Skriv 37", "Hej {fornavn},\n\nKladdens tekst."); await V(400); var foer37 = sender32(); await luk30.kryds(); await V(500);
    var fk37 = mailOutFilterKlar; mailOutFilterKlar = async function () { await V(3000); return fk37(); };
    try { kvit.length = 0; mailOutNyArk(); await V(1000);
      var ti37 = (document.getElementById("arkTitel") || {}).value, lin37 = linje28(), pl37 = pille() ? pille().disabled : null, pk37 = mailOutPlanKlar();
      var tx37 = document.getElementById("arkTekst"); if (tx37) { tx37.value = "Hej {fornavn},\n\nHendes nye ord."; tx37.dispatchEvent(new Event("input", { bubbles: true })); }
      await V(3500);
      var efter37 = sender32(), txE = (document.getElementById("arkTekst") || {}).value || "", lin37b = linje28();
      ok(ti37 === "Skriv 37" && (lin37 === "" || /Henter modtagerne/.test(lin37)) && !/\d/.test(lin37) && pl37 === true && /Henter modtagerne/.test(pk37.fejl || "") && /Hendes nye ord/.test(txE) && efter37 === foer37 && !/Henter/.test(lin37b) && /Hendes nye ord/.test((mailOutKladdeLaes() || {}).tekst || ""),
        "37 · langsomt filter: emne " + JSON.stringify(ti37) + ", linje imens " + JSON.stringify(lin37) + ", Send slået fra " + pl37 + ", Planlæg " + JSON.stringify(pk37.fejl || "åben") + ", tekst bagefter " + JSON.stringify(txE.slice(-18)) + ", samme id'er " + (efter37 === foer37) + " (" + foer37.split(",").length + "/" + efter37.split(",").length + "), linje bagefter " + JSON.stringify(lin37b));
    } finally { mailOutFilterKlar = fk37; }
    await lukNy27(); mailOutKladdeRyd(); mailOutFilterNul(); CUSTOMERS = Cg32; await V(300);
    /* 38 · SENDUAF (Chef 2/1): svaret på »Send« går tabt, og hentningen bagefter fejler også → næste Send i samme ark, efter luk, efter genindlæsning og mens serveren er halvvejs: højst én mail pr. adresse.
       Den falske server er v10: rækken i mail_outlook (id, emne, tekst, antal, sendt_at) laves før den første mail; ét spor pr. modtager (sendt_at eller fejl); svaret er { ok, sendt, sprunget, fejl }. */
    var Cg38 = CUSTOMERS, Z = []; for (var i38 = 1; i38 <= 10; i38++) Z.push({ id: "z" + i38, kunde: "Butik " + i38, kontaktperson: ["Anne", "Ole", "Lise", "Jens"][i38 % 4] + " Efternavn" + i38, email: "z" + i38 + "@eksempel.dk", status: "Kunde" });
    var from38 = sb.from; sb.from = fraC;   /* en tidligere prøve (7) lægger ikke sin egen mail_outlook-stub tilbage */
    CUSTOMERS = C.concat(Z); MO.paa = true; MO.mails = []; MO.spor = [];
    var FIK = {}, inv38 = sb.functions.invoke, server38 = { mode: "ok", doed: 0 };
    sb.functions.invoke = async function (navn, o) { var bd = (o && o.body) || {}; if (navn !== "mail-outlook" || bd.art) return inv38(navn, o); kald.push(["invoke", navn, "send"]);
      var ids = (bd.kontakter || []).map(String); if (server38.mode === "ingen") return { data: null, error: { message: "Failed to fetch" } };   /* kaldet nåede aldrig frem */
      if (server38.mode === "klart503") return { data: null, error: { message: "Edge Function returned a non-2xx status code", context: new Response(JSON.stringify({ fejl: "Kunne ikke hente de afmeldte. Ingen har fået mailen. Prøv igen." }), { status: 503 }) } };   /* KLARTNEJ: v10's eget nej, før noget er gemt */
      if (server38.mode === "504") return { data: null, error: { message: "Edge Function returned a non-2xx status code", context: new Response("", { status: 504 }) } };   /* tabt: 5xx uden vores tekst */
      var mid = "mo" + (MO.mails.length + 1), nu = new Date().toISOString(); MO.mails.unshift({ id: mid, emne: bd.emne, tekst: bd.tekst, til: bd.til, sendt_at: nu, antal: ids.length });
      var grense = server38.mode === "halv" ? 4 : server38.mode === "doed" ? server38.doed - 1 : ids.length;
      ids.forEach(function (id, j) { var c = CUSTOMERS.find(function (x) { return x.id === id; }) || {}; if (j < grense) { FIK[id] = (FIK[id] || 0) + 1; MO.spor.push({ mail_id: mid, kontakt_id: id, email: c.email, sendt_at: nu, fejl: null }); }
        else if (server38.mode === "doed" && j === grense) { FIK[id] = (FIK[id] || 0) + 1; MO.spor.push({ mail_id: mid, kontakt_id: id, email: c.email, sendt_at: null, fejl: null }); } });   /* død ved nr. N: mailen kan være gået, men sendt_at blev aldrig sat */
      if (server38.mode === "ok") return { data: { ok: true, sendt: ids.length, sprunget: {}, fejl: 0 }, error: null };
      return { data: null, error: { message: "Failed to fetch" } }; };
    var send38 = async function () { try { return await ARK.gem(document.getElementById("arkTekst").value, "udvalgte"); } catch (e) { return "!" + String(e && e.message || e).replace(/^!/, ""); } };
    var ny38 = async function (emne) { mailOutNyArk(); await V(900); MAILOUT_TOK = Z.map(function (c) { return { a: "person", id: c.id }; }); mailOutTilSync(); mailOutUdvTegn(); await V(300); skrivMail(emne, "Hej {fornavn},\n\nSendt én gang."); await V(400); };
    var ældre38 = function (ms) { MO.mails.forEach(function (m) { m.sendt_at = new Date(new Date(m.sendt_at).getTime() - ms).toISOString(); }); MO.spor.forEach(function (x) { if (x.sendt_at) x.sendt_at = new Date(new Date(x.sendt_at).getTime() - ms).toISOString(); }); if (MAILOUT_SEND_UAF) MAILOUT_SEND_UAF.t -= ms; try { var kk = JSON.parse(localStorage.getItem("energida_nymail_kladde") || "null"); if (kk && kk.su) { kk.su.t -= ms; localStorage.setItem("energida_nymail_kladde", JSON.stringify(kk)); } } catch (e) {} };
    var maks38 = function () { return Object.keys(FIK).reduce(function (m, k) { return Math.max(m, FIK[k]); }, 0); };
    var nulstil38 = async function () { await lukNy27(); mailOutKladdeRyd(); MO.mails = []; MO.spor = []; MO.fejl = false; FIK = {}; server38.mode = "ok"; MAILOUT_SEND_UAF = null; };
    var veje38 = ["samme ark", "efter luk", "efter genindlæsning"];
    for (var v38 = 0; v38 < veje38.length; v38++) { await nulstil38(); await ny38("Tabt send " + v38);
      server38.mode = "alle"; MO.fejl = true; var s1 = await send38(); server38.mode = "ok";   /* alle 10 fik den, men svaret og hentningen bagefter gik tabt */
      if (v38 === 1) { await luk30.kryds(); await V(500); mailOutNyArk(); await V(1400); }
      if (v38 === 2) { try { arkLuk(true); } catch (e) {} MAILOUT_SEND_UAF = null; MAILOUT_DATA = null; await V(300); mailOutNyArk(); await V(1400); }
      var n0 = kald.length, s2 = await send38(); MO.fejl = false; var s3 = await send38();
      var nye = kald.slice(n0).filter(function (x) { return x[2] === "send"; }).length;
      ok(/^!/.test(s1) && /Vi ved ikke, om mailen er sendt\. Prøv igen om lidt\./.test(s2) && /^Mailen er sendt til 10\.$/.test(s3) && nye === 0 && maks38() === 1 && !mailOutKladdeLaes(), "38 · " + veje38[v38] + ": tabt svar + tabt hentning → Send igen gav ikke »Vi ved ikke«, så »Mailen er sendt til 10.« uden en ny afsendelse: " + JSON.stringify([s1, s2, s3]) + " nye kald " + nye + ", højst " + maks38() + " pr. adresse");
    }
    /* mens serveren er halvvejs: »Prøv igen kl. …«, intet sendes */
    await nulstil38(); await ny38("Halvvejs"); server38.mode = "halv"; var h1 = await send38(); server38.mode = "ok"; var n1 = kald.length, h2 = await send38();
    ok(/Mailen er ved at blive sendt\. Prøv igen kl\. \d\d\.\d\d\./.test(h2) && kald.length === n1 && maks38() === 1, "38 · halvvejs: næste Send sagde ikke »Mailen er ved at blive sendt. Prøv igen kl. …«, eller der blev sendt igen: " + JSON.stringify([h1, h2]) + " højst " + maks38());
    /* kaldet nåede aldrig frem: rækken findes ikke — hun venter 420 s (SENDMAKS: funktionen må køre 400 s på Pro), så er hun fri */
    await nulstil38(); await ny38("Nåede ikke frem"); server38.mode = "ingen"; await send38(); server38.mode = "ok"; var i1 = await send38(); ældre38(160000); var i1b = await send38(); ældre38(261000); var n2 = kald.length, i2 = await send38();
    ok(/Prøv igen kl\. \d\d\.\d\d\./.test(i1) && /Prøv igen kl\./.test(i1b) && /^Mailen er sendt/.test(i2) && kald.length === n2 + 1 && maks38() === 1, "38 · ingen række: ventede ikke de 420 s (også efter 160 s), eller sendte ikke bagefter: " + JSON.stringify([i1, i1b, i2]));
    /* SENDMAKS: efter 160 s arbejder serveren stadig (nr. 7 af 10) → intet sendes */
    await nulstil38(); await ny38("Arbejder ved 7"); server38.mode = "doed"; server38.doed = 7; await send38(); server38.mode = "ok"; ældre38(160000); var na = kald.length, a1 = await send38();
    ok(/Mailen er ved at blive sendt\. Prøv igen kl\. \d\d\.\d\d\./.test(a1) && kald.length === na && maks38() === 1, "38 · 160 s, serveren ved nr. 7: der blev sendt igen, eller hun fik ikke »Prøv igen kl. …«: " + a1);
    /* KLARTNEJ: 503 med vores egen tekst → nyt tryk sender straks; 504 uden tekst → venter */
    await nulstil38(); await ny38("Klart nej"); server38.mode = "klart503"; var kn1 = await send38(); server38.mode = "ok"; var nk = kald.length, kn2 = await send38();
    ok(/Kunne ikke hente de afmeldte/.test(kn1) && /^Mailen er sendt/.test(kn2) && kald.length === nk + 1 && maks38() === 1, "38 · 503 med { fejl }: et klart nej blev regnet for tabt, eller nyt tryk sendte ikke straks: " + JSON.stringify([kn1, kn2]));
    await nulstil38(); await ny38("Tabt 504"); server38.mode = "504"; await send38(); server38.mode = "ok"; var n5 = kald.length, t5 = await send38();
    ok(/Prøv igen kl\./.test(t5) && kald.length === n5, "38 · 504 uden tekst: nyt tryk ventede ikke: " + t5);
    /* døde ved nr. 4 af 10, 160 s senere: 1–3 valgt fra som sendt, 4 som ikke bekræftet, kun 5–10 får den */
    await nulstil38(); await ny38("Død ved 4"); server38.mode = "doed"; server38.doed = 4; await send38(); server38.mode = "ok"; ældre38(430000);
    var n3 = kald.length, ids3 = null, invG = sb.functions.invoke; sb.functions.invoke = async function (navn, o) { if (navn === "mail-outlook" && !((o && o.body) || {}).art) ids3 = ((o && o.body) || {}).kontakter; return invG(navn, o); };
    var d1 = await send38(); sb.functions.invoke = invG;
    var vd = mailOutVurder(mailOutKontakter("udvalgte")), g4 = (vd.foer.find(function (x) { return x.c.id === "z4"; }) || {}).grund;
    ok(JSON.stringify((ids3 || []).slice().sort()) === JSON.stringify(["z10", "z5", "z6", "z7", "z8", "z9"]) && maks38() === 1 && /Ved ikke, om den kom frem\. Se i Sendt i Outlook\./.test(String(g4 || "")), "38 · død ved nr. 4, 430 s: ikke kun 5–10 fik mailen, eller nr. 4 står ikke som »Kan ikke bekræftes. Se i Sendt i Outlook.«: " + JSON.stringify(ids3) + " " + JSON.stringify(g4) + " " + d1);
    /* PLANFRISK: død ved nr. 4 af 10 → Planlæg → planens kontakter er præcis nr. 5–10 */
    await nulstil38(); await ny38("Plan efter død"); server38.mode = "doed"; server38.doed = 4; MO.fejl = true; await send38(); MO.fejl = false; server38.mode = "ok"; ældre38(430000);   /* hentningen efter Send fejlede: kun afklaringen ser, hvem der har fået den */
    var pl0 = PLAN.length; if (knapP()) { knapP().click(); await V(300); } var mpD = document.getElementById("mpDag"), mpK = document.getElementById("mpKl"); if (mpD) mpD.value = "2027-01-04"; if (mpK) mpK.value = "08:00"; var mpG = document.getElementById("mpGem"); if (mpG) { mpG.click(); await V(900); }
    var pny = PLAN.slice(pl0).filter(function (x) { return x.emne === "Plan efter død"; })[0];
    ok(pny && JSON.stringify((pny.kontakter || []).slice().sort()) === JSON.stringify(["z10", "z5", "z6", "z7", "z8", "z9"]) && maks38() === 1, "38 · PLANFRISK: planen efter »død ved nr. 4« går ikke kun til nr. 5–10: " + JSON.stringify(pny ? pny.kontakter : null));
    PLAN = PLAN.filter(function (x) { return x.emne !== "Plan efter død"; }); try { mailsBeskaerLuk(); } catch (e) {} MAILOUT_PLAN_ID = null; MAILOUT_PLAN_UAF = false;
    /* rettet tekst efter det tabte svar: hun får først at vide, at den første blev sendt til 10 */
    await nulstil38(); await ny38("Rettet"); server38.mode = "alle"; MO.fejl = true; await send38(); MO.fejl = false; server38.mode = "ok"; skrivMail("Rettet", "Hej {fornavn},\n\nRettet efter det tabte svar."); await V(300); var n4 = kald.length, e1 = await send38();
    ok(/Den første mail blev sendt til 10\./.test(e1) && kald.length === n4, "38 · rettet tekst: hun fik ikke at vide, at den første blev sendt til 10, før der blev sendt igen: " + e1);
    sb.functions.invoke = inv38; await nulstil38(); MO.paa = false; CUSTOMERS = Cg38; sb.from = from38; await V(300);
    /* 26 · SAMME RAMME (Chef 2/1, MAILSRAMME-låsen 23/12: 1 px #DEDEDE om hver hvid knap): alle hvide knapper i Ny mails bund og på planens egen side har samme kant */
    var kant26 = function (rod, hvad) {
      var hv = [].filter.call(document.querySelectorAll(rod), function (b) { var c = getComputedStyle(b); return b.getClientRects().length && !b.hidden && !/ark-knap-roed|primary|ark-send-pille/.test(b.className) && c.backgroundColor === "rgb(255, 255, 255)"; });
      var forkert = hv.filter(function (b) { var c = getComputedStyle(b); return c.borderTopColor !== "rgb(222, 222, 222)" || c.borderTopWidth !== "1px" || c.borderTopStyle !== "solid"; });
      ok(hv.length >= 2 && !forkert.length, "26 · " + hvad + ": hvide knapper uden 1 px #DEDEDE: " + forkert.map(function (b) { var c = getComputedStyle(b); return ren(b.textContent) + " (" + c.borderTopWidth + " " + c.borderTopStyle + " " + c.borderTopColor + ")"; }).join(", ") + " · hvide knapper i alt " + hv.length);
    };
    mailOutNyMed(["p1"], []); await V(900); skrivMail("Ramme", "Hej {fornavn}"); await V(300);
    kant26("#arkSlor .ark.mailout-ark .mailout-bund > button", "Ny mail");
    try { arkLuk(true); mailOutKladdeRyd(); } catch (e) {} await V(400);
    MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailsTegn(); await V(300); mailOutAabn("plan:" + id24); await V(500);
    kant26("#mailOutHost .mailout-plan-knapper button", "planens side");
    MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailsTegn(); await V(300);
    /* 20 · KLADDEHUSK (Chef 2/1, MÅLT: genindlæsning tabte teksten): Ny mail husker emne og tekst på enheden; Planlæg glemmer den, luk beholder den (KLADDEKRYDS) */
    try { localStorage.removeItem("energida_nymail_kladde"); } catch (e) {}
    mailOutNyArk(); await V(900); skrivMail("Kladde til mandag", "Hej {fornavn},\n\nDet her må ikke gå tabt."); await V(200);
    var kl20 = null; try { kl20 = JSON.parse(localStorage.getItem("energida_nymail_kladde") || "null"); } catch (e) {}
    ok(kl20 && kl20.emne === "Kladde til mandag" && /ikke gå tabt/.test(kl20.tekst), "20 · teksten blev ikke husket på enheden: " + JSON.stringify(kl20));
    var arkEl = document.querySelector("#arkSlor"); try { arkLuk(true); } catch (e) {} await V(300);   /* som en genindlæsning: arket forsvinder uden bevidst luk */
    mailOutNyArk(); await V(900);
    ok(document.getElementById("arkTitel").value === "Kladde til mandag" && /ikke gå tabt/.test(document.getElementById("arkTekst").value), "20 · teksten kom ikke tilbage i Ny mail: " + JSON.stringify([document.getElementById("arkTitel").value, document.getElementById("arkTekst").value]));
    try { arkLuk(); } catch (e) {} await V(300);
    ok(!!localStorage.getItem("energida_nymail_kladde"), "20 · krydset slettede kladden (KLADDEKRYDS, Chef 2/1: luk beholder den)");
    mailOutNyArk(); await V(900); ok(document.getElementById("arkTitel").value === "Kladde til mandag", "20 · kladden kom ikke tilbage efter krydset"); try { arkLuk(true); } catch (e) {} try { localStorage.removeItem("energida_nymail_kladde"); } catch (e) {} await V(300);
    MAILS_SIDE = "outlook"; MAILOUT_AABEN = ""; await mailOutHent(); mailsTegn(); await V(300);
    /* intet over kanten */
    var ud = [].filter.call(document.querySelectorAll("#mailOutHost .mailout-r, #mailOutHost .mailout-r *"), function (e) { var q = e.getBoundingClientRect(); return q.width && (q.right > W + 0.5 || q.left < -0.5); });
    ok(!ud.length, "OVERKANT · noget i Sendte mails går over kanten: " + ud.length);
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  try { mailsBeskaerLuk(); arkLuk(true); } catch (e) {}
  try { MAILOUT_PLAN = false; MAILOUT_CRMSEND = false; MAILOUT_TILFILTER = false; MAILOUT_PLANER = null; MAILOUT_PLAN_RET = null; } catch (e) {}
  sb = gl.sb; CUSTOMERS = gl.C; window.husKvit = gl.kvit; window.husBesked = gl.besk; try { MAILOUT_KLAR = gl.KLAR; MAILOUT_KLADDE = null; } catch (e) {}
  ok(!sidefejl.length, "sidefejl: " + sidefejl.slice(0, 2).join(" | "));
  fejl.forEach(function (x) { console.log("SELE PLANOUT FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE PLANOUT FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE PLANOUT OK " + W + ": " + tjek + " tjek");
}, 2500);
