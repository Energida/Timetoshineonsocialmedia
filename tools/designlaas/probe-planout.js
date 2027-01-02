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
    ok(MAILOUT_PLAN === false, "1 · MAILOUT_PLAN er ikke slukket i koden");
    var C = [
      { id: "p1", kunde: "Blomsterbutikken", kontaktperson: "Anne Hansen", email: "anne@eksempel.dk", status: "Kunde" },
      { id: "p2", kunde: "Skobutikken", kontaktperson: "Ole Pedersen", email: "ole@eksempel.dk", status: "Kunde" },
      { id: "p3", kunde: "Caféen", kontaktperson: "Lise Berg", email: "lise@eksempel.dk", status: "Kunde" }];
    CUSTOMERS = C; MAILOUT_KLAR = true;
    /* prøvens egen mail_outlook_plan: kun det, appen må (select, insert, update med filtre) */
    var PLAN = [], planFejl = false;
    var tabel = function (t) {
      var q = { op: "select", rad: null, f: [] };
      var pass = function (r) { return q.f.every(function (x) { var v = r[x[1]]; if (x[0] === "eq") return String(v) === String(x[2]); if (x[0] === "neq") return String(v) !== String(x[2]); if (x[0] === "in") return x[2].map(String).indexOf(String(v)) > -1; if (x[0] === "gt") return String(v) > String(x[2]); return true; }); };
      var k = { then: function (a, b) {
        var svar;
        if (t !== "mail_outlook_plan") svar = { data: q.op === "select" ? [] : null, error: null };
        else if (planFejl) svar = { data: null, error: { message: "Failed to fetch" } };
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
    ok(sr && / · Sendt kl\. 08\.03 · 1 blev ikke sendt · 1 usikker$/.test(ren(sr.querySelector(".mailout-r-s").textContent)), "11 · den sendte række siger ikke »Sendt kl. 08.03 · 1 blev ikke sendt · 1 usikker«: " + (sr ? ren(sr.textContent) : "ingen"));
    /* 11b · delvis: den sendte mails side har »Blev ikke sendt til alle« med Prøv igen og Annullér */
    sr.click(); await V(400);
    var dv = document.querySelector("#mailOutHost .mailout-plan-delvis"), dk = dv ? [].map.call(dv.querySelectorAll(".dbtn"), function (b) { return ren(b.textContent); }) : [];
    ok(dv && /1 blev ikke sendt · 1 usikker/.test(ren(dv.textContent)) && JSON.stringify(dk) === '["Prøv igen","Annullér"]', "11b · den delvise plan står ikke med tal, Prøv igen og Annullér: " + (dv ? ren(dv.textContent) : "ingen"));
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
    await mailOutPlanAnnuller(pid); await V(300);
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
    ok(pille() && pille().disabled && knapP() && knapP().disabled, "15 · Send eller »Vælg tidspunkt« kan trykkes, selv om kontakterne ikke kunne hentes");
    try { arkLuk(true); } catch (e) {} CUSTOMERS = Cg; await V(300);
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
