// Meet wat van een speler en zijn werkgever bekend is bij zijn vorige club.
// Nooit een clubaanname of uitslag naar de bronstand terugschrijven.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join,resolve} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,...sites]=process.argv.slice(2);
const hash=x=>createHash('sha256').update(x).digest('hex');
const original='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const load=(year,part)=>{
 const data=JSON.parse(unpack(file(join(base,'season-'+year+'-'+part+'.json.gz'))));
 assert.deepEqual([data.build,data.seed,data.year],[original,23901,year]);return data;
};
const start=load(5,'opening').clubs;
const capacity=Object.keys(start).sort((a,b)=>start[a].annualCapacity-start[b].annualCapacity||a.localeCompare(b));
assert.equal(capacity.length,272);
const closing=load(4,'players');
const past=closing.rows.filter(p=>p.status==='active'&&p.team?.startsWith('c')&&(!p.owner||p.owner.startsWith('c')));
const rent=new Set(past.filter(x=>x.owner).map(x=>[x.id,x.team,x.owner].join('/')));
const moves=closing.market.filter(x=>x[4].startsWith('c')&&x[5].startsWith('c'));
const sales=new Set();
for(const [year,day,id,name,from,to,fee,kind] of moves){
 assert.equal(year,4);
 if(kind==='Huur'&&!rent.has([id,to,from].join('/')))past.push({id,team:to,owner:from,type:'korter'});
 if(['Transfer','Koopoptie'].includes(kind)&&!sales.has(from+'/'+id)){
  sales.add(from+'/'+id);past.push({id,team:from,type:'verkocht'});
 }
}
assert.equal(past.filter(x=>x.owner).length,259);
const games=load(4,'lineups').games;
const later=new Map(load(5,'players').rows.map(p=>[p.id,p]));
const starts=new Map(Object.entries(start).flatMap(([club,t])=>t.roster.map(p=>[p.id,club])));
const source=file(join(base,'before-5-17.v8.gz'));
const {w,build}=deserialize(unpack(source));
assert.deepEqual([build,w.year,w.day,w.seed],[original,5,17,23901]);
const before=hash(JSON.stringify(w));
const previous=new Map();
for(const game of games){
 if(game.type==='intl'||game.type==='friendly')continue;
 for(const t of game.teams)for(const p of t.entries){
  const key=t.club+'/'+p.id;
  const prior=previous.get(key)||{apps:0,mins:0,boss:0,latest:null};
  if(p.minutes>0){
   prior.apps++;prior.mins+=p.minutes;prior.latest=t.coach;
   if(t.coach===w.teams[t.club]?.boss20?.id)prior.boss++;
  }
  previous.set(key,prior);
 }
}
const current=new Map();
for(const t of Object.values(w.teams))for(const p of t.roster){
 assert(!current.has(p.id));current.set(p.id,{p,t});
}
for(const site of sites){
 process.env.SSL_SITE=resolve(site);
 const {world_recruitment:R,world_deals:D,world_loans:L,world_market:M,talent29:Y}=await engine();
 const data=R.withViews14(w,()=>{
  const desk=D.loanSearch42(w),offers=new Set(desk.offers.map(x=>x.p.id));
  const stats={},rows=[];
  for(const old of past){
   const tenant=w.teams[old.team];
   assert(tenant);
   const owner=old.owner;
   if(owner&&!w.teams[owner])continue;
   const type=old.type||(owner?'huur':'eigen');
   const x=current.get(old.id);
   let disposition;
   if(!x)disposition=w.free.some(z=>z.id===old.id)?'vrij':'buiten deze lijst';
   else if(x.t===tenant)disposition='terug of gebleven';
   else if(x.p.loan)disposition='nu verhuurd';
   else if(owner&&x.t.id!==owner)disposition='nieuwe werkgever';
   else disposition='vergelijkbaar';
   const key=type+' '+disposition;
   stats[key]=(stats[key]||0)+1;
   if(disposition!=='vergelijkbaar')continue;
   const {p,t}=x;
   const pr=previous.get(tenant.id+'/'+p.id);
   const report=R.observation42(w,tenant,p);
   const trust=L.memory27(w,t,tenant),opposite=L.memory27(w,tenant,t);
   const visible=R.known42(w,tenant,p,t);
   assert(R.known42(w,t,p,t));
   // Test de herkenningsregel in een eigenaarsoffice, zonder extra opdrachten.
   const copy={...tenant,desk42:{watchlist:[],incoming:null},offers22:[],bidLog22:[]};
   const local={...w,teams:{...w.teams,[copy.id]:copy},owner21:{...w.owner21,active:copy.id}};
   const office=D.office42(local,copy);
   assert(M.marketDesk49(office));
   const visibleOwner=R.known42(office,copy,p,t);
   const seasons=p.life20?.years||[],history=p.life20?.events||[];
   const life=seasons.some(r=>r[1]===tenant.id);
   const usage=p.usage14?.rows?.some(r=>r[1]===tenant.id&&r[2]==='*')||false;
   const movement=history.some(r=>['Huur','Verhuur','Terug na huur','Einde huur','Aankoop','Verkoop','Transfer','Concurrerend bod','Koopoptie'].includes(r[2])&&(r[3]===tenant.id||r[5]===tenant.id));
   const row={type,id:p.id,life,usage,movement,naam:p.name,club:tenant.id,oud:tenant.name,nieuw:t.id,werkgever:t.name,
    opening:starts.get(p.id),groep:1+Math.floor(capacity.indexOf(tenant.id)/68),capaciteit:Math.round(start[tenant.id].annualCapacity*1000),
    duels:pr?.apps||0,minuten:+(pr?.mins||0).toFixed(3),zelfdeTrainer:pr?.boss||0,
    zichtbaar:!!visible,eigenaar:!!visibleOwner,openbaar:p.available20===w.year||!!(p.mood17?.state===3||p.mood17?.request==='Transfer'),
    recenteOgen:!!tenant.eyes29?.[p.id],kennis:Y.prior(w,tenant,p),beeld:report.confidence,
    herinnering:trust.n,waardering:+trust.trust.toFixed(5),omgekeerd:opposite.n,
    lijst:offers.has(p.id),bindend:!!M.agreement14(w,p),vertrokken:p.mood17?.request,
    naSeizoen:later.get(p.id)?.actualClubMinutes??null};
   if(row.lijst&&!row.bindend){
    row.bereid=!!D.proposal(w,tenant,p,t,2,undefined,'loan')?.willing;
    row.verzoek=!!L.loanTerms(office,t.id,p.id,1,false);
   }
   rows.push(row);
  }
  return {stats,rows,grenzen:[0,67,68,135,136,203,204,271].map(i=>Math.round(start[capacity[i]].annualCapacity*1000))};
 });
 assert.equal(hash(JSON.stringify(w)),before);
 console.log(JSON.stringify({bron:hash(source),build:hash(file(join(site,'world/game-worker.js'))),...data,gelijk:true}));
}
