// Speel alleen het beslismoment opnieuw, op de actuele motor. Gebruik
// de echte reisgroep van gisteren en de kalender en afmeldingen van de
// waarnemer. De rangorde van nieuwe kandidaten kan sindsdien afwijken.
// node tools/terugreis49.mjs MAP_PROEF OPROEPEN_JSON
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [folder,input]=process.argv.slice(2);
assert.ok(folder&&input);
const history=JSON.parse(file(input));
const {world_international:I,world_international_duty:D}=await engine();
const worker=join(process.env.SSL_SITE||'dist/site','world/game-worker.js');
console.log(history.source.build,'→',createHash('sha256').update(file(worker)).digest('hex'));
for(const {year,complete} of history.seasons){
 assert.ok(complete);
 const raw=stem=>unpack(file(join(folder,stem.replace('{}',year))));
 const {w,build}=deserialize(raw('before-{}-17.v8.gz'));
 assert.deepEqual({seed:w.seed,build},history.source);
 const registry=I.registered42(w);
 const source=JSON.parse(raw('duels-{}.json.gz'));
 assert.equal(source.build,build);
 const events=history.withdrawals.filter(x=>x.year===year);
 const byDay=new Map(events.map(x=>[x.day+'/'+x.id,x]));
 const camps=new Map();
 const additions=new Map();
 let early=0,late=0,necessary=0,unnecessary=0;
 let minutes=0,appeared=0;
 for(const line of raw('spelers44-{}.jsonl.gz').toString().trimEnd().split('\n')){
  const [season,day,tag,id,pool,ids,,time]=JSON.parse(line);
  if(season!==year)continue;
  if(tag==='interland'){
   const sub=additions.get(ids);
   if(sub&&day<=sub.end&&time>0){
    assert.equal(pool,sub.team);
    assert.ok(!sub.afterLast,ids+' speelde na laatste interland');
    if(!sub.used)appeared++;
    sub.used=true;minutes+=time;
   }
  }
  if(tag!=='kamp')continue;
  const previous=camps.get(id);
  camps.set(id,{day,ids});
  const event=byDay.get(day+'/'+id);
  if(!event)continue;
  assert.equal(previous.day,day-1);
  byDay.delete(day+'/'+id);
  const [start,end]=[...I.windows49,[162,170]].find(([a,b])=>day>=a&&day<=b)||[day,day];
  const fixtures=source.results.filter(f=>f.type==='intl'&&[f.h,f.a].includes(id)&&f.day>=start&&f.day<=end)
   .map(f=>({...f,sc:f.day<day?f.sc:null}));
  const pending=fixtures.some(f=>!f.sc);
  for(const [pid] of event.called)additions.set(pid,{team:id,end,afterLast:event.afterLast});
  assert.equal(!pending,event.afterLast);
  const free=pool.map(([pid,,reason])=>{
   const player=registry.get(pid);
   assert.equal('n'+I.nation49(player),id);
   return {...player,injuredUntil:reason==='letsel'?day+1:0,suspended20:reason==='schorsing'?day+1:0};
  });
  // Alleen de betreffende bond. De werkgever speelt bij deze keuze geen
  // rol. Leg de formatie en de rest van de kalender niet opnieuw vast.
  const team={coach:w.globe20.nations[id].coach};
  const trial={seed:w.seed,year,day,teams:{},free,fixtures,globe20:{nations:{[id]:team}},unemployed20:{},
   nationalCamp:{year,start,end,members:Object.fromEntries(previous.ids.map(k=>[k,true])),squads:{[id]:previous.ids.slice()}}};
  if(!pending){
   // Een eigen club moet wel de afmelding krijgen. Houd de reeds
   // gemaakte reis in het overzicht, zonder een fictieve vervanger.
   trial.club='test';delete trial.unemployed20;
   trial.teams.test={id:'test',roster:free};
   trial.free=[];
   trial.calls15=[{start,end,year,players:previous.ids.map(id=>({id}))}];
  }
  const news=D.prepareDuty(trial);
  if(!pending){
   assert.equal(trial.calls15[0].players.length,previous.ids.length);
   for(const [id] of event.dropped)assert.ok(trial.calls15[0].players.find(p=>p.id===id)?.hurt16);
   assert.ok(!news.some(m=>m.includes('sluit aan')||m.includes('Geen speelgerechtigde vervanger')));
   if(event.dropped.length)assert.ok(news.some(m=>m.includes('geen wedstrijden meer')));
  }
  const chosen=trial.nationalCamp.squads[id];
  const active=new Set(free.filter(p=>I.available42(trial,p)).map(p=>p.id));
  const remaining=previous.ids.filter(pid=>active.has(pid));
  assert.equal(active.size,event.available);
  assert.equal(chosen.length,pending?Math.min(9,active.size):remaining.length);
  assert.ok(chosen.every(pid=>active.has(pid))&&remaining.every(pid=>chosen.includes(pid)));
  assert.equal(I.registered42(trial).size,free.length);
  assert.deepEqual(new Set(Object.keys(trial.nationalCamp.members)),new Set(chosen));
  const reloaded=JSON.parse(JSON.stringify(trial));
  D.prepareDuty(reloaded);
  assert.deepEqual(reloaded.nationalCamp,trial.nationalCamp);
  if(pending){early+=event.called.length;necessary+=chosen.length-remaining.length}
  else {late+=event.called.length;unnecessary+=chosen.length-remaining.length}
 }
 assert.equal(byDay.size,0);
 assert.equal(necessary,early);
 assert.equal(unnecessary,0);
 console.log('S'+year,events.length,'wijzigingsdagen. Vóór een duel',early,'→',necessary,'en na het laatste duel',late,'→',unnecessary,
  '· in de waarneming speelden',appeared,'vervangers',Math.round(minutes*4800)/4800,'minuten');
}
