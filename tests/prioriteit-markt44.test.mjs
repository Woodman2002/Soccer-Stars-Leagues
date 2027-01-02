import {oudeBeginstand} from './beginstand.mjs';
// Behoud de prijsverhouding van de oude belronde, de twee kopers en het vrije talent.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_market_filters:UI,world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_recruitment:R,world_abroad:B,world_finance:F,world_loans:L,core_random:X,core_players:Y}=await engine();
const sample=C.createWorld('c0',23901);
const world=()=>structuredClone(sample);
const outside=(w,id='extBRA')=>B.employer42(w,id);

function future(){
 const w=world(),t=w.teams.c1,s=w.teams.c3;
 w.day=131;
 t.roster.splice(10);
 while(t.roster.length<10){
  const extra=s.roster.pop();t.roster.push(extra);D.reset17(extra,3,t.id,w.year);
 }
 for(const [i,p] of t.roster.entries()){
  Object.assign(p,{age:22,fit:100,contract:i<4?3:1,injuredUntil:0,suspended20:0});
  delete p.exit20;p.mood17.state=0;delete p.mood17.request;
 }
 const arrival={id:s.roster[0].id,from:s.id,to:t.id,year:w.year,weekly:3,years:2,role:3};
 return {w,t,s,arrival};
}
test('Tien fitte profs, zes aflopend. Vier zekere inschrijvingen vragen aandacht vóór een nieuwe aanbieding',()=>{
 const {w,t,s,arrival}=future();
 assert.equal(R.entryGroup43(w,t,1).length,4);
 assert.equal(R.depth12(w,t).available,10);
 assert.ok(R.watchCover42(w,t));
 assert.ok(R.attention14(w,t,'markt'));
 w.preBids42=[arrival];
 assert.ok(R.watchCover42(w,t));
 w.preBids42=[];w.summer42=[{...arrival,summer42:true}];
 assert.equal(R.entryGroup43(w,t,1).length,5);
 assert.equal(R.watchCover42(w,t),false);
 const entry=R.squad42(w,t,1).day+17;
 s.roster[0].suspended20=entry+1;
 assert.ok(R.watchCover42(w,t));
 s.roster[0].suspended20=entry;
 assert.equal(R.watchCover42(w,t),false);
 w.summer42=[];s.roster[1].contract=2;s.roster[1].loan={owner:t.id};L.loanChange22(w);
 assert.equal(R.entryGroup43(w,t,1).length,5);
 assert.equal(R.watchCover42(w,t),false);
});
test('Een verwachte verlenging is geen handtekening in het opvolgingsplan op de eerste inschrijfdag',()=>{
 const {w,t}=future();
 const d=R.depth12(w,t),later=R.opening14(w,t,d);
 assert.ok(later.expected>5);
 assert.equal(later.shortfall,1);
 for(const need of [R.recruitmentNeed(t,d),R.recruitmentNeed(t,later)]){
  assert.equal(need.coverPlan?.registration,1);assert.ok(need.coverPlan.gap>=1);
 }
 t.roster[4].contract=2;
 assert.equal(R.opening14(w,t).shortfall,0);
 assert.equal(R.squad42(w,t,1).players.length,5);
 assert.equal(R.squad42(w,t,2).players.length,4);
 assert.equal(R.squad42(w,t,3).players.length,0);
});

