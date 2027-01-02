// Beoordeel een historisch clubvoorstel op het moment van het bod.
// De begroting en beide uitkomsten gebruiken exact dezelfde spelerkennis.
// De oorspronkelijke worker kiest zelf en moet de opgeslagen dag bereiken.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [src,ref,initial,next,out,year='1',start='19',stop='27']=process.argv.slice(2);
assert.ok(src&&ref&&initial&&next&&out&&+year>=1&&+start>=0&&+stop>+start,'ARCHIEF SITE VOOR PROEF UIT [JAAR VAN TOT]');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=dir=>hash(read(dir+'/world/game-worker.js'));
process.env.SSL_SITE=ref;
const {world_career:C,world_recruitment:R}=await engine();
process.env.SSL_SITE=initial;
const {world_recruitment:A}=await engine();
process.env.SSL_SITE=next;
const {world_finance:F,world_recruitment:N}=await engine();
const old=build(ref),former=build(initial),current=build(next),checks=[];
const round=hash(read(ref+'/world/game-round.js'));
assert.notEqual(former,current);
assert.equal(hash(read(initial+'/world/game-round.js')),hash(read(next+'/world/game-round.js')));
function load(d){
 const raw=read(src+'/before-'+year+'-'+d+'.v8.gz');
 const s=deserialize(unpack(raw));
 assert.deepEqual([s.build,s.roundBuild,s.w.seed,s.w.year,s.w.day,s.w.exact,s.w.perHalf],[old,round,23901,+year,d,true,20]);
 checks.push([d,hash(raw)]);
 return s.w;
}
const money=x=>Number.isFinite(x)?Math.round(1000*x):null;
const w=load(+start),affected=[],names=new Set();
const grade=R.strategy42,quote=F.commitment42;
let calls=0,finite=0,later=0,positive=0,lower=0,actual;
F.commitment42=function(){
 const plan=quote.apply(this,arguments);
 actual=plan;
 return plan;
};
R.strategy42=function(w,t,p,need,sport,offer){
 const r=grade.apply(this,arguments);
 if(!Number.isFinite(r.score)||t.outside42)return r;
 calls++;
 const a=A.strategy42.apply(this,arguments);
 actual=null;
 const b=N.strategy42.apply(this,arguments);
 assert.equal(Number.isFinite(a.score),Number.isFinite(b.score));
 if(!Number.isFinite(b.score))return r;
 finite++;
 const plan=actual;
 assert.ok(plan);
 const exposure=Math.max(plan.late49,...plan.rows.map(r=>r.priorDue49||0));
 if(!exposure)assert.equal(a.score,b.score);
 if(exposure){
  later++;
  assert.ok(a.score>=b.score&&a.exposed<=b.exposed);
  if(a.score!==b.score){
   if(a.score>0)positive++;
   if(a.score>0&&b.score<=0)lower++;
   names.add(t.id);
   const horizon=plan.rows.at(-1).year-w.year;
   const before=quote(w,t,null,{},undefined,horizon);
   const bills=(w.globe20?.bills||[]).filter(m=>m.to===t.id&&!m.conditional&&m.year>w.year).map(m=>({
    year:m.year,day:m.day??1,player:m.name,recipient:w.teams[m.from]?.name,amount:money(m.amount)}));
   affected.push({day:w.day,club:t.name,id:t.id,player:p.id,name:p.name,price:money(offer.fee),now:money(offer.now??offer.fee),sign:money(offer.deal.fee),
    salary:money(offer.deal.weekly),years:offer.deal.years,ending:w.year+plan.years,
    later:money(plan.late49),opening:money(exposure),cost:money(b.cost),oldRisk:money(a.exposed),newRisk:money(b.exposed),
    oldGrade:a.score,newGrade:b.score,
    warning:plan.warning,bills,before:before.rows.map(x=>({year:x.year,opening:money(x.dayOne44),closing:money(x.cash)})),rows:plan.rows.map(x=>({year:x.year,opening:money(x.dayOne44),prior:money(x.priorDue49||0),closing:money(x.cash),pay:money(x.payroll),
     fixed:money(x.fixed),instalments:money(x.instalments),income:money(x.income)}))});
  }
 }
 return r;
};
for(let d=+start;d<+stop;d++){
 C.advance(w,{until:d,stop:false});
 assert.equal(w.day,d+1);
 console.log(d,calls,finite,later,affected.length);
}
assert.deepEqual(w,load(+stop));
save(out,JSON.stringify({seed:w.seed,old,round,former,current,checks,year:+year,first:+start,day:w.day,calls,finite,later,positive,lower,clubs:names.size,
 key:hash(JSON.stringify(w)),affected},null,2)+'\n');
