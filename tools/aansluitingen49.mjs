// Controleer de originele afspraken vóór en na een echte zomer.
// Gebruik alleen eigen vertrouwde controlebestanden uit tools/simulate.mjs.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unzip} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const [sim,years,...requested]=process.argv.slice(2);
const from=years!=='--speler'&&requested[0]?.startsWith('--vanaf=')?Number(requested.shift().slice(8)):1;
if(years!=='--speler')assert.ok(Number.isInteger(from)&&from>=1&&from<=+years,'Ongeldig eerste seizoen');
const dates=years==='--speler'?requested.slice(1):null;
const trace=dates?requested.slice(0,1):requested;
assert.ok(sim&&(dates?dates.length:Number.isInteger(+years)&&+years>=1),'Gebruik SIM VOLTOOIDE_JAREN [--vanaf=JAAR] [ID …] of SIM --speler ID JAAR-DAG …');
let build,seed;
function load(name,year,day,finished=false) {
 const bytes=file(join(sim,name)),x=deserialize(name.endsWith('.gz')?unzip(bytes):bytes);
 build??=x.build;seed??=x.w.seed;
 assert.equal(build,x.build);assert.equal(x.w.seed,seed);
 assert.equal(x.w.year,year);assert.equal(x.w.day,day);
 assert.equal(!!x.w.finished,finished);
 const a=new Map(),add=(p,team)=>{
  assert(!a.has(p.id),'Dubbele inschrijving van '+p.id);
  a.set(p.id,{p,team});
 };
 for(const t of Object.values(x.w.teams)){
  t.roster.forEach(p=>add(p,t.id));
  t.intake14?.players?.forEach(p=>add(p,'opleiding'));
 }
 for(const n of Object.values(x.w.globe20.nations))
  for(const p of n.depth21||[])add(p,n.employer42.id);
 x.w.free.forEach(p=>add(p,'vrij'));
 for(const [id,pname,,,,,,,,life] of x.w.globe20.retired)add({id,name:pname,life20:JSON.parse(life)},'gestopt');
 const promises=new Map();
 for(const x1 of x.w.summer42||[]){
  assert(!promises.has(x1.id));promises.set(x1.id,x1);
  assert.equal(x1.year,year);assert.ok(x1.day<=day);
  assert.equal(x1.start,173);
  assert.ok(finished||x1.day<day);
  assert.ok(x1.summer42&&x1.fee===0&&x1.from!==x1.to&&x1.signing>=0);
  const rec=a.get(x1.id);
  assert.ok(rec.team===x1.from||rec.team==='vrij'&&rec.p.prior20?.exit42==='insolvent'&&rec.p.prior20.club===x1.from);
  const signatures=rec.p.life20.events.filter(e=>e[0]===year&&e[1]===x1.day&&e[2]==='Voorcontract'&&e[3]===x1.to&&e[4]===x1.weekly);
  assert.equal(signatures.length,1);
 }
 const people=trace.map(id=>{
  const rec=a.get(id);
  if(!rec)return {id,status:'onbekend'};
  const {p,team}=rec;
  return {id,status:team,name:p.name,contract:p.contract,weekly:p.week17!=null?euro(p.week17):null,
   ...(dates?{employer:x.w.teams[team]?.name??null,division:x.w.teams[team]?.division??null,
    adjust:p.terms20?.adjust??null,signing:euro(p.terms20?.sign28||0),
    transfers:(x.w.globe20.transfers||[]).filter(r=>r[2]===id)}:{}),
   to:promises.get(id)?.to??null,prior:p.prior20?.club,exit:p.prior20?.exit42,
   events:p.life20?.events?.filter(e=>e[0]===year&&e[2]!=='Blessure')||[]};
 });
 const ledger=new Map();
 if(!day)for(const tx of x.w.globe20.transfers||[]){
  if(tx[0]!==year||tx[1]!==0)continue;
  const id=tx[2];
  if(!ledger.has(id))ledger.set(id,[]);
  ledger.get(id).push(tx);
 }
 return {a:day===0?a:null,promises,ledger,people};
}
const euro=x=>Math.round(x*1000);
if(dates)for(const stamp of dates){
 assert.match(stamp,/^[1-9]\d*-\d+$/);
 const [year,day]=stamp.split('-').map(Number);
 const {people:[player]}=load('before-'+stamp+'.v8.gz',year,day);
 console.log(JSON.stringify({build,seed,year,day,player}));
}
else for(let year=from;year<=+years;year++){
 const early=load('before-'+year+'-164.v8.gz',year,164);
 const dawn=load('before-'+year+'-172.v8.gz',year,172);
 const last=load('before-'+year+'-172-close.v8.gz',year,172,true);
 const next=load('after-'+year+'.v8',year+1,0);
 assert.equal(next.promises.size,0);
 const rows=[];
 // A cancellation before the last day must still have a recorded reason.
 for(const [prior,later] of [[early,dawn],[dawn,last]])for(const x of prior.promises.values()){
  const end=later.promises.get(x.id);
  if(end)assert.deepEqual(end,x);
  else assert.ok(next.a.get(x.id).p.life20.events.some(e=>e[0]===year&&e[2]==='Voorcontract vervallen'&&e[3]===x.to&&e[5]));
 }
 for(const {p,team} of next.a.values()){
  for(const [y,d,k,to,weekly] of p.life20?.events||[]){
   if(y!==year||k!=='Voorcontract')continue;
   const old=early.promises.get(p.id),x=last.promises.get(p.id)??dawn.promises.get(p.id)??old;
   assert.ok(x&&x.id===p.id&&x.day===d&&x.to===to&&x.weekly===weekly&&x.name===p.name,p.id);
   // Het controlepunt op dag 164 valt vóór de eerste handeling van die dag.
   assert.equal(d<164,!!old);
   const events=p.life20.events.filter(e=>e[3]===to);
   const lost=events.filter(e=>e[2]==='Voorcontract vervallen'&&(e[0]===year&&e[1]>=d||e[0]===year+1&&e[1]===0));
   const opening=events.filter(e=>e[0]===year+1&&e[1]===0),joined=Number(!lost.length);
   for(const kind of ['Voorcontract uitgevoerd','Transfervrij'])
    assert.equal(opening.filter(e=>e[2]===kind).length,joined,p.id+' '+kind);
   assert.equal(lost.length,1-joined);
   const booked=(next.ledger.get(p.id)||[]).filter(tx=>tx[5]===to&&tx[7]==='Transfervrij');
   assert.equal(booked.length,joined);
   if(joined){
    assert.deepEqual(booked[0].slice(0,8),[year+1,0,p.id,p.name,'free',to,0,'Transfervrij']);
    assert.equal(team,to,p.id);
    assert.deepEqual([p.week17,p.contract,p.mood17.role,p.terms20.sign28||0],[weekly,x.years,x.role,x.signing]);
   }else{
    assert.ok(lost[0][5]);
    assert.notEqual(team,to);
    if(lost[0][5]==='Speler met pensioen'){
     assert.equal(team,'gestopt');
     assert.equal(p.life20.end26,year);
     assert.equal(p.life20.endDay44,lost[0][1]);
    }
   }
   rows.push({id:p.id,name:p.name,day:d,from:x.from,to,weekly:euro(weekly),years:x.years,role:x.role,
    bonus:euro(x.signing),start:x.start,pending:!!old,onLastDay:dawn.promises.has(p.id),atEnd:last.promises.has(p.id),
    registration:booked[0]?.slice(0,2)??null,expired:lost[0]?.slice(0,2)??null,status:team,reason:lost[0]?.[5]||'aangesloten'});
  }
 }
 const ids=new Set(rows.map(r=>r.id));
 assert.equal(ids.size,rows.length);
 assert.deepEqual(ids,new Set([...early.promises.keys(),...dawn.promises.keys(),...last.promises.keys()]));
 console.log(JSON.stringify({build,seed,year,early:early.promises.size,dawn:dawn.promises.size,end:last.promises.size,...(trace.length?{trace:[early.people,dawn.people,last.people,next.people]}:{}),rows:rows.sort((a,b)=>a.id.localeCompare(b.id))}));
}
