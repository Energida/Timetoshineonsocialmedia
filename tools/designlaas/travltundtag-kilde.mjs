// TRAVLTUNDTAG (Mails-tråden 1/1, Chefs ordre: Ida vil sende »Jeg ved godt, du har travlt.« til kunder, der er gået i stå, men NOGLE skal ikke have den).
// forloeb-mails regler køres som de står (REGLER-START … REGLER-SLUT), uden database, uden net og uden afsendelse.
// 1 · UNDTAGET: et id på mail_tekster.travlt.undtag springes over med grunden »undtaget« — kun for travlt, kun i den pause, kunden stod i, da undtagelsen blev skrevet
// 2 · AKTIVITET: appens puls (app_puls.t) tæller som aktivitet for travlt — og KUN for travlt; de fire andre mails regner som før
// 3 · PRØVETILSTAND: som_taendt_fra (et tidspunkt før nu) og som_undtag virker kun bag »proev«, og svaret er kun tal
// 4 · INGEN FALSKE RÆKKER: reglerne skriver intet; en undtagelse giver aldrig en række i mail_log
import fs from "node:fs"; import path from "node:path";
const ROD = process.argv[2] || ".";
const fejl = []; let tjek = 0; const ok = (b, t) => { tjek++; if (!b) fejl.push(t); };
const fm = fs.readFileSync(path.join(ROD, "supabase/functions/forloeb-mail/index.ts"), "utf8");
const a = fm.indexOf("/* ===== REGLER-START"), b = fm.indexOf("/* ===== REGLER-SLUT ===== */");
const REGLER = a > -1 && b > a ? fm.slice(a, b) : "";
let R = null; try { R = new Function(REGLER + "\nreturn { vaelgMail, samlPersoner };")(); } catch (e) { fejl.push("0 · reglerne kan ikke indlæses: " + e.message); }
const D = 864e5, NU = Date.parse("2027-01-01T11:00:00Z"), ID = "00000000-0000-0000-0000-00000000aaaa", ANDEN = "00000000-0000-0000-0000-00000000bbbb";
const L = [{ id: "1-a", modulNr: "1", titel: "Velkommen", udgivet: true }, { id: "1-b", modulNr: "1", titel: "Resultat", udgivet: true },
           { id: "2-a", modulNr: "2", titel: "Hvem er du?", udgivet: true }, { id: "3-a", modulNr: "3", titel: "Modul 2", udgivet: true }];
const cfg = (taendt, ekstra) => Object.assign({ lektioner: L, dag: {}, dato: {}, efter: {}, mails: Object.fromEntries(taendt.map(id => [id, { aktiv: true, taendt: NU - 60 * D }])) }, ekstra || {});
const kunde = (o) => Object.assign({ id: ID, email: "x@eksempel.dk", fornavn: "Mette", adgang: true, harProfil: true, adgangTid: NU - 40 * D, start: "2026-11-20", skemaTid: NU - 39 * D,
  set: {}, vist: {}, aktivTid: 0, log: [{ mail_id: "velkomst", tid: NU - 40 * D, status: "sendt" }] }, o);
