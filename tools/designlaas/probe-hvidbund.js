/* SPÆRRE · LÅSEN 11/12 (Ida: »den baggrundsfarve der er på contentkalenderen nu er den der bliver låst på ALLE sider … inkl tydelige skygger«):
   1) sidebaggrunden er #FFFFFF på Forsiden og hver side i menuen (målt i sidens margen, første ikke-gennemsigtige flade),
   2) hver hvid flise (≥120×40, rundet hjørne eller kant) direkte på hvid baggrund har en skygge — aldrig kun kant.
   Faldt på 3619 (Forsiden #FAF9F5). */
(async function(){
  var V=function(ms){return new Promise(function(r){setTimeout(r,ms)})}; var fund=[], maalt=0, fliser=0, W=innerWidth;
  function bg(e){ while(e&&e.nodeType===1){ var b=getComputedStyle(e).backgroundColor; if(b&&b!=="rgba(0, 0, 0, 0)"&&b!=="transparent") return b; e=e.parentElement; } return getComputedStyle(document.documentElement).backgroundColor||"rgb(255, 255, 255)"; }
  function forældreBg(e){ return bg(e.parentElement); }
  function side(navn){
    var s=document.querySelector(".screen.active"); if(!s) return;
    maalt++; var b=bg(s); if(b!=="rgb(255, 255, 255)") fund.push(navn+": sidebaggrunden er "+b+", ikke #FFFFFF");   /* sidens egen flade: første ikke-gennemsigtige fra .screen og op (html medregnet) */
    var hb=getComputedStyle(document.documentElement).backgroundColor; if(hb!=="rgba(0, 0, 0, 0)"&&hb!=="rgb(255, 255, 255)") fund.push(navn+": html-baggrunden er "+hb);
    var alle=s.querySelectorAll("*"), n=0;
    for(var i=0;i<alle.length&&n<400;i++){ var el=alle[i], cs=getComputedStyle(el); if(cs.backgroundColor!=="rgb(255, 255, 255)") continue;
      var rr=el.getBoundingClientRect(); if(rr.width<40||rr.height<40||cs.visibility==="hidden"||cs.display==="none"||rr.bottom<0||rr.top>innerHeight*3) continue;
      var rund=parseFloat(cs.borderTopLeftRadius)>=6, kant=parseFloat(cs.borderTopWidth)>0; if(!rund&&!kant) continue; if(rr.width<40) continue;
      if(/^(INPUT|SELECT|TEXTAREA|LABEL)$/.test(el.tagName)) continue;   /* felter: låsen 5/12 »hvide med grå kant« */
      if((/^(BUTTON|A)$/.test(el.tagName)||el.getAttribute("role")==="button"||el.hasAttribute("onclick"))&&(rr.height<56||parseFloat(cs.borderTopLeftRadius)>=rr.height/2-1)) continue;   /* SKÆRPET 12/12 (Ida: »der er ingen skygger nogen steder når der er hvide fliser på hvid baggrund!!!«): en knap, der ER en flise (≥56 px høj og ikke helt rund chip) — datofliserne og opslagsrækkerne — måles nu; før blev alle knapper sprunget over */   /* knapper, rullemenuer og felter er ikke fliser (felter: låsen 5/12 »hvide med grå kant«) */
      if(rr.width>=W*0.95) continue;   /* sidens eget ark (fx .hf-ark på telefonen) er siden, ikke en flise */
      if(forældreBg(el)!=="rgb(255, 255, 255)") continue; n++; fliser++;
      if(cs.boxShadow!=="none"&&cs.boxShadow&&!/inset/.test(cs.boxShadow)||/inset/.test(cs.boxShadow)){ var blur=Math.max.apply(null,(cs.boxShadow.replace(/inset[^,]*(,|$)/g,"").match(/(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g)||["0px 0px 0px"]).map(function(x){return parseFloat(x.split(" ")[2]);})); if(blur<20) fund.push(navn+": hvid flise med den LETTE skygge på hvid (største sløring "+blur+" px; den dybe har 56 px) ("+(el.id?"#"+el.id:"."+String(el.className).split(" ")[0])+") — DEN STØRSTE REGEL 12/12: »meget tydelige skygger altid«"); }   /* SKÆRPET 12/12 (Le Chef/Ida): den lette (.06/.08, 12 px) er væltet; mindst 20 px sløring = den dybe skygge */
      if(cs.boxShadow==="none"||!cs.boxShadow) fund.push(navn+": hvid flise uden skygge på hvid ("+(el.id?"#"+el.id:"."+String(el.className).split(" ")[0])+", "+Math.round(rr.width)+"×"+Math.round(rr.height)+")");
      if(!(parseFloat(cs.borderTopWidth)>=1&&cs.borderTopStyle!=="none")&&!/inset/.test(cs.boxShadow)) fund.push(navn+": hvid flise uden grå ramme ("+(el.id?"#"+el.id:"."+String(el.className).split(" ")[0])+") — Ida 11/12: »Mangler der ikke rammer om alt?«");
    }
  }
  await V(2500); try{dagensKortLuk()}catch(e){} try{turLuk()}catch(e){} await V(400);
  [].forEach.call(document.querySelectorAll("#dagensKort, .dk-toner, #turOverlay, [id$='Overlay'], .popup-bg, .modal-bg"),function(o){ o.style.setProperty("display","none","important"); });   /* velkomstkort og rundvisning lukkes: siden måles, ikke laget ovenpå */
  var s3=document.getElementById("screen3"); if(!s3||!s3.classList.contains("active")) fund.push("Forsiden (#screen3) er ikke den aktive side efter login");
  side("Forsiden");
  /* SKÆRPET 12/12: også Content kalenderen (siden, låsen 11/12 tager mål efter) */
  try{ showTab(8); }catch(e){} await V(2500); side("Content kalenderen"); try{ showTab(3); }catch(e){} await V(600);
  /* FORSIDEN UDEN TILFØJ-KNAPPER (Ida 11/12: »fjern de tilføj knapper!! det er jo det man skal gøre via den røde plus i bunden!!«): ingen synlig knap på Forsiden, der begynder med »Tilføj«; den røde plus er vejen */
  [].forEach.call(document.querySelectorAll("#screen3 button, #screen3 [role=button]"),function(k){ var t=(k.textContent||"").trim(); if(/^Tilføj/.test(t)&&k.getClientRects().length&&getComputedStyle(k).visibility!=="hidden") fund.push("Forsiden har knappen »"+t.slice(0,30)+"« — tilføj sker via den røde plus"); });
  console.log("SELE HVIDBUND "+(fund.length?"FEJL "+W+": "+fund.length+" fund":"OK "+W+": "+maalt+" sider og "+fliser+" hvide fliser målt"));
  fund.slice(0,12).forEach(function(f){ console.log("SELE HVIDBUND FEJL "+W+": "+f); });
})();
