import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

// ADO en een tweede kantoor met een eigen lichting. Financier alleen de
// aankoop. De spelers worden op de gewone openingsdag gegenereerd.
export async function opening49(){
 const {world_career:C,world_deals:D}=await engine();
 const w=C.createWorld('c16',23901),t=w.teams.c95;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 w.day=1;
 C.academy14.open(w);
 C.academy14.open(w);
 return w;
}
export function legacy49(w,desk=false){
 const old=structuredClone(w);
 for(const n of old.news.filter(n=>n.intake49)){
  n.msg=n.intake49==='owner'?old.teams[n.office32].name+' · De lichting is bekend. Ga bij Eigendom naar Selectie en markt › Jeugd.':
   'De lichting is bekend. Bekijk je spelers in Scouting › Jeugd.';
  delete n.intake49;
  if(!desk){delete n.office32;delete n.owner32}
 }
 return old;
}
