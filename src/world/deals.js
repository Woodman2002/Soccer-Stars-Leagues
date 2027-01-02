// world/deals.js
const modWorldDeals=(()=>{
const {flow}=modWorldFinance;
const {minutes21,addMinutes21,minuteText21}=modCoreMatchStats;
const {wage,value,overall}=modCorePlayers;
// Player and club have separate decisions. The player's preferences are stable across reloads.
// Persistent football identities. Each family of preferences has a stable initial value.
const avg20=a=>a.reduce((s,n)=>s+n,0)/Math.max(1,a.length);
const bound20=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const roll20=(w,key)=>modCoreRandom.random(modCoreRandom.hash(w.seed+'/'+w.year+'/'+key))();
const staff20=t=>modCoreStrategy.staff20(t);
const name20=(t,id)=>modDataNations.nameFor(modDataNations.LEAGUE[t.country],modCoreRandom.random(modCoreRandom.hash(id)));
// include deals/scouting.js
// include deals/clubbestuur.js
// include deals/spelersloopbaan.js
// include deals/clubfinancien.js
// include deals/archief-en-prijzen.js
// include deals/seizoensafsluiting.js
// include deals/spelersontwikkeling.js
function day20(w){
 for(const t of Object.values(w.teams))if(t.salaryDue22)settleSalary22(w,t);
 modWorldFinance.saleDay9(w);
 ownerDay21(w);
 if(!w.globe20)return;
 for(const t of Object.values(w.teams))councilDay24(w,t);
 if(w.day===85)for(const t of Object.values(w.teams))boardCheck20(w,t,true);
 if(w.globe20.bills.some(b=>b.year<w.year||b.year===w.year&&(b.day??1)<=w.day))bill20(w,w.day);
}

// include deals/contractverlenging.js
// include deals/verkoopbeleid.js
// include deals/contractvoorwaarden.js
// Club relationships live on the player, separately from shot physics and ratings.
// Historical coach links are small tuples [coach, trust, last year, club].
const relations21=(()=>{
// include deals/kleedkamer.js
// include deals/toezeggingen.js
// include deals/spelerssignalen.js
// include deals/spelersgesprekken.js
 return {placement49,matchPact49,pendingMove49,closePaused49,parentPurchase49,transferable42,minutesPlan,roleTalk11,summary,appoint,plan,commitment,bid29,bidResult,forwardPromise14,ensure,after,day,update,check,bond,satisfaction,issues,label,tones,stamp,leadership,mentor,captain,pact,can,answer,speak,request,exit,archive};
 })();

// include deals/verhuur.js
// include deals/trainerscontract.js
// include deals/bestuursgesprekken.js
// include deals/beleggingsfonds.js
// include deals/clubwaarde.js
// include deals/aandelentransacties.js
// include deals/eigenaarschap.js
// include deals/trainerskeuze.js
// include deals/sportieve-ambitie.js
// include deals/rol-en-speeltijd.js
// include deals/baanperspectief.js
// include deals/contractvoorstel.js
// include deals/ondertekening-en-inzet.js

return {fundMarket49,sellers49,validOffice49,payWeeks49,
 saleAdvice31,saleDecision31,practiceForecast49,youthPledge49,
 saleWeek49,openingRecovery45,cashPledge45,netRoom44,listingAge43,clauseAmounts42,promotionOffer42,declinedStep42,keptStep42,signedToday49,renewalYears49,renewalLimit49,horizons42,continuity42,previous42,freeReview42,comparison42,shareholderDay42,invest42,noFieldRisk45,fixtureRisk46,deliveryRisk46,releaseRisk42,combinedSale42,liveInterest42,listedLoan49,loanSearch42,takeover42,sellControl42,opening42,bid42,response42,office42,world42,controls42,playedLevel42,package42,ageRivalries41,league41,europe41,offerSeason49,validateTerms21,stockMark22,payCoach21,creditCoach40,interimContract22,accrual10,dueSalary10,mandate21,agent28,expected25,brief24,closeCouncil24,councilDay24,experience24,evidence24,potential12,outlook44,confidence12,issue11,movement11,labourSurvey11,portion11,payDay11,canRelease11,recoverySale11,sellerOpen11,coachPermit11,renewPermit11,listForRecovery11,shareQuote22,stake22,settleSalary22,ownerDesk22,ownerDay22,extendCoach22,relations21,seasonStats21,awards21,planWindow20,renewPlan20,retention20,options20,negotiate20,spread20,due20,rent20,news20,roll20,post20,day20,season20,init20,openingBoard42,match20,board20,vision20,boardCheck20,life20,staff20,year20,equityResult21,private21,payPrivate21,syncCareer21,initCareer21,receivedSalary10,nextSalary10,salaryGuide10,applicant10,peakExtras10,wageBase21,managerCost21,payroll21,draftCoach21,managerExit21,canTalk21,questions21,moneyTerms21,coachDeal21,careerSupport21,topics21,roomMsg21,askChair21,checkChair21,careerDay21,settlementCareer21,startCareer21,character20,persona20,financial20,record20,retire20,log20,cycle12,instructionDay42,outsideDay42,estimate12,practice12,develop12,stop12,grow20,rival20,rivalry20,support49,contractQuote,feeEstimate,needsScore,recordDeal,majorDeal346,resaleProfit45,resaleShare,reset17,rotation17,proposal,init17,initialWage12,sign17,aiDeal,playTime,track17,fitRole,roles17,states17,target17,base17,rate17,trait17,euros17,outlook,openingOwner21,owner21,ownerOnly21,ownerMatch21,validOwner21,netOwner21,linked21,ownerValue21,sharePrice49,tradeOwner21,ownerDividend21,repaymentRoom49,ownerFund21,checkFounder346,foundOwner21,directionOwner21,ownerStrategy21,withinOwner21,ownerCandidates21,offerOwner21,ownerDismiss21,ownerSelf21,talkOwner21,topicsOwner21,ownerYear21};
})();
