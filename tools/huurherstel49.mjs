// Controleer de overgang van seizoen 2 naar 3 en speel de inschrijfdag
// op een afzonderlijk in het geheugen geladen exemplaar van het bronbestand.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [dir]=process.argv.slice(2);
assert(dir&&process.env.SSL_SITE,'Geef de uitgepakte tussenbouw en de map van de carrière.');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(file(process.env.SSL_SITE+'/world/game-worker.js'));
assert.equal(build,'8a53ebace45c5303cece51b35b35a6a1c8a31584ab4cd8021bd166bf06f98202');
// Optional counters in the test copy only. Never change a response or contact.
const observe=process.argv[3]==='gesprekken',account=process.argv[3]==='jaarrekening';
let report={};
globalThis.observeRecovery49=(club,key,value)=>{
 if(!['c90','c26','c164','c256'].includes(club.id))return;
 const rec=report[club.id]??={};
 if(value===undefined)rec[key]=(rec[key]||0)+1;
 else (rec[key]??=[]).push(value);
};
function track(src){
 function after(code,addition){
  assert.equal(src.split(code).length,2,code);
  src=src.replace(code,code+'\n'+addition);
 }
 const add='globalThis.observeRecovery49';
 after('const room=spendable-pending-held;',add+"(buyer,'ruimte',[Math.round(room*1000),Math.round(current.wageRoom*1000),!!rent]);");
 after('seen.add(p.id);a.looked++;',add+"(buyer,seller?'metClub':'vrij');");
 after('if(review.contact49)module23.remember49(buyer,review.contact49);',
  "if(!seller)"+add+"(buyer,'vrij_'+(deal?'voorstel':review.rejection||'overig'));");
 after('const bids=loans.shortlist(buyer,current,nowNeed,day,promotion);',add+"(buyer,'keuzes',[choices.length,bids.length]);");
 after("const answer=proposal(w,buyer,p,t,2,undefined,'loan');",add+"(buyer,answer?.willing?'huurWil':'huurWeigert');");
 after('const fee=L.loanFee12(w,p,share,false,t,buyer,review);',
  "if(!share)"+add+"(buyer,'zonderLoon',[Math.round(fee*1000),Math.round(funds*1000)]);");
 after('function consider(terms,pact){',add+"(buyer,pact.ok?'huurAkkoord':'huurGeenAkkoord');");
 after('const score=R.spread42(build,grade.score,L.upfront42(terms),wage(p)*terms.share);',
  add+"(buyer,score>0?'positief':'nietPositief');");
 return src;
}
const {world_career:C,world_emergency:E,world_licence:V,world_competitions:T,core_players:Q,world_finance:F}=await engine('world/game-worker.js',undefined,observe?track:undefined);
const bytes=name=>file(dir+'/'+name);
const state=bytes('laatste.v8.gz'),previous=bytes('controle-S2.v8.gz');
const {source,w}=deserialize(unpack(state)),base=deserialize(unpack(previous));
assert.deepEqual(source,base.source);
assert.equal(hash(file(process.env.SSL_SITE+'/world/game-round.js')),source.round);
assert.equal(hash(file(process.env.SSL_SITE+'/ui/game.js')),source.ui);
assert.deepEqual([source.build,source.node,source.seed,base.w.year,base.w.day,w.year,w.day,w.prepared],
 [build,process.versions.node,23901,2,0,3,0,-1]);
assert(w.exact&&w.perHalf===20&&w.unemployed20&&!w.owner21?.active&&!w.coach);
function snapshot(date){
 const data=JSON.parse(unpack(bytes(date+'.json.gz')));
 for(const [k,v] of Object.entries(source))assert.equal(data[k],v);
 return new Map(data.clubs.map(t=>[t.id,t]));
}
const summer=snapshot('2-27'),end=snapshot('2-172-slot'),start=snapshot('3-0');
const teams=Object.values(w.teams);
assert.equal(teams.length,272);
const euros=x=>Math.round((x??0)*1000);
const teamName=id=>w.teams[id]?.name||id;
const staff=t=>t.roster.filter(p=>E.registered(t,p));
const fit=t=>staff(t).filter(p=>E.playable(w,t,p)).length;
const print=x=>console.log(JSON.stringify(x));
for(const t of teams){
 const s=start.get(t.id);
 assert.deepEqual(staff(t).map(p=>p.id),s.roster);
 assert.equal(s.ready,fit(t));
}
const selected=teams.filter(t=>fit(t)<7);
const all=new Map([...teams.flatMap(t=>t.roster),...w.free,
 ...Object.values(w.globe20.nations).flatMap(n=>n.depth21||[])].map(p=>[p.id,p]));
