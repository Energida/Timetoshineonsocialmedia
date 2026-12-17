/* TOMSLET (Ida 17/12 fra Studio, 2.7: »hver gang jeg prøver at slette de 2 nederste kommer de igen!«; Le Chef: »Et felt, Ida har tømt i Studio (ret_x = ""), skal behandles som slettet overalt og aldrig falde tilbage til standardteksten«).
   Med 2.7 præcis som i basen 17/12 kl. 16.09 (ret_spm_tanke = "" og ret_hj_tanke = "", uden slet_):
   1) KUNDEN: 2.7's hvide side viser ikke »Vælg én tanke fra dit usynlige forbrug …« og har ingen tom linje, hvor den stod; Idas egne tekster står.
   2) STUDIO: feltet ret_spm_tanke er tomt med »Teksten er slettet« — ikke standardteksten.
   3) OVERALT: rdT/rdLinjer giver "" for et tømt felt i en anden opgave (2.8) også; et felt med tekst vinder; overskrift og knapper (rdKanSlettes) falder stadig tilbage; slet_<nøgle> virker som før.
   Ingen kast. 390 og 1440. Intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, B = innerWidth, hvor = B + ': ', kast = [];
  window.addEventListener('error', function (e) { kast.push(String(e.message).slice(0, 90)); });
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(hvor + t); };
  var ren = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var STD = 'Vælg én tanke fra dit usynlige forbrug';
  try {
    await V(3500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    window.kursusGem = async function () { return true; }; try { window.ovelseServerAuto = function () {}; ovelseServerAuto = window.ovelseServerAuto; } catch (e) {}
    try { sb = null; } catch (e) {}
    KURSUS_MODULER.forEach(function (m) { (m.lektioner || []).forEach(function (x) { x.video = x.video || 'x'; KURSUS_SET[x.id] = true; }); });
    var mm = KURSUS_MODULER.find(function (x) { return (x.lektioner || []).some(function (y) { return String(y.id).split('-')[0] === EB_MODUL; }); });
    ['Det synlige forbrug', 'Det usynlige forbrug og Tanketurneringen', 'Er jeg fair over for mig selv?', 'Kan jeg gøre noget ved det?'].forEach(function (t, i) { if (mm && mm.lektioner[i]) mm.lektioner[i].titel = t; }); oevelserFlet();
    var l = rdLek('vedantager'), it = rdItem('vedantager'); if (!l || !it) throw new Error('fandt ikke 2.7');
    /* 2.7 som i basen 17/12 kl. 16.09 */
    /* TOMSLET2 (Le Chef 17/12: Nu-billedet fra live 3813 viste stadig sætningen): 2.7 lægges ind ad BASENS vej — rækken i OEVELSER_DB som lektion_oevelser 3-7 og så oevelserFlet(), som når kunden henter forløbet —
       ikke skrevet direkte på det færdige redskab (det sprang rdOvMedRet over, så prøven bestod, mens kunden stadig så teksten) */
    var RAEKKE = { id: 'ved_antager', type: 'vedantager',  ret_ind: 'Læg mærke til hvilke tanker der fylder i dig lige nu. Vælg én af dem der koster dig mest på energikontoen.', ret_spm: 'Undersøg én konkret tanke', ret_ovs1: 'Reflektionsøvelse',
      ret_spm1: 'Spørg dig selv: Er det virkeligheden? Er det noget du ved forholder sig sådan? Eller er der en mulighed for at det er noget du antager?', ret_hj_tanke: '', ret_ph_tanke: 'Skriv tanken', ret_kn_videre: 'Videre', ret_spm_tanke: '' };
    OEVELSER_DB[l.id] = [RAEKKE]; oevelserFlet(); l = rdLek('vedantager'); it = rdItem('vedantager'); if (!it) throw new Error('2.7 kom ikke igennem oevelserFlet');
    tjek(!rdT('vedantager', 'spm_tanke') && !rdT('vedantager', 'hj_tanke'), 'basens vej: det tømte felt ret_spm_tanke falder fra i kundens redskab, så standardteksten kommer igen');
    /* 1) kunden */
    try { LEK_OEV = null; RD_SIDE = {}; } catch (e) {} lekOevFortsaet(l.id); await V(900); try { lekOevForbi(); } catch (e) {} await V(700);
    var p = document.getElementById('lekOevPlads'); tjek(!!p, 'kunden: 2.7 blev ikke tegnet');
    if (p) { var t = ren(p.innerText);
      tjek(t.indexOf(STD) < 0, 'kunden: den slettede tekst »' + STD + ' …« står der stadig');
      tjek(t.indexOf('Læg mærke til hvilke tanker') > -1 && t.indexOf('Spørg dig selv: Er det virkeligheden?') > -1, 'kunden: Idas egne tekster står der ikke');
      var tomme = [].filter.call(p.querySelectorAll('.m2-refl p, .m2-refl .rd-spm, .m2-refl .rd-hj'), function (e) { return !ren(e.textContent) && e.getBoundingClientRect().height > 0; });
      tjek(!tomme.length, 'kunden: der står ' + tomme.length + ' tom(me) linje(r), hvor den slettede tekst stod'); }
    try { lukLektion(); } catch (e) {}
    /* 2) Studio */
    var box = document.createElement('div'); box.className = 'bs3-lekkort'; box.innerHTML = '<div id="kbuOpg"></div>'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.min(900, B) + 'px;opacity:0;pointer-events:none'; document.body.appendChild(box);
    KBU.lekId = l.id; KBU.oev = null; var ks = null;
    for (var w = 1; w < 6 && !ks; w++) { KBU.wySide = w; try { kbuOpgTegn(); } catch (x) { fejl.push(hvor + 'Studio kunne ikke tegne (' + x.message + ')'); break; } if (KBU.wySide !== w) break; await V(60);
      var k0 = document.querySelector('#kbuOpg .kw-kundeside'); if (k0 && k0.querySelector('[data-felt="ret_spm1"]')) ks = k0; }
    tjek(!!ks, 'Studio: 2.7\'s side blev ikke fundet');
    if (ks) { var fs = ks.querySelector('[data-felt="ret_spm_tanke"]');
      tjek(!fs || (!ren(fs.textContent) && ren(fs.getAttribute('data-ph')).indexOf(STD) < 0), 'Studio: det tømte felt viser standardteksten (»' + ren(fs && (fs.textContent || fs.getAttribute('data-ph'))).slice(0, 60) + '«)');
      tjek(ren(ks.innerText).indexOf(STD) < 0, 'Studio: »' + STD + ' …« står stadig på siden'); }
    box.remove();
    /* 3) overalt */
    tjek(rdT('vedantager', 'spm_tanke') === '' && rdT('vedantager', 'hj_tanke') === '', 'rdT: et tømt felt i 2.7 falder tilbage til standarden');
    var k8 = rdItem('kontrol');
    if (k8) { var gl = k8.ret_spm_tanke, gs = k8['slet_spm_tanke']; delete k8['slet_spm_tanke']; k8.ret_spm_tanke = '';
      tjek(rdT('kontrol', 'spm_tanke') === '', '2.8: et tømt felt falder tilbage til standarden (»' + rdT('kontrol', 'spm_tanke').slice(0, 50) + '«)');
      k8.ret_spm_tanke = 'Idas egen tekst'; tjek(rdT('kontrol', 'spm_tanke') === 'Idas egen tekst', '2.8: et felt med tekst vinder ikke');
      delete k8.ret_spm_tanke; tjek(!!rdT('kontrol', 'spm_tanke'), '2.8: et felt, Ida aldrig har rørt, har ikke længere standardteksten');
      k8.slet_spm_tanke = true; tjek(rdT('kontrol', 'spm_tanke') === '', '2.8: slet_<nøgle> virker ikke længere');
      delete k8.slet_spm_tanke; if (gl !== undefined) k8.ret_spm_tanke = gl; if (gs !== undefined) k8.slet_spm_tanke = gs; }
    var gk = it.ret_kn_videre; it.ret_kn_videre = ''; tjek(!!rdT('vedantager', 'kn_videre'), 'en tømt knap falder ikke tilbage til sit ord'); it.ret_kn_videre = gk;
    var gsp = it.ret_spm; it.ret_spm = ''; tjek(!rdSlettet(it, 'spm'), 'overskriften kan slettes (skal altid have tekst)'); it.ret_spm = gsp;
  } catch (e) { fejl.push(hvor + 'prøven fejlede: ' + (e && e.message)); }
  tjek(!kast.length, 'kast: ' + kast.join(' | '));
  console.log(fejl.length ? 'SELE TOMSLET FEJL ' + B + ' (' + fejl.length + ' fund af ' + n + ' tjek) | ' + fejl.slice(0, 8).join(' | ') : 'SELE TOMSLET OK ' + B + ' (' + n + ' tjek)');
})();
