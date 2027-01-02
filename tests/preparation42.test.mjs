import {oudeBeginstand} from './beginstand.mjs';
// De huurtoets gebruikt het oorspronkelijke perspectief van pq4uuyq-8.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_heritage42:H,ui_accounts:Accounts}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_loans:L,world_training:R,world_market:M,world_finance:F,
 world_day_events:E,world_competitions:K,world_facilities:G,world_season_record:A,talent29:T}=await engine();
function start(club,seed,w=C.createWorld(club,seed)){
 D.payPrivate21(w,10000,'Loopbaan','c1');
 const cfg={short:'MRC',place:'Haarlem',name:'Mercurius',country:'Nederland',stadium:'Oranjepark',capital:8000,
  colour:'#134e36',trim:'#f4b73d',away:'#e8e7dd',mark:'Kroon',vision:'Jeugd',wait42:true};
 assert.match(D.foundOwner21(w,cfg),/opgericht/);
 return {w,t:w.teams[w.owner21.active]};
}
async function reload(w){
 assert.ok(S.validWorld(w));
 const copy=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
 assert.ok(S.validWorld(copy.w));
 return {w:copy.w,t:copy.w.teams[w.owner21.active]};
}
function recruit(w,t){
 const desk=D.office42(w,t);
 while(t.roster.length<6&&w.day<16){
  const [{p,q}]=w.free.map(p=>({p,q:D.negotiate20(desk,t,p,D.proposal(desk,t,p,null,3),{})}))
   .filter(x=>x.q?.willing).sort((a,b)=>a.q.weekly-b.q.weekly);
  assert.ok(M.offer(desk,'free',p.id,0,q.years,0,q.role,q.weekly,{sign28:q.fee}));
  const until=desk.offers[0].due;
  if(until===w.day)D.ownerDay22(w);
  while(w.day<until){
   ++w.day;
   M.settleOffers(w);D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true);
  }
  assert.ok(t.roster.includes(p));
 }
 assert.equal(t.roster.length,6);
}
function closeYear(w){
 // Supply a final order and no matches. Exercise the real year transition,
 // without playing or simulating a season.
 w.day=172;w.finished=true;w.fixtures=[];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
}
test('Vrijwillig opbouwjaar sluit seizoenshuur uit. Geen verruiming bij een ingetrokken licentie',()=>{
 const {w,t}=start('c0',23901,oudeBeginstand(23901)),desk=D.office42(w,t);
 const cash=t.cash;
 assert.ok(w.teams.c5.roster.some(p=>p.id==='pq4uuyq-8'));
 assert.ok(!L.hasLoanFixtures14(w,t));
 assert.ok(!L.borrow(desk,'c5','pq4uuyq-8',1,false));
 assert.equal(t.cash,cash);
 assert.ok(R.preparing42(w,t));
 assert.ok(!R.preparing42(w,{...t,insolvent22:true}));
 assert.ok(!R.preparing42(w,{...t,withdrawn22:w.year}));
 assert.ok(!R.preparing42(w,{...t,licence:{action:'bankrupt'}}));
 assert.ok(!R.preparing42(w,{...w.teams.c4,pending22:true}));
 assert.equal(G.supportOffer(w,t,'academy',1),null);
 M.intake12(w,t,0);assert.equal(t.intake14,undefined);
 delete t.founded21.wait42;
 assert.ok(L.hasLoanFixtures14(w,t));
 const parent=w.teams.c5,p=parent.roster.find(p=>p.id==='pq4uuyq-8');
 const before=L.pathway42(desk,parent,t,p);
 assert.ok(before.minutesHome>0&&!before.willing);assert.equal(before.minutesAway,0);
 assert.ok(!L.borrow(desk,parent.id,p.id,1,false));
 assert.equal(t.cash,cash);
 recruit(w,t);
 assert.ok(!t.pending22);
 const after=L.pathway42(desk,parent,t,p);
 assert.ok(after.minutesAway>after.minutesHome&&after.willing);
 const opening=t.cash;
 assert.ok(L.borrow(desk,parent.id,p.id,1,false));
 assert.ok(p.loan.fee>0&&t.roster.includes(p)&&!parent.roster.includes(p));
 assert.equal(t.cash,opening-p.loan.fee);
});
test('Eerste supporters maken een kleine sponsor mogelijk. Eurobedragen blijven kloppen bij herladen en betalen',async()=>{
 let {w,t}=start('c0',23901);
 delete t.founded21.wait42;
 recruit(w,t);
 assert.ok(!t.pending22);
 assert.equal(F.fans9(t),0);assert.deepEqual(F.sponsors42(w,t),[]);
 w.day=18;F.saleDay9(w);
 const home=w.fixtures.filter(f=>f.h===t.id).sort((a,b)=>a.day-b.day);
 for(const f of home){
  w.day=f.day;
  F.gameSales9(w,f,t,w.teams[f.a]);
  assert.ok(f.attendance>0);
 }
 assert.ok(F.fans9(t)>0);
 closeYear(w);
 const offers=F.sponsors42(w,t),fixed=offers.find(o=>o.id===0);
 assert.ok(fixed.deal>0&&fixed.deal<.5);
 assert.deepEqual(F.sponsors42({...w,owner21:null},t),offers);
 F.sponsorAction42(w,t,'search');
 assert.ok(Accounts.business9(w,t).includes(M.cash(fixed.deal)));
 F.sponsorAction42(w,t,'sign',fixed.id);
 assert.equal(F.guaranteedSponsor11(w,t),fixed.deal);
 ({w,t}=await reload(w));
 const saved=t.sponsor42.signed;
 assert.equal(saved.deal,fixed.deal);
 saved.deal+=.0001;assert.ok(!S.validWorld(w));saved.deal=fixed.deal;
 w.day=18;F.saleDay9(w);
 const opening=t.cash,privateCash=w.private21.cash;
 F.settleSponsor11(w,t,.5);
 assert.equal(F.paidSponsor11(w,t),F.round9(fixed.deal*.5));
 F.settleSponsor11(w,t,1,true);F.settleSponsor11(w,t,1,true);
 assert.equal(F.paidSponsor11(w,t),fixed.deal);
 assert.equal(t.cash,F.round9(opening+fixed.deal));
 assert.equal(w.private21.cash,privateCash);
 assert.ok(S.validWorld(w));
});
test('Van opbouw naar eerste inschrijving met betaalde opleiding, training en twee herlaadmomenten',async()=>{
 let {w,t}=start(null,24211);
 const before=t.cash,cost=G.buildingProposal(w,t,'academy').cost;
 assert.ok(G.buildFacility(w,t,'academy'));
 assert.equal(t.cash,before-cost);
 recruit(w,t);
 const hire=D.ownerCandidates21(w,t).find(o=>!o.reason);
 assert.match(D.offerOwner21(w,t,hire.id,hire.pay,hire.freedom),/Aangesteld/);
 // All six contracts can be signed before training opens on day one.
 if(w.day===0){assert.equal(E.proposal12(w,t),null);++w.day}
 assert.ok(E.proposal12(w,t));
 const office=D.office42(w,t);
 assert.ok(!R.scheduleTraining(office,t.roster[0].id,'mass'));
 assert.ok(!C.friendlyDateOpen(office,w.day+1));
 assert.match(D.ownerSelf21(w,t),/traint nu/);
 const plan=t.roster[0],opening=t.cash;
 assert.ok(R.scheduleTraining(w,plan.id,'mass'));
 assert.equal(t.cash,opening-R.trainingFee(plan));
 assert.ok(!K.enrol22(w,t));
 const day=w.day+1,friend=Object.values(w.teams).find(x=>C.canPlanFriendly(w,x.id,day));
 assert.ok(friend&&C.planFriendly(w,friend.id,day));
 assert.ok(!L.hasLoanFixtures14(w,t));
 assert.ok(!w.fixtures.some(f=>f.type!=='friendly'&&[f.h,f.a].includes(t.id)));
 ({w,t}=await reload(w));
 w.day=day;
 const match=C.ownPending(w);
 assert.equal(match?.type,'friendly');
 assert.equal(C.matchFor(w,match).teams[0].id,t.id);
 D.instructionDay42(w);
 assert.deepEqual(t.roster[0].growth12.work42.slice(0,3),[1,1,1]);
 assert.equal(t.preAcademy42[2],0);
 for(let i=1;i<=7;i++){w.day=w.training.start21+4*i;R.health21.prepare(w)}
 R.completeTraining(w);assert.equal(t.roster[0].blocks,1);
 w.day=t.construction.due;G.completeBuildings(w);
 assert.ok(G.setSupport(w,t,'academy',1));
 D.instructionDay42(w);assert.ok(t.preAcademy42[2]>0);
 closeYear(w);
 ({w,t}=await reload(w));
 assert.equal(w.year,2);assert.equal(t.boss20.id,'me');
 assert.equal(w.history[0].rank,null);
 assert.deepEqual(A.archiveLines({...w.history[0],rank:0},t.id),[]);
 assert.equal(w.history[0].heritage42[t.id].preparing49,true);
 const year=H.screens.year(H.timeline(w,t));
 assert.match(year,/Vrijwillig opbouwjaar\. Geen eindklassering\./);
 assert.doesNotMatch(year,/teruggetrokken|inschrijving gemist|failliet verklaard|Plaats (0|null|undefined)/i);
 assert.equal(t.ledger.income,0);assert.equal(t.ledger.other,0);
 assert.ok(t.ledger.school29>0);
 assert.equal(t.intake14.year,w.year);
 assert.ok(T.list(w,t).length>0);
 assert.ok(!R.preparing42(w,t));
 D.ownerDay22(w);
 assert.ok(!t.pending22);
 assert.ok(w.fixtures.some(f=>f.type==='wait'&&[f.h,f.a].includes(t.id)));
 assert.ok(S.validWorld(w));
});
test('Definitief vertrokken jeugdspeler verdwijnt uit beide volglijsten',()=>{
 const {w,t}=start('c0',23901),desk=D.office42(w,t);
 w.day=1;C.academy14.open(w);
 const school=w.teams.c0,p=school.intake14.players.pop();
 const row={id:p.id,day:w.day,year:w.year};
 w.watchlist=[row];desk.watchlist=[row];
 assert.equal(T.route42(w,school,p,2,false,{}),'outside');
 assert.deepEqual(w.watchlist,[]);assert.deepEqual(desk.watchlist,[]);
 assert.ok(S.validWorld(w));
});
