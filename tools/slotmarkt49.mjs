// Meet vanaf één bewaarde ochtend. Verander geen bod, werkgever,
// wedstrijd of besluit. Iedere dag blijft los controleerbaar.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
const [archive,site,out,period='2']=process.argv.slice(2);
assert.ok(out&&+period>0,'ARCHIEF SITE UIT SEIZOEN');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const money=x=>Math.round(x*1000);
process.env.SSL_SITE=site;
const {world_career:C,world_finance:F,world_deals:D,world_prices:P,world_recruitment:R,core_players:Q}=await engine();
const y=+period;
const src=deserialize(unpack(read(archive+'/before-'+y+'-164.v8.gz'))),w=src.w;
assert.deepEqual([src.seed,w.year,w.day,w.exact,w.perHalf],[23901,y,164,true,20]);
const start=hash(JSON.stringify(w));
const pool=roundPool(1,site);
mkdirSync(out,{recursive:true});
function observe(phase){
 const clubs={};
 for(const t of Object.values(w.teams)){
  const c=clubs[t.id]={name:t.name,country:t.country,division:t.division+1,cash:money(t.cash),players:{},
   roster:t.roster.length,contracts:t.roster.filter(p=>!p.loan&&p.contract>0).length,
   overdue:money((t.playerDue11||0)+(t.salaryDue22||0)),licence:t.licence?.action};
  if(t.insolvent22)continue;
  const plan=F.commitment42(w,t);
  const next=plan.rows.find(r=>r.cover);
  Object.assign(c,{projected:plan.outlook.field49?.division==null?null:plan.outlook.field49.division+1,
   closing:money(plan.rows[0].cash),nextSalary:money(next.payroll),expected:money(next.cash),
   registered:R.entryGroup43(w,t,1).length,replacing:money(next.annual)});
  for(const p of t.roster){
   const listed=p.available20===w.year;
   const line=c.players[p.id]={name:p.name,weekly:money(Q.wage(p)),years:p.contract,
    rating:Q.overall(p),listed,owner:p.loan?.owner,day:p.recovery43?.day};
   if((listed||phase==='start')&&!p.loan&&!w.finished){
    const q=P.terms28(w,t,p);
    Object.assign(line,{ask:money(q.ask),floor:money(q.floor),contacts:D.liveInterest42(w,t,p),value:money(Q.value(p))});
   }
  }
 }
 return {year:w.year,day:w.day,finished:!!w.finished,clubs};
}
function sample(phase){
 const begin=hash(JSON.stringify(w)),snap=observe(phase);
 assert.equal(hash(JSON.stringify(w)),begin,'Waarnemer veranderde de wereld');
 snap.transfers=w.globe20.transfers.filter(x=>x[0]===y&&x[1]>=164);
 console.log(site,phase,w.year,w.day,w.finished,snap.transfers.length);
 write(out+'/'+phase+'.json',JSON.stringify({seed:23901,y,archive:src.build,build,round:pool.hash,start,...snap}));
}
try{
 sample('start');
 while(!w.finished){
  const day=w.day;
  await C.advanceInBatches(w,{until:day,stop:false},async matches=>{
   assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
   return pool.batch(matches);
  });
  assert.ok((w.finished||w.day===day+1)&&day<200);
  sample('dag-'+day);
 }
 assert.ok(C.newSeason(w)&&w.year===y+1);
 sample('opening');
}finally{await pool.close()}
