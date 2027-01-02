import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {gzipSync as zip} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [site,label,out,...seeds]=process.argv.slice(2);
assert.ok(site&&label&&out&&seeds.length);
const digest=createHash('sha256').update(read(site+'/world/game-worker.js')).digest('hex');
const money=x=>Math.round(x*1000);
process.env.SSL_SITE=site;
const {world_career:C,world_finance:F,world_deals:D,core_random:M,world_emergency:E,core_players:Q}=await engine();
const reset=D.init17,account=F.openingAccounts42,wage=D.initialWage12;
mkdirSync(out,{recursive:true});
for(const seed of seeds.map(Number)){
 let ages,rows;
 D.init17=function(w,legacy,history){
  if(history)ages=history;
  return reset.apply(this,arguments);
 };
 F.openingAccounts42=function(w,budgets){
  const before=account.apply(this,arguments);
  const known=(t,p,role,y)=>ages.has(p)&&y!==ages.get(p)?undefined:wage(t,p,role,y);
  D.initialWage12=known;
  let after;
  try{after=account.apply(this,arguments)}finally{D.initialWage12=wage}
  rows=[];
  for(const [t,b]of budgets){
   const rnd=M.random(M.hash([w.seed,t.id,'eerdere loonlijsten'].join('/')));
   const people=t.roster.map(p=>{
    const candidates=[];
    for(let i=0;i<=Math.min(p.age-17,4-p.contract);i++){
     if(wage(t,p,p.mood17?.role,i)===p.week17)candidates.push(i);
    }
    const age=ages.get(p),prior=candidates[Math.floor(rnd()*candidates.length)]??0;
    assert.ok(candidates.includes(age),p.name);
    return {id:p.id,name:p.name,ageNow:p.age,rating:Q.overall(p),profile:p.profile,role:p.mood17?.role,weekly:money(p.week17),years:p.contract,age,prior,candidates};
   });
   const brief=x=>({opening:money(x.cash),recent:money(x.recent),reserve:money(x.reserve),overhead:money(x.last.overhead),income:money(x.last.income),payroll:money(x.last.payroll),division:x.last.division+1,
    trade:money(x.sales-x.purchases),total:x.entries.length,past:x.periods.map(p=>({steps:p.ago,result:money(p.result),held:p.keep,level:p.division+1}))});
   rows.push({id:t.id,name:t.name,country:t.country,division:t.division+1,people,income:money(b.income),overhead:money(b.overhead),payroll:money(before.get(t).payroll),before:brief(before.get(t)),after:brief(after.get(t))});
  }
  return before;
 };
 const w=C.createWorld(null,seed);
 assert.equal(rows.length,272);
 for(const x of rows){
  const t=w.teams[x.id];
  assert.equal(x.before.opening,money(t.cash));
  const b=F.budgetForecast(w,t),q=F.shortTerm42(w,t);
  const five=t.roster.filter(p=>E.playable(w,t,p)).map(p=>Q.overall(p)).sort((a,b)=>b-a).slice(0,5);
  assert.equal(five.length,5);
  x.start={five,fits:t.roster.filter(p=>E.playable(w,t,p)).length,prudent:money(b.prudent29),wages:money(q.players),coach:money(q.coach),
   licence:money(q.licence),due:q.day,total:money(q.total),covered:money(F.payCoverage42(w,t,q)),closing:money(b.closing),signed:money(t.boss20?.deal21?.pay||0),coachRate:t.manager};
  x.since=t.roster.map(p=>p.openingElapsed49);
 }
 const actual=rows;
 const hash=createHash('sha256').update(JSON.stringify(w)).digest('hex');
 const repeat=C.createWorld(null,seed);
 assert.equal(createHash('sha256').update(JSON.stringify(repeat)).digest('hex'),hash);
 rows=actual;

 const ppl=rows.flatMap(t=>t.people);
 const count=fn=>rows.filter(fn).length;
 console.log(label,seed,ppl.length,ppl.filter(p=>p.candidates.length>1).length,ppl.filter(p=>p.prior!==p.age).length,count(t=>t.before.opening!==t.after.opening),
 count(t=>t.before.opening<0),count(t=>t.after.opening<0),count(t=>(t.before.opening<0)!==(t.after.opening<0)));
 write(out+'/'+label+'-'+seed+'.json.gz',zip(JSON.stringify({digest,seed,hash,rows})));
}
