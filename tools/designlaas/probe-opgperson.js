/* OPGPERSON (REN FEJL, Ida 23/12: »på denne har jeg oprettet en opgave - men det kan jeg hverken se på opgaven eller på dashboardet under annettes opgaver??«): en opgave givet fra briefen til Annette skal stå under chippen »Annette« i Hjem › »Det skal gøres«,
   også når en anden (Ida som kunde) kigger. Prøven giver tre opgaver (Annette, Bo og den, der er logget ind) og vælger hver chip. Selens egne data; intet skrives i basen. */
setTimeout(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, B = innerWidth, fejl = [], n = 0, T = function (ok, t) { n++; if (!ok) fejl.push(t); return ok; };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    await V(1500); try { dagensKortLuk(); } catch (e) {} try { turLuk(); } catch (e) {}
    var mig = String((typeof CURRENT_HILSEN !== 'undefined' && CURRENT_HILSEN) || (typeof CURRENT_NAVN !== 'undefined' && CURRENT_NAVN) || 'Selen').trim().split(' ')[0] || 'Selen';
    try { BRIEF_PERSONER = ['Annette Holm', 'Bo', 'Ida']; BRIEF_PERSONER_KODE = String(currentKode || '').toUpperCase(); } catch (e) {}
    var idag = huIso(new Date());
    var opg = [{ id: 'opgp-a', titel: 'OPGP Annettes opgave fra briefen', ansvarlig: 'Annette Holm', deadline: idag, done: false, aktiv: true, brief_id: 'opgp-brief' },
               { id: 'opgp-b', titel: 'OPGP Bos opgave', ansvarlig: 'Bo', deadline: idag, done: false, aktiv: true },
               { id: 'opgp-i', titel: 'OPGP Idas huskeseddel', ansvarlig: 'Ida (mig)', deadline: idag, done: false, aktiv: true },
               { id: 'opgp-m', titel: 'OPGP min egen opgave', ansvarlig: (typeof CURRENT_NAVN !== 'undefined' && CURRENT_NAVN) || mig, deadline: idag, done: false, aktiv: true }];
    OPGAVER = (Array.isArray(OPGAVER) ? OPGAVER : []).concat(opg);
    showTab(3); await V(1200);
    var liste = function () { var d = [].filter.call(document.querySelectorAll('.hf-dsg'), function (e) { return e.getClientRects().length; })[0]; return d ? d.textContent : null; };
    var vaelg = async function (p) { hfPersonVaelg(p); await V(500); return liste(); };
    T(liste() !== null, '»Det skal gøres« står ikke på Hjem — prøven måler ikke det, den skal');
    var pl = hfPersoner(); T(pl.length >= 2 && pl.some(function (x) { return /^Annette/.test(x); }), 'personchippen »Annette« findes ikke (' + pl.join(', ') + ') — prøven måler ikke det, den skal');
    var a = await vaelg(pl.filter(function (x) { return /^Annette/.test(x); })[0] || 'Annette Holm');
    T(!!a && a.indexOf('OPGP Annettes opgave fra briefen') > -1, 'chippen »Annette« viser ikke Annettes opgave fra briefen');
    T(!!a && a.indexOf('OPGP Bos opgave') < 0, 'chippen »Annette« viser Bos opgave');
    var b = await vaelg('Bo');
    T(!!b && b.indexOf('OPGP Bos opgave') > -1 && b.indexOf('OPGP Annettes opgave') < 0, 'chippen »Bo« viser ikke kun Bos opgave');
    var al = await vaelg('*');
    T(!!al && al.indexOf('OPGP Annettes opgave') > -1 && al.indexOf('OPGP Bos opgave') > -1, '»Alle« viser ikke hele teamets opgaver');
    T(!!al && al.indexOf('OPGP Idas huskeseddel') < 0 && a.indexOf('OPGP Idas huskeseddel') < 0 && b.indexOf('OPGP Idas huskeseddel') < 0, 'Idas egen huskeseddel (»Ida (mig)«) står for kunden');
    var ic = pl.filter(function (x) { return /^ida\b/i.test(x); })[0]; if (ic) { var iv = await vaelg(ic); T(!iv || iv.indexOf('OPGP Idas huskeseddel') < 0, 'chippen »Ida« viser Idas egen huskeseddel'); }
    var egen = hfMig(pl); if (egen) { var ev = await vaelg(egen); T(!!ev && ev.indexOf('OPGP min egen opgave') > -1 && ev.indexOf('OPGP Annettes opgave') < 0 && ev.indexOf('OPGP Bos opgave') < 0, 'egen chip viser ikke kun egne opgaver'); }
    else { HF_PERSON = ''; var ev2 = await vaelg(''); T(!!ev2 && ev2.indexOf('OPGP Idas huskeseddel') < 0, 'uden valgt chip står Idas egen huskeseddel'); }
    OPGAVER = OPGAVER.filter(function (o) { return !/^opgp-/.test(String(o.id)); }); try { HF_PERSON = ''; hjemUgeTegn(); } catch (e) {}
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE OPGPERSON ' + (fejl.length ? 'FEJL ' + B + ': ' + fejl.join(' ## ') + '\nSELE OPGPERSON FEJLET ' + fejl.length + ' ' + B : 'OK ' + n + ' ' + B + ': personens chip viser personens opgaver'));
}, 0);
