// Feed a recorded situation to the current board. No controller or course
// changes the old snapshot. This is not a replay of a historical decision.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as read,writeFileSync as save} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_education:E,world_board:B,hall32:H}=await engine();
const [input,file]=process.argv.slice(2);
assert(input&&file,'Gebruik de meetmap als invoer en een JSON-bestand als uitvoer.');
const out={scenarios:[],total:0,full:0};
// Keep the cash, roster, trust and all scores identical in the control.
// Only hide the coach identity from regular reports, as distinct from the
// owner record. Never change a fixture or the historical world itself.
function comparison(w){
 const control={...w,fixtures:w.fixtures.map(f=>f.summary23?{...f,summary23:[[],...f.summary23.slice(1)]}:f)};
 const observed={matches:0,explicit:0,sheet:0,current:0,replaced:0,interim:0,unknown:0,owner:0};
 for(const f of w.fixtures){
  if(!f.sc||f.withdrawn22||!(f.type==='league'||f.type==='wait'&&f.pool21))continue;
  observed.matches++;
  for(const [side,c] of [f.h,f.a].entries()){
   const t=w.teams[c],id=B.trainer45(f,c);
   if(f.trainers22?.[c])observed.explicit++;
   if(f.summary23?.[0]?.[side]?.[0])observed.sheet++;
   if(!id)observed.unknown++;
   else if(f.human22===c&&id!=='me')observed.owner++;
   else if(id!==t.boss20.id||f.day<B.started45(w,t))observed.replaced++;
   else{
    observed.current++;
    if(t.boss20.caretaker21)observed.interim++;
   }
  }
 }
 assert.equal(observed.matches*2,observed.current+observed.replaced+observed.unknown+observed.owner);
 return {control,observed};
}
const openings=process.argv[4]==='--openingen';
for(const year of openings?[1,2,3]:[1,2])for(const day of openings?[0]:[17,164]){
 const {w,build}=deserialize(gunzipSync(read(input+'/before-'+year+'-'+day+'.v8.gz')));
 assert.equal(w.year,year);assert.equal(w.day,day);
 out.source??=build;assert.equal(out.source,build);
 const live=H.live(w),results={},examples=[];
 const {control,observed}=comparison(w);
 const changed={total:0,interim:0,example:null};
 const education=structuredClone(w.education49);
 for(const [id,x] of live)if(x.t){
  const cash=x.t.cash;
  for(const key of Object.keys(E.courses)){
   const q=E.offer(w,id,key,100,true,null,live);
   const baseline=E.offer(control,id,key,100,true,null,live);
   if(q.ok!==baseline.ok||q.share!==baseline.share||q.leave!==baseline.leave){
    changed.total++;
    if(x.b.caretaker21)changed.interim++;
    changed.example??={club:x.t.name,coach:x.b.name,course:E.courses[key].name,
     control:[baseline.share,baseline.leave,baseline.reason],actual:[q.share,q.leave,q.reason]};
   }
   const tag=!q.ok?q.answer||'Overig':q.share===100?'Volledig':q.share?'Gedeeltelijk':q.leave?'Alleen verlof':'Overig';
   results[tag]=(results[tag]||0)+1;
   out.total++;
   if(tag==='Volledig'){
    examples.push({club:x.t.name,course:E.courses[key].name,answer:q.answer,reason:q.reason,leave:q.leave,repayment:q.bound});
    out.full++;
   }
  }
  assert.equal(x.t.cash,cash);
 }
 assert.deepEqual(w.education49,education);
 out.scenarios.push({year,day,observed,changed,results,examples});
}
save(file,JSON.stringify(out,null,2)+'\n');
console.log(out.source,out.total,out.full);
