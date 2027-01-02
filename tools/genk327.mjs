// Alleen de oorspronkelijke overweging op dag nul lezen. Geen markt of wedstrijd starten.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
const [base,year,...ids]=process.argv.slice(2);
const source=file(base+'/site/world/game-worker.js','utf8');
const build=createHash('sha256').update(source).digest('hex');
assert.ok(['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',
 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'].includes(build));
if(year==='history'){
 const {w,build:saved}=deserialize(file(base+'/sim-23901-20/after-10.v8'));
 assert.deepEqual([saved,w.year,w.seed],[build,11,23901]);
 const types=['Vertrekwens','Vertrek uitgesteld','Vertrekwens afgerond','Voorcontract','Verlenging','Optie gelicht','Voorcontract uitgevoerd','Contract afgelopen','Contract ontbonden','Contract'];
 const people={};
 function add(id,life){
  const events=(life?.events||[]).filter(e=>ids.includes(e[3])&&types.includes(e[2]));
  if(events.length)people[id]=events;
 }
 for(const t of Object.values(w.teams))for(const p of t.roster)add(p.id,p.life20);
 for(const p of w.free)add(p.id,p.life20);
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])add(p.id,p.life20);
 for(const [id,,,,,,,,,body] of w.globe20.retired)if(body)add(id,JSON.parse(body));
 const seasons=w.history.filter(h=>h.year<=10).sort((a,b)=>a.year-b.year).map(h=>
  Object.fromEntries(Object.entries(h.clubs).map(([id,t])=>[id,[t.division+1,t.place,t.sport42==null?null:t.sport42+1,t.next+1]])));
 assert.equal(seasons.length,10);
 console.log(JSON.stringify({build,people,seasons}));
}else{
const {w,build:saved}=deserialize(gunzipSync(file(base+'/sim-23901-20/before-'+year+'-0.v8.gz')));
assert.deepEqual([saved,w.year,w.day,w.seed,w.perHalf],[build,+year,0,23901,20]);
const mark='function levelChoice41(';
assert.equal(source.split(mark).length,2);
let inspect;
const code=source.slice(0,source.indexOf(build.startsWith('99e8')?'const module48=':'const module49=')).replace(mark,`
 reference((w,t,p)=>{
  const u=persona20(p),league=league41(w,t,p,t,u),initial=levelChoice41(w,t,p,u);
  const blind=levelChoice41(w,t,p,{...u,loyal:0});
  const m=p.mood17||{},d=m.departure42;
  return {id:p.id,club:t.id,level:t.division+1,rating:overall(p),weekly:wage(p),
   loyal:u.loyal,ambition:u.ambition,home:u.home,family:p.origin42?.family49,trust:relations21.bond(t,p),
   ref:wageAsk11(w,p),step:league.step,hard:league.hard,pressure:initial.pressure,leave:initial.leave,
   reason:initial.cause,blind:blind.leave,blindPressure:blind.pressure,adjust:!!p.terms20?.adjust,
   owner:p.role42?.club,want:m.request,why:d?.cause,status:d?.status,noRenew:d?.noRenew,
   promotion:m.promise20?.kind==='promotion',moved:t.change20};
 });
 `+mark);
Function('self','reference',code)({},f=>{inspect=f});
assert.ok(inspect);
const seen=ids.flatMap(id=>w.teams[id].roster.map(p=>inspect(w,w.teams[id],p)));
console.log(JSON.stringify({build,seen}));
}
