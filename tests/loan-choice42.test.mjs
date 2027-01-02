import {oudeBeginstand} from './beginstand.mjs';
// Behoud de onderlinge huurafweging op de toenmalige selecties.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R,world_abroad:A,core_players:Q}=await engine();

test('Verhuur – extra minuten zijn geen loonbesparing. Loonnood en aantoonbare ontwikkelruimte tellen wel',()=>{
 const w=C.createWorld('c0',23901),{c137:owner,c156:t}=w.teams;
 // Bianchi has no projected gain at the start. Only an observed year
 // of improvement can change the club's estimate in this comparison.
 const p=owner.roster.find(x=>x.id==='p101uw5m-2');
 assert.ok(D.potential12(w,owner,p).estimate<=Q.overall(p));
 assert.ok(R.view14(w,owner).wageRoom>0&&!D.recoverySale11(w,owner));
 const fee=(gain,share=1,option=false)=>L.loanFee12(w,p,share,option,owner,t,
  {pathway:{gain,prospect:gain,home:.15}});
 const full=fee(0);
 assert.ok(full>0);
 assert.equal(fee(.8),full);
 assert.equal(fee(.8,.5),fee(0,.5));
 assert.ok(fee(.8,.5)>full);
 assert.ok(fee(.8,1,true)>full);
 const cash=owner.cash,unpaid=fee(.8,0);
 owner.cash=-1;
 assert.ok(fee(.8)<full);
 assert.equal(fee(.8),fee(0));
 assert.equal(fee(.8,0),unpaid);
 owner.cash=cash;
 const rating=Q.overall(p);
 p.development=[{before:rating-3,after:rating,minutes:900}];
 assert.ok(D.potential12(w,owner,p).estimate>Q.overall(p));
 assert.ok(fee(.8)<fee(0));
});

test('Buitenlandse verhuurder – het loonaandeel dat hij elders nog draagt telt mee',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c156;
 const owner=A.schools42(w).find(s=>s.id==='extBRA');
 const p=owner.roster.find(x=>!x.young42&&x.contract>=2);
 const fee=()=>L.loanFee12(w,p,1,false,owner,t,{pathway:{home:.2,gain:0,prospect:0}});
 owner.receipts42=A.tuition(owner)+52*owner.roster.reduce((s,x)=>s+(x.young42?0:Q.wage(x)),0)+1;
 owner.cash=1;
 const normal=fee();
 owner.outgoing42=[{id:'uitgeleend',weekly:Q.wage(p),share:1}];
 assert.equal(fee(),normal);
 owner.outgoing42[0].share=0;
 assert.ok(fee()<normal);
});

test('Een scout kan de huurder overtuigen zonder de minutenraming van speler en verhuurder te veranderen',()=>{
 const w=C.createWorld('c0',23901),{c137:owner,c156:t}=w.teams;
 const p=owner.roster.find(x=>x.id==='pyxwhdq-6');
 const review=level=>L.review42(w,owner,t,p,{...R.report9(w,t,p),
  aim:level,power:level,mass:level,stamina:level});
 const low=review(53),high=review(86);
 assert.ok(low.chance<high.chance);
 assert.deepEqual(high.pathway,low.pathway);
 assert.equal(high.pathway.minutesAway,R.minutes42(w,t,p,undefined,'now').minutes);
 assert.equal(low.pathway.minutesHome,R.minutes42(w,owner,p,undefined,'now').minutes);
 assert.equal(L.loanFee12(w,p,1,false,owner,t,high),L.loanFee12(w,p,1,false,owner,t,low));
});

