const {contractOffer,downloadReport,letter,mailbox,moneyDesk,squadTable}=modUiDesk;
const {position}=modWorldPrices;
const {runJob}=modWorldSimulationJobs;

const clauseOptions='<select id="resale"><option value="0">Geen percentage</option><option value="10">10% van de winst</option><option value="20">20% van de winst</option></select>';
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
const {fixtureReport}=modUiFixtureReport;
const {clubDossier}=modUiClubDossier;
const {playerDetails,moveDate42,moveText42,preDue42}=modUiPlayerProfile;
const {zone,europeanPlaces,waitingRoom,coefficients}=modUiCompetitionGuide;
const {fixtureStakes}=modWorldStakes;
const {teamSheet}=modUiTeamSheet;
const {contractControls,loanControls,showCost}=modUiTransferTerms;
const {needsScore,feeEstimate}=modWorldDeals;
const {lineupNames,saveLineup,useLineup}=modWorldLineups;
const {vacancies,dismissal}=modWorldJobs;
const {boardReport,investAcademy,objectiveProgress}=modWorldBoard;
const {monthGrid}=modUiMonth;
const {icon}=modUiNavigation;
const {availablePlaces,loanTerms,borrow,buyLoan,loanDestinations,lend,outgoingLoans}=modWorldLoans;
const {acceptInterest,counterInterest}=modWorldIncoming;
const {scheduleTraining,trainingFee}=modWorldTraining;
const {playerComparator,opponentReport}=modUiAnalysis;
const {$,esc,btn,crest,flag,byId,modal,toast,options,metric,newSeed}=modUiShared;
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
function switchDesk42(open){
 const base=getW(),owner=base.teams[base.owner21?.active];
 w=open&&owner?modWorldDeals.office42(base,owner):base;
 // A shortlist, scout filter or comparison opened at the other club
 // must never become knowledge at this club.
 places31.clear();trail=[];compare29=[];scout20={};draft29=null;
 marketFilter='all';marketMinima={};marketDetail={};marketText='';marketPage=0;
}
function ownerLinks42(t){
 const b=t.boss20,delegated=talent29.delegated42(w,t);
 const separate=b?.id!=='me';
 const desk=modWorldDeals.office42(w,t);
 const pending=modWorldIncoming.all28(desk).length;
 const school=talent29.list(w,t);
 const drafts=Object.values(w.teams).concat(modWorldAbroad.schools42(w)).flatMap(origin=>talent29.list(w,origin)
  .filter(p=>talent29.invitations44(p.race29).includes(t.id)||p.race29?.offers.some(o=>o.club===t.id)));
 const terms=t.roster.filter(p=>p.contract===1&&!p.loan&&!modWorldMarket.agreement14(w,p));
 const agreements=t.roster.filter(p=>p.mood17?.promise20?.kind);
 const link=(k,page,text,kind='tiny')=>btn('office42:'+k+':'+page,text,kind);
 return panel('Wie beslist?',quiet(separate?
  'Jij beslist over aankopen, verkoop, huur, scouting en contracten. '+b.name+' bepaalt de opstelling, tactiek, wissels, training en dagelijkse begeleiding. Een rolbelofte garandeert geen minuten.':
  'Je bent eigenaar én trainer. Je beheert zelf de spelerscontracten en maakt de sportieve keuzes.')+
  '<div class="actions">'+link('Selectie','Contracten','Spelerscontracten','primary')+link('Scout','Jeugd','Jeugd · '+school.length)+
  link('Transfers','Ontvangen','Biedingen · '+pending)+link('Scout','Zoeken','Scouting')+link('Transfers','Markt','Transfermarkt')+link('Transfers','Huur','Huur')+'</div>'+
  (terms.length?line15('Aflopend dit seizoen',terms.length,esc(terms.map(x=>x.name).join(' · '))):'')+
  drafts.map(p=>line15(esc(p.name),'Jeugd',esc('Besluit '+dateLabel(w,p.race29.due)),'office42:Jeugd:'+p.id)).join('')+
  (separate&&school.length?'<details><summary>Jeugdadvies van '+esc(b.name)+'</summary>'+school.map(p=>{
   const route=modWorldRecruitment.minutes42(desk,t,p),potential=modWorldDeals.potential12(desk,t,p);
   return line15(esc(p.name),esc(modWorldDeals.roles17[route.role]),'Verwachte minuten '+Math.round(route.minutes)+' · geschatte aanleg '+Math.round(potential.estimate),'office42:Jeugd:'+p.id)
  }).join('')+'</details>':'')+
  (agreements.length?'<details><summary>Lopende afspraken · '+agreements.length+'</summary>'+agreements.map(p=>'<b>'+esc(p.name)+'</b>'+agreement21(p,t)).join('')+'</details>':'')+
  (separate&&!b.caretaker21&&!w.finished?'<details'+(delegated?' open':'')+'><summary>Eigen jeugd · '+(delegated?'gedelegeerd aan '+esc(b.name):'jij beslist')+'</summary>'+
   quiet('Alleen eerste profcontracten uit je eigen opleiding. De hoofdtrainer mag die zelfstandig sluiten binnen de financiële kaders. Tot de trainerswissel, het seizoenseinde of jouw intrekking. Een ondertekend contract blijft gelden.')+
   btn('delegate42:'+(delegated?'stop':'allow'),delegated?'Bevoegdheid intrekken':'Eigen jeugdcontracten delegeren')+'</details>':
   quiet('Je beslist ook zelf over elk eerste profcontract.')),'ownerAuthority42');
}
function ownerContracts42(t){
 return panel('Spelerscontracten',quiet('Open een speler om te onderhandelen, een optie te lichten of te verkopen. De trainer kiest zelf wie er speelt.')+
  t.roster.map((p,i)=>{
   const advice=modWorldRecruitment.minutes42(w,t,p,p.mood17?.role);
   const term=p.loan?.end42?'Terug op '+dateLabel(w,p.loan.end42):p.loan?'Gehuurd':p.contract===1?'Loopt af':quantity(p.contract,'seizoen','seizoenen');
   const wish=p.mood17?.departure42;
   return line15(esc(p.name),term,esc(cash(wage(p))+' per week · Contract '+(modWorldDeals.roles17[p.mood17?.role]||'–')+(p.role42?.club===t.id?' via '+p.role42.by:'')+' · Trainer verwacht '+modWorldDeals.roles17[advice.role]+
    (wish&&wish.status!=='closed'?' · Vertrekwens · '+wish.cause:'')+
    (p.terms20?.extend?' · Cluboptie':'')+(advice.credibility<.55?' · Beloofde rol onzeker':'')),'player:'+i+':Beheer');
  }).join('')+'<div class="actions">'+jump('Eigendom','Spelers','Terug naar je club')+'</div>')+coverage42(w,t);
}

const name=id=>w?.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name||(typeof id==='string'&&id.startsWith('ext')&&modWorldAbroad.employer42(w,id)?.name)||w?.defunct22?.[id]?.name||byId[id]?.name||id;
const me=()=>w.teams[w.club];
const label=(s,n)=>'<label>'+s+n+'</label>';
const panel=(title,body,cls='')=>'<section class="panel '+cls+'"><h2>'+esc(title)+'</h2>'+body+'</section>';
const owned=f=>modWorldDeals.ownerMatch21(w,f)||[f.h,f.a].some(id=>!w.unemployed20&&id===w.club||id===w.coach);
