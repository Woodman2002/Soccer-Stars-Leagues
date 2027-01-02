// ui/club-start.js
const modUiClubStart=(()=>{
const {cash,esc,btn}=modUiShared;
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
// The bank totals receipts and obligations through payroll. Its date is
// the end of that interval, not necessarily the first invoice. A later
// receipt cannot make cash available for a bill that falls due first.
function pressure(w,t,q,brief=modUiAccounts.available49(w,t,q),withNotice=false){
 const x=q.liquidity44,first=brief.first[0],parts=[];
 if(first&&!(withNotice&&brief.title==='Loonachterstand'))
  parts.push(brief.title+' · '+brief.dayLabel+' · '+cash(brief.sum)+'.');
 if(q.arrears){
  if(!withNotice&&brief.title!=='Loonachterstand')parts.push('Achterstallig loon · '+cash(q.arrears)+'.');
  parts.push('Controleer de betaalregeling.');
 }else if(brief.warning)parts.push(brief.status+'.');
 const period=modUiLicensing.payWindow49(w,x);
 if(x?.today44<0)parts.push('Voor vandaag ontbreekt '+cash(-x.today44)+'.');
 if(x?.shortage){
  // If the notice shows arrears instead, retain the forward-looking risk here.
  if(!withNotice||q.arrears)parts.push(modUiLicensing.shortage46(w,x)+'.');
 }else if(period&&brief.shortNow&&!q.arrears&&first.day<x.day){
  parts.push('De bank telt '+period+' ook nog te ontvangen geld mee.');
 }else if(period&&first&&!brief.warning&&!q.arrears&&!q.uncovered&&!(x.today44<0)){
  parts.push(first.day===x.day?'Het bedrag lijkt gedekt.':'Het totaal '+period+' lijkt gedekt.');
 }
 if(q.uncovered>0&&!x?.shortage)parts.push('Nu ongedekt · '+cash(q.uncovered)+'.');
 if(q.level>=2&&!withNotice)parts.push('Controleer de maatregel bij Toezicht.');
 return parts.join(' ')||(withNotice?'':'Controleer onder Financiën wanneer de volgende rekening komt.');
}
function money(w,t,b,q,plan){
 if(!b||t.insolvent22)return '';
 const rows=balanceRows(t,b);
 const brief=modUiAccounts.available49(w,t,q,plan);
 const urgent=brief.warning||q.arrears||q.liquidity44?.shortage||q.uncovered||q.liquidity44?.today44<0;
 const prudent=q.deficit>0&&Math.abs(q.forecast-b.closing)>.0009?
  '<p>De bond rekent voorzichtiger en houdt rekening met een tekort van '+cash(q.deficit)+'. Onzekere verkoopopbrengsten en loonbesparingen tellen daar minder mee.</p>':'';
 const next=plan?.rows.find(r=>r.year===w.year+1);
 // The expected matchday margin never increases the spending limit.
 // Keep the baseline visible even when the upside would cover a deficit.
 const gates=w.finished?0:modWorldFinance.gatePlan41(w,t,true);
 const high=modWorldFinance.round9(b.closing+gates);
 const risk=urgent||q.deficit||b.closing<0;
 const line=(label,n,extra='')=>'<div class="forecastLine49 '+extra+'"><span>'+label+'</span>'+
  '<b'+(n<0?' class="loss44"':'')+'>'+cash(n)+'</b></div>';
 const title=urgent?'Controleer de betaaldag':b.closing<0&&high>=0?'Kaartverkoop kan het tekort dekken':
  b.closing<0?'Verwacht tekort':'De bond verwacht een tekort';
 const alert=risk?'<div class="cashAlert49"><strong>'+title+'</strong>'+
  (urgent||brief.first.length?'<p>'+esc(pressure(w,t,q,brief))+'</p>':'')+prudent+
  '<div class="briefActions">'+btn('go15:Geld:Toezicht','Betaaldagen')+
   (modWorldFinance.human9(w,t)?'':btn('go15:Bestuur:Overleg','Naar bestuur'))+'</div></div>':'';
 const reserve=Number.isFinite(plan?.free)?
  line('Na reserveringen',plan.free)+line('Voor termijnen',plan.reserved)+
  line('Voor achterstallig loon en vergoedingen',(t.playerDue11||0)+(t.salaryDue22||0)):'';
 const note=gates?'<p>Met de verwachte opbrengst van de thuisduels komt er '+cash(gates)+
  ' bij. Dat is de kaartverkoop, horeca en winkel na wedstrijdkosten. Al betaald kaartgeld telt één keer mee.</p>':'';
 return '<aside class="clubBrief moneyBrief">'+alert+
  '<div class="forecastLead49"><span>Clubkas nu</span><strong>'+cash(t.cash)+'</strong></div>'+
  '<h3>Verwacht aan het einde van het seizoen</h3>'+
  line('Zonder toekomstige kaartverkoop',b.closing,'base49')+
  (gates?line('Met verwachte kaartverkoop',high,'gateScenario46'):'')+
  '<details><summary>Van kas naar eindstand</summary><dl>'+rows.filter(([,v],i)=>!i||Math.abs(v)>=.0005).map(([label,n])=>
   '<div><dt>'+label+'</dt><dd>'+cash(n)+'</dd></div>').join('')+'<div><dt>Verwacht eindsaldo</dt><dd>'+cash(b.closing)+'</dd></div></dl>'+
  line('Verandering sinds vandaag',modWorldFinance.round9(b.closing-t.cash))+note+
  (reserve?'<h4>Gereserveerd in de huidige kas</h4>'+reserve:'')+
  '<p>Voor het volgende seizoen tellen alleen getekende afspraken mee. Een optie telt pas mee als de club die gebruikt.</p></details>'+
  '<h3>Spelersloon</h3><div class="moneySnapshot">'+line('Nog te betalen dit seizoen',b.remaining11)+
  (next?line('Al toegezegd voor seizoen '+next.year,next.payroll):line('Dit hele seizoen',b.payroll))+
  '</div></aside>';
}

function challengeData(w,t){
 const b=modWorldFinance.budgetForecast(w,t),q=modWorldLicence.report11(w,t);
 const group=Object.values(w.teams).filter(x=>x.country===t.country&&x.division===t.division);
 const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const bench=Math.max(0,fit-5),cover=Math.max(0,bench-modCoreMatch.maxSubs);
 const strength=quality(t),place=1+group.filter(x=>quality(x)>strength).length;
 const goal=modWorldBoard.currentGoal45(w,t);
 const ambitious=goal?.type==='rank'?place>goal.target:goal?.type==='up'?place>(t.division===4?1:2):
  goal?.type==='stay'?place>group.length-2:goal?.type==='europe'?place>3:goal?.type==='points'?goal.target>3*(group.length-1):false;
 const brief=modUiAccounts.available49(w,t,q);
 const finances=!!(brief.warning||q.arrears||q.uncovered||q.liquidity44?.shortage||q.liquidity44?.today44<0||b.closing<0||q.deficit>0);
 const warnings=[finances?'Kas bewaken':'',fit<=5+modCoreMatch.maxSubs?'Smalle selectie':'',ambitious?'Hoge sportieve lat':''].filter(Boolean);
 return {b,q,brief,place,strength,size:group.length,fit,bench,cover,goal,ambitious,finances,warnings};
}
function challenge(w,t){
 const {b,q,brief,place,strength,size,fit,bench,cover,goal,warnings}=challengeData(w,t);
 const item=(k,v)=>'<div class="forecastLine49"><span>'+k+'</span><b>'+v+'</b></div>';
 const advice=warnings.length?'<p class="startRisk49">'+warnings.join(' · ')+'</p>':'';
 const depth=fit<5?'Je hebt vijf inzetbare spelers nodig om te kunnen spelen.':
  !bench?'Je hebt precies vijf spelers. Bij één uitvaller kom je een basisspeler tekort.':
  bench===1?'Je hebt één wissel. Bij één uitvaller houd je alleen de basisvijf over.':
  !cover?'Bij één uitvaller houd je nog één wissel over.':
  'Ook met '+(cover===1?'één uitvaller':cover+' uitvallers')+' kun je nog twee keer wisselen.';
 return '<section class="clubBrief challengeBrief"><small>Bestuur van '+esc(t.name)+'</small>'+
  '<h3>'+esc(goal?.label||'Nog geen opdracht')+'</h3>'+advice+
  item('In kas',cash(t.cash))+item('Inzetbaar',fit+' van '+t.roster.length)+
  item('Reservebank',bench+(bench===1?' speler':' spelers'))+
  '<p class="benchNote49">'+depth+'</p>'+
  '<details><summary>Hoe staat de club ervoor?</summary>'+
  '<p>Je kiest vijf basisspelers. De overige inzetbare spelers zitten op de bank. Je mag per duel maximaal twee keer wisselen.</p>'+
  (t.roster.length>=5?item('Gemiddelde van je beste vijf',strength.toFixed(1).replace('.',','))+item('Rang op sterkte',place+'e van '+size):'')+
  item('Verwacht eindsaldo zonder kaartverkoop',cash(b.closing))+
  '<p>'+esc(pressure(w,t,q,brief))+'</p><p>Uit de clubkas betaal je ook lonen en vaste lasten. Houd daar rekening mee als je spelers wilt aantrekken.</p>'+
  '<p>De rang vergelijkt de vijf hoogste spelersratings per club in jouw groep. De opstelling kan anders zijn. De eindstand en competitieregels bepalen wie promoveert, degradeert of Europa in gaat.</p>'+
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
 terms:'Er kwam geen haalbare verlenging.',notNeeded:'Zijn vorige club verlengde zijn contract niet.',
 noDeal:'Zijn contract liep af zonder nieuw akkoord.',refusedRole:'Zijn contract liep af zonder nieuw akkoord.',
 request49:'Hij vroeg om een transfer en wilde niet verlengen.',
 talks49:'De club onderzocht een verlenging. Er kwam geen akkoord.',
 clubChoice49:'De club besloot geen nieuw contract aan te bieden.',
 mutual:'Speler en club hebben het contract in onderling overleg beëindigd.',
 releasedUser:'De overeenkomst liep af.',funds:'De club kon de verlenging niet betalen.',
 payPolicy:'Zijn vorige club vond een hoger loon te riskant.',insolvent:'Zijn werkgever ging failliet.',
 preSigned42:'Zijn contract eindigde na een voorcontract.'
};
// A later prize, international cap or other event can follow an expired
// contract. Only the matching employer and year can explain this spell.
function ending49(p){
 const job=p.prior20;
 return job?.club&&job.year>0?p.life20?.events?.findLast(e=>e[0]===job.year&&e[3]===job.club&&
  ['Contract afgelopen','Einde contract'].includes(e[2])):null;
}
function freeReason(p,ending=ending49(p)){
 const prior=p.prior20;
 if(prior?.year===0&&prior.exit42==='refusedRole')return 'Hij wilde onder die omstandigheden niet verder.';
 if(Object.hasOwn(reasons,prior?.exit42))return reasons[prior.exit42];
 if(ending&&typeof ending[6]==='string'&&Object.hasOwn(reasons,ending[6]))return reasons[ending[6]];
 if(ending)return 'Zijn contract liep af. Verdere reden onbekend.';
 if(prior)return 'Reden onbekend.';
 const latest=p.life20?.events?.at(-1)?.[2];
 if(latest==='Jeugdopleiding verlaten'||latest==='Jeugdopleiding onderbroken')return latest+' zonder profcontract.';
 if(['Contract afgelopen','Einde contract'].includes(latest))return 'Zijn contract liep af. Verdere reden onbekend.';
 return 'Reden onbekend.';
}
function freeStatus(p,name,w={}){
 const job=p.prior20,events=p.life20?.events||[];
 const since=(year,day)=>Number.isInteger(day)&&day>=0?
  'Vrij sinds '+dateLabel({year,aug16:year===w.year?w.aug16:year<=w.lastAug16},day)+' (seizoen '+year+')':
  'Vrij sinds seizoen '+year;
 if(!job){
  const last=events.at(-1),first=p.school29&&!p.school29[4];
  const left=first&&last?.[0]>0&&['Jeugdopleiding verlaten','Jeugdopleiding onderbroken'].includes(last[2]);
  return {when:left?since(last[0],last[1]):'',first,reason:freeReason(p)};
 }
 const ending=ending49(p),exit=job.exit42;
 const event=exit==='insolvent'?'Faillissement':exit==='mutual'?'Contract ontbonden':null;
 const day=exit==='mutual'&&Number.isInteger(job.day)?job.day:event?
  events.findLast(e=>e[0]===job.year&&e[3]===job.club&&e[2]===event)?.[1]:ending?.[1];
 const calendar=job.year===w.year?w:w.history?.find(h=>h.year===job.year);
 const atEnd=Number.isInteger(day)?!event&&day===end16(calendar||{}):
  ['perspective','terms','notNeeded','noDeal','refusedRole','releasedUser','funds','payPolicy','wait','replacement','surplus','request49','talks49','clubChoice49'].includes(exit);
 const when=job.year===0?'Vrij bij de start · geschatte voorgeschiedenis':
  !(job.year>0)?'Eerdere werkgever':atEnd?'Vrij sinds het einde van seizoen '+job.year:since(job.year,day);
 return {when,club:job.club?name(job.club):'',wage:job.year===0&&job.wage>0?cash(job.wage):'',reason:freeReason(p,ending)};
}
function background(p,name,w){
 const {when,first,club,wage,reason}=freeStatus(p,name,w);
 return (when?when+(club?' · laatste club '+club:'')+(wage?' · destijds '+wage+' per week':'')+'. ':'')+
  (first?'Hij zoekt zijn eerste profcontract. ':'')+reason;
}
function freeCard(p,name,w){
 const {when,first,club,wage,reason}=freeStatus(p,name,w);
 const label=first?'Eerste profcontract':club?'Vertrek bij '+club:'Clubverleden';
 const youth=first&&p.school29?.[0]?name(p.school29[0]):'';
 return '<details class="freeCard49"><summary>'+esc(label)+'</summary>'+
  (when?'<small>'+esc(when)+'</small>':'')+
  (wage?'<small>Loon destijds '+esc(wage)+' per week</small>':'')+
  (youth?'<small>Opgeleid bij '+esc(youth)+'</small>':'')+'<p>'+esc(reason)+'</p></details>';
}
return {loanReplies,challengeData,challenge,money,pressure,balanceRows,freeReason,background,freeCard};
})();
