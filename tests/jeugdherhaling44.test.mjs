import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,talent29:Y}=await engine();
const sample=C.createWorld(null,23901);
sample.day=1;C.academy14.open(sample);
function trial(id,buyer,w=null){
 const opening=!w;
 w??=structuredClone(sample);
 w.day=26;
 const p=Y.locate(w,id).p,t=w.teams[buyer],o=w.teams[p.school29[0]];
 // One vacancy at the home school gives a positive sporting fit.
 if(opening&&buyer==='c104')t.roster.pop();
 const next=()=>Y.approach42(w,t,o,p,R.view14(w,t))?.q;
 function refuse(q){
  const first=+(q.weekly+.002).toFixed(3);
  assert.equal(Y.offer(w,t,o,p,first,q.years,true),'');
  assert.equal(p.race29.due,w.day);
  assert.equal(Y.conclude(w,o,p),false);
  return p.refusals44[t.id+'/'+q.years];
 }
 return {p,t,o,w,next,refuse};
}
for(const [id,buyer] of [['pqa2o2d-0','c104'],['pqa2o2d-0','c108'],['p123i1xp-2','c13']])
 test('Een afgewezen jeugdcontract verlagen levert geen nieuwe poging op bij '+buyer,()=>{
  const {p,t,o,w,next,refuse}=trial(id,buyer);
  const a=next();
  const old=refuse(a);
  assert.notEqual(next()?.years,a.years);
  // A better week, bonus, role or forecast can be reconsidered independently.
  for(const [index,value] of [[0,a.weekly-.001],[2,a.role-1],[3,Math.round(a.minutes)-1],[4,a.fee-1],[5,a.indication+1]]){
   const keep=old[index];old[index]=value;
   assert.equal(next()?.years,a.years,'heroverweging '+index);
   old[index]=keep;
  }
  assert.equal(old[5],a.indication);
  const saved=trial(id,buyer,JSON.parse(JSON.stringify(w)));
  assert.equal(saved.next()?.years,next()?.years);
  // Saves made before explicit price indications still record the package.
  old.length=5;
  assert.notEqual(next()?.years,a.years);
  // A missing historic bonus cannot establish that the new offer is lower.
  old.length=4;
  assert.equal(next()?.years,a.years);
  old[0]=a.weekly;
  assert.notEqual(next()?.years,a.years);
  assert.ok(Y.list(w,o).includes(p)&&!t.roster.includes(p));
  console.log(p.name,t.name,a.years,'j',a.weekly,'ander voorstel',next()?.years);
 });
test('Nieuwe duur kan uitkomst bieden zonder een club achteraf het antwoord te laten lezen',()=>{
 const {p,t,o,w,next,refuse}=trial('perkz5r-0','c8');
 const terms=new Set(),attempts=[];
 w.day=1;
 while(terms.size<4){
  const q=next();assert.ok(q);
  assert.ok(!terms.has(q.years),'dezelfde duur zonder betere voorwaarden');
  terms.add(q.years);
  // Let the player decide only on his due date, using no private response.
  const offer=+(q.weekly+.002).toFixed(3);
  assert.equal(Y.offer(w,t,o,p,offer,q.years,true),'');
  attempts.push([w.day,p.race29.due,q.years,offer]);
  w.day=p.race29.due;
  if(Y.conclude(w,o,p)){
   assert.ok(terms.size>1);
   assert.equal(p.school29[4],t.id);
   console.log(p.name,'getekend bij',t.name,attempts);
   return;
  }
  w.day++;
 }
 assert.fail('Ook een haalbare andere duur moet onderzocht kunnen worden');
});
