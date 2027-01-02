import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_loans:L}=await engine();
const sample=C.createWorld('c26',23901),t=sample.teams.c26,o=sample.teams.c29;
t.roster.splice(4);t.cash=-3500;t.watch11={level:4};
const p=o.roster.find(q=>q.name==='Ferdinand Ramdin');
const observe=(w,active)=>{
 const t=w.teams.c26;
 if(active)assert.ok(L.borrow(w,o.id,p.id,0,false));
 const ledgers=[];
 while(w.day<2){
  console.log(w.day,active,t.cash,t.bank10);
  C.advance(w,{until:w.day,stop:false});
  ledgers.push([w.day,t.cash,t.bank10,F.charges10(w,t)]);
 }
 return ledgers;
};
const first=observe(structuredClone(sample),false),second=observe(structuredClone(sample),true);
assert.deepEqual(first,second);
console.log('Kas en rente gelijk',JSON.stringify(first));
