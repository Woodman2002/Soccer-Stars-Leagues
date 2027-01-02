import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_player_dialogue:A,world_deals:D,world_career:C,world_market:M,world_recruitment:R,
 world_abroad:B,world_finance:F}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_player_dialogue:U}=await engine('ui/game.js','ui/month.js');
const start=C.createWorld('c0',23901);
const copy=x=>JSON.parse(JSON.stringify(x));
function clubs(w){
 const t=w.teams.c0,s=w.teams.c1,p=s.roster.find(a=>a.id==='p6eu3n-3');
 const q=B.contract42(w,t,null,p,3);
 // Ajax probeert hem zelf te houden. PSV kan het hogere loon dragen.
 return {w,s,t,p,bid:{years:3,weekly:16,role:q.role,sign:q.fee}};
}
function fixture(){
 const w=structuredClone(start);w.day=86;
 return clubs(w);
}
function sign(kind){
 const {w,s,t,p,bid}=fixture();
 const reply=M.preBid42(w,t,s,p,kind?{...bid,pact49:kind}:bid);
 assert.ok(reply.deal,reply.reason);
 w.day=reply.due;
 assert.equal(M.resolvePre42(w).get(p.id).choice,'move');
 return {w,s,t,p,bid};
}
// Isolate the existing release and registration boundary. Leave the actual
// pre-contract, financial ledger and previously signed terms unchanged.
function arrive({w,s,t,p}){
 const before=t.cash;
 p.prior20={club:s.id,wage:p.week17,year:w.year};
 s.roster.splice(s.roster.indexOf(p),1);
 delete p.mood17;delete p.week17;
 w.free.push(p);p.contract=0;w.year++;w.day=0;
 M.arrivePre42(w);M.arrivePre42(w);
 assert.equal(t.cash,before);
 assert.equal(t.roster.filter(a=>a.id===p.id).length,1);
 assert.equal(w.summer42.length,0);
 assert.ok(!p.terms20.pact49);
}
test('Alleen een haalbaar aanbod kan een persoonlijke belofte bevatten. Loon, geld en bedenktijd blijven gelijk',()=>{
 const {w,s,t,p,bid}=fixture(),cash=t.cash;
 const send=(extra={})=>M.preBid42(w,t,s,p,{...bid,...extra});
 for(const pact49 of [null,'','guide','salary',['start','minutes']])assert.ok(send({pact49}).reason);
 const low=send({weekly:.001}),retry=send({weekly:.001,pact49:'minutes'});
 assert.ok(low.reason);
 assert.deepEqual(retry,low);
 const refused=send({role:0});
 assert.ok(refused.reason);
 assert.deepEqual(send({role:0,pact49:'start'}),refused);
 assert.equal(w.preBids42?.length||0,0);
 const one=send();
 assert.ok(one.deal);
 assert.ok(!w.preBids42[0].pact49&&S.validWorld(w));
 const two=send({pact49:'minutes'}),three=send({pact49:'start'});
 for(const x of [two,three]){
  assert.equal(x.due,one.due);
  assert.equal(x.clockScore49,one.score);
  assert.equal(x.deal.minimum,one.deal.minimum);
  assert.equal(x.deal.fee,one.deal.fee);
  assert.equal(x.deal.weekly,one.deal.weekly);
 }
 assert.equal(t.cash,cash);
 assert.equal(w.preBids42.length,1);
 assert.equal(w.preBids42[0].pact49,'start');
 assert.match(U.pendingPact49(w,t,w.preBids42[0]),/basisplaats/);
 assert.equal(U.pendingPact49(w,t,{...w.preBids42[0]}),'');
 assert.equal(U.pendingPact49(w,s,w.preBids42[0]),'');
 assert.equal(send().due,one.due);
 assert.ok(!w.preBids42[0].pact49&&!w.preBids42[0].pactFrom49);
 assert.ok(M.preDrop42(w,t,p.id));
 w.day=one.due;M.resolvePre42(w);
 assert.ok(!M.agreement14(w,p)&&!p.mood17.promise20&&!p.life20.pacts34);
});
test('Bewaarde voorstellen en toezeggers worden gecontroleerd. De afspraak gaat pas bij aansluiting lopen',()=>{
 const initial=fixture(),{w,s,t,p,bid}=initial,old=p.week17,cash=t.cash;
 const pending=M.preBid42(w,t,s,p,{...bid,pact49:'minutes'});
 assert.ok(pending.deal);
 function roundTrip(world,key){
  const saved=copy(world),x=saved[key][0];
  assert.ok(S.validWorld(saved));
  assert.equal(x.by32,t.boss20.id);
  assert.equal(x.pact49,'minutes');
  for(const diff of [{pact49:'transfer'},{pact49:null},{pactFrom49:null},{by32:''},
    {pactFrom49:{owner:true,name:'Eigenaar',ended:true}}]){
   saved[key][0]={...x,...diff};
   assert.equal(S.validWorld(saved),false);
  }
  saved[key][0]=x;
  assert.ok(S.validWorld(saved));
  return clubs(saved);
 }
 const next=roundTrip(w,'preBids42');
 next.w.day=pending.due;
 assert.equal(M.resolvePre42(next.w).get(p.id).choice,'move');
 const data=roundTrip(next.w,'summer42'),a=data.p;
 assert.ok(!a.mood17.promise20);
 assert.equal(a.week17,old);
 assert.equal(F.round9(cash-data.t.cash),bid.sign);
 assert.match(U.pendingPact49(data.w,data.t,data.w.summer42[0]),/minuten/);
 assert.equal(U.pendingPact49(data.w,data.s,data.w.summer42[0]),'');
 arrive(data);
 assert.equal(a.week17,bid.weekly);
 assert.deepEqual([a.mood17.promise20.goal,a.mood17.promise20.left],[A.goal49(bid.role),3]);
 for(let i=0;i<3;i++)D.relations21.check(data.w,data.t,a,'match',0,{minutes:0,available:90});
 assert.equal(a.life20.pacts34.length,1);
 assert.equal(a.life20.pacts34[0].kept,false);
 assert.equal(a.life20.pacts34[0].club,t.id);
 assert.ok(!a.mood17.promise20);
 const ordinary=sign();
 assert.ok(S.validWorld(copy(ordinary.w)));
 arrive(ordinary);
 assert.ok(!ordinary.p.mood17.promise20);
});
test('Trainer vertrekt vóór of na ondertekening. Het contract blijft staan, ook als de trainer terugkeert',()=>{
 for(const signed of [false,true]){
  const data=fixture(),{w,t,s,p,bid}=data;
  const answer=M.preBid42(w,t,s,p,{...bid,pact49:'start'});
  const decide=()=>{w.day=answer.due;assert.equal(M.resolvePre42(w).get(p.id).choice,'move')};
  if(signed)decide();
  const boss=t.boss20;
  t.boss20=w.teams.c3.boss20;A.handover(w,t);
  if(signed)assert.match(U.pendingPact49(w,t,w.summer42[0]),/Vervallen/);
  else assert.ok(!w.preBids42[0].pact49);
  t.boss20=boss;A.handover(w,t);
  if(!signed)decide();
  assert.ok(S.validWorld(copy(w)));
  arrive(data);
  assert.ok(!p.mood17.promise20);
  assert.equal(p.week17,bid.weekly);
  if(signed){
   const [event]=p.life20.pacts34;
   assert.ok(event.cancelled);
   assert.equal(event.season,w.year-1);
   assert.equal(event.coach,boss.id);
  }else assert.ok(!p.life20.pacts34);
 }
});
test('AI en eigenaar kunnen dezelfde begeleiding bieden. Een belofte van de eigenaar overleeft een trainerswissel',()=>{
 for(const owner of [false,true]){
  const w=structuredClone(start);w.day=86;
  const t=w.teams.c17,s=w.teams.c2,p=s.roster.find(a=>a.id==='p1owife6-7');
  const choice=R.preCandidate42(w,t,s,p,R.report9(w,t,p),R.recruitmentNeed(t,R.view14(w,t)));
  assert.equal(choice.bid.pact49,'guide');
  if(owner){
   t.owner20='Consortium';
   const price=D.shareQuote22(w,t,51).ask;
   D.payPrivate21(w,price+6500,'Loopbaan','c1');
   D.tradeOwner21(w,t,51,price);
   assert.equal(w.owner21.active,t.id);
  }
  const desk=owner?D.office42(w,t):w;
  const result=M.preBid42(desk,t,s,p,choice.bid);
  assert.ok(result.deal,result.reason);
  assert.equal(w.preBids42[0].pactFrom49.owner,owner);
  w.day=result.due;
  assert.equal(M.resolvePre42(w).get(p.id).choice,'move');
  assert.equal(w.summer42[0].pact49,'guide');
  if(owner){t.boss20=w.teams.c3.boss20;A.handover(w,t)}
  arrive({w,t,s,p});
  const a=p.mood17.promise20;
  assert.equal(a.kind,'guide');assert.equal(a.coach,t.boss20.id);
  assert.equal(!!a.owner49,owner);
  D.relations21.check(w,t,p,'training');
  const [event]=p.life20.pacts34;
  assert.ok(event.kept);
  assert.equal(event.coach,owner?'me':t.boss20.id);
 }
});
test('De speler weegt eerder getekende plannen en de situatie van volgend seizoen mee',()=>{
 const {w,t}=sign('start'),p=w.teams.c2.roster.find(a=>a.id==='p1owife6-7');
 w.day=172;
 const future=A.summerPlan49(w,t,p);
 assert.ok(future.guide);
 assert.deepEqual(future.others.map(a=>a.kind),['start']);
 const d={role:2,share42:.25,weekly:2,years:3,summerPlan49:future};
 const busy=A.judge49(t,p,d,'start');
 const free=A.judge49(t,p,{...d,summerPlan49:{...future,others:[]}},'start');
 assert.ok(busy.credibility<free.credibility);
 // 24 nu, 25 bij aansluiting. Leeftijd en opleidingsroute van vandaag
 // geven geen recht om hem dan nog een jeugdplan voor te spiegelen.
 p.age=24;p.birth.year-=4;
 assert.equal(A.summerPlan49(w,t,p).age,25);
 assert.ok(!A.pactChoices49(w,t,p,A.summerPlan49(w,t,p)).includes('guide'));
});
test('Geen universeel voordeel. Twee AI-dossiers, dezelfde prijs, tegengestelde beoordeling',()=>{
 for(const [to,from,id,kind,direction] of [['c10','c1','p10dn6k-6','minutes',-1],['c11','c3','p1prsh40-8','guide',1]]){
  const w=structuredClone(start);w.day=86;
  const t=w.teams[to],s=w.teams[from],p=s.roster.find(a=>a.id===id);
  const {bid}=R.preCandidate42(w,t,s,p,R.report9(w,t,p),R.recruitmentNeed(t,R.view14(w,t)));
  const terms={...bid};delete terms.pact49;
  const plain=M.preCheck42(w,t,s,p,terms),planned=M.preCheck42(w,t,s,p,{...terms,pact49:kind});
  assert.equal(Math.sign(planned.score-plain.score),direction);
  assert.equal(planned.deal.minimum,plain.deal.minimum);
  assert.equal(planned.deal.fee,plain.deal.fee);
 }
});
test('Ook een buitenlandse speler kan hier een plan krijgen. Een externe werkgever zonder kleedkamer kan het niet bieden',()=>{
 const {w,t}=fixture();
 const s=B.employer42(w,'extGER'),p=s.roster.find(x=>x.id==='p12jjkfb-16');
 const q=B.contract42(w,t,null,p,3),bid={weekly:q.weekly,sign:q.fee,years:3,role:q.role};
 assert.ok(M.preBid42(w,t,s,p,{...bid,pact49:'minutes'}).deal);
 assert.ok(S.validWorld(copy(w)));
 const a=t.roster.find(x=>x.id==='p11iec7e-1');a.contract=1;
 const d=B.contract42(w,s,null,a,3),offer={weekly:d.weekly,sign:d.fee,years:3,role:d.role};
 assert.ok(M.preCheck42(w,s,t,a,offer).deal);
 assert.match(M.preCheck42(w,s,t,a,{...offer,pact49:'minutes'}).reason,/belofte/);
});
