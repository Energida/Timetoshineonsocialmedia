/* GAMMELKUNDE (Ida 18/12: »der må ikke både være gamle kunder og gammel kunde!«; Le Chef: »Gammel kunde« bliver). Kilden »Gamle kunder« bliver i basen, men Ida ser den som »Gammel kunde«,
   og et eget tag med samme navn står kun én gang. A · Type-filteret har »Gammel kunde« én gang og aldrig »Gamle kunder« · B · tag-listen fletter »Gamle kunder« og »Gammel kunde« til ét; ingen mister andre tags
   C · valget »Gammel kunde« rammer både kilden og tagget · D · Nyt lead viser »Gammel kunde« én gang · E · mailgruppen og kortets »Kom fra« siger »Gammel kunde«; basens kilde er uændret. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    var glVR = window.vaneRow, glT = CRM_TAGS;
    try {
      window.vaneRow = async function (k) { return k === 'crm_tags' ? [{ id: 'c1', tags: ['Gamle kunder', 'Ven'] }, { id: 'c2', tags: ['Gammel kunde'] }, { id: 'c3', tags: ['Gamle kunder', 'Gammel kunde', 'Lead'] }, { id: '__navne', tags: ['Gamle kunder', 'Gammel kunde', 'Lead', 'Ven'] }] : null; };
      try { vaneRow = window.vaneRow; } catch (e) {}
      CRM_TAGS_LOFTE = null; await crmTagsHent(); await V(50);
      var navne = crmTagNavne();
      tjek(navne.filter(function (t) { return /^gam/i.test(t); }).join('|') === 'Gammel kunde', 'B · tag-listen har ikke »Gammel kunde« én gang: ' + JSON.stringify(navne));
      tjek(crmTagsPaa('c1').join('|') === 'Gammel kunde|Ven' && crmTagsPaa('c3').join('|') === 'Gammel kunde|Lead', 'B · en kunde mistede tags eller har to: c1 ' + JSON.stringify(crmTagsPaa('c1')) + ' · c3 ' + JSON.stringify(crmTagsPaa('c3')));
      var typer = crmTypeListe().map(function (x) { return x[1]; });
      tjek(typer.filter(function (t) { return t === 'Gammel kunde'; }).length === 1 && typer.indexOf('Gamle kunder') < 0, 'A · Type-filteret: ' + JSON.stringify(typer));
      var gid = (crmTypeListe().find(function (x) { return x[1] === 'Gammel kunde'; }) || [])[0];
      tjek(!!gid && crmTypeTil({ gammel: true, tags: [] }, gid) && crmTypeTil({ gammel: false, tags: ['Gammel kunde'] }, gid) && !crmTypeTil({ gammel: false, tags: ['Ven'] }, gid), 'C · »Gammel kunde« rammer ikke både kilden og tagget');
      try { nytLeadArk(); } catch (e) {} await V(300);
      var ch = document.getElementById('gkTagChips'), t = ch ? ch.innerText : '';
      tjek(!!ch && (t.match(/Gammel kunde/g) || []).length === 1 && !/Gamle kunder/.test(t), 'D · Nyt lead viser: ' + JSON.stringify(t));
      try { bsFlytLuk(); } catch (e) {}
      tjek(((typeof MAILS_TIL !== 'undefined' ? MAILS_TIL : []).find(function (x) { return x.k === 'gamle'; }) || {}).n === 'Gammel kunde', 'E · mailgruppen hedder ikke »Gammel kunde«');
      tjek(typeof kildeVis === 'function' && kildeVis('Gamle kunder') === 'Gammel kunde' && kildeVis('backstage') === 'backstage', 'E · kortets »Kom fra« viser ikke »Gammel kunde«');
      var alleScripts = [].map.call(document.scripts, function (s) { return s.text || ''; }).join('');
      tjek(/source: GK_TAG \? "Gamle kunder"/.test(alleScripts) && /til === "gamle"\) return String\(c\.source \|\| ""\)\.trim\(\) === "Gamle kunder"/.test(alleScripts), 'E · basens kilde »Gamle kunder« er ændret i Nyt lead eller mailgrupperne');
    } finally { window.vaneRow = glVR; try { vaneRow = glVR; } catch (e) {} CRM_TAGS = glT; CRM_TAGS_LOFTE = null; }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE GAMMELKUNDE ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
