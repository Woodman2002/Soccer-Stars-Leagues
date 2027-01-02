import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_player_dialogue:A,world_deals:D,world_career:C,world_market:M,world_recruitment:R,
 world_incoming:I,world_prices:P}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_player_dialogue:U}=await engine('ui/game.js','ui/month.js');
const original=C.createWorld('c0',123);
function example(i=0){
 const w=structuredClone(original),t=w.teams.c0,p=t.roster[i];
 p.contract=1;t.cash=8766.396;
 const base=D.proposal(w,t,p,t,3,D.fitRole(t,p));
 const quote=pact49=>D.negotiate20(w,t,p,base,pact49?{pact49}:{});
 return {w,t,p,base,quote};
}
function signed(kind='minutes',i=0){
 const {w,t,p,quote}=example(i);
 const q=quote(kind);
 assert.ok(q?.willing);
 const x=A.snapshot(q,q.weekly);
 assert.equal(A.respond(w,t,p,t.id,'offer',x).phase,'agreed');
 assert.ok(M.renew(w,p.id,x.years,x.role,x.weekly,x.flags));
 return {w,t,p,q,x};
}
function game(w,t,p,minutes,injured=false){
 w.day++;
 D.relations21.check(w,t,p,'match',minutes/90,{minutes,available:90,started:minutes>=45,injured});
}
test('Vrijwillige belofte blijft een voorstel tot ondertekening en verandert geen geldgrens',()=>{
 const {w,t,p,quote}=example();
 const opt=quote('minutes'),regular=quote();
 assert.deepEqual([opt.minimum,opt.weekly,opt.fee,opt.willing],[regular.minimum,regular.weekly,regular.fee,regular.willing]);
 assert.equal(quote('guide'),null);
 assert.equal(quote('salary'),null);
 const x=A.snapshot(opt,opt.weekly),y=A.snapshot(regular,regular.weekly);
 assert.equal(x.flags.pact49,'minutes');
 assert.equal(A.respond(w,t,p,t.id,'offer',x).phase,'agreed');
 assert.equal(A.ready(w,t,p,t.id,y),false);
 assert.ok(!p.mood17.promise20&&S.validWorld(w));
 assert.equal(M.renew(w,p.id,y.years,y.role,y.weekly,y.flags),false);
 const restored=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(restored));
 assert.equal(M.renew(restored,p.id,x.years,x.role,x.weekly,x.flags),true);
 const player=restored.teams.c0.roster[0],a=player.mood17.promise20;
 assert.deepEqual([a.kind,a.left,a.goal,a.count14],['minutes',3,Math.ceil(D.target17[x.role]*270),t.roster.length]);
 assert.ok(!player.terms20.pact49&&S.validWorld(restored));
 assert.deepEqual(A.pactChoices49(restored,restored.teams.c0,player),[]);
 a.priority49=2;assert.equal(S.validWorld(restored),false);
 t.playerTalk34[0].offer.flags.pact49='onbekend';assert.equal(S.validWorld(w),false);
 const plain=signed(null);
 assert.ok(!plain.p.mood17.promise20);
});
test('Een hoger bod of een belofte opent geen geblokkeerde rol en wist geen sportieve eis',()=>{
 const {w,t,p,base}=example();
 for(const kind of ['minutes','start']){
  const role=D.proposal(w,t,p,t,3,1);
  assert.ok(role.reason);
  const a=D.negotiate20(w,t,p,role,{pact49:kind});
  assert.equal(a.reason,role.reason);assert.equal(a.willing,false);
  const refusal={...base,willing:false,sporting41:'refused',reason:'Hij wil hogerop.'};
  const b=D.negotiate20(w,t,p,refusal,{pact49:kind});
  assert.equal(b.willing,false);assert.equal(b.reason,refusal.reason);
 }
});
test('Alleen het verschil met het verwachte perspectief telt bij vergelijking van twee haalbare pakketten',()=>{
 const {w,t,p,quote}=example();
 const d={...quote('minutes'),share42:.55,credibility42:1};
 const value=()=>D.package42(t,p,d).score;
 const regular=()=>D.package42(t,p,{...d,options20:{}}).score;
 const neutral=value();
 assert.ok(Number.isFinite(neutral));
 t.boss20.words14=9;p.life20.trust=90;
 const trusted=value();
 assert.ok(trusted>neutral);
 d.share42=1;assert.equal(value(),regular());
 d.share42=.55;
 t.salaryDue22=500;
 assert.ok(value()<trusted);
 delete t.salaryDue22;t.boss20.words14=-9;p.life20.trust=10;
 p.life20.pacts34=[{club:t.id,coach:t.boss20.id,kind:'minutes',kept:false}];
 assert.ok(value()<neutral&&value()<regular());
});
test('Beschikbaarheid, gemiste minuten en eerdere ervaringen wegen mee bij de evaluatie',()=>{
 const result=(minutes,interrupted=false)=>{
  const {w,t,p}=signed(),old=p.life20.trust;
  if(interrupted){
   game(w,t,p,0,true);
   assert.equal(p.mood17.promise20.left,3);
  }
  for(const n of minutes)game(w,t,p,n);
  assert.ok(!p.mood17.promise20);
  assert.equal(p.life20.pacts34.length,1);
  assert.equal(p.life20.pacts34[0].games49,3);
  return [p.life20.trust-old,p.rel21.review.kept,p.mood17.state,p.life20.pacts34[0]];
 };
 const kept=result([90,90,90]),missed=result([0,0,0]),almost=result([90,90,33]),injured=result([0,0,0],true);
 assert.ok(kept[0]>0&&kept[1]);
 assert.ok(missed[0]<injured[0]&&injured[0]<almost[0]);
 assert.ok(missed[2]>almost[2]&&!almost[1]);
 assert.equal(injured[3].interrupted14,true);
});
test('Begeleiding en basisplaats volgen dezelfde kleedkamer, ook bij trainerswissel',()=>{
 const {w,t,p}=signed('guide',1);
 D.relations21.check(w,t,p,'training');
 assert.equal(p.rel21.review.kept,true);
 const start=signed('start');
 game(start.w,start.t,start.p,80);
 assert.equal(start.p.rel21.review.kept,true);
 const changed=signed('start');
 changed.t.boss20.id='ander';
 A.handover(changed.w,changed.t);
 assert.equal(changed.p.life20.pacts34[0].cancelled,true);
 assert.equal(changed.p.mood17.promise20,undefined);
});
test('AI doet zowel gewone voorstellen als passende toezeggingen bij verschillende startwaarden',()=>{
 const forms=new Set(),offers=new Set();
 for(const seed of [123,23901]){
  const w=C.createWorld('c0',seed);
  for(const t of Object.values(w.teams).slice(1,35)){
   for(const p of t.roster.filter(x=>x.contract<4)){
    const row=D.retention20(w,t,p);
    if(!row.retain)continue;
    const d=D.renewPlan20(w,t,p,row);
    if(!d)continue;
    const kind=d.options20?.pact49;
    forms.add(kind||'none');
    if(kind){
     assert.ok(A.pactChoices49(w,t,p).includes(kind));
     assert.ok(A.snapshot(d,d.weekly)?.flags.pact49===kind);
    }
   }
   for(const p of w.free.slice(0,10)){
    const d=D.aiDeal(w,t,p,null,0,0,{},0,R.report9(w,t,p),{});
    if(d)offers.add(d.options20?.pact49||'none');
   }
  }
 }
 assert.deepEqual([...forms].sort(),['guide','minutes','none','start']);
 assert.ok(offers.has('none')&&offers.size>1);
});

