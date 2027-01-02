// Compare the two amended functions in the same worker, using the older
// implementations from 257 as a baseline. No simulation or storage writes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engine} from '../../../../tests/bundle.mjs';

const worker=readFileSync(process.argv[2],'utf8');
const current=JSON.parse(readFileSync('src/bundles.json','utf8'))['world/game-worker.js'];
function fn(code,name){
 const start=code.indexOf('function '+name+'(');
 const end=code.indexOf('\n}',start);
 assert.ok(start>=0&&end>start);
 return code.slice(start,end+2);
}
function restore(code){
 const modules={16:'finance',17:'facilities',20:'licence',22:'deals',24:'coach-finance',26:'loans'};
 for(const k of ['rescueOptions44','recoveryPlan44']){
  const old=fn(worker,k).replace(/\bmodule(\d+)\b/g,(_,id)=>{
   const n=current.indexOf('world/'+modules[id]+'.js');
   assert.ok(n>=0,id);
   return 'module'+n;
  });
  assert.match(fn(code,k),/gross/);
  code=code.replace(fn(code,k),old);
 }
 return code;
}
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G}=await engine();
const {world_facilities:before}=await engine(undefined,undefined,restore);
const w=C.createWorld('c0',23901);
w.day=119;
F.month11(w,36/52);
D.payroll21(w,36/52);
const reasons={};
let cases=0,proposals=0;
for(const t of Object.values(w.teams)){
 function late(n){
  t.cash=0;t.playerDue11=n;t.salaryDue22=0;t.licenceYear9=w.year;
  t.watch11={lateYear:w.year,lateDay:112,level:5,shortfall:n};
 }
 late(6.22);
 const value=k=>G.saleTerms11(w,t,k)?.sale||0;
 const rest=Object.keys(G.buildings).reduce((s,k)=>s+(k==='stand'?0:value(k)),0);
 const max=Math.max(value('stand'),rest);
 for(const n of [6.22,20,50,100,Math.max(.001,max),max+.001]){
  late(n);
  const a=before.recoveryPlan44(w,t),b=G.recoveryPlan44(w,t);
  assert.deepEqual({...a,reason:b.reason},b);
  cases++;
  if(b.choice.length)proposals++;
  if(a.reason!==b.reason){
   assert.equal(a.reason,'Geen passende verkoop die de hele achterstand dekt.');
   reasons[b.reason]=(reasons[b.reason]||0)+1;
  }
 }
}
console.log({cases,proposals,reasons});
