/* SDMAIL (Idas valg 26/12: »3« · Succesfuld Detaildrift-mailskabelonen, supabase/functions/profil-mail/sd.js). SLUKKET bag SD_SKABELON i render.js.
   Skabelonen hentes fra træet og bygges med opdigtede navne; intet sendes.
   1 · slukket: render.js har SD_SKABELON = false
   2 · Idas valgte fil 1:1: hvid side og hvidt kort, »Succesfuld Detaildrift« + »BY ENERGIDA« i #1A1A1A, overskriften over kassen, kassen #EAF2F7 med skarpe hjørner,
       rød firkantet knap med pil, »Er der noget, der driller?« under kassen, Energida-logoet fra serveren, foden på én linje uden »Succesfuld Detaildrift by Energida«; ingen fotos
   3 · »YOU GOT THIS« står helt i rød, opret og udelt i overskriften og udelt i brødteksten
   4 · sikkerhed: navnet escapes, et knaplink, der ikke er https, bruges aldrig
   10 · mail 4 (fortsaet) ordret, navnet samlet i sort · 11 · emoji bundet til de to sidste ord i alle mails
   9 · mail 3 (til11) ordret, knappen til lektion 1.1
   8 · mail 2 (modul0) ordret, underoverskrift 18/400 med 24/2 px, reels kun uden 0.4
   6 · skriften: knappens tekst Poppins 400 (»aldrig den fede skrift på knappen«), hilsen 22 px/400, brødtekst Poppins 300 16 px/1,8 · 7 · 7d ordret som låst 26/12
   5 · telefon (390) og computer: intet over kanten, det røde navn på én linje. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); };
  var W = innerWidth, fejl = [], tjek = 0;
  var ok = function (b, t) { tjek++; if (!b) fejl.push(t); };
  try {
    var r = await (await fetch("/supabase/functions/profil-mail/render.js", { cache: "no-store" })).text();
    ok(/export const SD_SKABELON = false;/.test(r), "1 · SD_SKABELON er ikke slukket i render.js");
    var mod = await import("/supabase/functions/profil-mail/sd.js?v=" + Date.now());
    var g = { fod: "Er der noget, der driller? Så svar på denne mail - jeg hjælper dig gerne.", emne: "Skal vi få dig godt i gang?", fliser: [{ t: "hero" }, { et: "", knap: "Gør min profil færdig", tekst: "Hej {navn}\n\n**Dit YOU GOT THIS-forløb venter på dig.**\n\nDu mangler bare at gøre din profil færdig, før du kan gå i gang.\n\nKærlig hilsen Ida", knapLink: "https://b2b.energida.dk/" }, { t: "billede", src: "https://eksempel.dk/foto.jpg" }] };
    var h = mod.sdMailHtml(g, { navn: "Mette" });
    var d = new DOMParser().parseFromString(h, "text/html");
    ok(/bgcolor="#FFFFFF"/.test(h) && !/C9DBE7/i.test(h) && (h.match(/#EAF2F7/g) || []).length === 4 && /border-radius:0/.test(h), "2 · siden er ikke hvid med kassen #EAF2F7 og skarpe hjørner");
    ok(/>Succesfuld Detaildrift<\/div>/.test(h) && />BY ENERGIDA<\/div>/.test(h) && !/Succesfuld Detaildrift by Energida/i.test(h), "2 · toppen eller foden står ikke som valgt");
    var imgs = [].map.call(d.querySelectorAll("img"), function (i) { return i.getAttribute("src"); });
    ok(imgs.length === 1 && imgs[0] === "https://b2b.energida.dk/mail/logo.png", "2 · der er fotos i mailen, eller logoet er ikke Energidas fra serveren (" + imgs.join(",") + ")");
    var ov = d.querySelector(".sd-ov"), kasse = d.querySelector(".sd-kasse");
    ok(ov && kasse && (ov.compareDocumentPosition(kasse) & 4) && ov.textContent.replace(/\s+/g, " ").trim() === "Dit YOU GOT THIS-forløb venter på dig." && !/venter på dig/.test(kasse.textContent), "2 · overskriften står ikke over kassen eller står dobbelt");
    ok(/Kontakt@energida\.dk · \+45 28 60 30 36 · Holstebrovej 80, 6950 Ringkøbing · CVR: 45114651<\/p>/.test(h) && /Er der noget, der driller\?/.test(h), "2 · foden er ikke én linje, eller linjen under kassen mangler");
    var a = kasse.querySelector("a"); ok(a && /background:#FC2404/.test(a.parentNode.getAttribute("style")) && /&rarr;|→/.test(a.innerHTML) && a.getAttribute("href") === "https://b2b.energida.dk/", "2 · knappen er ikke rød med pil og husets link");
    ok(/font-weight:400;/.test(a.getAttribute("style")) && !/font-weight:[5-9]00/.test(a.getAttribute("style")), "6 · knappens tekst er fed (Ida 26/12: »aldrig den fede skrift på knappen« = Poppins 400)");
    var rod = ov.querySelector("span"); ok(rod && /color:#FC2404/.test(rod.getAttribute("style")) && /font-style:normal/.test(rod.getAttribute("style")) && /nowrap/.test(rod.getAttribute("style")) && rod.textContent.replace(/\u00a0/g, " ") === "YOU GOT THIS", "3 · »YOU GOT THIS« står ikke helt i rød, opret og udelt");
    var f = mod.sdMailHtml({ emne: "Hvad tager du med dig?", fliser: [{ et: "", tekst: "Hej {navn}\n\nDu har gennemført hele YOU GOT THIS." }] }, { navn: "<script>x</script>", knapUrl: "javascript:alert(1)" });
    ok(/white-space:nowrap;">YOU GOT THIS<\/span>/.test(f) && !/<script>x/.test(f) && /&lt;script&gt;/.test(f) && !/javascript:/.test(f) && !/driller/.test(f), "3/4 · navnet deles i brødteksten, navnet escapes ikke, eller en mail uden knap får linjen under kassen");
    /* 6 · skriften (LÅST af Ida 26/12): hilsenen 22 px Poppins 400, brødtekst Poppins 300 16 px linjehøjde 1,8 og 16 px mellem afsnit, Poppins 300 i font-linket */
    var ps = [].slice.call(kasse.querySelectorAll("p")).map(function (p) { return p.getAttribute("style") || ""; });
    ok(/wght@300;400;500;600/.test(h) && /font-size:22px;font-weight:400;line-height:1\.3/.test(ps[0]) && /^Hej Mette/.test(kasse.querySelector("p").textContent)
      && ps.slice(1).every(function (x) { return /font-size:16px;font-weight:300;line-height:1\.8/.test(x); }) && /margin:0 0 16px/.test(ps[1]), "6 · skriften er ikke den låste (hilsen 22/400, brødtekst 16/300/1,8, Poppins 300 i linket)");
    /* 7 · »48 timer uden første lektion« (id 7d) ordret som Ida låste den, i både Backstage og forloeb-mail */
    var T7 = "Hej {navn} 🌸\n\nDu har travlt. Butikken skal passes, kunderne skal have svar, og sociale medier ender nederst på listen.\n\nMåske ligger der billeder på din telefon, som aldrig blev lagt op. Måske poster du trofast, uden at det kan mærkes i kassen.\n\nMen hvad hvis det ikke er tid, du mangler? Det handler den første video om ✨\n\nKlik på knappen nedenfor, så kommer du direkte til videoen 👇🏻\n\nKærlig hilsen Ida ❤️";
    var fm = await (await fetch("/supabase/functions/forloeb-mail/index.ts", { cache: "no-store" })).text();
    var std = JSON.parse(fm.match(/const MAIL_STD: Record<string, any> = (\{.*\});\n/)[1])["7d"];
    var bs = (typeof MAILS_STD !== "undefined" ? MAILS_STD : []).filter(function (x) { return x.id === "7d"; })[0];
    [["forloeb-mail", std], ["Backstage", bs]].forEach(function (z) { var x = z[1] || {}, f0 = (x.fliser || [])[0] || {};
      ok(x.emne === "Hvad hvis det ikke er tid du mangler?" && f0.tekst === T7 && f0.knap === "Se den første video" && !f0.under && (x.fod || "") === "", "7 · " + z[0] + ": 7d står ikke ordret som låst"); });
    /* 8 · mail 2 (modul0, LÅST af Ida 26/12 ca. 20.10) ordret i begge kilder · underoverskriften 18 px/400 med 24 px over og 2 px under ·
       underoverskrift og reels-afsnit kun, når 0.4 mangler (flaget mangler04 fra forloeb-mail, 0.4 fundet på titlen »Resultat«) */
    var m0 = JSON.parse(fm.match(/const MAIL_STD: Record<string, any> = (\{.*\});\n/)[1]).modul0, b0 = (typeof MAILS_STD !== "undefined" ? MAILS_STD : []).filter(function (x) { return x.id === "modul0"; })[0] || {};
    var R0 = "I modul 0 viser jeg dig to reels, der er klippet af præcis de samme optagelser. Den ene fik over 90.000 visninger, den anden under 1.000, og du får at vide hvorfor.";
    [["forloeb-mail", m0], ["Backstage", b0]].forEach(function (z) { var x = z[1] || {}, f = x.fliser || [];
      ok(x.emne === "Fortsæt, hvor du slap" && x.forhaandstekst === "Her er det, du har i vente." && f.length === 3 && f[1].et === "Hvad venter på dig?" && f[1].vis === "uden-0.4" && f[1].tekst === R0 && f[2].knap === "Fortsæt, hvor jeg slap"
        && /^Hej \{navn\} 🌸\n\nHvor er det dejligt, at du er i gang ✨\n\n/.test(f[0].tekst) && f[2].tekst === "Klik på knappen nedenfor, så fortsætter du lige dér, hvor du slap 👇🏻\n\nKærlig hilsen Ida ❤️", "8 · " + z[0] + ": mail 2 står ikke ordret som låst"); });
    var med = mod.sdMailHtml(m0, { navn: "Heidi", mangler04: true }), uden = mod.sdMailHtml(m0, { navn: "Heidi", mangler04: false });
    ok(/<p style="margin:24px 0 2px;font-family:Poppins,Arial,Helvetica,sans-serif;font-size:18px;font-weight:400;line-height:1\.4;color:#1A1A1A;">Hvad venter på dig\?<\/p>/.test(med) && med.indexOf("90.000") > 0, "8 · underoverskriften har ikke den låste form, eller reels-afsnittet mangler, når 0.4 mangler");
    ok(!/Hvad venter på dig|90\.000/.test(uden) && /Kærlig hilsen Ida/.test(uden) && /Fortsæt, hvor jeg slap/.test(uden), "8 · underoverskrift eller reels står der stadig, når 0.4 er gennemført");
    ok(/l04 = m0\.find\(function \(l\) \{ return \/Resultat\/\.test\(l\.titel\); \}\)/.test(fm) && /mangler04: !!\(l04 && !p\.set\[l04\.id\]\)/.test(fm) && /f\.vis === "uden-0\.4" && v\.mangler04 !== true/.test(fm), "8 · forloeb-mail sætter ikke flaget efter 0.4 eller filtrerer ikke afsnittet fra");
    /* 9 · mail 3 (til11, LÅST af Ida 26/12 ca. 21.15) ordret i begge kilder, knappen til lektion 1.1, underoverskriften i skabelonens form */
    var t11 = JSON.parse(fm.match(/const MAIL_STD: Record<string, any> = (\{.*\});\n/)[1]).til11, bt = (typeof MAILS_STD !== "undefined" ? MAILS_STD : []).filter(function (x) { return x.id === "til11"; })[0] || {};
    [["forloeb-mail", t11], ["Backstage", bt]].forEach(function (z) { var x = z[1] || {}, f = x.fliser || [];
      ok(x.emne === "Modul 1 er nu klar til dig" && x.forhaandstekst === "Det kan du glæde dig til." && f.length === 3 && f[0].tekst === "Hej {navn} 🌸\n\nModul 0 er i hus, og modul 1 er nu klar til dig ✨" && f[1].et === "Det kan du glæde dig til i Modul 1"
        && /Shinebarometeret, et redskab, der viser dig, hvornår du har overskud, og hvornår du er ved at løbe tør for energi\.$/.test(f[1].tekst) && f[2].knap === "Gå til modul 1" && f[2].knapLink === "https://b2b.energida.dk/#fane=12&lektion=2-1" && f[2].tekst === "Klik på knappen nedenfor, så kommer du direkte til modul 1 👇🏻\n\nKærlig hilsen Ida ❤️", "9 · " + z[0] + ": mail 3 står ikke ordret som låst"); });
    ok(/<p style="margin:24px 0 2px;[^"]*font-size:18px;font-weight:400;[^"]*">Det kan du glæde dig til i Modul 1<\/p>/.test(mod.sdMailHtml(t11, { navn: "Heidi" })), "9 · mail 3's underoverskrift har ikke skabelonens form");
    /* 10 · mail 4 (fortsaet, LÅST af Ida 26/12 ca. 22.00) ordret i begge kilder; navnet sort, samlet, i overskriften; ingen underoverskrift */
    var fo = JSON.parse(fm.match(/const MAIL_STD: Record<string, any> = (\{.*\});\n/)[1]).fortsaet, bfo = (typeof MAILS_STD !== "undefined" ? MAILS_STD : []).filter(function (x) { return x.id === "fortsaet"; })[0] || {};
    [["forloeb-mail", fo], ["Backstage", bfo]].forEach(function (z) { var x = z[1] || {}, f = x.fliser || [];
      ok(x.emne === "Her slap du i YOU GOT THIS" && x.navnSort === true && x.forhaandstekst === "Din næste lektion står klar." && f.length === 1 && f[0].knap === "Fortsæt, hvor jeg slap"
        && f[0].tekst === "Hej {navn} 🌸\n\nDin næste lektion hedder »{lektion}«, og den ligger klar til dig ✨\n\nKlik på knappen nedenfor, så kommer du direkte til lektionen 👇🏻\n\nKærlig hilsen Ida ❤️", "10 · " + z[0] + ": mail 4 står ikke ordret som låst"); });
    var h4 = mod.sdMailHtml(fo, { navn: "Heidi", lektion: "Forløbets opbygning - Del 3 - Resultat" });
    ok(/>Her slap du i YOU&nbsp;GOT&nbsp;THIS<\/div>/.test(h4) && /»Forløbets opbygning - Del 3 - Resultat«/.test(h4) && !/margin:24px 0 2px/.test(h4), "10 · mail 4: navnet er ikke samlet i overskriften, lektionen flettes ikke ind, eller der er en underoverskrift");
    /* 11 · emoji aldrig alene (Ida 26/12 »det er da en gang rod«): i alle fire mails er en emoji sidst i et brødtekstafsnit bundet med &nbsp; til de to sidste ord; ellers er teksten ordret */
    var std4 = JSON.parse(fm.match(/const MAIL_STD: Record<string, any> = (\{.*\});\n/)[1]), los = [], ord = [];
    ["7d", "modul0", "til11", "fortsaet"].forEach(function (id) {
      var d4 = new DOMParser().parseFromString(mod.sdMailHtml(std4[id], { navn: "Heidi", lektion: "Hvem er du?", mangler04: true }), "text/html");
      [].forEach.call(d4.querySelectorAll(".sd-kasse p"), function (p, i) { var t = p.textContent;
        if (i > 0 && !/^Kærlig hilsen/.test(t) && /\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]*$/u.test(t) && !/\u00a0\S+\u00a0\S+$/.test(t)) los.push(id + ": " + t.slice(-30));
        ord.push(t.replace(/\u00a0/g, " ")); });
    });
    ok(!los.length, "11 · en emoji kan stå alene på en linje: " + los.join(" | "));
    ok(ord.join("\n").indexOf("Klik på knappen nedenfor, så kommer du direkte til videoen 👇🏻") >= 0 && ord.join("\n").indexOf("Hvor er det dejligt, at du er i gang ✨") >= 0, "11 · teksten er ikke ordret, når de hårde mellemrum læses som mellemrum");
    var k = mod.sdMailHtml({ emne: "x", fliser: [{ tekst: "Hej", knap: "Gå", knapLink: "http://ikke-sikker.dk" }] }, {});
    ok(/href="https:\/\/b2b\.energida\.dk\/"/.test(k) && !/ikke-sikker/.test(k), "4 · et knaplink uden https bruges");
    /* 5 · målt i en ramme med sidens bredde */
    var fr = document.createElement("iframe"); fr.style.cssText = "position:fixed;left:0;top:0;width:" + W + "px;height:1200px;border:0;z-index:99999;background:#fff"; document.body.appendChild(fr);
    fr.srcdoc = h; await V(1500);
    var fd = fr.contentDocument, sp = fd.querySelector(".sd-ov span"), rr = sp.getClientRects();
    ok(fd.documentElement.scrollWidth <= W + 1, "5 · mailen går ud over kanten ved " + W + " (" + fd.documentElement.scrollWidth + ")");
    ok(rr.length === 1 && rr[0].right <= W, "5 · det røde navn står ikke på én linje inden for kanten (" + rr.length + " linjer)");
    fr.remove();
  } catch (e) { fejl.push("prøven stoppede: " + (e && e.message || e)); }
  fejl.forEach(function (x) { console.log("SELE SDMAIL FEJL " + W + ": " + x); });
  console.log(fejl.length ? "SELE SDMAIL FEJL " + W + ": " + fejl.length + " fund af " + tjek + " tjek" : "SELE SDMAIL OK " + W + ": " + tjek + " tjek");
}, 2500);
