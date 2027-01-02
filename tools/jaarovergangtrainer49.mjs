// Read a trusted, locally generated closing snapshot. No season is replayed.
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
globalThis.peekStart49=(phase,copy)=>{
 assert.equal(w,copy);
 assert.ok(!samples[phase]);
 const sample=samples[phase]={};
 for(const t of Object.values(w.teams)){
  const b=t.boss20,c=b?.deal21,a=t.coachAppointment;
  const bill=(t.unpaid22||[]).filter(r=>r.id===b?.id&&r.text==='Tekengeld').reduce((n,r)=>n+euro(r.amount),0);
  sample[t.id]={cash:euro(t.cash),person:b?.id,contract:c?.start,earned:euro(b?.earned21),appointment:a?.year,
   fee:euro(a?.fee),flow:euro(t.flows?.coach),bill,closing:euro(t.ledger?.closing),arrears:euro(t.salaryDue22),
   pay:euro(c?.pay),decision:t.licence?.action,level:t.division+1};
 }
};
const {world_career:C}=await engine(undefined,undefined,s=>{
 for(const [phase,target,after] of [
  ['before','reviewCoaches(w,destination);',false],
  ['offer','reviewCoaches(w,destination);',true],
  ['ruling','licenceReview(w,positions,msg=>note(w,msg));',true],
  ['opening','.startCareer21(w);',false]
 ]){
  assert.equal(s.split(target).length,2,target);
  const marker='globalThis.peekStart49("'+phase+'",w);';
  if(!after&&target[0]==='.'){
   const at=s.indexOf(target);
   const dot=s.lastIndexOf(';',at);
   assert.ok(dot>=0&&at-dot<40);
   s=s.slice(0,dot+1)+marker+s.slice(dot+1);
  }else s=s.replace(target,after?target+marker:marker+target);
 }
 return s;
});
assert.ok(C.newSeason(w));
globalThis.peekStart49('end',w);
const original=deserialize(file(folder+'/after-'+season+'.v8')).w;
const same=isDeepStrictEqual(w,original);
if(mode==='basis')assert.ok(same,'De waarneming mag geen uitkomst veranderen.');
assert.ok(w.year===+season+1&&w.day===0);
const rows=[];
for(const [id,offer] of Object.entries(samples.offer)){
 if(offer.appointment!==w.year||offer.contract!==w.year||!offer.fee)continue;
 const fields=Object.fromEntries(Object.entries(samples).map(([k,s])=>[k,s[id]]));
 const t=w.teams[id];
 rows.push({id,name:t?.name,coach:t?.boss20?.name,...fields});
}
console.log(JSON.stringify({season:+season,build,source,fixture:hash(raw),same,rows}));
