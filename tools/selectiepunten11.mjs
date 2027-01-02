// Read the actual world of each measurement. No recalculation of the
// transfer market or of observed players' life histories in a newer engine.
import assert from 'node:assert/strict';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {deserialize} from 'node:v8';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [folder,target,last]=process.argv.slice(2);
assert.ok(folder&&target&&Number.isInteger(+last)&&+last>0);
const src=resolve(folder),out=resolve(target);
assert.ok(src!==out&&!out.startsWith(src+'/'));
mkdirSync(out,{recursive:true});
const site=process.env.SSL_SITE||resolve(src,'../site');
process.env.SSL_SITE=site;
const {world_deals:D,core_players:Q,world_recruitment:R,epoch16}=await engine(undefined,undefined,s=>s+'\nexport {epoch16};\n');
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
const build=hash(readFileSync(join(site,'world/game-worker.js')));

function snapshot(file,year,day,finished=false){
 const path=join(src,file);
 const raw=readFileSync(path),key=hash(raw);
 const destination=join(out,'selectie-'+file.split('.')[0]+'.json.gz');
 if(existsSync(destination)){
  const data=JSON.parse(gunzipSync(readFileSync(destination)));
  if(data.schema===3&&data.build===build&&data.key===key)return;
 }
 const sample=deserialize(file.endsWith('.gz')?gunzipSync(raw):raw),{w}=sample;
 assert.equal(sample.build,build,path);
 assert.equal(w.year,year);
 assert.equal(w.day,day);
 assert.equal(!!w.finished,finished);
 const people={},clubs={};
 const add=(id,row)=>{
  assert.ok(id&&!Object.hasOwn(people,id),file+' dubbele registratie '+id);
  people[id]=row;
 };
 function current(p,club,kind,t){
  const m=p.mood17,l=p.life20;
  const r={name:p.name,club,kind,age:p.age,birth:p.birth&&[p.birth.year,p.birth.key],rating:Q.overall(p),contract:p.contract,
   weekly:p.week17,owner:p.loan?.owner,share:p.loan?.share,until:p.loan?.end42,
   first:l?.debut,debut:l?.firstGame26,debutAge:l?.debutAge,exposure:p.exposure42,
   school:p.school29?.slice(0,7),origin:p.origin42?.year,role:m?.role,asked:m?.request,
   mood:m?.state,reason:m?.departure42?.cause,status:m?.departure42?.status,
   satisfaction:t&&m?D.relations21.satisfaction(t,p):undefined};
  add(p.id,r);
 }
 for(const t of Object.values(w.teams)){
  const ids=t.roster.map(p=>p.id);
  clubs[t.id]={name:t.name,division:t.division+1,ids,pending:t.pending22||false,
   insolvent:!!t.insolvent22,missing:t.absent9,arrears:t.playerDue11};
  for(const p of t.roster)current(p,t.id,'club',t);
  for(const p of t.intake14?.players||[])current(p,t.id,'jeugd');
 }
 for(const p of w.free)current(p,null,'vrij');
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])
  current(p,n.employer42?.id,p.young42?'buitenlandse jeugd':'buitenland');
 for(const a of w.globe20.retired){
  const l=JSON.parse(a[9]);
  add(a[0],{name:a[1],club:a[8],kind:'gestopt',age:a[3],end:l.end26,first:l.debut,
   debut:l.firstGame26,debutAge:l.debutAge,played:a[5],external:!!l.outside});
 }
 // The actual registration on the afternoon of day 17 can still
 // change. Preserve both the last morning plan and the prior estimates.
 for(const t of Object.values(w.teams)){
  const team=clubs[t.id];
  team.country=t.country;
  if(t.insolvent22)continue;
  const predictions={};
  for(const offset of day<=17?[0,1]:[1]){
   const plan=R.registration43(w,t,offset);
   const rights=plan.players.map(p=>p.id),fit=plan.five.concat(plan.bench).map(p=>p.id);
   assert.equal(rights.length,new Set(rights).size);
   assert.equal(fit.length,plan.available);
   predictions[plan.year]={rights,fit,rows:plan.rows.map(r=>[r.p.id,r.reason])};
  }
  team.predictions=predictions;
 }
 const data={schema:3,start:new Date(epoch16(w)).toISOString().slice(0,10),early:day===0?(w.globe20.transfers||[]).filter(m=>m[0]===year):[],build,key,seed:w.seed,year:w.year,day:w.day,finished,clubs,people};
 writeFileSync(destination,gzipSync(JSON.stringify(data),{level:1}));
 console.log(file,Object.keys(people).length,Object.keys(clubs).length);
}
snapshot('before-1-0.v8.gz',1,0);
for(let y=1;y<=+last;y++){
 for(const d of [17,27,164])snapshot('before-'+y+'-'+d+'.v8.gz',y,d);
 snapshot('before-'+y+'-172-close.v8.gz',y,172,true);
 snapshot('after-'+y+'.v8',y+1,0);
}
