// Kleine reconstructie uit de eigen vertrouwde meetstanden. Speelt geen dag door.
import assert from 'node:assert/strict';
import {readFileSync as file,existsSync as exists} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {engine} from '../tests/bundle.mjs';

const dir=process.argv[2]||'../scratch/controle327/definitief';
const build='dc51b0a8fe78963fa1510424fb2ef1d75de035af49df4d80fd7a4ab0fe04a5bc';
const S='c177',B='c178',ids=[B,S],seidel='prhjptz-5',roux='p1imkhns-10';
const hash=x=>createHash('sha256').update(x).digest('hex');
const gz=path=>JSON.parse(unpack(file(path)));
const data=name=>gz(join(dir,name+'.json.gz'));
const club=(d,id)=>d.clubs.find(c=>c.id===id);
const ours=m=>ids.includes(m[4])||ids.includes(m[5]);
function world(name){
 const raw=file(join(dir,name+'.v8.gz'));
 const result=deserialize(unpack(raw)),{w,source}=result;
 assert(w.unemployed20&&!w.owner21?.active&&!w.coach&&w.perHalf===20&&w.exact);
 assert.equal(source.build,build);
 assert.equal(w.seed,23901);
 const point=JSON.parse(file(join(dir,w.year+'-'+w.day+'-opslag.json')));
 assert.equal(point.bytes,Buffer.byteLength(JSON.stringify(w)));
 if(w.day===0)assert.equal(hash(raw),JSON.parse(file(join(dir,'herlaad-'+w.year+'.json'))).sourceHash);
 return result;
}
assert.equal(hash(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))),build);
const {world_recruitment:R,core_players:Q,world_international_duty:N,world_emergency:E}=await engine();
const {w}=world('opening-2');
const replay=gz(process.argv[3]||join(dir,'../vrijgave9/huurbesluit2.json.gz'));
const calendar=gz('docs/meting-3.0/duur327/kalender/definitief/schema-2-27.json.gz');
assert.equal(calendar.worldHash,replay.checks.find(c=>c.day===27).hash);
assert.equal(replay.source.build,build);
assert.deepEqual(replay.missed,[]);
const before=data('season-1-last-match').clubs,after=data('season-2-after-window').clubs;
const first=data('2-0'),closed=data('2-27'),next=data('2-41'),six=data('2-69');
for(const d of [data('1-0'),data('1-27'),data('1-41'),data('1-69'),data('1-97'),first,data('2-17'),closed,next,six]){
 assert.equal(d.build,build);
 for(const id of ids){
  const c=club(d,id);
  console.log(d.year,d.day,c.name,'D'+(c.division+1),c.size,c.own,c.ready,c.quality,c.ownQuality,c.cash);
 }
}
console.log('Uitersten S2',first.clubs.filter(c=>c.size<7||c.size>=17).map(c=>[c.name,c.size]));
function banks(){
 const games=data('season-1-lineups').games;
 const sides=games.flatMap(f=>f.teams.map(t=>({f,t})));
 const empty=sides.filter(x=>x.t.bench===0);
 console.log('Leeg',empty.length,'van',sides.length,'zonder minuten voor invallers',sides.filter(({t})=>!t.entries.some(p=>!p.start&&p.minutes>0)).length);
 assert.deepEqual(empty.map(x=>x.f.day).sort((a,b)=>a-b),[41,70]);
 for(const {f,t} of empty){
  assert.equal(t.club,B);
  assert.equal(t.registered,7);
  assert(t.entries.length===5&&t.entries.every(p=>p.start&&p.minutes===90));
  assert.deepEqual(t.unavailable.map(p=>p.id).sort(),['p1dimfty-1','p1ewkgat-4']);
  assert(t.unavailable.every(p=>p.duty&&!p.injured&&!p.suspended));
  console.log(f.day,f.id,f.teams.map(x=>x.name),f.score,t.ownedFive,t.available,t.starting,t.fit,t.unavailable.map(p=>p.name));
 }
 const one=sides.filter(x=>x.t.club===S&&x.t.bench===1);
 console.log('Strasbourg één reserve',one.map(x=>x.f.day));
 assert(!sides.some(x=>x.t.club===S&&[41,70].includes(x.f.day)));
 // Onafhankelijke tweede toets, zes gespeelde wedstrijden vóór f79.
 const leeds=sides.filter(x=>x.t.club==='c48'&&x.f.day<=70);
 const called=leeds.find(x=>x.f.id==='f79').t.unavailable.filter(p=>p.duty);
 const stored=club(data('1-69'),'c48').roster.slice(0,5);
 const count=called.map(p=>[p.name,stored.includes(p.id),leeds.filter(({f,t})=>f.day<70&&t.entries.some(q=>q.id===p.id&&q.start)).length]);
 assert.equal(count.filter(x=>x[1]).length,1);
 assert.equal(count.filter(x=>x[2]===6).length,2);
 console.log('Leeds',count);
}
banks();
const market=data('season-1-players').market.filter(ours);
console.log('S1',market);
const base=new Set(before[S].roster.map(p=>p.id));
const returns=new Set(market.filter(m=>m[4]===S&&m[7]==='Huur').map(m=>m[2]));
const arrivals=w.teams[S].roster.filter(p=>!base.has(p.id)&&!returns.has(p.id));
assert.deepEqual([base.size,returns.size,arrivals.length],[8,3,6]);
assert.deepEqual(new Set(w.teams[S].roster.map(p=>p.id)),new Set([...base,...returns,...arrivals.map(p=>p.id)]));
console.log('Voorcontracten per week',arrivals.reduce((sum,p)=>sum+Math.round(Q.wage(p)*1000),0));
const departed=before[B].roster.filter(p=>!club(first,B).roster.includes(p.id));
assert.equal(departed.length,3);
for(const id of new Set([...departed,...arrivals].map(p=>p.id))){
 const t=Object.values(w.teams).find(t=>t.roster.some(p=>p.id===id));
 const p=t.roster.find(p=>p.id===id);
 const events=p.life20.events.filter(e=>e[0]===1&&['Vertrekwens','Voorcontract','Terug na huur'].includes(e[2]));
 assert(events.some(e=>e[2]==='Voorcontract'&&e[3]===t.id));
 console.log(p.name,t.name,p.mood17.role,events);
}
console.log('S2',replay.moves.filter(ours).reverse());
for(const id of ids)console.log(id,'jaarloon, capaciteit, kas',after[id].annualWages,after[id].annualCapacity,after[id].cash);
const signed=replay.signed.filter(x=>ids.includes(x.club));
assert.equal(signed.length,3);
for(const x of signed){
 const a=closed.loans.find(y=>y.id===x.p);
 assert.equal(x.target,Math.round(a.target*100));
 assert.equal(x.price,a.fee);
 console.log(x.day,x.name,x.roster.length,x.expected,x.actual,x.confidence,x.target,x.chance,x.away,x.interest,x.opportunity,x.score,x.share,x.weekly,x.price);
 const p=six.loans.find(y=>y.id===x.p);
 console.log(p?[p.minutes,p.available]:next.settled.find(a=>a[0]===x.p));
}
assert.deepEqual(next.settled.find(a=>a[0]===seidel)[1].slice(0,7),
 [2,28,'Terug na huur','c92',0,B,[83,0,90,0,'recall',0,null,11,0]]);
