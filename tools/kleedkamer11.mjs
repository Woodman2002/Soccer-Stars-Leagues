// Read-only inspection of relationships in ordinary and closed snapshots.
// Supply the pre-change site and a set of observer files from the same run.
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [basis,...paths]=process.argv.slice(2);
assert.ok(basis&&paths.length);
const D=(await engine()).world_deals,right=D.relations21;
process.env.SSL_SITE=basis;
const left=(await engine()).world_deals.relations21;
delete process.env.SSL_SITE;
function inspect(w,expectedClean=false){
 const links=['mate','rival','mentor'];
 const all=[0,0,0],absent=[0,0,0];
 let changed=0,affected=0,seen=0;
 const examples={};
 const teams=Object.values(w.teams);
 const where=new Map(teams.flatMap(t=>t.roster.map(p=>[p.id,t.name])));
 const skills=new Map(teams.flatMap(t=>t.roster.map(p=>[p.id,p.name])));
 for(const t of teams){
  for(const p of t.roster){
   const r=p.rel21;
   if(!r)continue;
   seen++;
   const stale=links.filter((key,j)=>{
    if(!r[key])return false;
    all[j]++;
    if(p.id!==r[key]&&t.roster.some(x=>x.id===r[key]))return false;
    absent[j]++;return true;
   });
   const first=left.satisfaction(t,p),next=right.satisfaction(t,p);
   if(first!==next)changed++;
   if(!stale.length){assert.equal(next,first);continue}
   affected++;
   assert.ok(!expectedClean);
   // Counterfactual. Remove just these unavailable links from this player.
   // Keep the original team and player objects for identity comparisons.
   const control={...r};
   for(const key of stale)delete control[key];
   p.rel21=control;
   const independent=left.satisfaction(t,p);
   p.rel21=r;
   assert.equal(next,independent);
   for(const key of stale){
    if(examples[key])continue;
    const id=r[key],formerlyVice=t.vice14===id;
    const stripped={...r};delete stripped[key];p.rel21=stripped;
    const one=left.satisfaction(t,p);
    p.rel21=r;
    examples[key]={team:t.name,name:p.name,id:p.id,peer:id,teammate:skills.get(id),newClub:where.get(id),
     formerlyVice,first,next,one,old:left.summary(w,t,p).reasons,new:right.summary(w,t,p).reasons};
   }
  }
 }
 return {seen,all,absent,affected,changed,examples};
}
for(const path of paths){
 const raw=gunzipSync(readFileSync(path)),{build,w}=deserialize(raw);
 const data={path,build,year:w.year,day:w.day,finished:!!w.finished,before:inspect(w)};
 // Closed worlds have already run that day's meetings in the reference run.
 // Never repeat those meetings as if they were fresh match-day decisions.
 if(!w.finished){
  const copy=deserialize(raw).w;
  left.day(w);
  right.day(copy);
  data.former=inspect(w);
  data.after=inspect(copy,true);
  let lost=0,net=0;
  const byPlayer={};
  for(const t of Object.values(w.teams)){
   const current=copy.teams[t.id];
   for(const p of t.roster){
    const u=current.roster.find(a=>a.id===p.id);
    assert.ok(u);
    if(!p.rel21)continue;
    const former=p.rel21.mate&&!t.roster.some(x=>x.id===p.rel21.mate);
    const expected=former?Math.round(Math.max(0,p.rel21.feel-4*D.persona20(p).loyal)):p.rel21.feel;
    assert.equal(u.rel21.feel,expected);
    if(former&&expected!==p.rel21.feel)lost++;
    const old=left.satisfaction(t,p),now=right.satisfaction(current,u);
    if(old!==now)net++;
    if(Object.values(data.before.examples).some(x=>x.id===p.id))
     byPlayer[p.name]={old,now,feeling:[p.rel21.feel,u.rel21.feel]};
   }
  }
  data.change={lost,net,byPlayer};
  assert.equal(data.after.affected,0);
 }
 console.log(JSON.stringify(data));
}
