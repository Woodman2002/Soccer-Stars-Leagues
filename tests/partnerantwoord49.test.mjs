import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_prices:P,world_jobs:J}=await engine();
const B=M.partners49,key='c13/c24',sender='c24',recipient='c13';
const first=C.createWorld(recipient,23901);
const mail=B.day(first).find(x=>x.office32===recipient&&x.msg.includes('De Graafschap'));
const letter={...mail,year:first.year,day:first.day};
assert.equal(B.deadline(first,letter)?.until,7);
const copy=()=>structuredClone(first);
function underbid(w){
 const low='p1tm0zmm-1';
 assert.ok(M.offer(w,sender,low,1,2,0,undefined,undefined,{today14:true}));
 M.settleOffers(w);
 assert.equal(w.bidLog[0].name,'Niels Blom');
 assert.equal(w.bidLog[0].state,'Afgewezen');
 assert.ok(P.bond28(w,w.teams[sender],w.teams[recipient])<0);
}
function advance(w,day=1){
 w.day=day;
 const news=B.day(w);
 assert.ok(B.valid(w));
 return news;
}
test('De Graafschap heroverweegt dezelfde uitnodiging na een beledigend openingsbod, ook bij een menselijke ontvanger',()=>{
 for(const worse of [false,true]){
  const w=copy();
  if(worse)underbid(w);
  // Change only who answers. A proposal in the reverse direction
  // separately tests the same club as an automatic recipient.
  const auto=structuredClone(w),reverse=structuredClone(w);
  auto.unemployed20=true;
  delete reverse.partners49.pairs[key];
  assert.ok(B.act(reverse,sender,'propose').ok);
  for(const trial of [w,auto,reverse])advance(trial);
  const a=w.teams[recipient],b=w.teams[sender],before=structuredClone([a,b]);
  const result=B.act(w,sender,'accept');
  assert.ok(result.ok);
  assert.equal(!!result.withdrawn,worse);
  assert.equal(B.view(w,sender).active,!worse);
  assert.equal(B.deadline(w,letter),null);
  for(const other of [auto,reverse])assert.deepEqual(w.partners49.pairs[key],other.partners49.pairs[key]);
  assert.deepEqual([a,b],before);
  if(worse){
   assert.match(result.message,/De Graafschap trekt het voorstel in.*onderlinge relatie/);
   assert.equal(w.news[0].office32,recipient);
   assert.ok(w.news[0].msg.includes(result.message));
   assert.ok(!B.view(w,sender).tip);
   assert.ok(B.valid(w));
   const saved=JSON.parse(JSON.stringify(w));
   for(const action of ['accept','propose'])assert.ok(!B.act(saved,sender,action).ok);
   assert.equal(saved.news.length,w.news.length);
  }
 }
});
test('Een echte koop na de afwijzing kan het vertrouwen zonder partnerschap herstellen. Opzeggen wist die ervaring niet',()=>{
 const w=copy(),a=w.teams[recipient],b=w.teams[sender];
 underbid(w);
 assert.ok(B.act(w,sender,'accept').withdrawn);
 assert.equal(B.view(w,sender).active,false);
 assert.equal(B.act(w,sender,'propose').ok,false);
 w.day=4;
 const p=b.roster.find(x=>x.name==='Bram van der Meer');
 const price=P.terms28(w,b,p,0,a).ask;
 assert.ok(M.offer(w,sender,p.id,price,2,0,undefined,undefined,{today14:true}));
 M.settleOffers(w);
 assert.ok(a.roster.includes(p)&&!b.roster.includes(p));
 const trust=P.bond28(w,b,a);
 assert.ok(trust>0);
 assert.equal(B.view(w,sender).active,false);
 assert.ok(B.act(w,sender,'propose').ok);
 advance(w,5);
 assert.equal(B.view(w,sender).active,true);
 assert.ok(B.act(w,sender,'end').ok);
 assert.equal(P.bond28(w,b,a),trust);
 assert.equal(B.view(w,sender).active,false);
});
test('Drukte bij aanvaarding. Lopende afspraken en eigen voorstellen tellen, een ongevraagde brief niet',()=>{
 const invite=from=>({invite:{from,year:1,day:0,expires:7,user:false}});
 for(const [extra,withdrawn] of [[{start:1,until:2},true],[invite(sender),true],[invite('c0'),false]]){
  const w=copy();
  w.partners49.pairs['c0/c24']=extra;
  assert.ok(B.valid(w));
  const result=B.act(w,sender,'accept');
  assert.ok(result.ok);
  assert.equal(!!result.withdrawn,withdrawn);
  assert.equal(B.view(w,sender).active,!withdrawn);
  assert.deepEqual(w.partners49.pairs['c0/c24'],extra);
 }
});
test('Een ingetrokken verlenging bij een nieuw transferverbod laat de lopende afspraak intact',()=>{
 for(const stop of [false,true]){
  const w=copy(),row=w.partners49.pairs[key];
  // Isolate the last year of the running agreement without simulating
  // a complete season. The old agreement consumes no second slot.
  w.year=2;row.start=1;row.until=2;row.invite.year=2;
  if(stop)w.teams[sender].watch11={level:6,ban:true};
  assert.ok(B.valid(w));
  assert.equal(B.view(w,sender).renewal,true);
  const result=B.act(w,sender,'accept');
  assert.ok(result.ok);
  const state=B.view(w,sender);
  assert.equal(state.active,true);
  assert.equal(state.start,1);
  assert.equal(state.until,stop?2:3);
  assert.equal(state.from,null);
  if(stop)assert.match(result.message,/trekt het voorstel in.*loopt door tot en met seizoen 2/);
  assert.ok(B.valid(w));
 }
});
test('Na een echte baanwissel beslist de huidige trainer zelf of de uitnodiging van de voorganger blijft staan',()=>{
 for(const withdraw of [false,true]){
  const w=copy();
  underbid(w);
  J.changeEmployer(w,sender,false,true);
  assert.equal(B.deadline(w,letter),null);
  assert.equal(B.act(w,recipient,'accept').ok,false);
  assert.deepEqual(B.view(w,recipient).actions,['withdraw']);
  if(withdraw)assert.ok(B.act(w,recipient,'withdraw').ok);
  advance(w);
  assert.equal(B.view(w,recipient).active,!withdraw);
 }
});
