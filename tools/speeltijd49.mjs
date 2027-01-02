// Externe hercontrole van eigen auditbestanden. Vergelijk werkelijke
// aftrappen en geregistreerde minuten met het oorspronkelijke verslag,
// het spelersdossier en de oproepen. Er wordt geen wedstrijd herhaald.
// SSL_SITE=... node tools/speeltijd49.mjs MAP_PROEF OPROEPEN_JSON
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [folder,input]=process.argv.slice(2);
assert.ok(folder&&input,'Geef de proefmap en de bijbehorende oproepen-JSON.');
const audit=JSON.parse(file(input));
const worker=join(process.env.SSL_SITE||'dist/site','world/game-worker.js');
const digest=createHash('sha256').update(file(worker)).digest('hex');
assert.equal(audit.source.build,digest);
const {core_match_stats:M,core_match:Match}=await engine();
const ticks=x=>Math.round(x*4800);
const sorted=xs=>Array.from(xs).sort();
function store(map,id,value){
 assert.ok(!map.has(id),'Dubbele registratie '+id);
 map.set(id,value);
}
function register(w){
 const list=new Map();
 function add(p){
  if(p.coverSlot==null)store(list,p.id,p);
 }
 for(const t of Object.values(w.teams)){
  t.roster.forEach(add);
  t.intake14?.players?.forEach(add);
 }
 w.free.forEach(add);
 for(const n of Object.values(w.globe20.nations))n.depth21?.forEach(add);
 return list;
}
const nation=p=>'n'+(p.dual49?.rep??p.nat);
function progress(players,id){
 if(!players.has(id))players.set(id,{club:0,clubGames:0,intl:0,caps:0});
 return players.get(id);
}
// Doe de groepssom, onderlinge stand, cijfers per duel en afvalronden
// opnieuw. Alleen bij sportief gelijke cijfers mag een gespeeld en
// verwerkt beslissingsduel de volgorde nog wijzigen.
function tournaments(open,end,s){
 const matches=end.fixtures.filter(f=>f.type==='intl').sort((a,b)=>a.day-b.day);
 const elo={...open.elo};
 const calendar=new Set();
 assert.equal(matches.length,s.games);
 for(const f of matches){
  assert.ok(f.sc&&f.h!==f.a,f.id);
  for(const id of [f.h,f.a]){
   const at=f.day+'/'+id;
   assert.ok(!calendar.has(at),'Dubbele afspraak '+at);calendar.add(at);
  }
  if(f.forfeit14)continue;
  const [a,b]=f.sc;
  if(f.ko){
   const [x,y]=a===b?f.pens:f.sc;
   assert.ok(x!==y);assert.equal(f.winner,x>y?f.h:f.a);
  }
  const score=a===b?.5:a>b?1:0;
  const expected=1/(1+Math.exp((elo[f.a]-elo[f.h])*Math.log(10)/400));
  const delta=Math.round((f.ko?30:18)*(score-expected));
  elo[f.h]+=delta;elo[f.a]-=delta;
 }
 assert.deepEqual(elo,end.elo);
 const order=(x,y)=>y.points*x.n-x.points*y.n||y.diff*x.n-x.diff*y.n||y.goals*x.n-x.goals*y.n;
 function rank(key,x,y){
  const job=end.tie21?.[key];
  if(!job)return 0;
  assert.ok(job.done&&matches.some(f=>f.tie21===key&&f.winner),key);
  assert.ok(job.ids.includes(x.id)&&job.ids.includes(y.id));
  return job.ids.indexOf(x.id)-job.ids.indexOf(y.id);
 }
 for(const t of open.tournaments){
  const all=matches.filter(g=>g.code===t.title),rows=[];
  for(let i=t.start;i<t.start+t.count;i++){
   const group=open.natGroups[i],games=all.filter(f=>f.group===i&&!f.ko);
   assert.equal(games.length,group.length*(group.length-1)/2);
   assert.equal(new Set(games.map(f=>[f.h,f.a].sort().join('/'))).size,games.length);
   function totals(id,opponents){
    let points=0,diff=0,goals=0,n=0;
    for(const f of games){
     if(![f.h,f.a].includes(id)||!opponents.includes(f.h)||!opponents.includes(f.a))continue;
     n++;
     const side=Number(id===f.a),d=f.sc[side]-f.sc[1-side];
     points+=f.forfeit14?.double?0:d>0?3:d===0?1:0;
     goals+=f.sc[side];diff+=d;
    }
    assert.equal(n,opponents.length-1);
    return {id,n,points,diff,goals};
   }
   const table=group.map(id=>totals(id,group));
   for(const row of table){
    const same=table.filter(a=>order(a,row)===0).map(x=>x.id);
    row.direct=totals(row.id,same);
   }
   table.sort((a,b)=>order(a,b)||order(a.direct,b.direct)||rank('intl:'+i,a,b));
   table.forEach((row,pos)=>rows.push({...row,pos}));
  }
  rows.sort((a,b)=>a.pos-b.pos||order(a,b)||rank('cross:'+t.title+':'+a.pos,a,b));
  if(t.title.startsWith('Nations League ')){
   const division='ABC'.indexOf(t.title.at(-1));
   for(const [i,{id}] of rows.entries())assert.equal(end.nationsTiers[id],
    Math.max(0,Math.min(2,division+(i<3?-1:i>=9?1:0))));
  }
  let remaining=rows.slice(0,t.places).map(q=>q.id);
  const bracket=all.filter(f=>f.ko&&!f.tie21);
  assert.equal(bracket.length,t.places-1);
  for(let stage=6;remaining.length>1;stage++){
   const games=bracket.filter(f=>f.stage===stage);
   assert.deepEqual(sorted(games.flatMap(f=>[f.h,f.a])),sorted(remaining),t.title+' ronde '+stage);
   remaining=games.map(f=>f.winner);
  }
  assert.equal(remaining[0],s.champions[t.title]);
 }
}
function checkSeason(s){
 const y=s.year;
 assert.ok(s.complete);
 const raw=stem=>unpack(file(join(folder,stem.replace('{}',y))));
 function snapshot(day){
  const {w,build}=deserialize(raw('before-{}-'+day+'.v8.gz'));
  assert.deepEqual([w.year,w.seed,build],[y,audit.source.seed,digest]);
  return w;
 }
 const open=snapshot(0),end=snapshot('172-close');
 tournaments(open,end,s);
 const start=register(open),finish=register(end),people=new Map(),duty=new Map();
 const squads=JSON.parse(raw('season-{}-lineups.json.gz'));
 assert.deepEqual([squads.year,squads.build,squads.seed,squads.missing],[y,digest,open.seed,0]);
 const lineups=new Map();
 for(const f of squads.games)store(lineups,f.id,f);
 const used=new Map(),perNation=new Map(),byDay=new Set();
 const opening=new Map();
 for(const [id,p] of start){
  const code=nation(p);
  assert.ok([p.nat,p.dual49?.also].includes(code.slice(1)),id);
  if(!opening.has(code))opening.set(code,new Set());
  opening.get(code).add(id);
 }
 const activeGroups=new Map([...opening].map(([id,ids])=>[id,new Set(ids)]));
 const firstClass=new Set(),departures=new Map();
 let checks=0;
 for(const line of raw('spelers44-{}.jsonl.gz').toString().trimEnd().split('\n')){
  const [season,day,tag,id,...args]=JSON.parse(line);
  if(season!==y)continue;
  // De eerste lokale lichting van een nieuwe carrière wordt op dag 1
  // ingeschreven. Gebruik uitsluitend leerlingen met een echte inschrijving.
  if(tag==='leerling'&&!start.has(id)&&!firstClass.has(id)){
   const pupil=finish.get(id);
   assert.ok(pupil&&args[1]===y&&day===1,id+' niet herleidbare leerling');
   assert.deepEqual([pupil.school29?.[0],pupil.nat],[args[0],args[3]],id);
   if(!activeGroups.has(nation(pupil)))activeGroups.set(nation(pupil),new Set());
   activeGroups.get(nation(pupil)).add(id);
   firstClass.add(id);
  }
  // Een terugbelverzoek kan bij de opening nog lopen. Een leerling
  // kan daarna stoppen. Het routelog bevat ook de jaarlijkse uitstroom
  // ná onze slotstand. Die leerlingen horen nog bij dit seizoen.
  if(tag==='route'&&args[3]==='outside'&&!finish.has(id)){
   const pupil=start.get(id);
   assert.ok(pupil&&!departures.has(id),id+' geen unieke leerling bij vertrek');
   const rows=end.globe20.retired.filter(r=>r[0]===id);
   assert.equal(rows.length,1,id+' niet eenduidig in het archief');
   const [,name,nat,age,,gp,,caps,school,record]=rows[0],life=JSON.parse(record);
   assert.deepEqual([life.end26,life.endDay44,life.outside,school,age,name,nat],
    [y,day,true,args[0],args[1],pupil.name,pupil.nat],id);
   assert.ok(life.events.some(([year,d,kind,club])=>
    year===y&&d===day&&kind==='Buiten het profvoetbal'&&club===school),id);
   assert.equal(pupil.school29?.[0],school,id);
   assert.ok(activeGroups.get(nation(pupil))?.delete(id),id+' ontbreekt bij de bond');
   departures.set(id,{name,nat,caps15:caps,life20:{...life,gp},day,school});
  }
  if(tag==='interland'){
   const [side,pid,i,time]=args;
   assert.ok(Number.isFinite(time)&&time>=0);
   store(used,id+'/'+pid,{side,i,time:ticks(time)});
  }
  if(!['opening','plaatsing','kamp'].includes(tag))continue;
  const [pool,called]=args;
  // De werkgever en beschikbaarheid kunnen veranderen tijdens een reis.
  // Geen nieuw paspoort, tweede bond of extra invaller om een gat te vullen.
  assert.deepEqual(sorted(pool.map(p=>p[0])),sorted((tag==='opening'?opening:activeGroups).get(id)||[]),[y,day,id,tag].join('/'));
  for(const [pid,,reason,first,second] of pool){
   const p=start.get(pid)??finish.get(pid);
   assert.deepEqual([first??id.slice(1),second],[p.nat,p.dual49?.also],pid);
   if(tag==='opening')assert.equal(reason,p.injuredUntil>day?'letsel':p.suspended20>day?'schorsing':'',pid);
   checks++;
  }
  if(tag==='kamp')for(const pid of called)store(duty,day+'/'+pid,id);
 }
 const tally={},short=[];
 for(const f of end.fixtures){
  if(!f.sc||f.type==='friendly')continue;
  const intl=f.type==='intl';
  const recorded=lineups.get(f.id);
  if(f.forfeit14){
   assert.ok(!recorded&&!f.packed23&&!f.analysis21&&!f.stats&&!f.sales9);
   continue;
  }
  assert.ok(intl?!recorded:recorded,f.id);
  if(recorded){
   assert.deepEqual([recorded.day,recorded.type,recorded.score],[f.day,f.type,f.sc],f.id);
   lineups.delete(f.id);
  }
  const report=f.analysis21||M.unpackReport23(f.packed23);
  assert.ok(report&&report.duration>=90,f.id);
  const a=tally[f.type]??={games:0,starts:0,used:0,minutes:0};
  a.games++;
  for(const [side,team] of [f.h,f.a].entries()){
   const key=f.id+'/'+team,rows=report.rows.filter(p=>p.s===side);
   const starters=rows.filter(p=>p.start);
   assert.equal(new Set(starters.map(p=>p.id)).size,5,key);
   a.starts+=starters.length;
   let time=0;
   const roster=recorded?.teams[side];
   if(roster){
    assert.equal(roster.club,team,key);
    assert.deepEqual(sorted(starters.map(p=>p.id)),sorted(roster.entries.filter(p=>p.start).map(p=>p.id)),key);
    assert.equal(roster.registered,roster.entries.length+roster.unavailable.length,key);
    for(const p of roster.entries){
     assert.ok(!duty.has(f.day+'/'+p.id),key+' op interlandreis '+p.id);
     const r=rows.find(q=>q.id===p.id);
     assert.equal(ticks(r?.minutes||0),ticks(p.minutes),key+' '+p.id);
    }
    for(const p of roster.unavailable)assert.ok(!rows.some(q=>q.id===p.id),key+' uitgevallen '+p.id);
   }
   for(const p of rows){
    const who=f.day+'/'+p.id;
    assert.ok(!byDay.has(who),'Tweemaal gespeeld '+who);
    byDay.add(who);
    assert.ok(Number.isFinite(p.minutes)&&p.minutes>=0&&p.minutes<=report.duration,key);
    const spent=ticks(p.minutes),totals=progress(people,p.id);
    if(intl){
     assert.equal(duty.get(who),team,key+' '+p.id);
     const k=f.id+'/'+p.id;
     assert.deepEqual(used.get(k),{side:team,i:p.i,time:spent},k);
     used.delete(k);
     totals.caps++;totals.intl+=spent;
     const country=progress(perNation,team);
     country.caps++;country.intl+=spent;
    }else{
     assert.ok(roster.entries.some(q=>q.id===p.id),key+' ontbreekt '+p.id);
     totals.clubGames++;totals.club+=spent;
    }
    a.used++;a.minutes+=spent;time+=spent;
   }
   // Een onbezette veldplaats na letsel kan speeltijd kosten.
   const deficit=5*ticks(report.duration)-time;
   assert.ok(time>0&&deficit>=0,key+' speeltijd '+time);
   if(deficit){
    const injury=f.injuries21?.find(x=>x.s===side&&x.severity===3&&x.text?.includes('verder met'));
    assert.ok(injury,key+' mist speeltijd zonder vastgelegde uitval');
    const changes=f.changes?.filter(x=>x.side===side&&x.count21<=injury.count).flatMap(x=>x.into)||[];
    if(roster)assert.ok(changes.length>=Match.maxSubs||changes.length===roster.bench,key+' ongebruikte wissel');
    short.push({day:f.day,team,duel:f.id,name:injury.name,changes:changes.length,missing:deficit/4800});
   }
  }
 }
 assert.equal(used.size,0,'Onbevestigde interlandminuten');
 assert.equal([...lineups.values()].filter(f=>f.type!=='friendly').length,0);
 for(const [id,n] of Object.entries(s.nations)){
  const r=progress(perNation,id);
  assert.deepEqual([n.played,ticks(n.minutes)],[r.caps,r.intl],id);
 }
 for(const id of start.keys())assert.ok(finish.has(id)||departures.has(id),id+' zonder eindbestemming');
 for(const [id,p] of [...finish,...departures]){
  const before=start.get(id),m=progress(people,id);
  const delta=key=>(p.life20?.[key]||0)-(before?.life20?.[key]||0);
  assert.deepEqual([delta('gp'),ticks(delta('min')),(p.caps15||0)-(before?.caps15||0),ticks(delta('countryMin21'))],
   [m.clubGames,m.club,m.caps,m.intl],id+' '+p.name);
  people.delete(id);
 }
 assert.equal(people.size,0,'Niet teruggevonden spelers '+[...people.keys()].join(', '));
 for(const row of Object.values(tally))row.minutes/=4800;
 assert.deepEqual([tally.intl.games,tally.intl.used,tally.intl.minutes],[s.games-s.forfeits,s.played,s.minutes]);
 const left=Array.from(departures,([id,{name,day,school}])=>({id,name,day,school}));
 console.log(JSON.stringify({year:y,registry:start.size,firstClass:firstClass.size,passports:checks,closing:finish.size,
  ...(left.length?{left}:{}),short,...tally}));
}
assert.ok(audit.seasons.length);
for(const s of audit.seasons)checkSeason(s);
