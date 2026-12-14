/* OPGTILBAGE — EN FÆRDIG OPGAVE KAN ÅBNES IGEN FRA MENUEN, OGSÅ PÅ TELEFONEN (Hans og Mette-fund 4, 14/12 via Le Chef: på telefonen kunne Hans ikke komme tilbage til kalenderen i den færdige 2.3 —
   »Videre« går til 2.4, »Forrige« til 2.2; 12 tryk. På 1440 står opgaven i menuen ved siden af lektionen). Idas regel 9/12: »der skal kunden bare klikke på opgaven i menuen og få den frem der«.
   Kunden har markeret 2.3 færdig og står på lektion 2.3 — på 390 som forløbskunde med bundmenu B (bn-ygt4, sådan som Hans) og på 1440: opgaverækken for 2.3 ([data-opg-id]) findes i menuen,
   og et tryk åbner 2.3's opgave (LEK_OEV.id = 2.3). Faldt på 3682 (390: ingen menu og ingen opgaverække hos forløbskunden), består med rettelsen. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], B = innerWidth, n = 0;
  var syn = function (e) { if (!e) return false; var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  var tjek = function (ok, t) { n++; if (!ok && fejl.indexOf(t) < 0) fejl.push(t); };
  try {
    window.kursusGem = async function () { return true; }; try { window.oevUdfoertGem = async function () { return true; }; } catch (e) {}
    KURSUS_MODULER.forEach(function (mx) { (mx.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var IDA = {"3-3": [{"id": "kontoudtog_synlig", "spm": "Hvad brugte du tiden på?", "besk": "", "type": "synlig", "ret_ind": "Du skal nu lave dit eget kontoudtog over dit synlige energiforbrug, altså det, du har brugt din tid på.\n\n\nNår du har lavet opgaven, kan du se, hvordan din tid rent faktisk fordeler sig, og om det stemmer overens med det, du troede. Det giver dig et konkret udgangspunkt at arbejde ud fra i resten af forløbet.\n\n\nKig tilbage på de seneste dage, og vælg 3 dage, du vil bruge til dit kontoudtog. Skriv ind, hvad du brugte tiden på fra morgen til aften, også det, der ikke stod i din kalender. Cirkatider er helt fine.\n\n\nHvis det er svært at huske tilbage, kan du i stedet bruge de næste 3 dage og udfylde skemaet hver aften.\n\n\nPå næste side kan du se et eksempel, før du udfylder dit eget skema.\n\n\nGOD FORNØJELSE!", "ret_spm": "Hvad brugte du tiden på?", "ret_brug": "Tilføj en dag: Tryk på »Tilføj dag«, og vælg datoen.\n\n\nOpret en aktivitet: Tryk på et tidspunkt i skemaet. Vælg først en kategori og derefter en aktivitet. Vælg ›Opret ny aktivitet‹ nederst på listen, hvis du vil tilføje din egen. Tryk på ›Tilføj‹ for at gemme.\n\n\nÆndr tiden: Træk i aktivitetens øverste eller nederste kant. Træk i midten for at flytte den.\n\n\nSlet en aktivitet: Tryk på den, og tryk på »Slet aktivitet«.\n\n\nFjern en dag: Tryk på × ved datoen."}], "3-4": [{"id": "kontoudtog_farver", "spm": "Hvordan påvirkede aktiviteterne din energi?", "besk": "", "type": "farve", "ret_ind": "Giv aktiviteterne på dit eksisterende kontoudtog en farve.\nRød: Aktiviteten drænede dig for energi.\nGul: Aktiviteten tog energi, men er en nødvendighed i din hverdag.\nGrøn: Aktiviteten gav dig energi.\n\nTag udgangspunkt i, hvordan du faktisk oplevede aktiviteten den pågældende dag. Er du usikker, kan du lade den stå åben.", "ret_spm": "Hvordan påvirkede aktiviteterne din energi?"}]};
    Object.keys(IDA).forEach(function (k) { var ny = function () { return JSON.parse(JSON.stringify(IDA[k] || [])).map(ovNorm).filter(Boolean); }, l = ny(), ty = l[0] && l[0].type, id = ty ? rdLekId(ty) : ''; OEVELSER_DB[k] = l; if (id && id !== k) OEVELSER_DB[id] = ny(); });
    oevelserFlet();
    var l3 = rdLek('synlig'); tjek(!!l3, 'opgaven 2.3 findes ikke'); if (!l3) throw new Error('ingen 2.3');
    KURSUS_GJORT[l3.id] = true; KURSUS_SVAR[l3.id] = KURSUS_SVAR[l3.id] || { x: 'svar' }; try { LEK_OEV = null; } catch (e) {}
    if (B < 900) document.body.classList.add('bn-ygt4');   /* forløbskunden med bundmenu B, som Hans */
    visLektion(l3.id); await V(1400);
    var hent = function () { return [].filter.call(document.querySelectorAll('#lekVis [data-opg-id="' + l3.id + '"]'), syn); };
    var opg = hent();
    if (!opg.length) { var rk = [].filter.call(document.querySelectorAll('#lekVis .lks-lek[onclick*="\'' + l3.id + '\'"]'), syn)[0]; if (rk) { var pil = rk.querySelector('[onclick*="lksOevFold"]'); (pil || rk).click(); await V(1000); opg = hent(); } }
    tjek(opg.length > 0, 'på lektion 2.3 (færdig) er der ingen opgaverække i menuen — kunden kan ikke komme tilbage til opgaven');
    if (opg[0]) { var et = (opg[0].querySelector('.lks-oe') || {}).textContent || '', skal = 'Opgave ' + opgNr(l3.id); console.log('SELE OPGTILBAGE NR ' + B + ': ' + et.trim() + ' (opgNr ' + opgNr(l3.id) + ')');
      tjek(et.trim().toLowerCase() === skal.toLowerCase(), 'opgaverækken hedder »' + et.trim() + '«, ikke »' + skal + '« (samme nummer som menuen på 1440 og Studio)'); }
    if (opg[0]) { opg[0].scrollIntoView({ block: 'center' }); await V(300); opg[0].click(); await V(1500);
      tjek(!!(LEK_OEV && String(LEK_OEV.id) === String(l3.id)), 'trykket på opgaverækken åbner ikke 2.3 (LEK_OEV=' + JSON.stringify(LEK_OEV && LEK_OEV.id) + ')'); }
    try { LEK_OEV = null; document.body.classList.remove('bn-ygt4'); } catch (e) {}
  } catch (e) { fejl.push('prøven fejlede: ' + (e && e.message)); }
  fejl.forEach(function (x) { console.log('SELE OPGTILBAGE FEJL ' + B + ': ' + x); });
  console.log('SELE OPGTILBAGE ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.length + ' fund' : 'OK ' + B + ': ' + n + ' tjek'));
})();
