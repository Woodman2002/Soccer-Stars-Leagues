const {contractOffer,downloadReport,letter,mailbox,moneyDesk,squadTable}=modUiDesk;
const {position}=modWorldPrices;
const {runJob}=modWorldSimulationJobs;

const {dragLineup}=modUiDrag;
const {freeRange}=modCorePhysics;
const {trial}=modUiTrial;
const {ground}=modUiGround;
let office='Bestuur';
const {leagueView}=modUiRound;
let roundMode='Stand',round=null;
const {notice,disciplinaryList}=modUiLicensing;
const {banned}=modWorldLicence;
const {tournamentView}=modUiContinental;
const {accounts,worldAccounts}=modUiAccounts;
const {budgetForecast}=modWorldFinance;
const {nationalCentre,archiveView,scoreRecord}=modUiTournamentPanels;
const {buildings}=modWorldFacilities;
const {awayOnDuty}=modWorldInternationalDuty;
const {chooseNationals}=modWorldInternational;
const {nationalSquad}=modUiNationalSquad;
const {fixtureStories}=modWorldSeasonRecord;
const {putOnMarket,saleListings}=modWorldListings;
const {marketQuote,quickNeeds,activeFilters,minimaForm,readMinima,matchesMinima,watchedPlayers}=modUiMarketFilters;
// An immediate result and a report reopened from the calendar use the
// same player identities. Never look up a historical player by today's name.
function reportLinks346(){
 const known=new Map();
 const profile=(row,label)=>{
  const id=row.id,g=w.globe20;
  if(!id||!g)return '';
  if(!known.has(id))known.set(id,!!byPlayer20(id).p||g.retired?.some(r=>r[0]===id)||
    Object.values(g.nations||{}).some(n=>n.depth21?.some(p=>p.id===id)));
  if(!known.get(id))return '';
  return label?btn('clubplayer345:'+esc(id),esc(label),'reportName346'):
    btn('story20:'+esc(id),'Loopbaan · '+esc(row.name),'action23');
 };
 return {profile,club:id=>w.teams[id]||w.defunct22?.[id]};
}
function fixtureReport(f,year,season){
 const {profile,club}=reportLinks346();
 const identity=season?id=>modUiTournamentPanels.title33(w,season,id):null;
 modUiFixtureReport.fixtureReport(f,year,identity,profile,club);
}
const {clubDossier}=modUiClubDossier;
const {playerDetails,moveDate42,moveText42,preDue42}=modUiPlayerProfile;
const {zone,europeanPlaces,waitingRoom,coefficients}=modUiCompetitionGuide;
const {fixtureStakes}=modWorldStakes;
const {teamSheet}=modUiTeamSheet;
const {contractControls,loanControls,showCost}=modUiTransferTerms;
const {needsScore,feeEstimate}=modWorldDeals;
const {lineupNames,saveLineup,useLineup}=modWorldLineups;
const {vacancies}=modWorldJobs;
const {boardReport,investAcademy,objectiveProgress}=modWorldBoard;
const {monthGrid}=modUiMonth;
const {icon}=modUiNavigation;
const {availablePlaces,loanTerms,borrow,buyLoan,loanDestinations,lend,outgoingLoans}=modWorldLoans;
const {acceptInterest,counterInterest}=modWorldIncoming;
const {scheduleTraining,trainingFee}=modWorldTraining;
const {playerComparator,opponentReport}=modUiAnalysis;
const {$,esc,btn,crest,flag,byId,modal,toast,options,metric,newSeed}=modUiShared;
const resaleOptions49=(id,percent)=>'<select id="'+id+'">'+options([[0,'Geen percentage'],[10,'10% van de winst'],[20,'20% van de winst']],percent)+'</select>';
const clauseOptions=resaleOptions49('resale',0);
const {ownPending,matchFor,dateLabel,fixtureName,friendlyDateOpen,canPlanFriendly,planFriendly,answerFriendly,commitMatch,recover}=modWorldCareer;
const {standings,ranking,divName,division,slots,euros,table}=modWorldCompetitions;
const {cash}=modUiShared;
const {offer,revisedBid,acceptCounter,renew,renewalTerms,scout,windowOpen,note}=modWorldMarket;
const {W}=modCorePhysics;
const {powerLimit,overall,value,wage,quality,attributes,timeContribution}=modCorePlayers;
const {LEAGUE,nations}=modDataNations;
const {forms,legal,teamForm}=modCoreFormations;
const {saveWorld,read}=modWorldStorage;
const {startLive,dispose}=modUiLive;
let internationalFocus='',rankingPage=0,archiveYear=null,archiveClub='';
const {readDetail,matchesDetail,detailedFilters,followNote}=modUiMarketFilters;
let marketDetail={};
let marketMinima={};
let marketNeed='',marketFee='',marketWage='',marketFilter='all',calendarMode='upcoming',selectedDay=null,marketCountry='',marketText='',marketSort='fit',marketPage=0,transferSection='Markt';
let w,tab='Overzicht',nation,div=0,shortcut=null,compTab='Stand',busy=false;
const getW=()=>modWorldDeals.world42(w);
const isOwnerDesk42=()=>getW()!==w;
let deskOrigin49;
function switchDesk42(open){
 const base=getW(),owner=base.teams[base.owner21?.active];
 if(open&&owner&&!base.unemployed20&&owner.id===base.club)return;
 if(open&&isOwnerDesk42())return;
 deskOrigin49=open?location49():null;
 w=open&&owner?modWorldDeals.office42(base,owner):base;
 // A shortlist, scout filter or comparison opened at the other club
 // must never become knowledge at this club.
 places31.clear();trail=[];compare29=[];scout20={};draft29=null;
 marketFilter='all';marketSort='fit';marketMinima={};marketDetail={};marketText=marketCountry=marketNeed=marketWage=marketFee='';marketPage=0;

}
function ownerLinks42(t){
 const b=t.boss20,delegated=talent29.delegated42(w,t);
 const separate=b?.id!=='me';
 const desk=modWorldDeals.office42(w,t);
 const pending=modWorldIncoming.all28(desk).length+modWorldLoans.requests49(desk).length;
 const school=talent29.list(w,t);
 const drafts=Object.values(w.teams).concat(modWorldAbroad.schools42(w)).flatMap(origin=>talent29.list(w,origin)
  .filter(p=>talent29.invitations44(p.race29).includes(t.id)||p.race29?.offers.some(o=>o.club===t.id)));
 const terms=t.roster.filter(p=>p.contract===1&&!p.loan&&!modWorldMarket.agreement14(w,p));
 const agreements=t.roster.filter(p=>p.mood17?.promise20?.kind);
 const link=(k,page,text,kind='tiny')=>btn('office42:'+k+':'+page,text,kind);
 return panel('Wie beslist?',quiet(separate?
  (delegated?'Jij beslist over transfers, scouting en contracten. Je trainer mag ook zelf eerste profcontracten sluiten met eigen jeugdspelers. ':
   'Jij beslist over aankopen, verkoop, huur, scouting en contracten. ')+
  b.name+' bepaalt de opstelling, tactiek, wissels, training en dagelijkse begeleiding. Een rolbelofte garandeert geen minuten.':
  'Je bent eigenaar én trainer. Je beheert zelf de spelerscontracten en maakt de sportieve keuzes.')+
  '<div class="actions">'+link('Selectie','Contracten','Spelerscontracten','primary')+link('Scout','Jeugd','Jeugd · '+school.length)+
  link('Transfers','Ontvangen','Biedingen · '+pending)+link('Scout','Zoeken','Scouting')+link('Transfers','Markt','Transfermarkt')+link('Transfers','Huur','Huur')+link('Transfers','Clubrelaties','Clubrelaties')+'</div>'+
  (terms.length?line15('Aflopend dit seizoen',terms.length,esc(terms.map(x=>x.name).join(' · '))):'')+
  drafts.map(p=>line15(esc(p.name),'Jeugd',esc('Besluit '+dateLabel(w,p.race29.due)),'office42:Jeugd:'+p.id)).join('')+
  (separate&&school.length?'<details><summary>Jeugdadvies van '+esc(b.name)+'</summary>'+school.map(p=>{
   const route=modWorldRecruitment.minutes42(desk,t,p),potential=modWorldDeals.potential12(desk,t,p);
   return line15(esc(p.name),esc(modWorldDeals.roles17[route.role]),'Verwachte minuten '+modUiShared.minuteEstimate49(route.minutes)+' · geschatte aanleg '+Math.round(potential.estimate),'office42:Jeugd:'+p.id)
  }).join('')+'</details>':'')+
  (agreements.length?'<details><summary>Lopende afspraken · '+agreements.length+'</summary>'+agreements.map(p=>'<b>'+esc(p.name)+'</b>'+agreement21(p,t)).join('')+'</details>':'')+
  (separate&&!b.caretaker21&&!w.finished?'<details'+(delegated?' open':'')+'><summary>Eigen jeugd · '+(delegated?'gedelegeerd aan '+esc(b.name):'jij beslist')+'</summary>'+
   quiet('Alleen eerste profcontracten uit je eigen opleiding. De hoofdtrainer mag die zelfstandig sluiten binnen de financiële kaders. Tot de trainerswissel, het seizoenseinde of jouw intrekking. Een ondertekend contract blijft gelden.')+
   line15(esc(t.name)+' · S'+w.year,esc(b.name),'Jaarlonen '+(t.policy21.cap==null?'zonder eigen bovengrens':'tot '+cash(t.policy21.cap))+' · transfers '+(t.policy21.transfer==null?'zonder eigen bovengrens':'tot '+cash(t.policy21.transfer))+'. De club moet het kunnen betalen.')+
   btn('delegate42:'+(delegated?'stop':'allow'),delegated?'Bevoegdheid intrekken':'Eigen jeugdcontracten delegeren')+'</details>':
   quiet('Je beslist ook zelf over elk eerste profcontract.')),'ownerAuthority42');
}
function ownerContracts42(t){
 const roles=modWorldDeals.roles17;
 const cards=t.roster.map((p,i)=>{
  const loan=p.loan,share=loan?.share??1,deal=modWorldMarket.agreement14(w,p);
  const role=p.mood17?.role,advice=modWorldRecruitment.minutes42(w,t,p,role);
  const wish=p.mood17?.departure42,by=p.role42?.club===t.id&&p.role42.by;
  const expires=!loan&&!deal&&p.contract===1;
  const until=loan?.end42!=null?fullDay49(w,w.year,loan.end42):contract16(w,loan?1:p.contract);
  const term=loan?.end42!=null?'Terug op ':loan?'Huur t/m ':expires?'Loopt af op ':'Contract t/m ';
  const line=(s,cls='')=>s?'<span class="'+cls+'">'+esc(s)+'</span>':'';
  const payment='<span class="contractPay49">'+cash(wage(p)*share)+'</span> per week'+
   (loan?' <span class="loanShare49">('+esc((share*100).toLocaleString('nl-NL'))+'% van het loon)</span>':'');
  return btn('player:'+i+':Beheer',
   '<span class="signName49">'+esc(p.name)+'</span>'+
   '<span class="signCost49">'+payment+'</span>'+
   (loan?line('Gehuurd van '+name(loan.owner)):line(modWorldLoans.advertised49(w,t,p)&&'Op huurlijst'))+
   line(term+until,expires?'signDue49':'')+
   line(loan?(loan.must28?'Koopplicht':loan.option?'Koopoptie':''):p.terms20?.extend?'Cluboptie om te verlengen':'')+
   line(roles[role]&&(role===advice.role?'Rol · ':'Afgesproken · ')+roles[role])+
   line(role!==advice.role&&roles[advice.role]&&'Trainer verwacht · '+roles[advice.role])+
   line(advice.credibility<.55&&'Beloofde rol onzeker','signDue49')+
   line(by&&'Akkoord van '+(by==='Eigenaar'?'de eigenaar':by))+
   line(deal?modUiPlayerProfile.moveText42(w,deal):wish&&wish.status!=='closed'?'Wil vertrekken · '+wish.cause:'','signDue49'),
   'ownerContract49');
 }).join('');
 return panel('Loon en looptijd',
  (cards?'<details><summary>Wat betaalt je club?</summary>'+
    quiet('Je ziet het weekloon dat je club betaalt. Bij huur is dat alleen het afgesproken deel. De trainer bepaalt wie speelt. Bij een andere verwachte rol zie je ook zijn inschatting.')+
    '</details>'+cards:quiet('Je hebt nog geen spelers onder contract.'))+
  '<div class="actions">'+jump('Eigendom','Spelers','Terug naar je club')+'</div>','ownerContracts49')+coverage42(w,t);
}

const name=id=>w?.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name||(typeof id==='string'&&id.startsWith('ext')&&modWorldAbroad.employer42(w,id)?.name)||w?.defunct22?.[id]?.name||byId[id]?.name||id;
const me=()=>w.teams[w.club];
const label=(s,n)=>'<label>'+s+n+'</label>';
const panel=(title,body,cls='')=>'<section class="panel '+cls+'"><h2>'+esc(title)+'</h2>'+body+'</section>';
const owned=f=>modWorldDeals.ownerMatch21(w,f)||[f.h,f.a].some(id=>!w.unemployed20&&id===w.club||id===w.coach);