test('Een bestaande afspraak blokkeert geen gewoon contract en kan nooit dubbel worden vastgelegd',()=>{
 const {w,t,p}=signed();
 const active=p.mood17.promise20;
 w.day++;
 const next=D.proposal(w,t,p,t,4,p.mood17.role);
 assert.equal(D.negotiate20(w,t,p,next,{pact49:'start'}),null);
 const normal=D.negotiate20(w,t,p,next,{});
 assert.ok(normal);
 D.sign17(p,t,w,normal);
 assert.equal(p.mood17.promise20,active);
 assert.equal(p.life20.pacts34?.length??0,0);
});
test('Een AI-coach kan zelf een mentor voorstellen, de leerling mag bedanken',()=>{
 const w=structuredClone(original);
 let n=0;
 for(const t of Object.values(w.teams).slice(1,70)){
  for(const p of t.roster){
   if(p.age>24||p.contract>=4||!D.relations21.mentor(t,p))continue;
   const d=D.retention20(w,t,p),offer=d.retain&&D.renewPlan20(w,t,p,d);
   if(offer?.options20?.pact49!=='guide')continue;
   D.sign17(p,t,w,offer);
   assert.equal(p.mood17.promise20.kind,'guide');
   n++;break;
  }
 }
 assert.ok(n>0);
 D.relations21.day(w);
 const approached=Object.values(w.teams).flatMap(t=>t.roster).filter(p=>p.mood17?.promise20?.offered49);
 assert.ok(approached.some(p=>p.rel21.mentor));
 const trust=approached.map(p=>p.life20.trust);
 D.relations21.day(w);
 assert.deepEqual(approached.map(p=>p.life20.trust),trust);
});
test('Herhaalde toezeggingen over vijftien seizoenen blijven begrensd, ook bij afwisseling van trainer en uitkomst',()=>{
 // Exercise the real signature, match verdict and handover repeatedly.
 // The contract and minutes are controlled inputs. This is not a league simulation.
 const {w,t,p,quote}=example(1);
 const deal=quote('minutes');
 assert.ok(deal);
 const marker=new Set();
 for(let season=1;season<=15;season++){
  w.year=season;w.day=0;
  if(season%4===0){
   t.boss20.id='coach-'+season;
   A.handover(w,t);
  }
  D.sign17(p,t,w,deal);
  assert.equal(p.mood17.promise20.left,3);
  assert.equal(p.mood17.promise20.coach,t.boss20.id);
  if(season%3===0)game(w,t,p,0,true);
  for(let i=0;i<3;i++)game(w,t,p,season%2?90:0);
  assert.equal(p.rel21.review.kept,!!(season%2));
  marker.add(p.rel21.review.kept);
  assert.equal(p.life20.pacts34.length,Math.min(season,12));
  assert.equal(p.life20.pacts34[0].year,season);
  assert.ok(p.life20.trust>=0&&p.life20.trust<=100);
  assert.ok(Math.abs(t.boss20.words14)<=10&&A.validate(w));
  assert.ok(!p.mood17.promise20);
 }
 assert.equal(marker.size,2);
 assert.equal(p.life20.pacts34.at(-1).year,4);
});

