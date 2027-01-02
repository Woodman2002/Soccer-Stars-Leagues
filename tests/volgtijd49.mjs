import {voorLoonstap49} from './startloon49.mjs';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_abroad:B,world_player_dialogue:A}=await engine();
export const id='p102v9jj-0',cadiz='c131',psg='c170';
export const desk=(w,club)=>w.club===club?w:D.office42(w,w.teams[club]);
export function submit(w,club,weekly){
 const d=desk(w,club),p=w.free.find(x=>x.id===id),q=B.contract42(w,w.teams[club],null,p);
 assert.ok(M.offer(d,'free',id,0,q.years,0,q.role,weekly,{...q.options20,sign28:q.fee,today14:true}));
 const o=d.offers[0];
 if(o.due===d.day)M.settleOffers(d);
 return o;
}
export function initial(trainer,owner){
  const w=voorLoonstap49(trainer);
  w.teams[cadiz].cash=22000;
  const property=w.teams[owner];
  property.owner20='Consortium';
  const ask=D.shareQuote22(w,property,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,property,51,ask);
  assert.equal(w.owner21.active,owner);
  w.day=w.prepared=2;
  const original=submit(w,cadiz,50),firstAsk=original.personal17;
  assert.equal(original.state,'counter');assert.ok(firstAsk>50&&original.expires>w.day);
  assert.equal(M.decision42(w,'free',id),undefined);
  return w;
}
export function dated(trainer,owner){
  const w=initial(trainer,owner),original=desk(w,cadiz).offers[0],firstAsk=original.personal17;
  const rival=submit(w,psg,55);
  assert.equal(w.moves,0);assert.equal(rival.state,'open');
  assert.equal(original.personal17,firstAsk);
  assert.equal(M.decision42(w,'free',id),w.day);
  assert.equal(A.limit42(desk(w,cadiz),'free',id),w.day);
  assert.equal(original.expires,w.day);
  return w;
}
