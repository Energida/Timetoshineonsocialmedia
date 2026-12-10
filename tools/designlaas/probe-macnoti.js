/* NOTIFIKATIONERNE PÅ MACEN (Ida 9/12: »så jeg får notifikationerne selvom jeg ikke er inde i chrome?« · »Nr. 1 nu«).
   Når Ida ikke kigger på Backstage, bliver feltets beskeder (liveToastTekst og »Nyt køb«) også til Macens egen besked; kigger hun, kommer kun feltet. Ingen besked uden Idas tilladelse. Notification er stubbet. */
(async function () { var fejl = [], n = 0, tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  var glN = window.Notification, glF = document.hasFocus, sendt = [];
  try {
    var F = function (t, o) { sendt.push(t + ' | ' + ((o && o.body) || '')); this.close = function () {}; }; F.permission = 'granted'; F.requestPermission = function () { return Promise.resolve('granted'); };
    window.Notification = F;
    document.hasFocus = function () { return false; };
    liveToastTekst('Line Holm har udført Opgave 2.3 · Farver på dit kontoudtog', 'Lines Blomster');
    tjek(sendt.length === 1 && /^Line Holm har udført Opgave 2\.3/.test(sendt[0]) && /Lines Blomster/.test(sendt[0]), 'Macen fik ikke beskeden om den udførte opgave: ' + sendt.join(' / '));
    sendt = []; try { liveToast({ kilde: 'SOMMER', butik: '' }); } catch (e) {}
    tjek(sendt.length === 1 && /Nyt køb/.test(sendt[0]), 'Macen fik ikke »Nyt køb«: ' + sendt.join(' / '));
    sendt = []; document.hasFocus = function () { return true; }; if (!document.hidden) { liveToastTekst('Inde nu · Line Holm', ''); tjek(sendt.length === 0, 'Macen fik en besked, mens Ida kigger på Backstage'); }
    sendt = []; document.hasFocus = function () { return false; }; F.permission = 'denied'; liveToastTekst('Inde nu · Line Holm', '');
    tjek(sendt.length === 0, 'Macen fik en besked uden Idas tilladelse');
  } catch (e) { fejl.push('proben fejlede: ' + (e && e.message)); }
  finally { window.Notification = glN; document.hasFocus = glF; try { var t = document.getElementById('lvToast'); if (t) t.classList.remove('vis'); } catch (e) {} }
  fejl.forEach(function (f) { console.log('SELE MACNOTI FEJL ' + innerWidth + ': ' + f); });
  console.log(fejl.length ? 'SELE MACNOTI FEJL ' + innerWidth + ': ' + fejl.length + ' fund' : 'SELE MACNOTI OK ' + innerWidth + ': Backstages beskeder kommer på Macen, når Ida ikke kigger (' + n + ' tjek)');
})();