const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function buy(w,t){
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
}
test('Na een wijziging van de belofte moet de speler opnieuw instemmen met het bod op zijn club',async()=>{
 const w=structuredClone(original),t=w.teams.c0,s=w.teams.c26,p=s.roster.find(a=>a.id==='p1uheia2-0');
 const fee=P.askingPrice(w,s,p,0,t);
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,s,3,D.fitRole(t,p)),{pact49:'minutes'});
 const x=A.snapshot(q,q.weekly),y={...x,flags:{...x.flags,pact49:'start'}};
 const bid=o=>M.offer(w,s.id,p.id,fee,o.years,0,o.role,o.weekly,o.flags);
 assert.equal(A.respond(w,t,p,s.id,'offer',x).phase,'agreed');
 assert.ok(!bid(y)&&!bid({...x,flags:{sign28:x.flags.sign28}}));
 assert.equal(A.respond(w,t,p,s.id,'offer',y).phase,'agreed');
 assert.ok(!bid(x)&&bid(y));
 y.flags.pact49='minutes';
 const test=await restore(w),o=test.offers[0];
 assert.equal(o.flags.pact49,'start');
 assert.match(U.pendingPact49(test,test.teams.c0,o),/basisplaats/);
 assert.equal(U.pendingPact49(test,test.teams.c26,o),'');
 assert.ok(!p.mood17?.promise20);
 test.day=o.due;M.settleOffers(test);
 assert.equal(test.teams[t.id].roster.find(a=>a.id===p.id)?.mood17.promise20?.kind,'start');
});
test('Een vrije AI-aanwinst houdt de afspraak door de bedenktijd, een opslag en de eindbeoordeling heen',async()=>{
 const w=structuredClone(original),t=w.teams.c3,p=w.free.find(a=>a.id==='p1wdhxvq-0');
 const deal=D.aiDeal(w,t,p,null,0,0,{},0,R.report9(w,t,p),{});
 assert.equal(deal.options20.pact49,'minutes');
 assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal},true));
 const saved=await restore(w),row=saved.tenders28[0];
 assert.equal(row.deal.options20.pact49,'minutes');
 saved.day=row.due;M.resolve28(saved,true);M.resolve28(saved,true);
 const players=saved.teams[t.id].roster.filter(a=>a.id===p.id);
 assert.equal(players.length,1);
 assert.equal(players[0].mood17.promise20.kind,'minutes');
 assert.equal(players[0].mood17.promise20.goal,A.goal49(row.deal.role));
 assert.ok(!players[0].terms20.pact49&&S.validWorld(saved));
});
test('Een tegenprijs van de menselijke verkoper laat de begeleiding door de AI-koper intact',async()=>{
 const w=structuredClone(original),s=w.teams.c0,t=w.teams.c2,p=s.roster.find(a=>a.id==='plyrtrc-6');
 const fee=Math.round(P.buyerLimit28(w,t,p)*.5);
 const deal=D.aiDeal(w,t,p,s,fee,0,{},fee,R.report9(w,t,p),{});
 assert.equal(deal.options20.pact49,'guide');
 I.submit28(w,t,{seller:s,p,fee,deal});
 assert.equal(w.incoming.deal17.options20.pact49,'guide');
 assert.ok(I.counterInterest(w,fee+1));
 const test=await restore(w),offer=M.saleQuote(test,p.id);
 assert.equal(offer.price,fee+1);assert.equal(offer.deal.options20.pact49,'guide');
 assert.ok(I.acceptInterest(test,0,offer));assert.ok(!I.acceptInterest(test,0,offer));
 assert.equal(test.teams[t.id].roster.find(a=>a.id===p.id).mood17.promise20.kind,'guide');
});
test('Bij een wintertransfer vervalt alleen een persoonlijke trainersbelofte bij opvolging',async()=>{
 for(const mode of ['zelfde','opvolger','eigenaar']){
  const w=structuredClone(original),t=w.teams.c0,s=w.teams.c26,p=s.roster.find(a=>a.id==='p1uheia2-0');
  if(mode==='eigenaar')buy(w,t);
  w.day=35;
  const fee=P.askingPrice(w,s,p,0,t),deal=D.aiDeal(w,t,p,s,fee,0,{pact49:'minutes'});
  assert.ok(M.schedule14(w,t,s,p,fee,deal));
  assert.ok(!p.mood17?.promise20);
  const test=await restore(w),buyer=test.teams.c0;
  const winter=test.forward14[0];
  assert.match(U.pendingPact49(test,buyer,winter),/52 minuten/);
  assert.equal(U.pendingPact49(test,test.teams.c26,winter),'');
  w.forward14[0].pactFrom49.owner=1;assert.equal(S.validWorld(w),false);
  if(mode==='opvolger'){
   buyer.boss20.id='ander';buyer.boss20.name='Nieuwe coach';A.handover(test,buyer);
  }else if(mode==='eigenaar'){
   const hire=D.ownerCandidates21(test,buyer).find(x=>!x.reason);
   assert.match(D.offerOwner21(test,buyer,hire.id,hire.pay,hire.freedom),/Aangesteld/);
  }
  assert.match(U.pendingPact49(test,buyer,winter),mode==='opvolger'?/Vervallen/:/52 minuten/);
  test.day=164;M.processForward14(test);
  assert.equal(U.pendingPact49(test,buyer,winter),'');
  const player=buyer.roster.find(o=>o.id===p.id),a=player.mood17.promise20;
  assert.equal(player.week17,deal.weekly);assert.equal(player.mood17.role,deal.role);
  if(mode==='opvolger'){
   const row=player.life20.pacts34[0];
   assert.ok(!a&&row.cancelled&&!player.rel21.review);
   assert.deepEqual([row.coach,row.startDay34,row.day],['me',35,164]);
  }else{
   assert.equal(a.kind,'minutes');assert.equal(a.coach,buyer.boss20.id);
   assert.equal(a.left,3);assert.equal(a.day14,164);
   if(mode==='eigenaar')assert.equal(a.by42,'Eigenaar');
  }
  assert.ok(A.validate(test));
 }
});
test('Een vervallen winterbelofte herleeft niet bij terugkeer van de trainer, ook na herladen of een oude opslag',async context=>{
 const db=globalThis.indexedDB;
 globalThis.indexedDB={open(){throw Error('Opslag bereikt')}};
 context.after(()=>{if(db)globalThis.indexedDB=db;else delete globalThis.indexedDB});
 for(const human of [true,false]){
  const w=human?structuredClone(original):C.createWorld('c1',123);
  const t=w.teams.c0,s=w.teams.c26,p=s.roster.find(a=>a.id==='p1uheia2-0');
  w.day=35;
  const fee=P.askingPrice(w,s,p,0,t),deal=D.aiDeal(w,t,p,s,fee,0,{pact49:'minutes'});
  assert.ok(M.schedule14(w,t,s,p,fee,deal));
  const row=w.forward14[0],coach=t.boss20;
  assert.equal(row.by32,coach.id);
  assert.equal(row.by32==='me',human);
  // Neither the outgoing club's change nor a refresh of the same
  // manager can cancel the personal plan of the incoming coach.
  A.handover(w,s);A.handover(w,t);
  assert.equal(A.ended49(t,row),false);
  assert.equal(row.pactFrom49.ended,undefined);
  t.boss20={...w.teams.c3.boss20};A.handover(w,t);
  assert.equal(row.pactFrom49.ended,true);
  const legacy=await restore(w);
  delete legacy.forward14[0].pactFrom49.ended;
  // The earlier format already showed the change of coach. Keep that
  // fact when opening an old backup before the coach signs again.
  await assert.rejects(async()=>S.importBackup({format:'ssl-backup-1',w:legacy},'ssl-81-nieuw'),/Opslag bereikt/);
  for(const copy of [legacy,await restore(w)]){
   const incoming=copy.teams.c0,order=copy.forward14[0],before=copy.moves;
   assert.equal(order.pactFrom49.ended,true);
   incoming.boss20=coach;A.handover(copy,incoming);
   assert.equal(A.ended49(incoming,order),true);
   assert.ok(S.validWorld(copy));
   const label=U.pendingPact49(copy,incoming,order);
   if(human)assert.match(label,/Vervallen/);
   else assert.equal(label,'');
   copy.day=164;M.processForward14(copy);M.processForward14(copy);
   assert.equal(copy.moves,before+1);
   const player=incoming.roster.find(a=>a.id===p.id);
   assert.equal(player.week17,deal.weekly);
   assert.equal(player.mood17.role,deal.role);
   assert.ok(!player.mood17.promise20&&!player.rel21.review);
   const [record]=player.life20.pacts34;
   assert.equal(player.life20.pacts34.length,1);
   assert.equal(record.cancelled,true);
   assert.equal(record.coach,coach.id);
   assert.equal(record.startDay34,35);
  }
 }
});

