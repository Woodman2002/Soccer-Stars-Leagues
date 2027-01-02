// Listen only on copies of the old final days. Compare every archived exit
// with the originally stored next opening before accepting a measurement.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const folder=process.argv[2],files=process.argv.slice(3).map(Number);
const worker='world/game-worker.js';
const hash=createHash('sha256').update(read((process.env.SSL_SITE||'dist/site')+'/'+worker)).digest('hex');
const {world_career:C,world_deals:D,core_players:U}=await engine(worker,undefined,code=>{
 const token=',stop12,';
 assert.equal(code.split(token).length,2);
 return code.replace(token,',retirement42,stop12,');
});
const original=D.stop12;
function load(file){
 const raw=read(folder+'/'+file);
 const data=deserialize(raw[0]===31?gunzipSync(raw):raw);
 assert.equal(data.build,hash);
 return data.w;
}
for(const year of files){
 const w=load('before-'+year+'-172-close.v8.gz');
 const first=w.globe20.retired.length;
 assert.equal(w.year,year);assert.ok(w.finished);
 const observations=[];
 D.stop12=(s,t,p,free=0,continuing=(p.contract||0)>0)=>{
  const risk=D.retirement42(s,p,continuing);
  const old=U.overall(p),life=p.life20,fit=p.fit;
  const stops=original(s,t,p,free,continuing);
  const chance=-Math.expm1(-risk.leaving);
  assert.equal(risk.roll<chance,risk.stop);
  if(!free)assert.equal(stops,risk.stop);
  observations.push({year:s.year,day:s.day,id:p.id,name:p.name,club:t?.id||null,age:p.age,fit,
   old,peak:life?.peak,injuries:life?.inj||0,level:t?.division,attrs:[p.power,p.aim,p.mass,p.stamina],
   school:p.school29?.slice(0,2),free,continuing,minutes:Math.round(-780*Math.log1p(-risk.used)),chance,
   roll:risk.roll,outcome:risk.stop?'pensioen':stops?'ander werk':'speelt door'});
  return stops;
 };
 assert.ok(C.newSeason(w));assert.equal(w.year,year+1);
 const results=w.globe20.retired.slice(first);
 const archive=load('after-'+year+'.v8').globe20.retired.slice(first);
 assert.deepEqual(results,archive);
 const byId=new Map(observations.map(r=>[r.id,r]));
 const stopping=observations.filter(r=>r.outcome!=='speelt door');
 const school=[];
 for(const [id,name,,age,,,,,club,text] of results){
  const o=byId.get(id),life=JSON.parse(text);
  if(!o){
   assert.ok(life.outside&&life.school29&&!life.job29,id);
   school.push({id,name,age,club,year:life.end26,day:life.endDay44});continue;
  }
  assert.equal(o.name,name);assert.equal(o.age,age);
  if(o.club)assert.equal(o.club,club);
  assert.equal(o.outcome,life.outside?'ander werk':'pensioen');
 }
 assert.equal(stopping.length+school.length,results.length);
 const group=Object.groupBy(observations,r=>r.outcome);
 console.error(year,observations.length,results.length,'pensioen',group.pensioen.length,
  'vroeg',group.pensioen.filter(r=>r.age<25).map(r=>[r.name,r.age,r.id]));
 console.log(JSON.stringify({year,hash,seed:w.seed,school,observations}));
}