function foreign(w=world()){
 const t=w.teams.c0,s=outside(w),p=s.roster[0],local=w.teams.c5,external=outside(w,'extGER');
 t.cash=local.cash=external.cash=500000;
 for(const x of local.roster)x.contract=3;
 P.follow28(w,local,p,R.plans14(w,local),9);
 external.eyes29={[p.id]:[w.year,0,s.id]};
 const q=B.contract42(w,t,s,p,3);
 const bid={fee:B.quote42(w,s,p,t).ask,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years};
 const result=B.submit42(w,t,s,p,bid);assert.equal(result.reason,'');
 assert.ok(result.due>0);
 return {w,t,s,p,local,external,due:result.due};
}
test('Alleen een geldig internationaal bod van gisteren bereikt eerdere volgers en waarnemers',()=>{
 const {w,t,s,p,local,external,due}=foreign();
 const calls=()=>[...R.responses42(w).keys(),...R.responses42(w,true).keys()];
 assert.deepEqual(calls(),[]);
 w.day=due;
 assert.equal(B.check42(w,t,s,p,w.crossBids42[0]).reason,'');
 const saved=JSON.stringify(w);
 assert.deepEqual(calls(),[local.id,external.id]);
 assert.deepEqual(R.responses42(w).get(local.id),[p]);
 assert.equal(JSON.stringify(w),saved);
 const after=JSON.parse(saved);
 assert.equal(S.validWorld(after),true);
 assert.deepEqual(R.responses42(after,true).get(external.id).map(a=>a.id),[p.id]);
 const x=w.crossBids42[0];
 for(const patch of [{day:w.day},{authorized:false},{year:w.year-1},{from:'extGER'},{due:w.day-1},{weekly:.001},{loan:true}]){
  w.crossBids42=[{...x,...patch}];assert.deepEqual(calls(),[],JSON.stringify(patch));
 }
 w.crossBids42=[x];t.cash=0;assert.deepEqual(calls(),[]);
 t.cash=500000;external.eyes29[p.id][1]=w.day;w.follow28[p.id][local.id]=w.day-1;
 assert.deepEqual(calls(),[]);
});
test('Een eerder gevolgde Braziliaan wordt bij een concurrerend bod ook op een rustige dag opnieuw afgewogen',()=>{
 const {w,t,s,p,local,due}=foreign(oudeBeginstand(23901));w.day=due;
 assert.equal(R.attention14(w,local,'markt'),false);
 const before=t.cash,old=local.cash;
 R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 const bids=w.crossBids42.filter(x=>x.id===p.id);
 assert.deepEqual(bids.map(x=>x.to),[t.id,local.id]);
 assert.ok(bids.every(x=>x.due===due&&x.from===s.id));
 assert.equal(R.responses42(w).has(local.id),false);
 assert.equal(t.cash,before);assert.equal(local.cash,old);
 B.settle42(w);
 const count=()=>[s,t,local].filter(c=>c.roster.includes(p)).length;
 assert.equal(count(),1);
 assert.ok(!s.roster.includes(p));
 const outcome=[t.cash,local.cash,s.cash];
 B.settle42(w);assert.deepEqual([t.cash,local.cash,s.cash],outcome);
});
function mixed(human=false,weekly=9,first=false){
 const w=oudeBeginstand(23901),t=w.teams.c0,s=w.teams.c1,b=outside(w);
 const p=s.roster.find(p=>p.id==='p1ad8vj-7');
 t.cash=b.cash=500000;w.follow28={[p.id]:{c2:2,c3:2,c5:2}};
 if(!human)w.unemployed20={year:w.year};
 const fee=P.askingPrice(w,s,p,0,t);
 const deal=D.negotiate20(w,t,p,D.proposal(w,t,p,s,3),{});
 deal.weekly=D.euros17(deal.weekly*1.15);
 const local=()=>assert.ok(human?M.offer(w,s.id,p.id,fee,3,0,deal.role,deal.weekly,{}):M.hold28(w,t,{seller:s,p,fee,deal}));
 if(!first)local();
 const q=B.contract42(w,b,s,p,3),bid={fee,weekly,sign:q.fee,role:q.role,years:q.years};
 const r=B.submit42(w,b,s,p,bid);assert.equal(r.reason,'');
 if(first)local();
 return {w,t,s,b,p,bid,deal,fee,due:r.due};
}
for(const human of [false,true])test('Eén betaald vertrek bij een binnen- en buitenlands aanbod. '+(human?'Manager':'AI')+' én speler behouden hun keuze',()=>{
 for(const first of [true,false])for(const scenario of ['international','local','withdrawn']){
  const {w,t,s,b,p,bid,deal,fee,due}=mixed(human,scenario==='local'?5.6:9,first);
  assert.equal(M.decision42(w,s.id,p.id),due);
  w.day=due;
  const domestic=(human?M.strongest14(w,p):M.live28(w,p)),foreign=B.check42(w,b,s,p,bid);
  assert.ok(domestic&&foreign.deal);
  assert.equal(foreign.score>domestic.score,scenario!=='local');
  if(scenario==='withdrawn')b.cash=0;
  const winner=scenario==='international'?b:t,loser=winner===b?t:b;
  const cash=[s.cash,winner.cash,loser.cash];
  M.settleOffers(w);M.resolve28(w);B.settle42(w);M.resolve28(w,true);B.settle42(w);
  assert.ok(winner.roster.includes(p),scenario+' '+first);
  assert.ok(!loser.roster.includes(p)&&!s.roster.includes(p));
  assert.equal(w.moves,1);assert.equal(loser.cash,cash[2]);
  assert.equal(s.cash,cash[0]+fee);
  assert.equal(winner.cash,cash[1]-fee-(winner===b?bid.sign:domestic.best.deal.fee));
  assert.equal(w.tenders28?.length||0,0);assert.equal(w.crossBids42.length,0);
 }
});
test('Internationale werkgever in de clubfilter en een geschatte basis die onafhankelijk van de opslagvolgorde is',()=>{
 const w=world(),b=outside(w);
 const html=UI.detailedFilters(w,{});
 assert.ok(html.includes('value="'+b.id+'"'));
 for(const t of [w.teams.c1,b]){
  const visible=t.roster.filter(p=>!p.young42);
  const rating=p=>M.guess20(w,p,'rating')[2];
  const expected=visible.slice().sort((x,y)=>rating(y)-rating(x)||x.id.localeCompare(y.id)).slice(0,5).map(x=>x.id).sort();
  const actual=state=>visible.filter(p=>UI.matchesDetail(w,p,t.id,{state,club:t.id})).map(x=>x.id).sort();
  assert.deepEqual(actual('starter'),expected);
  t.roster.reverse();assert.deepEqual(actual('starter'),expected);
  assert.equal(actual('bench').length,visible.length-5);
  for(const p of visible)p.mood17.role=p.mood17.role===7?0:7;
  assert.deepEqual(actual('starter'),expected);
 }
 assert.equal(UI.matchesDetail(w,w.free[0],'free',{state:'starter'}),false);
});

