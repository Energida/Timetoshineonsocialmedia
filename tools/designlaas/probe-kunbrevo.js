/* KUN BREVO (Idas klik 10/12 »Ja, kun Brevo«): en YOU GOT THIS-kunde med startdato meldes ALDRIG på Mailchimp. Som kunde på 390 og 1440:
   alle betingelser for det gamle kald sættes op (forløb, start, session), fetch fanges, og intet kald til ygt-mailchimp må gå ud. Intet sendes. */
setTimeout(async function () {
  var fejl = [], kald = [];
  try {
    var glF = window.fetch; window.fetch = function (u) { kald.push(String(u)); return Promise.resolve(new Response('{"ok":true}', { status: 200 })); };
    var glH = window.ygtHold; window.ygtHold = function () { return true; };
    CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { forloeb: "YOU GOT THIS" }); YGT_START = "2026-12-10";
    try { Object.keys(localStorage).forEach(function (k) { if (/^ygt_mc_/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
    var glS = sb; sb = Object.assign({}, sb || {}, { auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "x" } } }); } } });
    await ygtMailchimpMeld(); await new Promise(function (r) { setTimeout(r, 300); });
    sb = glS; window.fetch = glF; window.ygtHold = glH;
    if (kald.some(function (u) { return /ygt-mailchimp/.test(u); })) fejl.push("en YOU GOT THIS-kunde blev meldt på Mailchimp (ygt-mailchimp kaldt)");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  fejl.forEach(function (f) { console.log("SELE KUNBREVO FEJL " + innerWidth + ": " + f); });
  console.log(fejl.length ? "SELE KUNBREVO FEJL " + innerWidth + ": " + fejl.length + " fund" : "SELE KUNBREVO OK " + innerWidth + ": ingen kunde meldes på Mailchimp — modul-mailene går via Brevo");
}, 2500);
