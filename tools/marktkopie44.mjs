// Read only trusted local snapshots made by tools/simulate.mjs --observer.
// Opening-day comparisons only. No options are ever filed in the career.
import assert from 'node:assert/strict';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync,gzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const src=process.argv[2]||'dist/sim-23901-20',out=process.argv[3]||'../Onderzoek-2.44/data';
const {world_deals:D,world_recruitment:R,world_licence:V,core_players:P}=await engine();
const check=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
mkdirSync(out,{recursive:true});
for(let n=0;n<=10;n++){
 const file=src+(n?'/after-'+n+'.v8':'/before-1-0.v8.gz');
 if(!existsSync(file))break;
 const snapshot=out+'/markt44-open-'+(n+1)+'.json.gz';
 if(existsSync(snapshot)){
  const earlier=JSON.parse(gunzipSync(readFileSync(snapshot)));
  if(earlier.build===check&&earlier.sha===createHash('sha256').update(readFileSync(file)).digest('hex'))continue;
 }
 const data=readFileSync(file),sha=createHash('sha256').update(data).digest('hex');
 const {build,w}=deserialize(n?data:gunzipSync(data));
 assert.equal(build,check);assert.equal(w.seed,23901);
 assert.equal(w.year,n+1);assert.equal(w.day,0);
 assert(w.exact&&w.unemployed20&&!w.coach&&!w.owner21?.active);
 const clubs={},free={},ids=people=>people.map(p=>p.id);
 const teams=Object.values(w.teams);
 for(const t of teams){
  const report=V.report11(w,t),q=R.registration43(w,t);
  const rating=t.roster.map(P.overall).sort((a,b)=>b-a).slice(0,5);
  clubs[t.id]={name:t.name,year:q.year,div:t.division+1,available:q.available,missing:q.missing,
   five:ids(q.five),bench:ids(q.bench),injuries:ids(q.unavailable),venue:q.venue,owned:ids(q.owned),
   start:t.watch11?.started,deadline:t.watch11?.deadline,ban:!!V.banned(t,w.year),level:report.level,
   reason:report.reason,quality:rating.length===5?rating.reduce((sum,x)=>sum+x,0)/5:null,
   wages:q.owned.map(p=>[p.id,p.age,p.contract,p.week17,p.mood17?.role,p.mood17?.request])};
 }
 // Identical nominal duration. Each player requests a wage for a concrete
 // club and its assessment of his role. Never infer a universal wage floor.
 const panel=[];
 for(let div=1;div<=5;div++){
  const candidates=teams.filter(t=>clubs[t.id].div===div&&clubs[t.id].quality!=null&&!clubs[t.id].ban);
  candidates.sort((a,b)=>clubs[a.id].quality-clubs[b.id].quality||a.id.localeCompare(b.id));
  if(candidates.length)panel.push(candidates[candidates.length>>1]);
 }
 for(const p of w.free){
  const asks=panel.map(t=>{
   const proposal=D.proposal(w,t,p,null,2);
   return [t.id,proposal?.role,proposal?.willing?proposal.weekly:null,proposal?.reason];
  });
  free[p.id]={name:p.name,age:p.age,rating:P.overall(p),since:p.free20,previous:p.prior20?.club,asks};
 }
 const records={build,sha,year:w.year,clubs,free,decisions:(w.decisions11||[]).filter(x=>x.year===w.year-1)};
 writeFileSync(snapshot,gzipSync(JSON.stringify(records)));
 console.log(w.year,teams.length,Object.keys(free).length,Object.values(clubs).filter(x=>x.missing).length);
}