test('Winterafspraken vereisen soort en toezegger samen. Een oudere transfer zonder extra belofte blijft geldig',async()=>{
 const w=structuredClone(original),t=w.teams.c0,s=w.teams.c26,p=s.roster.find(a=>a.id==='p1uheia2-0');
 w.day=35;
 const fee=P.askingPrice(w,s,p,0,t),deal=D.aiDeal(w,t,p,s,fee,0,{pact49:'minutes'});
 assert.ok(M.schedule14(w,t,s,p,fee,deal));
 const row=w.forward14[0];
 for(const change of [
  x=>{delete x.pactFrom49},x=>{delete x.options20.pact49},x=>{x.options20.pact49='onbekend'},
  x=>{x.by32=''},x=>{x.pactFrom49.name=''},x=>{x.pactFrom49.ended=1},
  x=>{x.pactFrom49.ended=false},x=>{x.pactFrom49={owner:true,name:'Eigenaar',ended:true}}
 ]){
  w.forward14[0]=structuredClone(row);change(w.forward14[0]);
  assert.equal(S.validWorld(w),false);
 }
 w.forward14[0]=row;
 delete row.options20.pact49;delete row.pactFrom49;
 const copy=await restore(w),buyer=copy.teams.c0;
 assert.ok(S.validWorld(copy));
 buyer.boss20={...w.teams.c3.boss20};A.handover(copy,buyer);
 copy.day=164;M.processForward14(copy);
 const player=buyer.roster.find(a=>a.id===p.id);
 assert.equal(player.week17,deal.weekly);
 assert.ok(!player.mood17.promise20&&!player.life20.pacts34);
});

