// Passive inspector for the immutable snapshots. No game code is executed
// and no input is sent to the active calendar or its match workers.
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=process.argv[2]||'dist/sim-23901-20',seed=Number(process.argv[3]||23901);
const digest=x=>createHash('sha256').update(x).digest('hex');
const build=digest(readFileSync('dist/site/world/game-worker.js'));
const file=path=>dir+'/'+path;
const years=process.argv[4]?[Number(process.argv[4])]:Array.from({length:10},(_,i)=>i+1);
const sample=process.argv[5]||'';
function inspect(entry,y,day,kind){
 const {w}=entry;
 assert.equal(entry.build,build);assert.equal(entry.seed,seed);assert.equal(w.seed,seed);
 assert.equal(w.year,y);assert.equal(w.day,day);
 assert(w.exact&&w.perHalf===20&&w.unemployed20&&!w.coach&&!w.owner21?.active);
 const teams=Object.values(w.teams);
 assert.equal(teams.filter(t=>!t.applicant11).length,272);
 const names=q=>q.map(t=>t.name);
 const all=new Set();
 const negative=[],overdue=[],ban=[],closed=[],noGames=[],incomplete=[],watched=[];
 for(const t of teams){
  assert(w.teams[t.id]===t&&Number.isFinite(t.cash));
  if(t.cash<0)negative.push(t);
  if(t.playerDue11||t.salaryDue22)overdue.push(t);
  if(t.watch11?.ban)ban.push(t);
  if(t.watch11?.level>1)watched.push(t);
  if(t.insolvent22||t.withdrawn22===y)closed.push(t);
  if(t.pending22)noGames.push(t);
  if(t.roster.length<5)incomplete.push(t);
  for(const p of t.roster){
   assert(p.id&&!all.has(p.id),'dubbele registratie '+p.id);
   all.add(p.id);
  }
 }
 const games=w.fixtures.filter(f=>f.sc);
 assert(games.every(f=>!f.quick13));
 assert.equal(new Set(games.map(g=>g.id)).size,games.length);
 const missing=games.filter(f=>f.forfeit14);
 assert(missing.every(f=>f.forfeit14.available.some(v=>v<5)));
 const ids=names(closed);
 if(kind==='volgende opening'){
  const history=w.history[0];
  assert.equal(history.year,y-1);
  assert.equal(history.scores.length+history.reports.length,JSON.parse(readFileSync(file('season-'+(y-1)+'.json'))).matches.games);
  const estates=(w.estates22||[]).filter(s=>s.year===y-1);
  for(const e of estates){
   const paid=e.creditors11.reduce((n,r)=>n+r.paid,0);
   assert.equal(Math.round(paid*1000),Math.round(e.paid11*1000));
   assert(e.creditors11.every(x=>x.paid>=0&&x.paid<=x.amount+1e-7));
   assert.equal(new Set(e.released11).size,e.players);
  }
 }
 return {year:y,day,kind,games:games.length,forfeits:missing.length,players:all.size,free:w.free.length,
  cashNegative:negative.length,wageArrears:names(overdue),restrictions:watched.length,ban:names(ban),
  unregistered:names(noGames),insolvent:ids,lessThanFive:names(incomplete)};
}
for(const y of years){
 const points=[...Array.from({length:27},(_,i)=>i),28,35,42,49,56,63,70,77,84,86,91,98,105,112,119,126,133,140,147,154,161,164,168,172,'172-close'];
 let last,before;
 const complete=existsSync(file('after-'+y+'.v8'));
 for(const day of points){
  const path=file('before-'+y+'-'+day+'.v8.gz');
  if(!existsSync(path)){assert(!complete,'Ontbrekend herstelpunt '+path);break}
  const entry=deserialize(gunzipSync(readFileSync(path)));
  if(day===0&&y>1){
   const prior=deserialize(readFileSync(file('after-'+(y-1)+'.v8')));
   assert.equal(digest(JSON.stringify(prior.w)),digest(JSON.stringify(entry.w)),'aansluiting S'+y);
  }
  const current=inspect(entry,y,parseInt(day),day==='172-close'?'slot':'dag');
  if(day===0)before=current;
  if(!sample||day===0||day===26||!last||last.insolvent.join()!==current.insolvent.join()||last.forfeits!==current.forfeits||day==='172-close')console.log(JSON.stringify(current));
  last=current;
 }
 if(complete){
  const after=deserialize(readFileSync(file('after-'+y+'.v8')));
  const result=inspect(after,y+1,0,'volgende opening');
  console.log(JSON.stringify(result));
 }else if(last&&sample)console.log(JSON.stringify(last));
}
