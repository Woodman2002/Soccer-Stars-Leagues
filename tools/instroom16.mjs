// 16-13. Read archived worlds, independently compare the appointments
// with current roles and test the same hiring decisions on a work copy.
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const worker='world/game-worker.js';
const source=read((process.env.SSL_SITE||'dist/site')+'/'+worker);
const hash=x=>createHash('sha256').update(x).digest('hex');
const game=await engine();
const {world_education:E,world_coach_record:R}=game;
const input=process.argv.slice(2);
assert.ok(input.length,'Geef de oorspronkelijke dossiers op.');
const tally=(list,key)=>Object.fromEntries(Object.entries(Object.groupBy(list,key)).map(([k,a])=>[k,a.length]));
const count=(rows,predicate)=>rows.filter(predicate).length;
function history(w){
 const h=w.hall32,g=w.globe20;
 const nation=s=>Object.hasOwn(g.nations,s.c);
 const roles=Object.groupBy(h.spells,s=>s.id);
 const clubs=new Set(Object.values(w.teams).map(t=>t.boss20?.id));
 const nations=new Set(Object.values(g.nations).map(x=>x.coach?.id));
 const assistants=new Set(Object.values(w.teams).map(t=>t.assistant40?.id));
 const free=new Map(g.coaches.map(x=>[x.id,x]));
 assert.equal(free.size,g.coaches.length);
 const status=id=>{
  assert.ok([clubs,nations,free].filter(pool=>pool.has(id)).length<=1,id);
  if(clubs.has(id))return 'club';
  if(nations.has(id))return 'land';
  if(free.has(id))return 'vrij';
  return assistants.has(id)?'assistent':'uit';
 };
 const archived=g.retired.map(row=>({row,player:JSON.parse(row[9])}));
 const data=archived.filter(x=>x.player.coach26).map(({row,player})=>{
  const id='ex'+row[0],job=roles[id]||[],s=status(id);
  assert.equal(h.names[id],row[1]);assert.ok(h.people[id]);
  const c=job.find(q=>!nation(q)),n=job.find(nation);
  const recent=job.at(-1),b=free.get(id);
  if(s==='club'||s==='land')assert.ok(recent&&!recent.end,id);
  if(s==='vrij')assert.ok(!recent||recent.end,id);
  return {id,name:row[1],nat:row[2],age:row[3],year:player.end26,peak:row[4],level:h.people[id].q,
   first:c?.c||null,national:n?.c||null,now:s,availableCash:b?E.funds(w,b):null,
   route:job.map(r=>[r.c,r.start,r.end??null,r.why||null])}
 });
 const ids=new Set(data.map(x=>x.id));
 assert.equal(ids.size,data.length);
 assert.deepEqual(new Set(Object.keys(h.people).filter(x=>x.startsWith('ex'))),ids);
 const trace=Object.keys(h.people).filter(id=>id!=='me').map(id=>{
  const job=roles[id]||[],statusNow=status(id);
  const type=id.startsWith('ex')?'oud-speler':({
   M:'eerste trainer',N:'bondsprofiel',F:'vrije starter',I:'assistent',O:'lokaal',R:'vervanger'
  })[id[0]];
  assert.ok(type,id);
  return {id,type,job,statusNow}
 });
 const route=rows=>({people:rows.length,club:count(rows,x=>x.first),countryOnly:count(rows,x=>!x.first&&x.national),
  noAppointment:count(rows,x=>!x.first&&!x.national),current:tally(rows,x=>x.now),
  freeWithPay:count(rows,x=>x.availableCash>0),freeNeverHired:count(rows,x=>x.now==='vrij'&&!x.first&&!x.national)});
 const byType=Object.fromEntries(Object.entries(Object.groupBy(trace,x=>x.type)).map(([k,a])=>[k,{
  count:a.length,club:count(a,x=>x.job.some(s=>!nation(s))),national:count(a,x=>x.job.some(nation)),now:tally(a,x=>x.statusNow)
 }]));
 const buckets=tally(archived,({player:x,row:r})=>x.outside?'outside':!r[5]&&!r[7]?
  x.outside42>0?'onlyAbroad':'noMatches':x.coach26?'coaching':'otherChoice');
 const split=Object.fromEntries(Object.entries(Object.groupBy(data,x=>x.year)).map(([k,a])=>[k,route(a)]));
 const marks=data.toSorted((a,b)=>a.peak-b.peak);
 const examples=[
  marks[0],marks.at(-1),data.find(x=>x.now==='vrij'&&x.first),data.find(x=>x.now==='land'),
  data.find(x=>x.now==='uit'),data.find(x=>x.now==='vrij'&&!x.first&&!x.national)
 ].filter(Boolean);
 const counters={retired:archived.length,choices:buckets,profile:byType,former:route(data),byYear:split,examples};
 return {counters,data}
}

