// ui/club-start.js
const modUiClubStart=(()=>{
const {cash,esc,estimateCash,btn}=modUiShared;
const {dateLabel}=modWorldCareer;
const {quality}=modCorePlayers;

// All totals use the same end-of-season estimate as the accounts. Supervision
// can use a more conservative number, independently of the next payday.
function balanceRows(t,b){
 return [
  ['Clubkas nu',t.cash],
  ['Vaste inkomsten en prijzengeld',b.income-b.fixed11+b.merit],
  ['Spelerslonen',-b.remaining11],
  ['Sponsor na kosten trainer en staf',b.commercial],
  ['Clubkosten en onderhoud',-b.operations-b.maintenance-b.licence],
  ['Overdrachten en termijnen',b.instalments+b.proceeds-b.purchases],
  ['Premies en terugbetaling kaarten',-b.bonuses45-b.refund45],
  ['Aflossing en rente',b.financing-b.interest]
 ];
}
function pressure(w,t,q){
 const next=q.liquidity44;
 if(q.arrears)return 'Er is al '+cash(q.arrears)+' achterstallig loon. Controleer het toezicht en de betaalregeling.';
 if(next?.shortage>0)return 'Op '+dateLabel(w,next.day)+' dreigt '+cash(next.shortage)+' te ontbreken bij de betaling.';
 if(q.uncovered>0)return 'Voor '+cash(q.uncovered)+' is nu geen dekking. Controleer welke rekeningen eerst komen.';
 if(q.level>=2)return 'De bond houdt extra toezicht. Controleer welke maatregel geldt.';
 if(next?.day>=w.day)return 'De betaling op '+dateLabel(w,next.day)+' lijkt gedekt. De raming voor het seizoenseinde kan nog veranderen.';
 return 'Dit is een raming. Gevaar ontstaat als de club een rekening of loon op de betaaldag niet kan voldoen.';
}
function money(w,t,b,q){
 if(!b||t.insolvent22)return '';
 const rows=balanceRows(t,b);
 const urgent=q.arrears||q.liquidity44?.shortage||q.uncovered;
 const title=urgent?'Controleer de betaaldag':b.closing<0||q.deficit?'Hoe ontstaat het tekort?':'Hoe lees ik deze raming?';
 const prudent=q.deficit>0&&Math.abs(q.forecast-b.closing)>.0009?
  '<p>De bond rekent voorzichtiger en houdt rekening met een tekort van '+cash(q.deficit)+'. Onzekere verkoopopbrengsten en loonbesparingen tellen daar minder mee.</p>':'';
 const debit=rows.slice(1).sort((a,b)=>a[1]-b[1])[0];
 const amount=(title,n)=>'<div>'+title+'<b>'+modUiShared.shortEstimate(n)+'</b></div>';
 const detail='<div class="moneySnapshot">'+amount('Inkomsten en premies',rows[1][1])+amount('Nog te betalen loon',b.remaining11)+'</div>';
 const cause=debit[1]<0?'<p>Grootste kostenpost · '+debit[0].toLowerCase()+'. Toekomstige kaartverkoop kan nog helpen.</p>':'';
 return '<aside class="clubBrief moneyBrief"><h3>'+title+'</h3><p>'+esc(pressure(w,t,q))+'</p>'+detail+cause+prudent+
  '<details><summary>Van kas naar eindstand</summary><dl>'+rows.filter(([,v],i)=>!i||Math.abs(v)>=.0005).map(([label,n])=>
   '<div><dt>'+label+'</dt><dd>'+cash(n)+'</dd></div>').join('')+'<div><dt>Verwacht eindsaldo</dt><dd>'+cash(b.closing)+'</dd></div></dl>'+
  '<p>Vergelijk eerst de betaaldata. Een lening kost rente en moet terug. Een verkoop of lager nieuw loon kan de kosten blijvend helpen dekken.</p></details>'+
  (q.deficit||urgent||b.closing<0?'<div class="briefActions">'+btn('go15:Geld:Toezicht','Betaaldagen')+
   (modWorldFinance.human9(w,t)?btn('go15:Geld:Prognose','Begroting'):btn('go15:Bestuur:Overleg','Naar bestuur'))+'</div>':'')+'</aside>';
}

function challengeData(w,t){
 const b=modWorldFinance.budgetForecast(w,t),q=modWorldLicence.report11(w,t);
 const group=Object.values(w.teams).filter(x=>x.country===t.country&&x.division===t.division);
 const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const strength=quality(t),place=1+group.filter(x=>quality(x)>strength).length;
 const goal=modWorldBoard.currentGoal45(w,t);
 const ambitious=goal?.type==='rank'?place>goal.target:goal?.type==='up'?place>(t.division===4?1:2):
  goal?.type==='stay'?place>group.length-2:goal?.type==='europe'?place>3:goal?.type==='points'?goal.target>3*(group.length-1):false;
 const finances=!!(q.arrears||q.uncovered||q.liquidity44?.shortage||b.closing<0||q.deficit>0);
 const warnings=[finances?'Kas bewaken':'',fit<=5+modCoreMatch.maxSubs?'Smalle selectie':'',ambitious?'Hoge sportieve lat':''].filter(Boolean);
 return {b,q,place,size:group.length,fit,goal,ambitious,finances,warnings};
}
function challenge(w,t){
 const {b,q,place,size,fit,goal,warnings}=challengeData(w,t);
 const label=warnings.join(' · ')||'Ruimte om op te bouwen';
 return '<section class="clubBrief challengeBrief"><small>Uitdaging bij '+esc(t.name)+'</small><h3>'+label+'</h3>'+
  '<div class="challengeCount">'+[0,1,2].map(i=>'<i'+(i<warnings.length?' class="attention"':'')+'></i>').join('')+'<span>Aandachtspunten · '+warnings.length+' van 3</span></div>'+
  '<p><b>Geld</b> · '+cash(t.cash)+' in kas. Verwacht aan het eind van dit seizoen '+estimateCash(b.closing)+'.</p>'+
  '<p><b>Selectie</b> · '+fit+' inzetbaar'+(fit<5?' · te weinig voor een duel':', dus '+(fit-5)+' beschikbaar naast je vijf')+'.</p>'+
  '<p><b>Bestuur</b> · '+esc(goal?.label||'Nog geen opdracht')+'. Op basis van de beste vijf staat de club '+place+'e van '+size+' in de divisie.</p>'+
  '<details><summary>Waar komt dit advies vandaan?</summary><p>'+esc(pressure(w,t,q))+'</p>'+
   '<p>Een verwacht tekort of ongedekte betaling vraagt extra aandacht. De selectie is smal als je na één uitvaller geen volledige wedstrijdgroep van vijf plus twee wissels meer hebt.</p>'+
   '<p>We vergelijken het doel met de sterkte van de beste vijf. Als richtlijn tellen we voor promotie de eerste twee en voor behoud de plekken boven de laatste twee. Voor Europa nemen we de top drie. Voor de wachtkamer nemen we de eerste plek. Meer dan 1,5 punt per duel telt als een hoge eis. De echte tickets volgen de competitieregels.</p>'+
  '</details></section>';
}

function loanReplies(w,t){
 const rows=[];
 for(const p of [...t.roster,...modWorldLoans.onLoan22(w,t)]){
  if(!p.loan?.pact27?.invite44)continue;
  const side=p.loan.owner===t.id?1:2;
  const tenant=side===1?Object.values(w.teams).find(x=>x.roster.includes(p)):t;
  const offer=tenant&&modWorldLoans.invitation44(w,tenant,p,side);
  if(offer)rows.push({p,offer});
 }
 return rows;
}

const reasons={
 replacement:'Zijn vorige club koos voor een andere speler.',surplus:'Zijn vorige club zag te weinig ruimte voor hem.',
 perspective:'Hij zocht een ander sportief perspectief.',wait:'Hij hield zijn opties open bij een verlengingsvoorstel.',
 terms:'Er kwam geen haalbare verlenging.',notNeeded:'Zijn vorige club gaf voorrang aan andere spelers.',
 noDeal:'Zijn contract liep af zonder nieuw akkoord.',refusedRole:'Hij wilde onder die omstandigheden niet verder.',
 releasedUser:'De overeenkomst liep af.',funds:'De club kon de verlenging niet betalen.',
 payPolicy:'Zijn vorige club vond een hoger loon te riskant.',insolvent:'Zijn werkgever ging failliet.',
 preSigned42:'Zijn contract eindigde na een voorcontract.'
};
function freeReason(p){
 const prior=p.prior20;
 if(Object.hasOwn(reasons,prior?.exit42))return reasons[prior.exit42];
 const latest=p.life20?.events?.at(-1)?.[2];
 if(latest==='Jeugdopleiding verlaten'||latest==='Jeugdopleiding onderbroken')return latest+' zonder profcontract.';
 if(['Contract afgelopen','Einde contract'].includes(latest))return 'Zijn contract liep af. Verdere reden onbekend.';
 return 'Reden onbekend.';
}
function background(p,name){
 const job=p.prior20;
 const former=job?(job.year===0?'Vrij bij de start · geschatte voorgeschiedenis':job.year?'Vrij sinds het einde van seizoen '+job.year:'Eerdere werkgever')+
  (job.club?' · laatste club '+name(job.club):'')+(job.year===0&&job.wage>0?' · destijds '+cash(job.wage)+' per week':'')+'. ':!job&&p.school29&&!p.school29[4]?'Hij zoekt zijn eerste profcontract. ':'';
 return former+freeReason(p);
}
return {loanReplies,challengeData,challenge,money,pressure,balanceRows,freeReason,background};
})();
