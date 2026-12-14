/* OPGTILBAGE MED M2X TÆNDT (Le Chef 14/12): 2.5–2.8 færdige — opgaverækken i menuen findes på 390 (forløbskunden, bundmenu B) og 1440, hedder »Opgave 11–14«, og et tryk åbner opgaven i M2X-udgaven. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0;
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    window.kursusGem = async function () { return true; }; try { window.oevUdfoertGem = async function () { return true; }; } catch (e) {}
    var T = [['3-5', 'Hvad gør du med dit overblik?'], ['3-6', 'Det usynlige forbrug og Tanketurneringen'], ['3-7', 'Er jeg fair over for mig selv?'], ['3-8', 'Kan jeg gøre noget ved det?']], T0 = [['3-3', 'Det synlige forbrug'], ['3-4', 'Farver på dit kontoudtog']];
    var m = KURSUS_MODULER.find(function (m) { return (m.lektioner || []).some(function (x) { return x.id === '3-4'; }); });
    if (m) { var r0 = m.lektioner.find(function (x) { return x.id === '3-4'; }); T.forEach(function (t) { if (!m.lektioner.some(function (x) { return x.id === t[0]; })) m.lektioner.push(Object.assign({}, r0, { id: t[0], titel: t[1], ovelse: undefined, popup: {} })); }); }
    KURSUS_MODULER.forEach(function (mx) { (mx.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; var t = T0.concat(T).find(function (y) { return y[0] === x.id; }); if (t) x.titel = t[1]; }); });
    var IDA = {"3-3": [{"id": "kontoudtog_synlig", "spm": "Hvad brugte du tiden på?", "besk": "", "type": "synlig", "ret_ind": "Du skal nu lave dit eget kontoudtog over dit synlige energiforbrug, altså det, du har brugt din tid på.\n\n\nNår du har lavet opgaven, kan du se, hvordan din tid rent faktisk fordeler sig, og om det stemmer overens med det, du troede. Det giver dig et konkret udgangspunkt at arbejde ud fra i resten af forløbet.\n\n\nKig tilbage på de seneste dage, og vælg 3 dage, du vil bruge til dit kontoudtog. Skriv ind, hvad du brugte tiden på fra morgen til aften, også det, der ikke stod i din kalender. Cirkatider er helt fine.\n\n\nHvis det er svært at huske tilbage, kan du i stedet bruge de næste 3 dage og udfylde skemaet hver aften.\n\n\nPå næste side kan du se et eksempel, før du udfylder dit eget skema.\n\n\nGOD FORNØJELSE!", "ret_spm": "Hvad brugte du tiden på?", "ret_brug": "Tilføj en dag: Tryk på »Tilføj dag«, og vælg datoen.\n\n\nOpret en aktivitet: Tryk på et tidspunkt i skemaet. Vælg først en kategori og derefter en aktivitet. Vælg ›Opret ny aktivitet‹ nederst på listen, hvis du vil tilføje din egen. Tryk på ›Tilføj‹ for at gemme.\n\n\nÆndr tiden: Træk i aktivitetens øverste eller nederste kant. Træk i midten for at flytte den.\n\n\nSlet en aktivitet: Tryk på den, og tryk på »Slet aktivitet«.\n\n\nFjern en dag: Tryk på × ved datoen."}], "3-4": [{"id": "kontoudtog_farver", "spm": "Hvordan påvirkede aktiviteterne din energi?", "besk": "", "type": "farve", "ret_ind": "Giv aktiviteterne på dit eksisterende kontoudtog en farve.\nRød: Aktiviteten drænede dig for energi.\nGul: Aktiviteten tog energi, men er en nødvendighed i din hverdag.\nGrøn: Aktiviteten gav dig energi.\n\nTag udgangspunkt i, hvordan du faktisk oplevede aktiviteten den pågældende dag. Er du usikker, kan du lade den stå åben.", "ret_spm": "Hvordan påvirkede aktiviteterne din energi?"}]};
    Object.keys(IDA).forEach(function (k) { var ny = function () { return JSON.parse(JSON.stringify(IDA[k] || [])).map(ovNorm).filter(Boolean); }, l = ny(), ty = l[0] && l[0].type, id = ty ? rdLekId(ty) : ''; OEVELSER_DB[k] = l; if (id && id !== k) OEVELSER_DB[id] = ny(); });
    oevelserFlet();
    M2X_TAENDT = true;
    var TY = [['aendre', '11'], ['usynlig', '12'], ['vedantager', '13'], ['kontrol', '14']];
    for (var i = 0; i < TY.length; i++) {
      var ty = TY[i][0], l = rdLek(ty); tjek(!!l, ty + ': opgaven findes ikke'); if (!l) continue;
      KURSUS_GJORT[l.id] = true; KURSUS_SVAR[l.id] = KURSUS_SVAR[l.id] || {}; try { LEK_OEV = null; RD_SIDE = {}; } catch (e) {}
      if (B < 900) document.body.classList.add('bn-ygt4');
      visLektion(l.id); await V(1400);
      var hent = function () { return [].filter.call(document.querySelectorAll('#lekVis [data-opg-id="' + l.id + '"]'), syn); };
      var opg = hent();
      if (!opg.length) { var rk = [].filter.call(document.querySelectorAll('#lekVis .lks-lek[onclick*="\'' + l.id + '\'"]'), syn)[0]; if (rk) { var pil = rk.querySelector('[onclick*="lksOevFold"]'); (pil || rk).click(); await V(1000); opg = hent(); } }
      tjek(opg.length > 0, l.id + ' (' + ty + ', færdig): ingen opgaverække i menuen — kunden kan ikke komme tilbage til opgaven');
      if (opg[0]) { var et = ((opg[0].querySelector('.lks-oe') || {}).textContent || '').trim(), skal = 'Opgave ' + opgNr(l.id); tjek(et.toLowerCase() === skal.toLowerCase(), l.id + ': opgaverækken hedder »' + et + '«, ikke »' + skal + '«');
        opg[0].scrollIntoView({ block: 'center' }); await V(300); opg[0].click(); await V(1500);
        tjek(!!(LEK_OEV && String(LEK_OEV.id) === String(l.id)), l.id + ': trykket åbner ikke opgaven (LEK_OEV=' + JSON.stringify(LEK_OEV && LEK_OEV.id) + ')');
        try { lekOevForbi(); } catch (e) {} await V(800);
        var pl = document.getElementById('lekOevPlads'); tjek(!!pl && !!pl.querySelector('.rd.m2x'), l.id + ': opgaven åbner ikke i M2X-udgaven'); }
      try { LEK_OEV = null; document.body.classList.remove('bn-ygt4'); } catch (e) {}
    }
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE OPGTILBAGEM2X FEJL ' + B + ': ' + x); });
  console.log('SELE OPGTILBAGEM2X ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek'));
})();