// Only expose measurements to this Node process. The selected coach,
// the contract, reservations, club cash and free pool are compared below
// with an uninstrumented run of the same official release.
const traced=await engine(worker,undefined,code=>{
 const before="const roll=random(hash([w.seed,w.year,individual,t.id,'interesse'].join('/')))();";
 const after='if(!best&&(now||!retires&&!dissatisfied))return null;';
 for(const needle of [before,after])assert.equal(code.split(needle).length,2);
 return code.replace(before,before+`
  observer16.choice({id:individual,interest,roll,terms:{project,club,loyalty:-loyalty,level:-level,style:-style,salary,duration,abroad}});
 `).replace(after,`observer16.hire(w,t,applicants,affordable,best,retires||dissatisfied?0:cost);
 `+after)+'\nexport const observer16={};\n';
});
const yes=(n,roll)=>roll<1/(1+Math.exp(-n/3));
const choices=new Map(),reports=[],pairs=[];
traced.observer16.choice=x=>choices.set(x.id,x);
traced.observer16.hire=(w,t,pool,priced,best,cost)=>{
 const former=[...pool.keys()].filter(id=>id.startsWith('ex'));
 // Remove only the educational signal in a read of the same shortlist.
 const neutral={...w,education49:undefined};
 const quotes=priced.map(x=>{
  const z=choices.get(x.id),free=!x.source32;
  assert.ok(z);
  assert.equal(yes(z.interest,z.roll),x.accept25);
  const preference=!x.accept25&&free?Object.entries(z.terms).filter(([_,v])=>v<0&&yes(z.interest-v,z.roll)).map(([k])=>k):[];
  const permit=traced.world_deals.coachPermit11(w,t,x.upfront+(x.buyout||0)+cost,x.contract.pay).ok;
  const weight=traced.world_jobs.diploma49(w,t,x)?.weight||0;
  if(weight){
   const measured=traced.world_jobs.suitability(w,t,x,x.style)-traced.world_jobs.suitability(neutral,t,x,x.style);
   assert.ok(Math.abs(measured-weight)<1e-8)
  }
  return {id:x.id,accepted:x.accept25,permit,fit:x.fit,weight,preference};
 });
 const order=(x,y)=>y.fit-x.fit||x.id.localeCompare(y.id);
 const eligible=quotes.filter(q=>q.accepted&&q.permit);
 const chosen=eligible.toSorted(order)[0];
 assert.equal(chosen?.id,best?.id);
 const without=eligible.map(q=>({...q,fit:q.fit-q.weight})).sort(order)[0];
 const ex=quotes.filter(x=>x.id.startsWith('ex'));
 const effects=ex.flatMap(q=>q.preference);
 const strongest=eligible.filter(x=>x.id.startsWith('ex')).toSorted(order)[0];
 const people=former.map(id=>{
  const q=ex.find(p=>p.id===id);
  const recent=traced.world_coach_market.recentlyLeft(w,t,pool.get(id));
  if(recent)assert.ok(!q);
  const step=recent?'recent':!q?'budget':!q.accepted?'declined':!q.permit?'permit':id===best?.id?'hired':'competition';
  return {id,club:t.id,step,weight:q?.weight||0};
 });
 pairs.push(...people);
 reports.push({id:t.id,name:t.name,candidates:pool.size,quoted:quotes.length,permitted:eligible.length,
  former:former.length,affordable:ex.length,willing:count(ex,q=>q.accepted),possible:count(ex,q=>q.accepted&&q.permit),
  refusals:tally(effects,x=>x),blocked:count(ex,q=>q.preference.length),
  hired:chosen?.id||null,idWithout:without?.id||null,bestFormer:strongest?.id||null,
  strongestFormerGap:strongest?+(chosen.fit-strongest.fit).toFixed(3):null,
  diploma:count(quotes,q=>q.weight>0),exDiploma:count(ex,q=>q.weight>0),
  wonByDiploma:chosen?.id!==without?.id});
 choices.clear();
};
function hiring(w,api){
 const options=Object.values(w.teams).filter(t=>t.boss20?.caretaker21&&t.boss20.cover11&&!t.insolvent22&&!t.pending22);
 const hires=[];
 for(const t of options){
  const before=t.boss20.id;
  const result=api.world_coach_market.coachReview(w,t,2,2,true);
  hires.push([t.id,before,t.boss20.id,t.cash,result,t.boss20.deal21]);
 }
 assert.deepEqual(new Set(w.globe20.coaches.map(x=>x.id)).intersection(new Set(Object.values(w.teams).map(t=>t.boss20.id))),new Set());
 return {hires,free:w.globe20.coaches.map(x=>x.id),deals:w.hall32.offers};
}
function offers(w){
 const baseline=hiring(structuredClone(w),game);
 assert.equal(choices.size,0);reports.length=0;pairs.length=0;
 const actual=hiring(structuredClone(w),traced);
 assert.deepEqual(actual,baseline);
 const detail=reports.slice();
 const skipped=actual.hires.filter(([c])=>!detail.some(x=>x.id===c)).map(([c])=>{
  const t=w.teams[c],inTalks=game.world_coach_talk.current(w,c);
  return [c,t.name,inTalks?'talks':t.cash<=0?'cash':t.boss20.year>w.year?'new':'unavailable']
 });
 const individuals=Object.entries(Object.groupBy(pairs,r=>r.id)).map(([id,a])=>({
  id,stage:tally(a,x=>x.step),diploma:count(a,x=>x.weight>0),hired:a.find(x=>x.step==='hired')?.club||null
 }));

 const totals=Object.fromEntries(['candidates','quoted','permitted','former','affordable','willing','possible','blocked','diploma','exDiploma','wonByDiploma'].map(k=>[k,detail.reduce((s,x)=>s+Number(x[k]),0)]));
 const factors={};
 for(const x of detail)for(const [k,n] of Object.entries(x.refusals))factors[k]=(factors[k]||0)+n;
 return {day:w.day,opportunities:actual.hires.length,considered:detail.length,hired:count(detail,x=>x.hired),formerHired:count(detail,x=>x.hired?.startsWith('ex')),
  uniqueEligible:count(individuals,x=>x.hired||x.stage.competition),totals,factors,skipped,stages:tally(pairs,x=>x.step),individuals,detail};
}
function coursework(w){
 // Hold appointments, fixtures and the wage calendar fixed. Let the
 // education module make every decision for 12 weeks of calendar time.
 const cohort=w.globe20.coaches.filter(x=>x.id!=='me');
 const start=new Map(cohort.map(b=>[b.id,[E.funds(w,b),structuredClone(b.craft32)]]));
 for(let d=1;d<=84;d++){
  w.day=d;E.day(w);E.closeDay(w);
 }
 assert.ok(E.valid(w));assert.ok(R.study49.valid(w.practice49));
 const rows=cohort.map(b=>{
  const [before,skills]=start.get(b.id),plans=E.history(w,b.id);
  assert.deepEqual(b.craft32,skills);
  const paid=plans.reduce((s,p)=>s+p.selfPaid,0);
  assert.ok(Math.abs(before-paid-E.funds(w,b))<.00001);
  return {id:b.id,before,plans:plans.length,paid,keys:E.diplomas(w,b.id)};
 });
 const summary=a=>({n:a.length,withFunds:count(a,x=>x.before>0),enrolled:count(a,x=>x.plans>0),passed:count(a,x=>x.keys.length>0),fees:+a.reduce((s,x)=>s+x.paid,0).toFixed(3)});
 return {all:summary(rows),former:summary(rows.filter(x=>x.id.startsWith('ex'))),graduates:rows.filter(x=>x.keys.length)};
}

for(const path of input){
 const raw=read(path),saved=deserialize(raw[0]===31?gunzipSync(raw):raw),w=saved.w??saved;
 const info={file:path.split('/').at(-1),sha256:hash(raw),original:saved.build,current:hash(source),seed:w.seed,year:w.year,day:w.day};
 const observed=history(w);
 assert.equal(w.day,0);
 const vacancies=offers(w);
 const courses=coursework(w);
 const later=offers(w);
 console.log(JSON.stringify({info,...observed,vacancies,courses,later}));
}