test('Een eigenaarsbelofte blijft bij de juiste club in twee kantoren en na ontslag van de trainer',async()=>{
 const w=structuredClone(original),t=w.teams.c95;
 buy(w,t);w.day=1;C.academy14.open(w);
 const p=t.roster.find(a=>a.id==='p1gx8u1c-0'),desk=D.office42(w,t);
 p.contract=1;
 const q=D.negotiate20(desk,t,p,D.proposal(desk,t,p,t,3,D.fitRole(t,p)),{pact49:'start'});
 const x=A.snapshot(q,q.weekly);
 assert.equal(A.respond(desk,t,p,t.id,'offer',x).phase,'agreed');
 assert.ok(!M.renew(w,p.id,x.years,x.role,x.weekly,x.flags));
 const test=await restore(w),club=test.teams.c95,d=D.office42(test,club);
 assert.ok(M.renew(d,p.id,x.years,x.role,x.weekly,x.flags));
 const saved=await restore(test),team=saved.teams.c95,player=team.roster.find(o=>o.id===p.id);
 assert.equal(player.mood17.promise20.by42,'Eigenaar');assert.ok(S.validWorld(saved));
 const old=team.boss20.id;
 assert.match(D.ownerDismiss21(saved,team),/beëindigd/);
 assert.notEqual(team.boss20.id,old);
 assert.equal(player.mood17.promise20.coach,team.boss20.id);
 game(saved,team,player,90);
 const outcome=player.life20.pacts34[0];
 assert.ok(outcome.kept&&outcome.binding49);
 assert.equal(outcome.by42,'Eigenaar');assert.equal(outcome.coach,'me');
 assert.ok(S.validWorld(saved));
});

