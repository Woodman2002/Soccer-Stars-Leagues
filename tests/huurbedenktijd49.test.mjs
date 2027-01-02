
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem(){return null}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_loans:L,world_deals:D,world_storage:S,world_jobs:J}=await engine('ui/game.js','ui/month.js');
const owner='c239',buyer='c49',rival='c78',id='p1hc5jsr-8',alt='plfhgyl-8';
const sample=C.createWorld(owner,23901);
assert(C.planFriendly(sample,buyer,2));
const player=(w,k=buyer,key=id)=>w.teams[k].roster.find(x=>x.id===key);
const seen=(...ids)=>({seen:new Set(ids),discussed:new Set(ids),choices:[],pledged:new Set(),held:0,heldPay:0});
function scenario(who='trainer',source=sample){
 const w=structuredClone(source),t=w.teams[owner],b=w.teams[buyer],p=player(w,owner);
 if(who==='trainer')w.club=buyer;
 else w.unemployed20=true;
 if(who==='owner'){
  b.owner20='Consortium';
  const price=D.shareQuote22(w,b,51).ask;
  D.payPrivate21(w,price+6500,'Loopbaan',w.club);
  D.tradeOwner21(w,b,51,price);
  assert.equal(w.owner21.active,buyer);
 }
 const desk=who==='owner'?D.office42(w,b):w;
 t.board20.risk=.1;t.board20.immediate=.8;
 const miss=t.roster.filter(x=>x!==p).slice(-2);
 miss.forEach(x=>x.suspended20=3);
 const cash=()=>[t.cash,b.cash];
 const request=()=>who==='auto'?D.rent20(w,new Map([[b,seen(id)]])):L.borrow(desk,owner,id,.75,false);
 return {w,t,b,p,miss,desk,cash,request};
}
function day(w,d=3,other=new Map()){
 w.day=d;L.pruneRequests49(w);D.rent20(w,other);
}
test('Dezelfde huur bij een oefenduel en twee terugkeerders. Beide kantoren en AI wachten zonder geld, voorrang of inschrijving',()=>{
 for(const who of ['auto','trainer','owner']){
  const {w,t,b,p,desk,cash,request}=scenario(who);
  const old=cash(),count=[t.roster.length,b.roster.length];
  request();
  const [r]=w.rentRequests49;
  assert.deepEqual([r.buyer,r.day,r.review49,r.until,r.fee,r.share,r.goal,r.desk49],[buyer,0,3,7,111,.75,82,who]);
  assert(L.validRequests49(w));
  assert.deepEqual(L.requests49(w,true),[]);
  assert.equal(L.waiting49(desk).length,Number(who!=='auto'));
  assert.equal(L.waiting49(w).length,Number(who==='trainer'));
  if(who!=='auto')assert(!request());
  day(w,1);
  assert.deepEqual(cash(),old);
  assert.deepEqual([t.roster.length,b.roster.length],count);
  assert(!p.loan&&!player(w)&&player(w,owner)===p);
  assert(!w.globe20.transfers?.some(x=>x[2]===id));
  day(w);
  assert.deepEqual(cash(),[old[0]+111,old[1]-111]);
  assert.deepEqual([p.loan.start,p.loan.fee,p.loan.share,p.loan.pact27.goal,p.loan.owner],[3,111,.75,82,owner]);
  assert(!w.rentRequests49&&p===player(w));
  day(w,4);
  assert.equal(w.globe20.transfers.filter(x=>x[2]===id).length,1);
  if(who!=='auto')assert(w.news.some(n=>n.office32===buyer&&n.msg.includes('Gehuurd')));
 }
});
test('Zonder reden om te wachten volgt bij akkoord de gewone directe huur',()=>{
 for(const change of [
  ({miss})=>miss[0].suspended20=0,
  ({t})=>t.board20.risk=.95,
  ({miss})=>miss.forEach(p=>p.suspended20=10),
  ({w})=>w.fixtures=w.fixtures.filter(f=>f.type!=='friendly')
 ]){
  const a=scenario();change(a);
  assert(a.request());
  assert.equal(a.p.loan.start,0);
  assert(!a.w.rentRequests49);
 }
});
test('Intrekken, verlies van bevoegdheid, ontbrekende dekking, andere voorwaarden en uitval stoppen de aanvraag',()=>{
 for(const change of [
  ({t})=>t.insolvent22=true,
  ({p})=>p.contract=1,
  ({p})=>p.injuredUntil=8,
  ({p})=>p.week17=30,
  ({b})=>b.watch11={level:6,ban:true},
  ({b})=>b.cash=-5000,
  ({w})=>w.club='c1',
  ({w})=>J.clearDesk(w),
  ({w})=>{const [r]=L.waiting49(w);assert(!L.withdraw49(w,{...r,fee:r.fee-1}));assert(L.withdraw49(w,r));assert(!L.withdraw49(w,r))}
 ]){
  const a=scenario();assert(a.request());change(a);
  const old=a.cash();day(a.w);
  assert(!a.w.rentRequests49&&!a.p.loan,String(change));assert.deepEqual(a.cash(),old);
 }
 const a=scenario('owner');
 a.request();a.w.owner21.portfolio[buyer].since=a.w.year-1;
 assert.match(D.tradeOwner21(a.w,a.b,-1),/^Verkocht/);
 assert(!L.waiting49(a.desk).length&&!a.w.rentRequests49);day(a.w);assert(!a.p.loan);
});
test('De oudste aanvraag verliest ook. Een vroegere verkoop of verhuur sluit de oorspronkelijke brief',()=>{
 for(const first of [buyer,rival]){
  const {w,t,b,p}=scenario();w.club=first;
  assert(L.borrow(w,owner,id,.75,false));
  const later=first===buyer?rival:buyer;
  day(w,3,new Map([[w.teams[later],seen(id)]]));
  assert(player(w)===p&&!player(w,rival));
  assert.equal(w.globe20.transfers.filter(x=>x[2]===id).length,1);
  assert(!w.rentRequests49);
  if(first===rival)assert.match(w.news[0].msg,/vervallen/);
 }
 const {w,t,b,p,cash,request}=scenario();
 assert(request());
 const old=cash();
 t.roster.splice(t.roster.indexOf(p),1);w.teams.c0.roster.push(p);
 D.recordDeal(w,p,t.id,'c0',0,'Transfer');
 assert(!w.rentRequests49);assert.match(w.news[0].msg,/vervallen/);
 day(w);assert(!p.loan);assert.deepEqual(cash(),old);
});
test('Ook een onhaalbare aanvraag verbruikt geen alternatief dat vandaag is besproken',()=>{
 const {w,p}=scenario('auto');
 const b=w.teams[rival];
 D.rent20(w,new Map([[b,seen(id)]]));
 assert.equal(w.rentRequests49?.[0]?.buyer,rival);
 p.injuredUntil=9;
 day(w,3,new Map([[b,seen(alt)]]));
 assert(!w.rentRequests49&&!p.loan);
 const atLeast=player(w,rival,alt);
 assert(atLeast?.loan);
});
test('De kalender begrenst de bedenktijd. Er komt geen dag na sluiting bij',()=>{
 for(const long of [false,true])for(const [d,until] of [[23,26],[24,28]]){
  const {w,t,p,request,miss}=scenario();
  w.day=d;w.long16=long;
  for(const x of miss)x.suspended20=until;
  w.fixtures.find(x=>x.type==='friendly'&&(x.a===t.id||x.h===t.id)).day=d+1;
  assert(request());
  if(until>26)assert(!w.rentRequests49&&p.loan.start===d);
  else{
   const [r]=w.rentRequests49;
   assert.deepEqual([r.review49,r.until],[26,26]);
   day(w,26);assert.equal(p.loan.start,26);
  }
 }
 for(const long of [false,true]){
  const {w,t,p,request,miss}=scenario(),end=long?320:172;
  w.long16=long;w.day=end-3;
  for(const x of miss)x.suspended20=end;
  const f=w.fixtures.find(x=>x.type==='friendly'&&(x.a===t.id||x.h===t.id));
  f.day=end-2;
  w.fixtures.push({...f,id:'laatste',type:'cup',day:end},{...f,id:'voorlaatste',type:'cup',day:end-1,a:'c0',h:buyer});
  assert(request());
  const [r]=w.rentRequests49;
  assert.equal(r.until,end);assert.equal(r.review49,end);
  day(w,end);
  assert(!w.rentRequests49);
  if(p.loan)assert.equal(p.loan.start,end);
 }
});
test('Optierecht blijft een recht, zonder in de wachtperiode te betalen',()=>{
 const {w,desk,p,cash}=scenario();
 const old=cash();
 assert(L.borrow(desk,owner,id,.75,true));
 const [r]=L.waiting49(w);
 assert(r.option>0&&r.optionPay49>0);
 assert(L.validRequests49(w));
 assert.deepEqual(cash(),old);
 day(w);
 assert.equal(p.loan.option,r.option);assert.equal(p.loan.agreed17.weekly,r.optionPay49);
 assert.deepEqual(cash(),[old[0]+r.fee,old[1]-r.fee]);
});
test('Export en hervatting van een echte ochtend met twee geschorsten. Dezelfde huur na de wedstrijd',async()=>{
 const real=C.createWorld(buyer,23901);
 assert(C.planFriendly(real,owner,2));
 const {w,t,b}=scenario('trainer',real);
 assert(L.borrow(w,owner,id,.5,false));const [r]=L.waiting49(w);
 assert(S.validWorld(w));assert.deepEqual([r.review49,r.fee],[3,170]);
 for(const x of [{review49:0},{review49:8},{review49:1.5},{desk49:'andere'},{review49:null},{optionPay49:10}]){
  const old={...w.rentRequests49[0]};Object.assign(w.rentRequests49[0],x);
  assert(!L.validRequests49(w),JSON.stringify(x));w.rentRequests49[0]=old;
 }
 const data=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
 const v=data.w;
 assert.deepEqual(L.waiting49(v),[r]);
 C.advance(v,{until:2,stop:false});
 assert(!player(v)&&player(v,owner)&&L.waiting49(v).length===1);
 C.advance(v,{until:3,stop:false});
 assert.equal(player(v)?.loan?.fee,170);
 assert.equal(player(v)?.loan?.start,3);
 // Other computer clubs can now have unrelated private invitations.
 assert((v.rentRequests49||[]).every(x=>x.named49==='auto'&&x.id!==id));
 assert.deepEqual(L.waiting49(v,true),[]);
 assert.deepEqual(L.requests49(v,true),[]);
 assert(S.validWorld(v));
});

