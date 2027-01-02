import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
export const {world_career:C,world_deals:D,world_market:M,world_jobs:J,world_coach_talk:T,
 world_abroad:B,world_incoming:I,world_recruitment:R,world_loans:L,world_finance:F,talent29:Y}=await engine();
const base=C.createWorld('c23',23901);
export function office(id='c95'){
 const w=structuredClone(base),t=w.teams[id];
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);assert.equal(w.owner21.active,t.id);
 w.day=1;C.academy14.open(w);
 return {w,t,desk:D.office42(w,t)};
}
export function bench(){
 const {w,t,desk}=office();
 // The first team player has a reserve agreement but no game time.
 const p=t.roster.at(-1);
 D.reset17(p,D.roles17.indexOf('Reserve'),t.id,w.year);
 for(let k=0;k<16&&p.mood17.state<2;k++){
  w.day++;D.track17(w,t,p,0,90,false);
 }
 assert.equal(p.mood17.state,2);
 assert.equal(D.rate17(p),0);
 return {w,t,p,desk};
}
export function academy(){
 const {w,t,desk}=office();
 const p=Y.list(w,t).find(x=>x.id==='p1gmrbub-1');assert.ok(p);
 t.cash=2479;
 assert.ok(Y.delegate42(w,t,true));
 assert.equal(Y.offer(w,t,t,p,5.75,2,true),'');
 w.day=p.race29.due;
 return {w,t,p,desk};
}
