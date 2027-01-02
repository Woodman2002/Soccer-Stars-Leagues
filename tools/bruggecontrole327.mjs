// Controleer de geregistreerde aftrappen opnieuw, zonder de wedstrijden te simuleren.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
const [version,dist,modern,dir='docs/meting-3.0/duur327']=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const sum=a=>a.reduce((a,b)=>a+b,0),mean=a=>sum(a)/a.length;
const load=p=>JSON.parse(unpack(file(p)));
const year=({121:8,257:5})[version],who='c205';
const base=dist+'/sim-23901-20',old=dist+'/site';
const data=file(base+'/before-'+year+'-27.v8.gz');
const {w,build}=deserialize(unpack(data));
assert.equal(digest(file(old+'/world/game-worker.js')),build);
assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[year,27,23901,20]);
process.env.SSL_SITE=old;
const {world_career:C}=await engine();
const allowed=new Map();
const fxs=w.fixtures.filter(f=>f.type==='league'&&f.day===27);
const ref=w.teams[who];
for(const f of fxs){
 if(w.teams[f.h].country!==ref.country||w.teams[f.h].division!==ref.division)continue;
 for(const t of C.matchTeams(w,f)){
  allowed.set(t.id,{...t,roster:t.roster.map(({life20,development,...profile})=>profile)});
 }
}
assert.equal(allowed.size,8);
const history=load(base+'/season-'+year+'-lineups.json.gz');
assert.equal(history.build,build);
const teams=history.games.filter(g=>g.day===27&&g.type==='league').flatMap(g=>g.teams);
const key=x=>[x.id,x.seed,x.side,x.first].join('/');
const rank=r=>Math.sign(r.groups[0].score-r.groups[1].score);
const entries=[];
const rows=[];
const trainer=process.argv[6]==='trainer';
const tasks=[['nu',modern],['toen',old]];
if(trainer){
 assert.equal(version,'257');
 tasks.push(['barco',modern]);
}
for(const [v,site] of tasks){
 const alternate=v==='barco';
 const n=alternate?3:12;
 if(alternate){
  const guest=Object.values(w.teams).filter(t=>t.country!==ref.country&&t.manager===ref.manager&&t.boss20?.craft32)
   .sort((a,b)=>b.boss20.craft32.defence-a.boss20.craft32.defence||a.id.localeCompare(b.id))[0];
  assert.equal(guest.id,'c132');
  allowed.get(who).boss20=structuredClone(guest.boss20);
  assert.equal(digest(JSON.stringify([...allowed.values()].map(t=>t.id===who?{...t,boss20:ref.boss20}:t))),entries[0].head.state);
 }
 const [head,...runs]=unpack(file(dir+'/brug-'+version+'-'+v+'.jsonl.gz')).toString().trimEnd().split('\n').map(s=>JSON.parse(s));
 assert.deepEqual([head.bron,head.build,head.year,head.who,head.state],
   [digest(data),build,year,who,digest(JSON.stringify([...allowed.values()]))]);
 assert.equal(head.ronde,digest(file(site+'/world/game-round.js')));
 if(v==='nu')assert.equal(head.ronde,JSON.parse(file(dir+'/motor.json')).round);
 process.env.SSL_SITE=site;
 const {core_match:M,core_players:P,core_strategy:S}=await engine('world/game-round.js');
 const profiles=new Map();
 for(const h of head.teams){
  const t=allowed.get(h.id),real=teams.find(r=>r.club===h.id);
  assert.deepEqual([h.naam,h.trainer,t.manager],[t.name,real.manager,real.manager]);
  assert.deepEqual(h.spelers,t.roster.map(p=>[p.id,p.name,P.overall(p),p.power,p.aim,p.mass,p.stamina,p.fit]));
  const five=h.spelers.slice(0,5);
  assert.deepEqual(five.map(p=>[p[0],p[2],p[7]]).sort(),
     real.entries.filter(p=>p.start).map(p=>[p.id,p.rating,p.fit]).sort());
  if(alternate&&t.id===who)assert.equal(t.boss20.id,'M23901c169');
  else assert.equal(real.coach,t.boss20?.id);
  const fivePlayers=t.roster.slice(0,5),staff=S.staff20(t);
  profiles.set(h.id,{club:h.naam,trainer:h.trainer,aanval:staff.attack,verdediging:staff.defence,
    niveau:mean(five.map(p=>p[2])),kracht:mean(five.map(p=>p[3])),precisie:mean(five.map(p=>p[4])),
    massa:mean(five.map(p=>p[5])),conditie:mean(five.map(p=>p[6])),inzicht:mean(fivePlayers.map(p=>P.insight(p)))});
 }
 assert.equal(profiles.size,8);
 const grid=new Map(runs.map(r=>[key(r),r]));
 assert.equal(grid.size,7*n*2*2);
 assert.equal(grid.size,runs.length);
 for(const id of allowed.keys()){
  if(id===who)continue;
  for(let seed=41721;seed<41721+n;seed++)for(let side=0;side<2;side++)for(let first=0;first<2;first++){
   const r=grid.get(key({id,seed,side,first})),pair=[allowed.get(who),allowed.get(id)];
   assert.ok(r);
   const m=M.createMatch(pair[side],pair[1-side],{seed,perHalf:20,first:first^side});
   M.setupCoaches(m,[]);
   for(let j=0;j<2;j++){
    const s=side^j,p=m.on[s].map(i=>m.teams[s].roster[i]),q=r.groups[j];
    assert.deepEqual(p.map(x=>x.id),pair[j].roster.slice(0,5).map(x=>x.id));
    assert.deepEqual(p.map(x=>P.overall(x)),q.vijf);
    assert.equal(q.opening,m.teams[s].shapeName22);
    assert.ok(q.score>=0&&q.shots>=q.on&&q.on>=0&&q.xg>=0);
   }
  }
 }
 assert.equal(head.state,digest(JSON.stringify([...allowed.values()])));
 entries.push({v,head,grid,profiles,runs});
}
const [now,then]=entries;
assert.deepEqual(now.head,{...then.head,ronde:now.head.ronde});
if(trainer){
 const other=entries[2];
 assert.deepEqual(now.head,{...other.head,state:now.head.state});
 for(const r of other.runs){
  const a=now.grid.get(key(r)),id=r.id;
  const row={club:now.profiles.get(id).club,seed:r.seed,zijde:r.side,aftrap:r.first};
  for(const [name,match] of [['Cooper',a],['Barco',r]]){
   row[name+'_opening']=match.groups[0].opening;
   for(const [i,g] of match.groups.entries()){
    assert.deepEqual(g.vijf,a.groups[i].vijf);
    for(const k of ['score','shots','on','xg'])row[name+(i?'_tegen_':'_voor_')+k]=k==='xg'?g[k]/1000:g[k];
   }
  }
  rows.push(row);
 }
}else for(const {v,profiles,grid,runs} of entries){
 function add(name,subset,id){
  const w=subset.filter(r=>rank(r)>0).length,l=subset.filter(r=>rank(r)<0).length;
  const row={proef:version,ronde:v,groep:name,n:subset.length,w,g:subset.length-w-l,v:l};
  for(let i=0;i<2;i++){
   for(const k of ['score','shots','on','xg']){
    const value=sum(subset.map(r=>r.groups[i][k]));
    row[(i?'tegen_':'voor_')+k]=k==='xg'?value/1000:value;
   }
  }
  for(const [field,flip] of [['andere_aftrap','first'],['ander_veld','side']])
   row[field]=subset.filter(r=>r[flip]===0&&rank(r)!==rank(grid.get(key({...r,[flip]:1})))).length;
  row.tegen_toen_beter=subset.filter(r=>rank(r)>rank(then.grid.get(key(r)))).length;
  row.tegen_toen_slechter=subset.filter(r=>rank(r)<rank(then.grid.get(key(r)))).length;
  row.gewijzigde_score=subset.filter(r=>r.groups.some((g,i)=>g.score!==then.grid.get(key(r)).groups[i].score)).length;
  for(const k of Object.keys(profiles.get(who))){
   row[k]=profiles.get(who)[k];
   row['tegen_'+k]=id?profiles.get(id)[k]:'';
  }
  rows.push(row);
 }
 add('alle',runs);
 for(const id of allowed.keys())if(id!==who)add(id,runs.filter(r=>r.id===id),id);
 for(const field of ['side','first'])for(let i=0;i<2;i++)add(field+i,runs.filter(r=>r[field]===i));
}
console.log(Object.keys(rows[0]).join(';'));
for(const row of rows)console.log(Object.values(row).join(';'));