console.log('Bochum',club(closed,'c92').links?.[B],club(next,'c92').links[B]);

// Volgorde, vaardigheden en profielen van de elf fitte spelers bij Brest,
// direct genoteerd uit laatste.v8.gz op de ochtend van S2 d27. De dagkaart
// bewaart wel de spelers en hun sterkte, niet de vier losse vaardigheden.
const traits=[
 [63,76,79,87,'Loper'],[80,75,80,67,'Veelzijdig'],[77,75,71,74,'Allrounder'],
 [75,60,78,68,'Anker'],[44,52,42,48,'Regisseur'],[44,54,59,58,'Veelzijdig'],
 [59,64,65,61,'Allrounder'],[30,31,35,21,'Anker'],[33,9,19,15,'Afmaker'],
 [58,60,55,63,'Loper'],[65,74,75,77,'Veelzijdig']
];
const t=w.teams[B],players=after[B].roster.map((p,i)=>{
 const [power,aim,mass,stamina,profile]=traits[i];
 const q={...p,power,aim,mass,stamina,profile,fit:100};
 assert.equal(Q.overall(q),p.rating);
 return q;
});
assert.deepEqual(players.map(p=>p.id),club(closed,B).roster);
for(const x of signed.filter(x=>x.club===B))assert.deepEqual(x.roster.map(y=>y[0]),players.slice(0,x.roster.length).map(p=>p.id));
const rotation=R.plans14(w,t).rotation;
assert.equal(rotation,0.4746589333333334);
assert.equal(t.style,0.09400215441502559);
const days=calendar.rows.filter(r=>r.slice(1,3).includes(B)&&r[6]>=27).map(r=>r[6]).sort((a,b)=>a-b);
assert.equal(days.length,15);
// Dezelfde kalenderdruk als calendar14. Isoleer alleen de samenstelling.
let peak=0,workload=0,close=0;
for(let i=1;i<days.length;i++){
 const gap=days[i]-days[i-1],squeeze=Math.max(0,1-gap/7);
 close=close*Math.exp(-gap/7)+squeeze;
 peak=Math.max(peak,close);workload+=squeeze;
}
const share=(group,id)=>R.allocation42(t,group,peak+.35*workload,rotation).find(x=>x.p.id===id)?.share;
for(const n of [5,6,7,9,10,11]){
 const group=players.slice(0,n);
 console.log('Vaste S2 d27-gegevens bij',n,'spelers',players.slice(4,7).concat(players[10]).map(x=>[x.name,share(group,x.id)]));
}
const cases=[[[],.021146033428511096],[[roux],.8700649635148678],[['p1prsh40-8'],.021381184919188893],[[roux,'p1prsh40-8'],.9834984903014168]];
for(const [omit,observed] of cases){
 const value=share(players.filter(x=>!omit.includes(x.id)),seidel);
 assert(Math.abs(value-observed)<1e-8,JSON.stringify([omit,value,observed]));
 console.log('Seidel zonder',omit,value,value*days.length*90);
}
assert(Math.abs(share(players,roux)-signed.find(x=>x.p===roux).away)<1e-8);

