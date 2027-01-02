import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_player_dialogue:A,world_deals:D,world_career:C,world_market:M}=await engine();
const sample=C.createWorld(null,23901);

// Record only actual conversations. Never choose a contact, inject a
// bonus, change an agent's answer or give the board a different budget.
function observe(action,save){
 const seen=[],read=A.consult42;
 A.consult42=function(w,t,p,owner,q,weekly,arg){
  const answer=read.apply(this,arguments);
  if(arg==='bonus'){
   const data={t,p,owner,q,weekly,answer,contract:p.contract};
   if(save)save(w,data);
   seen.push(data);
  }
  return answer;
 };
 try{return {result:action(),seen}}finally{A.consult42=read}
}

test('12-03 · de gewone contractronde bespreekt zelf een premie. Dezelfde vraag bij eigen beheer en één ondertekening',()=>{
 const w=structuredClone(sample);w.day=26;
 const {seen}=observe(()=>D.planWindow20(w),(w,row)=>{
  if(row.answer?.counter)row.before=structuredClone(w);
 });
 const entry=seen.find(({p,contract,answer})=>p.contract>contract&&p.week17===answer?.counter?.weekly&&
    p.contract===answer.counter.years&&p.terms20.appearance===answer.counter.flags.appearance);
 assert.ok(entry,'De club komt op de eigen voorwaarden terug in het gesprek.');
 const {t,p,owner,q,weekly,answer,before:z}=entry;
 assert.equal(t.id,owner);
 assert.ok(!D.controls42(w,t));
 assert.ok(q.options20.appearance>0&&q.options20.appearance===p.terms20.appearance);
 const u=z.teams[t.id],r=u.roster.find(a=>a.id===p.id);
 const options={renew:true,owner,urgency:Number(r.contract===1&&D.retention20(z,u,r).starter)};
 const plan=D.opening42(z,u,r,q.weekly,options);
 assert.equal(weekly,plan.opening);
 assert.ok(D.response42(z,u,r,q,weekly).counter>plan.ceiling);
 const x=answer.counter;
 assert.ok(x.weekly<=plan.ceiling);
 assert.equal(x.flags.sign28,q.fee);
 assert.ok(!u.playerTalk34);
 // Switch only the person answering for this employer.
 z.club=u.id;delete z.unemployed20;
 const a=A.respond(z,u,r,owner,'offer',A.snapshot(q,weekly),'bonus');
 assert.equal(a.phase,'counter');
 assert.deepEqual(a.counter,x);
 const sign=()=>M.renew(z,r.id,x.years,x.role,x.weekly,x.flags);
 assert.equal(sign(),false);
 assert.equal(A.respond(z,u,r,owner,'offer',x).phase,'agreed');
 assert.ok(sign());
 assert.equal(sign(),false);
 assert.deepEqual([r.week17,r.contract,r.mood17.role,r.terms20],[p.week17,p.contract,p.mood17.role,p.terms20]);
 assert.equal(u.cash,t.cash);
 console.log(t.name,p.name,'opening, vraag, ruimte, akkoord',weekly,q.weekly,plan.ceiling,x.weekly);
});

test('40-03 · ook na bespreking van de premie kan het vaste loon te hoog blijven',()=>{
 const w=structuredClone(sample);w.day=164;
 const {seen}=observe(()=>D.planWindow20(w),(w,row)=>{
  const {p,t,q}=row;
  const urgency=Number(p.contract===1&&D.retention20(w,t,p).starter);
  row.plan=D.opening42(w,t,p,q.weekly,{renew:true,urgency});
  row.before=structuredClone([p.week17,p.terms20,p.contract]);
 });
 const costly=seen.find(({answer,plan,contract,t,p})=>answer?.counter?.weekly>plan.ceiling&&
   contract===p.contract&&!D.signedToday49(w,t,p));
 assert.ok(costly,'Een voorwaardelijke betaling vergroot de loonruimte niet.');
 const {t,p,before,answer,plan}=costly;
 assert.deepEqual([p.week17,p.terms20,p.contract],before);
 console.log(t.name,p.name,'ruimte en tegenbod',plan.ceiling,answer.counter.weekly);
});

test('H-M15 · hetzelfde prestatiebedrag kan de tegenvraag veranderen. De prognose verhoogt de bestedingsruimte niet',()=>{
 const w=structuredClone(sample);
 // Fixed comparison across employers. Offer one week of the initial wage
 // for each qualifying match. The club itself chooses the opening, the
 // argument and whether to accept the agent's revised terms.
 for(const t of Object.values(w.teams))for(const p of t.roster){
  if(p.loan||p.contract!==1||D.controls42(w,t))continue;
  const base=D.proposal(w,t,p,t,3,p.mood17.role);
  if(!base?.willing)continue;
  const q=D.negotiate20(w,t,p,base,{appearance:base.weekly});
  const options={renew:true,owner:t.id};
  const before=structuredClone([t.cash,p.week17,p.terms20]);
  const {seen,result}=observe(()=>D.bid42(w,t,p,q,p,options));
  if(!result||!seen.length)continue;
  const [{weekly,answer}]=seen;
  const plain=A.consult42(w,t,p,t.id,q,weekly,'package');
  if(!(answer.counter?.weekly<plain.counter?.weekly))continue;
  const plan=D.opening42(w,t,p,q.weekly,options);
  assert.deepEqual([t.cash,p.week17,p.terms20],before);
  assert.deepEqual(plain.offer,answer.offer);
  assert.deepEqual({...plain.counter,weekly:result.weekly},answer.counter);
  assert.ok(result.weekly>=result.minimum&&result.weekly<=plan.ceiling);
  assert.equal(result.options20.appearance,base.weekly);
  assert.equal(weekly,plan.opening);
  assert.equal(result.weekly,answer.counter.weekly);
  // A nominal match payment and a scoring bonus without public goals
  // are not equivalent to a credible opportunity to bridge the gap.
  assert.equal(p.life20?.goals||0,0);
  for(const flags of [{},{appearance:.001},{goal28:base.weekly}]){
   const basic=D.negotiate20(w,t,p,base,flags);
   const other=D.opening42(w,t,p,basic.weekly,options);
   assert.ok(D.response42(w,t,p,basic,other.opening).counter>other.ceiling);
   const attempt=observe(()=>D.bid42(w,t,p,basic,p,options));
   assert.equal(attempt.seen.length,0);
   assert.equal(attempt.result,null);
  }
  // Two official goals change the case for discussing the same goal
  // bonus. Identical goals in a friendly leave no such public record.
  for(const type of ['friendly','league']){
   D.record20(w,t,p,{type,sc:[2,0]},{playerEvents:[[{goals:2}],[]]},0,0,90);
   const goals=D.negotiate20(w,t,p,D.proposal(w,t,p,t,3,p.mood17.role),{goal28:base.weekly});
   const trial=observe(()=>D.bid42(w,t,p,goals,p,options));
   assert.equal(trial.seen.length,type==='friendly'?0:1);
   if(trial.seen.length){
    const limit=D.opening42(w,t,p,goals.weekly,options);
    assert.ok(trial.seen[0].answer.counter.weekly>limit.ceiling);
    assert.equal(trial.result,null);
   }
  }
  console.log(t.name,p.name,'tegenvraag als pakket en met premieargument',plain.counter.weekly,result.weekly);
  return;
 }
 assert.fail('Geen werkelijk tegenbod met een andere loonvraag gevonden.');
});
