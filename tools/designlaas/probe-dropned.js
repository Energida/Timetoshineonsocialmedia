/* DROPNED (Ida 18/12: »jeg kan ikke se alle valg her - ej heller scrolle?« — CRM › Nyt lead › »Hvilket produkt?«): listen foldede sig opad og blev skåret af over popuppens top.
   A · listen åbner nedad under knappen (computer) · B · den står inden for skærmen og ruller selv · C · det første og det sidste valg kan nås (står øverst under fingeren og er ikke skåret af)
   D · »Quotekalenderen · Quotekalenderen« står ikke som valg — produktet står én gang. Prøvedata i hukommelsen; intet gemmes. */
(async function () {
  var V = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, fejl = [], n = 0, H = innerWidth + 'x' + innerHeight;
  var tjek = function (ok, t) { n++; if (!ok) fejl.push(t); };
  try {
    for (var v = 0; v < 60 && !document.body.classList.contains('app-klar'); v++) await V(150);
    try { dagensKortLuk(); } catch (e) {}
    var glB = LEAD_PRODUKTER_BASE, glS = SALG.priser, glR = MR_RUM.slice(), glSH = window.salgHent, glMH = window.mrRumHent;
    try {
      window.salgHent = async function () {}; window.mrRumHent = async function () {}; try { salgHent = window.salgHent; mrRumHent = window.mrRumHent; } catch (e) {}
      LEAD_PRODUKTER_BASE = ['YOU GOT THIS', 'Contentplanner'];
      var pr = []; for (var i = 1; i <= 22; i++) pr.push({ n: 'Produkt nummer ' + i });
      pr.push({ n: 'Quotekalenderen' }); SALG.priser = pr;
      MR_RUM.splice(0, MR_RUM.length, { id: 901, navn: 'Quotekalenderen', produkt: 'Quotekalenderen', foraelder_id: null });
      await leadProdukterHent();
      tjek(LEAD_PRODUKTER.indexOf('Quotekalenderen · Quotekalenderen') < 0 && LEAD_PRODUKTER.filter(function (x) { return x === 'Quotekalenderen'; }).length === 1, 'D · »Quotekalenderen« står ikke én gang: ' + JSON.stringify(LEAD_PRODUKTER.filter(function (x) { return /Quote/.test(x); })));
      nytLeadArk(); await V(400);
      var w = document.getElementById('gkProduktW'); if (w) w.outerHTML = gkProduktDropHtml(); await V(100);
      var knap = document.querySelector('#gkProdukt .bs3-drop'), l = document.querySelector('#gkProdukt .bs3-liste');
      if (!knap || !l) { tjek(false, 'listen findes ikke i Nyt lead'); }
      else {
        bf3DropSkift('gkProdukt'); await V(400);
        var kr = knap.getBoundingClientRect(), lr = l.getBoundingClientRect(), fuld = l.classList.contains('bs3-fuld');
        if (!fuld) tjek(lr.top >= kr.bottom - 2, 'A · ' + H + ': listen åbner opad (listens top ' + Math.round(lr.top) + ', knappens bund ' + Math.round(kr.bottom) + ')');
        tjek(lr.top >= -1 && lr.bottom <= innerHeight + 1 && lr.height > 60, 'B · ' + H + ': listen står uden for skærmen (' + Math.round(lr.top) + '–' + Math.round(lr.bottom) + ' af ' + innerHeight + ')');
        var cs = getComputedStyle(l); tjek(l.scrollHeight <= l.clientHeight + 1 || /auto|scroll/.test(cs.overflowY), 'B · ' + H + ': listen kan ikke rulles');
        var knapper = [].filter.call(l.querySelectorAll('button'), function (b) { return b.offsetParent; });
        var naa = function (b) { b.scrollIntoView({ block: 'nearest' }); var r = b.getBoundingClientRect(), x = r.left + Math.min(20, r.width / 2), y = r.top + r.height / 2, e = document.elementFromPoint(x, y); return r.height > 0 && y >= 0 && y <= innerHeight && !!e && (e === b || b.contains(e)); };
        tjek(knapper.length >= 24, 'C · ' + H + ': kun ' + knapper.length + ' valg i listen');
        tjek(knapper.length && naa(knapper[0]), 'C · ' + H + ': det første valg kan ikke nås');
        tjek(knapper.length && naa(knapper[knapper.length - 1]), 'C · ' + H + ': det sidste valg kan ikke nås');
        await V(250);
        tjek(l.style.display !== 'none', 'C · ' + H + ': listen lukkede, mens man rullede i den');
      }
      try { bsFlytLuk(); } catch (e) {}
    } finally { LEAD_PRODUKTER_BASE = glB; SALG.priser = glS; MR_RUM.splice.apply(MR_RUM, [0, MR_RUM.length].concat(glR)); window.salgHent = glSH; window.mrRumHent = glMH; try { salgHent = glSH; mrRumHent = glMH; } catch (e) {} }
  } catch (e) { fejl.push('scriptfejl: ' + (e && e.message)); }
  console.log('SELE DROPNED ' + (fejl.length ? 'FEJL ' + innerWidth + ' (' + n + ' tjek) ' + fejl.join(' ## ') : 'OK ' + innerWidth + ' (' + n + ' tjek)'));
})();
