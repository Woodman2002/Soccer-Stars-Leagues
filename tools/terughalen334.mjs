// Meet een nieuwe huur, onmiddellijke beëindiging en herhaling zonder dagovergang.
// Dezelfde opdracht mag ook lopen op de motor vóór de wijziging.
import {strict as assert} from 'node:assert';
import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_loans:L}=await engine();
const euro=x=>Math.round(x*1000);
const previous=process.argv.includes('--voor');
const terms={rights:1,goal:0,refund42:'none',cause42:'any',penalty42:0};
for (const [ownerId,pid,tenantId,fee] of [
 ['c218','pv8gedr-7','c33',40000],['c0','pzkh4cl-8','c77',426000],
 ['c102','p1miwrl6-6','c172',1828000],['c35','pcn06dr-8','c177',1666000]
]){
 const w=C.createWorld(ownerId,23901);
 const a=w.teams[ownerId],b=w.teams[tenantId],p=a.roster.find(p=>p.id===pid);
 const start=[a.cash,b.cash];
 const saldo=[];
 for (let i=0;i<4;i++){
  if(!L.lend(w,p.id,b.id,0,false,terms))break;
  assert.equal(euro(p.loan.fee),fee);
  assert.ok(L.end27(w,b,p,1));
  assert.equal(w.day,0);
  assert.equal(a.roster.filter(x=>x.id===pid).length,1);
  assert.equal(b.roster.some(x=>x.id===pid),false);
  const gain=euro(a.cash-start[0]);
  assert.equal(euro(start[1]-b.cash),gain);
  assert.equal(gain,previous?(i+1)*fee:0);
  saldo.push(gain);
 }
 assert.equal(saldo.length,previous?(ownerId==='c0'?3:1):4);
 console.log(a.name,b.name,p.name,fee,saldo);
}
