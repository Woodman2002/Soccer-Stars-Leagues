// Controleer de spelerspremies uit de wedstrijdrapporten vóór de jaarovergang.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [src,out,team='c26',year='4']=process.argv.slice(2);
assert.ok(src&&out);
const site=process.env.SSL_SITE=src+'/../site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const {core_match_stats:M}=await engine();
const bytes=read(src+'/before-'+year+'-172-close.v8.gz');
const {build:source,roundBuild,w}=deserialize(unpack(bytes));
assert.deepEqual([source,roundBuild,w.year,w.day,w.exact,w.seed],[build,round,+year,172,true,23901]);
const t=w.teams[team];
assert.ok(t);
const roster=t.roster.map(p=>({id:p.id,name:p.name,age:p.age,appearance:(p.terms20?.appearance||0)*1000,
  goal:(p.terms20?.goal28||0)*1000,minutes:0,starts:0,games:0,twenty:0,goals:0,bonus:0}));
const rows=[];
for(const f of w.fixtures){
 if(!f.sc||f.type==='friendly'||f.type==='intl'||![f.a,f.h].includes(t.id))continue;
 const rep=f.analysis21||M.unpackReport23(f.packed23);
 const side=Number(f.a===t.id);
 for(const q of rep.rows.filter(x=>x.s===side)){
  const p=t.roster.find(a=>a.id===q.id);
  if(!p)throw Error('Controleer overgestapte speler '+q.id);
  assert.ok(!p.loan);
  const a=roster.find(a=>a.id===q.id);
  const m=q.minutes,n=Number(m>=20),goals=q.v.goals||0;
  const bonus=n*a.appearance+goals*a.goal;
  a.twenty+=n;a.minutes+=m;a.starts+=Number(q.start);a.games+=Number(m>0);a.goals+=goals;a.bonus+=bonus;
  rows.push({player:q.id,name:q.name,id:f.id,type:f.type,day:f.day,minutes:m,goals,appearance:n*a.appearance,goal:goals*a.goal,bonus});
 }
}
const sum=k=>rows.reduce((n,x)=>n+x[k],0);
const amount=-1000*(t.flows?.bonus||0);
const report={build,round,point:hash(bytes),year:+year,team,games:new Set(rows.map(a=>a.id)).size,appearances:sum('appearance'),goals:sum('goal'),bonus:sum('bonus'),amount,roster,rows};
save(out,JSON.stringify(report));
console.log(JSON.stringify({...report,rows:undefined}));
assert.equal(report.bonus,amount);
