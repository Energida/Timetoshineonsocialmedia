/* KUNDEMAILS (Ida 28/12 med et billede af Lykkes profil i Studio: »de mails jeg ser i studio på kundens profil skal KUN være dem kunden har fået ikke mig!«).
   Afsnittet »Mails« på kundens profil læser mail_log på kundens adresser. Idas egne beskeder ligger i samme tabel: »Ny konto aktiveret« gemmes med kundens adresse som nøgle,
   men sendes til Ida (mail-send). Modtageren kendes på mail_id fra funktionerne, ikke på emnet. En kunde med både egne mails og beskeder til Ida skal kun vise sine egne.
   Køres af koer.sh som Backstage på 390, 1200 og 1440 (kundens profil). */
(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], n = 0;
  var T = function (ok, d) { n++; if (!ok) fejl.push(d); };
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} await V(600);
    var K = "KUNDEMAILSPROEVE1", A = "lykke@proeve.dk"; VIRKSOMHEDSKODER[K] = { virksomhed: "Lykkes Prøve", forloeb: "YOU GOT THIS", type: "kursus", aktiv: true };
    var nu = Date.now(), d = function (t) { return new Date(nu - t * 3600e3).toISOString(); };
    await sb.from("skema_svar").insert([{ kode: K, navn: "config", skema: "kunde_info", svar: { mail: A, kontakt: "Lykke Prøve" } }]);
    var EGNE = ["Dit YOU GOT THIS forløb er klar", "Opret din profil til YOU GOT THIS", "Du har allerede adgang til YOU GOT THIS"];
    var IDAS = ["Ny konto aktiveret · Lykkes Prøve", "Nyt køb · Lykkes Prøve", "Status til Ida · 23. december", "Ugerapport til Ida · uge 52", "Fejl fra en kunde"];
    await sb.from("mail_log").insert([
      { email: A, mail_id: "login:" + K, emne: EGNE[0], status: "sendt", created_at: d(130) },
      { email: A, mail_id: "velkomst", emne: EGNE[1], status: "sendt", created_at: d(129) },
      { email: A, mail_id: "har-adgang:cs_proeve", emne: EGNE[2], status: "sendt", created_at: d(128) },
      { email: A, mail_id: "aktiveret", emne: IDAS[0], status: "sendt", created_at: d(127) },
      { email: A, mail_id: "koeb:cs_proeve", emne: IDAS[1], status: "sendt", created_at: d(126) },
      { email: A, mail_id: "status-2026-12-23", emne: IDAS[2], status: "sendt", created_at: d(125) },
      { email: A, mail_id: "uge-2026-52", emne: IDAS[3], status: "sendt", created_at: d(124) },
      { email: A, mail_id: "fejl:11111111-2222", emne: IDAS[4], status: "sendt", created_at: d(123) }]);
    kundeSideVis(K); await V(4000);
    var ramme = [].filter.call(document.querySelectorAll(".ks2-ramme, .ks2-blok"), function (e) { return /^Mails/i.test(((e.querySelector(".ks2-rn, .ks2-e") || {}).textContent || "").trim()); })[0];
    T(!!ramme, "afsnittet »Mails« findes ikke på kundens profil");
    var rk = ramme ? [].slice.call(ramme.querySelectorAll(".ks2-ml")) : [], tx = rk.map(function (e) { return (e.innerText || "").replace(/\s+/g, " ").trim(); });
    EGNE.forEach(function (e) { T(tx.some(function (t) { return t.indexOf(e) === 0; }), "kundens egen mail mangler: »" + e + "«"); });
    IDAS.forEach(function (e) { T(!tx.some(function (t) { return t.indexOf(e) > -1; }), "en besked til Ida står på kundens profil: »" + e + "«"); });
    T(rk.length === EGNE.length, "afsnittet viser " + rk.length + " mails, ikke kundens " + EGNE.length + ": " + tx.join(" | ").slice(0, 300));
    /* Idas egen adresse: også en mail, der er sendt til Ida, er aldrig kundens (kendes på adressen, ikke på emnet) */
    T(typeof ksKundensMail === "function" && ksKundensMail({ email: "Kontakt@energida.dk", mail_id: "velkomst" }) === false && ksKundensMail({ email: A, mail_id: "velkomst" }) === true, "ksKundensMail kender ikke Idas egen adresse eller kundens egen velkomstmail");
    rk.forEach(function (e) { var q = e.getBoundingClientRect(); T(q.right <= innerWidth + 0.5 && q.left >= -0.5, "en mailrække rager ud over skærmen: " + (e.innerText || "").slice(0, 60)); });
    T(document.documentElement.scrollWidth <= innerWidth, "vandret rulning: " + document.documentElement.scrollWidth + "/" + innerWidth);
  } catch (e) { fejl.push("proben fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE KUNDEMAILS FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KUNDEMAILS FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE KUNDEMAILS OK " + innerWidth + ": " + n + " målinger — kun kundens egne mails på profilen, aldrig Idas beskeder");
})();
