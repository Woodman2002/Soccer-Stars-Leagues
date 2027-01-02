// Herhaal op de geleverde bundel. SSL_ROOT mag naar een andere bronmap wijzen.
// De controle verandert alleen de opdracht aan de bestuurder en de hersteltermijn.
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {engine}=await import(pathToFileURL(resolve(process.env.SSL_ROOT??'.','tests/bundle.mjs')));
const {world_career:C,world_abroad:B,world_deals:D,world_loans:L}=await engine();
const hash=createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE??'dist/site','world/game-worker.js'))).digest('hex');
const start=C.createWorld('c0',23901), cases=[];
function run(target,controller,until,first){
 const w=structuredClone(start);
 if(controller==='AI')w.club='c1';
 const s=B.employer42(w,'extESP'),t=w.teams[target]||B.employer42(w,target);
 const p=s.roster.find(x=>x.id==='p1s636f3-0');
 assert.equal(p?.name,'Carlos Gil');
 assert.equal(D.controls42(w,t),controller==='mens');
 assert.ok(L.canLend29(w,s,p));
 const price=B.quote42(w,s,p,t,true,1).ask, before=[s.cash,t.cash];
 const bid={loan:true,share:1,fee:price};
 const response=B.submit42(w,t,s,p,bid);
 assert.equal(response.reason,'');
 if(!first){w.day=response.due;}
 else{w.crossBids42.length=0}
 if(until)p.injuredUntil=until;
 const can=L.canLend29(w,s,p);
 const check=B.check42(w,t,s,p,bid);
 const path=L.pathway42(w,s,t,p);
 const fresh=first?B.submit42(w,t,s,p,bid):response;
 w.day=response.due;B.settle42(w);B.settle42(w);
 const gone=t.roster.includes(p);
 assert.equal(s.roster.includes(p),!gone);
 assert.equal(gone,!!p.loan);
 const debit=gone?price:0,round=x=>Math.round(x*1000)/1000;
 assert.deepEqual([round(s.cash-before[0]),round(before[1]-t.cash)],[debit,debit]);
 assert.equal((w.foreignFlows42||[]).filter(o=>o.id===p.id).length,Number(gone));
 if(!until)assert.equal(gone,true);
 if(process.env.CHECK_LOANS==='1'&&until){
  assert.equal(!!check.deal,false);
  assert.equal(gone,false);
 }
 return {target,controller,first,until,day:response.due,can,minutes:Math.round(path.minutesAway),cost:price,reason:check.reason||fresh.reason||'',moved:gone,paid:debit};
}
for(const [target,mode] of [['c0','mens'],['c0','AI'],['extENG','extern']]){
 for(const [until,first] of [[0,false],[10,true],[10,false],[150,false],[190,false]]){
  cases.push(run(target,mode,until,first));
 }
}
for(let i=0;i<5;i++)assert.deepEqual({...cases[i],controller:'AI'},cases[i+5]);
console.log(JSON.stringify({hash,seed:23901,id:'p1s636f3-0',player:'Carlos Gil',cases},null,2));