const retired=new Map(w.globe20.retired.map(row=>[row[0],row]));
const school=new Map(teams.flatMap(t=>t.intake14.players.map(p=>[p.id,t.id])));
// Keep payroll forecasts separate so even a cached quote cannot influence the market.
const forecast=account?w:null;
function history(t){
 const id=t.id, old=base.w.teams[id],l=t.ledger,b=l.balance9,h=w.history[0].clubs[id];
 let plan;
 if(forecast){
  const club=forecast.teams[id];
  const wage=F.wagePlan10(forecast,club),budget=F.commitment42(forecast,club);
  plan={loonOpJaarbasis:euros(52*wage.weekly),capaciteit:euros(wage.capacity),
  raming:euros(budget.rows[0].cash),oordeel:budget.reason,jeugd:club.intake14.players.length};
 }
 const days=[old.roster.map(p=>p.id),summer.get(id).roster,end.get(id).roster,start.get(id).roster];
 assert.equal(l.year,2);
 assert.equal(euros(l.opening+l.net),euros(l.closing));
 assert.equal(euros(b.opening),euros(old.ledger.balance9.closing));
 assert.equal(euros(b.closing-b.opening-b.funding),euros(w.history[0].profit44[id]));
 assert.equal(euros(b.profit),euros(w.history[0].profit44[id]));
 assert.equal(euros(h.money[0]),euros(l.closing));
 assert.equal(Math.abs(euros(l.other)),0);
 const books={start:l.opening,slot:l.closing,netto:l.net,gebouwenBegin:old.ledger.balance9.buildings,
  gebouwenEind:b.buildings,resultaat:b.profit,verkoopVoorzieningen:l.liquidation,inkomsten:l.outlook42?.actual,
  loonkosten:l.playerCost11,betaald:l.playerPaid11,handelIn:l.sales,handelUit:l.signings,achterstand:(b.salaryDue||0)+(b.playerDue||0)};
 const players=fit(t)<5?[...new Set(days.flat())].map(i=>{
  const before=old.roster.find(p=>p.id===i),p=all.get(i),r=retired.get(i);
  assert(p||r);
  const events=(p?.life20?.events||JSON.parse(r?.[9]||'{}').events||[]).filter(e=>e[0]===2&&
   ['Contract afgelopen','Verlenging','Voorcontract','Vertrekwens','Vertrek uitgesteld','Vertrekwens afgerond','Terug na huur'].includes(e[2]));
  const moves=w.globe20.transfers.filter(m=>m[0]===2&&m[2]===i);
  return {id:i,naam:p?.name||r[1],aanwezig:days.map(a=>a.includes(i)),contract:before?.contract,
   oudVerzoek:before?.mood17?.departure42?.cause,gebeurtenissen:events,handel:moves,
   getekendBij:events.filter(e=>e[2]==='Voorcontract').map(e=>teamName(e[3])),gestopt:r?JSON.parse(r[9]).end26:null};
 }):undefined;
 return {club:t.name,id,rooster:days.map(a=>a.length),eigen27:summer.get(id).own,divisie:h.division+1,
  plaats:h.place,volgende:h.next+1,plan,financieel:Object.fromEntries(Object.entries(books).map(([k,v])=>[k,euros(v)])),spelers:players};
}
print({bron:source,opening:hash(state),vorige:hash(previous),historie:selected.map(history)});
if(!account)run();
function run(){
const prior=new Map(),sequence=createHash('sha256');
for(let day=0;day<=18;day++){
 assert.equal(w.day,day);
 const small=teams.filter(t=>fit(t)<7);
 const pending=teams.filter(t=>t.pending22);
 const ids=teams.flatMap(t=>staff(t).map(p=>p.id));
 assert.equal(new Set(ids).size,ids.length);
 if(day===18)assert.equal(w.registered42,3);
 const clubs=selected.map(t=>{
  const roster=staff(t),ids=roster.map(p=>p.id),before=prior.get(t.id);
  const changes=before?roster.filter(p=>!before.includes(p.id)):[];
  prior.set(t.id,ids);
  return {club:t.name,id:t.id,fit:fit(t),aantal:ids.length,huur:roster.filter(p=>p.loan).length,
   kas:euros(t.cash),achterstand:euros((t.playerDue11||0)+(t.salaryDue22||0)),toezicht:t.watch11?.level||0,
   verbod:V.banned(t,w.year),wacht:!!t.pending22,tekort:T.registrationGap42(w,t),
   gepland:w.fixtures.filter(f=>!f.withdrawn22&&!['friendly','intl'].includes(f.type)&&[f.h,f.a].includes(t.id)).length,
   handel:w.globe20.transfers.filter(x=>x[0]===3&&x[1]===day-1&&[x[4],x[5]].includes(t.id)),
   erbij:changes.map(p=>[p.id,p.name,p.loan?.owner,school.get(p.id),euros(Q.wage(p)),p.contract]),
   weg:before?.filter(i=>!ids.includes(i))};
 });
 const result={dag:day,onderZeven:small.map(t=>[t.name,fit(t)]),wacht:pending.map(t=>t.name),clubs};
 sequence.update(JSON.stringify(result)+'\n');
 print(observe?{...result,gesprekken:report}:result);
 report={};
 if(day<18)C.advance(w,{until:day,stop:false});
}
// Both runs must match the independent plain, uninstrumented trace.
assert.equal(sequence.digest('hex'),'83bd116e0bc87ec23a29754f2e256a81e94271a9caeaba0f607086b021e743c8');
assert.equal(hash(bytes('laatste.v8.gz')),hash(state));
}

