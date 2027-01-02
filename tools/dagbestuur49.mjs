import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [archive,site,out,first='1',last=first,seed='23901']=process.argv.slice(2);
assert.ok(out&&+first>0&&+first<=+last,'ARCHIEF SITE UIT [VAN TOT]');
process.env.SSL_SITE=site;
const {world_career:C,world_finance:F,world_deals:D,world_market:M,core_players:Q}=await engine();
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const money=x=>Math.round(x*1000);
mkdirSync(out,{recursive:true});
for(let y=+first;y<=+last;y++){
 const s=deserialize(unpack(read(archive+'/before-'+y+'-164.v8.gz'))),w=s.w;
 assert.deepEqual([s.seed,w.seed,w.year,w.day,w.exact,w.perHalf],[+seed,+seed,y,164,true,20]);
 const original=hash(JSON.stringify(w));
 let r={};
 for(const t of Object.values(w.teams)){
  if(D.controls42(w,t)||t.insolvent22||!M.canBuy14(w,t.id))continue;
  const f=F.wagePlan10(w,t),plan=F.commitment42(w,t),[now,next]=plan.rows;
  const before=t.roster.filter(p=>p.available20===w.year).map(p=>p.id);
  const c=r[t.id]={name:t.name,country:t.country,division:t.division+1,level:f.outlook.field49==null?null:f.outlook.field49.division+1,
   rank:w.pyramid[t.country][t.division].indexOf(t.id)+1,cash:money(t.cash),room:D.careerSupport21(w,t).room,
   cashAvailable:money(t.cash-D.due20(w,t)),closing:money(now.cash),dayOne:money(next.dayOne44),income:money(next.income),
   payroll:money(next.payroll),operations:money(next.fixed),capacity:money(f.capacity),current:money(f.weekly*52),
   succession:money(next.annual),cover:next.cover,yearEnd:money(next.cash),terms:money(next.instalments),
   before,players:t.roster.filter(p=>D.canRelease11(w,t,p)&&p.joined17!==w.year&&!M.activeSale42(w,t,p)).map(p=>({
    id:p.id,name:p.name,age:p.age,rating:Q.overall(p),weekly:money(Q.wage(p)),years:p.contract}))};
  const principal=JSON.stringify([t.cash,t.globe20,t.flows,t.roster.map(p=>[p.id,p.contract,p.week17])]);
  D.listForRecovery11(w,t);
  assert.equal(principal,JSON.stringify([t.cash,t.globe20,t.flows,t.roster.map(p=>[p.id,p.contract,p.week17])]));
  c.new=t.roster.filter(p=>p.available20===w.year&&!before.includes(p.id)).map(p=>p.id);
 }
 console.log(y,Object.values(r).flatMap(c=>c.new).length);
 write(out+'/verkoop-'+y+'.json',JSON.stringify({seed:+seed,year:y,archive:s.build,build,original,clubs:r}));
}