const væk = (dage, ekstra) => kunde(Object.assign({ vist: { "1-a": NU - dage * D }, aktivTid: NU - dage * D }, ekstra || {}));
const v = (p, c) => R ? R.vaelgMail(p, NU, c) : { mail: null, grund: "ingen regler" };
if (R) {
  const T = cfg(["travlt"]);
  // 1 · UNDTAGET
  ok(v(væk(6), T).mail === "travlt", "1 · kontrol: 6 dage væk giver ikke travlt uden undtagelse");
  const U = (liste, tid) => cfg(["travlt"], { travltUndtag: liste, travltUndtagTid: tid });
  const u1 = v(væk(6), U([ID], NU - D));
  ok(u1.mail === null && u1.grund === "undtaget", "1 · et undtaget id får travlt eller en anden grund end »undtaget«: " + u1.mail + "/" + u1.grund);
  ok(v(væk(6), U([ANDEN], NU - D)).mail === "travlt", "1 · en kunde, der ikke står på listen, mister travlt");
  ok(v(væk(6), U([{ id: ID, tid: new Date(NU - D).toISOString() }], null)).grund === "undtaget", "1 · { id, tid } på listen virker ikke");
  ok(v(væk(6), U([ID], null)).grund === "undtaget", "1 · uden tid er kunden ikke undtaget (den sikre side er ingen mail)");
  const igen = v(væk(6), U([ID], NU - 10 * D));
  ok(igen.mail === "travlt", "1 · aktiv igen efter undtagelsen (ny pause): den almindelige regel gælder ikke: " + igen.grund);
  ok(v(væk(6), U([{ id: ID, tid: NU - 10 * D }], NU)).mail === "travlt", "1 · rækkens egen tid går ikke foran listens tid");
  const m = v(væk(6), cfg(["travlt", "modul0"], { travltUndtag: [ID], travltUndtagTid: NU - D }));
  ok(m.mail === "modul0" && m.undtagetTravlt === true, "1 · undtagelsen gælder ikke kun travlt (modul 0-mailen forsvinder eller mærkes ikke): " + m.mail);
  ok(v(væk(4), cfg(["modul0"], { travltUndtag: [ID], travltUndtagTid: NU })).undtagetTravlt !== true, "1 · en kunde, travlt ikke gælder for, tælles som undtaget");
  const fået = væk(6, { log: [{ mail_id: "velkomst", tid: NU - 40 * D, status: "sendt" }, { mail_id: "ygt-travlt", tid: NU - 20 * D, status: "sendt" }] });
  ok(v(fået, U([ID], NU)).grund !== "undtaget", "1 · en kunde, der allerede har fået travlt, tælles som undtaget");
  // 2 · AKTIVITET
  ok(v(væk(9, { pulsTid: NU - 3 * D }), T).mail === null, "2 · appens puls for 3 dage siden tæller ikke som aktivitet for travlt");
  const p6 = v(væk(9, { pulsTid: NU - 6 * D }), T);
  ok(p6.mail === "travlt", "2 · puls for 6 dage siden (pausen 6 dage) giver ikke travlt: " + p6.grund);
  ok(v(væk(9, { pulsTid: NU - 6 * D }), cfg(["travlt"], { mails: { travlt: { aktiv: true, taendt: NU - 7 * D } } })).mail === "travlt", "2 · pausen regnes ikke fra pulsen ved tændingen");
  ok(v(væk(9, { pulsTid: NU - 6 * D }), cfg(["travlt"], { mails: { travlt: { aktiv: true, taendt: NU - 5 * D } } })).mail === null, "2 · en pause, der begyndte før tændingen, får travlt");
  ok(v(væk(4, { pulsTid: NU - D }), cfg(["modul0"])).mail === "modul0", "2 · pulsen ændrer modul 0-mailen (skal kun gælde travlt)");
  const f8 = kunde({ vist: { "2-a": NU - 8 * D }, set: { "1-a": NU - 60 * D, "1-b": NU - 59 * D }, aktivTid: NU - 8 * D, pulsTid: NU - D });
  ok(v(f8, cfg(["fortsaet"])).mail === "fortsaet", "2 · pulsen ændrer fortsæt-mailen (skal kun gælde travlt)");
  ok(v(kunde({ pulsTid: NU - D }), cfg(["7d"])).mail === "7d", "2 · pulsen ændrer 7d-mailen (skal kun gælde travlt)");
  // samlPersoner læser app_puls.t (seneste, aldrig i fremtiden) og ikke som lektionsaktivitet
  const raa = (raekker) => ({ nu: NU, koder: [{ kode: "YGT1", forloeb: "YOU GOT THIS", aktiv: true }], defs: { YGT1: { type: "kursus", __oprettet: new Date(NU - 40 * D).toISOString() } }, start: {},
    brugere: [{ id: ID, email: "x@eksempel.dk", last_sign_in_at: new Date(NU - 40 * D).toISOString(), app: { kode: "YGT1" }, meta: { navn: "Mette" } }], raekker, koeb: [], log: [], afmeldt: [] });
  const puls = (t) => ({ kode: "YGT1", navn: "Mette", skema: "app_puls", svar: { t: t }, created_at: new Date(NU - 30 * D).toISOString() });
  const ps = R.samlPersoner(raa([puls(new Date(NU - 2 * D).toISOString())]))[0] || {};
  ok(ps.pulsTid === NU - 2 * D, "2 · samlPersoner læser ikke app_puls.t: " + ps.pulsTid);
  ok(!ps.aktivTid, "2 · app_puls tæller som lektionsaktivitet for alle mails");
  ok(!(R.samlPersoner(raa([puls(new Date(NU + 2 * D).toISOString())]))[0] || {}).pulsTid, "2 · en puls i fremtiden tæller med");
  ok(/skema\.in\.\([^)]*\bapp_puls\b/.test(fm), "2 · funktionen henter ikke app_puls fra skema_svar");
}
// 3 · PRØVETILSTAND
ok(/const somFra = proev && krop\.som_taendt_fra != null \? fmMs\(krop\.som_taendt_fra\) : null;/.test(fm), "3 · som_taendt_fra læses ikke kun i prøvetilstanden");
ok(/somFra > nu\)\) return svar\(\{ fejl: [^}]*\}, 400\)/.test(fm), "3 · et tidspunkt efter nu afvises ikke");
ok(/taendt: somFra != null \? somFra : nu/.test(fm), "3 · som_taendt_fra bruges ikke som tændingstid");
ok(/if \(proev && krop\.uden_puls === true\) cfg\.udenPuls = true;/.test(fm) && (fm.match(/krop\.uden_puls/g) || []).length === 1, "3 · uden_puls virker uden for prøvetilstanden");
if (R) ok(v(væk(9, { pulsTid: NU - 3 * D }), cfg(["travlt"], { udenPuls: true })).mail === "travlt", "3 · uden_puls regner stadig med pulsen");
ok(/if \(proev && Array\.isArray\(krop\.som_undtag\)\)/.test(fm) && (fm.match(/krop\.som_undtag/g) || []).length === 2, "3 · som_undtag virker uden for prøvetilstanden");
const sv = (fm.match(/if \(proev\) return svar\(\{[^\n]*\}, 200\);/) || [""])[0];
ok(/travlt_undtaget: undtaget/.test(sv) && !/p\.email|p\.id|fornavn|email/.test(sv), "3 · prøvesvaret har ikke antallet undtagne, eller det har navne/adresser");
// 4 · INGEN FALSKE RÆKKER
ok(REGLER.length > 1000 && !/mail_log|\.insert\(|\.update\(|db\./.test(REGLER.replace(/\/\*[^]*?\*\//g, "").replace(/\/\/[^\n]*/g, "")), "4 · reglerne skriver eller læser selv i databasen");
ok(/function fmUndtaget\(/.test(REGLER) && /grund: "undtaget"/.test(REGLER), "4 · undtagelsen ligger ikke i reglerne");
if (fejl.length) { console.log("SELE TRAVLTUNDTAG FEJL: " + fejl.length + " fund af " + tjek + " tjek"); fejl.forEach(x => console.log("  " + x)); process.exit(1); }
console.log("SELE TRAVLTUNDTAG OK: " + tjek + " tjek — undtagne springes over med »undtaget« i den nuværende pause; appens puls tæller kun for travlt; prøvetid kun bag proev; ingen rækker");
