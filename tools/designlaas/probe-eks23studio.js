/* STUDIO VISER OGSÅ EKSEMPLET I 2.3 (Ida 10/12: »her kan jeg jo ikke se eksemplet og hvordan de kommende sider for kunden ser ud=?«).
   Studio › Opgave for »Det synlige forbrug« viser kundens tre sider i rækkefølge: beskrivelsen · eksemplet (rød ramme med »Eksempel«) · kundens egen kalender (»Tilføj dag«). Eksemplet kan ikke rettes som tekst (eksempeldata). */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    var glT = mm.lektioner[0].titel; mm.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet();
    var l = rdLek('synlig');
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px;opacity:0'; document.body.appendChild(box);
    try {
      KBU.lekId = l.id; KBU.oev = null; KBU.wySide = 0; kbuOpgTegn(); await new Promise(function (r) { setTimeout(r, 300); });
      var el = document.getElementById('kbuOpg'), html = el ? el.innerHTML : '';
      var eks = el && el.querySelector('.kok-flise-eks, .kok-eks-baand');
      tjek(!!eks, 'Studio viser ikke eksemplet (kundens side 2)');
      var pIndl = html.indexOf('kw-rdind') > -1 ? html.indexOf('kw-rdind') : html.indexOf('kt-ind'), pEks = html.indexOf('kok-eks-baand'), pKal = html.indexOf('Tilføj dag');
      tjek(pEks > -1 && pKal > -1 && pEks < pKal, 'eksemplet står ikke før kundens egen kalender');
      tjek(pIndl > -1 && pEks > pIndl, 'eksemplet står ikke efter beskrivelsen');
      tjek(eks && !eks.closest('[contenteditable="true"]') && !(eks.querySelector && eks.querySelector('[contenteditable="true"]')), 'eksemplet kan rettes som tekst i Studio');
    } finally { box.remove(); mm.lektioner[0].titel = glT; try { oevelserFlet(); } catch (e) {} }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE EKS23STUDIO FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE EKS23STUDIO FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE EKS23STUDIO OK ' + innerWidth + ': Studio viser 2.3 med eksemplet som kunden (' + n + ' tjek)');
})();
