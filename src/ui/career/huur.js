function message27(t,p){
 const a=p.loan?.pact27;if(!a)return (p.loan?.outside42?'Buitenlandse huur':'Oud contract')+' · geen opzegrecht';
 const q=modWorldLoans.progress27(w,t,p);
 return (a.warning!=null&&a.answered!==a.warning&&p.loan.owner!==w.club?'Bericht · ':'')+
 (q.share==null?'Nog geen meetmoment':Math.round(q.share*100)+'% gespeeld')+
 (a.goal?' · '+a.goal+'% beloofd':' · geen speelbelofte');
}
function loansPanel27(team){
 if(!team)return '';
 const rows=team.roster.filter(p=>p.loan).map(p=>[p,team,'Gehuurd van '+name(p.loan.owner)]).concat(
  modWorldLoans.onLoan22(w,team).map(p=>[p,list20().concat(modWorldAbroad.schools42(w)).find(t=>t.roster.includes(p)),'Verhuurd']));
 if(!rows.length)return '';
 return '<h3>Huurafspraken</h3>'+rows.map(([p,t,h])=>line15(esc(p.name),p.loan.outside42?'Contract ›':'Contact ›',esc(h+(team===t?'':' aan '+t.name))+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):'')+' · '+message27(t,p),'contract27:'+p.id+':'+team.id)).join('');
}
function history27(team){
 const rows=[];
 for(const a of list20())for(const id of Object.keys(a.loanLinks27||{})){
  const b=w.teams[id];if(!b||a!==team&&b!==team)continue;
  const m=modWorldLoans.memory27(w,a,b);
  rows.push({year:m.year,html:line15(esc((a===team?b:a).name),m.trust>.08?'Positief':m.trust<-.08?'Negatief':'Gemengd',
   (a===team?'Verhuurd aan':'Gehuurd van')+' · '+m.n+' '+(m.n===1?'ervaring':'ervaringen')+' · laatst in S'+m.year)});
 }
 return rows.length?'<details><summary>Ervaringen met andere clubs</summary>'+quiet('De verhuurder beoordeelt de begeleiding. Speeltijd, ontwikkeling en nagekomen afspraken wegen mee. Oudere ervaringen wegen steeds minder zwaar.')+
 rows.sort((a,b)=>b.year-a.year).map(x=>x.html).join('')+'</details>':'';
}
function find27(id,my){
 if(!modWorldLoans.controlled27(w,my))return;
 const t=list20().concat(modWorldAbroad.schools42(w)).find(c=>c.roster.some(x=>x.id===id&&x.loan));
 const p=t?.roster.find(x=>x.id===id),parent=w.teams[p?.loan?.owner]||(p?.loan?.outside42&&modWorldAbroad.employer42(w,p.loan.owner));
 if(!parent||![parent.id,t.id].includes(my))return;
 return {p,t,parent,side:my===t.id?2:1};
}
function confirmLoan42(w,owner,id){
 const t=w.teams[w.club],p=w.teams[owner]?.roster.find(x=>x.id===id);
 if(w.owner21?.active!==t.id||!p)return true;
 const terms=modWorldLoans.loanTerms(w,owner,id,+$('#loanshare').value,$('#buyoption').value!=='no',modUiTransferTerms.read27());
 return !terms||modUiAccounts.confirm42(w,t,p,modWorldLoans.budget42(terms));
}
function contract27(item,confirm=false,mutual=false){
 const {t,parent,p,side}=item,l=p.loan,a=l.pact27,q=modWorldLoans.progress27(w,t,p),my=side===1?parent:t,other=side===1?t:parent;
 const key=':'+p.id+':'+my.id;
 const action=(act,label,css='')=>btn(act+key,label,css);
 const recall=side===1,word=mutual?'Samen beëindigen':recall?'Terughalen':'Terugsturen';
 if(l.outside42){
  modal('Huurcontract','<section class="story26"><h3>'+esc(p.name)+'</h3>'+
   line15(recall?'Verhuurd aan':'Gehuurd van',esc(other.name),'Terugkeer na de laatste wedstrijd van dit seizoen')+
   line15('Huursom',cash(l.fee),'Geen koopoptie of tussentijds opzegrecht')+
   line15('Eigen loonaandeel',cash(wage(p)*(recall?1-l.share:l.share))+'/week',Math.round(100*(recall?1-l.share:l.share))+'% van het contractloon')+
   btn('story20:'+p.id,'Loopbaan en clubs','a21-film')+'</section>');
  return;
 }
 const offer=modWorldLoans.invitation44(w,t,p,side);
 const canRefund=!offer||modWorldLoans.refundRoom44(w,p,offer.by);
 const agreement=offer?canRefund:modWorldLoans.mutual42(w,t,p,side);
 const barred=modWorldLoans.eligible27(w,t,p,side);
 const title=esc(p.name),partner=esc(other.name);
 const {refund,penalty,net}=modWorldLoans.settlement42(w,l,mutual&&offer?offer.by:side,mutual);
 const purchase=l.purchase42;
 const share=Math.round((l.share??1)*100);
 if(confirm&&(mutual?agreement:!barred)){
  const remaining=t.roster.filter(x=>x!==p&&modWorldEmergency.playable(w,t,x)).length;
  modal(word+' bevestigen','<section class="story26"><h3>'+title+'</h3>'+
   quiet('Na bevestiging gaat hij meteen terug naar '+esc(parent.name)+'. De huur eindigt definitief.'+(l.option!=null?' De koopoptie vervalt.':''))+
   line15('Terugbetaling aan '+esc(t.name),cash(refund))+
   line15('Vergoeding door opzegger',cash(penalty))+
   line15('Kas '+esc(parent.name)+' na beëindiging',cash(parent.cash-net))+
   line15('Kas '+esc(t.name)+' na beëindiging',cash(t.cash+net))+
   line15('Nieuw weekloon voor jouw rekening',cash(recall?wage(p):0))+
   (remaining<5?'<p class="warning17">'+esc(t.name)+' houdt maar '+quantity(remaining,'inzetbare speler')+' over. Dat kan leiden tot reglementair verlies.</p>':'')+
   (w.training?.id===p.id||t.course12?.id===p.id?quiet('De individuele training bij de huurclub stopt.'):'')+
   '<div class="actions">'+action('contract27','Terug')+action(mutual?offer?'accept44':'agree27':'finish27',word+' bevestigen','primary')+'</div></section>');return;
 }
 const trust=modWorldLoans.memory27(w,parent,t);
 let html='<section class="story26"><h3>'+title+' · '+partner+'</h3>'+
  (l.end42?modUiTransferTerms.shortLoan42(w,p,recall):'')+
  stats15(['Gespeeld',modCoreMatchStats.minuteText21(q.minutes)+'′'],['Inzetbaar',modCoreMatchStats.minuteText21(q.available)+'′'],['Aandeel',q.share==null?'–':Math.round(q.share*100)+'%'])+
  line15('Speelbelofte',a?.goal?a.goal+'%':'Geen','Officiële clubduels sinds de start van de huur')+
  line15('Opzegrecht',esc(modWorldLoans.labels27[a?.rights||0]),'Tussen wedstrijden, ook buiten de transferperiode')+
  line15('Huursom',cash(l.fee),share+'% van het weekloon voor '+esc(t.name))+
  (l.option!=null?line15(l.must28?'Koopverplichting':purchase?'Voorwaardelijke koop':'Koopoptie',cash(l.option),
   purchase?modWorldLoans.triggers42[purchase.trigger]+(purchase.games?' · '+purchase.games+' duels':''):'Vanaf '+dateLabel(w,modWorldLoans.optionDay14(w))):'')+
  (purchase?line15('Vooruit of in depot',cash(purchase.advance+purchase.deposit),'Bij overname '+cash(modWorldLoans.due42(l)-purchase.later)+' · dag 1 daarna '+cash(purchase.later)):
   line15('Teruggave huursom',modWorldLoans.returns42[a?.refund42||'legacy'],'Opzegvergoeding '+cash(a?.penalty42||0)))+
  (trust.n?line15('Eerdere ervaring',trust.trust>.08?'Positief':trust.trust<-.08?'Negatief':'Gemengd',esc(parent.name)+' over '+esc(t.name)):'');
 if(a?.pledge)html+=line15('Extra toezegging',a.pledge[2]+'%',q.follow==null?'Nog geen inzetbare minuten sinds het gesprek':Math.round(q.follow*100)+'% gespeeld sinds het gesprek');
 if(a){
  html+='<h3>Contact met '+partner+'</h3>';
  for(const [day,from,text] of a.log||[])html+='<div class="deal26"><small>'+dateLabel(w,day)+' · '+esc(from===side?'Jij':other.name)+'</small><div>'+esc(text)+'</div></div>';
  if(!w.finished){
   const open=a[recall?'fromParent':'fromClub']!==q.available||!recall&&a.warning!=null&&a.warning!==a.answered;
   if(open){
    const pledge=Math.min(100,Math.max(a.goal,Math.round(100*((q.share??0)+.5*(1-(q.share??0))))));
    html+='<div class="actions chat27">'+(recall?action('plan27','Vraag naar zijn rol')+
     (q.available&&q.share<1?action('request27','Vraag om meer speeltijd'):''):
     action('explain27','Licht belasting en concurrentie toe')+
     (!a.pledge&&q.share!==1?action('commit27','Zeg vanaf nu '+pledge+'% speeltijd toe'):'')+
     action('honest27','Geef aan dat anderen voorrang hebben'))+'</div>';
   }else html+=quiet('Na nieuwe inzetbare wedstrijdminuten kun je het gesprek vervolgen.');
  }
 }else html+=quiet('Dit contract is in een eerdere testbouw gesloten. De oorspronkelijke voorwaarden blijven geldig.');
 if(!barred)html+='<div class="actions">'+action('end27',word+'…')+'</div>';
 else if(a&&!w.finished)html+=quiet(barred);
 if(offer)html+=line15('Voorstel van '+partner,'Samen beëindigen','Reageer uiterlijk '+dateLabel(w,offer.until)+'. Zonder instemming blijft de afspraak gelden.')+
  (canRefund?'':quiet('De verhuurder kan de terugbetaling nu niet voldoen naast opeisbare verplichtingen. De huur blijft doorlopen. Probeer het vóór het verstrijken van de termijn opnieuw.'))+
  '<div class="actions">'+(canRefund?action('mutual27','Verrekening bekijken…','primary'):'')+action('decline44','Voorstel afwijzen')+'</div>';
 else if(agreement)html+='<div class="actions">'+action('mutual27','Samen beëindigen…')+'</div>';
 modal('Huurcontract',html+btn('story20:'+p.id,'Loopbaan en clubs','a21-film')+'</section>');
}
async function contact27(k,id,my){
 const item=find27(id,my);
 if(!item){toast('Deze huur is niet meer beschikbaar.');return true}
 const {p,t,side}=item;
 if(k==='contract27'||k==='end27'||k==='mutual27'){contract27(item,k!=='contract27',k==='mutual27');return true}
 if($('#sheet').dataset.lock27==='yes')return true;
 const sheet=$('#sheet');sheet.dataset.lock27='yes';
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!find27(id,my)||busy)return true;
  if(k==='finish27'||k==='agree27'||k==='accept44'||k==='decline44'){
   const result=k==='accept44'||k==='decline44'?modWorldLoans.answer44(w,t,p,side,k==='accept44'):modWorldLoans.end27(w,t,p,side,false,k==='agree27');
   if(!result){toast('Het contract staat dit niet toe.');return true}
   note(w,result);await saveWorld(w);sheet.close();render();toast(result);return true;
  }
  if(!modWorldLoans.talk27(w,t,p,side,k.slice(0,-2))){toast('Nu is er geen nieuwe reactie mogelijk.');return true}
  await saveWorld(w);render();contract27(item);
  const messages=sheet.querySelectorAll('.deal26');
  messages[messages.length-1]?.scrollIntoView({block:'center',behavior:'instant'});
 }finally{delete sheet.dataset.lock27}
 return true;
}

