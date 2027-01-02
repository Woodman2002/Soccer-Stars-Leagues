import {oudeBeginstand} from './beginstand.mjs';
// De getoetste weigeringen gaan uit van de oorspronkelijke concurrenten voor speeltijd en looptijden.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,talent29:Y}=await engine();
const sample=oudeBeginstand(23901,null);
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
  // Matching the request is a genuine change even if the old
  // offer fell short by just one euro. Isolate that case first.
  if(buyer==='c13'){
   assert.equal(a.weekly,a.indication);
   const prior=old[0];
   old[0]=a.weekly-.001;
   assert.equal(next()?.years,a.years);
   old[0]=prior;
  }
  // A few euros or an extra minute of estimated playing time do not
  // put the same job ahead of all alternative terms again.
  for(const [index,value] of [[0,a.weekly-.001],[3,Math.round(a.minutes)-1],[5,a.indication+.001]]){
   const keep=old[index],indication=old[5];
   old[index]=value;
   if(index===0&&buyer==='c13')old[5]=value;
   assert.notEqual(next()?.years,a.years,'kleine afwijking '+index);
   old[index]=keep;old[5]=indication;
  }
  for(const [index,value] of [[0,a.weekly*.95],[2,a.role-1],[3,Math.round(a.minutes)-15],[4,0],[5,a.indication*1.1]]){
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
for(const cautious of [false,true])test('Go Ahead kan Thompson direct overtuigen bij de eerste duur · '+(cautious?'kostenbewust':'gebruikelijk'),()=>{
 const {p,t,o,w,next}=trial('perkz5r-0','c8');
 if(cautious)t.board20.finance=1;
 w.day=1;
 const q=next(),path=R.minutes42(w,t,R.report9(w,t,p),undefined,'now');
 assert.equal(q.minutes,path.minutes);
 assert.equal(q.years,3);assert.equal(q.role,7);
 const pay=cautious?+(q.weekly+.002).toFixed(3):q.weekly;
 assert.equal(Y.offer(w,t,o,p,pay,q.years,true),'');
 w.day=p.race29.due;
 assert.ok(Y.conclude(w,o,p));
 assert.equal(p.school29[4],t.id);
 assert.equal(p.week17,pay);
 console.log(p.name,t.name,w.day,pay,Math.round(q.minutes));
});
test('Nieuwe duur kan uitkomst bieden zonder een club achteraf het antwoord te laten lezen',()=>{
 // Kortrijk has a real second offer after the first duration is
 // rejected. Keep the actual board, pupil, terms and decision dates.
 const {p,t,o,w,next}=trial('p181o8mu-2','c221');
 const terms=new Set(),attempts=[];
 w.day=1;
 while(terms.size<4){
  const q=next();assert.ok(q);
  assert.ok(!terms.has(q.years),'dezelfde duur zonder betere voorwaarden');
  terms.add(q.years);
  // Let the player decide only on his due date, using no private response.
  const offer=q.weekly;
  assert.equal(Y.offer(w,t,o,p,offer,q.years,true),'');
  attempts.push([w.day,p.race29.due,q.years,offer]);
  w.day=p.race29.due;
  if(Y.conclude(w,o,p)){
   assert.ok(terms.size>1);
   assert.deepEqual(attempts,[[1,5,3,.7],[6,10,2,.69]]);
   assert.equal(p.school29[4],t.id);
   console.log(p.name,'getekend bij',t.name,attempts);
   return;
  }
  w.day++;
 }
 assert.fail('Ook een haalbare andere duur moet onderzocht kunnen worden');
});
test('Afgewezen pakket vergelijken over dezelfde looptijd, met tekengeld en vraag van de zaakwaarnemer',()=>{
 const old=[12.539,3,1,228,48,12.012];
 const q={weekly:12.539,years:3,role:1,minutes:228,fee:48,indication:12.012};
 const result=changes=>Y.reconsider44(old,{...q,...changes});
 for(const c of [{},{weekly:12.513,minutes:203,indication:12.007,fee:47},{weekly:12.54},
  {fee:49,weekly:12.5},{weekly:12.42,indication:11.9},{minutes:242},{score:100,accept:true}])
  assert.equal(result(c),false,JSON.stringify(c));
 for(const c of [{role:2},{years:4},{minutes:243},{weekly:12.7},{indication:11.7},{fee:62}])
  assert.equal(result(c),true,JSON.stringify(c));
 const raised=[12.011,3,1,228,48,12.012];
 assert.ok(Y.reconsider44(raised,{...q,weekly:12.012}),'Voor het eerst de gevraagde beloning bieden');
 assert.ok(Y.reconsider44(null,q));
 // 80 euro per week is worth 12,480 euro over 156 weeks, 10,400 over
 // 130. Only the summer contract improves by a full asking wage.
 assert.equal(result({weekly:12.619}),true);
 assert.equal(result({weekly:12.619,payOffset49:-.5}),false);
});
test('Een herhaalde rol herkent de eigen weigering, ook na een ander gesprek en herladen',()=>{
 const {p,t,o,w,next,refuse}=trial('pqa2o2d-0','c104'),a=next();
 const old=refuse(a);
 const key=t.id+'/'+a.years;
 const memory=w=>Y.previous44(Y.locate(w,p.id).p,t.id,a);
 assert.deepEqual(memory(w),old);
 p.refusals44[key]=[...old];
 p.refusals44[key][2]++;
 assert.equal(memory(w),undefined);
 refuse(a);
 assert.deepEqual(Y.previous44(p,t.id,{...a,role:a.role+1})[2],a.role+1);
 assert.deepEqual(memory(JSON.parse(JSON.stringify(w))),old);
 assert.equal(Y.previous44(p,'c108',a),undefined);
});
