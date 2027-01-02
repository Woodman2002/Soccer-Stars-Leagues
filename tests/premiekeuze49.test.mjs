import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorClubwissels49} from './clubstart49.mjs';
const {data_clubs:K,world_career:C,world_recruitment:R,world_deals:D,world_finance:F,world_market:M}=await engine();

test('Eén resterende kalender en de gekozen volle jaren. Een doelpremie zonder openbaar doelpuntverleden telt niet als inkomen',()=>{
 const offer={options20:{appearance:.48,goal28:.85}};
 const history={minutes:900,goals:6};
 const today={minutes:90,available:1},next={minutes:720,available:12};
 const first=.48+.85*(6/15),later=.48*10+.85*8*(6/15);
 const cost=(a,b,n,record=history)=>R.exposure49(offer,record,a,b,n);
 assert.equal(cost(today,next,0),first);
 assert.equal(cost(today,next,2),first+2*later);
 assert.equal(cost(null,next,3),3*later);
 assert.equal(cost(today,next,1,{}),.48+4.8);
 assert.equal(cost({...today,official49:{available:0,minutes:0}},next,0),0);
 assert.equal(cost({available:1,minutes:18},null,0,{}),.12);
});

test('Vervanging door vast loon vergt identieke rol, duur en alle overige bedragen en bedingen',()=>{
 const original={role:3,years:2,fee:71,options20:{appearance:.14,goal28:.26,release:true,dropPrice42:10,split:true,promotion:.53}};
 const fixed={...original,options20:{...original.options20,appearance:0,goal28:0,sign28:71}};
 const equal=(offer,changes)=>R.samePackage49(original,{...fixed,...offer,options20:{...fixed.options20,...changes}});
 assert.ok(equal());
 for(const altered of [{fee:70},{role:4},{years:1}])assert.equal(equal(altered),false);
 for(const altered of [{goal28:.26},{appearance:.14},{extend:true},{split:false},{release:false},{dropPrice42:11},{promotion:.55}]){
  assert.equal(equal({},altered),false);
 }
 assert.equal(R.samePackage49(original,null),false);
});

const start=C.createWorld('c0',23901);
test('Bij afwisselend oefenvoetbal en echte duels is alleen de beschikbare officiële speeltijd relevant',()=>{
 const w=structuredClone(start),t=w.teams.c0;
 const r=t.roster[0];
 w.fixtures=[{h:t.id,a:'c3',day:2,type:'friendly'},{h:t.id,a:'c1',day:14,type:'league'},
  {h:t.id,a:'c4',day:23,type:'friendly'}];
 const minute=()=>R.minutes42(w,t,r,2);
 const total=minute();
 assert.equal(total.available,3);
 assert.equal(total.official49.available,1);
 assert.ok(Math.abs(total.official49.minutes*3-total.minutes)<1e-8);
 w.fixtures.splice(1,1);
 assert.equal(minute().available,2);
 assert.equal(minute().official49.minutes,0);
 r.injuredUntil=5;
 assert.equal(minute().available,1);
 assert.equal(minute().official49.available,0);
 w.fixtures[1].type='cup';
 assert.equal(minute().available,1);
 assert.equal(minute().official49,null);
});

// De nieuwe clubindeling verandert welke spelers vrijkomen. Bewaar
// de oude casus en vergelijk ook een speler uit de huidige start.
for(const [name,opening,id] of [
 ['Hugo Romero',voorClubwissels49(C,K),'p1e9qbgk-0'],
 ['Song Min-kyu',start,'pwnc13l-0']
]){
test(name+' · Een hoger doelpuntverleden beïnvloedt de vergelijking, nooit de sportieve rang, doorrekening, reservering of kas',()=>{
 const w=structuredClone(opening),t=w.teams.c0;
 const p=w.free.find(x=>x.id===id);
 assert.equal(p?.name,name);
 const r=R.report9(w,t,p);
 const q=D.aiDeal(w,t,p,null,0,0,{appearance:true,goal28:true},0,r);
 assert.ok(q?.willing&&q.options20.appearance&&q.options20.goal28);
 const need=R.recruitmentNeed(t,R.view14(w,t)),cash=t.cash;
 const value=history49=>R.strategy42(w,t,r,need,25,{fee:0,deal:q,history49});
 const budget=F.commitment42(w,t,r,q),before=value(),once=value({minutes:900,goals:2}),more=value({minutes:900,goals:6});
 assert.ok(before.score>0);
 assert.equal(before.comparison49,0);
 assert.ok(once.comparison49>0&&more.comparison49>once.comparison49);
 assert.deepEqual({...once,comparison49:0},before);
 assert.deepEqual({...more,comparison49:0},before);
 assert.deepEqual(F.commitment42(w,t,r,q),budget);
 assert.equal(t.cash,cash);
 assert.equal(w.moves,0);
});

test(name+' · Na een wijziging vervalt een geweigerd vast loon. De nog aanvaarde oude voorwaarden gaan opnieuw langs de normale betaaltoets',()=>{
 const w=structuredClone(opening),t=w.teams.c0;
 const p=w.free.find(x=>x.id===id);
 assert.equal(p?.name,name);
 const r=R.report9(w,t,p);
 const old=D.aiDeal(w,t,p,null,0,0,{appearance:true,goal28:true},0,r);
 const fixed={...old,weekly:.001,options20:{...old.options20,appearance:0,goal28:0,sign28:old.fee}};
 const check=q=>D.response42(w,t,p,D.negotiate20(w,t,p,D.proposal(w,t,p,null,q.years,q.role),{...q.options20,sign28:q.fee}),q.weekly).agreed;
 assert.ok(R.samePackage49(old,fixed)&&check(old)&&!check(fixed));
 const other=1.317,weeks=3,reserve=other+weeks*fixed.weekly;
 const best={p,seller:null,fee:0,deal:fixed,fit:1,premium49:old,wageRoom:old.weekly,reserve,payroll49:{other,weeks}};
 const permit=M.permitBid11,room=D.netRoom44;
 let count=0,checks=0;
 D.netRoom44=function(world,team,weekly,needed){
  assert.equal(weekly,old.weekly);
  assert.equal(needed,old.fee+(other+weeks*old.weekly));
  checks++;
  return room.apply(this,arguments);
 };
 M.permitBid11=function(world,team,fee,signing,weekly){
  assert.equal(weekly,old.weekly);
  count++;
  return permit.apply(this,arguments);
 };
 try{R.resolveBids42(w,[{buyer:t,choices:[best]}])}finally{M.permitBid11=permit;D.netRoom44=room}
 assert.equal(checks,1);
 assert.equal(best.reserve,other+weeks*old.weekly);
 assert.equal(count,1);
 assert.equal(best.deal,old);
 assert.ok(t.roster.includes(p)||w.tenders28?.some(x=>x.buyer===t.id&&x.id===p.id&&x.deal===old));
 assert.equal(JSON.stringify(w).includes('"premium49":'),false);
});
}
