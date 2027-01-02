// Passively observe one copy of a trusted local season close. Never load a
// user-supplied V8 file. Both worlds use the original contracts and results.
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {isDeepStrictEqual} from 'node:util';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [folder,season,mode='basis']=process.argv.slice(2);
assert.ok(folder&&Number.isSafeInteger(+season)&&['basis','vergelijk'].includes(mode));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const build=hash(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const fixture=folder+'/before-'+season+'-172-close.v8.gz',raw=file(fixture);
const {w,build:source}=deserialize(unpack(raw));
assert.equal(build===source,mode==='basis');
assert.equal(w.year,+season);
assert.ok(w.finished&&w.day===172&&w.unemployed20);
const euro=v=>Math.round((v||0)*1000);
const samples={};
globalThis.peek27=(phase,copy)=>{
 assert.equal(w,copy);
 assert.ok(!samples[phase]);
 const sample=samples[phase]={};
 for(const t of Object.values(w.teams)){
  const b=t.flows||{};
  sample[t.id]={cash:euro(t.cash),players:euro(t.playerDue11),coach:euro(t.salaryDue22),division:t.division+1,licence:t.licence?.action,
   receipt:euro(t.ledger?.transition),terms:euro(b.term20),fee:euro(b.fees),bonus:euro(b.bonus),transfers:euro(b.signings),sales:euro(b.sales)};
 }
};
const {world_career:C}=await engine(undefined,undefined,s=>{
 for(const [phase,target] of [
  ['zitting','licenceReview(w,positions,msg=>note(w,msg));'],
  ['koop','.resolve42(w,positions);'],
  ['overgang','const qualified28=new Set(w.nextEntries41.flat());'],
  ['coach','.finishSeason(w,positions,qualified28,coachClaims34);'],
  ['spelers','updateLeagues(w,positions);']
 ]){
  assert.equal(s.split(target).length,2,target);
  s=s.replace(target,target+'globalThis.peek27("'+phase+'",w);');
 }
 return s;
});
assert.ok(C.newSeason(w));
globalThis.peek27('einde',w);
const original=deserialize(file(folder+'/after-'+season+'.v8')).w;
const same=isDeepStrictEqual(w,original);
if(mode==='basis')assert.ok(same,'De waarneming mag geen uitkomst veranderen.');
assert.ok(w.year===+season+1&&w.day===0);
const rows=[];
for(const t of Object.values(w.teams)){
 const id=t.id,actual=original.teams[id];
 const estate=w.estates22?.find(e=>e.id===id&&e.year===+season);
 if(!estate&&!t.salaryDue22&&!t.playerDue11&&!actual.salaryDue22&&!actual.playerDue11&&
    !original.estates22?.some(e=>e.id===id&&e.year===+season))continue;
 const phases=Object.fromEntries(Object.entries(samples).map(([k,v])=>[k,v[id]]));
 const positions=w.history.find(y=>y.year===+season).clubs[id];
 rows.push({id,club:t.name,place:positions?.place,old:positions?.division+1,phases,unpaid:(t.unpaid22||[]).filter(x=>x.year===+season&&x.day===172).map(q=>[q.text,euro(q.amount)]),
  estate:estate&&{day:estate.day,claims:euro(estate.claims11),newCredit:euro(estate.loan),opening:euro(t.cash),
   wages:euro(t.salaryDue22)+euro(t.playerDue11),contracts:t.roster.length}});
}
assert.ok(raw.equals(file(fixture)));
console.log(JSON.stringify({source,build,season:+season,same,rows}));
