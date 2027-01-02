import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L}=await engine();
const sample=C.createWorld(null,23901);

function squad(gap){
 const w=structuredClone(sample),{c11:s,c0:t}=w.teams,p=s.roster[4];
 const rates=[94,94,93,92,85,85-gap,66,65];
 assert.ok(s.roster.length>=rates.length);
 s.roster.length=rates.length;
 s.roster.forEach((v,i)=>Object.assign(v,{power:rates[i],mass:rates[i],aim:rates[i],stamina:rates[i],contract:3,fit:100,injuredUntil:0,suspended20:0}));
 const view=()=>L.review42(w,s,t,p);
 const terms=fee28=>L.offer27(w,s,t,p,1,false,{goal:0,rights:1,fee28},0,view());
 return {w,s,t,p,view,terms};
}
test('De verhuurder vergelijkt de sterkte van de vijf voor en na vertrek, ook als het niveauverschil groot is',()=>{
 let last=-Infinity;
 for(const gap of [0,2,6,17]){
  const {s,view,terms}=squad(gap),initial=structuredClone(s.roster);
  const x=view().pathway;
  assert.equal(x.parentGap,gap/5);
  assert.equal(x.shortage,0);
  const offer=terms(0);
  assert.ok(offer.standby>last);
  last=offer.standby;
  assert.deepEqual(s.roster,initial);
  s.roster.reverse();
  assert.equal(view().pathway.parentGap,x.parentGap);
 }
});
test('Een schorsing of terugkeer verandert de dekking alleen op de relevante speeldagen',()=>{
 const {w,s,t,p,view}=squad(0);
 w.day=20;
 w.fixtures=[29,41,98,107].map(day=>({day,type:'league',h:s.id,a:t.id}));
 const loss=()=>view().pathway.parentGap,back=s.roster[5];
 assert.equal(loss(),0);
 back.suspended20=98;
 assert.equal(loss(),19/10);
 back.suspended20=0;
 back.loan={owner:s.id,year:w.year,start:0,end42:L.halfLoanEnd42(w),share:.5};
 s.roster.splice(5,1);
 w.teams.c2.roster.push(back);
 L.loanChange22(w);
 assert.equal(loss(),19/10);
 p.contract=1;
 assert.equal(loss(),19/5);
 p.contract=2;
 p.suspended20=98;
 assert.equal(loss(),0);
});
test('Een club kan een basisspeler houden of bij meer vergoeding alsnog instemmen. De voorkeur van de speler blijft van hemzelf',()=>{
 const {s,terms}=squad(2);
 const free=terms(0),paid=terms(3500);
 assert.ok(free.home>.7&&free.preference>0&&free.ownerValue<0);
 assert.equal(free.ok,false);
 assert.ok(free.reason.startsWith(s.name));
 assert.equal(paid.preference,free.preference);
 assert.equal(paid.ok,true);
});
