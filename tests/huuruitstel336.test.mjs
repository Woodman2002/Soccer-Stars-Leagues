import {test} from 'node:test';
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {ui_desk:UI,world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_loans:L,world_deals:D,world_prices:P,world_recruitment:R,world_market:M}=await engine();
const source=C.createWorld(null,23901);
const order=(id,direct49)=>({seen:new Set([id]),choices:[],pledged:new Set(),held:0,heldPay:0,discussed:new Set([id]),direct49});
function put(scenario,who='trainer'){
 const [lender,buyer,id]=scenario;
 const w=structuredClone(source),t=w.teams[lender],b=w.teams[buyer],p=t.roster.find(a=>a.id===id);
 w.unemployed20=false;w.club=buyer;
 const match=C.planFriendly(w,t.id,2);
 if(who==='auto')w.unemployed20=true;
 p.mood17.recent=[1,1,1,1];
 if(t.id==='c156'){t.board20.risk=.1;t.board20.immediate=.8;}
 P.follow28(w,t,b.roster[0],R.view14(w,t).plan,1);
 R.withViews14(w,()=>D.loanSearch42(w).propose49(v=>D.controls42(w,v)));
 const r=w.rentRequests49?.[0];
 return {w,t,b,p,r,match};
}

const privatePair=['c156','c226','p174c14i-1'];
const ordinary=['c144','c155','p1quskrr-7'];
function offer(who='trainer',pair=privatePair,returns=3){
 const f=put(pair,who),{w,t,b,p,r,match}=f;
 assert(match&&r?.id===p.id&&!M.partners49.mutual49(w,t,b));
 if(pair===privatePair)assert(!D.listedLoan49(w,t,p)&&!R.known42(w,b,p,t));
 // Two players suspended after the invitation. The date at which
 // the clubs can answer has shifted without a change of wage or role.
 w.day=1;
 for(const q of t.roster.filter(q=>q!==p).slice(-2))q.suspended20=returns;
 assert(L.offered49(w,r));
 return f;
}
function accept({w,p,r,b}){
 if(r.named49==='auto')D.rent20(w,new Map([[b,order(p.id,r)]]));
 else{
  const result=L.replyRequest49(w,r,true);
  assert(result.ok,result.reason);
  assert.match(result.reason,/In beraad/);
 }
}
test('Ook een onbekende speler zonder advertentie of partner kan na zijn gerichte aanbieding tot de echte beslisdag wachten',async()=>{
 for(const who of ['auto','trainer'])for(const pair of [privatePair,ordinary]){
  const f=offer(who,pair),{w,t,b,p,r}=f,money=[t.cash,b.cash];
  accept(f);
  assert(!p.loan&&t.roster.includes(p));
  assert.deepEqual([t.cash,b.cash],money);
  assert(!L.requests49(w,true).length);
  const [review]=w.rentRequests49;
  assert.equal(review.review49,3);
  assert.equal(review.desk49,who);
  for(const key of ['until','share','fee','weekly','goal','rights','refund42','cause42','penalty42'])assert.equal(review[key],r[key],key);
  assert(!L.replyRequest49(w,r,true).ok);
  assert(S.validWorld(w));
  const {w:v}=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
  assert(S.validWorld(v));
  v.day=3;
  L.pruneRequests49(v);
  D.rent20(v,new Map());
  const arrival=v.teams[b.id].roster.find(a=>a.id===p.id);
  assert.equal(arrival?.loan?.start,3,p.name+' '+who);
  assert.equal(arrival.loan.fee,r.fee);
  assert.deepEqual([v.teams[t.id].cash,v.teams[b.id].cash],[money[0]+r.fee,money[1]-r.fee]);
  assert(!v.rentRequests49?.length&&S.validWorld(v));
 }
});
test('Ook na uitstel kan de verhuurder bij verlies van zijn vijf de speler houden',()=>{
 for(const who of ['auto','trainer']){
  const f=offer(who),{w,t,b,p}=f,money=[t.cash,b.cash];
  accept(f);
  w.day=3;
  for(const q of t.roster.filter(q=>q!==p).slice(4))q.suspended20=4;
  L.pruneRequests49(w);
  D.rent20(w,new Map());
  assert(t.roster.includes(p)&&!p.loan);
  assert.deepEqual([t.cash,b.cash],money);
  assert(!L.waiting49(w,true).length&&S.validWorld(w));
 }
});
test('Een ingetrokken heroverweging geeft geen tweede uitnodiging',()=>{
 const f=offer(),{w,t,b,p}=f;
 accept(f);
 const [open]=L.waiting49(w);
 assert(L.withdraw49(w,open));
 assert(!L.waiting49(w).length&&!L.requests49(w,true).length);
 assert(L.requested49(w,t,b,p)&&S.validWorld(w));
 assert(!L.replyRequest49(w,f.r,true).ok);
});
test('De oorspronkelijke einddatum blijft bindend als de verhuurder langer wil wachten',()=>{
 for(const who of ['trainer','auto']){
  const f=offer(who,privatePair,5),{w,b,p,r}=f;
  assert.equal(r.until,4);
  if(who==='auto')D.rent20(w,new Map([[b,order(p.id,r)]]));
  else assert.match(L.replyRequest49(w,r,true).reason,/verlopen/);
  assert(!p.loan&&!L.waiting49(w,true).length);
  assert(!w.rentRequests49?.some(x=>x.review49));
 }
});
