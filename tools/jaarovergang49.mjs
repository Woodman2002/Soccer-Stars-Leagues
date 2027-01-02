// Default: compare two saved states from the same worker. --herhaal
// replays only the closing day in memory, using the active test worker.
import {checkClubYear49} from './clubjaar49.mjs';
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as read,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_birthdays:B,world_deals:D,core_players:U}=await engine();
const hash=createHash('sha256').update(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const replay=process.argv.includes('--herhaal');
const [folder,start='1',end=start]=process.argv.slice(2).filter(arg=>arg!=='--herhaal');
const first=Number(start),last=Number(end);
assert.ok(folder&&Number.isInteger(first)&&Number.isInteger(last)&&first>=1&&last>=first);
const epoch=w=>Date.UTC(2025+w.year,w.aug16?7:6,5);
const stamp=(w,day)=>new Date(epoch(w)+day*86400000).toISOString().slice(0,10);
function load(file,match=hash){
 const bytes=read(folder+'/'+file);
 const {build,w}=deserialize(file.endsWith('gz')?gunzipSync(bytes):bytes);
 if(match!==null)assert.equal(build,match);
 return {build,w};
}
const names=['age','contract','fit','injuredUntil','suspended20','health21'];
const detail=p=>Object.fromEntries(names.map(k=>[k,p[k]??null]));
const cents=p=>Math.round(U.wage(p)*1000);
for(let year=first;year<=last;year++){
 const source='before-'+year+'-172-close.v8.gz';
 const {build,w}=load(source,replay?null:hash);
 assert.equal(w.year,year);assert.ok(w.finished);
 const next=replay?load(source,build).w:load('after-'+year+'.v8').w;
 if(replay)assert.ok(C.newSeason(next));
 assert.equal(next.year,year+1);assert.equal(next.day,0);assert.ok(!next.finished);
 assert.equal(next.history[0].year,year);
 const offset=(epoch(next)-epoch(w))/86400000;
 const report={hash,year,source:build,replay,exceptions:[],end:stamp(w,w.day),opening:stamp(next,next.day),gap:offset-w.day,clubs:0,moved:0,carried:0,
  noChange:0,contract:[],pay:[],birthdays:0,recovered:0,infirm:0,health:[],examples:[],matches:[]};
 const after=new Map();
 for(const t of Object.values(next.teams))for(const p of t.roster){
  assert.ok(!after.has(p.id));after.set(p.id,{p,t});
 }
 const physical=f=>f.sc&&!f.forfeit14&&!f.withdrawn22;
 const finalIntl=w.fixtures.filter(f=>f.type==='intl'&&physical(f));
 report.awarded=w.fixtures.filter(f=>f.forfeit14).length;
 report.noFixtures=[];
 const finalDay=Math.max(-1,...finalIntl.map(f=>f.day));
 report.international=finalDay>=0?{count:finalIntl.length,last:stamp(w,finalDay),gap:offset-finalDay}:null;
 for(const t of Object.values(w.teams)){
  const s=next.teams[t.id],row=checkClubYear49(w,next,t);
  if(row.status!=='gerangschikt'||row.bankrupt!=null)report.exceptions.push(row);
  report.clubs++;report.moved+=Number(row.next!==row.division);
  const games=w.fixtures.filter(f=>physical(f)&&f.type!=='intl'&&[f.a,f.h].includes(t.id));
  const day=Math.max(-1,...games.map(f=>f.day));
  if(day<0)report.noFixtures.push([t.id,t.name]);
  if(day>=0)report.matches.push([t.id,t.name,day,stamp(w,day),offset-day,row.division,row.next]);
  for(const p of t.roster){
   const rec=after.get(p.id);
   if(!rec||p.loan||rec.t!==s||rec.p.loan)continue;
   const q=rec.p;
   report.carried++;
   if(q.birth){
    const age=Number(report.opening.slice(0,4))-q.birth.year-Number((next.aug16?805:705)<q.birth.key);
    assert.equal(q.age,age,p.id);
   }
   assert.ok(q.age===p.age||q.age===p.age+1,p.id);
   if(q.age!==p.age)report.birthdays++;
   if(p.contract>1&&p.contract!==q.contract+1)report.contract.push([t.name,p.name,p.contract,q.contract]);
   const oldPay=cents(p),newPay=cents(q);
   if(p.contract>1){
    const changed=p.terms20?.adjust&&s.division!==t.division;
    const wage=changed?Math.max(1,Math.round(U.wage(p)*(s.division<t.division?1.12:.88)*1000)):oldPay;
    assert.equal(newPay,wage,t.name+' · '+p.name);
   }
   if(oldPay!==newPay)report.pay.push([t.name,p.name,p.contract,q.contract,oldPay,newPay,p.terms20?.adjust||false,t.division,s.division]);
   else report.noChange++;
   const c=structuredClone(p);
   // Development happens before holiday recovery. Recreate it for a
   // recovering player instead of reading the opening stamina backwards.
   if(c.fit<100)D.develop12(w,t,c);
   C.health21.summer(w,c,t);
   const fields=['fit','health21','injuredUntil','suspended20'];
   const differences=fields.filter(k=>JSON.stringify(c[k]??null)!==JSON.stringify(q[k]??null));
   if(differences.length)report.health.push([t.name,p.name,differences,detail(c),detail(q)]);
   const snapshot=detail(c);
   C.health21.summer(w,c,t);
   assert.deepEqual(snapshot,detail(c));
   if(p.fit<q.fit)report.recovered++;
   if(p.injuredUntil>w.day)report.infirm++;
   assert.equal(q.injuredUntil||0,Math.max(0,(p.injuredUntil||0)-offset),p.id);
   assert.equal(q.suspended20||0,Math.max(0,(p.suspended20||0)-offset),p.id);
   const isInjured=p.injuredUntil>w.day;
   if(isInjured||t.id==='c0'&&report.examples.filter(x=>x.club===t.name).length<2)
    report.examples.push({club:t.name,player:p.name,id:p.id,injury:isInjured,stamina:[p.stamina,c.stamina,q.stamina],birth:p.birth,before:detail(p),after:detail(q),oldPay,newPay});
  }
 }
 const athletes=Array.from(after.values()).map(({p})=>detail(p));
 B.birthdays(next,true);
 for(const t of Object.values(next.teams))C.recover(next,t);
 assert.deepEqual(athletes,Array.from(after.values()).map(({p})=>detail(p)));
 const file='before-'+(year+1)+'-27.v8.gz';
 if(!replay&&existsSync(folder+'/'+file)){
  const opening=load(file).w;assert.equal(opening.day,27);
  const calendar=opening.fixtures.filter(f=>f.type==='league');
  const firstLeague=Math.min(...calendar.map(f=>f.day));
  const clubs=new Set(calendar.flatMap(f=>[f.h,f.a]));
  report.schedule={first:stamp(opening,firstLeague),day:firstLeague,games:calendar.length,active:clubs.size,
   friendlies:opening.fixtures.filter(f=>f.type==='friendly'&&f.sc).length};
  for(const [id] of report.matches){
   const days=calendar.filter(f=>[f.h,f.a].includes(id)).map(f=>f.day);
   assert.equal(new Set(days).size,days.length,id);
  }
 }
 console.log(JSON.stringify(report));
 assert.equal(report.contract.length,0);
 assert.equal(report.health.length,0);
}