test('Alle overige 358 werkgevers kunnen dezelfde prof een eigen baan voorleggen. Een gesprek kan een nee opleveren',()=>{
 const w=world(),seller=w.teams.c0,p=seller.roster[0];
 const clubs=[...Object.values(w.teams),...B.schools42(w)].filter(t=>t!==seller);
 assert.equal(clubs.length,358);
 const terms=clubs.map(t=>t.outside42?B.contract42(w,t,seller,p,3):D.proposal(w,t,p,seller,3));
 assert.ok(terms.every(q=>q&&Number.isFinite(q.weekly)&&q.weekly>0&&(q.willing||q.reason)));
 assert.ok(terms.some(q=>!q.willing)&&terms.some(q=>q.willing));
 assert.equal(w.moves,0);assert.ok(seller.roster.includes(p));
 console.log('Benadering',p.name,'aanvaardbaar',terms.filter(q=>q.willing).length,'afwijzingen',terms.filter(q=>!q.willing).length);
});
test('Een vrij toptalent kan tussen echte AI-pakketten kiezen. De verliezer houdt zijn geld, de speler kan sportief afhaken',()=>{
 for(const study of ['current','oldReports','star'])for(const reversed of [true,false]){
  const w=oudeBeginstand(23901),p=w.free.find(x=>x.id==='pp8a5z2-0');
  const teams=[w.teams.c36,w.teams.c136],prior=teams.map(t=>t.cash);
  assert.equal(p.age,18);assert.equal(Y.overall(p),88);
  assert.match(D.proposal(w,w.teams.c237,p,null,3).reason,/competitieniveau/i);
  const desks=teams.map(t=>{
   const report=R.report9(w,t,p),need=R.recruitmentNeed(t,R.depth12(w,t));
   // Compare the two original reports and the explicitly negotiated
   // star offer with today's observations. Do not prescribe a winner
   // or a role to the live recruitment code.
   const inter=t===teams[1],current=study==='current';
   if(!current){
    [report.power,report.aim,report.mass,report.stamina]=inter?[87,89,87,86]:[89,89,87,85];
    report.profile=Y.shape24(report);
    report.week17=Y.scale11(Y.overall(report));
   }
   assert.equal(Y.overall(report),current?(inter?88:86):(inter?87:88));
   let deal=current?D.aiDeal(w,t,p,null,0):D.aiDeal(w,t,p,null,0,0,null,0,report);
   assert.equal(deal.role,current?(inter?7:4):6);
   if(inter&&study==='star'){
    const original=D.negotiate20(w,t,p,D.proposal(w,t,p,null,2,7),
      {extend:p.age<23&&t.board20?.youth>.6,adjust:t.board20?.finance>.5});
    assert.equal(original.minimum,32.854);
    assert.ok(D.response42(w,t,p,original,36.775).agreed);
    deal={...original,weekly:36.775,opening42:36.775};
   }
   const sport=R.recruitScore(t,report,0,need);
   const fit=R.strategy42(w,t,report,need,sport,{deal,fee:0}).score;
   assert.ok(fit>0);
   return {buyer:t,choices:[{p,seller:null,fee:0,deal,fit}]};
  });
  assert.deepEqual(desks.map(d=>d.choices[0].deal.weekly),[study==='current'?33:35,study==='oldReports'?37.5:study==='star'?36.775:36.5]);
  const signing=study==='oldReports'?213:207;
  assert.equal(desks[1].choices[0].deal.fee,signing);
  assert.deepEqual(teams.map(t=>Y.quality(t)),[89,87]);
  R.resolveBids42(w,reversed?desks.reverse():desks);
  assert.deepEqual(w.tenders28.map(x=>x.due),[2,2]);assert.ok(w.free.includes(p));
  w.day=2;M.resolve28(w,true);M.resolve28(w,true);
  assert.equal(w.moves,1);assert.equal(p.mood17.club,'c136');
  assert.equal(teams[0].cash,prior[0]);assert.equal(teams[1].cash,prior[1]-signing);
  assert.deepEqual(teams.map(t=>Y.quality(t)),[89,87.6]);
 }
});
