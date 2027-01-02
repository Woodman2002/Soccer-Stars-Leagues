// Uitkomst van het werkelijke eerste bod. De waarnemer leest de bestaande
// vergelijking bij de speler, wijzigt geen voorstel en geeft geen informatie door.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const site=process.env.SSL_SITE||'dist/site';
const sha=x=>createHash('sha256').update(x).digest('hex');
const state=w=>sha(JSON.stringify(w));
const euro=x=>x==null?null:Math.round(1000*x);
const hash=sha(file(site+'/world/game-worker.js'));
const rows=file(process.argv[2],'utf8').trim().split('\n').map(s=>JSON.parse(s));
const source=rows.find(q=>q.fingerprint.user===null);
assert.equal(source.fingerprint.build,hash);
const offers=source.register.filter(q=>q[0]==='bod');
assert.equal(offers.length,1);
const [_,id,name]=offers[0];
async function run(observe){
 const {world_career:C,world_market:M}=await engine();
 const w=C.createWorld(null,source.fingerprint.seed);
 w.perHalf=20;
 assert.equal(state(w),source.fingerprint.start);
 C.advance(w,{until:0,stop:false});
 assert.equal(state(w),source.fingerprint.slot);
 const all=(w.tenders28||[]).filter(q=>q.id===id);
 const agent=(a)=>({club:a.buyer,naam:w.teams[a.buyer]?.name,tot:a.due,loon:euro(a.deal.weekly),
  jaren:a.deal.years,rol:a.deal.role,teken:euro(a.deal.fee)});
 const history=all.map(agent);
 const offer=all.find(x=>x.buyer==='c211');
 assert.ok(offer&&offer.due===1);
 const applications=[];
 if(observe){
  const inner=M.liveCandidate44;
  M.liveCandidate44=function(world,p,x){
   const value=inner.apply(this,arguments);
   if(p.id===id)applications.push({...agent(x),geldig:!!value,voorkeur:value?.score});
   return value;
  };
 }
 C.advance(w,{until:1,stop:false});
 assert.equal(w.day,2);
 const signed=Object.values(w.teams).filter(t=>t.roster.some(p=>p.id===id));
 const pending=(w.tenders28||[]).filter(o=>o.id===id).map(agent);
 const registered=signed.map(t=>{
  const p=t.roster.find(p=>p.id===id);
  return {club:t.id,naam:t.name,loon:euro(p.week17),jaren:p.contract,teken:euro(p.terms20.sign28)};
 });
 const movements=w.globe20.transfers.filter(r=>r[0]===w.year&&r[2]===id);
 return {build:hash,bron:source.fingerprint.slot,slot:state(w),id,naam:name,voorstellen:history,
  toets:applications,open:pending,ingeschreven:registered,transacties:movements};
}
const measured=await run(true);
const control=await run(false);
assert.deepEqual({...measured,toets:[]},control);
console.log(JSON.stringify(measured));
