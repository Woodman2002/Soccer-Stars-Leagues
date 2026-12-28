import {oudeBeginstand} from './beginstand.mjs';
// p13swuhv-0 is de vrije speler met rating 60 uit de oude opening.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_deals:D,world_emergency:E,world_finance:F,world_market:M,
 world_prices:P,world_recruitment:R,world_training:T,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);

function stable(p){
 Object.assign(p,{contract:3,age:23,fit:100,injuredUntil:0,suspended20:0});
 delete p.exit20;delete p.available20;delete p.terms20;
 p.mood17.state=0;delete p.mood17.request;
}
function desk(){
 const w=structuredClone(sample),t=w.teams.c34;
 t.roster.splice(8);
 t.roster.forEach(stable);
 assert.equal(t.roster.length,8);
 t.cash=3000;
 Object.assign(t.board20,{risk:.01,patience:.95,ambition:.99,immediate:.99,finance:.4});
 w.day=22;
 w.fixtures=[{day:23,type:'league',h:t.id,a:'c35'}];
 return {w,t};
}

test('Twee of drie verkopen samen kosten de bank voor morgen, ook met vijf inzetbare basisspelers',()=>{
 const {w,t}=desk(),p=t.roster.at(-1),buyer=w.teams.c1;
 const offers=(left,fee)=>new Map(t.roster.slice(left).map(q=>
  [q.id,{buyer,best:{seller:t,p:q,fee:q===p?fee:1,deal:{options20:{}}}}]));
 assert.equal(P.clause28(p),Infinity);
 assert.equal(D.canRelease11(w,t,p),true);
 assert.equal(D.combinedSale42(w,t,p,offers(7,1)),true);
 for(const left of [6,5]){
  for(const fee of [0,1]){
   const bids=offers(left,fee);
   assert.equal(D.releaseRisk42(w,t,p,bids).available,left);
   assert.equal(D.combinedSale42(w,t,p,bids),false);
  }
 }
 // The decision is advice to the selling AI. A human can accept the risk.
 for(const who of ['trainer','eigenaar']){
  if(who==='trainer')w.club=t.id;
  else w.owner21={active:t.id};
  assert.ok(D.controls42(w,t));
  assert.equal(D.combinedSale42(w,t,p,offers(5,1)),true);
  assert.equal(R.mandate14(w,t),false);
  w.club='c0';delete w.owner21;
 }
 assert.equal(D.controls42(w,t),false);
 assert.equal(D.combinedSale42(w,t,p,offers(5,1)),false);
 p.exit20=700;
 assert.equal(D.combinedSale42(w,t,p,offers(5,700)),true);
 delete p.exit20;
 // Same deadline and head count. The only difference between the two
 // offers is the actual fee. No exit clause and no financial distress.
 Object.assign(t.board20,{finance:.98,risk:.08,ambition:.7,patience:.8,immediate:.43});
 const large=Math.round(Q.value(p)*2);
 assert.equal(D.combinedSale42(w,t,p,offers(6,1)),false);
 assert.equal(D.combinedSale42(w,t,p,offers(6,large)),true);
 t.cash=-300;
 Object.assign(t.board20,{finance:.95,risk:.95,ambition:.2,immediate:.2});
 p.available20=w.year;
 assert.equal(D.combinedSale42(w,t,p,offers(5,large)),true);
 assert.equal(t.roster.length,8);
});

// Start with four deals already signed. Use the actual deposit and handover
// so the forecast can be checked against the very same players after delivery.
function signed(){
 const {w,t}=desk();
 w.day=126;
 const incoming=[w.teams.c2,w.teams.c3].map(s=>s.roster.at(-1));
 const outgoing=t.roster.slice(-2);
 function record(s,b,p){
  stable(p);
  const row={from:s.id,to:b.id,id:p.id,name:p.name,year:w.year,day:w.day,start:164,
   years:2,weekly:2.71,role:2,signing:1,fee:8,options20:{}};
  assert.ok(F.reserve14(w,b,row.fee+row.signing,row));
  (w.forward14??=[]).push(row);
 }
 record(t,w.teams.c4,outgoing[0]);record(t,w.teams.c5,outgoing[1]);
 record(w.teams.c2,t,incoming[0]);record(w.teams.c3,t,incoming[1]);
 const book=M.commitments14(w,t);
 assert.equal(book.incoming.length,2);
 assert.equal(book.outgoing.length,2);
 w.day=163;
 assert.equal(M.windowOpen(w),false);
 assert.equal(M.windowOpen(w,'free'),true);
 assert.equal(R.watchCover42(w,t),false);
 return {w,t,incoming,outgoing};
}

