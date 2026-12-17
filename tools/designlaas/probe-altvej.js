/* ALTAABENT-VEJ (FEJL 17/12, Ida på sin testkonto »Ida Studio«, 1440: »skulle jeg som testkonto ikke have adgang til det hele?« — Modul 3–6 stod med hængelås og »Åbner om 14 dage«).
   Modul 3–6 har endnu ingen video, så ingen kan åbne dem. Testprofilen med »alt åbent« (Idas klik 17/11) åbner alt, der ellers åbner med tiden, så en nedtælling er forkert her:
   et modul, hvis dato er uden betydning, men hvis lektioner ikke er ude, hedder »På vej« (låsen 14/11).
   Prøven tømmer videoen i et senere modul, tegner Forløbet med og uden »alt åbent« og kræver: med alt åbent ingen »Åbner om«/»Åbner i morgen« nogen steder i listen, og modulet står med »På vej«;
   uden alt åbent står nedtællingen som før (prøven lemper ikke kundens lås). */
setTimeout(async function () {
  const V = ms => new Promise(r => setTimeout(r, ms)); const B = innerWidth; const fejl = []; let tjek = 0;
  for (let v = 0; v < 80 && !document.body.classList.contains('app-klar'); v++) await V(150);
  try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {} try { ftSlut(); } catch (e) {} window.__TUR_SET = true; window.__FT_SET = true;
  try {
    window.pubErPubliceret = function () { return true; };
    KURSUS_MODULER.forEach(function (m, i) { (m.lektioner || []).forEach(function (x) { x.video = i < 3 ? (x.video || 'x') : ''; }); });
    const senere = KURSUS_MODULER.slice(3).map(function (m) { return modulNrFor(((m.lektioner || [])[0] || {}).id); }).filter(Boolean);
    if (!senere.length) { console.log('SELE ALTVEJ FEJLET ' + B + ': ingen senere moduler i selen'); return; }
    const kor = async function (aa) {
      CURRENT_DEF = Object.assign({}, CURRENT_DEF || {}, { type: 'kursus', forloeb: 'YOU GOT THIS', alt_aabent: aa });
      if (!ygtModulHold() || !(ygtModulAabner(senere[0]) > datoDK())) { try { YGT_START = datoDK(); } catch (e) {} }
      try { showTab(12); } catch (e) {} try { renderKursusHjem(); } catch (e) {} await V(900);
      return [].filter.call(document.querySelectorAll('.ftl2-rk.laast, .ftl-rk.laast, .lks-modul.laast'), function (e) { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map(function (e) { return e.innerText.replace(/\s+/g, ' ').trim(); });
    };
    const med = await kor(true);
    tjek++; if (!med.length) fejl.push('alt åbent: intet modul uden video står i listen');
    med.forEach(function (t) { tjek++; if (/Åbner (om|i morgen|i dag|senere)/.test(t)) fejl.push('alt åbent: »' + t.slice(0, 70) + '« har en nedtælling'); else if (!/På vej/.test(t)) fejl.push('alt åbent: »' + t.slice(0, 70) + '« siger ikke »På vej«'); });
    const uden = await kor(false);
    tjek++; if (!uden.some(function (t) { return /Åbner (om|i morgen|senere)/.test(t); })) fejl.push('uden alt åbent: kundens nedtælling er væk (' + uden.length + ' låste)');
  } catch (e) { fejl.push('kast: ' + e.message); }
  console.log('SELE ALTVEJ ' + (fejl.length ? 'FEJLET ' + B + ': ' + fejl.length + ' — ' + fejl.slice(0, 6).join(' · ') : 'OK ' + B + ' (' + tjek + ' tjek)'));
}, 2500);
