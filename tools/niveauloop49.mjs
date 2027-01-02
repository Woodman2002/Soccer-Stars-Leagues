// Herhaal de eerste onderhandelingsdag na de nacompetitie. Gebruik voor
// beide spelmotoren dezelfde gearchiveerde ochtend en dezelfde ronde-engine.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
const [archive,source,trial,out,first='1',last=first]=process.argv.slice(2);
assert.ok(out&&+first>0&&+first<=+last,'ARCHIEF OUDE_SITE NIEUWE_SITE UIT [VAN TOT]');
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=(dir,name)=>hash(read(dir+'/world/game-'+name+'.js'));
const before=digest(source,'worker'),after=digest(trial,'worker'),round=digest(source,'round');
assert.equal(round,digest(trial,'round'));
const money=x=>Math.round(x*1000);
const archives=new Set();
function restore(y){
 const s=deserialize(unpack(read(archive+'/before-'+y+'-164.v8.gz')));
 archives.add(s.build);
 assert.deepEqual([s.seed,s.w.year,s.w.day,s.w.exact,s.w.perHalf],[23901,y,164,true,20]);
 return s.w;
}
const run=async (site,y)=>{
 const w=restore(y),start=hash(JSON.stringify(w));
 process.env.SSL_SITE=site;
 const {world_career:C,world_deals:D,world_finance:F,core_players:Q}=await engine();
 const list={};
 for(const t of Object.values(w.teams)){
  const plan=F.commitment42(w,t),first=plan.rows.find(r=>r.cover),field=plan.outlook.field49;
  assert.ok(first&&first.year===w.year+1);
  const c=list[t.id]={name:t.name,country:t.country,division:t.division+1,level:field?.division==null?null:field.division+1,
   rank:w.pyramid[t.country][t.division].indexOf(t.id)+1,
   turnover:money(first.income),payroll:money(first.payroll),operations:money(first.fixed),
   room:money(plan.recurring),replacement:money(first.annual),close:money(first.cash),terms:money(first.instalments),
   end:money(plan.rows[0].cash),current:money(plan.outlook.current),decisions:[]};
  if(first.level49)c.level49={count:first.level49.count,change:money(first.level49.change)};
  if(field)Object.assign(c,{rights:money(field.rights),sponsor:money(field.sponsor),gate:money(field.gates),merit:money(field.merit)});
 }
 assert.equal(hash(JSON.stringify(w)),start);
 const assess=D.renewPlan20,sign=D.sign17;
 const pending=new Map();
 D.renewPlan20=function(w,t,p,d,pending41,review){
  const copy=review??{variants44:[]};
  const offer=assess.call(this,w,t,p,d,pending41,copy);
  const line={id:p.id,name:p.name,rank:d.rank,rating:Q.overall(p),old:money(Q.wage(p)),years:p.contract,
   pressure:d.pressure,proposals:copy.variants44?.length,blocked:copy.funding||0,reason:copy.fundingReason};
  if(offer)Object.assign(line,{weekly:money(offer.weekly),fee:money(offer.fee),duration:offer.years,adjust:!!offer.options20?.adjust});
  list[t.id].decisions.push(line);
  if(offer)pending.set(offer,line);
  return offer;
 };
 D.sign17=function(p,t,w,deal){
  const result=sign.apply(this,arguments),line=pending.get(deal);
  if(line){
   assert.ok(list[t.id].decisions.includes(line));
   assert.equal(p.id,line.id);
   assert.equal(money(Q.wage(p)),line.weekly);
   line.signed=true;
  }
  return result;
 };
 const pool=roundPool(1,site);
 try{
  await C.advanceInBatches(w,{until:164,stop:false},async matches=>{
   assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
   return pool.batch(matches);
  });
 }finally{await pool.close()}
 assert.equal(w.day,165);
 for(const t of Object.values(w.teams)){
  const c=list[t.id],plan=F.commitment42(w,t),next=plan.rows.find(r=>r.cover);
  c.after=money(next.payroll);
  c.listed=t.roster.filter(p=>p.available20===y&&p.recovery43?.day===164).length;
  c.cash=money(t.cash);
 }
 console.log(y,site,Object.values(list).flatMap(x=>x.decisions).filter(r=>r.signed).length);
 return {start,list};
};
mkdirSync(out,{recursive:true});
for(let year=+first;year<=+last;year++){
 const a=await run(source,year),b=await run(trial,year);
 assert.equal(archives.size,1);
 assert.equal(a.start,b.start);
 for(const [id,x] of Object.entries(a.list)){
  const y=b.list[id];
  for(const key of ['name','country','division','rank','current','end','terms','room','turnover','operations','level'])assert.equal(x[key],y[key],id+' '+key);
  assert.equal(y.payroll-x.payroll,y.level49?.change||0,id+' salaris');
  assert.equal(y.close-x.close,x.payroll-y.payroll,id+' totaal');
 }
 write(out+'/opening-'+year+'.json',JSON.stringify({seed:23901,year,archive:[...archives][0],before,after,round,hash:a.start,original:a.list,trial:b.list}));
}
