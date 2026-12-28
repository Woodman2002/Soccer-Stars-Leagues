import {oudeBeginstand} from './beginstand.mjs';
import {originalApplicants} from './original-applicants.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_international:I,world_deals:D,world_abroad:B,core_players:Q}=await engine();
const sample=originalApplicants(C,I);

function dossier(code,id){
 const w=structuredClone(sample),s=B.employer42(w,'ext'+code);
 const p=s.roster.find(a=>a.id===id);
 assert.ok(p&&!p.young42);
 // Isolate career choices from changes in the age distribution and
 // opening skill sample. The Surinamese prospect is a reserve.
 const [age,skill]={MEX:[26,95],CAN:[20,82],SUR:[22,69],AUS:[27,64]}[code];
 Object.assign(p,{age,power:skill,aim:skill,mass:skill,stamina:skill,fit:100});
 if(code==='SUR'){p.mood17.role=2;p.contract=1;p.week17=3.694}
 return {w,s,p,small:w.teams.c211,top:w.teams.c34,pool:w.teams.c32};
}
function release(w,s,p){
 s.roster.splice(s.roster.indexOf(p),1);
 delete p.mood17;delete p.rel21;delete p.week17;
 p.contract=0;p.free20=w.year;w.free.push(p);
}

test('Internationaal aanbod. Wachten, leeftijd en een terugkeer naar het eigen land kunnen de keuze veranderen',()=>{
 const {w,s,p,small}=dossier('MEX','pfx7s06-14');
 assert.equal(Q.overall(p),95);
 const highPay=1000;
 const paid=B.contract42(w,small,s,p,3);
 assert.equal(paid.willing,false);
 assert.ok(!D.response42(w,small,p,paid,highPay).agreed);
 w.year=4;release(w,s,p);
 const now=D.proposal(w,small,p,null);
 assert.equal(now.willing,false);assert.match(now.reason,/wacht/);
 assert.ok(!D.response42(w,small,p,now,highPay).agreed);
 assert.ok(D.proposal(w,{...small,code:p.nat},p,null).willing);
 assert.ok(D.proposal(w,small,{...p,age:34},null).willing);
 // Vary the duration without changing the player's age or surroundings.
 p.free20=1;
 const later=D.proposal(w,small,p,null);
 assert.ok(later.willing&&later.weekly<now.weekly);

 const other=dossier('AUS','p14kayns-19');
 other.w.year=4;release(other.w,other.s,other.p);
 const check=()=>D.proposal(other.w,other.pool,other.p,null);
 const firm=check();other.p.free20=1;
 assert.ok(!firm.willing&&!check().willing);assert.equal(check().weekly,firm.weekly);
});

test('Een grote sportieve stap terug blijft mogelijk voor de oorspronkelijke 90-plusser',()=>{
 const w=oudeBeginstand(23901),t={...w.teams.c32,id:'zelf42',name:'FC Voorbeeld'};
 w.teams[t.id]=t;
 const outlier=Object.values(w.teams).flatMap(x=>x.roster).find(a=>a.id==='p1xwvdro-7');
 assert.ok(Q.overall(outlier)>90&&D.persona20(outlier).ambition<.1);
 release(w,w.teams[outlier.mood17.club],outlier);
 assert.ok(D.proposal(w,t,outlier,null).willing);
});

test('Een ooit kleine club kan een topspeler overtuigen. Geringe ambitie op zich garandeert geen akkoord',()=>{
 const {w,s,p,top,pool}=dossier('MEX','pfx7s06-14');
 const t={...pool,id:'zelf42',name:'FC Voorbeeld'};
 w.teams[t.id]=t;
 const talk=()=>D.proposal(w,t,p,s);
 assert.ok(!talk().willing);
 const outlier=Object.values(w.teams).flatMap(x=>x.roster).find(a=>a.id==='ph45248-0');
 assert.ok(Q.overall(outlier)>90&&D.persona20(outlier).ambition<.1);
 release(w,w.teams[outlier.mood17.club],outlier);
 // Lamine Sow is in deze start eveneens een prof met geringe ambitie, maar past.
 assert.equal(D.proposal(w,t,outlier,null).willing,false);
 // Only current team, staff, reputation, finances and qualification
 // change. The original club id and birthplace stay the same.
 t.roster=t.roster.map((x,i)=>{
  const {power,aim,mass,stamina}=top.roster[i];
  return {...x,power,aim,mass,stamina};
 });
 Object.assign(t,{division:0,manager:top.manager,prestige:top.prestige,rep20:top.rep20,
  facilities:top.facilities,cash:top.cash});
 w.year=2;w.entries=[[t.id],[],[]];
 assert.ok(talk().willing);
 release(w,s,p);assert.ok(D.proposal(w,t,p,null).willing);
});

test('Een talent beoordeelt de echte trainingsmogelijkheden en de begeleiding van de trainer',()=>{
 const {w,s,p,small}=dossier('CAN','p1yhvglv-6');
 const offer=t=>D.proposal(w,t,p,s);
 const coach=n=>({...small,boss20:{...small.boss20,craft32:{...D.staff20(small),management:n,youth:n}}});
 assert.ok(offer(coach(99)).willing&&!offer(coach(1)).willing);
 assert.ok(offer({...small,facilities:{...small.facilities,training:9}}).willing);
 assert.equal(offer({...small,absent9:['training']}).willing,false);
});

test('Dezelfde beloning bij twee clubs. Een talent tekent voor de speeltijd en kan alleen echte tegenbiedingen gebruiken',()=>{
 for(const reverse of [false,true]){
  const {w,s,p,small,top}=dossier('SUR','p1b3j1e5-3');
  const clubs=reverse?[top,small]:[small,top];
  for(const t of clubs)t.cash=500000;
  const quote=t=>B.contract42(w,t,s,p,3,undefined,0);
  assert.ok(quote(small).share42>.75&&quote(top).share42<.01);
  const other=()=>D.agent28(w,clubs[1],p);
  assert.equal(other().offers,0);
  for(const t of clubs){
   const bid={fee:B.quote42(w,s,p,t).ask,weekly:5.5,sign:0,years:3,role:quote(t).role};
   assert.equal(B.submit42(w,t,s,p,bid).reason,'');
   if(t!==clubs[0])continue;
   assert.equal(other().offers,1);assert.equal(other().alternative,bid.weekly);
   t.cash=0;assert.equal(other().offers,0);t.cash=500000;
   w.crossBids42[0].authorized=false;assert.equal(other().offers,0);
   w.crossBids42[0].authorized=true;
  }
  assert.equal(w.crossBids42.length,2);
  w.day=w.crossBids42[0].due;B.settle42(w);
  assert.ok(small.roster.includes(p)&&!top.roster.includes(p)&&!s.roster.includes(p));
  assert.equal(p.week17,5.5);assert.equal(p.contract,3);
 }
});
