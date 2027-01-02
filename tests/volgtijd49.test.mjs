import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import {id,cadiz,psg,desk,dated,initial,submit} from './volgtijd49.mjs';
const {world_career:C,world_market:M,world_prices:V,world_recruitment:R}=await engine();
test('Na een tweede bod op de antwoorddag komen spelersgesprek, kaart en ondertekening overeen',()=>{
 for(const [trainer,owner] of [[cadiz,psg],[psg,cadiz]]){
  const w=dated(trainer,owner);
  const v=JSON.parse(JSON.stringify(w));
  assert.ok(M.improve29(desk(v,cadiz),id,70000));
  C.advance(v,{until:2});
  assert.equal(v.moves,1);assert.ok(v.teams[cadiz].roster.some(p=>p.id===id&&p.week17===70));
  C.advance(w,{until:2});
  assert.equal(w.day,3);assert.equal(w.moves,1);
  assert.ok(w.teams[psg].roster.some(p=>p.id===id&&p.week17===55));
  assert.ok(!M.improve29(desk(w,cadiz),id,70000));
 }
});
test('Een onbespreekbaar bod verkort de bestaande reactietermijn niet. Bij bedenktijd kan het andere kantoor nog antwoorden tot de vooravond.',()=>{
 for(const [trainer,owner] of [[cadiz,psg],[psg,cadiz]]){
  const w=initial(trainer,owner),v=structuredClone(w),o=desk(w,cadiz).offers[0],end=o.expires;
  submit(w,psg,0.001);
  assert.equal(M.decision42(w,'free',id),undefined);
  assert.equal(o.expires,end);
  const p=v.free.find(x=>x.id===id);
  for(const key of ['c34','c103']){
   const club=v.teams[key];
   V.follow28(v,club,p,R.plans14(v,club),3);
  }
  submit(v,psg,55);
  const day=M.decision42(v,'free',id);
  assert.ok(day>v.day && day<end);
  assert.equal(desk(v,cadiz).offers[0].expires,day-1);
 }
});
test('H-M01 · Een persoonlijke loonvraag, een voorlopig akkoord en een verloren bod leveren geen extra boekingen op',()=>{
 for(const agree of [true,false]){
  const w=dated(cadiz,psg);
  const fees=Object.fromEntries([cadiz,psg].map(cid=>[cid,desk(w,cid).offers[0].signing]));
  assert.ok(fees[cadiz]>0&&fees[psg]>0);
  for(const cid of [cadiz,psg])assert.equal(w.teams[cid].flows?.fees||0,0);
  const saved=JSON.parse(JSON.stringify(w));
  if(agree)assert.ok(M.improve29(desk(saved,cadiz),id,70000));
  C.advance(saved,{until:2});
  const winner=agree?cadiz:psg;
  assert.equal(saved.moves,1);
  assert.ok(saved.teams[winner].roster.some(x=>x.id===id));
  for(const cid of [cadiz,psg]){
   assert.equal(saved.teams[cid].flows?.fees||0,cid===winner?fees[cid]:0);
  }
  const reloaded=JSON.parse(JSON.stringify(saved));
  M.resolve28(reloaded,true);
  assert.equal(reloaded.moves,1);
  for(const cid of [cadiz,psg])assert.deepEqual(reloaded.teams[cid].flows,saved.teams[cid].flows);
 }
});
