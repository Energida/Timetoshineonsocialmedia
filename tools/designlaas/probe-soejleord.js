/* ALTID »INDHOLDSSØJLE« PÅ KUNDENS SIDER (HÅRD 2/11 og 20/11: aldrig »søjle« eller »søjler« alene · spærre for fejlen 9/12: Ida: »b2b siderne opfylder ikke min designlås«;
   rapporten fra probe-synlig fandt »Vis de næste søjler i kalenderen« på Målsætninger og »forslag pr. søjle« på Mødesiden og i mødeforløbet).
   Går gennem hver kundeside (samme døre som probe-synlig) og læser al synlig tekst. Én forekomst af »søjle« uden »Indholds« = FEJL. */
setTimeout(async function () {
  var vent = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fejl = [], n = 0;
  var synlig = function (e) { var q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2) return false; var c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || parseFloat(c.opacity) === 0) return false; return !e.closest("[hidden]"); };
  var egen = function (e) { return [].filter.call(e.childNodes, function (x) { return x.nodeType === 3 && x.textContent.trim(); }).map(function (x) { return x.textContent.trim(); }).join(" "); };
  try {
    for (var v = 0; v < 50 && !document.body.classList.contains("app-klar"); v++) await vent(150);
    ["appLoader", "turOverlay", "dagensKort", "nyVersion"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    try { turLuk(); window.turStart = function () {}; } catch (e) {} try { dagensKortLuk(); } catch (e) {}
    var SIDER = [
      ["hjem", function () { showTab(3); }], ["idebanken", function () { showTab(2); ibnFaneVis("min"); }], ["energidas idebank", function () { showTab(2); ibnFaneVis("energida"); }], ["inspiration", function () { showTab(2); ibVis("insp"); }],
      ["kalenderen", function () { showTab(8); }], ["performance", function () { openMaal(); }], ["indbakken", function () { indbakkenAaben(); }],
      ["vaerktoejskassen", function () { vaerktoejAaben(); }], ["hashtagbanken", function () { htbAabn(); }], ["drejebogen", function () { drejebogAaben(); }],
      ["maalsaetninger", function () { tilpasAaben("maal"); }], ["tema", function () { tilpasAaben("tema"); }], ["forloebsoversigt", function () { openForloeb(); }],
      ["to-do", function () { haengSideAabn(); }], ["profil", function () { minProfilAaben(); }],
      ["moedesiden", function () { try { planRitLuk(); } catch (e) {} moedeSideAaben(); }], ["moedeforloebet", function () { planRitStart(); }]
    ];
    for (var i = 0; i < SIDER.length; i++) {
      var s = SIDER[i][0];
      try { SIDER[i][1](); } catch (e) { fejl.push(s + ' åbnede ikke (' + (e && e.message || '').slice(0, 40) + ')'); continue; }
      await vent(1000);
      [].forEach.call(document.body.querySelectorAll("*"), function (e) {
        if (/^(SCRIPT|STYLE|svg|path)$/i.test(e.tagName) || !synlig(e)) return;
        var t = egen(e); if (!t) return; n++;
        if (/(^|[^a-zæøå])søjle/i.test(t) && !/indholdssøjle/i.test(t)) { var f = s + ': »' + t.slice(0, 50) + '«'; if (fejl.indexOf(f) < 0) fejl.push(f); }
      });
    }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE SOEJLEORD FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE SOEJLEORD FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE SOEJLEORD OK ' + innerWidth + ': ingen »søjle« uden »Indholds« på 17 kundesider (' + n + ' tekster læst)');
}, 400);