test('Na een verloren huurbod vergelijkt de club de tweede huur met de nog haalbare vaste aanstelling',()=>{
 const seed=oudeBeginstand(23901);
 // Jan's day-zero record in career 23901 before the free market changed.
 // The scenario needs a specific willing alternative, regardless of intake.
 seed.free=[{id:'p1twaqec-4',name:'Jan Wojciechowski',nat:'POL',age:30,fit:100,contract:0,starts:0,
  power:72,aim:68,mass:73,stamina:72,profile:'Allrounder',potential:71,birth:{key:519,year:1996},exposure42:2862}];
 // Ajax can outbid Palermo for the same player with its opening funds.
 // Retain the former Schalke comparison too. Palermo now narrowly wins it.
 for(const state of ['Schalke','beschikbaar','elders','loon','reservering']){
  const w=structuredClone(seed),{c137:owner,c156:buyer,c84:other}=w.teams;
  const rival=state==='Schalke'?w.teams.c87:w.teams.c2;
  if(state==='Schalke')rival.cash=2307.519;
  for(const t of Object.values(w.teams))if(![owner,buyer,rival,other].includes(t))t.insolvent22=true;
  const first=owner.roster.find(p=>p.id==='pyxwhdq-6');
  const second=other.roster.find(p=>p.id==='pvsdesk-5');
  const [free]=w.free;
  first.available20=w.year;
  const depth=R.view14(w,buyer),need=R.recruitmentNeed(buyer,depth);
  const report=R.report9(w,buyer,free);
  const deal=D.aiDeal(w,buyer,free,null,0,0,{},0,report);
  const fixed={p:free,seller:null,fee:0,deal,fit:R.recruitScore(buyer,report,0,need),reserve:0,wageRoom:depth.wageRoom};
  assert.ok(R.stillPossible42(w,buyer,fixed));
  const order=(players,choices=[])=>({seen:new Set(players.map(x=>x.id)),pledged:new Set(),held:0,heldPay:0,choices});
  const orders=new Map([[buyer,order([first,second],[fixed])],[rival,order([first])]]);
  const desk=D.loanSearch42(w),leaders=[];
  for(const [club,options] of orders){
   const d=R.view14(w,club);
   const bids=desk.shortlist(club,d,R.recruitmentNeed(club,d),options);
   assert.equal(bids[0]?.p.id,first.id);
   leaders.push(bids[0].player+bids[0].ownerScore);
   if(club===buyer){
    assert.equal(bids[1]?.p.id,second.id);
    assert.ok(bids[0].score>fixed.fit&&fixed.fit>bids[1].score);
   }
   options.discussed=new Set(bids.map(b=>b.p.id));
  }
  if(state==='Schalke'){
   assert.ok(leaders[0]>leaders[1]);
   const cash=buyer.cash;
   desk.settle(orders);
   assert.ok(buyer.roster.includes(first)&&first.loan.owner===owner.id);
   assert.ok(w.free.includes(free)&&other.roster.includes(second));
   assert.equal(buyer.cash,cash-first.loan.fee);
   assert.equal(w.deals.filter(x=>x.to===buyer.id).length,1);
   continue;
  }
  assert.ok(leaders[1]>leaders[0]);
  // Conditions change between discussing the options and awarding the loans.
  if(state==='elders')w.free.splice(w.free.indexOf(free),1);
  if(state==='loon')fixed.deal.weekly=.01;
  if(state==='reservering')fixed.reserve=buyer.cash;
  const viable=state==='beschikbaar',cash=buyer.cash;
  assert.equal(R.stillPossible42(w,buyer,fixed),viable);
  desk.settle(orders);
  assert.ok(rival.roster.includes(first)&&first.loan.owner===owner.id);
  assert.equal(buyer.roster.includes(free),viable,state);
  assert.equal(buyer.roster.includes(second),!viable,state);
  assert.equal(other.roster.includes(second),viable);
  assert.equal(buyer.cash,cash-(viable?deal.fee:second.loan.fee));
  assert.equal(w.deals.filter(x=>x.to===buyer.id).length,1);
 }
});

test('Buitenlandse verhuurder betaalt tot dag 26 zelf. Zijn raming klopt ook met een ouder huurregister',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c156;
 const owner=A.schools42(w).find(s=>s.id==='extBRA');
 const p=owner.roster.find(x=>!x.young42&&x.contract>=2);
 const start=26,share=.65,weekly=Q.wage(p);
 w.day=172;
 const full=A.preRoom42(w,owner).closing;
 owner.roster.splice(owner.roster.indexOf(p),1);
 t.roster.push(p);
 p.loan={owner:owner.id,outside42:true,year:w.year,start,share};
 owner.outgoing42=[{id:p.id,start,weekly,share}];
 const projected=A.preRoom42(w,owner).closing;
 const saved=weekly*52*share*(1-D.portion11(w,start));
 assert.ok(Math.abs((projected-full)-saved)<.0011);
 const legacy=structuredClone(w),prior=A.schools42(legacy).find(s=>s.id===owner.id);
 delete prior.outgoing42[0].start;
 assert.equal(A.preRoom42(legacy,prior).closing,projected);
 assert.ok(A.return42(w,t,p));
 assert.equal(A.preRoom42(w,owner).closing,projected);
});
