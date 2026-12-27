/* LINKCHIP-DELT-AF-ORDSKILLER (REN FEJL, byggetråden 27/12, målt på live 4019): i Studios »Idéer til manus« blev et link delt i to — chippen viste
   »instagram.com/reel/DT1KPfsjV61/?mdxt=azlmeDJ6NTVt« og »MjA0« stod løst på linjen under. Ordskilleren (miTekstVis, 15/12) skilte ved »lille+stort bogstav«
   også inde i adressen. Prøven tegner idéen, som siden gør (miTekstHtml i rækken, så vedhVis), og kræver: ét link = én chip med hele adressen og ingen løs rest;
   »Ret idéen« (miTekstVis) viser adressen uændret; ordskillerens rettelse fra 15/12 virker stadig uden for adresser. */
setTimeout(function () {
  var fejl = [], B = (new URLSearchParams(location.search).get("bred")) || String(innerWidth);
  var ADR = ["https://www.instagram.com/reel/DT1KPfsjV61/?mdxt=azlmeDJ6NTVtMjA0", "www.instagram.com/reel/DT1KPfsjV61/?mdxt=azlmeDJ6NTVtMjA0"];
  try {
    ADR.forEach(function (a, i) {
      var t = "Se denne reel " + a + " og lav en lignende";
      if (miTekstVis(t) !== t) fejl.push("»Ret idéen« ændrer adressen " + (i + 1) + ": " + JSON.stringify(miTekstVis(t)).slice(0, 160));
      var d = document.createElement("div"); d.id = "linkchipProeve" + i; d.style.cssText = "position:relative;width:" + Math.min(+B, 600) + "px;";
      d.innerHTML = '<div class="bs3-fl bs3-klik"><div class="bs3-rk"><div class="bs3-t"><div class="bs3-n">' + miTekstHtml(t) + '</div></div></div></div>';
      document.body.appendChild(d); vedhVis(d);
      var n = d.querySelector(".bs3-n"), chips = n.querySelectorAll("a.vedh-l, a");
      if (chips.length !== 1) fejl.push("adresse " + (i + 1) + ": " + chips.length + " chips, skal være 1");
      var href = chips[0] ? chips[0].getAttribute("href") || "" : "";
      if (href.indexOf("azlmeDJ6NTVtMjA0") < 0) fejl.push("adresse " + (i + 1) + ": chippen peger på »" + href + "«, ikke hele adressen");
      var rest = ""; n.childNodes.forEach(function (c) { if (c.nodeType === 3 || (c.tagName && c.tagName !== "A")) rest += c.textContent; });
      if (/MjA0|NTVt/.test(rest)) fejl.push("adresse " + (i + 1) + ": en del af adressen står løst uden for chippen: »" + rest.trim().slice(0, 80) + "«");
      if (n.querySelector("br")) fejl.push("adresse " + (i + 1) + ": linjeskift i idéen med et link (" + n.innerHTML.slice(0, 120) + ")");
      d.remove();
    });
    var gl = miTekstVis("energiUdtryk derOg sagtMen");
    if (gl !== "energi\nUdtryk der\nOg sagt\nMen") fejl.push("ordskilleren fra 15/12 virker ikke længere: " + JSON.stringify(gl));
    if (miTekstVis("Se det på TikTok og LinkedIn") !== "Se det på TikTok og LinkedIn") fejl.push("kendte navne skilles");
  } catch (e) { fejl.push("prøven fejlede: " + (e && e.message)); }
  console.log("SELE LINKCHIP " + (fejl.length ? "FEJL " : "OK ") + B + (fejl.length ? " :: " + fejl.join(" ;; ") : ""));
}, 1500);
