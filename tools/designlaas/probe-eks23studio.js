/* STUDIO VISER OGSÅ EKSEMPLET I 2.3 (Ida 10/12: »her kan jeg jo ikke se eksemplet og hvordan de kommende sider for kunden ser ud=?«).
   Studio › Opgave for »Det synlige forbrug« viser kundens tre sider i rækkefølge: beskrivelsen · eksemplet (rød ramme med bjælken) · kundens egen kalender (»Tilføj dag«), fra 14/12 hver på sin side som hos kunden. Eksemplets aktiviteter rettes på deres plads (Ida 15/12); bjælkens ord kan. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    try { dagensKortLuk(); } catch (e) {}
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (l) { return String(l.id).split('-')[0] === EB_MODUL; }); });
    var glT = mm.lektioner[0].titel; mm.lektioner[0].titel = 'Det synlige forbrug'; oevelserFlet();
    var l = rdLek('synlig');
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, innerWidth - 20) + 'px;opacity:0'; document.body.appendChild(box);
    try {
      /* 14/12: Studio viser kundens tre sider hver for sig (Side 1 af 3 …), som kunden ser dem */
      var side = async function (i) { KBU.lekId = l.id; KBU.oev = null; KBU.wySide = i + 1; kbuOpgTegn();   /* side 1 i Studio er forsiden (14/12) */ await new Promise(function (r) { setTimeout(r, 200); }); var e = document.getElementById('kbuOpg'), k = document.createElement('div'); k.innerHTML = e ? e.innerHTML : ''; return { el: k, html: k.innerHTML }; };   /* en kopi: #kbuOpg tegnes om for næste side */
      var s1 = await side(0), s2 = await side(1), s3 = await side(2);
      var eks = s2.el && s2.el.querySelector('.kok-flise-eks, .kok-eks-baand');
      tjek(!!eks, 'Studio viser ikke eksemplet (kundens side 2)');
      tjek(s1.html.indexOf('kw-rdind') > -1 || s1.html.indexOf('kt-ind') > -1, 'beskrivelsen står ikke på side 1');
      tjek(s3.html.indexOf('Tilføj dag') > -1 && s3.html.indexOf('kok-eks-baand') < 0, 'kundens egen kalender står ikke alene på side 3');
      var data = s2.el && s2.el.querySelector('.kok-eks-ind');
      tjek(data && !!data.querySelector('.kok-t [contenteditable="true"]'), 'eksemplets aktiviteter kan ikke rettes i Studio');   /* vendt 15/12 (Ida: »sørg for at jeg kan rette i alt tekst for pokker!!«): aktiviteterne i eksempeldagen er Idas tekst og har blyant */
    } finally { box.remove(); mm.lektioner[0].titel = glT; try { oevelserFlet(); } catch (e) {} }
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  fejl.forEach(function (f) { console.log('SELE EKS23STUDIO FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE EKS23STUDIO FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE EKS23STUDIO OK ' + innerWidth + ': Studio viser 2.3 med eksemplet som kunden (' + n + ' tjek)');
})();