test('De twee vastgelegde aanwinsten zijn na overschrijving op dag 164 nog geblesseerd of geschorst',()=>{
 for(const cause of ['blessure','schorsing','hersteld','speelgerechtigd']){
  const {w,t,incoming,outgoing}=signed();
  const ready=cause==='hersteld'||cause==='speelgerechtigd';
  const first=ready?168:165;
  w.fixtures=[{day:first,type:'league',h:t.id,a:'c35'}];
  for(const p of incoming){
   if(cause==='schorsing'||cause==='speelgerechtigd')p.suspended20=ready?first:first+1;
   else T.health21.injury(w,p,{days:ready?2:23},w.teams[p.mood17.club]);
  }
  assert.equal(R.squad42(w,t).available,8);
  assert.equal(R.squad42(w,t,'window').available,6);
  assert.equal(R.watchCover42(w,t),!ready,cause);
  const another=t.roster[0];
  assert.equal(D.releaseRisk42(w,t,another).available,ready?7:5);
  assert.equal(D.combinedSale42(w,t,another),ready);
  if(!ready)assert.ok(R.attention14(w,t,'markt'));
  w.day=164;
  M.processForward14(w);
  assert.equal(M.commitments14(w,t).incoming.length,0);
  assert.equal(t.roster.length,8);
  assert.ok(outgoing.every(p=>!t.roster.includes(p)));
  assert.ok(incoming.every(p=>t.roster.includes(p)&&!E.playable(w,t,p)));
  if(!ready){
   assert.ok(R.watchCover42(w,t));
   assert.ok(R.attention14(w,t,'markt'));
  }
  w.day=first;
  assert.equal(t.roster.filter(p=>E.playable(w,t,p)).length,ready?8:6);
  assert.equal(R.watchCover42(w,t),!ready,cause);
 }
});

test('Zonder eerder duel bepaalt de inschrijfdag van de nieuwe zomer of de schorsing de bank raakt',()=>{
 const {w,t,incoming}=signed();
 w.fixtures=[];
 const entry=R.squad42(w,t,1).day+17;
 for(const p of incoming)p.suspended20=entry+1;
 for(const day of [150,159,162,163]){
  w.day=day;
  assert.equal(R.watchCover42(w,t),true);
  assert.equal(R.attention14(w,t,'markt'),true);
 }
 for(const p of incoming)p.suspended20=entry;
 assert.equal(R.watchCover42(w,t),false);
});

test('In het gesloten venster kan een vrije reserve van 60 naast vijf of zes spelers van 78 tekenen',()=>{
 for(const [day,size] of [[34,5],[88,6],[66,7]])for(const room of [0,20]){
  const w=oudeBeginstand(23901),t=w.teams.c34;
  t.roster.splice(size);
  for(const p of t.roster)Object.assign(p,{power:78,aim:78,mass:78,stamina:78,fit:100,contract:3,
   age:26,profile:'Anker',potential:78,confidence:85,week17:Q.scale11(78)});
  w.day=day;
  w.fixtures=[1,3,8,13,17].map(n=>({day:day+n,type:'league',h:t.id,a:'c35'}));
  if(size===7){T.health21.injury(w,t.roster.at(-1),{days:75},t);assert.equal(R.squad42(w,t).available,6)}
  // Eén kandidaat uit de echte opening van 23901. Geen andere kopers,
  // geprogrammeerde scout of opgelegde vraagprijs.
  w.free=w.free.filter(x=>x.id==='p13swuhv-0');
  const p=w.free[0];
  assert.equal(Q.overall(p),60);
  w.teams={c0:w.teams.c0,c34:t};w.teams.c0.roster=[];w.globe20.nations={};
  const pay=F.shortTerm42(w,t),reserved=F.dueNow42(w,t)+pay.total-F.payCoverage42(w,t,pay);
  t.cash=reserved+room;
  t.policy21={...t.policy21,cap:52*(F.wagePlan10(w,t).weekly+3.5)};
  const n=R.recruitmentNeed(t,R.depth12(w,t));
  assert.equal(n.q,78);
  assert.ok(n.coverPlan.reference<n.q);
  assert.ok(R.watchCover42(w,t)&&R.attention14(w,t,'markt'));
  assert.ok(!M.windowOpen(w)&&M.windowOpen(w,'free'));
  R.recruitBetweenSeasons(w,()=>.999,true);
  assert.equal(t.roster.includes(p),room>0);
  assert.equal(w.free.includes(p),room===0);
  assert.equal(t.roster.length,size+Number(room>0));
  if(room){
   assert.equal(p.mood17.role,2);
   assert.ok(p.week17>0&&p.week17<=3.5);
   assert.ok(t.cash>=reserved+pay.weeks*p.week17);
   assert.ok(E.playable(w,t,p));
  }else{
   assert.equal(t.cash,reserved);
   assert.ok(!w.tenders28?.some(x=>x.buyer===t.id));
  }
 }
});