// De voortgangsstand bevat waarnemingen tot en met de vorige avond.
// Na de seizoensafsluiting staan dezelfde metingen in de jaarbestanden.
function season2(){
 if(exists(join(dir,'kas-2.json.gz'))&&exists(join(dir,'season-2-lineups.json.gz')))
  return {games:data('season-2-lineups').games,kas:data('kas-2')};
 const {w,observations}=world('laatste');
 assert(w.year===2&&w.day>=83);
 const days=new Map(w.fixtures.map(f=>[f.id,f.day]));
 return {games:[...observations.rows].map(([id,f])=>({day:days.get(id),teams:f.teams})),kas:observations.kas};
}
const {games,kas}=season2();
const home=games.filter(f=>f.day>28&&f.day<=70&&f.teams.some(t=>t.club==='c92'));
assert.equal(home.length,6);
assert(home.every(f=>f.teams.find(t=>t.club==='c92').entries.some(p=>p.id===seidel&&p.minutes===0)));
console.log('Seidel na terugkeer, geen minuten op',home.map(f=>f.day));
for(const cash of [data('kas-1'),kas]){
 const signals=cash.signalen334.filter(x=>x.id===B&&x.day<=41);
 console.log('Toezicht',signals.map(x=>[x.day,x.watch,x.ban,x.cash,x.players,x.coach,x.debt,x.credit?.ok]));
}
assert(kas.daily.some(([day,id,k,x])=>day===29&&id===B&&k===1&&x===-11000));
for(const id of ids){
 const games6=games.filter(f=>f.day<69&&f.teams.some(t=>t.club===id)).sort((a,b)=>a.day-b.day);
 assert.equal(games6.length,6);
 const minutes=new Map();
 for(const f of games6){
  const t=f.teams.find(x=>x.club===id);
  for(const p of t.entries){
   const sum=minutes.get(p.id)??{name:p.name,minutes:0,available:0};
   sum.minutes+=p.minutes;sum.available+=90;minutes.set(p.id,sum);
  }
  console.log(t.name,f.day,'eigendom',t.owned,t.ownedFive,'aanwezig',t.registered,t.top,
   'beschikbaar',t.available,'basis',t.starting,t.effective,'bank',t.bench,
   'inval',t.entries.filter(x=>!x.start&&x.minutes>0).map(x=>[x.name,x.minutes]),
   'afwezig',t.unavailable.map(p=>[p.name,p.duty,p.injured,p.suspended]));
 }
 console.log('Inzet',id,[...minutes.values()]);
 for(const x of six.loans.filter(x=>x.club===id)){
  assert.equal(minutes.get(x.id).minutes,x.minutes);
  assert.equal(minutes.get(x.id).available,x.available);
 }
}

// Eenzelfde wedstrijdgroep, geregistreerde contracten en echte oproepen.
// Verander alleen de volgorde, nooit de spelers, aantallen of kalender.
const side=d=>games.find(f=>f.day===d&&f.teams.some(t=>t.club===S)).teams.find(t=>t.club===S);
const group=side(41),away=group.unavailable.filter(p=>p.duty);
assert.equal(away.length,3);
assert.equal(group.unavailable.length,3);
const starters=d=>side(d).entries.filter(p=>p.start).map(p=>p.id);
const roster=club(next,S).roster.map(id=>after[S].roster.find(p=>p.id===id));
assert.deepEqual(new Set(roster.map(p=>p.id)),new Set([...group.entries,...away].map(p=>p.id)));
const state={day:41,nationalCamp:{end:41,members:Object.fromEntries(away.map(p=>[p.id,true]))}};
for(const day of [0,27,34]){
 const five=day?starters(day):roster.slice(0,5).map(p=>p.id);
 const team={id:S,roster:[...five.map(id=>roster.find(p=>p.id===id)),...roster.filter(p=>!five.includes(p.id))]};
 const ready=team.roster.filter(p=>E.playable(state,team,p)).length;
 const out=away.filter(p=>five.includes(p.id)).map(p=>p.name);
 const defer=N.needsPostponement(state,team);
 console.log('S2 d41, eerste vijf volgens',day||'administratie',five,ready,out,defer);
 assert.equal(ready,11);
 assert.equal(out.length,day===34?3:day===27?2:0);
 assert.equal(defer,!!day);
}
