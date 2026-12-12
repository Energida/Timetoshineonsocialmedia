/* BRANCHEN PÅ TELEFONEN: INGEN CHIP GÅR UD OVER KANTEN (Le Chef 12/12, set på live 3647: »Bank, forsikring, revisor, ejendomsmægler og bilforhandler« stak ud til højre på 390).
   Prøven åbner begge steder, hvor fagene vælges — profilens trin (pfChips) og velkomstens ark (arkAabn, vk-profil) — og måler hver chip: hele chippen inden for skærmen
   og inden for sin egen række, og teksten står inde i chippen. Køres af koer.sh på 390 og 1440. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (x) { setTimeout(x, ms); }); }; var fejl = [], antal = 0;
  var maal = function (sted, sel) {
    var cs = [].slice.call(document.querySelectorAll(sel)).filter(function (c) { return c.getClientRects().length; });
    if (cs.length < 5) { fejl.push(sted + ": kun " + cs.length + " chips fundet — prøven måler ikke det, den skal"); return; }
    var lang = cs.filter(function (c) { return /ejendomsmægler/.test(c.textContent); }); if (!lang.length) fejl.push(sted + ": den lange chip mangler");
    var W = document.documentElement.clientWidth;
    cs.forEach(function (c) { antal++; var r = c.getBoundingClientRect(), p = c.parentElement.getBoundingClientRect(), t = c.textContent.trim().slice(0, 40);
      if (r.right > W + 0.5 || r.left < -0.5) fejl.push(sted + ": »" + t + "« går ud over skærmen (" + Math.round(r.left) + "–" + Math.round(r.right) + " af " + W + ")");
      else if (r.right > p.right + 1.5) fejl.push(sted + ": »" + t + "« stikker " + Math.round(r.right - p.right) + " px ud af sin række");
      var rg = document.createRange(); rg.selectNodeContents(c); var tr = rg.getBoundingClientRect();
      if (tr.right > r.right + 0.5 || tr.left < r.left - 0.5) fejl.push(sted + ": teksten i »" + t + "« går ud over chippen"); });
  };
  try {
    PF = { trin: 2, sp: 0, pw: false, pwVis: false, kollega: false, ygt: true, mail: "", butikKendt: true,
      f: { mail: "", pw: "", navn: "Test", efternavn: "", dag: "", mdr: "", aar: "", ejer: "", rolle: "", butik_navn: "X", adresse: "", postnr: "", by: "", cvr: "", branche: "", privat: false,
        afd_valg: "", afd_antal: "", ans_valg: "", ans_antal: "", inviter: "", kolleger: [] } };
    PF.sp = Math.max(0, pfSkaerme().indexOf("branche")); pfTegn(); await V(900);
    maal("profilen", ".pf-chip");
    try { teamProfilLuk(); } catch (e) {} try { const el = document.getElementById("pfFlow"); if (el) el.remove(); } catch (e) {}
    try { if (typeof VK === "undefined" || !VK) VK = {}; } catch (e) {}
    var vkFejl = ""; try { velkomstTrinBranche(); } catch (e) { vkFejl = e && e.message; } await V(900);
    if (document.querySelector("#arkChips .ark-chip")) maal("velkomsten", "#arkChips .ark-chip"); else fejl.push("velkomstens ark kom ikke frem: " + vkFejl);
  } catch (e) { fejl.push("prøven kunne ikke køre: " + (e && e.message)); }
  console.log(fejl.length ? "SELE BRANCHECHIP FEJL: " + fejl.join(" ¦ ") : "SELE BRANCHECHIP OK: " + antal + " chips inden for kanten begge steder");
}, 2500);
