// Gebruik alleen lokale V8-opnamen van tools/reeks240.py.
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [src,out]=process.argv.slice(2);
assert.ok(src&&out);
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const build=hash(src+'/dist/site/world/game-worker.js');
const round=hash(src+'/dist/site/world/game-round.js');
mkdirSync(out,{recursive:true});
for(let year=1;existsSync(src+'/after-'+year+'.v8.gz');year++){
 const {w,meta,schedules}=deserialize(gunzipSync(readFileSync(src+'/after-'+year+'.v8.gz')));
 assert.deepEqual([meta.build,meta.roundBuild,meta.seed,meta.half,w.year,w.day],[build,round,23901,20,year+1,0]);
 const rows=schedules[year-1],clubs={},payments=[];
 const records=Object.values(w.teams);
 for(const t of records){
  const b=t.ledger;
  const appointments=(t.coachingHistory||[]).filter(x=>x.year===year&&x.buyout>0);
  for(const x of appointments)payments.push({id:x.id,name:x.name,day:x.day,from:x.from,to:t.id,price:Math.round(x.buyout*1000)});
  clubs[t.id]={name:t.name,cash:Math.round(t.cash*1000),year:b?.year,opening:Math.round(1000*t.opening),
   closing:Math.round(1000*b?.closing),claims:t.flows,licence:t.licence?.action,bank:t.bank10,established:t.founded21};
 }
 const add={meta,year,rows,club:w.club,user:w.unemployed20?'vrij':w.teams[w.club].name,
   clubs,payments,bankClaims:(w.estates22||[]).filter(e=>e.year===year).map(e=>{
    const euro=x=>Math.round(x*1000);
    const claims=(e.creditors11||[]).filter(x=>x.kind==='principal');
    const principal=claims.reduce((s,x)=>s+euro(x.amount),0);
    assert.equal(principal,euro(e.debt));
    return {id:e.id,name:e.name,year:e.year,day:e.day,closed:e.closed,principal,
      paid:claims.reduce((s,x)=>s+euro(x.paid),0),opening:euro(e.loan),arrears:euro(e.unpaid)};
   }),estates:w.estates22?.map(e=>[e.id,e.name,e.year,e.loan,e.cash])||[]};
 console.log(year,rows.join(','),records.length,payments.length,payments.reduce((s,x)=>s+x.price,0),add.user);
 writeFileSync(out+'/overstappen-'+year+'.json',JSON.stringify(add));
}
