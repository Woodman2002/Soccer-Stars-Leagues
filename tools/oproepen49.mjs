// Lees uitsluitend de oorspronkelijke snapshots en externe waarnemingen.
// node tools/oproepen49.mjs dist/sim-23901-20 > dist/oproepen.json
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
const worker=readFileSync(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'));
const digest=createHash('sha256').update(worker).digest('hex');
const {data_nations:N,core_players:P}=await engine();
const folder=process.argv[2]||'dist/sim-23901-20';
const codes=N.nations.map(n=>'n'+n.c);
// Optionally select completed seasons only during a live run. This
// avoids including the incomplete final event file in a comparison.
const through=process.argv[3]===undefined?Infinity:Number(process.argv[3]);
assert.ok(through===Infinity||Number.isInteger(through)&&through>=1);
const seasons=[],thin=[],movements=[],withdrawals=[];
let source=null,previous;
const file=(year,name)=>join(folder,name.replace('{}',year));
const group=items=>items.reduce((map,value)=>{map[value]=(map[value]||0)+1;return map},{});
const bestFive=players=>players.map(p=>p.rating).sort((a,b)=>b-a).slice(0,5);
const short=players=>players.map(p=>[p.id,p.name,p.age,p.rating,p.country,p.club]);
for(let year=1;year<=through&&existsSync(file(year,'before-{}-0.v8.gz'));year++){
 const event=file(year,'spelers44-{}.jsonl.gz');
 if(!existsSync(event))break;
 const opening=deserialize(gunzipSync(readFileSync(file(year,'before-{}-0.v8.gz'))));
 const w=opening.w;
 assert.equal(w.year,year);assert.equal(w.day,0);
 source??={seed:w.seed,build:opening.build};
 assert.deepEqual({seed:w.seed,build:opening.build},source);
 assert.equal(source.build,digest,'Geef de spelmotor van de gemeten proef mee in SSL_SITE.');
 const country=id=>id?.startsWith('ext')?id.slice(3):N.LEAGUE[w.teams[id]?.country]||null;
 const initial=new Map(),players=new Map(),names=new Map();
 function record(p,club,kind){
  if(p.coverSlot!=null)return;
  assert.ok(!initial.has(p.id));
  const training=p.school29?.[0];
  const code=p.dual49?.rep||p.nat;
  names.set(p.id,p.name);
  initial.set(p.id,{id:p.id,name:p.name,age:p.age,nat:p.nat,code,rating:P.overall(p),
   training:country(training)||'onbekend',country:country(club)||'vrij',club,kind,dual:p.dual49?.also});
 }
 for(const t of Object.values(w.teams)){
  t.roster.forEach(p=>record(p,t.id,'club'));
  t.intake14?.players?.forEach(p=>record(p,t.id,'jeugd'));
 }
 for(const n of Object.values(w.globe20.nations))n.depth21?.forEach(p=>record(p,n.employer42?.id,p.young42?'jeugd extern':'extern'));
 w.free.forEach(p=>record(p,null,'vrij'));
 const nations=Object.fromEntries(codes.map(id=>[id,{camps:0,selections:0,replaced:0,dropped:0,losses:{},games:0,played:0,minutes:0,forfeits:0}]));
 for(const team of Object.values(nations))Object.assign(team,{shortAtAdmission:0,shortAtCall:0,shortOnDay:0});
 const trips=[],calls=new Map(),appearances=new Map(),games=new Map(),agenda=new Map(),placements=new Map();
 let last=0;
 const raw=gunzipSync(readFileSync(event)).toString().trimEnd();
 for(const line of raw.split('\n')){
  const [season,day,tag,id,...args]=JSON.parse(line);
  if(season!==year)continue;
  last=Math.max(last,day);
  if(tag==='leerling')names.set(id,args[2]);
  if(tag==='interland'){
   const [side,pid,,minutes]=args,key=id+'/'+side;
   const played=appearances.get(key)||new Map();
   assert.ok(!played.has(pid)&&minutes>=0,key+' '+pid);
   played.set(pid,minutes);appearances.set(key,played);
   continue;
  }
  if(tag==='score'){
   const [home,away,score,winner,,title,,,forfeit]=args;
   assert.ok(!games.has(id));
   games.set(id,{day,home,away,score,winner,title,forfeit});continue;
  }
  if(!['opening','plaatsing','kamp'].includes(tag))continue;
  const [pool,team,schedule]=args,state=nations[id];
  assert.ok(state,id);
  const keys=pool.map(p=>p[0]),eligible=pool.filter(p=>!p[2]).map(p=>p[0]);
  assert.equal(keys.length,new Set(keys).size);
  assert.equal(team.length,new Set(team).size);
  assert.ok(team.every(p=>eligible.includes(p)),[year,day,id,'ongeldige oproep'].join(' '));
  if(tag==='opening'){
   const people=keys.map(k=>initial.get(k));
   for(const [key,kind,,first,second] of pool){
    const p=initial.get(key);
    assert.deepEqual(['n'+p.code,p.nat,p.dual,p.kind],[id,first||id.slice(1),second,kind],key);
   }
   if(players.has(id)){assert.deepEqual(people,players.get(id));continue}
   players.set(id,people);
   Object.assign(state,{total:people.length,available:eligible.length,
    age:group(people.map(p=>p.age<21?'jongerDan21':p.age<30?'21tot29':'vanaf30')),
    passports:group(people.map(p=>p.nat)),second:people.filter(p=>p.dual).length,
    education:group(people.map(p=>p.training)),employment:group(people.map(p=>p.country)),
    sources:group(people.map(p=>p.kind)),best:bestFive(people)});
   if(previous){
    const before=previous.players.get(id),newcomers=people.filter(p=>!previous.initial.has(p.id));
    const gone=before.filter(p=>!initial.has(p.id));
    const changed=before.filter(p=>initial.has(p.id)&&initial.get(p.id).code!==p.code);
    const joined=people.filter(p=>previous.initial.get(p.id)?.code&&previous.initial.get(p.id).code!==p.code);
    const abroad=before.filter(p=>p.kind==='extern'&&initial.get(p.id)?.kind==='club');
    assert.equal(before.length+newcomers.length-gone.length+joined.length-changed.length,people.length);
    Object.assign(state,{newcomers:newcomers.length,gone:gone.length,joined:joined.length,changed:changed.length,abroad:abroad.length});
    if(people.length<before.length||people.length<9||abroad.length)movements.push({year,id,
     newcomers:short(newcomers),gone:short(gone),changed:short(changed),joined:short(joined),
     transfers:abroad.map(p=>[p.id,p.name,p.rating,p.club,initial.get(p.id).club])});
   }
  }
  if(tag==='opening'||tag==='plaatsing'){
   for(const [fixture,date] of schedule)placements.set(fixture+'/'+id,{day,date,eligible:eligible.length});
  }else{
   const previousCall=calls.get(id);
   const trip=previousCall?.day===day-1?previousCall.trip:{id,first:day,short:[],changes:[]};
   if(previousCall?.day===day-1){
    const gone=previousCall.team.filter(p=>!team.includes(p));
    const losses=new Map(pool.map(([pid,,reason])=>[pid,reason]));
    for(const key of gone){
     const cause=losses.get(key)||'registratie veranderd';
     state.losses[cause]=(state.losses[cause]||0)+1;
    }
    const additions=team.filter(p=>!previousCall.team.includes(p));
    if(gone.length||additions.length){
     // A group of replacements is not necessarily a set of one-to-one
     // substitutions. Preserve the actual two lists in chronological order.
     withdrawals.push({year,day,id,available:eligible.length,
      dropped:gone.map(k=>[k,names.get(k),losses.get(k)||'registratie veranderd']),
      called:additions.map(k=>[k,names.get(k)])});
     trip.changes.push(withdrawals.at(-1));
    }
    state.dropped+=gone.length;state.replaced+=additions.length;
   }else{
    trips.push(trip);
    state.camps++;state.selections+=team.length;
    if(team.length<9)state.shortAtCall++;
    state.minCall=Math.min(state.minCall??9,team.length);
   }
   calls.set(id,{day,team,trip});
   for(const [fixture,date] of schedule)if(day===date)agenda.set(fixture+'/'+id,{day,team,eligible});
   if(schedule.some(([,date])=>day===date))trip.last=day;
   assert.ok(team.length<=9);
   if(team.length<Math.min(9,eligible.length))trip.short.push(day);
  }
  if(eligible.length<9)thin.push({year,day,tag,id,eligible:eligible.length,team,
   missing:pool.filter(p=>p[2]),sources:group(pool.map(p=>p[1])),games:schedule.map(f=>f[0])});
 }
 assert.equal(players.size,codes.length);
 assert.equal([...players.values()].flat().length,initial.size);
 for(const [match,{home,away,day,forfeit}] of games){
  for(const id of [home,away]){
   const key=match+'/'+id,state=nations[id],active=agenda.get(key),placement=placements.get(key);
   assert.equal(active?.day,day,key+' wedstrijddag');
   assert.equal(placement?.date,day,key+' plaatsing');
   const used=appearances.get(key)||new Map();
   if(forfeit){assert.equal(used.size,0);state.forfeits++}
   else{
    assert.ok(used.size>=5&&used.size<=9);
    for(const [pid,minutes] of used){
     assert.ok(active.team.includes(pid)&&active.eligible.includes(pid),key+' '+pid);
     state.minutes+=minutes;
    }
    state.played+=used.size;
   }
   state.games++;
   if(placement.eligible<9)state.shortAtAdmission++;
   if(active.team.length<9)state.shortOnDay++;
   state.minAdmission=Math.min(state.minAdmission??Infinity,placement.eligible);
   state.minOnDay=Math.min(state.minOnDay??9,active.team.length);
  }
  assert.equal(!!forfeit,[home,away].some(id=>agenda.get(match+'/'+id).team.length<5));
 }
 for(const key of appearances.keys())assert.ok(agenda.has(key)&&games.has(key.split('/')[0]),key);
 const complete=existsSync(file(year,'after-{}.v8')),champions={};
 if(complete){
  // Alleen voor een resterende afspraak kan een open plaats nog een
  // oproep vergen. Oudere motoren riepen soms ook na het laatste duel op.
  for(const trip of trips){
   assert.ok(trip.last>=trip.first,year+' '+trip.id+' reis zonder duel');
   for(const day of trip.short)assert.ok(day>trip.last,[year,day,trip.id,'onvolledige selectie'].join(' '));
   for(const change of trip.changes)change.afterLast=change.day>trip.last;
  }
  const closing=deserialize(readFileSync(file(year,'after-{}.v8')));
  const h=closing.w.history.find(h=>h.year===year);
  assert.equal(closing.build,source.build);
  assert.equal(agenda.size,2*games.size);
  assert.equal(placements.size,2*games.size);
  const registered=new Set();
  for(const g of [...(h.reports||[]),...(h.scores||[]).map(([h,a,x,y,day,type])=>({h,a,sc:[x,y],day,type}))]){
   if(g.type!=='intl')continue;
   registered.add([g.day,g.h,g.a,...g.sc].join('/'));
  }
  assert.equal(registered.size,games.size);
  for(const f of games.values())assert.ok(registered.has([f.day,f.home,f.away,...f.score].join('/')));
  for(const t of w.tournaments){
   const bracket=[...games.values()].filter(g=>g.title===t.title&&g.day>=162);
   assert.equal(bracket.length,t.places-1);
   const last=bracket.at(-1),winner=last.winner;
   assert.ok(winner&&[last.home,last.away].includes(winner));
   assert.equal(h.winners[t.title],winner);
   champions[t.title]=winner;
  }
 }
 const all=Object.values(nations);
 const total=key=>all.reduce((a,t)=>a+t[key],0);
 seasons.push({year,last,complete,champions,games:games.size,camps:total('camps'),
  played:total('played'),minutes:Math.round(total('minutes')*4800)/4800,forfeits:total('forfeits')/2,
  dropped:total('dropped'),replaced:total('replaced'),nations});
 previous={initial,players};
}
assert.ok(seasons.length);
if(through!==Infinity)assert.ok(seasons.length===through&&seasons.every(x=>x.complete),'Nog geen complete waarnemingen t/m S'+through);
for(const [field,count] of [['dropped','dropped'],['called','replaced']]){
 assert.equal(withdrawals.reduce((n,r)=>n+r[field].length,0),seasons.reduce((n,s)=>n+s[count],0));
}
console.log(JSON.stringify({source,seasons,thin,movements,withdrawals}));
