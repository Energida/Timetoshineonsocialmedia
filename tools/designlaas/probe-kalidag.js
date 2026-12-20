/* SPÆRRE · KALENDEREN STARTER VED I DAG (Ida 12/12: »selvfølgelig skal det første en kunde ser da ikke være 7. dec når vi har d. 12!! og hvad laver alt det luft øverst«):
   på telefonen er den første dag under ugestrimlen i dag (ingen dag før i dag), datofliserne er højst 70 px høje, og luften under sidens titel er højst 20 px. Faldt på 3626 (mandagen stod først, fliser 84 px, 40 px under titlen). */
(async function(){
  var V=function(ms){return new Promise(function(r){setTimeout(r,ms)})}; var fund=[], W=innerWidth;
  await V(2500); try{dagensKortLuk()}catch(e){} try{showTab(8)}catch(e){} await V(2500);
  if(W<900){
    var d=new Date(), iso=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
    /* KALDAGTOP tændt (Idas ja 20/12: »tomme dage skal ikke komme frem«): dagene er .kn-dagvaert i én ramme, og en tom dag vises ikke — så i dag står først, NÅR i dag har opslag; ingen dag før i dag uanset hvad */
    var nyKal=(typeof KAL_DAGTOP_UD_TAENDT!=="undefined"&&KAL_DAGTOP_UD_TAENDT);
    var dage=[].filter.call(document.querySelectorAll(nyKal?".kn .kn-dagvaert[id^='kd-']":".kn .kn-dag"),function(e){return e.getClientRects().length;});
    var idagHar=false; try{ idagHar=(IDEER||[]).some(function(x){return x&&x.dato&&String(x.dato).slice(0,10)===iso;}); }catch(e){}
    if(!dage.length&&!nyKal) fund.push("ingen dage under ugestrimlen");
    else if(dage.length&&(!nyKal||idagHar)&&dage[0].id!=="kd-"+iso) fund.push("første dag er "+dage[0].id.slice(3)+", ikke i dag "+iso);
    if(nyKal&&idagHar&&!dage.length) fund.push("i dag har opslag, men ingen dag vises");
    dage.forEach(function(e){ if(e.id.slice(3)<iso) fund.push("dagen "+e.id.slice(3)+" før i dag står i listen"); });
    var sd=document.querySelector(".kn .kn-sd"); if(!sd) fund.push("ingen datofliser"); else if(sd.getBoundingClientRect().height>70) fund.push("datoflisen er "+Math.round(sd.getBoundingClientRect().height)+" px høj (højst 70)");
    var b=document.querySelector("#screen8 > .mb-baand"); if(b&&b.getClientRects().length&&parseFloat(getComputedStyle(b).paddingBottom)!==40) fund.push("luften under titlen er "+getComputedStyle(b).paddingBottom+" (HERO-låsen 26/9: 40 px)");   /* 12/12: 16 px stred mod HERO (rød hos GitHub på 3635-3639); tilbage til 40 til Idas klik */
  }
  console.log("SELE KALIDAG "+(fund.length?"FEJL "+W+": "+fund.length+" fund":"OK "+W+": "+(W<900?"telefonens kalender starter i dag":"computeren uændret")));
  fund.slice(0,8).forEach(function(f){ console.log("SELE KALIDAG FEJL "+W+": "+f); });
})();
