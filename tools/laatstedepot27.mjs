// Follow a single binding transfer through the Heist insolvency. Run only
// with the trusted, local season-5 fixture of the recorded calendar.
import {writeFileSync as write, readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {serialize, deserialize} from 'node:v8';
import {gzipSync as pack,gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [src]=process.argv.slice(2);
const digest=data=>createHash('sha256').update(data).digest('hex');
const build=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const euro=x=>Math.round((x||0)*1000);
const {world_career:C,world_finance:F}=await engine();
const path=src+'/before-5-27.v8.gz',raw=file(path),data=deserialize(unpack(raw));
const {w}=data;
assert.equal(build,data.build);
assert.ok(w.day===27&&w.year===5&&w.seed===23901&&w.unemployed20);
const seller=w.teams.c232,player=seller.roster[0],steps=[],daily=[];
assert.equal(seller.roster.length,1);
const record=unpack(file(src+'/continuity-5.jsonl.gz')).toString().trim().split('\n').map(l=>JSON.parse(l))
 .filter(r=>r[1]>=27&&r[1]<=35&&r[2]==='day');
let buyer;
for(const key of ['reserve14','refund14','release14']){
 const orig=F[key];
 F[key]=function(world,club,...others){
  const transfer=others.at(-1);
  if(world!==w||transfer.id!==player.id)return orig.apply(this,arguments);
  const state=()=>({buyer:euro(club.cash),seller:euro(seller.cash),reserved:euro(-club.flows?.depot14),
   confirmed:F.depositIndex44(w,club,transfer)>=0,registered:seller.roster.includes(player)});
  const before=state(),ok=orig.apply(this,arguments);
  if(ok){
   buyer=club;
   steps.push({day:w.day,key,from:seller.id,to:club.id,club:club.name,fee:euro(transfer.fee),signing:euro(transfer.signing),
    due:transfer.start,before,after:state()});
  }
  return ok;
 };
}
let checks=0;
for(let day=27;day<=35;day++){
 if(process.argv[3]&&day===35)write(process.argv[3],pack(serialize({w,build}),{level:1}),{flag:'wx'});
 const start=Date.now();
 C.advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
 for(const r of record.filter(r=>r[1]===day)){
  const t=w.teams[r[3]];
  assert.deepEqual([t.cash,t.playerDue11,t.salaryDue22,t.debt20].map(euro),r.slice(4,8).map(euro),r[3]+'/'+day);
  checks++;
 }
 const held=w.forward14?.find(x=>x.id===player.id);
 daily.push({day,agreed:!!held,depot:!!(held&&F.depositIndex44(w,buyer,held)>=0),
  seller:euro(seller.cash),players:euro(seller.playerDue11),coach:euro(seller.salaryDue22),free:w.free.some(x=>x.id===player.id),
  registered:seller.roster.includes(player),insolvent:!!seller.insolvent22});
 console.error(day,Date.now()-start,checks,steps.map(x=>x.key),daily.at(-1).seller);
}
const e=w.estates22.find(x=>x.id===seller.id&&x.year===5);
assert.ok(e&&e.day===35);
assert.equal(euro(e.unpaid),162254);
assert.equal(steps.length,2);
const [debit,credit]=steps;
assert.equal(debit.key,'reserve14');assert.equal(credit.key,'refund14');
for(const k of ['from','to','fee','signing','due'])assert.equal(debit[k],credit[k]);
assert.equal(debit.day,28);assert.equal(credit.day,35);
for(const x of steps){
 const amount=(x.fee+x.signing)*(x===debit?1:-1);
 assert.equal(x.before.buyer-x.after.buyer,amount);
 assert.equal(x.after.reserved-x.before.reserved,amount);
 assert.equal(x.before.seller,x.after.seller);
 assert.ok(x.before.registered&&x.after.registered);
 assert.ok(x.before.confirmed!==x.after.confirmed);
}
assert.ok(!w.forward14?.some(x=>x.id===player.id));
assert.ok(!buyer.deposits14?.some(x=>x.id===player.id));
assert.equal(w.free.filter(p=>p.id===player.id).length,1);
assert.ok(!buyer.roster.some(x=>x.id===player.id));
assert.ok(raw.equals(file(path)));
console.log(JSON.stringify({build,hash:digest(raw),id:player.id,name:player.name,checks,steps,daily,estate:euro(e.unpaid)}));