test('De AI overweegt de begeleiding één keer zodra de speler wil praten dankzij het beding voor een stap hoger',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c5,p=t.roster.find(a=>a.id==='pr8t9qm-4'),m=p.mood17;
 t.cash=500000;p.contract=1;
 Object.assign(m,{state:3,run:0,eligible:12,recent:Array(10).fill(.97),sport41:true,request:'Transfer'});
 m.departure42={status:'open',cause:'Doorbraak',sporting:true,noRenew:true,from:1,day:0,club:t.id,
  division:t.division,trust:D.relations21.bond(t,p),review:1,reviewDay:20,eligible:12,share:.97,role:m.role,request:'Transfer'};
 const calls=[],plan=A.aiPact49;
 A.aiPact49=(world,team,player,q)=>{
  calls.push([q.willing,q.options20?.step42]);
  return plan(world,team,player,q);
 };
 let deal;
 try{deal=D.renewPlan20(w,t,p,D.retention20(w,t,p))}finally{A.aiPact49=plan}
 assert.deepEqual(calls,[[true,true]]);
 assert.equal(deal.options20.pact49,'guide');
 const q=D.proposal(w,t,p,t,deal.years,deal.role);
 assert.ok(q.stepReview42&&!q.willing);
 assert.ok(!D.negotiate20(w,t,p,q,{pact49:'guide'}).willing);
 const plain={...deal.options20};delete plain.pact49;
 const without=D.negotiate20(w,t,p,q,plain),withPlan=D.negotiate20(w,t,p,q,deal.options20);
 for(const field of ['weekly','minimum','fee','willing'])assert.equal(withPlan[field],without[field]);
 D.sign17(p,t,w,deal);
 assert.equal(p.terms20.step42,true);assert.equal(p.mood17.promise20.kind,'guide');
});
test('Een eigenaar en een trainer met aparte kantoren zien alleen de afspraak bij hun eigen bod',()=>{
 const w=structuredClone(original),t=w.teams.c95,coach=w.teams.c0;
 buy(w,t);
 const d=D.office42(w,t),o={role17:2,flags:{pact49:'guide'}},other={role17:2,flags:{pact49:'minutes'}};
 d.offers.push(o);w.offers.push(other);
 assert.match(U.pendingPact49(w,t,o),/trainingsblok/);
 assert.match(U.pendingPact49(w,coach,other),/52 minuten/);
 assert.equal(U.pendingPact49(w,t,other),'');
 assert.equal(U.pendingPact49(w,coach,o),'');
 assert.equal(U.pendingPact49(w,t,{...o}),'');
 delete w.owner21.active;
 assert.equal(U.pendingPact49(w,t,o),'');
});

