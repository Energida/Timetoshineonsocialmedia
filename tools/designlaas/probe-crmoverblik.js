/* Kør kun i selen med fiktive kontakter. Ingen rigtige opslag eller skrivninger. */
setTimeout(async function(){
  const W=innerWidth, ok=(v,t)=>{if(!v)throw Error(t)};
  try{
    ok(typeof crmOvListe==="function","Visningsmenu mangler");
    visDashSide("crm");await new Promise(r=>setTimeout(r,2500));
    const gamle=[{id:"bevar",navn:"Min visning",kolonner:["st","kunde","kom"],regler:[],sort:{k:""}}];
    const foer=JSON.stringify(gamle);
    CRM_VISNINGER={liste:crmOvListe(gamle),gemt:true};
    CUSTOMERS=Array.from({length:132},(_,i)=>({id:"test"+i,kunde:i?"Vestkystens Kunsthåndværk og Boligindretning "+i:"Fjordens butik",kontaktperson:"Louise Hansen",produkt:["YOU GOT THIS","WE GOT THIS","I GOT YOU"][i%3],status:["Aktiv","Passiv","Kontaktet","Lead"][i%4],naeste_aktivitet:"2026-12-22",kommentar:"Spørg til den første lektion"}));
    const data=JSON.stringify(CUSTOMERS);
    BS_KUNDE_SOEG="";crmFaneVaelg("ov-sd");await kunderneTegn(true);
    const side=document.querySelector("#bsKunder"),kol=()=>crmKolSynlige().map(x=>x.k).join(" ");
    ok(kol()==="st kunde produkt naeste kom","Forkert rækkefølge "+kol());
    ok(side.querySelector(".crm2-fane.on")&&side.querySelector(".crm2-flere"),"Faner mangler");
    ok(side.querySelectorAll(".crm2-ra").length>=132,"Mangler rækker");
    const felt=side.querySelector(".crm2-ra .c-naeste");
    ok(felt&&felt.offsetWidth&&felt.offsetHeight,"Dato skjult");
    ok(side.scrollWidth<=side.clientWidth+2,"Vandret overløb");
    crmFaneVaelg("ov-aktiv");await kunderneTegn(true);
    ok(crmVisAktiv().id==="ov-aktiv"&&kol()==="st kunde produkt x_ov_side","Visning nulstillet");
    ok(JSON.stringify(CUSTOMERS)===data&&JSON.stringify(gamle)===foer,"Rækker eller gammel visning ændret");
    const r={produkt:["YOU GOT THIS","Content HUB"],st:"Aktiv"};
    ok(crmOvMatch(r,"ygt")&&crmOvMatch(r,"hub")&&crmOvMatch(r,"sd"),"Flere produkter");
    crmFaneVaelg("ov-sd");
    ok(crmOvPrSkift("YOU GOT THIS, Content HUB","YOU GOT THIS")==="Content HUB","Andet produkt blev fjernet");
    ok(crmOvPrSkift("YOU GOT THIS, Content HUB","Klient")==="YOU GOT THIS, Content HUB, Klient","Mangler produkt efter tilføjelse");
    console.log("SELE CRMOVERBLIK OK "+W);
  }catch(e){console.log("SELE CRMOVERBLIK FEJL "+W+" "+e.message)}
},3200);
